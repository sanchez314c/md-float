# Architecture

## System Overview

```
┌────────────────────────────────────────────────────┐
│                    Electron App                     │
│                                                    │
│  ┌──────────────┐    IPC     ┌──────────────────┐ │
│  │  Main Process │◄────────►│  Renderer Process  │ │
│  │   (main.js)   │  bridge  │ (renderer.js)      │ │
│  │               │          │                    │ │
│  │ • Window mgmt │          │ • Theme engine     │ │
│  │ • File I/O    │          │ • Tab management   │ │
│  │ • fs.watch    │          │ • Markdown render   │ │
│  │ • TTS calls   │          │ • TTS pipeline UI  │ │
│  │ • LLM calls   │          │ • Keyboard input   │ │
│  └──────┬───────┘          └──────────────────┘ │
│         │                                        │
│  ┌──────┴───────┐                                │
│  │  preload.js   │                                │
│  │ Context Bridge│                                │
│  │ • marked/hljs │                                │
│  │ • API surface │                                │
│  └──────────────┘                                │
└────────────────────────────────────────────────────┘
         │                          │
         ▼                          ▼
  ┌──────────────┐          ┌──────────────┐
  │  Kokoro TTS   │          │   Z.AI API    │
  │ localhost:8880│          │  api.z.ai     │
  │ /v1/audio/    │          │  GLM-4.5-air  │
  │  speech       │          │  /chat/       │
  └──────────────┘          │  completions  │
                            └──────────────┘
```

## Component Descriptions

### Main Process (`main.js`)
The Electron main process handles all privileged operations:
- **Window Management**: Creates a frameless BrowserWindow, saves/restores position and size to `~/.md-float/window-state.json`, handles always-on-top toggle
- **File I/O**: Opens files via native dialog or CLI args, reads content, enforces 10MB limit
- **File Watching**: Uses `fs.watch` with 250ms debounce to detect disk changes and push updates to renderer
- **Recent Files**: Maintains a list of 20 most recently opened files in `~/.md-float/recent.json`
- **Theme Config**: Persists selected theme to `~/.md-float/theme.json`, runs terminal color detection
- **TTS Backend**: Makes HTTP requests to Kokoro TTS (localhost:8880) for audio synthesis
- **LLM Backend**: Makes HTTPS requests to Z.AI (api.z.ai) for speech text rewriting

### Preload (`preload.js`)
Runs in a privileged context between main and renderer:
- Configures `marked` with GFM and `marked-highlight` for syntax highlighting
- Exposes `window.mdFloat` API via `contextBridge.exposeInMainWorld()`
- Provides zoom control through `webFrame`
- All 14 IPC channels are defined here

### Renderer (`renderer/renderer.js`)
Pure vanilla JS handling all UI:
- **Theme Engine**: 8 theme presets with full color objects, auto-detection from GNOME Terminal colors, mathematical palette derivation from bg/fg
- **Tab System**: Array-based open file tracking, tab rendering, keyboard cycling
- **File Display**: Markdown rendering, syntax-highlighted code, JSON pretty-printing, raw text toggle
- **TTS Pipeline**: Strip markdown to plain text with pause tokens, chunk text, LLM rewrite, normalize for speech, play audio chunks sequentially
- **Drag & Drop**: Full drag-and-drop file support with overlay indicator

### Color Detection (`hooks/detect-colors.sh`)
Shell script that reads GNOME Terminal profile colors via `gsettings` and `dconf`, converts RGB to hex, extracts the 16-color palette, and writes JSON cache to `~/.md-float/detected-colors.json`.

## Data Flow

### File Open
1. User drops file / clicks Open / passes CLI arg
2. Main process reads file, validates size, sends `file-opened` event
3. Main process starts `fs.watch` on the file path
4. Renderer adds to `openFiles` array, detects type, renders content

### TTS Playback
1. Renderer strips markdown structure, injects pause tokens
2. Text chunked at 3000 chars, each chunk sent to main process for LLM rewrite
3. LLM-rewritten text normalized with regex (dates, acronyms, symbols)
4. Normalized text sub-chunked at 4000 chars, each sent to Kokoro TTS
5. Base64 audio decoded, converted to Blob URL, played via `<audio>` element
6. Chunks play sequentially until done or user stops

### Theme Application
1. On startup, main process loads `~/.md-float/theme.json`
2. If auto mode, runs color detection script or reads cache
3. Theme config sent to renderer via `theme-config` event
4. Renderer applies CSS custom properties or derives full palette from bg/fg colors
