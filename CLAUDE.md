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

## Key Architecture Decisions

- **No framework**: Pure vanilla JS in both main and renderer. No React, no Vue.
- **Context isolation**: All IPC through preload bridge. Renderer has no Node access.
- **Single window**: One BrowserWindow with tabbed interface, not multiple windows.
- **Theme derivation**: Auto mode reads terminal colors and mathematically derives a full 14-color palette using lighten/darken/mix functions.

## Build & Run

```bash
npm install
./run-source-linux.sh          # run from source
npm run build                  # build .deb package
```

## Common Tasks

- **Add a theme**: Add entry to `THEME_PRESETS` in `renderer/renderer.js` with 13 color keys
- **Add file type**: Add entry to `EXT_MAP` in `renderer/renderer.js`
- **Add IPC channel**: Define handler in `main.js`, expose in `preload.js`, call in `renderer/renderer.js`

## Watch Out For

- `preload.js` runs marked and hljs in the preload context, not the renderer. This is intentional for security.
- The TTS pipeline has three stages: strip/pause-inject, LLM rewrite, Kokoro synthesis. Each stage is independent.
- Window state persistence saves on move/resize/close events. Don't add heavy operations to those handlers.
- The `ZAI_API_KEY` has a default value in main.js. Override via environment variable.
