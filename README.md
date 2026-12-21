# Cobalt Mechanics

Sebastian Barrio Bejarano’s interactive robotics and AI portfolio. The five chapters are Intelligence, Assembly, Actuation, Perception and Motion. The first scroll reveals the Siemens component matching project while the opening visualization stays in place.

## Working on this branch

The editable site is in `cobalt/`. It includes the fonts, CV, Three.js, asset licenses and 3D scenes. The original portfolio’s Vite sources remain in the repository. The commands below use Cobalt.

Use Node.js 20 or later from the repository root. The Cobalt scripts use only Node’s built-in modules.

| Command | Result |
| --- | --- |
| `npm run dev` | Serve the editable portfolio at http://127.0.0.1:8194/ |
| `npm test` | Check navigation, fallback rendering, clustering, replay and robot motion |
| `npm run build` | Copy the static site into `dist/` for GitHub Pages |
| `npm run preview` | Serve the built site on the same local port |
| `npm run standalone` | Create an offline copy at `outputs/Cobalt-Type.html` |

The journey tests deliberately exercise the canvas fallback. Their WebGL context warning is expected. Check lighting and typography in a browser.

## Editing

- The introduction and project descriptions live in `cobalt/index.html`. Edit the expanded notes and scroll behavior in `cobalt/edition.js`.
- The layout uses `paper.css` and `edition.css`. The heading morph uses `type.js`.
- The 3D sequence lives in `journey.js`. Its models, particle data and routes are illustrative portfolio studies.

## Deployment

The existing GitHub Pages workflow builds with `npm run build` and uploads `dist/`. Its push trigger still targets `master`. Pushing to `cobalt` does not switch the live portfolio.
