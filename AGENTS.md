# AGENTS.md

Interactive 3D browser game ("THE LAST LANTERN / 2197") — Vite + React +
React Three Fiber and drei.

## Commands
- `npm run dev` — dev server (defaults to http://localhost:5173)
- `npm run build` — production build
- `npm run preview` — preview the production build

There is **no** lint, typecheck, or test setup. Don't run or invent commands/config for them.

## Architecture
- `src/App.jsx` owns game state, audio, and top-level rendering.
- `src/components/ArchiveScene.jsx` owns the Three.js world, lanterns, and player.
- `src/components/Interface.jsx` owns the boot screen, prologue, HUD, memory overlay, and ending.
- `src/styles.css` contains all application styling and animations.
- `src/main.jsx` is the React mount point.

## Gameplay state flow (edit logic here without breaking the puzzle)
Progress lives in `App` state: `lit` tracks the ten lantern IDs, `memory` controls
the current memory overlay, and `ending` starts the sunrise sequence.

Gotchas:
- Web Audio only works after a user gesture. Audio is started from the boot
  screen and should not be triggered during initial render.
- Speech synthesis is browser-dependent and must remain guarded.
- `Player` clamps movement to x ∈ [-16, 16], z ∈ [-39, 14] every frame.