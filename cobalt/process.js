// Technical plates complement the illustrative front faces. The three robot
// diagrams follow the linked pick-and-place script and original RoboMop code.
export const technicalPlates = [
  {
    label: 'Attribute pipeline',
    alt: 'A language model extracts attributes from five sources. After SI normalization, embeddings feed DBSCAN or HDBSCAN. Cluster means become graph nodes. Community detection proposes groups for engineers to review in React.',
    caption: 'I averaged the vectors in each cluster, then linked those averages by cosine similarity. Engineers could split or merge the proposed groups before defining a shared attribute.',
    drawing: attributePipeline
  },
  {
    label: 'Sequence search',
    alt: 'Rank removable parts and subassemblies. Try a feasible move and rank the remaining parts again. At a dead end, undo the last move and try the next candidate. When no parts remain, reverse the removal order.',
    caption: 'I compared ML-RRT* and D* for quick path checks. If a choice blocked a later step, the planner undid the last removal and tried the next candidate.',
    drawing: sequenceSearch
  },
  {
    label: 'Control loop',
    alt: 'OpenCV finds a die and a reference marker. Python converts pixels to millimeters and solves the joint angles. The ESP32 receives five values over TCP, drives the servos and replies before the next command.',
    caption: 'I sent four angles and a gripper value over TCP. In the pick routine, Python waited for the ESP32 to reply to the close command at 40 mm before lifting to 150 mm.',
    drawing: armControl
  },
  {
    label: 'Pose estimation',
    alt: 'Wheel encoders and the inertial sensor predict motion. The particle filter compares candidate poses with a LiDAR scan, updates the occupancy grid and sends a pose estimate and covariance to the extended Kalman filter.',
    caption: 'I used the scan to weight likely robot poses. The extended Kalman filter used the uncertainty of the SLAM estimate to decide how strongly to correct the predicted position and heading.',
    drawing: poseFusion
  },
  {
    label: 'Coverage algorithm',
    alt: 'Three stages on the same grid. Exclude unknown and blocked cells. Sweep the remaining rows in alternating directions. Connect separated stretches through neighboring free cells using breadth-first search.',
    caption: 'At 10% overlap, I spaced passes at 90% of the mop width. I used breadth-first search to connect split lanes through free cells. The interactive demo uses A* for detours.',
    drawing: gridCoverage
  }
]

// The drawings share a 360 × 300 drafting grid. Labels remain SVG text.
function flowBox(x,y,w,h,title,detail) {
  const cx=x+w/2, cy=y+h/2
  return `<g text-anchor="middle">
    <rect class="ground" x="${x}" y="${y}" width="${w}" height="${h}"/>
    <text class="node-name" x="${cx}" y="${cy+(detail?-5:5)}">${title}</text>
    ${detail?`<text x="${cx}" y="${cy+14}">${detail}</text>`:''}
  </g>`
}
function flowArrow(path,dashed=false) {
  return `<path d="${path}" marker-end="url(#flowArrow)"${dashed?' stroke-dasharray="4 4"':''}/>`
}
function attributePipeline() {
  // Each small cloud has one circled mean. The edges connect the means.
  const cloud=(x,y,angle)=>`<g transform="translate(${x} ${y}) rotate(${angle})">
    <ellipse rx="28" ry="19" stroke-dasharray="3 4" opacity=".6"/>
    <circle r="7" class="ground"/><circle r="2.5" class="solid"/>
    <path d="M-18 4h.1M-11-9h.1M12 8h.1M-7 12h.1M18-5h.1" stroke-width="4"/>
  </g>`
  return `
    ${flowBox(12,12,104,41,'5 sources')}
    ${flowArrow('M116 33H144')}
    ${flowBox(147,12,201,41,'LLM extraction + SI units')}
    ${flowArrow('M248 53V70')}
    ${flowBox(147,73,201,39,'Embed attribute labels')}
    ${flowArrow('M147 93H127')}
    ${flowBox(12,67,112,52,'DBSCAN','or HDBSCAN')}
    ${flowArrow('M68 119V143')}
    <path d="M68 171L137 194 190 155 68 171M258 173 313 198M137 194 258 173" stroke-width="1.75"/>
    ${cloud(68,171,8)}${cloud(137,194,11)}${cloud(190,155,-12)}${cloud(258,173,14)}${cloud(313,198,-25)}
    <path d="M220 145Q227 194 207 220" stroke-dasharray="3 4" opacity=".8"/>
    <path d="M261 183 271 220h69" opacity=".75"/>
    <text x="340" y="236" text-anchor="end">Cluster mean</text>
    ${flowArrow('M136 219V242')}
    ${flowBox(12,245,187,42,'Community detection')}
    ${flowArrow('M199 266H220')}
    ${flowBox(223,245,125,42,'React review')}`
}

function sequenceSearch() {
  const decision=(y,label)=>`<path class="ground" d="M153 ${y-29}l80 29-80 29-80-29Z"/>
    <text x="153" y="${y+5}" text-anchor="middle" class="node-name">${label}</text>`
  return `
    ${flowBox(48,10,210,36,'Rank removal candidates')}
    ${flowArrow('M153 46V60')}
    ${decision(92,'Valid move?')}
    ${flowArrow('M233 92H258')}
    <text x="238" y="83">No</text>
    ${flowBox(261,73,91,38,'Backtrack')}
    ${flowArrow('M306 73V28H261',true)}
    ${flowArrow('M153 121V138')}
    <text x="164" y="133">Yes</text>
    ${flowBox(55,141,196,36,'Remove selection')}
    ${flowArrow('M153 177V190')}
    ${decision(222,'Parts left?')}
    ${flowArrow('M73 222H21V28H45',true)}
    <text x="34" y="211">Yes</text>
    ${flowArrow('M153 251V263')}
    <text x="169" y="259">No</text>
    ${flowBox(48,266,210,28,'Reverse removal order')}`
}

function armControl() {
  return `
    <g transform="translate(21 12)">
      <rect width="111" height="68" stroke-dasharray="5 3"/>
      <circle cx="24" cy="43" r="12"/><path d="M24 27v32M8 43h32"/>
      <g transform="translate(78 25) rotate(25)">
        <rect x="-15" y="-15" width="30" height="30"/>
        <path d="M-7-7h.1M0 0h.1M7 7h.1" stroke-width="4"/>
      </g>
    </g>
    ${flowArrow('M132 46H162')}
    ${flowBox(165,17,177,58,'OpenCV','marker + die center')}
    ${flowArrow('M253 75V97')}
    ${flowBox(190,100,152,55,'Set target','x, y, z in mm')}
    ${flowArrow('M190 128H173')}
    ${flowBox(18,100,152,55,'Python solver','joint angles')}
    ${flowArrow('M94 155V217')}
    <text x="84" y="192" text-anchor="end">TCP</text>
    ${flowArrow('M142 220V158',true)}
    <text x="152" y="192">Reply</text>
    ${flowBox(18,220,152,54,'ESP32','C++ firmware')}
    ${flowArrow('M170 247H202')}
    <path d="M205 211V283M205 211h28M205 229h28M205 247h28M205 265h28M205 283h28"/>
    ${['Base','Shoulder','Elbow','Wrist','Gripper'].map((joint,i)=>`<circle class="solid" cx="233" cy="${211+i*18}" r="2.8"/><text x="244" y="${216+i*18}">${joint}</text>`).join('')}`
}

function poseFusion() {
  // Motion informs two estimates. The grid uses the scan and the SLAM pose,
  // while the controller gets a pose corrected by the EKF.
  return `
    ${flowBox(11,13,151,37,'Encoders + IMU')}
    ${flowBox(204,13,145,37,'LiDAR scan')}
    ${flowArrow('M86 50V81')}
    ${flowArrow('M276 50V81')}
    ${flowBox(11,84,151,52,'Motion estimate','EKF prediction')}
    ${flowBox(204,84,145,52,'Particle filter','SLAM pose')}
    ${flowArrow('M162 110H201')}
    ${flowArrow('M86 136V196')}
    ${flowArrow('M239 136V157H129V196',true)}
    <text x="136" y="179">Pose + covariance</text>
    ${flowBox(11,199,151,40,'EKF correction')}
    ${flowArrow('M86 239V259')}
    <text x="86" y="279" text-anchor="middle">x, y, heading</text>
    ${flowArrow('M290 136V193')}
    <g transform="translate(236 196)">
      <rect width="108" height="58" class="ground"/>
      <path d="M0 0h108v58H69V25H0Z" fill="url(#mapHatch)" stroke="none"/>
      <path d="M0 25h69v33" stroke-width="4"/>
      <path d="M12 44 29 32 52 44Z" opacity=".82"/>
      <circle class="solid" cx="29" cy="44" r="3"/>
    </g>
    <text x="290" y="279" text-anchor="middle">Occupancy grid</text>`
}

function gridCoverage() {
  // Identical cells on all three lines. The center lane is split by a
  // two-column obstacle. The connector travels along the row below it.
  const stages=[
    ['Find free cells','Skip obstacles','and unknowns.'],
    ['Lay out lanes','Alternate the','sweep direction.'],
    ['Join the gaps','Search four','neighbors per cell.']
  ]
  return stages.map(([name,a,b],i)=>`
    <g transform="translate(16 ${14+99*i})">
      <rect class="ground" width="144" height="75"/>
      <path stroke-width=".75" opacity=".4" d="M18 0v75M36 0v75M54 0v75M72 0v75M90 0v75M108 0v75M126 0v75M0 15h144M0 30h144M0 45h144M0 60h144"/>
      <path d="M54 30h36v15H54Z" fill="url(#mapHatch)"/>
      <path d="M108 45h36v30h-18V60h-18Z" class="solid" opacity=".32"/>
      ${i===0?'<text x="123" y="58" text-anchor="middle">?</text>':''}
      ${i>0?`
        ${flowArrow('M9 7.5H134')}${flowArrow('M135 37.5H100')}
        ${flowArrow('M45 37.5H10')}${flowArrow('M9 67.5H116')}
      `:''}
      ${i===2?`<path stroke-width="2.4" stroke-dasharray="3 3" d="M135 7.5V37.5M99 37.5V52.5H45V37.5M9 37.5V67.5"/>
          <circle cx="9" cy="7.5" r="3.5" class="solid"/><circle cx="117" cy="67.5" r="3.5" class="solid"/>`:''}
      <text x="165" y="17" class="node-name">${name}</text>
      <text x="165" y="42">${a}</text><text x="165" y="62">${b}</text>
      ${i<2?flowArrow('M72 75V96'):''}
    </g>`).join('')
}
