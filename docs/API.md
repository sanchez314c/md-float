# API Reference

## Preload API (`window.mdFloat`)

The preload script exposes these methods to the renderer process:

### File Operations

| Method | Returns | Description |
|--------|---------|-------------|
| `openFileDialog()` | `Promise<string[]>` | Shows native file open dialog, returns selected paths |
| `readFile(filePath)` | `Promise<{content, error}>` | Reads file content by absolute path |
| `getRecentFiles()` | `Promise<string[]>` | Returns up to 10 recently opened file paths that still exist |
| `watchFile(filePath)` | `void` | Starts fs.watch on path, triggers `onFileChanged` on disk changes |
| `unwatchFile(filePath)` | `void` | Stops watching a file path |

### File Events

| Method | Callback Receives | Description |
|--------|-------------------|-------------|
| `onFileOpened(cb)` | `{filePath, filename, directory, content, size, modified}` | File opened via dialog or CLI |
| `onFileChanged(cb)` | `{filePath, content}` | Watched file changed on disk |
| `onOpenError(cb)` | `{filePath, error}` | File open failed (too large, permission denied) |

### Theme

| Method | Returns | Description |
|--------|---------|-------------|
| `onThemeConfig(cb)` | via callback: `{preset, detected?}` | Theme config updated |
| `setTheme(config)` | `void` | Save and apply theme `{preset: string}` |
| `getTheme()` | `Promise<{preset, detected?}>` | Get current theme config |
| `detectTerminalColors()` | `Promise<{bg, fg, font?, palette?} \| null>` | Run GNOME Terminal color detection |

### Window Controls

| Method | Returns | Description |
|--------|---------|-------------|
| `onPinState(cb)` | via callback: `boolean` | Always-on-top state changed |
| `togglePin()` | `void` | Toggle always-on-top |
| `minimizeWindow()` | `void` | Minimize window; hidden instead where the window manager has no minimized state |
| `closeWindow()` | `void` | Close window |

### Zoom

| Method | Returns | Description |
|--------|---------|-------------|
| `zoomIn()` | `number` | Increase zoom by 0.5, returns new level |
| `zoomOut()` | `number` | Decrease zoom by 0.5, returns new level |
| `zoomReset()` | `0` | Reset zoom to default |
| `getZoomLevel()` | `number` | Get current zoom level |
| `setZoomLevel(level)` | `void` | Set zoom level directly |

### TTS / LLM

| Method | Returns | Description |
|--------|---------|-------------|
| `llmRewrite(text)` | `Promise<{text, error}>` | Send text to GLM-4.5-air for speech rewrite |
| `ttsSpeak(text)` | `Promise<{audio, error}>` | Send text to Kokoro TTS, returns base64 MP3 |
| `ttsStop()` | `void` | Abort in-flight TTS request |

### Rendering

| Method | Returns | Description |
|--------|---------|-------------|
| `renderMarkdown(text)` | `string` | Render markdown to HTML using marked with GFM |
| `highlightCode(code, lang)` | `string` | Syntax highlight code, returns HTML string |

## IPC Channels

| Channel | Type | Direction | Purpose |
|---------|------|-----------|---------|
| `open-file-dialog` | invoke | renderer -> main | Native file open dialog |
| `read-file` | invoke | renderer -> main | Read file by path |
| `get-recent-files` | invoke | renderer -> main | Get recent file list |
| `watch-file` | send | renderer -> main | Start watching file |
| `unwatch-file` | send | renderer -> main | Stop watching file |
| `toggle-pin` | send | renderer -> main | Toggle always-on-top |
| `minimize-window` | send | renderer -> main | Minimize, or hide if the window manager ignores it |
| `close-window` | send | renderer -> main | Close |
| `set-theme` | send | renderer -> main | Save theme config |
| `get-theme` | invoke | renderer -> main | Get theme config |
| `detect-terminal-colors` | invoke | renderer -> main | Run color detection |
| `llm-rewrite` | invoke | renderer -> main | LLM speech rewrite |
| `tts-speak` | invoke | renderer -> main | TTS synthesis |
| `tts-stop` | send | renderer -> main | Abort TTS |
| `file-opened` | event | main -> renderer | File data from dialog/CLI |
| `file-changed` | event | main -> renderer | File changed on disk |
| `open-error` | event | main -> renderer | File open error |
| `pin-state` | event | main -> renderer | Pin state changed |
| `theme-config` | event | main -> renderer | Theme config update |

## External APIs

### Z.AI GLM-4.5-air
- **Endpoint**: `https://api.z.ai/api/coding/paas/v4/chat/completions`
- **Method**: POST
- **Auth**: Bearer token via `ZAI_API_KEY`
- **Model**: `glm-4.5-air`
- **Purpose**: Rewrites text for natural spoken delivery
- **Timeout**: 120 seconds

### Kokoro TTS
- **Endpoint**: `http://localhost:8880/v1/audio/speech`
- **Method**: POST
- **Auth**: None
- **Model**: `kokoro`, Voice: `af_bella`
- **Response**: MP3 audio binary
- **Timeout**: 60 seconds
