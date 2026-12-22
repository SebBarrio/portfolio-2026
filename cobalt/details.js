import {technicalPlates} from './process.js'

// These are explanatory drawings. None of the dimensions, records or paths
// below are measurements from the hardware or a customer's CAD files.
const projectSheets = [
  {
    credit: 'Siemens Research', year: '2025',
    title: 'Data <em>harmonization</em>',
    lead: 'I built an LLM pipeline to extract attributes and convert measurements to SI units. It used context to suggest units for 16,893 records with blank unit fields. Each suggestion still needed review.',
    body: [
      'I compared local and API-based embedding models and tested DBSCAN and HDBSCAN. I built a separate tool that averaged each cluster’s embeddings and linked clusters by cosine similarity. It used graph community detection to suggest larger groups.',
      'In my React interface, engineers could split or merge groups and define names, units, data types and allowed values. The goal was to support variant management and future factory planning and maintenance.'
    ],
    label: 'Attribute groups',
    alt: 'Synthetic clusters of attribute labels. Shaft Ø and shaft diameter share a group. Shaft length belongs to a different group.',
    caption: 'In this synthetic example, “shaft Ø” and “shaft diameter” describe the same measurement. “Shaft length” needs its own field.',
    drawing: attributeDrawing,
    links: [
      ['Synthetic data and demo code', 'https://github.com/SebBarrio/portfolio-2026/blob/cobalt/cobalt/embedding.js']
    ]
  },
  {
    credit: 'Siemens · AIssembly', year: '2025',
    title: 'Assembly <em>sequencing</em>',
    lead: 'A bearing can’t slide out until the cover comes off. My planner found these dependencies in the CAD model and backtracked if an early choice blocked a later step.',
    body: [
      'I used collision checks to find each part’s degrees of freedom. To rank removals, I combined those results with relative size, distance from the assembly center and a quick path check.',
      'I compared ML-RRT* and D* for fast feasibility checks. A reinforcement learning agent planned the final removal paths. I worked on reward design, training and NX integration, then exported instructions for VR review.'
    ],
    label: 'Removal order',
    alt: 'Illustrative section of a housing, bearing and cover. Remove the cover first, then slide the bearing out to the right.',
    caption: 'Reversing the removal order gives the assembly sequence. Fit the bearing in the housing first, then install the cover.',
    drawing: bearingDrawing,
    links: [
      ['Related AIssembly research', 'https://doi.org/10.1007/978-3-032-09700-2_20']
    ],
    authors: 'Rafael Parzeller, Peter Robl and Detlef Gerhard. Their workflow starts with a supplied sequence.'
  },
  {
    credit: 'Robot arm · ITESM', year: '2024',
    title: 'Pick <em>and place</em>',
    lead: 'I built a four-axis arm that could spot a die on a table, pick it up and set it down in a row. The first challenge was turning pixels into millimeters.',
    body: [
      'I used OpenCV to find the center of each square outline and a circular marker as a reference. My Python solver used the target position and link lengths to calculate the joint angles.',
      'I sent the angles and gripper command over Wi-Fi to an ESP32. My C++ firmware drove five servos and acknowledged each command before Python sent the next one.'
    ],
    label: 'Inverse kinematics',
    alt: 'Side view of the arm. Two links meet at the elbow and span the distance from the shoulder to the wrist, with a die between the gripper fingers.',
    caption: 'The base turns toward the die. The shoulder and elbow set the reach, while separate servos rotate the wrist and close the gripper.',
    drawing: armDrawing,
    links: [
      ['RobotArm on GitHub', 'https://github.com/SebBarrio/RobotArm'],
      ['Prototype photo', 'https://github.com/SebBarrio/RobotArm/blob/main/Gallery/Photo2.jpeg']
    ]
  },
  {
    credit: 'RoboMop · ITESM + dasVent', year: '2025',
    title: 'Mapping <em>in 2D</em>',
    lead: 'If the robot turns between a laser scan and a position update, a straight wall can appear twice on the map. I had to match each scan to the robot’s motion at that instant.',
    body: [
      'I worked on synchronizing wheel encoder and inertial readings with planar LiDAR scans in C++ and Python. The encoders measured wheel travel, and the inertial sensor helped track changes in heading.',
      'I used an extended Kalman filter to combine the motion estimate with position updates from SLAM. As RoboMop moved, it built a grid of open, occupied and unexplored floor space.'
    ],
    label: 'Planar LiDAR',
    alt: 'A fan of laser beams reaches two walls and a pillar. A hatched wedge behind the pillar marks the part of the room hidden from this scan.',
    caption: 'A beam travels through open space until it hits a surface. The pillar blocks the view behind it, so that area stays unknown until the robot sees it from another angle.',
    drawing: lidarDrawing,
    links: [
      ['Sensor fusion code', 'https://github.com/SebBarrio/RoboMop/blob/8697eb7c5f86b46cf55f0bab6cf4e970d58a8871/robot/src/slam/sensor_fusion.py'],
      ['RoboMop 2.0 on GitHub', 'https://github.com/SebBarrio/RoboMop']
    ]
  },
  {
    credit: 'RoboMop · ITESM + dasVent', year: '2025',
    title: 'Coverage <em>planning</em>',
    lead: 'A robot can reach the far end of a room and still leave most of the floor dirty. I needed a route that also covered the space on either side of each obstacle.',
    body: [
      'I planned alternating passes through open cells on the map. I spaced the passes a little closer than the width of the mop so they would overlap, then connected the stretches around obstacles.',
      'I streamed map updates over WebSockets to a React and Node.js interface. An operator could follow RoboMop’s progress on the map and take control remotely.'
    ],
    label: 'Cleaning passes',
    alt: 'An overhead cleaning route alternates direction across the room and bends around a central obstacle. A dashed boundary marks the clearance for the robot’s body.',
    caption: 'The solid line follows the center of the robot. The dashed boundary leaves space for the body to pass the obstacle without clipping a corner.',
    drawing: coverageDrawing,
    links: [
      ['Coverage planner code', 'https://github.com/SebBarrio/RoboMop/blob/8697eb7c5f86b46cf55f0bab6cf4e970d58a8871/robot/src/navigation/coverage_planner.py'],
      ['RoboMop 2.0 on GitHub', 'https://github.com/SebBarrio/RoboMop']
    ]
  }
]

export function projectDetail(n) {
  const sheet = projectSheets[n]
  const number = String(n + 1).padStart(2, '0')
  const references = sheet.links.map(([label, url]) =>
    `<a href="${url}" target="_blank" rel="noopener noreferrer">${label}<svg width="13" height="13" viewBox="0 0 16 16" aria-hidden="true">
      <path d="M2 14 14 2M3 2h11v11" stroke="currentColor" stroke-width="1.5" fill="none"/></svg></a>`
  ).join('')
  return `<div class="project-meta mono"><span>${sheet.credit}</span><span>${sheet.year}</span></div>
    <div class="project-layout">
      <div class="project-intro">
        <h2 id="sheetTitle">${sheet.title}</h2>
        <p>${sheet.lead}</p>
      </div>
      ${projectBlueprint(n, number)}
      <div class="project-body">${sheet.body.map(p => `<p>${p}</p>`).join('')}</div>
      <div class="project-links">${references}${sheet.authors ? `<small>${sheet.authors}</small>` : ''}</div>
    </div>`
}

function projectBlueprint(n, number) {
  const example = projectSheets[n]
  const method = technicalPlates[n]
  const face = (page,second) => {
    const height = second ? 300 : 270
    const grid = second ? 'methodGrid' : 'drawingGrid'
    const hatch = second ? 'mapHatch' : 'sectionLines'
    return `<figure class="blueprint-page" aria-hidden="${second}">
      <div class="mono"><span>Fig. ${number}${second?'B':'A'}</span><span>${page.label}</span></div>
      <svg viewBox="0 0 360 ${height}" role="img" aria-label="${page.alt}"
           fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round">
        <defs>
          <pattern id="${grid}" patternUnits="userSpaceOnUse" width="15" height="15">
            <path d="M15 0H0V15" opacity=".19" stroke-width="1"/>
          </pattern>
          <pattern id="${hatch}" patternUnits="userSpaceOnUse" width="6" height="6">
            <path d="M0 6 6 0" stroke-width=".85" opacity=".8"/>
          </pattern>
          ${second?`<marker id="flowArrow" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto" markerUnits="userSpaceOnUse">
            <path class="solid" d="M0 0L8 4 0 8 2 4Z"/>
          </marker>`:''}
        </defs>
        <rect width="360" height="${height}" fill="url(#${grid})" stroke="none"/>
        <path d="M1 8V1H8M352 1h7v7M359 ${height-8}v7h-7M8 ${height-1}H1v-7M175 1h10m-5 0v5M175 ${height-1}h10m-5 0v-5M1 ${height/2}h5m348 0h5" opacity=".85"/>
        ${page.drawing()}
      </svg>
      <figcaption>${page.caption}</figcaption>
    </figure>`
  }
  return `<div class="blueprint">
    <div class="blueprint-pages" id="blueprint-pages">${face(example,false)}${face(method,true)}</div>
    <span class="leaf-count mono" aria-hidden="true">01 / 02</span>
    <button type="button" class="page-turn" aria-controls="blueprint-pages" aria-label="Turn the page to see how it works">
      <span class="turn-label">Turn the page</span>
      <span class="paper-fold" aria-hidden="true"></span>
    </button>
    <span class="turn-status" role="status" aria-atomic="true"></span>
  </div>`
}

// Both pages share one grid cell so the longer one reserves its height.
// The same native button stays focused for the return trip.
export function bindBlueprint(panel, reducedMotion) {
  const pages = panel.querySelectorAll('.blueprint-page')
  const button = panel.querySelector('.page-turn')
  const corner = panel.querySelector('.paper-fold')
  const label = panel.querySelector('.turn-label')
  const count = panel.querySelector('.leaf-count')
  const status = panel.querySelector('.turn-status')
  let current = 0
  button.onclick = () => {
    if (panel.classList.contains('turning')) return
    current = 1-current
    const page = pages[current]
    pages[1-current].setAttribute('aria-hidden','true')
    page.setAttribute('aria-hidden','false')
    label.textContent = current ? 'Turn back' : 'Turn the page'
    count.textContent = current ? '02 / 02' : '01 / 02'
    button.setAttribute('aria-label',current ? 'Turn back to the illustration' : 'Turn the page to see how it works')
    status.textContent = `Page ${current+1} of 2. ${page.querySelector('.mono span:last-child').textContent}. ${page.querySelector('svg').getAttribute('aria-label')}`
    if (reducedMotion.matches || !corner.animate) return

    // The crease runs along x + y = width + height - fold. The reflected
    // corner grows from the lower right along exactly the same diagonal.
    const span = panel.clientWidth + panel.clientHeight
    const size = corner.offsetWidth
    if (!size || !span) return
    const start = size * (button.matches(':hover,:focus-visible') ? 1.18 : 1)
    const clip = side => `polygon(0 0, ${side}px 0, 0 ${side}px)`
    const timing = {duration:620, direction:current?'normal':'reverse', easing:'cubic-bezier(.44,.03,.25,1)'}
    panel.classList.add('turning')
    const peel = pages[0].animate([{clipPath:clip(span-start)},{clipPath:clip(0)}], timing)
    const fold = corner.animate([{transform:`scale(${start/size})`},{transform:`scale(${span/size})`}], timing)
    const stop = () => panel.classList.remove('turning')
    Promise.all([peel.finished,fold.finished]).then(stop,stop)
  }
}

function attributeDrawing() {
  // Position the labels and leaders explicitly so neither crosses a cluster.
  const groups = [
    [[52,101],[75,122],[79,95],[108,101],[91,115],[99,82],[69,145],[106,143],[45,130],[119,122]],
    [[157,108],[192,94],[232,92],[222,145],[170,157],[208,162],[165,83],[250,132],[247,112],[186,135],[215,77],[152,132]],
    [[256,188],[272,217],[299,191],[304,159],[284,177],[319,191],[278,197],[307,215],[325,167],[287,156]]
  ]
  const dots = groups.map((points, i) => `<g opacity="${i === 1 ? .98 : .6}">
    ${points.map(([x,y]) => `<circle cx="${x}" cy="${y}" r="2.6"/>`).join('')}</g>`).join('')
  return `<g stroke-width=".95" stroke-dasharray="4 5" opacity=".77">
      <ellipse cx="82" cy="114" rx="50" ry="41" transform="rotate(-18 82 114)"/>
      <ellipse cx="201" cy="121" rx="67" ry="54" transform="rotate(-14 201 121)"/>
      <ellipse cx="292" cy="184" rx="49" ry="43" transform="rotate(9 292 184)"/>
    </g>
    <g class="solid">${dots}</g>
    <path d="M186 115 216 123M181 106 147 47H44M212 133 172 210H55"/>
    <g class="solid"><circle cx="186" cy="115" r="4"/><circle cx="216" cy="123" r="4"/></g>
    <circle cx="186" cy="115" r="10"/><circle cx="216" cy="123" r="10"/>
    <circle cx="299" cy="191" r="10"/>
    <path d="M299 201V229H232"/>
    <text x="44" y="39">Shaft Ø</text>
    <text x="55" y="230">Shaft diameter</text>
    <text x="232" y="248">Shaft length</text>`
}

function bearingDrawing() {
  // Mirror the section through the bearing axis. The cover retains the outer race.
  const half = `<path d="M32 114V66l5-5h63v11h33v20H94v22Z" fill="url(#sectionLines)"/>
    <path d="M41 61v-7h52v7M32 99h62M99 81h34M32 114v8h62v-8"/>
    <path d="M177 92h35v6h-8q-9.5-5-19 0h-8ZM177 122h35v-7h-8q-9.5 5-19 0h-8Z" fill="url(#sectionLines)"/>
    <circle cx="194.5" cy="106.5" r="10.1"/>
    <path d="M180 98v17m29-17v17M187 106.5h15m-7.5-7.5v15" stroke-width=".8"/>
    <path d="M267 92h15V65h19l5 5v39h-39Z" fill="url(#sectionLines)"/>
    <path class="ground" d="M282 77h24v8h-24z"/>
    <path d="M94 92h183M122 81h200" stroke-width=".9" stroke-dasharray="7 4 1 4" opacity=".7"/>`
  return `<path d="M17 135h325" stroke-dasharray="15 5 2 5" opacity=".8"/>
    ${half}<g transform="translate(0 270) scale(1 -1)">${half}</g>
    <path d="M78 46v9M195 46v39M294 46v13M95 238h202m-11-5 11 5-11 5"/>
    <g text-anchor="middle">
      <text x="78" y="36">Housing</text><text x="195" y="36">2. Bearing</text><text x="294" y="36">1. Cover</text>
      <text x="194" y="229">Removal direction</text>
    </g>`
}

function armDrawing() {
  const joints = [[71,172,19],[144,53,16],[243,152,13]].map(([x,y,r]) =>
    `<g transform="translate(${x} ${y})"><circle r="${r}" class="ground"/><circle r="${r - 5}"/>
      <path d="M-5 0H5M0-5V5" stroke-width="1"/></g>`).join('')
  return `<path d="M25 218h310M71 198V44M44 172h257M71 172l221 30M144 53l24-39M292 172v46"
      stroke-width=".9" stroke-dasharray="9 4 2 4" opacity=".72"/>
    <path d="M43 212h56v6H43zM50 212v-11h42v11M56 201v-29h30v29Z" fill="url(#sectionLines)"/>
    <path d="M71 172 144 53 243 152" stroke-width="22"/>
    <path d="M71 172 144 53 243 152" class="cutout" stroke-width="19"/>
    <path d="M71 172 144 53 243 152" stroke-dasharray="11 4 2 4" stroke-width=".9"/>
    <g transform="translate(243 152) rotate(-45)">
      <path d="M-10 4v23h20V4M-13 14h26v8h-26ZM-29 27h58v10h-58zM-29 37v23l6 3V37M29 37v23l-6 3V37" class="ground"/>
    </g>
    <rect x="276" y="186" width="32" height="32" rx="4" class="ground"/>
    <g class="solid"><circle cx="284" cy="194" r="2.4"/><circle cx="292" cy="202" r="2.4"/><circle cx="300" cy="210" r="2.4"/></g>
    ${joints}
    <path d="M106 172a35 35 0 0 0-17-30M163 72a27 27 0 0 0-5-42M71 148v-24H22M130 40l-11-8H74M253 140l30-39h48"/>
    <text x="22" y="115">Shoulder</text><text x="60" y="25">Elbow</text><text x="287" y="94">Wrist</text>
    <path d="M71 225v29M292 225v29M71 242h76m-67-4-9 4 9 4M216 242h76l-9-4m9 4-9 4"/>
    <text x="181" y="246" text-anchor="middle">Reach</text>`
}

function lidarDrawing() {
  // Top view, with the scanner at (75,150). Both shadow edges pass through
  // the nearest corners of the column. Only the first return is visible.
  const hits = [
    ...[48,65,82,99,116,133,150,167,184,201,218,235,252,269,286,303].map(x => [x,45]),
    [315,51],[315,66],[315,79],
    ...[121,128,135,142,149,156,163,170,177].map(y => [180,y]),
    [315,222],[315,235]
  ]
  return `<path d="M30 45V36H324V237H315V45Z" fill="url(#sectionLines)"/>
    <path d="M180 120 315 81.43V218.57L180 180Z" fill="url(#sectionLines)" opacity=".58"/>
    <path d="M75 150 48 45H315V81.43L180 120V180L315 218.57V235Z" class="solid" opacity=".08"/>
    <path d="${hits.map(([x,y]) => `M75 150L${x} ${y}`).join('')}" stroke-width=".95" opacity=".66"/>
    <rect x="180" y="120" width="45" height="60" class="ground"/>
    <path d="M180 120 225 180M180 180 225 120"/>
    <g class="solid">${hits.map(([x,y]) => `<rect x="${x-2}" y="${y-2}" width="4" height="4"/>`).join('')}</g>
    <circle cx="75" cy="150" r="22" class="ground"/>
    <circle cx="75" cy="150" r="15"/><circle cx="75" cy="150" r="6" class="solid"/>
    <path d="M91 144l5 6-5 6M75 172v36H30M202 180v44h-52"/>
    <text x="30" y="226">LiDAR</text><text x="150" y="242">Pillar</text>
    <rect x="230" y="138" width="81" height="24" class="ground" stroke="none"/>
    <text x="270" y="155" text-anchor="middle">Unknown</text>`
}

function coverageDrawing() {
  const route = 'M52 49H296a14 14 0 0 1 0 28H64a14 14 0 0 0 0 28H112a14 14 0 0 1 0 28H64a14 14 0 0 0 0 28H114C133 161 128 176 152 176H208C232 176 227 161 246 161H274a14 14 0 0 0 0-28H248a14 14 0 0 1 0-28H302a14 14 0 0 1 14 14V181a14 14 0 0 1-14 14H64a12 12 0 0 0 0 24H308'
  return `<rect x="26" y="26" width="308" height="214"/>
    <rect x="157" y="109" width="46" height="43" fill="url(#sectionLines)"/>
    <rect x="142" y="94" width="76" height="73" rx="15" stroke-dasharray="4 4"/>
    <path d="${route}" opacity=".12" stroke-width="23"/>
    <path d="${route}" stroke-width="2.25"/>
    <path d="M100 43l9 6-9 6M269 71l-9 6 9 6M92 99l9 6-9 6M88 155l9 6-9 6M270 99l9 6-9 6M267 189l-9 6 9 6M95 213l9 6-9 6" stroke-width="2.3"/>
    <circle cx="52" cy="49" r="5" class="solid"/><circle cx="308" cy="217" r="6" class="ground"/>
    <text x="41" y="19">Start</text><text x="320" y="259" text-anchor="end">End</text>
    <path d="M180 94V31" stroke-width="3" class="cutout"/><path d="M180 94V31"/>
    <circle cx="180" cy="94" r="2.5" class="solid"/>
    <text x="180" y="19" text-anchor="middle">Clearance</text>`
}
