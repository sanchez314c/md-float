# Deployment

## Distribution

MD Float is distributed as:
1. **Source code** via GitHub (clone and run)
2. **.deb package** built with electron-builder

## Release Process

1. Update version in `package.json`
2. Update `CHANGELOG.md` with new version entry
3. Update `VERSION_MAP.md`
4. Build the .deb package: `npm run build`
5. Test the package: `sudo dpkg -i dist/md-float_X.X.X_amd64.deb`
6. Verify the installed app launches correctly
7. Tag the release: `git tag vX.X.X`
8. Create GitHub release with the .deb attached

## Install .deb Package

```bash
sudo dpkg -i dist/md-float_1.3.0_amd64.deb
```

## Uninstall

```bash
sudo apt remove md-float
```

## Desktop Integration

The .deb package installs a `.desktop` file with:
- Name: MD Float
- Categories: Utility, TextEditor, Viewer
- MIME types registered for markdown, plain text, log, JSON, CSV, XML

## Post-Install

The app stores user config in `~/.md-float/`. This directory is created on first launch and is not removed on uninstall.

## No Auto-Updates

The build config has `"publish": null` and `"generateUpdatesFilesForAllChannels": false`. There is no auto-update mechanism. Users update by installing a new .deb or pulling latest source.
