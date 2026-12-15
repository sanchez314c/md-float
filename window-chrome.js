// Who draws the frameless window's edge and shadow (reference: meta-mover src/shared/windowChrome.ts).
//
// - 'app': the renderer draws a rounded shadow inside a 40px transparent margin. Works on every
//   desktop, but the resize grab sits on the true window edge, outside the visible panel.
// - 'compositor': the window is exactly the panel; the compositor rounds it and draws the
//   shadow, so resizing grabs the visible edge. Hyprland does this (with a window rule);
//   GNOME, KDE, macOS and Windows do not, so they stay on 'app'.
//
// Computed in the MAIN process (real env) and passed to the preload via
// webPreferences.additionalArguments --window-chrome=<chrome>, because a bundled preload
// would never see process.env.

function detectWindowChrome(platform, env) {
  if (platform !== 'linux') return 'app';
  if (env.HYPRLAND_INSTANCE_SIGNATURE) return 'compositor';
  if (/\bhyprland\b/i.test(env.XDG_CURRENT_DESKTOP || '')) return 'compositor';
  return 'app';
}

/**
 * True when the app must draw its own resize grab on the visible panel edge: it draws its
 * own shadow (the system border sits out in the margin) and the OS lets apps move and
 * resize their windows. macOS keeps its native resize.
 */
function usesAppDrawnResize(platform, chrome) {
  return chrome === 'app' && (platform === 'linux' || platform === 'win32');
}

const RESIZE_EDGES = [
  'top', 'right', 'bottom', 'left',
  'top-left', 'top-right', 'bottom-left', 'bottom-right'
];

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

/** Validates bounds from the renderer; null when malformed. Clamps to the minimum size. */
function sanitizeBounds(value, min) {
  if (typeof value !== 'object' || value === null) return null;
  const record = value;
  const numbers = ['x', 'y', 'width', 'height'].map((key) => record[key]);
  if (!numbers.every((n) => typeof n === 'number' && Number.isFinite(n))) return null;
  const [x, y, width, height] = numbers.map(Math.round);
  return { x, y, width: Math.max(min.width, width), height: Math.max(min.height, height) };
}

module.exports = {
  detectWindowChrome,
  usesAppDrawnResize,
  RESIZE_EDGES,
  resizedBounds,
  sanitizeBounds
};
