# MD Float — Changelog

## [1.4.2] - 2026-04-22 @ Print Support

### Added
- Print button in toolbar between Copy and Raw. Fires Chromium print preview dialog via `window.print()`.
- `Ctrl+P` keyboard shortcut bound to print (Ctrl+Shift+P still routes to TTS, explicit `!e.shiftKey` guard prevents collision).
- `@media print` CSS block in `renderer/styles.css`: hides title bar, tabs, toolbar, status bar, drag handle, drop overlay, about modal, theme picker, toasts, empty state. Forces white background, black text, removes glass/shadows/transparency, preserves code block contrast, renders readable table borders, adds `@page { margin: 0.5in }`.

### Files
- `renderer/index.html` — new `#btn-print` button + `Ctrl+P` hint
- `renderer/renderer.js` — `btnPrint` ref, `printActive()`, click handler, `Ctrl+P` keydown
- `renderer/styles.css` — print media query block appended
- `package.json` — version bump 1.4.1 → 1.4.2

## [1.4.1] - 2026-03-14 @ Neo-Noir Glass Monitor Restyle — Final Polish

### Design System
- Added ambient radial gradient mesh to `.app-container` (teal glow top-right, purple glow bottom-left) for 3D floating glass effect
- Added layered box-shadow to `.app-container` with high-opacity values (0.3-0.5) for dark-theme depth
- Added glass border (`rgba(255,255,255,0.05)`) to `.app-container` outer edge
- Added `::before` top-edge highlight pseudo-element to `.app-container` for inner glass reflection
- Upgraded shadow token opacity: `--shadow-card: 0 2px 16px rgba(0,0,0,0.4)`, all other shadow vars now 0.4–0.5 opacity (previously 0.15–0.25, invisible on dark)
- Added hover lift effect (`transform: translateY(-1px)`) + shadow to tab hover states
- Fixed neo-noir theme swatch in theme picker to show correct colors (`#0a0b0e` bg, `#14b8a6` border) instead of wrong half-gradient
- Fixed auto theme swatch to use Neo-Noir brand teal border instead of GitHub blue
- Fixed critical theme-switching corruption: `applyThemeColors(null)` now properly clears all inline CSS var overrides when switching back to neo-noir, so `:root` defaults take full effect

### Sync
- Bumped `package.json` version from 1.1.0 to 1.4.0 to match app display version

## [1.4.0] - 2026-03-14 @ Forensic Security Audit + Hardening

### Security — CRITICAL
- Removed hardcoded ZAI_API_KEY fallback from main.js (line 310). Key was a live credential. Now requires `ZAI_API_KEY` env var. LLM rewrite degrades gracefully to regex normalizer when key is absent.

### Security — HIGH
- Added `sanitizeHtml()` in preload.js. `renderMarkdown` now strips `<script>`, `<iframe>`, inline `on*` handlers, `javascript:` and `vbscript:` URIs before setting innerHTML. Defense-in-depth on top of existing CSP.
- Added `isValidFilePath()` path validation to `read-file`, `watch-file`, and `unwatch-file` IPC handlers. Rejects non-absolute paths and any path that normalizes differently (blocks `../` traversal).

### Security — MEDIUM
- Sanitized font name from terminal color detection before CSS variable injection (strips `'"();\\`)
- Fixed blob URL memory leak in TTS pipeline: `ttsCurrentBlobUrl` tracker ensures URLs are revoked on abort, error, and play failure
- Added `typeof text === 'string'` input validation to `llm-rewrite` and `tts-speak` IPC handlers
- Added theme preset allowlist validation to `set-theme` handler (rejects unknown preset names)

### Security — LOW
- Added JSON-escaping for font name in `detect-colors.sh` (backslash and double-quote escape before heredoc write)
- Added explanatory comment on `sandbox: false` in webPreferences documenting why it cannot be removed

### Dependencies
- `npm audit fix` applied: fixed `ajv` ReDoS (moderate) and `minimatch` ReDoS (high, multiple instances). 16 → 14 vulnerabilities. Remaining 14 are all in devDependency build-tool chain only.

### Docs
- Added `AUDIT_REPORT.md` with full forensic audit findings, fixes, and verification results

## [1.3.1] - 2026-03-14 -- Documentation Standardization

### Added
- CODE_OF_CONDUCT.md (Contributor Covenant v2.1)
- SECURITY.md with security model documentation
- CLAUDE.md with AI assistant context
- AGENTS.md with agent interaction guide
- VERSION_MAP.md with version tracking
- .github/ISSUE_TEMPLATE/bug_report.md
- .github/ISSUE_TEMPLATE/feature_request.md
- .github/PULL_REQUEST_TEMPLATE.md
- docs/README.md documentation index
- docs/ARCHITECTURE.md with system diagrams and component descriptions
- docs/INSTALLATION.md with full setup instructions
- docs/DEVELOPMENT.md with dev environment guide
- docs/API.md with complete IPC channel and preload API reference
- docs/BUILD_COMPILE.md with electron-builder config details
- docs/DEPLOYMENT.md with release process
- docs/FAQ.md with real questions and answers
- docs/TROUBLESHOOTING.md with common issues and fixes
- docs/TECHSTACK.md with full technology breakdown
- docs/WORKFLOW.md with development workflow
- docs/QUICK_START.md with 5-step guide
- docs/LEARNINGS.md with development insights
- docs/PRD.md with product requirements
- docs/TODO.md with known issues and planned features

## [1.3.0] - 2026-03-10 @ Background Preload + Prefetch Pipeline

### Added
- Background preload: TTS audio preparation starts immediately when a file is opened
- By the time you scroll through and hit play, audio is already cached and ready
- Preload cache keyed by filePath, invalidated on file close or content change
- File watcher re-preloads on disk changes (only when not actively playing)
- Tab close cleans up preloaded blob URLs to free memory
- Play button consumes from cache instantly if ready, waits with loading indicator if not

## [1.2.0] - 2026-03-10 @ LLM Speech Rewrite (GLM-5)

### Added
- LLM rewrite pass using Z.AI GLM-5 before TTS synthesis
- Pipeline: raw text → LLM rewrite for natural speech → regex normalizer (safety net) → Kokoro TTS
- GLM-5 rewrites bullet lists into flowing prose, makes numbers conversational, adds natural transitions
- Documents chunked at ~3000 chars for LLM (leaves room for expansion), then sub-chunked at 4000 for TTS
- Graceful fallback to regex-only normalizer if LLM is unavailable
- Removed all artificial announcements ("Section:", "Quote:", "code block omitted", "Done:", "To do:")

## [1.1.1] - 2026-03-10 @ TTS Structural Pauses

### Added
- Structural pause injection based on markdown document structure
  - Headings: long pause before, short after, H1/H2 prefixed with "Section:"
  - Paragraph breaks (double newline): medium pause (~1s)
  - Line breaks (single newline): short pause (~0.5s)
  - List items (ordered + unordered): short pause between items, period added
  - Blockquotes: breath pause, prefixed with "Quote:"
  - Horizontal rules: long pause (~1.5s)
  - Table rows: breath pause, cells read as comma-separated
  - Fenced code blocks: announced as "(code block omitted)"
- Non-markdown files also get paragraph/line pause injection
- Pause token collapsing prevents excessive silence from nested structures

## [1.1.0] - 2026-03-10 @ TTS Read Aloud (Kokoro)

### Added
- Play button in toolbar to read files aloud using Kokoro TTS (af_bella voice)
- Connects to Kokoro TTS at localhost:8880 (OpenAI-compatible API)
- Markdown is stripped to plain text before sending to TTS
- Speech normalizer preprocesses text for natural pronunciation:
  - Dates: 2026-03-10 → "March 10th, 2026", 03/10/2026 format too
  - Times: 14:30 → "2:30 PM"
  - Versions: v1.2.3 → "version 1.2.3"
  - Math: x^2 → "x to the power of 2", !=, >=, <=, +, -, *, /
  - Units: 10MB → "10 megabytes", 100ms → "100 milliseconds", px, Hz, etc.
  - Currency: $100 → "100 dollars", euros, pounds
  - Percentages: 85% → "85 percent"
  - URLs → "(link)", file paths → filename only, hex colors stripped
  - Symbols: & → "and", @ → "at", → → "to", etc.
  - Abbreviations: e.g. → "for example", i.e. → "that is", w/ → "with"
  - camelCase/snake_case tokens → spaced words
  - Strips leftover markdown formatting artifacts
- Long documents are chunked into ~4000 char segments and played sequentially
- Play/Stop toggle with visual states (loading pulse, playing green)
- Keyboard shortcut: Ctrl+Shift+P to play/stop
- Status bar shows TTS progress (chunk N/total)
- Stop button aborts in-flight requests and halts playback
- Updated CSP to allow blob: audio playback

## [1.0.0] - 2026-02-09 @ Initial Release

### Added
- Floating frameless Electron window for viewing .md and text files
- Native file open dialog with filters (Markdown, Text, Data, Code, Config)
- Drag & drop file support with visual overlay
- Tabbed interface for multiple open files
- Rendered markdown view with full GFM support and syntax highlighting
- Syntax-highlighted code view for 20+ languages
- JSON auto-formatting and highlighting
- Raw/rendered toggle (Ctrl+R)
- File watching with live reload on disk changes
- Recent files list on empty state
- 8 theme presets + auto-detect from GNOME Terminal
- Theme picker dropdown
- Always-on-top pin toggle
- Zoom controls (Ctrl+=/-/0)
- Tab cycling (Ctrl+Tab / Ctrl+Shift+Tab)
- Copy to clipboard (Ctrl+C)
- Window state persistence (position, size, pin state)
- Custom titlebar with drag region
- Status bar with file info
- Toast notifications
- CLI file arguments: `./run-source-linux.sh file1.md file2.txt`
