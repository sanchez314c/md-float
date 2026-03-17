# Troubleshooting

## App Won't Launch

**Error: `EACCES: permission denied, ...credentials.cc`**
The Electron sandbox needs unprivileged user namespaces. Fix:
```bash
sudo sysctl -w kernel.unprivileged_userns_clone=1
```
The `run-source-linux.sh` script runs this automatically, but you may need to enter your password.

**Error: `Cannot find module 'electron'`**
Run `npm install` first. The `run-source-linux.sh` script handles this automatically if `node_modules/` is missing.

## TTS Not Working

**"TTS connection failed"**
Kokoro TTS is not running at localhost:8880. Start it first.

**"GLM-5 returned 401"**
The Z.AI API key is invalid or expired. Set a valid key:
```bash
export ZAI_API_KEY="your-key"
```

**"TTS request timed out"**
Kokoro is taking too long to synthesize. This can happen with very long text chunks. The timeout is 60 seconds. If this happens consistently, the TTS server may be overloaded.

**Audio plays but sounds like garbage**
The Kokoro response may not be valid MP3. Check that Kokoro is configured with `response_format: 'mp3'`.

## Theme Issues

**Auto theme shows wrong colors**
Delete the cached colors and restart:
```bash
rm ~/.md-float/detected-colors.json
./run-source-linux.sh
```

**Auto theme falls back to GitHub Dark**
The color detection script failed. This happens if:
- You're not using GNOME Terminal
- `dconf` or `gsettings` is not installed
- Your GNOME Terminal profile doesn't have custom colors set

Check manually:
```bash
bash hooks/detect-colors.sh
cat ~/.md-float/detected-colors.json
```

## File Issues

**"File exceeds 10MB limit"**
MD Float rejects files over 10MB. This is intentional to prevent memory issues in the Electron renderer.

**File changes not detected**
The file watcher uses `fs.watch` which can miss events on some filesystems (NFS, FUSE). Local ext4/btrfs filesystems work reliably.

**Drag and drop not working**
Make sure you're dropping actual files, not text selections or URLs. The drop handler checks for `file.path` which is only present on real file drops.

## Window Issues

**Window position resets**
The window state is saved to `~/.md-float/window-state.json`. If the file is corrupted, delete it:
```bash
rm ~/.md-float/window-state.json
```

**Always-on-top not working**
Some window managers don't support always-on-top for frameless windows. Try a different WM or use the `--no-sandbox` flag (already set in `run-source-linux.sh`).
