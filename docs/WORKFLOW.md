# Workflow

## Development Workflow

1. **Clone and install**: `git clone ... && npm install`
2. **Run from source**: `./run-source-linux.sh`
3. **Edit files**: Modify source directly. No build step for development.
4. **Test changes**: Restart app for main/preload changes. Reload window for renderer changes.
5. **Commit**: Use conventional commits (`feat:`, `fix:`, `refactor:`)

## Branching Strategy

- `main` branch holds the current stable release
- Feature branches for new work: `feat/feature-name`
- Bug fix branches: `fix/bug-description`

## Release Cycle

1. Develop on feature branches
2. Merge to `main` when ready
3. Update version in `package.json`
4. Update `CHANGELOG.md`
5. Build .deb package: `npm run build`
6. Tag release: `git tag vX.X.X`
7. Create GitHub release with .deb artifact

## Commit Convention

```
feat: add new file type support
fix: prevent crash on empty file drag
refactor: extract theme derivation logic
docs: update API reference
chore: update electron to v34
```

## Code Review

- Review IPC channel additions for security (no direct filesystem access from renderer)
- Review theme changes against all 8 presets
- Test TTS pipeline changes with markdown files containing tables, lists, code blocks
