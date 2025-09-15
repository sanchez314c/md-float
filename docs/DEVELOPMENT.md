# Development

## Setup

```bash
git clone https://github.com/sanchez314c/md-float.git
cd md-float
npm install
./run-source-linux.sh
```

No build step is required for development. The app runs directly from source.

## Project Structure

```
main.js              — Electron main process
preload.js           — Context bridge, marked/hljs config
renderer/
  index.html         — App shell with CSP
  renderer.js        — UI logic, themes, tabs, TTS pipeline
  styles.css         — All styles via CSS custom properties
hooks/
  detect-colors.sh   — GNOME Terminal color detection
assets/
  icon.png           — App icon
```

## Hot Reload Behavior

- **Renderer files** (`renderer/renderer.js`, `renderer/styles.css`, `renderer/index.html`): Changes take effect on window reload (`Ctrl+Shift+R` in dev tools, or restart app)
- **Main process** (`main.js`): Requires full app restart
- **Preload** (`preload.js`): Requires full app restart

## Dev Mode

```bash
npm run dev    # launches with --dev flag
```

Open DevTools with `Ctrl+Shift+I` when running in dev mode.

## Available Scripts

| Script | Command | What It Does |
|--------|---------|-------------|
| `start` | `npm start` | Launch with `--no-sandbox` |
| `dev` | `npm run dev` | Launch with `--no-sandbox --dev` |
| `build` | `npm run build` | Build .deb package to `dist/` |
| `build-dir` | `npm run build-dir` | Build unpacked directory to `dist/linux-unpacked/` |

## Code Style

- Vanilla JavaScript, no TypeScript, no JSX
- No linter configured. Follow existing patterns.
- IPC channels use kebab-case: `open-file-dialog`, `tts-speak`
- CSS uses BEM-ish naming with section-scoped selectors
- All colors through CSS custom properties (14 theme variables)

## Adding Features

### New IPC Channel
1. Add handler in `main.js` using `ipcMain.handle()` or `ipcMain.on()`
2. Expose in `preload.js` through `contextBridge.exposeInMainWorld()`
3. Call from `renderer/renderer.js` via `window.mdFloat.yourMethod()`

### New Theme
Add to `THEME_PRESETS` in `renderer/renderer.js` with 13 color keys.

### New File Type
Add to `EXT_MAP` in `renderer/renderer.js` with `type` and `language` keys.
