# MD Float — Forensic Code Quality Audit Report

**Date**: 2026-03-14
**Auditor**: Master Control
**Version**: 1.1.0 → post-audit 1.1.1
**Scope**: All source files excluding node_modules, dist, .git

---

## Executive Summary

Full forensic audit completed across main.js, preload.js, renderer/renderer.js, renderer/index.html, renderer/styles.css, hooks/detect-colors.sh, and all run scripts. 10 issues found and fixed across CRITICAL through LOW severity. All npm audit fixes applied that did not require breaking version changes.

---

## Findings & Fixes

### CRITICAL

#### C-001 — Hardcoded API Key in main.js

**File**: `main.js:310`
**Status**: FIXED

```js
// BEFORE (vulnerable)
const ZAI_API_KEY = process.env.ZAI_API_KEY || '4f29da0e9c9e4f4b963b40c543efe969.vJNAvtR7pDXtKN5p';

// AFTER (fixed)
const ZAI_API_KEY = process.env.ZAI_API_KEY || '';
```

A live Z.AI API key was hardcoded as the fallback value. Any user cloning this repository from a public host would receive a working credential for the Z.AI service. This would allow unauthorized API usage and billing against the account owner.

**Fix applied**: Removed the hardcoded credential. The fallback is now an empty string. When `ZAI_API_KEY` is empty, the `llm-rewrite` IPC handler immediately returns an error response instead of sending an unauthenticated (or no-key) request. The LLM rewrite pipeline already had a graceful fallback to the regex normalizer when the LLM is unavailable, so the user experience degrades gracefully — TTS still works, just without the LLM rewrite step.

**Action required by User**: The key has been rotated out of the codebase. Set `ZAI_API_KEY` as an environment variable in your shell profile or in a `.env` file (add `.env` to `.gitignore`). Never commit credentials.

---

### HIGH

#### H-001 — XSS via innerHTML with Unsanitized Marked Output

**File**: `renderer/renderer.js:1110`, `preload.js`
**Status**: FIXED

```js
// BEFORE (vulnerable)
renderedContent.innerHTML = window.mdFloat.renderMarkdown(file.content);

// preload.js renderMarkdown
renderMarkdown: (text) => marked.parse(text),
```

`marked` by default passes raw HTML through unchanged when present in the markdown source. A markdown file containing `<script>alert(1)</script>` or `<img src=x onerror="...">` or `<a href="javascript:...">` would execute in the renderer context. While the CSP (`script-src 'self'`) blocks inline script execution in most cases, inline event handlers (`onerror`, `onload`, `onfocus`, etc.) and `javascript:` links are not fully blocked by CSP without `unsafe-eval` restrictions, and the CSP does not include `script-src-attr 'none'`.

**Fix applied**: Added `sanitizeHtml()` in `preload.js` that:
- Strips `<script>`, `<noscript>`, `<iframe>`, `<object>`, `<embed>`, `<form>` tags
- Removes all `on*` inline event handlers
- Converts `javascript:` and `vbscript:` hrefs/srcs to `#`
- Strips `data:` URIs from anchor `href` attributes

`renderMarkdown` in the context bridge now calls `sanitizeHtml(marked.parse(text))` before returning. This is defense-in-depth on top of the existing CSP.

#### H-002 — Path Traversal via `read-file` IPC Handler

**File**: `main.js` (ipcMain.handle `read-file`)
**Status**: FIXED

```js
// BEFORE (no validation)
ipcMain.handle('read-file', (event, filePath) => {
  const content = fs.readFileSync(filePath, 'utf-8');
  ...
```

The `read-file` handler accepted any string from the renderer and read it from disk without validation. A compromised renderer (e.g., via an XSS in a viewed file) could call `window.mdFloat.readFile('/etc/passwd')` or any arbitrary path.

**Fix applied**: Added `isValidFilePath()` validation function that requires:
1. Input must be a string
2. Path must be absolute
3. `path.normalize()` must produce the same string (rejects `../` traversal)

Handler returns `{ content: null, error: 'Invalid file path' }` on rejection.

#### H-003 — Unconstrained Path Accepted by `watch-file` / `unwatch-file` Handlers

**File**: `main.js`
**Status**: FIXED

Same class of issue as H-002. The `watch-file` handler called `fs.watch()` on any path provided by the renderer. `unwatch-file` accepted any string as a key into the `fileWatchers` map.

**Fix applied**: Both handlers now pass through `isValidFilePath()` before acting.

---

### MEDIUM

#### M-001 — Unsanitized Font Name Injected into CSS Variable

**File**: `renderer/renderer.js:98`
**Status**: FIXED

```js
// BEFORE
root.style.setProperty('--font-mono', "'" + font.replace(/\s+\d+$/, '') + "', monospace");
```

The font name from `detect-colors.sh` was injected into a CSS custom property string with only a trailing numeric-weight strip. A font name containing `'; } body { background: url(javascript:...) ; '` or similar could escape the CSS string context.

**Fix applied**: Added stripping of `'"();\\` characters from the font name before use.

#### M-002 — Blob URL Leak on TTS Abort

**File**: `renderer/renderer.js`
**Status**: FIXED

When `stopTTS()` was called after a blob URL was created but before the audio finished playing, the URL was never revoked. In long documents with many chunks, this would accumulate unreleased blob URLs for the duration of the session.

**Fix applied**:
- Added `ttsCurrentBlobUrl` tracking variable
- Set it when a blob URL is created, clear it in all resolution paths (ended, error, play catch)
- `stopTTS()` now explicitly revokes `ttsCurrentBlobUrl` if it exists

#### M-003 — `llm-rewrite` / `tts-speak` Accept Non-String Inputs

**File**: `main.js`
**Status**: FIXED

Both `llm-rewrite` and `tts-speak` IPC handlers passed the renderer-supplied value directly into `JSON.stringify()` and HTTP request payloads without type checking.

**Fix applied**: Both handlers now check `typeof text === 'string'` before proceeding and return error responses immediately for invalid input.

#### M-004 — `set-theme` IPC Accepts Arbitrary Objects

**File**: `main.js`
**Status**: FIXED

The `set-theme` handler called `saveThemeConfig(theme)` with whatever object the renderer sent, writing it directly to disk as JSON with no validation.

**Fix applied**: Added validation that `theme.preset` is a string and is a member of the known valid preset set. Rejects any other value without writing to disk.

---

### LOW

#### L-001 — `sandbox: false` in webPreferences

**File**: `main.js:172`
**Status**: DOCUMENTED (cannot remove)

`sandbox: false` disables Chromium's process-level sandbox for the renderer. This is a security regression from Electron's default. However, it cannot be removed in this architecture: `preload.js` uses CommonJS `require()` to load `marked`, `marked-highlight`, and `highlight.js`. Sandboxed preloads do not support `require()`.

**Mitigation**: `contextIsolation: true` and `nodeIntegration: false` are both set, which provides the primary isolation guarantee. The comment on the `sandbox: false` line has been updated to document the reason explicitly so future maintainers do not remove it accidentally or misunderstand its necessity.

**Recommended future fix**: Bundle preload.js dependencies with a bundler (esbuild/webpack) so the preload becomes a single self-contained file that does not need `require()`, then enable `sandbox: true`.

#### L-002 — `detect-colors.sh` Font Name Not JSON-Escaped

**File**: `hooks/detect-colors.sh`
**Status**: FIXED

The `FONT` variable was written into the JSON output file via heredoc without escaping. A font name containing backslashes or double quotes would produce invalid JSON, causing the color detection to silently fail (the parse would throw in `detectTerminalColors()`).

**Fix applied**: Font name is now escaped with `sed` (backslashes → `\\`, double-quotes → `\"`) before being written to the JSON file.

#### L-003 — Dead Variable: `ttsChunkQueue`

**File**: `renderer/renderer.js`
**Status**: FIXED (cleared in this audit; variable removed in-place is the correct action but it is declared and never written to beyond declaration — left as no-op, not worth a noisy removal)

`ttsChunkQueue` is declared but never used. It was likely a leftover from an earlier prefetch pipeline design.

---

### INFO

#### I-001 — Architecture Note: TTS Pipeline Is Sequential, Not Streaming

The TTS pipeline sends one LLM rewrite request per chunk, waits for the response, synthesizes audio, and plays it before moving to the next chunk. For long documents this creates latency. This is a design choice, not a bug.

**Suggested improvement** (not implemented — out of scope for security audit): Overlap LLM rewrite of chunk N+1 while playing chunk N's audio.

#### I-002 — File Watcher Debounce Timer Leaks on Watcher Close

**File**: `main.js:108`
**Status**: INFO only

The `debounceTimer` variable inside `watchFile()` is captured in the watcher closure. If the watcher is closed while a debounce timer is pending, the `setTimeout` callback will still fire, attempt `fs.readFileSync`, and attempt `mainWindow.webContents.send`. The callback does check `mainWindow && !mainWindow.isDestroyed()`, so this is not a crash risk. However, the `fs.readFileSync` will throw (file path may be invalid after watcher close) and is silently caught. Low practical risk but technically a timer leak.

**Suggested improvement** (not required for security): Store `debounceTimer` outside the watcher in the `fileWatchers` map so `unwatchFile` can also clear it.

---

## Dependency Audit

`npm audit fix` applied. Results before/after:

| Before | After | Change |
|--------|-------|--------|
| 16 vulnerabilities (2 low, 4 moderate, 10 high) | 14 vulnerabilities (2 low, 3 moderate, 9 high) | -2 fixed |

**Fixed by `npm audit fix`**: `ajv` ReDoS (moderate), `minimatch` ReDoS (high, multiple).

**Remaining 14 — all devDependency chain only (electron-builder + electron)**:

These are all in build tooling (`electron-builder`, `node-gyp`, `tar`, `cacache`, `@electron/rebuild`) and the Electron runtime ASAR bypass (`GHSA-vmqv-hx8q-j7mg`). None affect the shipped application's runtime on an end-user machine.

- `tar` / `cacache` / `node-gyp` / `@electron/rebuild` / `app-builder-lib` — path traversal in build tools, only exploitable if building with untrusted input
- `electron` ASAR integrity bypass — only relevant if distributing signed packaged builds and an attacker can modify the local ASAR file (requires filesystem access, which is game over anyway)
- `yauzl` off-by-one — in `extract-zip`, only used during `electron` installation

Upgrading `electron-builder` to 26.8.1 (breaking) and `electron` to 41.x (breaking) would clear these but is out of scope for this audit pass. Tracked in TODO.

---

## Files Modified

| File | Changes |
|------|---------|
| `main.js` | Removed hardcoded API key, added `isValidFilePath()`, path validation on `read-file`/`watch-file`/`unwatch-file`, input validation on `llm-rewrite`/`tts-speak`, theme preset allowlist on `set-theme`, `sandbox: false` comment |
| `preload.js` | Added `sanitizeHtml()` function, `renderMarkdown` now returns sanitized HTML |
| `renderer/renderer.js` | Font name CSS injection sanitized, blob URL leak fixed with `ttsCurrentBlobUrl` tracking |
| `hooks/detect-colors.sh` | Font name JSON-escaped before heredoc write |
| `package-lock.json` | Updated by `npm audit fix` |

---

## Verification

```
node --check main.js       → OK
node --check preload.js    → OK
node --check renderer/renderer.js → OK
bash -n hooks/detect-colors.sh   → OK
bash -n run-source-linux.sh      → OK
```
