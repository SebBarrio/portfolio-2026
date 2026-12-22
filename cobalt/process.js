// Three connected views share one drafting grid. Each view keeps its own
// coordinate system so the drawing can also be read vertically on a phone.
export function technicalPlate({title,label,stages}) {
  return `<div class="plate">
    <div class="plate-heading"><h2>${title}</h2><div class="mono">${label}</div></div>
    <div class="stages">${stages.map(({name,alt,draw,result,caption}) => `
      <figure class="stage">
        <h3>${name}</h3>
        <div class="stage-art">
          <svg viewBox="0 0 280 190" role="img" aria-label="${alt}"
               fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round">
            ${draw()}
          </svg>
        </div>
        <div class="result">${result}</div>
        <figcaption>${caption}</figcaption>
      </figure>`).join('')}
    </div>
  </div>`
}

// Keep operators and fractions as native MathML, including in the offline copy.
const formula = body => `<math display="block">${body}</math>`
const sub = (symbol,index) => `<msub><mi>${symbol}</mi><mtext>${index}</mtext></msub>`
const prior = symbol => `<msup><mi>${symbol}</mi><mo>−</mo></msup>`
const squared = symbol => `<msup><mi>${symbol}</mi><mn>2</mn></msup>`

export const technicalPlates = [
  {
    title: 'From text to <em>attributes</em>', label: 'Synthetic switchgear records',
    stages: [
      {
        name: 'LLM extraction', draw: extractFields,
        alt: 'Shaft Ø 12 mm splits into a diameter attribute, the value 12 and the explicit unit mm.',
        result: '<strong>12 mm = 0.012 m</strong>',
        caption: 'I gave the LLM each description and its existing fields. With an explicit unit, I could convert the extracted value to SI.'
      },
      {
        name: 'Missing units', draw: suggestUnit,
        alt: 'Shaft diam. 12 has a blank unit field. The source lists dimensions in millimeters, so the model proposes mm for review.',
        result: '<strong>12 mm?</strong>',
        caption: 'Here the unit comes from context. I kept the suggestion separate so an engineer could confirm it before conversion.'
      },
      {
        name: 'Attribute grouping', draw: groupLabels,
        alt: 'Groups of similar labels connect by the cosine similarity of their mean embeddings. Diameter and length remain separate.',
        result: '<strong>Shaft diameter</strong>',
        caption: 'I compared DBSCAN and HDBSCAN, then linked cluster means by cosine similarity. Engineers reviewed the graph communities in React.'
      }
    ]
  },
  {
    title: 'Finding the <em>assembly order</em>', label: 'Siemens NX · sequence search',
    stages: [
      {
        name: 'Rank removal candidates', draw: rankParts,
        alt: 'A screw can move outward. The cover still blocks the bearing. The planner compares free directions, relative size, distance from center and path feasibility.',
        result: '<strong>ML-RRT* or D*</strong>',
        caption: 'I ranked parts and groups by free directions, relative size, distance from the center and a quick path check. I tested ML-RRT* and D* as alternatives.'
      },
      {
        name: 'Search the remaining parts', draw: searchOrder,
        alt: 'Try the highest-ranked part, remove it and rank again. A dead end returns the search to the last choice. The screws, cover and then the shaft and bearing can come out.',
        result: '<strong>Remove &amp; rank again</strong>',
        caption: 'I tried the top candidate and ranked the remaining parts again. At a dead end, I restored the previous geometry and tried the next candidate.'
      },
      {
        name: 'Plan paths and reverse', draw: exitPath,
        alt: 'Reinforcement learning finds the final exit paths. Reverse the removal order and generate instructions with an LLM for VR review.',
        result: '<strong>“Fit the cover.”</strong>',
        caption: 'I helped train a reinforcement learning agent to plan removal paths. I reversed the order and used an LLM to write instructions for VR review.'
      }
    ]
  },
  {
    title: 'From pixels to <em>joint angles</em>', label: 'OpenCV · Python · ESP32',
    stages: [
      {
        name: 'Recognize the die', draw: dieContour,
        alt: 'A rotated rectangle fits the die. A circle marks the reference origin for the horizontal and vertical offsets.',
        result: '<strong>Pixels to millimeters</strong>',
        caption: 'I used OpenCV to threshold the image, close gaps and filter contours by shape and area. The marker gave me scale and origin.'
      },
      {
        name: 'Solve the arm geometry', draw: armTriangle,
        alt: 'The two links a and b reach a target at distance d from the shoulder. The elbow angle follows from the law of cosines.',
        result: formula(`${sub('θ',1)}<mo>=</mo><mi>atan2</mi><mo>(</mo><mi>y</mi><mo>,</mo><mi>x</mi><mo>)</mo>`) +
          formula(`<mi>cos</mi><mspace width="0.16em"/>${sub('θ',3)}<mo>=</mo><mfrac><mrow>${squared('d')}<mo>−</mo>${squared('a')}<mo>−</mo>${squared('b')}</mrow><mrow><mn>2</mn><mi>a</mi><mi>b</mi></mrow></mfrac>`),
        caption: 'I turned the base toward the die. In Python I solved the shoulder and elbow angles using the distance from shoulder to target.'
      },
      {
        name: 'Close, then lift', draw: servoTiming,
        alt: 'Python sends four joint angles and a gripper command over TCP. The ESP32 drives five servos and acknowledges each command before the next.',
        result: '<strong>40 mm → 150 mm</strong>',
        caption: 'I closed the gripper at 40 mm. Python waited for the ESP32 to reply before sending the command to lift the die to 150 mm.'
      }
    ]
  },
  {
    title: 'Pose <em>estimation</em>', label: 'RoboMop · sensor fusion',
    stages: [
      {
        name: 'Encoders and IMU', draw: predictPose,
        alt: 'Two wheel tracks predict a turn. The IMU yaw corrects the wheel heading along the shortest arc.',
        result: formula(`<mi>θ</mi><mo>=</mo><mi>wrap</mi><mo>(</mo>${sub('θ','w')}<mo>+</mo><mn>0.6</mn><mi>Δθ</mi><mo>)</mo>`) +
          formula(`${prior('P')}<mo>=</mo><mi>P</mi><mo>+</mo><mi>Q</mi>`),
        caption: 'I predicted travel from wheel speeds and shifted the wheel heading 60% toward the IMU reading. Motion adds uncertainty <var>𝑄</var> to the pose covariance <var>𝑃</var>.'
      },
      {
        name: 'Particle SLAM', draw: scanMatch,
        alt: 'The scan places particles against a mapped corner. A tight cloud of plausible positions gives a more precise pose measurement.',
        result: formula('<mi>z</mi><mo>=</mo><msup><mrow><mo>(</mo><mi>x</mi><mo>,</mo><mi>y</mi><mo>,</mo><mi>θ</mi><mo>)</mo></mrow><mi mathvariant="normal">T</mi></msup>') +
          formula('<mi>R</mi><mo>=</mo><mi>Cov</mi><mo>(</mo><mi>z</mi><mo>)</mo>'),
        caption: 'I weighted the particles by how well the scan fit the map. A wider spread meant more uncertainty in the pose and a larger covariance <var>𝑅</var>.'
      },
      {
        name: 'Extended Kalman filter', draw: correctPose,
        alt: 'A prediction and a scan measurement have overlapping uncertainty ellipses. The filter places the corrected pose between them.',
        result: formula(`<mi>K</mi><mo>=</mo>${prior('P')}<msup><mrow><mo>(</mo>${prior('P')}<mo>+</mo><mi>R</mi><mo>)</mo></mrow><mrow><mo>−</mo><mn>1</mn></mrow></msup>`) +
          formula(`<msup><mi>s</mi><mo>+</mo></msup><mo>=</mo>${prior('s')}<mo>+</mo><mi>K</mi><mo>(</mo><mi>z</mi><mo>−</mo>${prior('s')}<mo>)</mo>`),
        caption: 'The gain <var>𝐾</var> pulls the prediction toward the scan pose <var>𝑧</var>. Less certain scans get less weight. I wrapped the heading error at <var>±π</var>.'
      }
    ]
  },
  {
    title: 'From path to <em>wheel speeds</em>', label: 'RoboMop · 50 Hz target · 20 ms',
    stages: [
      {
        name: 'Plan on the SLAM grid', draw: planning,
        alt: 'An exploration route ends at the frontier. On the mapped side, a connector joins two cleaning lanes around an obstacle.',
        result: '<strong>A* &amp; BFS</strong>',
        caption: 'I replanned with A* at each new frontier. For cleaning, I used breadth-first search to join lanes around obstacles.'
      },
      {
        name: 'Track the path', draw: pursuit,
        alt: 'Pure pursuit aims at a point 30 cm ahead on the segment. Curvature translates into a turn rate for the rover.',
        result: formula(`<mi>κ</mi><mo>=</mo><mfrac><mrow><mn>2</mn><mi>y</mi></mrow><mrow>${squared('x')}<mo>+</mo>${squared('y')}</mrow></mfrac>`) +
          formula('<mi>ω</mi><mo>=</mo><msub><mi>v</mi><mtext>cruise</mtext></msub><mi>κ</mi>'),
        caption: 'I aimed 30 cm ahead with pure pursuit. RoboMop pivoted when the heading error exceeded 60°. A close laser return could slow it before the next map update.'
      },
      {
        name: 'Control the motors', draw: motorLoop,
        alt: 'Feedforward plus PI drives four motors through PWM. One encoder per side returns speed feedback on the same control tick.',
        result: formula(`${sub('ω','L, R')}<mo>=</mo><mfrac><mrow><mn>2</mn><mi>v</mi><mo>∓</mo><mi>b</mi><mi>ω</mi></mrow><mrow><mn>2</mn><mi>r</mi></mrow></mfrac>`),
        caption: 'I set wheel speeds from track width <var>𝑏</var> and radius <var>𝑟</var>. On the same tick, the PI loop used one encoder per side to correct motor voltage.'
      }
    ]
  }
]

function extractFields() {
  return `<g text-anchor="middle">
    <text x="140" y="21">Description</text>
    <rect class="ground" x="30" y="34" width="220" height="42"/>
    <text class="node-name" x="82" y="60">Shaft Ø</text>
    <text class="node-name" x="155" y="60">12</text>
    <text class="node-name" x="208" y="60">mm</text>
    <path d="M54 67H110M143 67H167M193 67H223M82 67V88L54 114M155 67V114M208 67V88L232 114"/>
    ${[[54,'Attribute','Diameter'],[155,'Value','12'],[232,'Unit','mm']].map(([x,key,value]) => `
      <circle cx="${x}" cy="114" r="3" class="solid"/>
      <text x="${x}" y="139">${key}</text>
      <text x="${x}" y="164" class="node-name">${value}</text>`).join('')}
  </g>`
}

function suggestUnit() {
  return `<g text-anchor="middle">
    <text x="140" y="21">Description</text>
    <rect class="ground" x="30" y="34" width="220" height="42"/>
    <text x="110" y="60" class="node-name">Shaft diam. 12</text>
    <rect x="184" y="43" width="48" height="24" stroke-dasharray="3 4"/>
    <path d="M208 77V132" stroke-dasharray="4 4" class="trace"/>
    <text x="101" y="112">Source context</text>
    <text x="101" y="134" class="node-name">Lengths in mm</text>
    <path d="M102 144v13h77l-7-4m7 4-7 4"/>
    <circle cx="208" cy="157" r="24"/>
    <text x="208" y="162" class="node-name">mm</text>
  </g>`
}

function groupLabels() {
  const cluster = (x,y) => `<g transform="translate(${x} ${y})">
    <ellipse rx="28" ry="20" stroke-dasharray="3 4" opacity=".7"/>
    <circle r="6" class="ground"/><circle r="2.5" class="solid"/>
    <path d="M-17 2h.1M-8-11h.1M12 8h.1M15-5h.1M-12 11h.1" stroke-width="3.5"/>
  </g>`
  return `<path d="M55 70 132 57 101 121 55 70M222 83 213 146"/>
    <path d="M132 57 222 83M101 121 213 146" stroke-dasharray="3 5" opacity=".45"/>
    ${cluster(55,70)}${cluster(132,57)}${cluster(101,121)}
    ${cluster(222,83)}${cluster(213,146)}
    <text x="23" y="26">Shaft Ø</text>
    <text x="32" y="170">Shaft diameter</text>
    <text x="191" y="44">Length</text>
    <path d="M47 33V49M101 143V151M222 50V61" opacity=".7"/>`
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
    ${[51,155].map(y => `<g transform="translate(0 ${y})">
      <rect x="124" y="-5" width="48" height="10" class="ground"/>
      <rect x="172" y="-9" width="16" height="18" class="ground"/>
      <path d="M129-5l-3 10m8-10-3 10m8-10-3 10m8-10-3 10m8-10-3 10"/>
      <path d="M198 0H250l-9-5m9 5-9 5" stroke-width="2"/>
    </g>`).join('')}
    <text x="154" y="20">Free direction</text>
    <path d="M83 103H43M63 84V122M63 103 163 51" stroke-dasharray="3 3"/>
    <circle cx="63" cy="103" r="4" class="solid"/>`
}

function searchOrder() {
  return `<g text-anchor="middle">
    <text x="140" y="22" class="node-name">Parts and groups</text>
    <path d="M140 32V43H56V64M140 43H208V64"/>
    <circle cx="56" cy="64" r="4" class="ground"/>
    <circle cx="208" cy="64" r="4" class="solid"/>
    <text x="56" y="89">Bearing</text><text x="208" y="89">Screws</text>
    <path d="M50 100l12 12m0-12-12 12M208 98V110l-4-6m4 6 4-6"/>
    <text x="56" y="134">Blocked</text><text x="208" y="129">Cover</text>
    <path d="M208 137V149l-4-6m4 6 4-6"/>
    <text x="199" y="171" class="node-name">Shaft + bearing</text>
    <path d="M90 106C133 106 140 82 140 49" stroke-dasharray="4 4" class="trace"/>
    <path d="M136 56l4-7 4 7"/>
  </g>`
}

function exitPath() {
  const bearing = x => `<g transform="translate(${x} 57)">
    <ellipse rx="15" ry="30"/><ellipse rx="11" ry="23"/>
    <ellipse rx="6" ry="13"/><path d="M0-30h-15a15 30 0 0 0 0 60h15"/>
  </g>`
  return `<g opacity=".55" stroke-dasharray="4 4">${bearing(53)}</g>
    <path d="M77 57H168l-9-5m9 5-9 5" stroke-width="2"/>
    <text x="122" y="42" text-anchor="middle">RL path</text>
    ${bearing(221)}
    <path d="M221 87V112H45l7-4m-7 4 7 4"/>
    <text x="133" y="136" text-anchor="middle">Reverse order</text>
    <path d="M34 151H246V180H34Z" class="ground"/>
    <text x="140" y="171" text-anchor="middle" class="node-name">LLM instructions → VR</text>`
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
    <text x="12" y="88" class="node-name">Origin</text>`
}

function armTriangle() {
  return `<path d="M32 151H256M44 168V45M44 151 234 129M113 50l29-42" stroke-dasharray="6 4" opacity=".7"/>
    <path d="M44 151 113 50 234 129" stroke-width="4"/>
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

function servoTiming() {
  return `<g text-anchor="middle">
    <text x="42" y="27" class="node-name">Python</text><text x="235" y="27" class="node-name">ESP32</text>
    <text x="139" y="27">TCP</text>
    <path d="M42 38V177M235 38V177" opacity=".7"/>
    ${['Close jaws','ACK','Lift die','ACK'].map((name,i) => {
      const y=65+i*36
      return `<text x="139" y="${y-7}">${name}</text>
        ${i%2 ? `<path d="M235 ${y}H42" stroke-dasharray="5 3" class="trace"/><path d="M50 ${y-4}l-8 4 8 4"/>` :
          `<path d="M42 ${y}H235l-8-4m8 4-8 4"/>`}`
    }).join('')}
  </g>`
}

function predictPose() {
  // Concentric encoder tracks, with the two headings drawn from the same pose.
  return `<path d="M41 149A171 171 0 0 1 155 22M92 165A118 118 0 0 1 174 72" stroke-width="8" opacity=".16"/>
    <path d="M41 149A171 171 0 0 1 155 22M92 165A118 118 0 0 1 174 72" stroke-dasharray="6 6" class="trace"/>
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
    ${samples}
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
    <circle cx="156" cy="101" r="5" class="solid"/>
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
    <path d="M48 154 198 54V154M186 154V142H198"/>
    <circle cx="198" cy="54" r="7" class="ground"/><circle cx="198" cy="54" r="3" class="solid"/>
    <path d="M48 145l19 9-19 9Z" class="solid"/>
    <text x="72" y="35" class="node-name">Lookahead</text>
    <path d="M143 42 184 53"/>
    <text x="92" y="78">30 cm</text>
    <text x="119" y="175" class="dimension">𝑥</text><text x="210" y="115" class="dimension">𝑦</text>`
}

function motorLoop() {
  return `<g text-anchor="middle">
    <text class="node-name" x="140" y="24">Feedforward + PI</text>
    <path d="M61 34H219V73l-4-8m4 8 4-8"/>
    <path d="M42 34V146H218V117M38 42l4-8 4 8"/>
    <text x="133" y="173">Encoder feedback</text>
    <path d="M65 105h12V70h17v35h13V70h17v35h13V70h17v35h13" stroke-width="2"/>
    <text x="116" y="129">PWM</text>
    ${[194,242].map(x=>[84,104].map(y=>
      `<g transform="translate(${x} ${y})"><rect x="-7" y="-8" width="14" height="16" rx="3"/>
       <path d="M-6-3H6M-6 3H6" opacity=".65"/></g>`).join('')).join('')}
    <path d="M202 84H235M202 104H235M218 84V104"/>
  </g>`
}
