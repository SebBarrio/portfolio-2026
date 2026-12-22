// Each plate has its own reading order. The small drawings have independent
// viewBoxes so text and equations stay readable when the page stacks.
export const technicalPlates = [
  {title:'From text to <em>attributes</em>', label:'Synthetic switchgear records', draw:attributePipeline},
  {title:'Finding the <em>assembly order</em>', label:'Siemens NX · sequence search', draw:sequenceSearch},
  {title:'From pixels to <em>joint angles</em>', label:'OpenCV · Python · ESP32', draw:armControl},
  {title:'Pose <em>estimation</em>', label:'RoboMop · sensor fusion', draw:poseFusion},
  {title:'From path to <em>wheel speeds</em>', label:'RoboMop · navigation', draw:controlLoops}
]

export function technicalPlate({title,label,draw}) {
  return `<div class="plate">
    <div class="plate-heading"><h2>${title}</h2><div class="mono">${label}</div></div>
    ${draw()}
  </div>`
}

function sketch(alt,content,width=280,height=190) {
  return `<svg viewBox="0 0 ${width} ${height}" role="img" aria-label="${alt}"
    fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round">
    ${content}
  </svg>`
}

// The static line carries the information. A second stroke follows its
// direction on hover or focus, including when the browser is offline.
function signal(d,delay=0) {
  return `<path d="${d}" pathLength="100" class="signal" style="--delay:${delay}ms"/>`
}

function study(name,kind,body) {
  return `<div class="study ${kind}" role="group" tabindex="0" aria-label="${name}">${body}</div>`
}

function plateNotes(...lines) {
  return `<div class="plate-notes">${lines.map(line=>`<p>${line}</p>`).join('')}</div>`
}

// Native MathML uses the same bundled math face online and offline.
const formula = body => `<math display="block">${body}</math>`
const sub = (symbol,index) => `<msub><mi>${symbol}</mi><mtext>${index}</mtext></msub>`
const prior = symbol => `<msup><mi>${symbol}</mi><mo>−</mo></msup>`
const squared = symbol => `<msup><mi>${symbol}</mi><mn>2</mn></msup>`

function attributePipeline() {
  const examples = [
    ['Explicit unit','Shaft Ø 12 mm','mm','12 mm = 0.012 m','Convert to SI'],
    ['Blank unit','Shaft diam. 12','—','12 mm?','Needs review']
  ].map(([label,source,unit,result,action],i) => study(label,'record',`
    <h3>${label} <span>${i?'Source uses mm':'Extracted directly'}</span></h3>
    ${sketch(`${source}. The LLM extracts diameter and the value 12. ${i?'The source suggests millimeters, pending review.':'The unit is millimeters.'}`,`
      <g text-anchor="middle">
        <rect class="ground" x="6" y="38" width="140" height="44"/>
        <text x="76" y="65" class="node-name">${source}</text>
        <path d="M146 60H215M207 56l8 4-8 4"/>
        <text x="181" y="49">LLM</text>
        ${signal('M146 60H215')}
        <path d="M215 20H225M215 20V100H225M215 60H225"/>
        <g text-anchor="start">
          <text x="236" y="25">Attribute</text>
          <text x="236" y="65">Value</text>
          <text x="236" y="105">Unit</text>
          <text x="332" y="25" class="node-name">Diameter</text>
          <text x="332" y="65" class="node-name">12</text>
          <text x="332" y="105" class="node-name">${unit}</text>
        </g>
        ${i?'<rect x="323" y="86" width="41" height="26" stroke-dasharray="4 4" class="accent"/>':''}
      </g>`,410,120)}
    <div class="outcome"><strong>${result}</strong><span>${action}</span></div>`)).join('')

  const groups = [
    ['Embeddings','Attribute labels', [19,34,23,40,14,27,33,20].map((h,i) =>
      `<path d="M${24+i*8} 48v-${h}" stroke-width="4" opacity="${1-i*.065}"/>`).join('')],
    ['Clustering','DBSCAN or HDBSCAN',cloud(30,21)+cloud(80,34)],
    ['Cluster means','Average each group',cloud(30,21,true)+cloud(80,34,true)],
    ['Graph communities','Cosine similarity',groupLabels()],
    ['React review','Split or merge',`<path d="M17 7H95V51H17ZM17 17H95M24 12h1m5 0h1m5 0h1M26 27H60M26 40H55"/>
      <path d="M71 27l4 4 9-9M72 40h10" stroke-width="2"/>`]
  ]
  return `<div class="drafting pipeline">
    ${examples}
    ${study('From attribute labels to engineering review','flow grouping',groups.map(([name,detail,art],i) => `
      <div style="--step:${i}">${sketch(detail,art,112,58)}<h3>${name}</h3><span>${detail}</span></div>`).join(''))}
  </div>${plateNotes(
    'I gave the LLM each description and its existing fields. It proposed units for 16,893 blank fields, subject to engineering review.',
    'I linked cluster means by cosine similarity. Engineers could merge “shaft Ø” with “shaft diameter” and keep “shaft length” separate.'
  )}`
}

function cloud(x,y,mean=false) {
  return `<g transform="translate(${x} ${y})">
    <ellipse rx="23" ry="16" stroke-dasharray="3 4" opacity=".8"/>
    <path d="M-14 2h.1M-7-8h.1M12 6h.1M13-4h.1M-8 8h.1" stroke-width="3.6" opacity="${mean ? .38 : 1}"/>
    ${mean?'<circle class="solid" r="4"/>':''}
  </g>`
}

function groupLabels() {
  return `<path d="M12 27 38 8 48 43 12 27M74 18 95 39 72 49 74 18"/>
    <path d="M38 8 74 18M48 43 72 49" opacity=".65" stroke-dasharray="3 4"/>
    ${[[12,27],[38,8],[48,43],[74,18],[95,39],[72,49]].map(([x,y]) =>
      `<circle cx="${x}" cy="${y}" r="4.5" class="ground"/>`).join('')}`
}

function sequenceSearch() {
  return `<div class="drafting sequence">
    ${study('Candidate ranking','ranking',`
      <h3>Rank parts and subassemblies</h3>
      ${sketch('The screws can slide out. The bearing stays trapped until the screws and cover are removed.',rankParts())}
      <div class="rank-factors"><span>Free directions</span><span>Relative size</span>
        <span>Center distance</span><span>Path · ML-RRT* or D*</span></div>`)}
    ${study('Removal search and backtracking','search',`
      <h3>Search the remaining geometry</h3>
      ${sketch('Try candidates in order. Remove a feasible part and rank again. If all candidates fail, undo the last removal and try another branch.',searchOrder(),388,244)}
      <div class="removal">Screws <span>→</span> cover <span>→</span> shaft + bearing</div>`)}
    ${study('From the completed removal sequence to VR instructions','flow finish',`
      <div style="--step:0"><h3>RL removal paths</h3><span>Plan each exit</span></div>
      <div style="--step:1"><h3>Reverse order</h3><span>Start with shaft + bearing</span></div>
      <div style="--step:2"><h3>LLM instructions</h3><span>“Fit the cover.”</span></div>
      <div style="--step:3"><h3>VR review</h3><span>Inspect each step</span></div>`)}
  </div>${plateNotes(
    'I compared ML-RRT* and D* for quick path checks. After each removal I checked the remaining parts for newly freed directions.',
    'Once I had an order, I used reinforcement learning for detailed paths. I worked on rewards, training and Siemens NX integration.'
  )}`
}

function searchOrder() {
  const decision = (x,y,text,delay) => `<path class="ground decision" style="--delay:${delay}ms" d="M${x} ${y-26}l70 26-70 26-70-26Z"/>
    <text x="${x}" y="${y+5}" class="node-name">${text}</text>`
  return `<g text-anchor="middle">
    <text x="113" y="21" class="node-name">Try next candidate</text>
    <path d="M113 29V44m-4-7 4 7 4-7"/>
    ${decision(113,71,'Valid exit?',0)}
    <path d="M113 97v19l-4-7m4 7 4-7"/>
    <text x="136" y="112">Yes</text>
    <text x="113" y="134" class="node-name">Remove and update</text>
    <path d="M113 141v16l-4-7m4 7 4-7"/>
    ${decision(113,184,'Parts left?',1970)}
    <path d="M113 210v19H224l-7-4m7 4-7 4"/>
    <text x="142" y="223">No</text>
    <text x="300" y="234" class="node-name">Order complete</text>
    <path d="M43 184H8V15H39l-7-4m7 4-7 4"/>
    <text x="29" y="176">Yes</text>
    <text transform="translate(26 92) rotate(-90)">Re-rank</text>
    <path d="M183 71H219l-7-4m7 4-7 4"/>
    <text x="201" y="61">No</text>
    ${decision(293,71,'More to try?',380)}
    <path d="M293 45V15H187l7-4m-7 4 7 4"/>
    <text x="271" y="35">Yes</text>
    <path d="M293 97V128l-4-7m4 7 4-7"/>
    <text x="312" y="116">No</text>
    <text x="293" y="148" class="node-name cue" style="--delay:780ms">Backtrack</text>
    <text x="293" y="169">Undo last removal</text>
    <path d="M293 178v12H379V15H293" stroke-dasharray="4 4"/>
    <path d="M301 11l-8 4 8 4"/>
    ${signal('M183 71H219')}${signal('M293 97V128',380)}
    ${signal('M293 178v12H379V15H187',780)}
    ${signal('M113 97V116M113 141V157',1590)}
    ${signal('M43 184H8V15H39',1950)}
  </g>`
}

function armControl() {
  const base = formula(`${sub('θ',1)}<mo>=</mo><mi>atan2</mi><mo>(</mo><mi>y</mi><mo>,</mo><mi>x</mi><mo>)</mo>`)
  const elbow = formula(`<mi>cos</mi><mspace width="0.16em"/>${sub('θ',3)}<mo>=</mo><mfrac><mrow>${squared('d')}<mo>−</mo>${squared('a')}<mo>−</mo>${squared('b')}</mrow><mrow><mn>2</mn><mi>a</mi><mi>b</mi></mrow></mfrac>`)
  const packet = formula(`<mo>(</mo>${[1,2,3,4].map(i=>sub('θ',i)).join('<mo>,</mo>')}<mo>,</mo><mi>g</mi><mo>)</mo>`)
  return `<div class="drafting arm">
    ${study('OpenCV die recognition','camera',`
      <h3>Recognize the die</h3>
      ${sketch('OpenCV fits a rotated rectangle around the die. The circular marker locates the reference origin.',dieContour())}
      <div class="result">
        ${formula('<mo>(</mo><mi>u</mi><mo>,</mo><mi>v</mi><mo>)</mo><mo>→</mo><mo>(</mo><mi>x</mi><mo>,</mo><mi>y</mi><mo>,</mo><mi>z</mi><mo>)</mo>')}
        <span>Pixels → mm + target height</span>
      </div>`)}
    ${study('Joint geometry','geometry',`
      <h3>Inverse kinematics</h3>
      ${sketch('The two links a and b reach a target at distance d from the shoulder. Their lengths give the elbow angle by the law of cosines.',armTriangle())}
      <div class="result">${base}${elbow}</div>`)}
    ${study('Five-value motor command','packet',`
      <h3>Python command</h3>${packet}<span>Four angles + gripper</span>`)}
    ${study('Commands, replies and servo outputs','timing',`
      <h3>Close, then lift</h3>
      ${sketch('Python sends a TCP close command at 40 mm. The ESP32 replies before Python requests a lift to 150 mm. Five outputs drive base, shoulder, elbow, wrist and gripper.',servoTiming(),300,296)}`)}
  </div>${plateNotes(
    'I filtered contours by area and shape in OpenCV. I used a calibrated scale and an offset from the marker to express the die center in the arm’s coordinates.',
    'I solved the joint angles in Python and sent five values over Wi-Fi. My C++ firmware acknowledged each command before Python sent the next one.'
  )}`
}

function servoTiming() {
  return `<g text-anchor="middle">
    <text x="48" y="23" class="node-name">Python</text>
    <text x="150" y="23">TCP</text>
    <text x="250" y="23" class="node-name">ESP32</text>
    <path d="M48 34V187M250 34V199" opacity=".7"/>
    ${['Close · 40 mm','ACK','Lift · 150 mm','ACK'].map((name,i) => {
      const y=64+i*38
      const line=i%2?`M250 ${y}H48`:`M48 ${y}H250`
      return `<text x="149" y="${y-7}" class="cue" style="--delay:${i*570}ms">${name}</text>
        <path d="${line}" ${i%2?'stroke-dasharray="5 4"':''}/>
        <path d="M${i%2?56:242} ${y-4}l${i%2?-8:8} 4 ${i%2?8:-8} 4"/>
        ${signal(line,i*570)}`
    }).join('')}
    <path d="M250 199H151V220M27 220H275"/>
    <text x="85" y="210">Servo outputs</text>
    ${['Base','Shoulder','Elbow','Wrist','Gripper'].map((name,i)=>{
      const x=[27,87,151,210,275][i]
      return `<path d="M${x} 220v13"/><circle cx="${x}" cy="234" r="3" class="solid"/>
        <text x="${x}" y="255" class="dimension">${['θ₁','θ₂','θ₃','θ₄','𝑔'][i]}</text>
        <text x="${x}" y="277" class="socket">${name}</text>`
    }).join('')}
  </g>`
}

function poseFusion() {
  const heading = formula(`<mi>θ</mi><mo>=</mo><mi>wrap</mi><mo>(</mo>${sub('θ','w')}<mo>+</mo><mn>0.6</mn><mi>Δθ</mi><mo>)</mo>`)
  const predict = formula(`${prior('s')}<mo>=</mo><mi>s</mi><mo>+</mo><mi>Δs</mi>`)
  const noise = formula(`${prior('P')}<mo>=</mo><mi>P</mi><mo>+</mo><mi>Q</mi>`)
  const pose = formula('<mi>z</mi><mo>=</mo><msup><mrow><mo>(</mo><mi>x</mi><mo>,</mo><mi>y</mi><mo>,</mo><mi>θ</mi><mo>)</mo></mrow><mi mathvariant="normal">T</mi></msup>')
  const covariance = formula('<mi>R</mi><mo>=</mo><mi>Cov</mi><mo>(</mo><mi>z</mi><mo>)</mo>')
  const gain = formula(`<mi>K</mi><mo>=</mo>${prior('P')}<msup><mrow><mo>(</mo>${prior('P')}<mo>+</mo><mi>R</mi><mo>)</mo></mrow><mrow><mo>−</mo><mn>1</mn></mrow></msup>`)
  const correct = formula(`<msup><mi>s</mi><mo>+</mo></msup><mo>=</mo>${prior('s')}<mo>+</mo><mi>K</mi><mo>(</mo><mi>z</mi><mo>−</mo>${prior('s')}<mo>)</mo>`)
  return `<div class="drafting fusion">
    ${study('Encoders and IMU predict pose','prediction',`
      ${sketch('The encoders measure different wheel travel in a turn. The IMU corrects the wheel heading along the shortest arc.',predictPose())}
      <div class="result"><h3>Encoders + IMU</h3>${heading}${predict}${noise}</div>`)}
    ${study('LiDAR and odometry update the map','measurement',`
      ${sketch('Particle SLAM moves candidate poses with odometry and weights them using LiDAR returns from a mapped corner.',scanMatch())}
      <div class="result"><h3>Particle SLAM</h3><span>LiDAR + odometry</span>
        ${pose}${covariance}<span>Occupancy grid → planner</span></div>`)}
    <div class="merge" aria-hidden="true"></div>
    ${study('Prediction and measurement enter the extended Kalman filter','correction',`
      <h3>Extended Kalman filter</h3>
      ${sketch('The filter combines a predicted pose and a scan measurement. The corrected pose lies between them, with a smaller uncertainty ellipse.',correctPose())}
      <div class="result">${gain}${correct}</div>`)}
    <div class="return-path">Fused pose <var>(𝑥, 𝑦, 𝜃)</var> → next prediction and path tracking</div>
  </div>${plateNotes(
    'I shifted the wheel heading 60% toward the IMU reading. Motion adds uncertainty <var>𝑄</var> to the pose covariance <var>𝑃</var>.',
    'I moved particles with odometry and weighted them by scan fit. Their spread gave me the covariance <var>𝑅</var>.',
    'The gain <var>𝐾</var> gives less weight to uncertain scans. I wrapped the heading error at <var>±π</var> to take the shorter turn.'
  )}`
}

function controlLoops() {
  const curvature = formula(`<mi>κ</mi><mo>=</mo><mfrac><mrow><mn>2</mn><mi>y</mi></mrow><mrow>${squared('x')}<mo>+</mo>${squared('y')}</mrow></mfrac>`)
  const turn = formula('<mi>ω</mi><mo>=</mo><msub><mi>v</mi><mtext>cruise</mtext></msub><mi>κ</mi>')
  const wheels = formula(`${sub('ω','L, R')}<mo>=</mo><mfrac><mrow><mn>2</mn><mi>v</mi><mo>∓</mo><mi>b</mi><mi>ω</mi></mrow><mrow><mn>2</mn><mi>r</mi></mrow></mfrac>`)
  return `<div class="drafting drive">
    ${study('Planning on the SLAM grid','planner',`
      ${sketch('A* finds a free cell beside unknown space. A breadth-first connector rejoins cleaning lanes around an obstacle.',planning())}
      <div><h3>SLAM grid</h3><span>Updated with scans</span></div>
      <div class="modes"><span><b>Explore</b> A* to a frontier</span><span><b>Clean</b> BFS between lanes</span></div>
      <div><h3>Waypoints</h3><span>+ fused pose</span></div>`)}
    <div class="loop-label"><span>Drive loop · 50 Hz target · 20 ms</span></div>
    ${study('Pure pursuit on the current segment','tracking',`
      <h3>Pure pursuit</h3>
      ${sketch('Aim 30 cm ahead on the current segment. The local x and y coordinates give the curvature.',pursuit())}
      <div class="result">${curvature}${turn}</div>`)}
    ${study('LiDAR speed limit and differential drive','limits',`
      <h3>Raw LiDAR check</h3>
      ${sketch('A short range reading limits the speed command before the map refreshes.',speedLimit(),232,78)}
      <span>Limit <var>𝑣, 𝜔</var> near obstacles</span>
      <h3>Left and right targets</h3>
      <div class="result">${wheels}</div>`)}
    ${study('Motor speed feedback','motors',`
      <h3>Feedforward + PI</h3>
      ${sketch('A voltage command drives four motors via PWM. Two encoders return speed to the PI controller and odometry to the pose estimator.',motorLoop(),280,204)}`)}
    <div class="return-path"><span>Two encoders → odometry → fused pose</span></div>
  </div>${plateNotes(
    'I used breadth-first search to join split cleaning lanes. Between map updates, the controller followed the route and pivoted for heading errors over 60°.',
    'I used track width <var>𝑏</var> and radius <var>𝑟</var> to set wheel speeds. Feedforward estimated voltage. PI corrected it using speed error and its integral.'
  )}`
}

function speedLimit() {
  return `<path d="M17 38H208" opacity=".5" stroke-dasharray="4 5"/>
    <path d="M40 19h24v40H40ZM208 10h8v56h-8Z" fill="url(#sectionLines)"/>
    <circle cx="64" cy="39" r="9" class="ground"/>
    <path d="M78 39H198l-8-4m8 4-8 4" opacity=".45" stroke-dasharray="4 4"/>
    <path d="M78 39H141l-8-4m8 4-8 4" stroke-width="2.5"/>
    <path d="M64 39 208 14M64 39 208 64" opacity=".8"/>
    ${signal('M64 39 208 14 64 39')}${signal('M78 39H141',760)}`
}

function motorLoop() {
  return `<g text-anchor="middle">
    <path d="M60 14H220V56l-4-8m4 8 4-8"/>
    <text x="134" y="37">Voltage</text>
    <path d="M64 99h12V62h17v37h13V62h17v37h13V62h17v37h13" stroke-width="2"/>
    <text x="115" y="121">PWM</text>
    ${[193,243].map(x=>[71,98].map(y=>
      `<g transform="translate(${x} ${y})"><rect x="-8" y="-10" width="16" height="20" rx="3"/>
       <path d="M-7-4H7M-7 4H7" opacity=".65"/></g>`).join('')).join('')}
    <path d="M201 71H235M201 98H235M218 71V98"/>
    <text x="218" y="129">4 motors</text>
    <path d="M193 138v12h50v-12M218 150V188H36V14l-4 8m4-8 4 8"/>
    <circle class="solid" cx="193" cy="138" r="3"/><circle class="solid" cx="243" cy="138" r="3"/>
    <text x="124" y="173">Speed feedback</text>
    ${signal('M60 14H220V56')}${signal('M218 150V188H36V14',800)}
  </g>`
}

function rankParts() {
  return `<path d="M14 103H266" stroke-dasharray="10 4 2 4" opacity=".75"/>
    <path d="M32 103V39H152V68H73V95H32M32 103v64H152v-29H73v-27H32" fill="url(#sectionLines)"/>
    <rect x="77" y="95" width="154" height="16" class="ground"/>
    ${[68,111].map(y => `<g transform="translate(94 ${y})">
      <rect width="56" height="27" class="ground"/>
      <path d="M0 5H56M0 22H56"/><circle cx="28" cy="13.5" r="8.5"/>
    </g>`).join('')}
    <path d="M152 34h20v55h-20ZM152 117h20v55h-20Z" class="ground"/>
    ${[51,155].map(y => `<g class="fastener" transform="translate(0 ${y})">
      <rect x="124" y="-5" width="48" height="10" class="ground"/>
      <rect x="172" y="-9" width="16" height="18" class="ground"/>
      <path d="M129-5l-3 10m8-10-3 10m8-10-3 10m8-10-3 10m8-10-3 10"/>
      <path d="M198 0H250l-9-5m9 5-9 5" stroke-width="2"/>
    </g>`).join('')}
    <text x="154" y="20">Free direction</text>
    <path d="M83 103H43M63 84V122M63 103 163 51" stroke-dasharray="3 3"/>
    <circle cx="63" cy="103" r="4" class="solid"/>`
}

function dieContour() {
  return `<path d="M20 45V18H47M233 18H260V45M260 145V172H233M47 172H20V145"/>
    <circle cx="65" cy="128" r="18"/><circle cx="65" cy="128" r="14"/>
    <path d="M40 128H228M65 154V34M195 128V65H65" stroke-dasharray="6 4" opacity=".8"/>
    <text x="110" y="151" class="dimension">Δ𝑥</text><text x="209" y="121" class="dimension">Δ𝑦</text>
    <g transform="translate(195 65) rotate(24)">
      <rect x="-30" y="-30" width="60" height="60" stroke-dasharray="5 4"/>
      <rect x="-25" y="-25" width="50" height="50" rx="7" class="ground"/>
      <path d="M-13-13h.1M0 0h.1M13 13h.1" stroke-width="8"/>
    </g>
    <path d="M65 128H195V65M187 128V120H195"/>
    ${signal('M65 128H195V65')}
    <text x="12" y="88" class="node-name">Origin</text>`
}

function armTriangle() {
  return `<path d="M32 151H256M44 168V45M44 151 234 129M113 50l29-42" stroke-dasharray="6 4" opacity=".7"/>
    <path d="M44 151 113 50 234 129" stroke-width="4" opacity=".78"/>
    ${signal('M44 151 113 50 234 129')}
    <path d="M85 151a41 41 0 0 0-18-34M129 26a29 29 0 0 1 8 40"/>
    ${[[44,151],[113,50],[234,129]].map(([x,y]) => `
      <circle cx="${x}" cy="${y}" r="10" class="ground"/>
      <circle cx="${x}" cy="${y}" r="4"/>`).join('')}
    <g class="dimension">
      <text x="56" y="89">𝑎</text><text x="185" y="82">𝑏</text>
      <text x="136" y="129">𝑑</text><text x="154" y="45">θ₃</text>
      <text x="87" y="124">θ₂</text>
    </g>
    <text x="20" y="181">Shoulder</text><text x="190" y="177">Target</text>`
}

function predictPose() {
  // Concentric encoder tracks, with the two headings drawn from the same pose.
  return `<path d="M41 149A171 171 0 0 1 155 22M92 165A118 118 0 0 1 174 72" stroke-width="8" opacity=".16"/>
    <path d="M41 149A171 171 0 0 1 155 22M92 165A118 118 0 0 1 174 72" stroke-dasharray="6 6" class="tracks"/>
    <path d="M41 149 92 165M155 22 174 72" opacity=".7"/>
    <g transform="translate(66 157) rotate(17)">
      <rect class="ground" x="-30" y="-13" width="9" height="26" rx="2"/>
      <rect class="ground" x="21" y="-13" width="9" height="26" rx="2"/>
      <circle class="solid" r="3"/>
    </g>
    <path d="M165 47 249 60" stroke-dasharray="5 4"/>
    <path d="M165 47 242 17l-7 8m7-8-10-1" stroke-width="2"/>
    <path d="M207 54a43 43 0 0 0-2-23"/>
    <circle cx="165" cy="47" r="4" class="solid"/>
    <text class="dimension" x="216" y="46">Δ𝜃</text>
    <text x="27" y="54">Left</text><text x="125" y="132">Right</text>
    <path d="M54 62 75 77M140 113 127 99" opacity=".8"/>`
}

function scanMatch() {
  const samples = Array.from({length:44},(_,i)=>{
    const t=i*2.4, r=4+Math.sqrt(i)*5
    return `<circle cx="${115+r*Math.cos(t)}" cy="${124+.58*r*Math.sin(t)}" r="${i%4===0?2.6:1.8}" opacity="${1-i/65}" class="solid"/>`
  }).join('')
  return `<path d="M36 28V18H241V162H231V28Z" fill="url(#sectionLines)"/>
    ${[[56,28],[108,28],[163,28],[219,28],[231,68],[231,107],[231,148]].map(([x,y]) =>
      `<path d="M115 124 ${x} ${y}" opacity=".45"/>
       <circle class="solid" cx="${x}" cy="${y}" r="3"/>`).join('')}
    <g class="particles">${samples}</g>
    <ellipse cx="115" cy="124" rx="46" ry="28" stroke-dasharray="4 4"/>
    <text x="115" y="175" text-anchor="middle">Likely poses</text>`
}

function correctPose() {
  return `<g transform="rotate(-24 140 98)">
    <ellipse cx="105" cy="94" rx="78" ry="43" stroke-dasharray="6 5" opacity=".8"/>
    <ellipse cx="183" cy="105" rx="55" ry="33" stroke-dasharray="2 4"/>
    <ellipse cx="156" cy="101" rx="40" ry="22" stroke-width="2" fill="currentColor" fill-opacity=".14"/>
    <path d="M105 94 183 105" opacity=".8"/>
    <circle cx="105" cy="94" r="4" class="ground"/><circle cx="183" cy="105" r="4" class="ground"/>
    <circle cx="156" cy="101" r="5" class="solid fused-dot"/>
  </g>
  <path d="M107 109 68 39H26M181 87 202 31H251M156 95 190 151H255"/>
  <text x="26" y="31">Predicted</text><text x="215" y="24">Scan</text>
  <text x="181" y="171" class="node-name">Corrected</text>`
}

function planning() {
  return `<path d="M24 24H256V168H24Z"/>
    <path d="M191 24H256V109H224V81H191Z" stroke="none" fill="currentColor" opacity=".18"/>
    <path d="M191 24V81H224V109H256" stroke-dasharray="4 3"/>
    <path d="M95 51H139V81H95ZM149 111H189V145H149Z" fill="url(#sectionLines)"/>
    <path d="M41 93H76V37H159V66H182" stroke-width="2.4"/>
    ${signal('M41 93H76V37H159V66H182')}
    <path d="M64 89l8 4-8 4M119 33l8 4-8 4"/>
    <circle class="solid" cx="41" cy="93" r="4"/><circle cx="182" cy="66" r="5"/>
    <text x="205" y="59">?</text>
    <path d="M40 113H134M134 135H40V156H239V135H204" stroke-width="2"/>
    <path d="M134 113V135M204 135V98H134V113" stroke-dasharray="4 4" class="trace"/>
    <path d="M75 109l8 4-8 4M83 131l-8 4 8 4M75 152l8 4-8 4"/>`
}

function pursuit() {
  return `<path d="M32 154H256M48 172V30" stroke-dasharray="10 4 2 4" opacity=".75"/>
    <path d="M78 135 247 21" stroke-width="9" opacity=".18"/>
    <path d="M78 135 247 21" stroke-dasharray="6 6"/>
    <path d="M48 154A162.5 162.5 0 0 0 198 54" stroke-width="2.7"/>
    ${signal('M48 154A162.5 162.5 0 0 0 198 54')}
    <path d="M48 154 198 54V154M186 154V142H198"/>
    <circle cx="198" cy="54" r="7" class="ground"/><circle cx="198" cy="54" r="3" class="solid"/>
    <path d="M48 145l19 9-19 9Z" class="solid"/>
    <text x="72" y="35" class="node-name">Lookahead</text>
    <path d="M143 42 184 53"/>
    <text x="92" y="78">30 cm</text>
    <text x="119" y="175" class="dimension">𝑥</text><text x="210" y="115" class="dimension">𝑦</text>`
}
