# FlipMD

A lightweight, dual-view markdown editor for Windows that lets you flip between raw markdown and rendered preview.

## Purpose

FlipMD solves a simple problem: editing local markdown files without settling for clunky tooling. It's designed for people who work with markdown files daily and want a clean, fast editor that integrates naturally with Windows Explorer.

**Core use case:** Double-click a .md file in Windows Explorer and immediately start editing with live preview, without opening a heavyweight IDE or browser-based tool.

## Technical Stack

### Framework: Tauri
- **Why Tauri:** Single executable output (~10-15MB), native Windows integration, uses system WebView2 (already on Windows 11)
- **Alternative considered:** Electron (rejected due to bundle size and complexity of single .exe distribution)

### Frontend
- **Editor:** CodeMirror 6 (chosen for lighter bundle size, excellent markdown support)
- **Markdown Rendering:** marked.js (lightweight, extensible, well-maintained)
- **UI Framework:** React (state management needs justified the choice)

### Backend (Rust via Tauri)
- File I/O operations
- File watching for external changes
- Windows registry integration for file associations

## Architecture Approach

### File Operations
- Tauri Rust backend handles all file system operations
- Frontend requests file content via Tauri commands
- Auto-save triggers write operations through Tauri API
- File watching detects external changes and prompts reload

### View Modes
Three distinct modes controlled by UI state:
1. **Raw only:** Full-width editor pane
2. **Rendered only:** Full-width preview pane
3. **Split view:** Raw (left) + Rendered (right) with synchronized scrolling

Mode state persists per session but not per file (keep it simple).

### Windows Integration
- Registry entries created on first launch (with user permission)
- Sets FlipMD as default handler for .md files
- Command line argument support: `flipmd path/to/file.md`
- "Open With" context menu integration

## MVP Feature Scope

### Must Have (v1.0)
- Open single .md file (via file picker, command line, or double-click)
- Edit in raw markdown view with syntax highlighting
- Preview rendered markdown
- Toggle between raw-only, rendered-only, and split views
- Save current file (Ctrl+S)
- Handle unsaved changes warning
- Auto-save on focus loss (optional toggle in settings)
- Keyboard shortcut for view mode switching
- Line numbers in raw mode
- Standard editor shortcuts (Ctrl+Z/Y, Ctrl+F)
- Set as default .md handler in Windows
- Single executable distribution

### Nice to Have (v2.0+)
- Recent files list
- Dark/light theme toggle
- Word/character count
- Markdown cheatsheet reference
- Export to HTML
- Settings persistence (theme, auto-save preference, default view mode)
- Drag-and-drop file to open
- Support for markdown extensions (tables, task lists, footnotes)
- Preview of relative image paths
- Syntax highlighting for code blocks in preview

### Deliberately Out of Scope
- Multi-file workspace/folder views
- Git integration
- WYSIWYG editing in rendered mode
- Collaborative editing
- Plugin system
- Cloud sync or storage
- Built-in image hosting/management

## Development Principles

### Quality Standards
- **TDD approach:** Write tests for file operations, state management, and critical user flows
- **Portfolio-worthy:** Code quality and UX should demonstrate professional capability
- **Incremental:** Ship working features, don't over-engineer upfront
- **Practical validation:** Use it daily for actual work before adding complexity

### Testing Strategy
- Unit tests for file I/O operations (Rust)
- Integration tests for Tauri command layer
- E2E tests for critical user flows (open, edit, save, view switching)
- Manual testing for Windows integration features

### Documentation
- Keep this CLAUDE.md updated as architectural decisions evolve
- README for installation and basic usage
- Code comments for non-obvious implementation choices
- Changelog for version tracking

## Decisions Made

1. **Editor choice:** CodeMirror 6
   - Lighter than Monaco (~250KB gzipped vs ~500KB+)
   - Excellent markdown support out of the box
   - Modular architecture allows including only needed features

2. **UI framework:** React
   - State management for view modes, file state, settings warranted it
   - Bundle size acceptable given Tauri's efficiency

3. **Scroll sync:** Percentage-based scrolling
   - Simple implementation, works well for most content
   - Line-based mapping would be more accurate but significantly more complex

4. **Settings storage:** Session-only for now (v2.0 will add persistence)

## Success Criteria

**Technical Success:** (All met!)
- [x] Single .exe under 20MB - **Achieved: ~2.5MB**
- [x] Opens files instantly (<100ms for typical files)
- [x] Smooth view switching (no visible lag)
- [x] Reliable save operations (no data loss)
- [x] Clean Windows integration (no installer required)

**Usage Success:**
- [ ] Becomes Ian's default markdown editor - *Testing in progress*
- [ ] Handles daily workflow without frustration - *Testing in progress*
- [x] Portfolio-worthy demonstration of desktop app development
- [x] Code quality suitable for public repository

## Development Documentation with BlogLog

This project uses BlogLog to capture the development timeline and generate blog posts from the actual work process.

### BlogLog Setup

**Initial setup (done once):**
```bash
mkdir .bloglog
echo '{"entries":[]}' > .bloglog/timeline.json
```

### BlogLog Commands

**Instead of standard git commits, use:**
```bash
bl commit "message"     # Logs to timeline AND runs git commit -m "message"
```

**Additional capture commands:**
```bash
bl note "exploring the codebase"              # General observations/learnings
bl win "figured out the auth flow"            # Breakthroughs and successes
bl blocker "CI pipeline failing"              # Problems and blockers
```

### BlogLog Workflow During Development

1. **Replace git commits:** Always use `bl commit "message"` instead of `git commit -m "message"`
2. **Capture insights:** Use `bl note` when you learn something worth documenting
3. **Log victories:** Use `bl win` when you solve a problem or complete a feature
4. **Track blockers:** Use `bl blocker` when stuck or facing issues

**Claude Code will:**
- Prompt you to use `bl note` when discussing exploration or learning
- Prompt you to use `bl win` when completing features or solving problems
- Prompt you to use `bl blocker` when identifying issues or obstacles
- Remind you to use `bl commit` instead of direct git commits

### What to Capture

**Good moments for bl commands:**
- `bl win`: "Split-pane scroll sync working smoothly"
- `bl note`: "Monaco bundle is 2MB larger than CodeMirror"
- `bl blocker`: "Windows registry integration requires admin permissions"
- `bl commit`: "Add markdown rendering with marked.js"

**Natural workflow:**
- Make changes → `bl commit "what you did"`
- Learn something → `bl note "what you learned"`
- Solve a problem → `bl win "what you achieved"`
- Hit a wall → `bl blocker "what's blocking you"`

### Benefits for FlipMD

- **Automatic timeline:** Every commit and milestone captured without extra effort
- **Portfolio content:** Raw material for blog posts about the development journey
- **Documentation:** Chronicle of decisions, challenges, and solutions
- **Reflection:** Forces articulation of progress and learning

## Project Status

**Current Phase:** MVP Complete (v1.0)

### Completed (v1.0)
- [x] Tauri project structure
- [x] BlogLog integration for development tracking
- [x] File open/save operations (Ctrl+O, Ctrl+S, Ctrl+N)
- [x] CodeMirror editor with markdown syntax highlighting
- [x] Line numbers
- [x] Markdown rendering with marked.js
- [x] View mode switching (raw, split, preview) with Ctrl+E
- [x] Scroll sync in split view
- [x] Auto-save on focus loss (toggleable)
- [x] Windows file association registration
- [x] Double-click .md files to open
- [x] Unsaved changes warning
- [x] Release build (~2.5MB executable)

### Next Steps (v2.0)
- [ ] Dark/light theme toggle
- [ ] Settings persistence
- [ ] Recent files list
- [ ] Word/character count
- [ ] Export to HTML

---

*This CLAUDE.md captures architectural decisions, scope boundaries, and serves as context for AI-assisted development. BlogLog captures the journey.*
