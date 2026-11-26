const { test } = require('node:test');
const assert = require('node:assert/strict');
const { filesFromArgv } = require('../cli-args');

test('source launch: files after "."', () => {
  assert.deepEqual(filesFromArgv(['/e/electron', '.', '--no-sandbox', 'a.md', '/x/b.txt'], '/home/u'), ['/home/u/a.md', '/x/b.txt']);
});
test('second instance resolves against its own cwd', () => {
  assert.deepEqual(filesFromArgv(['/e/electron', '.', 'notes.md'], '/tmp/w'), ['/tmp/w/notes.md']);
});
test('packaged binary: argv[0] is the app, never opened as a file', () => {
  assert.deepEqual(filesFromArgv(['/opt/md-float/md-float', '/x/a.md'], '/'), ['/x/a.md']);
});
test('no files, only flags', () => {
  assert.deepEqual(filesFromArgv(['/e/electron', '.', '--no-sandbox', '--ozone-platform-hint=auto'], '/'), []);
});
