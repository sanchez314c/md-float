const { app, BrowserWindow, ipcMain, dialog, shell } = require('electron');
const path = require('path');
const { filesFromArgv } = require('./cli-args');
const { createWindowMinimizer } = require('./window-minimize');
const {
  detectWindowChrome,
  usesAppDrawnResize,
  sanitizeBounds
} = require('./window-chrome');
const { attachZoomShortcuts } = require('./zoom-shortcuts');
const { execFilePort, HyprlandWindowControls } = require('./hyprland-window-controls');
const fs = require('fs');
const http = require('http');
const https = require('https');
const { execSync } = require('child_process');

// Who draws the window edge: 'compositor' on Hyprland, else 'app'.
// Computed here in main where process.env is real and passed to preload via additionalArguments.
const WINDOW_CHROME = detectWindowChrome(process.platform, process.env);

const CONFIG_DIR = path.join(process.env.HOME, '.md-float');
const STATE_FILE = path.join(CONFIG_DIR, 'window-state.json');
const THEME_FILE = path.join(CONFIG_DIR, 'theme.json');
const RECENT_FILE = path.join(CONFIG_DIR, 'recent.json');

let mainWindow;

// Track watched files: filePath → fs.FSWatcher
const fileWatchers = {};

// ═══════════════════ Terminal Color Detection ═══════════════════

const COLORS_CACHE = path.join(process.env.HOME, '.claude-artifacts', 'detected-colors.json');
const COLORS_CACHE_LOCAL = path.join(CONFIG_DIR, 'detected-colors.json');

function detectTerminalColors() {
  // Check local cache first, then shared artifact viewer cache
  for (const cachePath of [COLORS_CACHE_LOCAL, COLORS_CACHE]) {
    try {
      const cached = JSON.parse(fs.readFileSync(cachePath, 'utf-8'));
      if (cached.bg && cached.fg) return cached;
    } catch {}
  }

  // Fallback: run detection script
  try {
    const scriptPath = path.join(__dirname, 'hooks', 'detect-colors.sh');
    execSync(scriptPath, { timeout: 5000, stdio: 'ignore' });
    const cached = JSON.parse(fs.readFileSync(COLORS_CACHE_LOCAL, 'utf-8'));
    if (cached.bg && cached.fg) return cached;
  } catch {}

  return null;
}

function loadThemeConfig() {
  try {
    const saved = JSON.parse(fs.readFileSync(THEME_FILE, 'utf-8'));
    if (saved.preset !== 'auto') return saved;
  } catch {}

  const detected = detectTerminalColors();
  if (detected) return { preset: 'auto', detected };

  return { preset: 'auto-fallback' };
}

function saveThemeConfig(theme) {
  fs.mkdirSync(CONFIG_DIR, { recursive: true });
  fs.writeFileSync(THEME_FILE, JSON.stringify(theme, null, 2));
}

function loadWindowState() {
  try {
    return JSON.parse(fs.readFileSync(STATE_FILE, 'utf-8'));
  } catch {
    return null;
  }
}

function saveWindowState() {
  if (!mainWindow || mainWindow.isDestroyed()) return;
  try {
    const bounds = mainWindow.getBounds();
    const state = {
      x: bounds.x,
      y: bounds.y,
      width: bounds.width,
      height: bounds.height,
      alwaysOnTop: mainWindow.isAlwaysOnTop()
    };
    fs.mkdirSync(CONFIG_DIR, { recursive: true });
    fs.writeFileSync(STATE_FILE, JSON.stringify(state));
  } catch {}
}

// ═══════════════════ Recent Files ═══════════════════

function loadRecentFiles() {
  try {
    return JSON.parse(fs.readFileSync(RECENT_FILE, 'utf-8'));
  } catch {
    return [];
  }
}

function addRecentFile(filePath) {
  let recent = loadRecentFiles();
  recent = recent.filter(f => f !== filePath);
  recent.unshift(filePath);
  if (recent.length > 20) recent = recent.slice(0, 20);
  fs.mkdirSync(CONFIG_DIR, { recursive: true });
  fs.writeFileSync(RECENT_FILE, JSON.stringify(recent, null, 2));
}

// ═══════════════════ File Watching ═══════════════════

function watchFile(filePath) {
  if (fileWatchers[filePath]) return;
  try {
    let debounceTimer = null;
    const watcher = fs.watch(filePath, (eventType) => {
      if (eventType === 'change') {
        if (debounceTimer) clearTimeout(debounceTimer);
        debounceTimer = setTimeout(() => {
          try {
            const content = fs.readFileSync(filePath, 'utf-8');
            if (mainWindow && !mainWindow.isDestroyed()) {
              mainWindow.webContents.send('file-changed', { filePath, content });
            }
          } catch {}
        }, 250);
      }
    });
    fileWatchers[filePath] = watcher;
  } catch {}
}

function unwatchFile(filePath) {
  if (fileWatchers[filePath]) {
    fileWatchers[filePath].close();
    delete fileWatchers[filePath];
  }
}

// ═══════════════════ Window ═══════════════════

function createWindow(startFiles = filesFromArgv(process.argv)) {
  const saved = loadWindowState();

  // Default size: PORTRAIT 8.5x11 aspect (Jay, 2026-12-14 — overrides the checklist's
  // 1600x900 rollout default for this reader). Saved-bounds restore still wins; with no
  // saved bounds the compositor places the window.
  const defaults = {
    width: 1140,
    height: 1450
  };
  const bounds = saved || defaults;

  const theme = loadThemeConfig();
  let windowBg = '#0d1117';
  if (theme.preset === 'auto' && theme.detected) {
    windowBg = theme.detected.bg;
  } else if (theme.preset === 'auto-fallback') {
    const det = detectTerminalColors();
    if (det) windowBg = det.bg;
  }

  mainWindow = new BrowserWindow({
    ...bounds,
    minWidth: 400,
    minHeight: 500,
    frame: false,
    transparent: true,
    backgroundColor: '#00000000',
    hasShadow: false,
    alwaysOnTop: saved?.alwaysOnTop || false,
    // Compositor (Hyprland) and macOS resize natively; app chrome turns the system resize
    // border off so the renderer's grab strips on the visible panel edge do the resizing.
    resizable: !usesAppDrawnResize(process.platform, WINDOW_CHROME),
    skipTaskbar: false,
    title: 'MD Float',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,  // Required: preload.js uses CommonJS require() for marked/hljs
      // Chrome mode computed in the main process (real env), read from process.argv in the
      // preload — never from process.env there.
      additionalArguments: [`--window-chrome=${WINDOW_CHROME}`]
    }
  });

  mainWindow.loadFile(path.join(__dirname, 'renderer', 'index.html'));

  mainWindow.on('close', saveWindowState);
  mainWindow.on('moved', saveWindowState);
  mainWindow.on('resized', saveWindowState);

  mainWindow.on('closed', () => {
    // Clean up all file watchers
    Object.keys(fileWatchers).forEach(unwatchFile);
    mainWindow = null;
  });

  mainWindow.webContents.on('did-finish-load', () => {
    mainWindow.webContents.send('pin-state', mainWindow.isAlwaysOnTop());
    const theme = loadThemeConfig();
    mainWindow.webContents.send('theme-config', theme);

    // Open files passed via CLI args (or by a launch that arrived while no window existed)
    startFiles.forEach(openFileAndSend);
  });
}

function openFileAndSend(filePath) {
  try {
    const stat = fs.statSync(filePath);
    if (!stat.isFile()) return;
    if (stat.size > 10 * 1024 * 1024) {
      if (mainWindow && !mainWindow.isDestroyed()) {
        mainWindow.webContents.send('open-error', { filePath, error: 'File exceeds 10MB limit' });
      }
      return;
    }
    const content = fs.readFileSync(filePath, 'utf-8');
    addRecentFile(filePath);
    watchFile(filePath);
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.webContents.send('file-opened', {
        filePath,
        filename: path.basename(filePath),
        directory: path.dirname(filePath),
        content,
        size: stat.size,
        modified: stat.mtime.toISOString()
      });
    }
  } catch (e) {
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.webContents.send('open-error', { filePath, error: e.message });
    }
  }
}

// ═══════════════════ Path Validation ═══════════════════

/**
 * Validate that a file path is an absolute path pointing to a real file
 * and does not escape via path traversal tricks.
 */
function isValidFilePath(filePath) {
  if (typeof filePath !== 'string' || !filePath) return false;
  if (!path.isAbsolute(filePath)) return false;
  // Normalize to resolve any .. segments and re-check
  const normalized = path.normalize(filePath);
  if (normalized !== filePath) return false;
  return true;
}

// ═══════════════════ IPC Handlers ═══════════════════

// Asks the window manager to minimize, and hides instead where it has no minimized state.
const minimizeWindow = createWindowMinimizer();

// On Hyprland, Electron's minimize()/maximize() are no-ops: min/max go through the desktop's
// own commands, addressed to this window by main-process pid. Electron calls stay as the
// fallback everywhere else (and when the desktop round-trip fails).
const hyprlandControls =
  WINDOW_CHROME === 'compositor'
    ? new HyprlandWindowControls(execFilePort, process.pid)
    : null;

ipcMain.handle('open-file-dialog', async () => {
  const result = await dialog.showOpenDialog(mainWindow, {
    properties: ['openFile', 'multiSelections'],
    filters: [
      { name: 'Markdown & Text', extensions: ['md', 'markdown', 'txt', 'text', 'log'] },
      { name: 'Data Files', extensions: ['json', 'csv', 'xml', 'yaml', 'yml', 'toml'] },
      { name: 'Code Files', extensions: ['js', 'ts', 'py', 'sh', 'bash', 'go', 'rs', 'rb', 'java', 'c', 'cpp', 'h', 'css', 'html', 'htm', 'sql'] },
      { name: 'Config Files', extensions: ['conf', 'cfg', 'ini', 'env', 'properties'] },
      { name: 'All Files', extensions: ['*'] }
    ]
  });
  if (!result.canceled && result.filePaths.length > 0) {
    result.filePaths.forEach(fp => openFileAndSend(fp));
    return result.filePaths;
  }
  return [];
});

ipcMain.handle('open-paths', (_event, paths) => {
  if (!Array.isArray(paths)) return [];
  const opened = [];
  for (const p of paths) {
    if (isValidFilePath(p)) {
      openFileAndSend(p);
      opened.push(p);
    }
  }
  return opened;
});

// Drag-and-drop: the preload resolves real paths with webUtils.getPathForFile and tells the
// main process whether a dropped path is a folder (folders are not readable as files here —
// the renderer toasts instead of silently ignoring).
ipcMain.handle('is-directory', (_event, value) => {
  if (typeof value !== 'string' || !path.isAbsolute(value)) return false;
  try {
    return fs.statSync(value).isDirectory();
  } catch {
    return false;
  }
});

ipcMain.handle('read-file', (event, filePath) => {
  if (!isValidFilePath(filePath)) {
    return { content: null, error: 'Invalid file path' };
  }
  try {
    const content = fs.readFileSync(filePath, 'utf-8');
    return { content, error: null };
  } catch (e) {
    return { content: null, error: e.message };
  }
});

ipcMain.handle('get-recent-files', () => {
  return loadRecentFiles().filter(f => {
    try { return fs.statSync(f).isFile(); } catch { return false; }
  }).slice(0, 10);
});

ipcMain.on('watch-file', (event, filePath) => {
  if (isValidFilePath(filePath)) watchFile(filePath);
});

ipcMain.on('unwatch-file', (event, filePath) => {
  if (isValidFilePath(filePath)) unwatchFile(filePath);
});

ipcMain.on('toggle-pin', () => {
  if (mainWindow && !mainWindow.isDestroyed()) {
    const isPinned = mainWindow.isAlwaysOnTop();
    mainWindow.setAlwaysOnTop(!isPinned);
    mainWindow.webContents.send('pin-state', !isPinned);
    saveWindowState();
  }
});

ipcMain.on('minimize-window', async () => {
  if (hyprlandControls && (await hyprlandControls.minimize().catch(() => false))) return;
  minimizeWindow(mainWindow);
});

ipcMain.on('maximize-window', async () => {
  if (hyprlandControls && (await hyprlandControls.toggleMaximize().catch(() => false))) return;
  if (mainWindow && !mainWindow.isDestroyed()) {
    if (mainWindow.isMaximized()) {
      mainWindow.unmaximize();
    } else {
      mainWindow.maximize();
    }
  }
});

// App-drawn resize (app chrome): the renderer's grab strips move/size the window via IPC.
// NOTE the signature: raw ipcMain.handle passes the event first — bounds are the SECOND arg.
ipcMain.handle('window-get-bounds', () => {
  if (!mainWindow || mainWindow.isDestroyed()) return null;
  return mainWindow.getBounds();
});

ipcMain.handle('window-set-bounds', (_event, value) => {
  // Matches minWidth/minHeight on the BrowserWindow.
  const bounds = sanitizeBounds(value, { width: 400, height: 500 });
  if (bounds && mainWindow && !mainWindow.isDestroyed()) mainWindow.setBounds(bounds);
});

ipcMain.on('close-window', () => {
  if (mainWindow) mainWindow.close();
});

const VALID_THEME_PRESETS = new Set([
  'auto', 'auto-fallback', 'neo-noir', 'github-dark', 'dracula', 'nord',
  'monokai', 'one-dark', 'solarized-dark', 'catppuccin-mocha'
]);

ipcMain.on('set-theme', (event, theme) => {
  if (!theme || typeof theme !== 'object' || typeof theme.preset !== 'string') return;
  if (!VALID_THEME_PRESETS.has(theme.preset)) return;
  saveThemeConfig(theme);
  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.webContents.send('theme-config', theme);
  }
});

ipcMain.handle('get-theme', () => {
  return loadThemeConfig();
});

ipcMain.handle('detect-terminal-colors', () => {
  return detectTerminalColors();
});

ipcMain.handle('open-external', async (event, url) => {
  try {
    const parsed = new URL(url);
    if (['http:', 'https:', 'mailto:'].includes(parsed.protocol)) {
      await shell.openExternal(url);
    }
  } catch {}
});

// ═══════════════════ LLM Speech Rewrite (Z.AI GLM-5) ═══════════════════

const ZAI_API_KEY = process.env.ZAI_API_KEY || '';
const ZAI_HOST = 'api.z.ai';
const ZAI_PATH = '/api/coding/paas/v4/chat/completions';
const ZAI_MODEL = 'glm-4.5-air';

const SPEECH_REWRITE_PROMPT = `You are a text-to-speech preprocessor. Your job is to rewrite the given text so it sounds natural when read aloud by a TTS voice.

Rules:
- Keep ALL factual content, numbers, names, and meaning identical
- Rewrite for spoken delivery: flowing sentences, natural rhythm, conversational tone
- Turn bullet points and lists into flowing prose
- Convert table data into natural comparisons or descriptions
- Make numbers conversational when appropriate ("about 750 thousand" instead of "$750K", "forty years" instead of "40 years")
- Spell out abbreviations on first use if they'd sound awkward spoken ("PE firms" is fine, but "DBA" should be "doing business as")
- Skip or naturally incorporate metadata lines (dates, classification headers, file references)
- Add natural transitions between sections and topics
- Use punctuation that guides speech rhythm: commas for breath pauses, periods for full stops, ellipses for longer pauses
- Do NOT add commentary, introductions, or meta-statements about the text
- Do NOT say things like "this document discusses" or "the following section covers"
- Do NOT add information that isn't in the original
- Output ONLY the rewritten text, nothing else`;

ipcMain.handle('llm-rewrite', (event, text) => {
  if (!ZAI_API_KEY) {
    return Promise.resolve({ text: null, error: 'ZAI_API_KEY not set — LLM rewrite disabled' });
  }
  if (typeof text !== 'string') {
    return Promise.resolve({ text: null, error: 'Invalid input' });
  }
  return new Promise((resolve) => {
    const payload = JSON.stringify({
      model: ZAI_MODEL,
      messages: [
        { role: 'system', content: SPEECH_REWRITE_PROMPT },
        { role: 'user', content: text }
      ],
      temperature: 0.3,
      max_tokens: 8192
    });

    const req = https.request({
      hostname: ZAI_HOST,
      port: 443,
      path: ZAI_PATH,
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer ' + ZAI_API_KEY,
        'Content-Length': Buffer.byteLength(payload)
      }
    }, (res) => {
      let body = '';
      res.on('data', chunk => body += chunk);
      res.on('end', () => {
        if (res.statusCode !== 200) {
          resolve({ text: null, error: 'GLM-5 returned ' + res.statusCode + ': ' + body.slice(0, 200) });
          return;
        }
        try {
          const data = JSON.parse(body);
          const rewritten = data.choices[0].message.content;
          resolve({ text: rewritten, error: null });
        } catch (e) {
          resolve({ text: null, error: 'Failed to parse GLM-5 response: ' + e.message });
        }
      });
    });

    req.on('error', (err) => {
      resolve({ text: null, error: 'GLM-5 connection failed: ' + err.message });
    });

    req.setTimeout(120000, () => {
      req.destroy();
      resolve({ text: null, error: 'GLM-5 request timed out' });
    });

    req.write(payload);
    req.end();
  });
});

// ═══════════════════ TTS (Kokoro) ═══════════════════

const TTS_HOST = 'localhost';
const TTS_PORT = 8880;
const TTS_MODEL = 'kokoro';
const TTS_VOICE = 'af_bella';

let ttsAbortController = null;

ipcMain.handle('tts-speak', (event, text) => {
  if (typeof text !== 'string' || !text.trim()) {
    return Promise.resolve({ error: 'Invalid TTS input' });
  }
  return new Promise((resolve, reject) => {
    const payload = JSON.stringify({
      model: TTS_MODEL,
      voice: TTS_VOICE,
      input: text,
      response_format: 'mp3'
    });

    const req = http.request({
      hostname: TTS_HOST,
      port: TTS_PORT,
      path: '/v1/audio/speech',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(payload)
      }
    }, (res) => {
      if (res.statusCode !== 200) {
        let body = '';
        res.on('data', chunk => body += chunk);
        res.on('end', () => resolve({ error: 'TTS returned ' + res.statusCode + ': ' + body }));
        return;
      }

      const chunks = [];
      res.on('data', chunk => chunks.push(chunk));
      res.on('end', () => {
        const buffer = Buffer.concat(chunks);
        resolve({ audio: buffer.toString('base64'), error: null });
      });
    });

    req.on('error', (err) => {
      resolve({ error: 'TTS connection failed: ' + err.message });
    });

    req.setTimeout(60000, () => {
      req.destroy();
      resolve({ error: 'TTS request timed out' });
    });

    // Store abort handle
    ttsAbortController = { abort: () => req.destroy() };

    req.write(payload);
    req.end();
  });
});

ipcMain.on('tts-stop', () => {
  if (ttsAbortController) {
    ttsAbortController.abort();
    ttsAbortController = null;
  }
});

// ═══════════════════ Platform Flags ═══════════════════

if (WINDOW_CHROME === 'compositor') {
  // Hyprland: run native Wayland so the title-bar drag (xdg move) works. Electron only
  // auto-picks Wayland when XDG_SESSION_TYPE=wayland, which a shell started outside the
  // desktop session lacks; under XWayland the title bar cannot drag the window.
  app.commandLine.appendSwitch('ozone-platform', 'wayland');
} else if (process.platform === 'linux') {
  // Native Wayland cannot move a window, so left/top app-drawn resize would fail.
  // Desktops that need app-drawn resize (GNOME, KDE...) run through XWayland instead.
  app.commandLine.appendSwitch('ozone-platform', 'x11');
}

if (process.platform === 'linux') {
  app.commandLine.appendSwitch('no-sandbox');
  app.commandLine.appendSwitch('enable-transparent-visuals');
  // Renderer dies at startup where /dev/shm is restricted.
  app.commandLine.appendSwitch('disable-dev-shm-usage');
  // GPU-compositing deadlock trap: this switch is SKIPPED when the chrome is 'compositor' —
  // combined with a hidden-until-ready-to-show window it never composites a first frame on
  // native Wayland and the window never appears. Keep it on app-chrome desktops.
  if (WINDOW_CHROME === 'app') {
    app.commandLine.appendSwitch('disable-gpu-compositing');
  }
}

// ═══════════════════ App Lifecycle ═══════════════════

// Keyboard zoom (Ctrl+= / Ctrl+- / Ctrl+0) on EVERY webContents — main window, BrowserViews
// and webviews alike — because embedded surfaces route keys to the focused view and a
// main-window-only handler never fires. Key-code based, so Linux layouts that report
// Ctrl+- differently still zoom out.
app.on('web-contents-created', (_event, contents) => {
  if (['window', 'browserView', 'webview'].includes(contents.getType())) {
    attachZoomShortcuts(contents, process.platform);
  }
});

// One window: opening another file (e.g. double-click in the file manager) adds a tab
// to the running window instead of starting a second app.
if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  app.on('second-instance', (_event, argv, cwd) => {
    // App alive but its window is gone: a launch must still open a window, never do nothing.
    if (!mainWindow || mainWindow.isDestroyed()) {
      createWindow(filesFromArgv(argv, cwd));
      return;
    }
    filesFromArgv(argv, cwd).forEach(openFileAndSend);
    if (mainWindow.isMinimized()) mainWindow.restore();
    mainWindow.show();
    mainWindow.focus();
  });
  app.whenReady().then(() => {
    createWindow();
  });
}

app.on('window-all-closed', () => {
  app.quit();
});

app.on('activate', () => {
  if (!mainWindow) createWindow();
});
