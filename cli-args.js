// Pulls file paths out of an Electron argv. Works for `electron . a.md`, a packaged binary
// (`md-float a.md`) and second-instance argv, resolving relative paths against `cwd`.
const path = require('path');

function filesFromArgv(argv, cwd = process.cwd()) {
  const dot = argv.findIndex(a => a === '.' || a.endsWith('main.js'));
  const rest = dot >= 0 ? argv.slice(dot + 1) : argv.slice(1); // packaged: argv[0] is the app
  return rest.filter(a => a && !a.startsWith('-')).map(a => path.resolve(cwd, a));
}

module.exports = { filesFromArgv };
