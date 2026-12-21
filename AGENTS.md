# Working on Cobalt Mechanics

This is Sebastian Barrio Bejarano’s robotics and AI portfolio. A recruiter should be able to skim the whole site in under two minutes and identify his contribution to each project. An engineer should be able to inspect a mechanism, try a control and read how the real system worked.

## Start here

- Work on the `cobalt` branch in [`cobalt/`](cobalt/). Run commands from the repository root. [README.md](README.md) lists the local scripts.
- The root `index.html`, `src/`, `DESIGN.md` and `PRODUCT.md` belong to the [earlier portfolio](https://sebbarrio.github.io/portfolio-2026/). Keep its editorial precision, cobalt accent and clear technical writing. Cobalt replaces its dithered illustrations, scrolling bands and automatic word scramble with one interactive 3D sequence.
- Give Sebastian a short plan before starting and show meaningful progress as you work. For a new visual direction, present options before implementing one. Follow his latest choice and annotated references. The approved concept and current implementation take precedence over early mockups.
- Keep the five chapters in order. **Perception is the chapter previously called Vision.** The introduction and the Siemens project share Intelligence.

## The reading experience

Keep the name, About, CV and Contact easy to reach. On desktop, use the left column for the story, the right for the interactive scene and the bottom navigation for direct chapter access. On phones, stack copy above the scene and leave room for controls above the sticky navigation.

Use a single semantic `h1` reading “Engineering intelligence into machines.” Keep the opening large, with one line each for “Engineering”, “intelligence” and “into machines.” Introduce Sebastian’s work across mechatronics, robotics and production AI before discussing any one project.

On the first small scroll, swipe or **Explore my work** action, shrink and lift the title. Move the cobalt word beside “Engineering” on line one. Keep “into machines.” on line two. Reveal Siemens component matching while the clusters keep moving. Scrolling back restores the large introduction.

After that, only the italic cobalt word morphs. The black words stay aligned. Use actual text at rest and the temporary ink animation in [type.js](cobalt/type.js) during changes. Never cycle chapters on a timer. In [edition.js](cobalt/edition.js), reading positions 0 and 1 both map to scene progress 0. Keep scroll, chapter buttons, replay and reverse navigation in sync.

## Five chapters, one continuous scene

| Chapter | Work to explain | What the visitor experiences |
| --- | --- | --- |
| Intelligence | At Siemens, Sebastian normalized industrial records and clustered similar descriptions with embeddings to help engineers review possible duplicates. | Let soft, irregular clusters drift indefinitely. Use faint connections and hover-only labels. Avoid rigid diagrams and permanent labels. As the visitor enters Assembly, the points form a gear and settle onto the actuator geometry. |
| Assembly | Siemens AIssembly explored collision-free disassembly paths and reversed them into assembly sequences. | Explode a planetary actuator along its axis. Preserve rotation, separation and cutaway controls. |
| Actuation | A four-axis arm picked and placed dice using OpenCV, geometric inverse kinematics in Python and an ESP32 running C++ firmware. | Close the same actuator into the arm’s shoulder. Reach changes the joint angles and the wrist keeps the gripper oriented. |
| Perception | RoboMop combined planar LiDAR, wheel encoders and inertial readings for 2D SLAM. | Scan the same arm from one side, forming a 3D point cloud with occlusion. Follow the scanner as it joins the rover. |
| Motion | RoboMop planned cleaning coverage and streamed maps to an operator interface over WebSockets. | Navigate three waypoints among fixed obstacles, then clean in alternating passes. A floor click or tap requests a detour. Return to the interrupted route and resume. Keep the controls to destination selection and LiDAR visibility. Dissolve the rover into data on replay. |

## Visual and interaction rules

- Follow [paper.css](cobalt/paper.css) and [edition.css](cobalt/edition.css). Use warm paper, ink, cobalt, hairline rules, generous space, Caslon display and italic faces, Inter body text and restrained mono labels. Avoid generic card grids, gradients, dashboards and decorative metrics.
- Keep the machines physically coherent. Carry translucent cobalt glass, visible internals, ceramic and machined steel through every model. Use real geometry, plausible joint and wheel motion, physically based materials, refraction and consistent lighting. Use [ink.js](cobalt/ink.js) for overlays projected from scene geometry.
- [journey.js](cobalt/journey.js) coordinates camera and scene transitions. [drive.js](cobalt/drive.js) and [machines.js](cobalt/machines.js) define the hardware. [studio.js](cobalt/studio.js) handles WebGL rendering and shaders. Keep [press.js](cobalt/press.js) functional when WebGL is unavailable.
- Preserve keyboard operation, visible focus, descriptive canvas labels, pause and reset where available, and reduced-motion behavior. For a keyboard detour, use the arrow keys and Enter. Keep touch scrolling usable.

## Writing and evidence

Write in Sebastian’s first person. Use short, concrete paragraphs about the problem, his contribution and the outcome. Put technical depth in the project notes and interaction instructions by the controls. Avoid slogans, separate chapter headlines and narration of the animation in the project copy.

- Use [cobalt/index.html](cobalt/index.html) for the approved introduction and project summaries. [edition.js](cobalt/edition.js) holds the expanded notes, profile and contact links. Keep the two consistent.
- Cross-check project facts against the [original portfolio source](https://github.com/SebBarrio/portfolio-2026/blob/734072db7f12979ee290a7144e10a8e605944a2f/index.html), the [public CV](cobalt/Sebastian-Barrio-CV.pdf) and Sebastian’s latest corrections. The bundled CV predates Newsela, and the original contact link uses a different GitHub handle from the repository owner. Verify both before launch using Sebastian’s latest public materials. Never infer metrics, employer claims or hardware specifications from the demo.
- [embedding.js](cobalt/embedding.js) defines 60 synthetic descriptions in five families. It computes spherical k-means clusters and cosine neighbors from illustrative vectors. [atlas.js](cobalt/atlas.js) renders the field. Keep proprietary records out of the repository.
- The hardware is an original design study. The exploded view illustrates a sequence. The 3D scan in [samples.js](cobalt/samples.js) illustrates sensing with the arm, while the real rover mapped in 2D. [route.js](cobalt/route.js) uses A* with chassis clearance around known obstacles and updates a separate simulated occupancy grid. Hiding the rays must leave mapping active.

## Check changes and protect the live site

1. Use Node.js 20 or later and `npm run dev` for the [local preview](http://127.0.0.1:8194/). Edit source under `cobalt/`. Keep relative asset URLs for the `/portfolio-2026/` path. Preserve bundled fonts, Three.js and license files.
2. When adding modules or assets, update the explicit file lists and module order in [scripts/standalone.cjs](scripts/standalone.cjs). Regenerate the offline HTML with `npm run standalone`. Treat `dist/` and `outputs/` as generated files.
3. For site changes, run `npm test` and `npm run build`. The mock canvas tests intentionally report a WebGL warning. Use a real browser to check glass, lighting, the title transition, all five chapters, detour and replay. Check desktop and narrow mobile layouts for clipping and footer overlap, especially with “intelligence” beside “Engineering”.
4. Save work on `cobalt`. The [Pages workflow](.github/workflows/deploy.yml) currently builds on pushes to `master` and uploads `dist/`. It also supports manual dispatch. Leave the trigger, Pages settings and live branch alone until Sebastian explicitly approves launch.
