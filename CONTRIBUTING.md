# Contributing to MD Float

## Getting started

```bash
git clone https://github.com/sanchez314c/md-float.git
cd md-float
npm install
./run-source-linux.sh
```

The app launches immediately from source. No build step required for development — changes to `renderer/renderer.js`, `renderer/styles.css`, or `renderer/index.html` take effect on next window reload. Changes to `main.js` or `preload.js` require restarting the app.

## Project layout

```
main.js              — Electron main process: window, IPC handlers, file watching, TTS/LLM calls
preload.js           — Context bridge: exposes window.mdFloat API to renderer, runs marked + hljs
renderer/
  index.html         — Shell HTML with CSP header and DOM structure
  renderer.js        — All renderer logic: themes, tabs, file display, TTS pipeline
  styles.css         — CSS custom properties for theming, all component styles
hooks/
  detect-colors.sh   — Reads GNOME Terminal profile colors via dconf, writes ~/.md-float/detected-colors.json
```

## Making changes

### Adding a theme

Add an entry to `THEME_PRESETS` in `renderer/renderer.js`. Each entry needs `label` and a `colors` object with these 13 keys: `bgPrimary`, `bgSecondary`, `bgTertiary`, `bgHover`, `border`, `borderLight`, `textPrimary`, `textSecondary`, `textMuted`, `accent`, `accentDim`, `green`, `yellow`, `red`.

### Adding a file type

Add an entry to `EXT_MAP` in `renderer/renderer.js`. The object needs `type` (`'markdown'`, `'code'`, `'json'`, or `'text'`) and `language` (any highlight.js language string, or `''` for plain text).

### Modifying the TTS pipeline

The pipeline lives in `renderer/renderer.js`:
- `stripToPlainText()` — injects pause tokens into raw markdown before rendering
- `normalizeForSpeech()` — regex-based normalization: acronyms, dates, units, symbols
- `chunkText()` — splits text at paragraph boundaries, max `maxLen` chars per chunk
- `startTTS()` — orchestrates LLM rewrite → Kokoro synthesis → audio playback loop

The LLM call goes through `ipcMain.handle('llm-rewrite')` in `main.js`, which calls `api.z.ai` with model `glm-4.5-air`. The TTS call goes through `ipcMain.handle('tts-speak')` in `main.js`, which calls `localhost:8880/v1/audio/speech`.

### IPC channels

| Channel | Direction | Purpose |
|---------|-----------|---------|
| `open-file-dialog` | invoke | Shows native file open dialog |
| `read-file` | invoke | Reads file content by path |
| `get-recent-files` | invoke | Returns filtered recent file list |
| `watch-file` | send | Starts fs.watch on a path |
| `unwatch-file` | send | Closes fs.watch for a path |
| `toggle-pin` | send | Toggles always-on-top |
| `minimize-window` | send | Minimizes window |
| `close-window` | send | Closes window |
| `set-theme` | send | Saves and applies theme config |
| `get-theme` | invoke | Returns current theme config |
| `detect-terminal-colors` | invoke | Runs color detection, returns result |
| `llm-rewrite` | invoke | Sends text to GLM-4.5-air for speech rewrite |
| `tts-speak` | invoke | Sends text to Kokoro, returns base64 audio |
| `tts-stop` | send | Aborts in-flight TTS request |

## Commit style

Use conventional commits:

```
feat: add N file type to EXT_MAP
fix: prevent tab index underflow on last file close
refactor: extract pause injection into standalone function
```

## Reporting bugs

Open an issue at https://github.com/sanchez314c/md-float/issues using the bug report template. Include your OS, GNOME Terminal version if the theme auto-detection is broken, and whether Kokoro is running if the issue involves TTS.
