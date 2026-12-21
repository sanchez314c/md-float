// Minimize for a window manager that may not have a minimized state.
//
// xdg-shell lets a Wayland compositor ignore a minimize request, and tiling compositors such as
// Hyprland do: they have no minimized state at all. Chromium reports the window minimized either
// way, because it tracks the request rather than the compositor, so the window state cannot tell
// the two outcomes apart. The window manager's reaction can: a window it minimizes loses focus.
// A window that was focused and still is, or that never was, is still on screen: hide it instead.
// Hiding is honoured everywhere, and launching the app again brings the window back with its tabs.

// A window manager answers a minimize within a frame or two. This leaves room for a loaded one.
const ACK_TIMEOUT_MS = 250;

/**
 * @param {{ ackTimeoutMs?: number, fallbackToHide?: boolean }} [options]
 *   `fallbackToHide` is off where native minimize is reliable (Windows, macOS).
 * @returns {(win: Electron.BrowserWindow) => Promise<'minimized' | 'hidden' | 'closed' | 'none'>}
 */
function createWindowMinimizer({ ackTimeoutMs = ACK_TIMEOUT_MS, fallbackToHide = process.platform === 'linux' } = {}) {
  let ignored = false; // set once this window manager has ignored a minimize request

  return function minimize(win) {
    if (!win || win.isDestroyed()) return Promise.resolve('none');
    if (fallbackToHide && ignored) {
      win.hide();
      return Promise.resolve('hidden');
    }

    const wasFocused = win.isFocused();
    win.minimize();
    if (!fallbackToHide) return Promise.resolve('minimized');

    return new Promise((resolve) => {
      setTimeout(() => {
        if (win.isDestroyed()) return resolve('closed');
        // An earlier request already found that this window manager ignores minimize.
        if (ignored) return resolve('hidden');
        // Only a window that had focus and lost it is known to have been taken off screen.
        if (wasFocused && !win.isFocused()) return resolve('minimized');
        ignored = true;
        win.hide();
        resolve('hidden');
      }, ackTimeoutMs);
    });
  };
}

module.exports = { createWindowMinimizer };
