// Minimize and maximize on Hyprland (reference: meta-mover src/main/runtime/HyprlandWindowControls.ts).
//
// Electron's minimize()/maximize() do nothing there: Hyprland has no minimize, and desktops
// such as Omarchy suppress app maximize requests. So the window buttons send the same
// commands the desktop's own title bar uses, addressed to this window (matched by pid).
// Only used when window-chrome detection reports compositor chrome; Electron calls are the
// fallback everywhere else.

const { execFile } = require('child_process');

const execFilePort = (file, args) =>
  new Promise((resolve, reject) => {
    execFile(file, [...args], { timeout: 5000 }, (error, stdout) =>
      error ? reject(error) : resolve(String(stdout))
    );
  });

class HyprlandWindowControls {
  constructor(exec, pid) {
    this.exec = exec;
    this.pid = pid;
  }

  async toggleMaximize() {
    const address = await this.address();
    if (!address) return false;
    const reply = await this.dispatch(
      `hl.dsp.window.fullscreen({ mode = "maximized", action = "toggle", window = "address:${address}" })`
    );
    if (reply === 'ok') return true;
    // Hyprland before the Lua config API: focus the window, then the classic dispatcher.
    await this.exec('hyprctl', ['dispatch', 'focuswindow', `address:${address}`]).catch(() => '');
    return (
      (await this.exec('hyprctl', ['dispatch', 'fullscreen', '1']).catch(() => '')).trim() === 'ok'
    );
  }

  async minimize() {
    const address = await this.address();
    if (!address) return false;
    // Omarchy's own minimize parks the window where its dock can bring it back.
    try {
      await this.exec('omarchy-hyprland-window-minimize', [address]);
      return true;
    } catch {
      // Not Omarchy: park it on a special workspace (Hyprland's stand-in for minimize).
    }
    const reply = await this.dispatch(
      `hl.dsp.window.move({ workspace = "special:minimized", follow = false, window = "address:${address}" })`
    );
    if (reply === 'ok') return true;
    return (
      (
        await this.exec('hyprctl', [
          'dispatch',
          'movetoworkspacesilent',
          `special:minimized,address:${address}`
        ]).catch(() => '')
      ).trim() === 'ok'
    );
  }

  async dispatch(command) {
    return (await this.exec('hyprctl', ['dispatch', command]).catch(() => '')).trim();
  }

  async address() {
    try {
      const clients = JSON.parse(await this.exec('hyprctl', ['clients', '-j']));
      const own = clients.find(
        (client) => client.pid === this.pid && typeof client.address === 'string'
      );
      return own ? own.address : null;
    } catch {
      return null;
    }
  }
}

module.exports = { execFilePort, HyprlandWindowControls };
