# MD Float - AI Assistant Context

## What This Is

MD Float is a floating Electron desktop app for reading markdown, code, logs, and data files. It stays on top while you work and can read documents aloud using Kokoro TTS with an LLM rewrite pass.

## Tech Stack

- **Runtime**: Electron 33 (Node.js main process + Chromium renderer)
- **Markdown**: marked 14 with marked-highlight for GFM rendering
- **Syntax Highlighting**: highlight.js 11
- **TTS**: Kokoro TTS (localhost:8880, OpenAI-compatible API)
- **LLM**: Z.AI GLM-4.5-air for speech text rewrite
- **Build**: electron-builder 25 targeting .deb packages

## File Structure

```
main.js          — Main process: window creation, IPC handlers, file watching, TTS/LLM API calls
preload.js       — Context bridge exposing window.mdFloat API, configures marked + hljs
renderer/
  index.html     — App shell with CSP, DOM structure
  renderer.js    — Theme engine (8 presets + auto), tabs, file display, TTS pipeline, keyboard shortcuts
  styles.css     — CSS custom properties theming, all UI styles
hooks/
  detect-colors.sh — Reads GNOME Terminal colors via dconf, outputs JSON
```

## Entry Points

- `main.js` — Start here for main process logic (IPC, file I/O, external API calls)
- `preload.js` — Context bridge API definition
- `renderer/renderer.js` — All UI logic, theme engine, TTS pipeline
- `renderer/styles.css` — All styling via CSS custom properties

## Read These First

1. `package.json` — Scripts, dependencies, build config
2. `main.js` — IPC handler inventory, understand what the renderer can do
3. `renderer/renderer.js` — UI state management and rendering logic

## Key Architecture Decisions

- **No framework**: Pure vanilla JS in both main and renderer. No React, no Vue.
- **Context isolation**: All IPC through preload bridge. Renderer has no Node access.
- **Single window**: One BrowserWindow with tabbed interface, not multiple windows.
- **Theme derivation**: Auto mode reads terminal colors and mathematically derives a full 14-color palette using lighten/darken/mix functions.

## Build & Run

```bash
npm install
./run-source-linux.sh          # run from source (Linux)
./run-source-mac.sh            # run from source (macOS)
run-source-windows.bat         # run from source (Windows)
npm run build                  # build .deb package
```

## Testing

No test framework is currently configured. Validate manually:

```bash
./run-source-linux.sh                    # launch app
./run-source-linux.sh README.md          # open with file
npm run build                            # verify build produces .deb
```

## Common Tasks

- **Add a theme**: Add entry to `THEME_PRESETS` in `renderer/renderer.js` with 13 color keys
- **Add file type**: Add entry to `EXT_MAP` in `renderer/renderer.js`
- **Add IPC channel**: Define handler in `main.js`, expose in `preload.js`, call in `renderer/renderer.js`

## What NOT to Modify

- Do not add `nodeIntegration: true` to the BrowserWindow config
- Do not bypass the preload context bridge for new features
- Do not change the CSP header without understanding the security implications
- Do not modify `hooks/detect-colors.sh` output format without updating `main.js` parser

## Conventions

- No build step for development. Edit source, restart app.
- All state stored in `~/.md-float/` as JSON files
- Theme colors use exactly 14 CSS custom properties (see `:root` in styles.css)
- IPC channels use kebab-case naming
- No TypeScript, no JSX, no bundler. Plain JS and HTML.

## Watch Out For

- `preload.js` runs marked and hljs in the preload context, not the renderer. This is intentional for security.
- The TTS pipeline has three stages: strip/pause-inject, LLM rewrite, Kokoro synthesis. Each stage is independent.
- Window state persistence saves on move/resize/close events. Do not add heavy operations to those handlers.
- The `ZAI_API_KEY` has a default value in main.js. Override via environment variable.
