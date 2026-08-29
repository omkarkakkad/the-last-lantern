# THE LAST LANTERN / 2197

An atmospheric interactive 3D story experience about a vanished village and the memories hidden in ten lanterns. Explore the world, light each lantern, and uncover the story of the people who never fully left.

Built with React, Vite, Three.js, and React Three Fiber.

## Features

- First-person movement and look controls
- Ten lantern memory interactions
- Story-driven ambient audio and voice narration
- Mobile-friendly touch controls
- Atmospheric sunrise ending sequence

## Tech stack

- React 19
- Vite 7
- Three.js
- @react-three/fiber
- @react-three/drei

## Requirements

- Node.js 18 or newer
- npm 9 or newer

## Screenshots

<div align="center">
  <img src="docs/01-boot-screen.png" alt="Boot screen" width="800" />
  <img src="docs/02-prologue.png" alt="Prologue" width="800" />
  <img src="docs/03-gameplay.png" alt="Gameplay" width="800" />
  <img src="docs/04-memory-overlay.png" alt="Memory overlay" width="800" />
</div>

## Local development

```bash
npm install
npm run dev
```

Then open the local URL printed by Vite, usually:

```text
http://localhost:5173
```

## Production build

```bash
npm run build
npm run preview
```

The build output is generated in the `dist/` folder.

## Project structure

```text
.
├── public/
│   └── village-sunrise.svg
├── src/
│   ├── App.jsx
│   ├── data.js
│   ├── main.jsx
│   ├── styles.css
│   └── components/
│       ├── ArchiveScene.jsx
│       └── Interface.jsx
├── .gitignore
├── AGENTS.md
├── LICENSE
├── README.md
├── index.html
├── package.json
├── package-lock.json
├── vercel.json
└── .nvmrc
```

## GitHub setup

1. Create a repository on GitHub.
2. In your local project folder, run:

```bash
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO_NAME.git
git push -u origin main
```

## Vercel deployment

1. Push the project to GitHub.
2. Open https://vercel.com and log in.
3. Click "Add New Project".
4. Import the GitHub repository.
5. Keep the default Vite settings:
   - Framework Preset: Vite
   - Build Command: `npm run build`
   - Output Directory: `dist`
6. Deploy.

Vercel will detect the Vite app automatically and serve the production build from `dist/`.

## License

This project is licensed under the MIT License. See [LICENSE](LICENSE) for details.
