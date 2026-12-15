// Keyboard zoom (Ctrl+= / Ctrl+- / Ctrl+0), reference: meta-mover src/main/runtime/ZoomShortcuts.ts.
//
// Lives in the MAIN process on before-input-event, attached to EVERY webContents via
// app.on('web-contents-created') — embedded BrowserView/webview surfaces route keys to the
// focused view, so a main-window-only handler never fires. Electron's default menu zoom
// roles miss on Linux layouts that report Ctrl+- differently, so matching is by physical
// key code first (Minus/Equal/Digit0 + Numpad*) with the key value as fallback.

const STEP = 0.5;
const MIN_LEVEL = -3;
const MAX_LEVEL = 4;

const clamp = (level) => Math.min(MAX_LEVEL, Math.max(MIN_LEVEL, level));

/** Returns the new zoom level for a zoom shortcut, or null if the key is not one. */
function nextZoomLevel(input, current, platform) {
  if (input.type !== 'keyDown' || input.alt) return null;
  const modifier = platform === 'darwin' ? input.meta : input.control;
  if (!modifier) return null;
  // Physical key first: Linux layouts report the same chord as different key values,
  // and Numpad keys carry their own codes.
  switch (input.code) {
    case 'Minus':
    case 'NumpadSubtract':
      return clamp(current - STEP);
    case 'Equal':
    case 'NumpadAdd':
      return clamp(current + STEP);
    case 'Digit0':
    case 'Numpad0':
      return 0;
    default:
      break;
  }
  switch (input.key) {
    case '-':
    case '_':
    case 'Subtract':
      return clamp(current - STEP);
    case '=':
    case '+':
    case 'Add':
      return clamp(current + STEP);
    case '0':
      return 0;
    default:
      return null;
  }
}

/**
 * Attach to a webContents. preventDefault is required: without it the keystroke also
 * reaches Electron's default-menu zoom accelerators and one press applies twice.
 */
function attachZoomShortcuts(contents, platform) {
  contents.on('before-input-event', (event, input) => {
    const next = nextZoomLevel(input, contents.getZoomLevel(), platform);
    if (next === null) return;
    event.preventDefault();
    contents.setZoomLevel(next);
  });
}

module.exports = { nextZoomLevel, attachZoomShortcuts };
