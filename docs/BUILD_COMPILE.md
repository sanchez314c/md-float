# Build & Compile

## Build System

MD Float uses [electron-builder](https://www.electron.build/) v25 for packaging.

## Build Commands

```bash
npm run build        # Build .deb package → dist/md-float_X.X.X_amd64.deb
npm run build-dir    # Build unpacked directory → dist/linux-unpacked/
```

## Build Configuration

Build settings are defined in `package.json` under the `"build"` key:

- **App ID**: `com.mastercontrol.md-float`
- **Product Name**: MD Float
- **Target**: `.deb` package for Linux
- **Category**: `Utility;TextEditor`
- **MIME Types**: `text/markdown`, `text/plain`, `text/x-log`, `application/json`, `text/csv`, `text/xml`

## Included Files

The build bundles:
- `main.js`
- `preload.js`
- `renderer/**/*`
- `hooks/**/*`
- `node_modules/**/*`
- `package.json`

The `hooks/detect-colors.sh` script is copied as an extra resource.

## Dependencies (.deb)

The .deb package declares these system dependencies:
- libgtk-3-0, libnotify4, libnss3, libxss1, libxtst6
- xdg-utils, libatspi2.0-0, libuuid1, libsecret-1-0

## Build Output

```
dist/
├── md-float_1.3.0_amd64.deb     # Installable package
└── linux-unpacked/                # Unpacked app directory (build-dir only)
```

## Running from Source (No Build Needed)

For development, skip the build entirely:

```bash
./run-source-linux.sh
```

This runs Electron directly against the source files.
