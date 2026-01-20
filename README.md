# FlipMD

A lightweight, dual-view markdown editor for Windows that lets you flip between raw markdown and rendered preview.

![FlipMD Screenshot](docs/screenshot.png)

## Features

- **Three view modes**: Raw editor, rendered preview, or split view
- **Live preview**: See your markdown rendered as you type
- **Syntax highlighting**: CodeMirror-powered editor with markdown highlighting
- **Line numbers**: Easy navigation in large documents
- **Scroll sync**: Editor and preview scroll together in split view
- **Auto-save**: Optionally saves when the window loses focus
- **Windows integration**: Set as default .md file handler
- **Keyboard shortcuts**: Ctrl+S (save), Ctrl+O (open), Ctrl+N (new), Ctrl+E (cycle views)
- **Tiny footprint**: ~2.5MB executable

## Installation

### Download Release

Download the latest release from the [Releases](../../releases) page:
- `FlipMD_x.x.x_x64-setup.exe` - NSIS installer (recommended)
- `FlipMD_x.x.x_x64_en-US.msi` - MSI installer

### Build from Source

#### Prerequisites

- [Node.js](https://nodejs.org/) (v18+)
- [Rust](https://rustup.rs/) (install via rustup)
- Windows 10/11 (for building the Windows app)

#### Build Steps

```powershell
# Clone the repository
git clone https://github.com/yourusername/FlipMD.git
cd FlipMD

# Install dependencies
npm install

# Development mode (hot reload)
npm run tauri:dev

# Build release executable
npm run tauri:build
```

The built executable will be at:
- `src-tauri/target/release/FlipMD.exe` (standalone)
- `src-tauri/target/release/bundle/nsis/FlipMD_x.x.x_x64-setup.exe` (installer)

#### Building on WSL

If you're developing in WSL, note that:
- `npm run tauri:dev` works in WSL for development
- For Windows release builds, run `npm run tauri:build` from **Windows PowerShell**, not WSL
- You need Rust installed on both WSL (for dev) and Windows (for release builds)

## Usage

### Opening Files

- **File picker**: Click "Open" or press `Ctrl+O`
- **Double-click**: Set FlipMD as default handler, then double-click any `.md` file
- **Command line**: `FlipMD.exe path/to/file.md`

### View Modes

- **Raw**: Full-width editor with syntax highlighting
- **Split**: Editor on left, preview on right (default)
- **Preview**: Full-width rendered markdown

Toggle with the toolbar buttons or `Ctrl+E` to cycle through modes.

### Settings

- **Auto-save**: Toggle in toolbar. When enabled, saves automatically when window loses focus (only for files that have been saved before)
- **Set as default**: Click "Set as default" to register FlipMD as the Windows default handler for `.md` files

## Tech Stack

- **[Tauri](https://tauri.app/)**: Rust-based framework for lightweight desktop apps
- **[React](https://react.dev/)**: UI framework
- **[CodeMirror](https://codemirror.net/)**: Code editor with markdown support
- **[marked](https://marked.js.org/)**: Markdown parser

## Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| `Ctrl+N` | New file |
| `Ctrl+O` | Open file |
| `Ctrl+S` | Save file |
| `Ctrl+E` | Cycle view modes |
| `Ctrl+Z` | Undo |
| `Ctrl+Y` | Redo |
| `Ctrl+F` | Find |

## License

MIT
