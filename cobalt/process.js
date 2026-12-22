// Each engineering drawing is paired with a worked example or implementation
// notes. Only the example records and the illustrated room geometry are synthetic.
export const technicalPlates = [
  {
    label: 'From text to a shared field',
    notes: [
      ['Read the source', 'I passed each description and its existing fields to the LLM. It extracted the attribute, numeric value and unit.'],
      ['Check the units', 'I converted known measurements to SI. When a unit was missing, the model used context to propose one for review.'],
      ['Group attributes', 'I built a separate tool to average embeddings within clusters, link those averages by cosine similarity and propose larger groups using graph community detection.']
    ],
    alt: 'Synthetic example. A shaft diameter of 12 millimeters converts to 0.012 meters. A second record with a blank unit receives a tentative millimeter suggestion from context. Attribute embeddings are clustered before graph grouping and review in React.',
    caption: 'These records are synthetic. The second source lists dimensions in millimeters, so the model can propose mm. An engineer still has to confirm it.',
    drawing: attributePipeline, height: 368
  },
  {
    label: 'Sequence search in NX',
    notes: [
      ['Rank the removals', 'I scored each part or group by its collision-free degrees of freedom, relative size, distance from the assembly center and a quick path check.'],
      ['Search the remaining model', 'I compared ML-RRT* and D* for fast feasibility checks. I ranked the remaining candidates again after each removal and backtracked at dead ends.'],
      ['Plan the final paths', 'Once I had the sequence, a reinforcement learning agent planned the detailed removal paths. I worked on reward design, training and NX integration.']
    ],
    alt: 'Rank parts and subassemblies using collision-free motion, size, distance and fast path checks. Repeat after each feasible removal or backtrack. Plan final removal paths with reinforcement learning, reverse the order for assembly and generate instructions with an LLM.',
    caption: 'Each removal changes the geometry. Removing a cover can free a bearing, so the next search starts with a fresh set of possible moves.',
    drawing: sequenceSearch, height: 370
  },
  {
    label: 'Vision and motor commands',
    notes: [
      ['Detect the die', 'I thresholded the camera image, closed gaps and fitted a rotated rectangle to each contour. I kept candidates with the right area and a near-square outline.'],
      ['Solve the geometry', 'I measured the center relative to the reference marker. The base angle comes from the target’s direction. I used the law of cosines to solve the elbow angle.','θ₁ = atan2(y, x)'],
      ['Wait for the reply', 'I sent four angles and a gripper value over TCP. Python waited for the ESP32 to acknowledge the command before sending the next one.']
    ],
    alt: 'OpenCV recognizes the die and locates the circular marker. Python converts the center to millimeters and solves the joint angles. The ESP32 receives five values over TCP, drives the servos and acknowledges the command.',
    caption: 'In the pick routine, I closed the gripper at a target height of 40 mm. Once the ESP32 replied, I sent the next target at 150 mm.',
    drawing: armControl, height: 300
  },
  {
    label: 'Pose prediction and correction',
    notes: [
      ['Wheel travel and yaw', 'I used the wheel speeds to predict travel and heading. I corrected the wheel heading θw by 60% of the shortest angle Δθ to the IMU reading.','θ = wrap(θw + 0.6 Δθ)'],
      ['Scan matching', 'I advanced candidate poses using odometry and weighted them by how well the laser returns fit the map. The particles gave me a pose z and its covariance R.'],
      ['Extended Kalman filter', 'The gain K weights the difference between the predicted pose and the scan estimate. I wrapped the heading error at ±π so a small turn across that boundary stayed small.']
    ],
    alt: 'The state holds x, y and heading. Add the odometry increment to predict the state and process noise Q to predict uncertainty P. The Kalman gain is predicted covariance times the inverse of predicted covariance plus measurement covariance R. Add the gain times the wrapped pose residual to correct the prediction.',
    caption: 'P tracks pose uncertainty. Q is uncertainty added by motion. When the SLAM particles spread out, R increases and the scan has less influence.',
    drawing: poseFusion, height: 370
  },
  {
    label: 'Path and speed feedback',
    notes: [
      ['Map updates', 'I replanned at each new frontier. SLAM updated the map as the robot moved and scans arrived. The drive controller kept running between those updates.'],
      ['Path tracking · 20 ms target', 'I aimed 30 cm ahead on the segment. Above 60° of heading error, RoboMop pivoted in place. A close laser return could slow it before the next map update.'],
      ['Wheel speed control', 'I split forward speed v and turn rate ω into wheel targets using track width b and radius r. Encoder feedback corrected the command on the same tick.','ωₗ,ᵣ = (v ∓ ω b / 2) / r']
    ],
    alt: 'SLAM supplies a map for planning and corrects the pose. A 50 hertz control cycle follows the path, checks the laser, converts velocity to wheel speeds and combines feedforward and PI feedback to command four motors. Two encoders feed back speed and odometry.',
    caption: 'I used one encoder per side. Feedforward estimated the voltage for each motor. A PI controller corrected it using the speed error and its integral.',
    drawing: controlLoops, height: 368
  }
]

function flowBox(x,y,w,h,title,detail) {
  const cx=x+w/2, cy=y+h/2
  return `<g text-anchor="middle">
    <rect class="ground" x="${x}" y="${y}" width="${w}" height="${h}"/>
    <text class="node-name" x="${cx}" y="${cy+(detail?-5:5)}">${title}</text>
    ${detail?`<text x="${cx}" y="${cy+14}">${detail}</text>`:''}
  </g>`
}
function flowArrow(path,dashed=false) {
  return `<path d="${path}" marker-end="url(#flowArrow)"${dashed?' stroke-dasharray="4 4" class="trace"':''}/>`
}
function attributePipeline() {
  const mean = (x,y) => `<g transform="translate(${x} ${y})">
    <ellipse rx="24" ry="15" stroke-dasharray="3 4" opacity=".65"/>
    <circle r="6" class="ground"/><circle r="2" class="solid"/>
    <path d="M-14 4h.1M-7-8h.1M12 6h.1M13-4h.1" stroke-width="3.4"/>
  </g>`
  return `
    <g text-anchor="middle">
      <text x="92" y="24">Explicit unit</text><text x="268" y="24">Blank unit</text>
      <rect class="ground" x="10" y="36" width="164" height="58"/>
      <rect class="ground" x="186" y="36" width="164" height="58"/>
      <text x="92" y="60" class="node-name">“Shaft Ø 12 mm”</text>
      <text x="92" y="80">Unit = mm</text>
      <text x="268" y="60" class="node-name">“Shaft diam. 12”</text>
      <text x="268" y="80">Unit = —</text>
      ${flowArrow('M92 94V111') }${flowArrow('M268 94V111')}
      ${flowBox(10,114,340,44,'LLM   ·   Extract attribute, value and unit')}
      ${flowArrow('M92 158V176')}${flowArrow('M268 158V176')}
      <text x="92" y="196" class="node-name">Diameter → SI</text>
      <text x="92" y="217">12 mm = 0.012 m</text>
      <text x="268" y="196" class="node-name">Diameter → review</text>
      <text x="268" y="217">12  ·  mm?</text>
      <path d="M180 173V225M10 236H350" opacity=".6"/>
      <text x="180" y="257">Embeddings → DBSCAN or HDBSCAN</text>
      <path d="M32 293 82 277 130 302 32 293M82 277 228 289 325 284 272 304 228 289"/>
      ${mean(32,293)}${mean(82,277)}${mean(130,302)}${mean(228,289)}${mean(272,304)}${mean(325,284)}
      <path d="M184 270l-12 47" stroke-dasharray="4 4"/>
      ${flowBox(10,326,186,32,'Graph communities')}
      ${flowArrow('M196 342H221')}
      ${flowBox(224,326,126,32,'React review')}
    </g>`
}

function sequenceSearch() {
  const diamond=(y,label)=>`<path class="ground" d="M132 ${y-23}l86 23-86 23-86-23Z"/>
    <text x="132" y="${y+5}" text-anchor="middle" class="node-name">${label}</text>`
  return `
    <rect x="27" y="9" width="321" height="66" class="ground"/>
    <path d="M185 9V75M27 42H348" opacity=".6"/>
    <g text-anchor="middle">
      <text x="106" y="31">Free directions</text>
      <text x="106" y="63">Relative size</text>
      <text x="266" y="31">Center distance</text>
      <text x="266" y="63">ML-RRT* or D*</text>
    </g>
    ${flowArrow('M132 75V88')}
    ${flowBox(27,91,210,32,'Rank parts and groups')}
    ${flowArrow('M132 123V133')}
    ${diamond(159,'Valid move?')}
    ${flowArrow('M218 159H248')}
    <text x="223" y="151">No</text>
    ${flowBox(251,141,99,36,'Backtrack')}
    ${flowArrow('M300 141V78',true)}
    ${flowArrow('M132 182V193')}
    <text x="144" y="195">Yes</text>
    ${flowBox(27,196,210,32,'Remove best candidate')}
    ${flowArrow('M132 228V237')}
    ${diamond(263,'Parts left?')}
    ${flowArrow('M46 263H12V26H24',true)}
    <text x="21" y="248">Yes</text>
    ${flowArrow('M132 286V302')}
    <text x="144" y="301">No</text>
    ${flowBox(9,305,101,54,'RL','Exit paths')}
    ${flowArrow('M110 332H126')}
    ${flowBox(129,305,91,54,'Reverse','Order')}
    ${flowArrow('M220 332H234')}
    ${flowBox(237,305,116,54,'LLM','Instructions')}`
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
    ${flowBox(165,17,177,58,'OpenCV','Recognize die')}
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
  return `
    ${flowBox(10,12,157,50,'Encoders + IMU','Odometry Δs')}
    ${flowBox(193,12,157,50,'LiDAR scan','Range + angle')}
    ${flowArrow('M88 62V86')}
    ${flowArrow('M272 62V86')}
    ${flowArrow('M135 62V73H216V86',true)}
    ${flowBox(10,89,157,58,'Predict pose','s⁻ = s + Δs')}
    ${flowBox(193,89,157,58,'Particle SLAM','Update grid')}
    <g text-anchor="middle">
      <text x="88" y="170">P⁻ = P + Q</text>
      <text x="272" y="170">Pose z, cov. R</text>
      <path d="M88 182V197H272V182"/>
      ${flowArrow('M180 197V213')}
      <rect x="31" y="216" width="298" height="86" class="ground"/>
      <text class="node-name" x="180" y="238">Kalman gain and pose correction</text>
      <text class="formula" x="180" y="264">K = P⁻ (P⁻ + R)⁻¹</text>
      <text class="formula" x="180" y="287">s⁺ = s⁻ + K (z − s⁻)</text>
      ${flowArrow('M180 302V319')}
      ${flowBox(72,322,216,36,'Fused pose   (x, y, θ)')}
    </g>
    ${flowArrow('M72 340H5V118H8',true)}`
}

function controlLoops() {
  return `
    ${flowBox(29,10,145,49,'SLAM','Map + pose')}
    ${flowArrow('M174 35H199')}
    ${flowBox(202,10,147,49,'Route planner','Waypoints')}
    ${flowArrow('M275 59V107')}
    <text x="30" y="90">50 Hz target</text>
    <rect x="18" y="98" width="333" height="213" stroke-dasharray="6 4" opacity=".65"/>
    ${flowBox(30,110,124,44,'Fused pose')}
    ${flowArrow('M154 132H180')}
    ${flowBox(183,110,155,44,'Pure pursuit')}
    ${flowArrow('M260 154V173')}
    <text x="270" y="169">v, ω</text>
    ${flowBox(183,176,155,47,'Speed limit','LiDAR check')}
    ${flowArrow('M183 200H157')}
    ${flowBox(30,176,124,47,'Wheel targets','Left / right')}
    ${flowArrow('M92 223V246')}
    ${flowBox(30,249,174,48,'Feedforward + PI','Voltage → PWM')}
    ${flowArrow('M204 273H222')}
    ${flowBox(225,249,113,48,'4 motors')}
    ${flowArrow('M282 297V323')}
    ${flowBox(198,326,151,32,'2 encoders')}
    ${flowArrow('M198 342H92V300',true)}
    <text x="103" y="334">Speed</text>
    ${flowArrow('M92 342H7V132H27',true)}
    <text x="11" y="360">Odometry</text>
    ${flowArrow('M55 59V69H23V121H27',true)}`
}
