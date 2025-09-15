# Installation

## Prerequisites

- **Node.js** 18 or later
- **npm** (comes with Node.js)
- **Linux** with X11 or Wayland (tested on Ubuntu with GNOME)
- **GNOME Terminal** (optional, for auto theme detection)
- **Kokoro TTS** at localhost:8880 (optional, for read-aloud feature)

## Install from Source

```bash
git clone https://github.com/sanchez314c/md-float.git
cd md-float
npm install
```

## Run

```bash
./run-source-linux.sh
```

Or with files:

```bash
./run-source-linux.sh README.md notes.txt
```

The `run-source-linux.sh` script handles:
1. Enabling unprivileged user namespaces for Electron sandbox
2. Installing npm dependencies if `node_modules/` is missing
3. Running terminal color detection via `hooks/detect-colors.sh`
4. Launching Electron with `--no-sandbox` flag

## Install as .deb Package

```bash
npm run build
sudo dpkg -i dist/md-float_1.3.0_amd64.deb
```

## Optional: Kokoro TTS

For read-aloud functionality, install and run [Kokoro-FastAPI](https://github.com/remsky/Kokoro-FastAPI):

```bash
# Kokoro must be accessible at localhost:8880
# MD Float uses the /v1/audio/speech endpoint with model "kokoro" and voice "af_bella"
```

## Optional: Z.AI API Key

The LLM speech rewrite uses Z.AI's GLM-4.5-air. Override the default API key:

```bash
export ZAI_API_KEY="your-key-here"
./run-source-linux.sh
```

## Verification

1. Launch the app with `./run-source-linux.sh`
2. You should see a floating dark window with "MD FLOAT" in the title bar
3. Drop a `.md` file onto the window or press `Ctrl+O` to open one
4. The file should render with syntax highlighting
5. Click the Theme button to verify theme switching works
