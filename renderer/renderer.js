// MD Float — Renderer Process

// ═══════════════════ Theme Engine ═══════════════════

const THEME_PRESETS = {
  'neo-noir': {
    label: 'Neo-Noir Glass',
    description: 'Floating glass panels, teal accents',
    cssClass: 'theme-neo-noir',
    colors: null  // uses :root defaults — no overrides needed
  },
  'auto': { label: 'Auto (Terminal)', description: 'Matches your GNOME Terminal colors' },
  'github-dark': {
    label: 'GitHub Dark',
    cssClass: 'theme-github-dark',
    colors: {
      bgPrimary: '#0d1117', bgSecondary: '#161b22', bgTertiary: '#21262d',
      bgHover: '#30363d', border: '#30363d', borderLight: '#21262d',
      textPrimary: '#e6edf3', textSecondary: '#8b949e', textMuted: '#484f58',
      accent: '#58a6ff', accentDim: '#1f6feb',
      green: '#3fb950', yellow: '#d29922', red: '#f85149'
    }
  },
  'dracula': {
    label: 'Dracula',
    cssClass: 'theme-dracula',
    colors: {
      bgPrimary: '#282a36', bgSecondary: '#21222c', bgTertiary: '#343746',
      bgHover: '#44475a', border: '#44475a', borderLight: '#343746',
      textPrimary: '#f8f8f2', textSecondary: '#bfbfbf', textMuted: '#6272a4',
      accent: '#bd93f9', accentDim: '#9b6bdf',
      green: '#50fa7b', yellow: '#f1fa8c', red: '#ff5555'
    }
  },
  'nord': {
    label: 'Nord',
    cssClass: 'theme-nord',
    colors: {
      bgPrimary: '#2e3440', bgSecondary: '#3b4252', bgTertiary: '#434c5e',
      bgHover: '#4c566a', border: '#4c566a', borderLight: '#434c5e',
      textPrimary: '#eceff4', textSecondary: '#d8dee9', textMuted: '#4c566a',
      accent: '#88c0d0', accentDim: '#5e81ac',
      green: '#a3be8c', yellow: '#ebcb8b', red: '#bf616a'
    }
  },
  'monokai': {
    label: 'Monokai',
    cssClass: 'theme-monokai',
    colors: {
      bgPrimary: '#272822', bgSecondary: '#1e1f1c', bgTertiary: '#3e3d32',
      bgHover: '#49483e', border: '#49483e', borderLight: '#3e3d32',
      textPrimary: '#f8f8f2', textSecondary: '#cfcfc2', textMuted: '#75715e',
      accent: '#66d9ef', accentDim: '#38a5c5',
      green: '#a6e22e', yellow: '#e6db74', red: '#f92672'
    }
  },
  'one-dark': {
    label: 'One Dark',
    cssClass: 'theme-one-dark',
    colors: {
      bgPrimary: '#282c34', bgSecondary: '#21252b', bgTertiary: '#2c313a',
      bgHover: '#3a3f4b', border: '#3a3f4b', borderLight: '#2c313a',
      textPrimary: '#abb2bf', textSecondary: '#9da5b4', textMuted: '#5c6370',
      accent: '#61afef', accentDim: '#3b84c4',
      green: '#98c379', yellow: '#e5c07b', red: '#e06c75'
    }
  },
  'solarized-dark': {
    label: 'Solarized Dark',
    cssClass: 'theme-solarized-dark',
    colors: {
      bgPrimary: '#002b36', bgSecondary: '#073642', bgTertiary: '#094959',
      bgHover: '#0a5a6e', border: '#094959', borderLight: '#073642',
      textPrimary: '#839496', textSecondary: '#657b83', textMuted: '#586e75',
      accent: '#268bd2', accentDim: '#1a6091',
      green: '#859900', yellow: '#b58900', red: '#dc322f'
    }
  },
  'catppuccin-mocha': {
    label: 'Catppuccin Mocha',
    cssClass: 'theme-catppuccin-mocha',
    colors: {
      bgPrimary: '#1e1e2e', bgSecondary: '#181825', bgTertiary: '#313244',
      bgHover: '#45475a', border: '#45475a', borderLight: '#313244',
      textPrimary: '#cdd6f4', textSecondary: '#bac2de', textMuted: '#6c7086',
      accent: '#89b4fa', accentDim: '#5d8fd4',
      green: '#a6e3a1', yellow: '#f9e2af', red: '#f38ba8'
    }
  }
};

let currentThemeName = 'neo-noir';

// All non-neo-noir CSS class names for cleanup
const ALL_THEME_CLASSES = [
  'theme-github-dark', 'theme-dracula', 'theme-nord', 'theme-monokai',
  'theme-one-dark', 'theme-solarized-dark', 'theme-catppuccin-mocha'
];

// All CSS vars we set via setProperty — must clear when reverting to neo-noir
const ALL_OVERRIDEABLE_VARS = [
  '--bg-primary','--bg-secondary','--bg-tertiary','--bg-hover','--border','--border-light',
  '--text-primary','--text-secondary','--text-muted','--accent','--accent-dim','--accent-teal',
  '--green','--yellow','--red','--gradient-card','--gradient-bg','--border-subtle',
  '--bg-void','--bg-card','--bg-card-hover','--text-heading','--text-dim',
  '--success','--warning','--error','--accent-teal-dim','--font-mono'
];

function applyThemeColors(colors, font) {
  // Remove all theme class overrides — neo-noir uses :root defaults
  ALL_THEME_CLASSES.forEach(c => document.documentElement.classList.remove(c));

  const root = document.documentElement;

  if (!colors) {
    // Revert to neo-noir: clear all inline overrides so :root CSS vars take effect
    ALL_OVERRIDEABLE_VARS.forEach(v => root.style.removeProperty(v));
    return;
  }
  root.style.setProperty('--bg-primary', colors.bgPrimary);
  root.style.setProperty('--bg-secondary', colors.bgSecondary);
  root.style.setProperty('--bg-tertiary', colors.bgTertiary);
  root.style.setProperty('--bg-hover', colors.bgHover);
  root.style.setProperty('--border', colors.border);
  root.style.setProperty('--border-light', colors.borderLight);
  root.style.setProperty('--text-primary', colors.textPrimary);
  root.style.setProperty('--text-secondary', colors.textSecondary);
  root.style.setProperty('--text-muted', colors.textMuted);
  root.style.setProperty('--accent', colors.accent);
  root.style.setProperty('--accent-dim', colors.accentDim);
  root.style.setProperty('--accent-teal', colors.accent);
  root.style.setProperty('--green', colors.green);
  root.style.setProperty('--yellow', colors.yellow);
  root.style.setProperty('--red', colors.red);
  // Also update gradient tokens for non-neo-noir themes
  root.style.setProperty('--gradient-card', 'linear-gradient(145deg, ' + colors.bgSecondary + ', ' + colors.bgTertiary + ')');
  root.style.setProperty('--gradient-bg', 'linear-gradient(160deg, ' + colors.bgPrimary + ', ' + colors.bgSecondary + ')');
  root.style.setProperty('--border-subtle', colors.border);
  root.style.setProperty('--border-light', colors.borderLight);
  root.style.setProperty('--bg-void', colors.bgPrimary);
  root.style.setProperty('--bg-card', colors.bgSecondary);
  root.style.setProperty('--bg-card-hover', colors.bgHover);
  root.style.setProperty('--text-heading', colors.textPrimary);
  root.style.setProperty('--text-dim', colors.textMuted);
  root.style.setProperty('--success', colors.green);
  root.style.setProperty('--warning', colors.yellow);
  root.style.setProperty('--error', colors.red);
  root.style.setProperty('--accent-teal-dim', colors.accentDim ? colors.accentDim + '33' : 'rgba(88,166,255,0.12)');
  if (font) {
    // Sanitize: strip anything that could escape the CSS string context (quotes, parens, semicolons)
    const safeFontName = font.replace(/\s+\d+$/, '').replace(/['"();\\]/g, '');
    if (safeFontName) {
      root.style.setProperty('--font-mono', "'" + safeFontName + "', monospace");
    }
  }
}

function deriveFullPalette(bg, fg, palette) {
  function hexToRgb(hex) {
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    return [r, g, b];
  }
  function rgbToHex(r, g, b) {
    return '#' + [r, g, b].map(n => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, '0')).join('');
  }
  function mix(hex1, hex2, t) {
    const [r1, g1, b1] = hexToRgb(hex1);
    const [r2, g2, b2] = hexToRgb(hex2);
    return rgbToHex(r1 + (r2 - r1) * t, g1 + (g2 - g1) * t, b1 + (b2 - b1) * t);
  }
  function lighten(hex, amount) { return mix(hex, '#ffffff', amount); }
  function darken(hex, amount) { return mix(hex, '#000000', amount); }

  const red    = (palette && palette[1])  || '#f85149';
  const green  = (palette && palette[2])  || '#3fb950';
  const yellow = (palette && palette[3])  || '#d29922';
  const blue   = (palette && palette[4])  || '#58a6ff';

  return {
    bgPrimary: bg,
    bgSecondary: lighten(bg, 0.05),
    bgTertiary: lighten(bg, 0.1),
    bgHover: lighten(bg, 0.15),
    border: lighten(bg, 0.15),
    borderLight: lighten(bg, 0.08),
    textPrimary: fg,
    textSecondary: mix(fg, bg, 0.3),
    textMuted: mix(fg, bg, 0.6),
    accent: blue,
    accentDim: darken(blue, 0.3),
    green: green,
    yellow: yellow,
    red: red
  };
}

function applyThemeConfig(config) {
  if ((config.preset === 'auto' || config.preset === 'auto-fallback') && config.detected) {
    currentThemeName = 'auto';
    const colors = deriveFullPalette(config.detected.bg, config.detected.fg, config.detected.palette);
    applyThemeColors(colors, config.detected.font);
    updateThemeButton();
    return;
  }

  if (config.preset === 'auto-fallback') {
    currentThemeName = 'neo-noir';
    applyThemeColors(null);
    updateThemeButton();
    return;
  }

  const preset = THEME_PRESETS[config.preset];
  if (preset) {
    currentThemeName = config.preset;
    applyThemeColors(preset.colors || null);
    updateThemeButton();
  }
}

function updateThemeButton() {
  const btn = document.getElementById('btn-theme');
  if (!btn) return;
  const preset = THEME_PRESETS[currentThemeName];
  btn.title = 'Theme: ' + (preset ? preset.label : currentThemeName);
}

function showThemePicker() {
  const existing = document.getElementById('theme-picker');
  if (existing) { existing.remove(); return; }

  const picker = document.createElement('div');
  picker.id = 'theme-picker';
  picker.className = 'theme-picker';

  Object.keys(THEME_PRESETS).forEach(key => {
    const preset = THEME_PRESETS[key];
    const item = document.createElement('div');
    item.className = 'theme-item' + (key === currentThemeName ? ' active' : '');

    const swatch = document.createElement('span');
    swatch.className = 'theme-swatch';
    if (preset.colors) {
      swatch.style.background = preset.colors.bgPrimary;
      swatch.style.borderColor = preset.colors.accent;
    } else if (key === 'neo-noir') {
      swatch.style.background = '#0a0b0e';
      swatch.style.borderColor = '#14b8a6';
    } else {
      // auto theme — show half dark / half light
      swatch.style.background = 'linear-gradient(135deg, #1a1b1f 50%, #d0cfcc 50%)';
      swatch.style.borderColor = '#14b8a6';
    }

    const label = document.createElement('span');
    label.className = 'theme-label';
    label.textContent = preset.label;

    item.appendChild(swatch);
    item.appendChild(label);

    item.addEventListener('click', () => {
      const config = { preset: key };
      window.mdFloat.setTheme(config);
      if (key === 'auto') {
        window.mdFloat.detectTerminalColors().then(detected => {
          applyThemeConfig({ preset: 'auto', detected });
        });
      } else {
        applyThemeConfig(config);
      }
      picker.remove();
      showToast('Theme: ' + preset.label);
    });

    picker.appendChild(item);
  });

  document.body.appendChild(picker);

  setTimeout(() => {
    document.addEventListener('click', function closeHandler(e) {
      if (!picker.contains(e.target) && e.target.id !== 'btn-theme') {
        picker.remove();
        document.removeEventListener('click', closeHandler);
      }
    });
  }, 10);
}

window.mdFloat.onThemeConfig(applyThemeConfig);

// ═══════════════════ State ═══════════════════

const openFiles = [];  // { filePath, filename, directory, content, type, language, size, modified }
let activeIndex = -1;
let showRaw = false;

// ═══════════════════ File Type Detection ═══════════════════

const EXT_MAP = {
  md: { type: 'markdown', language: '' },
  markdown: { type: 'markdown', language: '' },
  txt: { type: 'text', language: '' },
  text: { type: 'text', language: '' },
  log: { type: 'text', language: '' },
  json: { type: 'json', language: 'json' },
  csv: { type: 'text', language: '' },
  xml: { type: 'code', language: 'xml' },
  yaml: { type: 'code', language: 'yaml' },
  yml: { type: 'code', language: 'yaml' },
  toml: { type: 'code', language: 'ini' },
  js: { type: 'code', language: 'javascript' },
  ts: { type: 'code', language: 'typescript' },
  py: { type: 'code', language: 'python' },
  sh: { type: 'code', language: 'bash' },
  bash: { type: 'code', language: 'bash' },
  go: { type: 'code', language: 'go' },
  rs: { type: 'code', language: 'rust' },
  rb: { type: 'code', language: 'ruby' },
  java: { type: 'code', language: 'java' },
  c: { type: 'code', language: 'c' },
  cpp: { type: 'code', language: 'cpp' },
  h: { type: 'code', language: 'c' },
  css: { type: 'code', language: 'css' },
  html: { type: 'code', language: 'html' },
  htm: { type: 'code', language: 'html' },
  sql: { type: 'code', language: 'sql' },
  conf: { type: 'code', language: 'ini' },
  cfg: { type: 'code', language: 'ini' },
  ini: { type: 'code', language: 'ini' },
  env: { type: 'code', language: 'bash' },
  properties: { type: 'code', language: 'properties' }
};

function detectFileType(filename) {
  const ext = filename.split('.').pop().toLowerCase();
  return EXT_MAP[ext] || { type: 'text', language: '' };
}

function formatFileSize(bytes) {
  if (bytes < 1024) return bytes + ' B';
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
  return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
}

// ═══════════════════ DOM Refs ═══════════════════

const tabsScroll = document.getElementById('tabs-scroll');
const fileCount = document.getElementById('file-count');
const fileFilename = document.getElementById('file-filename');
const fileType = document.getElementById('file-type');
const fileSize = document.getElementById('file-size');
const fileDirectory = document.getElementById('file-directory');
const emptyState = document.getElementById('empty-state');
const renderedContent = document.getElementById('rendered-content');
const rawContent = document.getElementById('raw-content');
const statusText = document.getElementById('status-text');
const statusBarItems = document.getElementById('statusBarItems');
const statusBarIndicator = document.getElementById('statusBarIndicator');
const btnPin = document.getElementById('btn-pin');
const btnAbout = document.getElementById('btn-about');
const btnMinimize = document.getElementById('btn-minimize');
const btnMaximize = document.getElementById('btn-maximize');
const btnClose = document.getElementById('btn-close');
const btnOpen = document.getElementById('btn-open');
const btnOpenEmpty = document.getElementById('btn-open-empty');
const btnTheme = document.getElementById('btn-theme');
const btnCopy = document.getElementById('btn-copy');
const btnPrint = document.getElementById('btn-print');
const btnRaw = document.getElementById('btn-raw');
const dropOverlay = document.getElementById('drop-overlay');

// ═══════════════════ Title Bar Controls ═══════════════════

btnPin.addEventListener('click', () => window.mdFloat.togglePin());
btnAbout.addEventListener('click', () => openAboutModal());
btnTheme.addEventListener('click', () => showThemePicker());
btnMinimize.addEventListener('click', () => window.mdFloat.minimizeWindow());
btnMaximize.addEventListener('click', () => window.mdFloat.maximizeWindow());
btnClose.addEventListener('click', () => window.mdFloat.closeWindow());

window.mdFloat.onPinState((pinned) => {
  btnPin.classList.toggle('pinned', pinned);
  btnPin.title = pinned ? 'Unpin from top' : 'Pin on top';
});

// ═══════════════════ About Modal ═══════════════════

function openAboutModal() {
  const overlay = document.getElementById('aboutOverlay');
  if (overlay) overlay.classList.add('active');
}

function closeAboutModal() {
  const overlay = document.getElementById('aboutOverlay');
  if (overlay) overlay.classList.remove('active');
}

window.openAboutModal = openAboutModal;
window.closeAboutModal = closeAboutModal;

document.getElementById('aboutCloseBtn').addEventListener('click', closeAboutModal);

document.getElementById('aboutOverlay').addEventListener('click', (e) => {
  if (e.target === e.currentTarget) closeAboutModal();
});

document.getElementById('aboutGithubLink').addEventListener('click', (e) => {
  e.preventDefault();
  const url = 'https://github.com/sanchez314c/md-float';
  if (window.mdFloat.openExternal) {
    window.mdFloat.openExternal(url);
  } else {
    window.open(url, '_blank');
  }
});

// ═══════════════════ Toolbar Actions ═══════════════════

function openFileDialog() {
  window.mdFloat.openFileDialog();
}

btnOpen.addEventListener('click', openFileDialog);
btnOpenEmpty.addEventListener('click', openFileDialog);

btnCopy.addEventListener('click', () => {
  if (activeIndex < 0) return;
  const file = openFiles[activeIndex];
  navigator.clipboard.writeText(file.content).then(() => {
    showToast('Copied to clipboard');
  });
});

btnRaw.addEventListener('click', () => {
  showRaw = !showRaw;
  btnRaw.classList.toggle('active', showRaw);
  btnRaw.textContent = showRaw ? 'Render' : 'Raw';
  renderActive();
});

function printActive() {
  if (activeIndex < 0) {
    showToast('No file to print');
    return;
  }
  // Chromium print dialog renders whatever is in #content; @media print
  // rules in styles.css strip the title bar, tabs, toolbar, status bar.
  window.print();
}

btnPrint.addEventListener('click', printActive);

// ═══════════════════ TTS (Kokoro) ═══════════════════

const btnTts = document.getElementById('btn-tts');
let ttsPlaying = false;
let ttsAborted = false;
let ttsAudio = null;
let ttsChunkQueue = [];
let ttsCurrentBlobUrl = null;

// Pause tokens that Kokoro interprets as natural silence
const PAUSE_LONG   = '\n\n... ... ...\n\n';  // ~1.5s — headings, horizontal rules
const PAUSE_MEDIUM = '\n\n... ...\n\n';       // ~1s   — paragraph breaks
const PAUSE_SHORT  = '\n...\n';               // ~0.5s — line breaks, list items
const PAUSE_BREATH = ' ... ';                 // ~0.3s — blockquote start, table rows

function stripToPlainText(content, type) {
  if (type === 'markdown') {
    // Phase 1: Inject structural pauses into raw markdown BEFORE rendering
    let md = content;

    // Horizontal rules → long pause (must come before heading detection)
    md = md.replace(/^[\s]*[-*_]{3,}[\s]*$/gm, PAUSE_LONG);

    // Headings → long pause before, short pause after
    md = md.replace(/^#{1,6}\s+(.+)$/gm, PAUSE_LONG + '$1.' + PAUSE_SHORT);

    // Blockquotes → breath pause before the line
    md = md.replace(/^>\s*(.+)$/gm, PAUSE_BREATH + '$1');

    // Unordered list items → short pause between
    md = md.replace(/^[\s]*[-*+]\s+(.+)$/gm, PAUSE_SHORT + '$1.');

    // Ordered list items → short pause between
    md = md.replace(/^[\s]*\d+\.\s+(.+)$/gm, PAUSE_SHORT + '$1.');

    // Checkbox list items (already handled by normalizer, but add pause)
    md = md.replace(/^[\s]*[-*+]\s+\[[ xX]\]\s+(.+)$/gm, PAUSE_SHORT + '$1.');

    // Table rows → breath pause (skip header separator rows)
    md = md.replace(/^\|[-:\s|]+\|$/gm, '');  // remove separator rows
    md = md.replace(/^\|(.+)\|$/gm, (_, row) => {
      const cells = row.split('|').map(c => c.trim()).filter(Boolean);
      return PAUSE_BREATH + cells.join(', ') + '.';
    });

    // Code blocks (fenced) → skip silently
    md = md.replace(/```[\w]*\n[\s\S]*?```/g, PAUSE_MEDIUM);

    // Double newlines (paragraph breaks) → medium pause
    md = md.replace(/\n\s*\n/g, PAUSE_MEDIUM);

    // Single newlines (soft line breaks) → short pause
    md = md.replace(/\n/g, PAUSE_SHORT);

    // Now strip any remaining markdown/HTML to plain text
    const html = window.mdFloat.renderMarkdown(md);
    const div = document.createElement('div');
    div.innerHTML = html;
    let text = div.textContent || '';

    // Collapse excessive pause tokens (max 3 dots in a row from merging)
    text = text.replace(/(?:\.\.\.\s*){4,}/g, '... ... ... ');
    text = text.replace(/\n{3,}/g, '\n\n');

    return text;
  }

  // Non-markdown: just add medium pauses at paragraph breaks
  let text = content;
  text = text.replace(/\n\s*\n/g, PAUSE_MEDIUM);
  text = text.replace(/\n/g, PAUSE_SHORT);
  return text;
}

const MONTH_NAMES = ['January','February','March','April','May','June','July','August','September','October','November','December'];

function ordinal(n) {
  const num = parseInt(n);
  const s = ['th','st','nd','rd'];
  const v = num % 100;
  return num + (s[(v - 20) % 10] || s[v] || s[0]);
}

function normalizeForSpeech(text) {
  let t = text;

  // ── Strip markdown artifacts ──
  t = t.replace(/\*{1,3}([^*]+)\*{1,3}/g, '$1');
  t = t.replace(/_{1,3}([^_]+)_{1,3}/g, '$1');
  t = t.replace(/~~([^~]+)~~/g, '$1');
  t = t.replace(/`{1,3}([^`]*)`{1,3}/g, '$1');

  // ── Checkboxes: ☐ ☑ ✓ ✗ [ ] [x] — strip silently ──
  t = t.replace(/☑|✓|\[x\]|\[X\]/g, '');
  t = t.replace(/☐|✗|\[ \]/g, '');

  // ── URLs → skip ──
  t = t.replace(/https?:\/\/[^\s)]+/g, '');

  // ── File paths → just the filename ──
  t = t.replace(/(?:\/[\w._-]+){2,}/g, (match) => {
    const parts = match.split('/');
    return parts[parts.length - 1];
  });

  // ── Filenames with extensions → speak naturally ──
  // e.g. tensor_memory_mvp.py → tensor memory mvp dot py
  t = t.replace(/\b([\w-]+)\.(py|js|ts|go|rs|rb|java|c|cpp|sh|md|json|yaml|yml|toml|sql|html|css|txt|log|csv|xml)\b/gi, (_, name, ext) => {
    const spaced = name.replace(/[_-]/g, ' ');
    return spaced + ' dot ' + ext;
  });

  // ── ISO dates: 2026-03-10 → March 10th, 2026 ──
  t = t.replace(/\b(\d{4})-(\d{2})-(\d{2})\b/g, (_, y, m, d) => {
    const mi = parseInt(m) - 1;
    const month = MONTH_NAMES[mi] || m;
    return month + ' ' + ordinal(d) + ', ' + y;
  });

  // ── US dates: 03/10/2026 ──
  t = t.replace(/\b(\d{1,2})\/(\d{1,2})\/(\d{4})\b/g, (_, m, d, y) => {
    const mi = parseInt(m) - 1;
    const month = MONTH_NAMES[mi] || m;
    return month + ' ' + ordinal(d) + ', ' + y;
  });

  // ── Times: 14:30 → 2:30 PM ──
  t = t.replace(/\b(\d{1,2}):(\d{2})(?::(\d{2}))?\b/g, (match, h, m) => {
    const hour = parseInt(h);
    if (hour > 23 || parseInt(m) > 59) return match;
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const h12 = hour === 0 ? 12 : hour > 12 ? hour - 12 : hour;
    return h12 + ':' + m + ' ' + ampm;
  });

  // ── Version numbers: v1.2.3 → version 1.2.3 ──
  t = t.replace(/\bv(\d+\.\d+(?:\.\d+)*)\b/gi, 'version $1');

  // ── Python version: Python 3.12 is fine, but "3.12" alone is fine too ──

  // ── Hex colors: #ff5500 → remove ──
  t = t.replace(/#[0-9a-fA-F]{3,8}\b/g, '');

  // ── Unicode arrows and symbols ──
  t = t.replace(/↔/g, ' and ');
  t = t.replace(/→/g, ' to ');
  t = t.replace(/←/g, ' from ');
  t = t.replace(/↑/g, ' up ');
  t = t.replace(/↓/g, ' down ');
  t = t.replace(/⇒|⇨/g, ' implies ');
  t = t.replace(/⇐|⇦/g, ' from ');
  t = t.replace(/∞/g, ' infinity ');
  t = t.replace(/≈/g, ' approximately equals ');
  t = t.replace(/≠/g, ' is not equal to ');
  t = t.replace(/≥/g, ' is greater than or equal to ');
  t = t.replace(/≤/g, ' is less than or equal to ');
  t = t.replace(/±/g, ' plus or minus ');
  t = t.replace(/∑/g, ' sum of ');
  t = t.replace(/∏/g, ' product of ');
  t = t.replace(/∫/g, ' integral of ');
  t = t.replace(/∂/g, ' partial ');
  t = t.replace(/∇/g, ' gradient ');
  t = t.replace(/⊗/g, ' tensor product ');
  t = t.replace(/⊕/g, ' direct sum ');
  t = t.replace(/·/g, ' dot ');
  t = t.replace(/×/g, ' cross ');
  t = t.replace(/√/g, ' square root of ');
  t = t.replace(/•/g, '. ');

  // ── Common acronyms → spoken form ──
  const ACRONYMS = {
    'MVP': 'M.V.P.', 'SVD': 'S.V.D.', 'API': 'A.P.I.', 'APIs': 'A.P.I.s',
    'SQL': 'sequel', 'SQLite': 'sequel lite', 'FAISS': 'face',
    'JSON': 'jason', 'YAML': 'yammel', 'TOML': 'tommel',
    'HTML': 'H.T.M.L.', 'CSS': 'C.S.S.', 'URL': 'U.R.L.', 'URLs': 'U.R.L.s',
    'HTTP': 'H.T.T.P.', 'HTTPS': 'H.T.T.P.S.',
    'GPU': 'G.P.U.', 'GPUs': 'G.P.U.s', 'CPU': 'C.P.U.', 'CPUs': 'C.P.U.s',
    'RAM': 'ram', 'ROM': 'rom', 'SSD': 'S.S.D.', 'HDD': 'H.D.D.',
    'CLI': 'C.L.I.', 'GUI': 'gooey', 'UI': 'U.I.', 'UX': 'U.X.',
    'AI': 'A.I.', 'ML': 'M.L.', 'LLM': 'L.L.M.', 'LLMs': 'L.L.M.s',
    'NLP': 'N.L.P.', 'NLU': 'N.L.U.',
    'TTS': 'T.T.S.', 'STT': 'S.T.T.', 'OCR': 'O.C.R.',
    'CUDA': 'cooda', 'GGUF': 'G.G.U.F.',
    'AWS': 'A.W.S.', 'GCP': 'G.C.P.', 'SSH': 'S.S.H.',
    'TCP': 'T.C.P.', 'UDP': 'U.D.P.', 'DNS': 'D.N.S.',
    'REST': 'rest', 'CRUD': 'crud', 'CORS': 'cores',
    'GFM': 'G.F.M.', 'CSP': 'C.S.P.',
    'IPC': 'I.P.C.', 'DOM': 'dom', 'CSRF': 'C.S.R.F.',
    'XSS': 'X.S.S.', 'UUID': 'U.U.I.D.',
    'CI': 'C.I.', 'CD': 'C.D.', 'PR': 'P.R.', 'PRs': 'P.R.s',
    'JWT': 'J.W.T.', 'OAuth': 'oh-auth', 'SSO': 'S.S.O.',
    'FIFO': 'fife-oh', 'LIFO': 'life-oh',
    'IEEE': 'I. triple E.', 'RFC': 'R.F.C.',
    'WASM': 'wasm', 'WASI': 'wasi',
    'ORM': 'O.R.M.', 'ODM': 'O.D.M.',
    'ETL': 'E.T.L.', 'CDC': 'C.D.C.',
    'NumPy': 'num pie', 'PyTorch': 'pie torch',
    'MNIST': 'M.N.I.S.T.',
    'RGB': 'R.G.B.', 'RGBA': 'R.G.B.A.',
    'EOF': 'E.O.F.', 'EOL': 'E.O.L.',
    'CSV': 'C.S.V.', 'XML': 'X.M.L.', 'PDF': 'P.D.F.',
    'IDE': 'I.D.E.', 'SDK': 'S.D.K.',
    'USB': 'U.S.B.', 'HDMI': 'H.D.M.I.',
    'REGEX': 'regex', 'REPL': 'repple',
    'STDIN': 'standard in', 'STDOUT': 'standard out', 'STDERR': 'standard error',
    'IO': 'I.O.', 'POSIX': 'posix',
    'TLS': 'T.L.S.', 'SSL': 'S.S.L.',
    'AES': 'A.E.S.', 'RSA': 'R.S.A.', 'SHA': 'sha',
    'HMAC': 'H.M.A.C.', 'PGP': 'P.G.P.'
  };

  // Match whole-word acronyms (case sensitive for uppercase ones)
  t = t.replace(/\b[A-Z][A-Za-z]*\b/g, (match) => {
    return ACRONYMS[match] || match;
  });

  // ── Math: superscript/caret notation ──
  // UV^T → U V transpose
  t = t.replace(/\^T\b/g, ' transpose');
  // x^2, x^{n+1}
  t = t.replace(/\^(\d+)/g, ' to the power of $1');
  t = t.replace(/\^\{([^}]+)\}/g, ' to the power of $1');
  // Subscript notation: x_i, a_n
  t = t.replace(/(\w)_(\w)\b/g, '$1 sub $2');

  // ── Currency ──
  t = t.replace(/\$(\d[\d,]*\.?\d*)/g, '$1 dollars');
  t = t.replace(/€(\d[\d,]*\.?\d*)/g, '$1 euros');
  t = t.replace(/£(\d[\d,]*\.?\d*)/g, '$1 pounds');

  // ── Percentages ──
  t = t.replace(/(\d+(?:\.\d+)?)\s*%/g, '$1 percent');

  // ── Data/time units ──
  t = t.replace(/(\d+(?:\.\d+)?)\s*TB\b/gi, '$1 terabytes');
  t = t.replace(/(\d+(?:\.\d+)?)\s*GB\b/gi, '$1 gigabytes');
  t = t.replace(/(\d+(?:\.\d+)?)\s*MB\b/gi, '$1 megabytes');
  t = t.replace(/(\d+(?:\.\d+)?)\s*KB\b/gi, '$1 kilobytes');
  t = t.replace(/(\d+(?:\.\d+)?)\s*ms\b/g, '$1 milliseconds');
  t = t.replace(/(\d+(?:\.\d+)?)\s*px\b/g, '$1 pixels');
  t = t.replace(/(\d+(?:\.\d+)?)\s*fps\b/gi, '$1 frames per second');
  t = t.replace(/(\d+(?:\.\d+)?)\s*Hz\b/g, '$1 hertz');
  t = t.replace(/(\d+(?:\.\d+)?)\s*kHz\b/g, '$1 kilohertz');
  t = t.replace(/(\d+(?:\.\d+)?)\s*GHz\b/g, '$1 gigahertz');

  // ── Math operators (ascii) ──
  t = t.replace(/(\d)\s*\*\s*(\d)/g, '$1 times $2');
  t = t.replace(/(\d)\s*\/\s*(\d)/g, '$1 divided by $2');
  t = t.replace(/\s*!=\s*/g, ' is not equal to ');
  t = t.replace(/\s*>=\s*/g, ' is greater than or equal to ');
  t = t.replace(/\s*<=\s*/g, ' is less than or equal to ');
  t = t.replace(/\s*===?\s*/g, ' equals ');
  t = t.replace(/(\w)\s*>\s*(\w)/g, '$1 is greater than $2');
  t = t.replace(/(\w)\s*<\s*(\w)/g, '$1 is less than $2');
  t = t.replace(/\s*\+\/-\s*/g, ' plus or minus ');
  t = t.replace(/(\d)\s*\+\s*(\d)/g, '$1 plus $2');
  t = t.replace(/(\d)\s*-\s*(\d)/g, '$1 minus $2');
  t = t.replace(/\bsqrt\(([^)]+)\)/g, 'square root of $1');

  // ── ASCII arrows ──
  t = t.replace(/->|=>/g, ' to ');
  t = t.replace(/<-/g, ' from ');

  // ── Special symbols ──
  t = t.replace(/&amp;/g, ' and ');
  t = t.replace(/&/g, ' and ');
  t = t.replace(/@/g, ' at ');
  t = t.replace(/#(\w+)/g, 'hashtag $1');
  t = t.replace(/\.\.\./g, '. ');
  t = t.replace(/—/g, ', ');
  t = t.replace(/–/g, ' to ');

  // ── Abbreviations ──
  t = t.replace(/\be\.g\.\s*/gi, 'for example, ');
  t = t.replace(/\bi\.e\.\s*/gi, 'that is, ');
  t = t.replace(/\betc\.\s*/gi, 'etcetera. ');
  t = t.replace(/\bvs\.?\s*/gi, 'versus ');
  t = t.replace(/\bw\/o\s*/g, 'without ');
  t = t.replace(/\bw\/\s*/g, 'with ');

  // ── Label/key patterns: "Source:" "Stack:" etc — natural colon pause ──
  t = t.replace(/\b(Source|Status|File|Stack|Goal|Phase|Step|Note|Warning|Error|Info|Type|Model|Voice|Host|Port|Path):\s*/g, '$1, ');

  // ── snake_case with 2+ underscores → spaced (for identifiers) ──
  t = t.replace(/\b\w+(?:_\w+){2,}\b/g, (match) => {
    return match.replace(/_/g, ' ');
  });

  // ── Single underscore compounds: good_result → good result ──
  t = t.replace(/\b(\w+)_(\w+)\b/g, '$1 $2');

  // ── camelCase (3+ humps) → spaced ──
  t = t.replace(/\b[a-z]+(?:[A-Z][a-z]+){2,}\b/g, (match) => {
    return match.replace(/([a-z])([A-Z])/g, '$1 $2').toLowerCase();
  });

  // ── Hyphenated tech terms: e5-large → e5 large, low-rank → low rank ──
  t = t.replace(/\b(\w+)-(\w+)\b/g, '$1 $2');

  // ── Cleanup ──
  t = t.replace(/\(\s*\)/g, '');           // empty parens
  t = t.replace(/\[\s*\]/g, '');           // empty brackets
  t = t.replace(/[{}[\]]/g, ' ');          // curly/square brackets
  t = t.replace(/\|/g, ', ');             // pipe
  t = t.replace(/\s{2,}/g, ' ');          // collapse whitespace
  t = t.replace(/^\s*[,.:]\s*/gm, '');    // leading punctuation on lines

  return t.trim();
}

function chunkText(text, maxLen) {
  const chunks = [];
  const paragraphs = text.split(/\n\s*\n/);
  let current = '';

  for (const para of paragraphs) {
    const trimmed = para.trim();
    if (!trimmed) continue;

    if (current.length + trimmed.length + 2 > maxLen && current.length > 0) {
      chunks.push(current.trim());
      current = '';
    }

    // If a single paragraph exceeds maxLen, split on sentences
    if (trimmed.length > maxLen) {
      if (current.length > 0) {
        chunks.push(current.trim());
        current = '';
      }
      const sentences = trimmed.match(/[^.!?]+[.!?]+\s*/g) || [trimmed];
      let sentBuf = '';
      for (const sent of sentences) {
        if (sentBuf.length + sent.length > maxLen && sentBuf.length > 0) {
          chunks.push(sentBuf.trim());
          sentBuf = '';
        }
        sentBuf += sent;
      }
      if (sentBuf.trim()) current = sentBuf;
    } else {
      current += (current ? '\n\n' : '') + trimmed;
    }
  }

  if (current.trim()) chunks.push(current.trim());
  return chunks.length > 0 ? chunks : [''];
}

async function startTTS() {
  if (activeIndex < 0) return;
  const file = openFiles[activeIndex];
  const rawText = stripToPlainText(file.content, file.type).trim();

  if (!rawText) {
    showToast('No text to read');
    return;
  }

  ttsAborted = false;
  ttsPlaying = true;
  btnTts.innerHTML = '&#9632;';
  btnTts.classList.add('loading');
  btnTts.classList.remove('playing');
  btnTts.title = 'Stop reading';

  const rawChunks = chunkText(rawText, 3000);
  const totalChunks = rawChunks.length;

  for (let i = 0; i < totalChunks; i++) {
    if (ttsAborted) break;

    // LLM rewrite
    updateStatus('Rewriting ' + (i + 1) + '/' + totalChunks + '...');
    let speechText;
    try {
      const llmResult = await window.mdFloat.llmRewrite(rawChunks[i]);
      if (ttsAborted) break;
      if (llmResult.error || !llmResult.text) {
        speechText = normalizeForSpeech(rawChunks[i]);
      } else {
        speechText = normalizeForSpeech(llmResult.text);
      }
    } catch (e) {
      speechText = normalizeForSpeech(rawChunks[i]);
    }

    if (!speechText || !speechText.trim()) {
      speechText = rawChunks[i];
    }

    // TTS synthesize and play each sub-chunk
    const ttsChunks = chunkText(speechText, 4000);

    for (let j = 0; j < ttsChunks.length; j++) {
      if (ttsAborted) break;

      updateStatus('Speaking ' + (i + 1) + '/' + totalChunks);
      const result = await window.mdFloat.ttsSpeak(ttsChunks[j]);

      if (ttsAborted) break;

      if (result.error) {
        showToast('TTS error: ' + result.error);
        stopTTS();
        return;
      }

      const binaryStr = atob(result.audio);
      const bytes = new Uint8Array(binaryStr.length);
      for (let k = 0; k < binaryStr.length; k++) {
        bytes[k] = binaryStr.charCodeAt(k);
      }
      const blob = new Blob([bytes], { type: 'audio/mpeg' });
      const url = URL.createObjectURL(blob);
      ttsCurrentBlobUrl = url;

      btnTts.classList.remove('loading');
      btnTts.classList.add('playing');

      await new Promise((resolve) => {
        ttsAudio = new Audio(url);
        ttsAudio.addEventListener('ended', () => {
          URL.revokeObjectURL(url);
          ttsCurrentBlobUrl = null;
          resolve();
        });
        ttsAudio.addEventListener('error', () => {
          URL.revokeObjectURL(url);
          ttsCurrentBlobUrl = null;
          resolve();
        });
        ttsAudio.play().catch(() => {
          URL.revokeObjectURL(url);
          ttsCurrentBlobUrl = null;
          resolve();
        });
      });
    }
  }

  if (!ttsAborted) {
    updateStatus('Ready');
    showToast('Finished reading');
  }
  stopTTS();
}

function stopTTS() {
  ttsAborted = true;
  ttsPlaying = false;
  if (ttsAudio) {
    ttsAudio.pause();
    ttsAudio.src = '';
    ttsAudio = null;
  }
  // Revoke any in-flight blob URL to prevent memory leak
  if (ttsCurrentBlobUrl) {
    URL.revokeObjectURL(ttsCurrentBlobUrl);
    ttsCurrentBlobUrl = null;
  }
  window.mdFloat.ttsStop();
  btnTts.innerHTML = '&#9654;'; // play triangle
  btnTts.classList.remove('playing', 'loading');
  btnTts.title = 'Read aloud (Ctrl+Shift+P)';
}

btnTts.addEventListener('click', () => {
  if (ttsPlaying) {
    stopTTS();
    updateStatus('TTS: Stopped');
  } else {
    startTTS();
  }
});

// ═══════════════════ Drag & Drop ═══════════════════

let dragCounter = 0;

document.addEventListener('dragenter', (e) => {
  e.preventDefault();
  dragCounter++;
  dropOverlay.classList.remove('hidden');
});

document.addEventListener('dragleave', (e) => {
  e.preventDefault();
  dragCounter--;
  if (dragCounter <= 0) {
    dragCounter = 0;
    dropOverlay.classList.add('hidden');
  }
});

document.addEventListener('dragover', (e) => {
  e.preventDefault();
  e.dataTransfer.dropEffect = 'copy';
});

document.addEventListener('drop', async (e) => {
  e.preventDefault();
  dragCounter = 0;
  dropOverlay.classList.add('hidden');

  // Resolve REAL paths SYNCHRONOUSLY, before the first await: dataTransfer is emptied once
  // the handler awaits, and File.path no longer exists on Electron 32+ (undefined → drops
  // silently did nothing). webUtils.getPathForFile comes through the preload.
  const paths = Array.from(e.dataTransfer ? e.dataTransfer.files : [])
    .map((file) => window.mdFloat.getPathForFile(file))
    .filter(Boolean);

  for (const p of paths) {
    // File already open? Switch to its tab
    const existingIdx = openFiles.findIndex((f) => f.filePath === p);
    if (existingIdx >= 0) {
      activeIndex = existingIdx;
      renderTabs();
      renderActive();
      continue;
    }
    // Dropped a folder where files are expected: say so, don't silently ignore it
    if (await window.mdFloat.isDirectory(p)) {
      showToast('Folders are not supported — drop files instead');
      continue;
    }
    // Same open path the picker button uses: main reads + watches, sends file-opened,
    // and onFileOpened → addFile does the tab bookkeeping.
    await window.mdFloat.openPaths([p]);
  }
});

// ═══════════════════ Keyboard Shortcuts ═══════════════════

document.addEventListener('keydown', (e) => {
  // Ctrl+O = open file
  if (e.ctrlKey && e.key === 'o') {
    e.preventDefault();
    openFileDialog();
  }
  // Ctrl+C = copy (only when no text selected)
  if (e.ctrlKey && e.key === 'c' && !window.getSelection().toString()) {
    e.preventDefault();
    btnCopy.click();
  }
  // Ctrl+R = toggle raw
  if (e.ctrlKey && e.key === 'r') {
    e.preventDefault();
    btnRaw.click();
  }
  // Ctrl+W = close active tab
  if (e.ctrlKey && e.key === 'w') {
    e.preventDefault();
    if (activeIndex >= 0) removeFile(activeIndex);
  }
  // Zoom (Ctrl+= / Ctrl+- / Ctrl+0) is handled in the MAIN process via
  // before-input-event on every webContents (zoom-shortcuts.js) — key-code based so it
  // works on every Linux layout, and applied exactly once. Renderer-side handlers removed.
  // Ctrl+Shift+P = play/stop TTS
  if (e.ctrlKey && e.shiftKey && e.key === 'P') {
    e.preventDefault();
    btnTts.click();
  }
  // Ctrl+P = print (must exclude shift so Ctrl+Shift+P still routes to TTS)
  if (e.ctrlKey && !e.shiftKey && e.key === 'p') {
    e.preventDefault();
    btnPrint.click();
  }
  // Ctrl+Tab / Ctrl+Shift+Tab = cycle tabs
  if (e.ctrlKey && e.key === 'Tab') {
    e.preventDefault();
    if (openFiles.length < 2) return;
    if (e.shiftKey) {
      activeIndex = (activeIndex - 1 + openFiles.length) % openFiles.length;
    } else {
      activeIndex = (activeIndex + 1) % openFiles.length;
    }
    renderTabs();
    renderActive();
  }
});

// ═══════════════════ File Reception ═══════════════════

window.mdFloat.onFileOpened((data) => {
  addFile(data);
});

window.mdFloat.onFileChanged((data) => {
  // Live reload: update content of matching file
  const idx = openFiles.findIndex(f => f.filePath === data.filePath);
  if (idx >= 0) {
    openFiles[idx].content = data.content;
    if (idx === activeIndex) {
      renderActive();
      showToast('Reloaded: ' + openFiles[idx].filename);
    }
    updateStatus('Updated: ' + openFiles[idx].filename);
  }
});

window.mdFloat.onOpenError((data) => {
  showToast('Error opening file: ' + data.error);
});

function addFile(data) {
  // Check if already open
  const existingIdx = openFiles.findIndex(f => f.filePath === data.filePath);
  if (existingIdx >= 0) {
    // Refresh content and switch to tab
    openFiles[existingIdx].content = data.content;
    openFiles[existingIdx].size = data.size;
    openFiles[existingIdx].modified = data.modified;
    activeIndex = existingIdx;
    renderTabs();
    renderActive();
    updateStatus('Refreshed: ' + data.filename);
    return;
  }

  const { type, language } = detectFileType(data.filename);

  openFiles.push({
    filePath: data.filePath,
    filename: data.filename,
    directory: data.directory,
    content: data.content,
    type,
    language,
    size: data.size,
    modified: data.modified
  });

  activeIndex = openFiles.length - 1;
  fileCount.textContent = String(openFiles.length);

  renderTabs();
  renderActive();
  updateStatus('Opened: ' + data.filename);
}

// ═══════════════════ Rendering ═══════════════════

function renderTabs() {
  tabsScroll.innerHTML = '';

  openFiles.forEach((file, i) => {
    const tab = document.createElement('div');
    tab.className = 'tab' + (i === activeIndex ? ' active' : '');

    const icon = document.createElement('span');
    icon.className = 'tab-icon';
    icon.textContent = getFileIcon(file.type);

    const label = document.createElement('span');
    label.className = 'tab-label';
    label.textContent = file.filename;

    tab.title = file.filePath;

    const close = document.createElement('span');
    close.className = 'tab-close';
    close.textContent = '\u2715';
    close.dataset.index = String(i);

    tab.appendChild(icon);
    tab.appendChild(label);
    tab.appendChild(close);

    tab.addEventListener('click', (e) => {
      if (e.target.classList.contains('tab-close')) {
        removeFile(parseInt(e.target.dataset.index));
        return;
      }
      activeIndex = i;
      renderTabs();
      renderActive();
    });

    tabsScroll.appendChild(tab);
  });

  const activeTab = tabsScroll.querySelector('.tab.active');
  if (activeTab) {
    activeTab.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'nearest' });
  }
}

function getFileIcon(type) {
  switch (type) {
    case 'markdown': return '\u25C7';
    case 'json': return '\u007B\u007D';
    case 'code': return '\u2039\u203A';
    default: return '\u2261';
  }
}

function removeFile(index) {
  const file = openFiles[index];
  if (file) {
    window.mdFloat.unwatchFile(file.filePath);
  }
  openFiles.splice(index, 1);
  if (activeIndex >= openFiles.length) activeIndex = openFiles.length - 1;
  if (activeIndex < 0) activeIndex = -1;
  fileCount.textContent = String(openFiles.length);
  renderTabs();
  renderActive();
}

function renderActive() {
  if (activeIndex < 0 || openFiles.length === 0) {
    emptyState.classList.remove('hidden');
    renderedContent.classList.add('hidden');
    rawContent.classList.add('hidden');
    fileFilename.textContent = 'No files open';
    fileType.textContent = '';
    fileType.className = 'badge type-badge';
    fileSize.classList.add('hidden');
    fileDirectory.classList.add('hidden');
    loadRecentFiles();
    return;
  }

  const file = openFiles[activeIndex];
  emptyState.classList.add('hidden');

  // Update toolbar info
  fileFilename.textContent = file.filename;
  fileType.textContent = file.type;
  fileType.className = 'badge type-badge ' + file.type;

  if (file.size != null) {
    fileSize.textContent = formatFileSize(file.size);
    fileSize.classList.remove('hidden');
  } else {
    fileSize.classList.add('hidden');
  }

  // Show truncated directory
  if (file.directory) {
    const dir = file.directory.replace(window.mdFloat.homePath, '~');
    fileDirectory.textContent = dir.length > 30 ? '...' + dir.slice(-27) : dir;
    fileDirectory.title = file.directory;
    fileDirectory.classList.remove('hidden');
  } else {
    fileDirectory.classList.add('hidden');
  }

  if (showRaw) {
    renderedContent.classList.add('hidden');
    rawContent.classList.remove('hidden');
    rawContent.textContent = file.content;
  } else {
    rawContent.classList.add('hidden');
    renderedContent.classList.remove('hidden');

    switch (file.type) {
      case 'markdown':
        renderedContent.innerHTML = window.mdFloat.renderMarkdown(file.content);
        break;

      case 'code': {
        const hl = window.mdFloat.highlightCode(file.content, file.language);
        renderedContent.innerHTML = '<pre class="code-view"><code class="hljs language-' + escapeAttr(file.language) + '">' + hl + '</code></pre>';
        break;
      }

      case 'json': {
        let formatted = file.content;
        try {
          formatted = JSON.stringify(JSON.parse(file.content), null, 2);
        } catch {}
        const hl2 = window.mdFloat.highlightCode(formatted, 'json');
        renderedContent.innerHTML = '<pre class="code-view"><code class="hljs language-json">' + hl2 + '</code></pre>';
        break;
      }

      default:
        renderedContent.innerHTML = '<pre class="text-view">' + escapeHtml(file.content) + '</pre>';
    }
  }

  document.getElementById('content').scrollTop = 0;
}

// ═══════════════════ Recent Files ═══════════════════

function loadRecentFiles() {
  window.mdFloat.getRecentFiles().then(files => {
    const recentDiv = document.getElementById('recent-files');
    const recentList = document.getElementById('recent-list');
    if (!files || files.length === 0) {
      recentDiv.classList.add('hidden');
      return;
    }
    recentList.innerHTML = '';
    files.forEach(fp => {
      const item = document.createElement('div');
      item.className = 'recent-item';
      const name = fp.split('/').pop();
      const dir = fp.replace('/' + name, '').replace(window.mdFloat.homePath, '~');
      item.innerHTML = '<span class="recent-name">' + escapeHtml(name) + '</span><span class="recent-dir">' + escapeHtml(dir) + '</span>';
      item.title = fp;
      item.addEventListener('click', () => {
        window.mdFloat.readFile(fp).then(result => {
          if (result.error) {
            showToast('Error: ' + result.error);
            return;
          }
          addFile({
            filePath: fp,
            filename: name,
            directory: fp.replace('/' + name, ''),
            content: result.content,
            size: result.content.length,
            modified: new Date().toISOString()
          });
        });
      });
      recentList.appendChild(item);
    });
    recentDiv.classList.remove('hidden');
  });
}

// ═══════════════════ Helpers ═══════════════════

function updateStatus(text) {
  statusText.textContent = text;
  // Update status bar items count
  if (statusBarItems) {
    const count = openFiles.length;
    statusBarItems.textContent = count + ' file' + (count !== 1 ? 's' : '');
  }
  // Update title badge
  if (fileCount) {
    const count = openFiles.length;
    fileCount.textContent = count + ' file' + (count !== 1 ? 's' : '');
  }
}

function setStatusIndicator(ready) {
  if (statusBarIndicator) {
    statusBarIndicator.classList.toggle('offline', !ready);
  }
}

function showToast(message) {
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.textContent = message;
  document.body.appendChild(toast);
  setTimeout(() => toast.remove(), 2200);
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

function escapeAttr(text) {
  return String(text).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

// ═══════════════════ Window Chrome & App-Drawn Resize ═══════════════════
// 'compositor' (Hyprland): the window IS the panel — compositor rounds it and draws the
// shadow, native resize. 'app' (GNOME/KDE/Windows/X11 Linux): 40px transparent margin with
// the app-drawn shadow (styles.css), and grab strips on the visible panel edge instead of
// the system border (reference: meta-mover src/renderer/components/ResizeHandles.tsx).

const PANEL_INSET = 40;          // must match the body padding (shadow margin) in styles.css
const RESIZE_EDGE_WIDTH = 8;
const RESIZE_CORNER = 18;
const RESIZE_EDGES = ['top', 'right', 'bottom', 'left', 'top-left', 'top-right', 'bottom-left', 'bottom-right'];
const RESIZE_MIN_SIZE = { width: 400, height: 500 };  // matches minWidth/minHeight + main's clamp

const RESIZE_CURSORS = {
  top: 'ns-resize',
  bottom: 'ns-resize',
  left: 'ew-resize',
  right: 'ew-resize',
  'top-left': 'nwse-resize',
  'bottom-right': 'nwse-resize',
  'top-right': 'nesw-resize',
  'bottom-left': 'nesw-resize'
};

function placementFor(edge) {
  const near = PANEL_INSET - RESIZE_EDGE_WIDTH / 2;
  const cornerNear = PANEL_INSET - RESIZE_CORNER / 2;
  switch (edge) {
    case 'top': return { top: near, left: PANEL_INSET + RESIZE_CORNER / 2, right: PANEL_INSET + RESIZE_CORNER / 2, height: RESIZE_EDGE_WIDTH };
    case 'bottom': return { bottom: near, left: PANEL_INSET + RESIZE_CORNER / 2, right: PANEL_INSET + RESIZE_CORNER / 2, height: RESIZE_EDGE_WIDTH };
    case 'left': return { left: near, top: PANEL_INSET + RESIZE_CORNER / 2, bottom: PANEL_INSET + RESIZE_CORNER / 2, width: RESIZE_EDGE_WIDTH };
    case 'right': return { right: near, top: PANEL_INSET + RESIZE_CORNER / 2, bottom: PANEL_INSET + RESIZE_CORNER / 2, width: RESIZE_EDGE_WIDTH };
    case 'top-left': return { top: cornerNear, left: cornerNear, width: RESIZE_CORNER, height: RESIZE_CORNER };
    case 'top-right': return { top: cornerNear, right: cornerNear, width: RESIZE_CORNER, height: RESIZE_CORNER };
    case 'bottom-left': return { bottom: cornerNear, left: cornerNear, width: RESIZE_CORNER, height: RESIZE_CORNER };
    case 'bottom-right': return { bottom: cornerNear, right: cornerNear, width: RESIZE_CORNER, height: RESIZE_CORNER };
  }
  return {};
}

/** New bounds after dragging `edge` by (dx, dy) screen pixels from `start`. */
function resizedBounds(start, edge, dx, dy, min) {
  let { x, y, width, height } = start;
  if (edge.includes('right')) width = Math.max(min.width, start.width + dx);
  if (edge.includes('bottom')) height = Math.max(min.height, start.height + dy);
  if (edge.includes('left')) {
    width = Math.max(min.width, start.width - dx);
    x = start.x + start.width - width;
  }
  if (edge.includes('top')) {
    height = Math.max(min.height, start.height - dy);
    y = start.y + start.height - height;
  }
  return { x, y, width, height };
}

function usesAppDrawnResize(platform, chrome) {
  return chrome === 'app' && (platform === 'linux' || platform === 'win32');
}

function attachResizeStrip(edge) {
  const strip = document.createElement('div');
  strip.className = 'resize-strip';
  strip.dataset.resizeEdge = edge;
  Object.assign(strip.style, placementFor(edge));
  strip.style.cursor = RESIZE_CURSORS[edge];

  let drag = null;

  strip.addEventListener('pointerdown', (event) => {
    if (event.button !== 0) return;
    event.preventDefault();
    strip.setPointerCapture(event.pointerId);
    const state = {
      edge,
      startX: event.screenX,
      startY: event.screenY,
      start: null,   // fetched via IPC — a stale bounds read would jump the window
      frame: null,
      lastX: event.screenX,
      lastY: event.screenY
    };
    drag = state;
    window.mdFloat.windowGetBounds().then((bounds) => {
      if (drag === state) state.start = bounds;
    });
  });

  // Drag throttled with requestAnimationFrame: at most one setBounds IPC per frame.
  strip.addEventListener('pointermove', (event) => {
    const state = drag;
    if (!state) return;
    state.lastX = event.screenX;
    state.lastY = event.screenY;
    if (state.frame !== null || !state.start) return;
    state.frame = requestAnimationFrame(() => {
      state.frame = null;
      if (!state.start) return;
      const next = resizedBounds(
        state.start,
        state.edge,
        state.lastX - state.startX,
        state.lastY - state.startY,
        RESIZE_MIN_SIZE
      );
      window.mdFloat.windowSetBounds(next);
    });
  });

  const endDrag = (event) => {
    if (drag && drag.frame != null) cancelAnimationFrame(drag.frame);
    drag = null;
    if (strip.hasPointerCapture(event.pointerId)) strip.releasePointerCapture(event.pointerId);
  };
  strip.addEventListener('pointerup', endDrag);
  strip.addEventListener('pointercancel', endDrag);

  document.body.appendChild(strip);
}

function setupWindowChrome() {
  const api = window.mdFloat;
  if (!api) return;
  if (api.windowChrome === 'compositor') {
    document.documentElement.classList.add('compositor-chrome');
    return;
  }
  // App chrome: strips only where the app also does its own resize (Linux non-Hyprland,
  // Windows). macOS keeps its native resize.
  if (usesAppDrawnResize(api.platform, api.windowChrome)) {
    RESIZE_EDGES.forEach(attachResizeStrip);
  }
}

// ═══════════════════ Init ═══════════════════

// Window chrome: 'compositor' (Hyprland) = the window IS the panel — html gets
// compositor-chrome and styles.css drops the 40px margin + app shadow. 'app' = 40px
// transparent margin with the app-drawn shadow, plus grab strips on the visible edge.
setupWindowChrome();

const savedZoom = parseFloat(localStorage.getItem('zoom-level'));
if (!isNaN(savedZoom) && savedZoom !== 0) {
  window.mdFloat.setZoomLevel(savedZoom);
}

updateStatus('Ready');
loadRecentFiles();
