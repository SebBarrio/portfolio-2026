import {technicalPlates,technicalPlate} from './process.js'

// These are explanatory drawings. None of the dimensions, records or paths
// below are measurements from the hardware or a customer's CAD files.
const robotSource = 'https://github.com/SebBarrio/RoboMop/blob/8697eb7c5f86b46cf55f0bab6cf4e970d58a8871/robot/src/'
const projectSheets = [
  {
    credit: 'Siemens Research', year: '2025',
    title: 'Data <em>harmonization</em>',
    lead: 'Across five sources, the same switchgear attribute could have several names. I standardized part names, attributes and units across 52,426 records.',
    body: [
      'I built an LLM pipeline to read descriptions and extract measurements. It suggested units for 16,893 records with a blank unit field. Those suggestions still needed review.',
      'I compared local and API embeddings and tested DBSCAN and HDBSCAN to group similar labels. In my React interface, engineers could split or merge groups and define a common name, unit, data type and allowed values.',
      'The goal was to give variant management, factory planning and maintenance teams a shared vocabulary.'
    ],
    label: 'Attribute groups',
    alt: 'Synthetic clusters of attribute labels. Shaft Ø and shaft diameter share a group. Shaft length belongs to a different group.',
    caption: 'In this synthetic example, “shaft Ø” and “shaft diameter” describe the same measurement. “Shaft length” needs its own field.',
    drawing: attributeDrawing, height: 270,
    links: [
      ['Synthetic data and demo code', 'https://github.com/SebBarrio/portfolio-2026/blob/cobalt/cobalt/embedding.js']
    ]
  },
  {
    credit: 'Siemens · AIssembly', year: '2025',
    title: 'Assembly <em>sequencing</em>',
    lead: 'I wrote the Python and C# planner that determined the removal order in Siemens NX. Sometimes two parts could only come out together.',
    body: [
      'I checked for collisions to find the directions each part could move. The planner ranked parts and subassemblies, tried a removal and repeated the search on the remaining geometry. If a choice blocked a later step, it backtracked.',
      'My planner found a feasible order for every assembly I tested. I reversed the removal order to get the assembly sequence.',
      'I used an LLM to turn the steps into instructions, then exported them for review in VR.'
    ],
    label: 'A captive bearing',
    alt: 'Illustrative exploded bearing housing. Two screws hold a cover over a bearing. Remove the screws and cover before extracting the bearing and shaft together. A section below shows the cover trapping the bearing.',
    caption: 'The shaft fits through the cover. The bearing doesn’t. In this example, I remove the screws and cover first, then pull the shaft and bearing out as a unit.',
    drawing: bearingDrawing, height: 328,
    links: [
      ['Related AIssembly research', 'https://doi.org/10.1007/978-3-032-09700-2_20']
    ],
    authors: 'Rafael Parzeller, Peter Robl and Detlef Gerhard. Their workflow starts with a supplied sequence.'
  },
  {
    credit: 'Robot arm · ITESM', year: '2024',
    title: 'Pick <em>and place</em>',
    lead: 'I built a four-axis arm that recognized dice on a table and lined them up. The first challenge was turning pixels into millimeters.',
    body: [
      'I used OpenCV to recognize dice by the size and proportions of their outlines. A circular marker gave me a reference for locating each center in the arm’s coordinate system.',
      'I wrote a Python solver to calculate the joint angles. I sent them and a gripper command over Wi-Fi to an ESP32. My C++ firmware drove five servos and acknowledged each command before Python sent the next one.'
    ],
    label: 'Gripper trajectory',
    alt: 'Side elevation of a robotic arm reaching a die. A second, dashed position shows the gripper raised. The inset shows how OpenCV fits a rotated rectangle to a die and finds its center relative to the marker.',
    caption: 'The base turns toward the target. The shoulder and elbow set the reach, the wrist rotates the gripper and a fifth servo closes the jaws.',
    drawing: armDrawing, height: 328,
    links: [
      ['RobotArm on GitHub', 'https://github.com/SebBarrio/RobotArm/blob/main/main.py'],
      ['Prototype photo', 'https://github.com/SebBarrio/RobotArm/blob/main/Gallery/Photo2.jpeg']
    ]
  },
  {
    credit: 'RoboMop · ITESM + dasVent', year: '2025',
    title: 'Sensor <em>fusion</em>',
    lead: 'A wheel encoder counts every turn, even when a wheel slips. How far did RoboMop actually move?',
    body: [
      'I estimated travel from the left and right encoders and used the inertial measurement unit (IMU) to correct the heading. That gave me a running estimate between scans.',
      'We wrote the RPLIDAR S2L driver from scratch. It checked five-byte packets, decoded angles and distances, and grouped readings by revolution.',
      'I used particle SLAM to build a map and locate RoboMop in it. An extended Kalman filter combined that pose with the prediction from the encoders and IMU.'
    ],
    label: 'RoboMop · sensor layout',
    alt: 'Top view of RoboMop. The laser measures ranges to a wall, the IMU senses rotation, and an encoder on each side measures wheel travel.',
    caption: 'Each encoder tracks one side of the chassis. The IMU measures yaw. A laser scan gives me distances to fixed surfaces like the wall above.',
    drawing: sensorDrawing, height: 326,
    links: [
      ['LiDAR driver', robotSource+'sensors/lidar.py#L342-L400'],
      ['Particle SLAM', robotSource+'slam/slam_manager.py#L283-L306'],
      ['Pose filter', robotSource+'slam/pose_fusion.py#L233-L265']
    ]
  },
  {
    credit: 'RoboMop · ITESM + dasVent', year: '2025',
    title: 'From map <em>to motors</em>',
    lead: 'I used the same SLAM map to answer two questions. Where should RoboMop explore next? Which strips of floor still need cleaning?',
    body: [
      'For exploration, I left room around obstacles for the chassis and used A* to reach the edge of known space. For cleaning, I swept free cells in alternating rows. When an obstacle split a row, I used breadth-first search to join the two sides.',
      'I used pure pursuit to follow each path. Between map updates, a control thread tracked the route, checked laser readings and adjusted motor speeds at a target of 50 Hz.',
      'I streamed the map over WebSockets to a React dashboard so operators could follow the robot and take control.'
    ],
    label: 'Exploration and coverage',
    alt: 'Two maps of the same room. An A* route reaches a free cell beside unknown space while maintaining clearance. On the mapped floor, parallel cleaning lanes connect around a pillar using breadth-first search.',
    caption: 'I targeted 10% overlap and rounded the spacing to grid cells. To connect split lanes, I searched the four neighbors of each free cell.',
    drawing: routeDrawing, height: 340,
    links: [
      ['A* search', robotSource+'navigation/astar.py#L219-L286'],
      ['Coverage planner', robotSource+'navigation/coverage_planner.py#L146-L205'],
      ['Path tracking', robotSource+'main.py#L779-L978'],
      ['Motor control', robotSource+'control/motor_controller.py#L151-L174']
    ]
  }
]

export function projectDetail(n) {
  const sheet = projectSheets[n]
  const references = sheet.links.map(([label, url]) =>
    `<a href="${url}" target="_blank" rel="noopener noreferrer">${label}<svg width="13" height="13" viewBox="0 0 16 16" aria-hidden="true">
      <path d="M2 14 14 2M3 2h11v11" stroke="currentColor" stroke-width="1.5" fill="none"/></svg></a>`
  ).join('')
  return `<div class="project-meta mono"><span>${sheet.credit}</span><span>${sheet.year}</span></div>
    <div class="blueprint" id="blueprint-pages" data-side="front">
      <svg width="0" height="0" aria-hidden="true" class="drawing-key">
        <defs>
          <pattern id="sectionLines" patternUnits="userSpaceOnUse" width="6" height="6">
            <path d="M0 6 6 0" stroke="currentColor" stroke-width=".85" opacity=".8"/>
          </pattern>
        </defs>
      </svg>
      <div class="sheet-face overview" aria-hidden="false">
        <div class="project-layout">
          <div class="project-intro">
            <h2 id="sheetTitle">${sheet.title}</h2>
            <p>${sheet.lead}</p>
          </div>
          ${illustration(sheet)}
          <div class="project-body">${sheet.body.map(p => `<p>${p}</p>`).join('')}</div>
          <div class="project-links">${references}${sheet.authors ? `<small>${sheet.authors}</small>` : ''}</div>
        </div>
      </div>
      <div class="sheet-face technical" aria-hidden="true" inert>
        ${technicalPlate(technicalPlates[n])}
      </div>
      <button type="button" class="page-turn" aria-controls="blueprint-pages" aria-label="Show technical diagram">
        <span class="paper-fold" aria-hidden="true"></span>
      </button>
      <span class="turn-status" role="status" aria-atomic="true"></span>
    </div>`
}

function illustration(page) {
  const height = page.height
  return `<figure class="blueprint-page">
      <div class="mono">${page.label}</div>
      <svg viewBox="0 0 360 ${height}" role="img" aria-label="${page.alt}"
           fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round">
        <defs>
          <pattern id="drawingGrid" patternUnits="userSpaceOnUse" width="15" height="15">
            <path d="M15 0H0V15" opacity=".16" stroke-width="1"/>
          </pattern>
        </defs>
        <rect width="360" height="${height}" fill="url(#drawingGrid)" stroke="none"/>
        <path d="M1 8V1H8M352 1h7v7M359 ${height-8}v7h-7M8 ${height-1}H1v-7M175 1h10m-5 0v5M175 ${height-1}h10m-5 0v-5M1 ${height/2}h5m348 0h5" opacity=".85"/>
        ${page.drawing()}
      </svg>
      <figcaption>${page.caption}</figcaption>
    </figure>`
}

// Both faces scroll inside the same frame. Only the paper moves, so the fold
// stays within reach and the button keeps keyboard focus in either direction.
export function bindBlueprint(panel, reducedMotion) {
  const faces = panel.querySelectorAll('.sheet-face')
  const button = panel.querySelector('.page-turn')
  const corner = panel.querySelector('.paper-fold')
  const status = panel.querySelector('.turn-status')
  button.onclick = () => {
    if (panel.classList.contains('turning')) return
    const back = panel.dataset.side === 'front'
    const next = faces[back ? 1 : 0]
    const start = corner.getBoundingClientRect().width
    panel.dataset.side = back ? 'back' : 'front'
    for (const face of faces) {
      face.inert = face !== next
      face.setAttribute('aria-hidden', String(face !== next))
    }
    button.setAttribute('aria-label', back ? 'Show illustration and project overview' : 'Show technical diagram')
    status.textContent = next.querySelector('h2').textContent
    if (reducedMotion.matches || !corner.animate || !start) return

    // At distance d from the lower right the crease is x + y = w + h - d.
    // Clip the complete overview (including its white half) along this line.
    const span = panel.clientWidth + panel.clientHeight
    const clip = d => `polygon(0 0, ${span-d}px 0, 0 ${span-d}px)`
    const timing = {duration: 760, direction: back ? 'normal' : 'reverse', easing: 'cubic-bezier(.44,.04,.24,1)'}
    panel.classList.add('turning')
    const peel = faces[0].animate([start,span].map(d => ({clipPath:clip(d)})), timing)
    const fold = corner.animate([start,span].map(d => ({width:d+'px', height:d+'px'})), timing)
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
  // Oblique parallel projection along the shaft. A common ellipse ratio keeps
  // the flanges, races, bolt pattern and shaft concentric when exploded.
  const ring=(x,r,y=109,style='')=>`<ellipse cx="${x}" cy="${y}" rx="${r*.39}" ry="${r}" ${style}/>`
  const barrel=(a,b,r,y=109)=>`<path class="ground" d="M${a} ${y-r}H${b}a${r*.39} ${r} 0 0 1 0 ${2*r}H${a}a${r*.39} ${r} 0 0 1 0 ${-2*r}Z"/>
    ${ring(b,r,y,'class="ground"')}`
  const boltHoles=x=>[0,1,2,3,4,5].map(i=>{
    const t=i*Math.PI/3
    return ring(x+20.67*Math.sin(t),5,109+53*Math.cos(t),'class="ground"')
  }).join('')
  const rollers=Array.from({length:14},(_,i)=>{
    const t=i*Math.PI/7
    return ring(167+8.6*Math.sin(t),3.9,109+22*Math.cos(t),'class="ground"')
  }).join('')
  const screw=y=>`<g transform="translate(0 ${y})">
    ${barrel(291,325,4,0)}
    <path d="M294-4l-2 8m6-8-2 8m6-8-2 8m6-8-2 8m6-8-2 8m6-8-2 8m6-8-2 8" stroke-width=".8"/>
    ${barrel(322,334,9,0)}
    <path d="M332-3l2-2 2 2v6l-2 2-2-2Z"/>
  </g>`
  const half=`<path d="M17 251V226H105V241H52V251Z" fill="url(#sectionLines)"/>
    <path d="M54 241h43v4H54ZM54 260h43v-4H54Z" class="ground"/>
    <circle cx="75" cy="250.5" r="5.4"/>
    <path d="M105 228h15v30H99v-16h6Z" fill="url(#sectionLines)"/>
    <path d="M98 247h-8m3-3-3 3 3 3"/>`
  return `
    <g text-anchor="middle">
      <text x="48" y="24">Housing</text><text x="158" y="24">Bearing</text>
      <text x="248" y="24">Cover</text><text x="320" y="24">Screws</text>
    </g>
    <path d="M62 56H310M62 162H310M8 109H350" stroke-dasharray="8 4 2 4" opacity=".75"/>
    ${barrel(37,71,65)}${ring(71,62)}${ring(71,39)}${ring(71,35)}
    ${boltHoles(71)}
    <path d="M37 74H71a13.65 35 0 0 0 0 70H37" stroke-dasharray="3 4" opacity=".55"/>
    ${barrel(117,167,10)}
    ${barrel(139,166,35)}${ring(166,30)}${ring(166,27)}${ring(166,17)}${rollers}
    ${barrel(164,209,10)}
    ${barrel(232,249,65)}${ring(249,62)}${ring(249,37)}${ring(249,22)}${ring(249,17)}
    ${boltHoles(249)}
    <g class="retainers">${screw(56)}${screw(162)}</g>
    <path d="M158 31v31l7 9M320 30v13M238 187h91l-9-4m9 4-9 4"/>
    <path d="M12 200H348" opacity=".6"/>
    <g stroke-width="1.2">${half}<g transform="translate(0 532) scale(1 -1)">${half}</g>
      <rect x="27" y="260" width="135" height="12" class="ground"/>
      <path d="M12 266H172" stroke-dasharray="8 3 2 3"/>
      <path d="M109 249 140 227H174M141 284H174l-8-4m8 4-8 4"/>
    </g>
    <text x="184" y="231" class="node-name">Cover blocks race</text>
    <text x="184" y="274" class="node-name">Shaft and bearing</text>
    <text x="184" y="294">leave together</text>`
}

function armDrawing() {
  const joint=(x,y,r)=>`<g transform="translate(${x} ${y})" class="ground">
    <circle r="${r}"/><circle r="${r-4}"/><circle r="${r*.32}"/>
    <path d="M-4 0H4M0-4V4" stroke-width=".8"/>
    ${[0,90,180,270].map(a=>`<circle transform="rotate(${a})" cy="${r*.62}" r="1.35" class="solid"/>`).join('')}
  </g>`
  const link=(x,y,u,v,w)=>{
    const d=Math.hypot(u-x,v-y)
    return `<g transform="translate(${x} ${y}) rotate(${Math.atan2(v-y,u-x)*180/Math.PI})">
      <rect x="0" y="${-w/2}" width="${d}" height="${w}" class="ground"/>
      <rect x="23" y="-5" width="${d-46}" height="10" rx="5"/>
      <path d="M12 0H${d-12}" stroke-dasharray="8 3 2 3" opacity=".55"/>
    </g>`
  }
  const hand=`<path d="M-10 0h20v24h13v9h-46v-9h13Z" class="ground"/>
    <path d="M-23 33l6 9v21l5 3V40l-5-7M23 33l-6 9v21l-5 3V40l5-7" class="ground"/>
    <rect x="-12" y="42" width="24" height="24" rx="3" class="ground"/>
    <path d="M-6 48h.1M0 54h.1M6 60h.1" stroke-width="3.4"/>`
  return `
    <path d="M11 222H349M62 182V33M62 182H308M289 53V221" stroke-width=".95" stroke-dasharray="12 4 2 4" opacity=".65"/>
    <path d="M26 222v-10h72v10M34 212v-8h56v8M41 204v-22h42v22" fill="url(#sectionLines)"/>
    <g class="lift-position" opacity=".36" stroke-dasharray="5 4">
      <path d="M62 182 127 40 289 72"/>
      <circle cx="127" cy="40" r="13"/><circle cx="289" cy="72" r="11"/>
      <g transform="translate(289 72)">${hand}</g>
    </g>
    ${link(62,182,157,60,22)}${link(157,60,289,156,20)}
    <g transform="translate(289 156)">${hand}</g>
    ${joint(62,182,20)}${joint(157,60,17)}${joint(289,156,12)}
    <path d="M106 182a44 44 0 0 0-17-34M169 45l20-26M176 36a31 31 0 0 1 6 42"/>
    <path d="M279 163l-14 7h-42M61 160 44 126H15M158 40V20h-20"/>
    <text x="15" y="116">Shoulder</text><text x="88" y="23">Elbow</text>
    <text x="218" y="163">Wrist</text>
    <path d="M325 208V77l-4 9m4-9 4 9"/>
    <text x="307" y="63">Lift</text>
    <path d="M12 238H348" opacity=".7"/>
    <g transform="translate(18 249)">
      <rect width="129" height="66" stroke-dasharray="6 4"/>
      <circle cx="24" cy="42" r="11"/><path d="M24 27v30M9 42h30M24 42H92V29" opacity=".75"/>
      <g transform="translate(92 29) rotate(23)">
        <rect x="-15" y="-15" width="30" height="30" rx="4"/>
        <rect x="-18" y="-18" width="36" height="36" stroke-dasharray="4 3"/>
        <path d="M-8-8h.1M0 0h.1M8 8h.1" stroke-width="4"/>
      </g>
      <path d="M92 29 120 10H147"/>
    </g>
    <text class="node-name" x="174" y="265">OpenCV · die center</text>
    <text x="174" y="289">Image coordinates</text>
    <text x="174" y="308">to millimeters</text>`
}

function sensorDrawing() {
  // One plan view, with each callout terminating on its own piece of hardware.
  const beams = Array.from({length:9}, (_,i) => {
    const x = 76 + i*26
    return `<path d="M180 124L${x} 32" opacity=".42" stroke-width="1"/>
      <circle class="solid" cx="${x}" cy="32" r="2.4"/>`
  }).join('')
  const wheel = (x,y) => `<g transform="translate(${x} ${y})" class="ground">
    <rect x="-9" y="-21" width="18" height="42" rx="4"/>
    <path d="M-8-14H8M-8-7H8M-8 0H8M-8 7H8M-8 14H8" opacity=".65"/>
  </g>`
  return `
    <path d="M57 32V24H303V32Z" fill="url(#sectionLines)"/>
    ${beams}
    <rect x="119" y="93" width="122" height="166" rx="26" class="ground" stroke-width="2"/>
    <rect x="126" y="100" width="108" height="152" rx="19" opacity=".65"/>
    ${wheel(116,131)}${wheel(244,131)}${wheel(116,221)}${wheel(244,221)}
    <g transform="translate(180 124)">
      <circle r="22"/><circle r="17"/><circle r="11"/><circle class="solid" r="4"/>
      <path d="M-11 0H11M0-11V11" opacity=".7"/>
    </g>
    <g transform="translate(180 180)">
      <rect x="-18" y="-16" width="36" height="32" rx="3"/>
      <path d="M-10 6H10l-4-4M10 6l-4 4M-8 9V-10l-4 4M-8-10l4 4"/>
      <path d="M-25-5A26 26 0 0 1 17-20l-1-7m1 7-7 1"/>
    </g>
    <path d="M125 221H235" stroke-dasharray="8 4 2 4" opacity=".6"/>
    ${[144,216].map(x => `<g transform="translate(${x} 221)" class="ground">
      <circle r="11"/><circle r="7" stroke-width="3" stroke-dasharray="1 3.4"/><circle r="2"/>
    </g>`).join('')}
    <path d="M200 113 242 80H336M162 180H93L73 160H23M144 233V282H216V233"/>
    <text x="336" y="72" text-anchor="end" class="node-name">LiDAR</text>
    <text x="23" y="152" class="node-name">IMU</text>
    <text x="180" y="306" text-anchor="middle" class="node-name">Wheel encoders</text>`
}

function routeDrawing() {
  const floor=`<rect width="312" height="112"/>
    <path d="M127 35h47v40h-47Z" fill="url(#sectionLines)"/>`
  const dot=(x,y)=>`<circle cx="${x}" cy="${y}" r="4" class="solid"/>`
  const lane='M14 14H298M298 35H192M109 35H14M14 56H109M192 56H298M298 77H192M109 77H14M14 98H298'
  const joins='M298 14V35H192V17H109V35M14 35V56M109 56V88H192V56M298 56V77M192 77V92H109V77M14 77V98'
  return `<text class="node-name" x="24" y="28">A* · Explore the frontier</text>
    <g transform="translate(24 42)">
      ${floor}
      <path d="M254 0H312V112H269V81H241V32H254Z" fill="currentColor" opacity=".19"/>
      <path d="M254 0V32H241V81H269V112" stroke-dasharray="2 3"/>
      <rect x="111" y="19" width="79" height="72" rx="16" stroke-dasharray="4 4"/>
      <path d="M22 70H79L109 100H192L226 66V49H235" stroke-width="2.5"/>
      ${dot(22,70)}<circle cx="235" cy="49" r="5" class="ground"/>
      <path d="M69 66l9 4-9 4M210 76l10-4-4 10"/>
      <text x="11" y="32">Start</text>
      <text x="276" y="56" class="node-name">?</text>
      <path d="M29 39 22 61M169 9V19"/><text x="175" y="14">Clearance</text>
    </g>
    <text class="node-name" x="24" y="190">Coverage · Connect the lanes</text>
    <g transform="translate(24 205)">
      ${floor}
      <path d="${lane}" opacity=".12" stroke-width="14"/>
      <path d="${lane}" stroke-width="2"/>
      <path d="${joins}" stroke-width="2.15" stroke-dasharray="4 3" class="trace"/>
      <path d="M62 10l8 4-8 4M70 31l-8 4 8 4M62 52l8 4-8 4M70 73l-8 4 8 4M62 94l8 4-8 4M246 31l-8 4 8 4M238 52l8 4-8 4M246 73l-8 4 8 4"/>
      ${dot(14,14)}<circle cx="298" cy="98" r="4" class="ground"/>
    </g>`
}
