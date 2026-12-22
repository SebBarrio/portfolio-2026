# Working on Cobalt Mechanics

This is Sebastian Barrio Bejarano’s robotics and AI portfolio. A recruiter should be able to skim the whole site in under two minutes and identify his contribution to each project. An engineer should be able to inspect a mechanism, try a control and read how the real system worked.

## Start here

- Work on the `cobalt` branch in [`cobalt/`](cobalt/). Run commands from the repository root. [README.md](README.md) lists the local scripts.
- The root `index.html`, `src/`, `DESIGN.md` and `PRODUCT.md` belong to the [earlier portfolio](https://sebbarrio.github.io/portfolio-2026/). Keep its editorial precision, cobalt accent and clear technical writing. Cobalt replaces its dithered illustrations, scrolling bands and automatic word scramble with one interactive 3D sequence.
- Give Sebastian a short plan before starting and show meaningful progress as you work. For a new visual direction, present options before implementing one. Follow his latest choice and annotated references. The approved concept and current implementation take precedence over early mockups.
- Keep the five chapters in order. **Perception is the chapter previously called Vision.** The introduction and the Siemens project share Intelligence.

## The reading experience

Use the interlocking SB ligature (concept A) in [monogram.svg](cobalt/monogram.svg) for the header and favicon. Keep the name, About, Experience, CV and Contact easy to reach. On desktop, use the left column for the story, the right for the interactive scene and the bottom navigation for direct chapter access. On phones, stack copy above the scene and leave room for controls above the sticky navigation.

Use a single semantic `h1` reading “Engineering intelligence into machines.” Keep the opening large, with one line each for “Engineering”, “intelligence” and “into machines.” Introduce Sebastian’s work across mechatronics, robotics and production AI before discussing any one project.

On the first small scroll, swipe or **Explore my work** action, shrink and lift the title. Move the cobalt word beside “Engineering” on line one. Keep “into machines.” on line two. Lift the original introduction with the title. Switch the label above it from "Robotics & AI engineer" to "Siemens Research / Munich" on that first scroll. Keep the same paragraph visible above the Siemens data harmonization description while the clusters keep moving. Scrolling back restores the large introduction.

After that, only the italic cobalt word morphs. The black words stay aligned. Use actual text at rest and the temporary ink animation in [type.js](cobalt/type.js) during changes. Never cycle chapters on a timer. In [edition.js](cobalt/edition.js), reading positions 0 and 1 both map to scene progress 0. Keep scroll, chapter buttons and reverse navigation in sync.

Let the tour release into Experience in normal document flow after Motion. This section is outside the five-part counter. The header shortcut goes directly to the CV table, which becomes a timeline on phones. Keep the return to the opening easy to find.

## Five chapters, one continuous scene

| Chapter | Work to explain | What the visitor experiences |
| --- | --- | --- |
| Intelligence | At Siemens, Sebastian standardized part names, attributes and units across 52,426 switchgear attribute records from five sources. The pipeline suggested units for 16,893 blank fields. Keep the distinction between proposals and verified values. Engineers reviewed attribute groups in React. | Let soft, irregular clusters drift indefinitely. Use faint connections and hover-only labels. Avoid rigid diagrams and permanent labels. As the visitor enters Assembly, the points form a gear and settle onto the actuator geometry. |
| Assembly | Sebastian designed and implemented the Python and C# algorithm in Siemens NX that determines removal order, handles subassemblies and backtracks. ML-RRT* and D* were alternative quick checks. Reinforcement learning determined final removal paths. Reversing the order gives the assembly sequence. An LLM generated instructions for VR review. The related paper assumes a supplied sequence. Keep physical robot execution out of this claim. | Explode a planetary actuator along its axis. Preserve direct rotation and a single Separation slider without a numeric readout. |
| Actuation | A four-axis arm picked and placed dice using OpenCV, geometric inverse kinematics in Python and an ESP32 running C++ firmware. | Close the same actuator into the arm’s shoulder. Animate the joint angles automatically while keeping the gripper oriented. |
| Perception | The team implemented the RPLIDAR S2L driver. RoboMop combined encoders and IMU yaw with particle SLAM and an extended Kalman filter. | Automatically scan the same arm from one side, forming a 3D point cloud with occlusion. Follow the scanner as it joins the rover. |
| Motion | The original RoboMop used A* for exploration and breadth-first search to connect cleaning lanes. Path tracking and motor control shared a 50 Hz target. Maps streamed over WebSockets. | Navigate three waypoints among fixed obstacles, then clean in alternating passes. A floor click or tap requests a detour. Return to the interrupted route and resume. Keep LiDAR visible and show a short status beside the destination hint. Dissolve the rover into data when the visitor chooses Intelligence from Motion. |

## Visual and interaction rules

- Follow [paper.css](cobalt/paper.css) and [edition.css](cobalt/edition.css). Use warm paper, ink, cobalt, hairline rules, generous space, Caslon display and italic faces, Inter body text and restrained mono labels. Avoid generic card grids, gradients, dashboards and decorative metrics.
- Keep the machines physically coherent. Carry translucent cobalt glass, visible internals, ceramic and machined steel through every model. Use real geometry, plausible joint and wheel motion, physically based materials, refraction and consistent lighting. Use [ink.js](cobalt/ink.js) for overlays projected from scene geometry.
- [journey.js](cobalt/journey.js) coordinates camera and scene transitions. [drive.js](cobalt/drive.js) and [machines.js](cobalt/machines.js) define the hardware. [studio.js](cobalt/studio.js) handles WebGL rendering and shaders. Keep [press.js](cobalt/press.js) functional when WebGL is unavailable.
- Preserve keyboard operation, visible focus, descriptive canvas labels, and reduced-motion behavior. Space pauses the focused scene. Keep the interface free of cutaway, reach, scan percentage, LiDAR, pause and replay controls. For a keyboard detour, use the arrow keys and Enter. Keep touch scrolling usable.

## Writing and evidence

Write in Sebastian’s first person. Use short, concrete paragraphs about the problem, his contribution and the outcome. Put technical depth in the project notes and interaction instructions by the controls. Avoid slogans, separate chapter headlines and narration of the animation in the project copy.

- Use [cobalt/index.html](cobalt/index.html) for the approved introduction and project summaries. [edition.js](cobalt/edition.js) handles the reading sequence, profile and contact links. The Experience table lives in the same HTML document and uses [experience.css](cobalt/experience.css). Use the original cobalt Caslon italic ampersands in the CV headings. Separate familiar tools from demonstrated skills and keep application-specific or personal CV details private.
- Each project sheet in [details.js](cobalt/details.js) pairs an engineering question with a labeled SVG blueprint, a concrete account of the work and relevant public evidence. Use [details.css](cobalt/details.css) for the split view and mobile reading order. Keep the opening drawings illustrative. Keep the folded corner unlabeled visually, with a subtle lift, a clear focus ring and a descriptive accessible name. The technical side in [process.js](cobalt/process.js) extends the blue across both columns, pairing a diagram with implementation notes. Keep the drawing and corner in place through the transition. Respect reduced motion. Credit the [related AIssembly chapter](https://doi.org/10.1007/978-3-032-09700-2_20) to Parzeller, Robl and Gerhard. Link the [RobotArm source and prototype](https://github.com/SebBarrio/RobotArm) and distinguish the [original RoboMop code](https://github.com/SebBarrio/RoboMop/tree/8697eb7c5f86b46cf55f0bab6cf4e970d58a8871) from the 2.0 rewrite.
- Cross-check project facts against the [original portfolio source](https://github.com/SebBarrio/portfolio-2026/blob/734072db7f12979ee290a7144e10a8e605944a2f/index.html), the [public CV](cobalt/Sebastian-Barrio-CV.pdf) and Sebastian’s latest corrections. The bundled May 2026 CV predates Newsela. Show the PDF date until a newer public version is supplied. Use [SebBarrio](https://github.com/SebBarrio) for the GitHub profile, matching the portfolio and robot repositories. Never infer metrics, employer claims or hardware specifications from the demo.
- [embedding.js](cobalt/embedding.js) defines 60 synthetic attribute labels in five families. It computes spherical k-means clusters and cosine neighbors from illustrative vectors. [atlas.js](cobalt/atlas.js) renders the field. The demonstration is illustrative. The Siemens work compared DBSCAN and HDBSCAN, then used cosine similarity and graph communities to suggest larger groups. Keep proprietary records out of the repository.
- The hardware is an original design study. The exploded view illustrates a sequence. The 3D scan in [samples.js](cobalt/samples.js) illustrates sensing with the arm, while the real rover mapped in 2D. [route.js](cobalt/route.js) uses A* with chassis clearance around known obstacles and updates a separate simulated occupancy grid. Keep mapping and the live rays active.

## Check changes and protect the live site

1. Use Node.js 20 or later and `npm run dev` for the [local preview](http://127.0.0.1:8194/). Edit source under `cobalt/`. Keep relative asset URLs for the `/portfolio-2026/` path. Preserve bundled fonts, Three.js and license files.
2. When adding modules or assets, update the explicit file lists and module order in [scripts/standalone.cjs](scripts/standalone.cjs). Regenerate the offline HTML with `npm run standalone`. Treat `dist/` and `outputs/` as generated files.
3. For site changes, run `npm test` and `npm run build`. The mock canvas tests intentionally report a WebGL warning. Use a real browser to check glass, lighting, the title transition, all five chapters, project notes, the detour, the return to Intelligence and the scroll into Experience. Check desktop and narrow mobile layouts for clipping and footer overlap, especially with “intelligence” beside “Engineering”.
4. Save work on `cobalt`. The [Pages workflow](.github/workflows/deploy.yml) currently builds on pushes to `master` and uploads `dist/`. It also supports manual dispatch. Leave the trigger, Pages settings and live branch alone until Sebastian explicitly approves launch.
