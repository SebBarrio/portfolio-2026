# Cobalt Mechanics

Sebastian Barrio Bejarano’s interactive robotics and AI portfolio. The five chapters are Intelligence, Assembly, Actuation, Perception and Motion. The first scroll lifts the introduction and reveals the Siemens engineering data harmonization project beneath it. A work experience table follows Motion and is also accessible directly from the header.

## Working on this branch

The editable site is in `cobalt/`. It includes the fonts, CV, Three.js, asset licenses and 3D scenes. The original portfolio’s Vite sources remain in the repository. The commands below use Cobalt.

Use Node.js 20 or later from the repository root. The Cobalt scripts use only Node’s built-in modules.

| Command | Result |
| --- | --- |
| `npm run dev` | Serve the editable portfolio at http://127.0.0.1:8194/ |
| `npm test` | Check navigation, blueprint turns, fallback rendering, clustering, replay and robot motion |
| `npm run build` | Copy the static site into `dist/` for GitHub Pages |
| `npm run preview` | Serve the built site on the same local port |
| `npm run standalone` | Create an offline copy at `outputs/Cobalt-Type.html` |

The journey tests deliberately exercise the canvas fallback. Their WebGL context warning is expected. Check lighting and typography in a browser.

## Editing

- The introduction, project summaries and experience table live in `cobalt/index.html`. Edit the scroll behavior and profile in `cobalt/edition.js`.
- Project notes, SVG blueprints and public evidence live in `cobalt/details.js` and `cobalt/details.css`. The folded corner turns the entire spread. `cobalt/process.js` and `cobalt/process.css` give each reverse its own layout. Hover, tap or focus a drawing to trace a step. All steps remain visible with reduced motion. Equations use native MathML and the bundled STIX Two Math font. The experience table uses `cobalt/experience.css`. The header and favicon share `cobalt/monogram.svg`.
- The layout uses `paper.css` and `edition.css`. The heading morph uses `type.js`.
- The 3D sequence lives in `journey.js`. Its models, particle data and routes are illustrative portfolio studies. Drag to rotate, adjust Separation in Assembly, or select a destination on the Motion floor. Focus a scene and press Space to pause or resume. In Motion, use arrows and Enter to send the robot to a point.

## Deployment

The existing GitHub Pages workflow builds with `npm run build` and uploads `dist/`. Its push trigger still targets `master`. Pushing to `cobalt` does not switch the live portfolio.
