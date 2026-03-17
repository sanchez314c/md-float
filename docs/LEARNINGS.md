# Learnings

## Context Isolation Changes Everything

All Node.js access must go through the preload context bridge. This means `marked` and `highlight.js` are configured in `preload.js`, not in the renderer. Moving rendering logic to the preload was a deliberate security decision, but it means you can't use DOM APIs during markdown processing.

## TTS Pause Injection Must Happen Before Rendering

The pause token injection (`stripToPlainText()`) works on raw markdown, not rendered HTML. If you render to HTML first and then strip tags, you lose all structural information about headings, lists, and paragraphs. The pause tokens need to be inserted at markdown-level before the HTML conversion.

## LLM Rewrite Is the Biggest Quality Win

Regex normalization handles dates, acronyms, and symbols well, but it can't turn bullet lists into flowing prose or add natural transitions between sections. The GLM-4.5-air rewrite pass transforms the reading quality dramatically. The fallback to regex-only is functional but noticeably worse.

## GNOME Terminal Color Detection Is Fragile

The `dconf` path for terminal profiles includes a UUID that changes per user and can break on GNOME version upgrades. The detection script works on Ubuntu 22.04+ with stock GNOME Terminal but fails on Tilix, Alacritty, Kitty, and other terminal emulators. The "auto" theme should always have a fallback path.

## Electron Sandbox on Linux

The `kernel.unprivileged_userns_clone=1` sysctl is required on many Linux distros for Electron's sandbox. Without it, the app crashes on launch with a cryptic `credentials.cc` error. The `run-source-linux.sh` script sets this automatically but needs sudo.

## fs.watch Debouncing

Without debouncing, `fs.watch` fires multiple events for a single save in most editors (they write to a temp file, then rename). The 250ms debounce in the file watcher handles this reliably.

## Base64 Audio Transfer

TTS audio is transferred from main to renderer as base64-encoded MP3 over IPC. This is not the most efficient approach (doubles the data size), but it avoids having to write temp files or deal with IPC binary transfer. For the typical document chunk (~4000 chars of speech), the base64 overhead is negligible.
