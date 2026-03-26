<div align="center">

# 🎨 Canvas: Excalidraw-like Infinite Whiteboard

A lightweight, highly performant, vector-based drawing application built from the ground up to mimic the beloved features of Excalidraw. Featuring an infinite canvas, minimaps, and local persistence.

![Canvas App](https://img.shields.io/badge/stack-Vite%20%2B%20React%20%2B%20TypeScript-blue)
![License](https://img.shields.io/badge/license-MIT-green)
![Status](https://img.shields.io/badge/status-Production%20Ready-success)

<br/>

**✨ [Try the Live Demo](https://canvas.getpulsa.co.id/)**

<br/>

<a href="#features">Features</a>
<span>&nbsp;&nbsp;•&nbsp;&nbsp;</span>
<a href="#getting-started">Getting Started</a>
<span>&nbsp;&nbsp;•&nbsp;&nbsp;</span>
<a href="#keyboard-shortcuts">Shortcuts</a>
<span>&nbsp;&nbsp;•&nbsp;&nbsp;</span>
<a href="#tech-stack">Tech Stack</a>

<br/><br/>

<img src="./public/screenshot.png" alt="Canvas Application Interface" width="100%" style="border-radius: 12px; box-shadow: 0 4px 20px rgba(0,0,0,0.15);" />

</div>

<br/>

## ✨ Key Features

- **✏️ Vector-Based Freehand Drawing:** Smooth, anti-aliased pen strokes mapped to precise vector paths to ensure high scaling without pixelation.
- **📐 Infinite Canvas Panning & Zooming:** Navigate endlessly across your canvas (`Space + Drag` or `Middle-Click Drag`) and delve deep into details (`Ctrl + Mouse Wheel`).
- **📍 Live Viewport Minimap:** Always know your orientation with a dynamic minimap at the bottom left displaying your macroscopic drawing, current viewport frame, and high-frequency cursor position.
- **🧹 Transparent Eraser:** A specialized composite eraser that cuts through strokes perfectly, respecting the underlying layer backgrounds and transparency logic.
- **🎨 Custom Workspaces:** Instantly toggle background themes (Dark Mode, Light Mode, etc.) and stroke colors via an interactive toolbar.
- **💾 Auto-Persistence (Local Storage):** Drawings, scale, and background are automatically restorable. Hit `Ctrl + S`, reload the tab, and immediately continue where you left off.
- **📝 Workflow Oriented:** Built-in floating Todo panel, extensive keyboard shortcut support, robust Undo/Redo architectures, and more.

## 🚀 Getting Started

Running this project locally is incredibly simple. You only need `Node.js` installed.

```bash
# Clone the repository
git clone https://github.com/your-username/canvas.git
cd canvas

# Install dependencies rapidly
npm install

# Start the optimized hot-reloading dev server
npm run dev
```

> **Note:** The application will be accessible at `http://localhost:5173`. To build for production, run `npm run build`.

## ⌨️ Keyboard Shortcuts

Speed up your workflow using these carefully mapped hotkeys. You can also view this cheat sheet directly within the app by toggling the `?` icon on the toolbar.

| Action | Shortcut |
|---|---|
| **Pen Tool** | `P` |
| **Eraser Tool** | `E` |
| **Save Locally** | `Ctrl + S` |
| **Undo** | `Ctrl + Z` |
| **Redo** | `Ctrl + Y` or `Ctrl + Shift + Z` |
| **Toggle Todo List** | `T` |
| **Toggle Action Panel** | `?` |
| **Clear Canvas** | `Ctrl + D` |

## 📁 Project Architecture

```
src/
├── components/
│   ├── Canvas/           # HTML5 vector rendering & panning mechanics
│   ├── Minimap/          # Live-tracking map with precise mouse metrics
│   ├── ShortcutPanel/    # Keyboard shortcut cheatsheet (right)
│   ├── TodoPanel/        # Slide-in todo list (right)
│   ├── Toolbar/          # Top center glassmorphism toolbar
│   └── ZoomPanel/        # Bottom-right zoom and pan scale controls
├── hooks/
│   ├── useDrawing.ts     # Core Engine: drawing, vectors, undo/redo
│   └── useTodo.ts        # Todo CRUD state encapsulation
├── App.tsx               # Orchestrator & State Container
└── main.tsx              # Application Entry Point
```

## 🛠 Tech Stack

Built with modern web development paradigms for speed, typesafety, and styling isolation.

| Tool | Purpose |
|---|---|
| **[Vite](https://vitejs.dev)** | Lighting fast builder & dev server |
| **[React 18](https://react.dev)** | Declarative UI framework |
| **[TypeScript](https://typescriptlang.org)** | Strict Type-Safety enforcement |
| **[Heroicons](https://heroicons.com)** | Scalable SVG iconography |
| **CSS Modules** | Scoped, collision-free component styling |

<br/>

---

<div align="center">
  <small>Released under the <a href="./LICENSE">MIT License</a>. Crafted with ❤️ for creativity.</small>
</div>
