# Tech Stack

## Runtime

| Technology | Version | Purpose |
|-----------|---------|---------|
| Electron | 33.x | Desktop app framework (Chromium + Node.js) |
| Node.js | 18+ | Main process runtime |

## Dependencies

| Package | Version | Purpose |
|---------|---------|---------|
| marked | 14.x | Markdown to HTML parser with GFM support |
| marked-highlight | 2.2.x | Integrates highlight.js with marked for fenced code blocks |
| highlight.js | 11.x | Syntax highlighting for 20+ languages |

## Dev Dependencies

| Package | Version | Purpose |
|---------|---------|---------|
| electron | 33.x | Development Electron binary |
| electron-builder | 25.x | Builds .deb packages for Linux distribution |

## External Services (Optional)

| Service | Purpose |
|---------|---------|
| Kokoro TTS (localhost:8880) | Text-to-speech synthesis using OpenAI-compatible API |
| Z.AI GLM-4.5-air (api.z.ai) | LLM text rewrite for natural speech delivery |

## System Requirements

| Requirement | Details |
|------------|---------|
| OS | Linux (tested on Ubuntu with GNOME) |
| Desktop | GNOME recommended for auto theme detection |
| GTK | 3.0+ (for Electron window rendering) |
| dconf | For GNOME Terminal color detection |

## Why These Technologies

- **Electron**: Provides a frameless, always-on-top window with full HTML/CSS rendering. No native toolkit can match the markdown rendering quality.
- **marked + highlight.js**: Battle-tested markdown and code highlighting. Runs in the preload context for security.
- **No framework (vanilla JS)**: The UI is simple enough that React/Vue would add complexity without benefit. The entire renderer is one file.
- **Kokoro TTS**: Local, open-source TTS with good voice quality. No cloud dependency for audio synthesis.
- **GLM-4.5-air**: Fast, cheap LLM for text transformation. The rewrite task doesn't need a large model.
