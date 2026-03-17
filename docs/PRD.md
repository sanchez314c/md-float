# Product Requirements Document

## What This Is

MD Float is a floating, always-on-top desktop viewer for markdown and text files. It's designed to sit beside your editor or terminal so you can reference documentation while working.

## Target Users

- Developers who read markdown docs, changelogs, and README files frequently
- Anyone who needs a persistent, always-on-top file viewer
- Users who want to listen to documents read aloud while doing other work

## Core Features

### P0 (Must Have)
- Open and render markdown files with full GFM support
- Syntax highlighting for code blocks and source code files
- Tabbed interface for multiple files
- Always-on-top / pinnable window
- Drag-and-drop file opening
- Live reload when files change on disk
- Multiple color themes

### P1 (Important)
- Text-to-speech read-aloud with natural speech preprocessing
- LLM rewrite for better spoken delivery
- Auto theme detection from GNOME Terminal
- Recent files list
- Keyboard shortcuts for all common actions

### P2 (Nice to Have)
- Background TTS audio preloading
- Zoom controls with persistence
- Window state persistence

## Non-Goals

- **Not an editor**: MD Float is read-only. Use your text editor for writing.
- **Not a web browser**: It doesn't follow links or load remote content.
- **Not cross-platform**: Built for Linux with GNOME. May work elsewhere but not tested.
- **Not a presentation tool**: No slide mode, no fullscreen presenter view.

## Success Criteria

- Opens any markdown file and renders it correctly within 200ms
- TTS read-aloud produces natural-sounding speech from technical documents
- Window stays on top reliably without flickering or z-order issues
- Theme auto-detection matches the user's terminal colors accurately
