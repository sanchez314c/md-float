# TODO

## Known Issues

- Auto theme detection only works with GNOME Terminal. Other terminal emulators (Kitty, Alacritty, Tilix) are not supported.
- `fs.watch` can miss changes on network filesystems (NFS, SSHFS, FUSE mounts)
- The ZAI_API_KEY default value is hardcoded in `main.js` (line 311). Should be environment-only.

## Planned Features

- [ ] Search within open files (Ctrl+F)
- [ ] Print / export to PDF
- [ ] Table of contents sidebar for large markdown files
- [ ] Image preview for local image paths in markdown
- [ ] Multiple TTS voice selection
- [ ] Configurable TTS speed
- [ ] Wayland native support verification

## Technical Debt

- No test framework. Should add at minimum: IPC channel tests, theme derivation tests, speech normalizer tests.
- The speech normalizer regex in `renderer/renderer.js` is 200+ lines. Could be extracted to a separate module.
- The `ACRONYMS` dictionary is hardcoded. Could be loaded from a JSON config file.
- `preload.js` runs marked configuration. This is secure but makes it hard to swap markdown renderers.

## Nice to Have

- [ ] Configurable max file size (currently hardcoded at 10MB)
- [ ] Custom CSS injection for markdown rendering
- [ ] Bookmark positions within files
- [ ] Split view for comparing two files
- [ ] Support for `.rst` (reStructuredText) files
