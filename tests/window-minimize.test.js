const { test } = require('node:test');
const assert = require('node:assert/strict');
const { createWindowMinimizer } = require('../window-minimize');

// A BrowserWindow stand-in: records what the app asks of it, and lets a test play the window
// manager's part (taking focus off a window it minimizes, or closing it).
function fakeWindow() {
  const win = { calls: [], focused: true, destroyed: false };
  win.minimize = () => win.calls.push('minimize');
  win.hide = () => win.calls.push('hide');
  win.isFocused = () => win.focused;
  win.isDestroyed = () => win.destroyed;
  return win;
}

const fast = { ackTimeoutMs: 5 };

test('window manager that minimizes: window loses focus, native minimize stands', async () => {
  const win = fakeWindow();
  const outcome = createWindowMinimizer(fast)(win);
  win.focused = false; // the window manager took it off screen
  assert.equal(await outcome, 'minimized');
  assert.deepEqual(win.calls, ['minimize']);
});

test('window manager with no minimized state: window keeps focus, so it is hidden instead', async () => {
  const win = fakeWindow();
  assert.equal(await createWindowMinimizer(fast)(win), 'hidden');
  assert.deepEqual(win.calls, ['minimize', 'hide']);
});

test('window that never had focus cannot be shown to have been minimized, so it is hidden', async () => {
  // A click that did not bring focus along with it. Nothing says the window is off screen.
  const win = fakeWindow();
  win.focused = false;
  assert.equal(await createWindowMinimizer(fast)(win), 'hidden');
  assert.deepEqual(win.calls, ['minimize', 'hide']);
});

test('once ignored, later minima hide at once without asking the window manager again', async () => {
  const minimize = createWindowMinimizer(fast);
  assert.equal(await minimize(fakeWindow()), 'hidden');
  const win = fakeWindow();
  assert.equal(await minimize(win), 'hidden');
  assert.deepEqual(win.calls, ['hide']);
});

test('a second request while one is pending resolves the same way as the first', async () => {
  const minimize = createWindowMinimizer(fast);
  const win = fakeWindow();
  const outcomes = await Promise.all([minimize(win), minimize(win)]);
  assert.deepEqual(outcomes, ['hidden', 'hidden']);
  assert.deepEqual(win.calls, ['minimize', 'minimize', 'hide']);
});

test('where native minimize is reliable, nothing is hidden even if focus stays', async () => {
  const win = fakeWindow();
  assert.equal(await createWindowMinimizer({ ...fast, fallbackToHide: false })(win), 'minimized');
  assert.deepEqual(win.calls, ['minimize']);
});

test('no window, or a destroyed one: nothing is asked of it', async () => {
  const minimize = createWindowMinimizer(fast);
  assert.equal(await minimize(null), 'none');
  const win = fakeWindow();
  win.destroyed = true;
  assert.equal(await minimize(win), 'none');
  assert.deepEqual(win.calls, []);
});

test('window closed while waiting for the window manager: a destroyed window is never hidden', async () => {
  const win = fakeWindow();
  const outcome = createWindowMinimizer(fast)(win);
  win.destroyed = true;
  assert.equal(await outcome, 'closed');
  assert.deepEqual(win.calls, ['minimize']);
});
