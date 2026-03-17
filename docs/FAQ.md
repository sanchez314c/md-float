# FAQ

## General

**Q: What file types can MD Float open?**
A: Markdown (.md), text (.txt, .log), data files (.json, .csv, .xml, .yaml, .yml, .toml), code files (.js, .ts, .py, .go, .rs, .rb, .java, .c, .cpp, .h, .sh, .css, .html, .sql), and config files (.conf, .cfg, .ini, .env, .properties). See `EXT_MAP` in `renderer/renderer.js` for the full list.

**Q: Is there a file size limit?**
A: Yes, 10MB. Files larger than 10MB are rejected to prevent memory issues.

**Q: Can I edit files in MD Float?**
A: No. MD Float is a read-only viewer. Use your text editor for editing. MD Float will live-reload when you save.

**Q: Does it work on macOS or Windows?**
A: It's built and tested on Linux (Ubuntu with GNOME). Electron is cross-platform, but the auto theme detection uses `dconf` which is GNOME-specific. The app should run on other platforms but theme auto-detection won't work.

## TTS / Read Aloud

**Q: Why is the play button not working?**
A: The TTS feature requires Kokoro TTS running at localhost:8880. Check that the service is running and accessible.

**Q: What is the LLM rewrite step?**
A: Before sending text to Kokoro, MD Float sends each chunk to Z.AI's GLM-4.5-air model to rewrite it for natural spoken delivery. This turns bullet lists into flowing prose and makes numbers conversational. If the LLM is unavailable, it falls back to regex-only normalization.

**Q: Can I change the TTS voice?**
A: The voice is hardcoded to `af_bella` in `main.js`. Change the `TTS_VOICE` constant to use a different Kokoro voice.

**Q: The TTS sounds robotic. Why?**
A: If the LLM rewrite step fails (no API key, network issues), the text goes through regex normalization only, which doesn't produce as natural a result. Check that `ZAI_API_KEY` is set and `api.z.ai` is reachable.

## Themes

**Q: How does auto theme detection work?**
A: The `hooks/detect-colors.sh` script reads your GNOME Terminal profile colors via `dconf`, extracts the background, foreground, and 16-color palette, then the app derives a full UI color scheme from those values.

**Q: My theme looks wrong in auto mode.**
A: Delete `~/.md-float/detected-colors.json` and restart the app. This forces a fresh detection. If your terminal uses a non-GNOME terminal emulator, auto detection won't work. Pick a built-in theme instead.
