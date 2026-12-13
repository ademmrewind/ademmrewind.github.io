# ademmrewind.github.io

> Personal portfolio of **Adem**, a security-focused full-stack developer, with a cinematic WebGL scene and live project data from GitHub.

**Live:** https://ademmrewind.github.io

---

## Overview

This is a single-page portfolio built around a real-time 3D scene, the **signal core**. When the page opens, about 18,000 particles form a breathing, noise-distorted sphere. Dashed orbit rings carry glowing "packets" around it. As you scroll, the sphere unravels into a wide network constellation, and the content sections rise in over it.

The project list is not hard-coded. On load, the page asks the public GitHub API for the profile's repositories. A few hand-picked projects are shown as large cards, and every other public repository appears automatically in the **more on github** list. A new repository therefore shows up on the site without a redeploy.

## Features

- **Custom GLSL particle system.** A Fibonacci-sphere point cloud is displaced by 3D simplex noise in the vertex shader. Its scroll-driven `uProgress` uniform morphs the cloud into clustered "network" positions.
- **Pointer-reactive scene.** The core tilts and leans toward the cursor, and the featured cards glow where the pointer sits.
- **Live GitHub data.** Repositories come from `api.github.com` at runtime. A bundled snapshot is used when the API is rate-limited or offline.
- **Accessible by default.** The page uses semantic sections, keyboard focus styles and `prefers-reduced-motion` support, and falls back to a static gradient when WebGL is unavailable.
- **Responsive.** The camera pulls back on narrow screens, the core re-centres, and the layouts collapse to a single column.
- **Light.** There are no UI frameworks: plain ES modules, Three.js and Vite.
- **Automatic deploys.** A GitHub Actions workflow builds the site and publishes it to GitHub Pages on every push to `main`.

## Tech stack

| Layer     | Tools                                                      |
| --------- | ---------------------------------------------------------- |
| Rendering | [Three.js](https://threejs.org), custom GLSL shaders       |
| Build     | [Vite](https://vitejs.dev)                                 |
| Styling   | Hand-written CSS (grid, `backdrop-filter`, CSS variables)  |
| Data      | GitHub REST API (`/users/:user/repos`)                     |
| Hosting   | GitHub Pages, deployed by GitHub Actions                   |

## Getting started

You need **Node.js 20+**.

```bash
git clone https://github.com/ademmrewind/ademmrewind.github.io.git
cd ademmrewind.github.io
npm install
npm run dev       # http://localhost:5173
```

Build and preview the production bundle:

```bash
npm run build
npm run preview
```

## Project structure

```
.
├── index.html                 # Page markup and section content
├── public/favicon.svg
├── src/
│   ├── main.js                # Scroll and reveal wiring, GitHub fetch, card rendering
│   ├── scene.js               # Three.js scene, particle shaders, orbit rings
│   ├── projects.js            # Featured projects and offline fallback data
│   └── style.css              # All styling
├── vite.config.js
└── .github/workflows/deploy.yml
```

## Customising

- **Feature a project:** add an entry to the `featured` array in [`src/projects.js`](src/projects.js). The `repo` value must match the repository name on GitHub. `hue` sets the card's accent colour.
- **Change the copy:** the text for each section lives in [`index.html`](index.html).
- **Tune the scene:** particle count, colours and ring settings are at the top of [`src/scene.js`](src/scene.js).

## Deployment

The site is deployed by [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml). For it to run, **Settings → Pages → Source** must be set to **GitHub Actions**. After that, every push to `main` builds the project and publishes `dist/`.

## License

[MIT](LICENSE) © Adem
