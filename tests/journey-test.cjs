const fs=require('fs'),assert=require('node:assert/strict'),source=fs.readFileSync('outputs/Cobalt-Type.html','utf8'),js=source.split('<script>')[1].split('</script>')[0]
let next,now=0,ids={},cbs={},counts=[],mobile=!process.argv.includes('--desktop')
let ctx=new Proxy({createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),putImageData:img=>{let clear=0;for(let i=3;i<img.data.length;i+=4)if(img.data[i]>8)clear++;counts.push(clear)},createLinearGradient:()=>({addColorStop(){}})},{get(t,k){return t[k]||(()=>{})}})
function element(id=''){return {id,offsetHeight:900,focus(){this.focused=true},scrollIntoView(){window.scrollTo({top:5895})},clientWidth:333,clientHeight:297,style:{setProperty(){}},classList:{toggle(){}},dataset:{},removeAttribute(k){delete this[k]},setAttribute(k,v){this[k]=v},addEventListener(){},replaceWith(node){ids['#'+node.id]=node},querySelector(){return element()},getContext(t){return t==='2d'?ctx:null},showModal(){this.open=true},close(){this.open=false;this.onclose?.()},setPointerCapture(){},getBoundingClientRect(){return {x:0,y:0,left:0,top:0,width:333,height:297}}}}
const articles=Array.from(source.matchAll(/<article id="([^"]+)" data-label="([^"]+)"/g),([,id,label])=>{
 const article=element(id)
 article.dataset.label=label.replaceAll('&amp;','&')
 return article
})
assert.deepEqual(articles.map(a=>a.id),['opening','intelligence','assembly','actuation','perception','motion'])
let pages=articles.map((_,i)=>({...element(),dataset:{page:String(i)}}))
let notes=articles.slice(1).map((_,i)=>({...element(),dataset:{note:String(i)}}))
global.document={createElement:element,querySelector:s=>ids[s]??=element(),querySelectorAll:q=>q==='#writing article'?articles:q==='[data-note]'?notes:q==='#chapters button'?pages.slice(1):pages,addEventListener(){},documentElement:{scrollHeight:7480}}
global.window={addEventListener:(e,f)=>cbs[e]=f,scrollTo(o){global.scrollY=o.top;cbs.scroll?.()}}
global.location={hash:''};global.innerHeight=900;global.scrollY=0
global.matchMedia=q=>({matches:q.includes('reduced')?!mobile:mobile,addEventListener(){}})
global.ResizeObserver=class {observe(){}}
global.requestAnimationFrame=fn=>{next=fn;return 1}
global.devicePixelRatio=1
function step(n=1){for(let i=0;i<n;i++){now+=131;next(now)}}
const warn=console.warn;console.warn=()=>{}
document.querySelector('#tour').offsetHeight=5895
new Function(js)()
step(90);console.warn=warn
assert.equal(ids['#pageNum'].textContent,'01')
assert(counts.length>0&&counts.every(v=>v>1000),'Opening must render visible particles')
assert(!ids['#advance'].hidden&&ids['#slide'].hidden)
assert(!source.includes('id="comparison"')&&!source.includes('id="record"'))
assert.equal(ids['#model'].style.opacity,0)
console.log('verified idle field with no persistent labels')
assert(!articles[0].hidden)
assert.equal((source.match(/<h1[^>]*>/g)||[]).length,1)
assert.equal((source.match(/<article /g)||[]).length,6)
assert.equal((source.match(/<button data-page=/g)||[]).length,5)
assert(!source.includes('id="vision"'))
for(const id of ['play','reset','gauge','mark','cutaway','lidar','value','symbol']){
 assert(!source.includes('id="'+id+'"'),id+' control should be removed')
}
assert(source.includes('id="experience"')&&source.includes('aria-label="Work experience"'))
assert.equal((source.match(/type="range"/g)||[]).length,1)
assert(source.includes('data:image/svg+xml;base64,'))
assert.match(source,/url\(data:font\/woff2;base64,[^)]+\) format\('woff2'\)/)
assert(!source.includes('url(STIXTwoMath.woff2)'))
assert.equal(ids['#byline'].textContent,'Robotics & AI engineer')
assert(!source.includes('class="subhead mono"'),'The project label belongs above the headline')
window.scrollTo({top:63});step(10)
assert.equal(ids['#byline'].textContent,'Siemens Research  /  Munich')
assert(!articles[0].hidden&&!articles[1].hidden,'The intro must stay visible as the data project appears')
assert.equal(ids['#model'].style.opacity,0)
window.scrollTo({top:0});step(10)
assert.equal(ids['#byline'].textContent,'Robotics & AI engineer')
assert(!articles[0].hidden&&articles[1].hidden)
// Track both faces of the detail panel without replacing the native button.
function blueprintStub(){
 const nodes=Object.fromEntries(['.page-turn','.paper-fold','.turn-status'].map(key=>[key,element()]))
 const faces=[0,1].map(i=>({...element(),querySelector:q=>{assert.equal(q,'h2');return {textContent:'heading '+i}}}))
 const classes=new Set(),animations=[]
 const panel={...element(),dataset:{side:'front'},clientWidth:1078,clientHeight:650,
  classList:{add:k=>classes.add(k),remove:k=>classes.delete(k),contains:k=>classes.has(k)},
  querySelector:s=>nodes[s],querySelectorAll:q=>{assert.equal(q,'.sheet-face');return faces}}
 const corner=nodes['.paper-fold']
 corner.offsetWidth=mobile?36:43
 corner.getBoundingClientRect=()=>({width:corner.offsetWidth*1.3})
 faces[0].animate=nodes['.paper-fold'].animate=(frames,timing)=>{
  animations.push({frames,timing})
  return {finished:Promise.resolve()}
 }
 return {panel,nodes,faces,animations}
}
assert.equal((source.match(/<em>&amp;<\/em>/g)||[]).length,2)
async function checkTour(){
for(let i=0;i<5;i++){
 if(mobile)pages[i+1].onclick({preventDefault(){}})
 else window.scrollTo({top:900*(i+1)})
 step(mobile?32:2)
 assert.equal(ids['#pageNum'].textContent,'0'+(i+1))
 assert(!articles[i+1].hidden);assert.equal(ids['#keyword'].textContent,articles[i+1].id);assert.equal(pages[i+1]['aria-current'],'page')
 assert.equal(articles[0].hidden,i!==0)
 const {panel,nodes,faces,animations}=blueprintStub()
 ids['#inside .blueprint']=panel
 notes[i].onclick();assert(ids['#sheet'].open)
 assert.match(ids['#inside'].innerHTML,/<svg/)
 assert.match(ids['#inside'].innerHTML,/id="sheetTitle"/)
 assert.match(ids['#inside'].innerHTML,/href="https:\/\//)
 const markup=ids['#inside'].innerHTML
 assert.deepEqual(Array.from(markup.matchAll(/<div class="sheet-face \w+" aria-hidden="(\w+)"/g),m=>m[1]),['false','true'])
 for(const svg of markup.matchAll(/<svg [^>]*role="img"[^>]*>/g))assert.match(svg[0],/aria-label="[^"]+"/)
 const refs=Array.from(markup.matchAll(/\bid="([^"]+)"/g),m=>m[1])
 assert.equal(new Set(refs).size,refs.length)
 assert.match(markup,/<button type="button" class="page-turn" aria-controls="blueprint-pages"/)
 assert.doesNotMatch(markup,/turn the page|turn back|leaf-count|turn-label|01 \/ 02/i)

 const [overview,technical]=markup.split('<div class="sheet-face technical"')
 assert.match(overview,/class="project-intro"[\s\S]+class="blueprint-page"[\s\S]+class="project-links"/)
 assert.doesNotMatch(technical,/project-body|project-intro|project-links/)
 if(i>=2)assert.match(technical,/<math display="block">/)
 const [layout,...steps]=[
  ['pipeline','12 mm = 0.012 m','12 mm?','Embeddings','DBSCAN or HDBSCAN','Cluster means','Cosine similarity','React review'],
  ['sequence','ML-RRT* or D*','Valid exit?','Parts left?','Re-rank','Backtrack','RL removal paths','Reverse order','LLM instructions','VR review'],
  ['arm','Recognize the die','Inverse kinematics','Python command','Close · 40 mm','ACK','Lift · 150 mm','ACK','Servo outputs','Gripper'],
  ['fusion','Encoders + IMU','Particle SLAM','LiDAR + odometry','Occupancy grid','Extended Kalman filter','<mi>K</mi>','Fused pose'],
  ['drive','SLAM grid','A* to a frontier','BFS between lanes','Waypoints','50 Hz target','Pure pursuit','Raw LiDAR check','Left and right targets','Feedforward + PI','PWM','4 motors','Speed feedback','odometry']
 ][i]
 assert(technical.includes('class="drafting '+layout+'"'))
 assert(technical.includes('role="group" tabindex="0"'))
 if(layout==='fusion'){
  assert.match(technical,/class="particles"/)
  assert.match(technical,/class="solid fused-dot"/)
 }else assert.match(technical,/class="signal"/)
 let cursor=0
 for(const step of steps){
  const index=technical.indexOf(step,cursor)
  assert(index>=0,layout+' missing or misplaced step '+step)
  cursor=index+step.length
 }
 const turn=nodes['.page-turn']
 turn.focus()
 for(const back of [true,false]){
  turn.onclick()
  const dialog=ids['#sheet']
  dialog.getBoundingClientRect=()=>({left:20,right:350,top:20,bottom:680})
  dialog.onclick({target:turn,detail:0,clientX:0,clientY:0})
  if(mobile){
   assert(panel.classList.contains('turning'))
   turn.onclick() // Ignore a second click while the crease moves.
   const [peel,fold]=animations.splice(0)
   assert.equal(peel.timing.direction,back?'normal':'reverse')
   assert.deepEqual(peel.timing,fold.timing)
   const span=panel.clientWidth+panel.clientHeight
   assert.equal(fold.frames[1].width,span+'px','The crease must clear both columns')
   assert.equal(fold.frames[1].height,span+'px')
   assert.equal(peel.frames[1].clipPath,'polygon(0 0, 0px 0, 0 0px)')
   await new Promise(resolve=>setImmediate(resolve))
  }
  assert.equal(animations.length,0)
  assert(!panel.classList.contains('turning'))
  assert.deepEqual(faces.map(f=>f['aria-hidden']),back?['true','false']:['false','true'])
  assert.deepEqual(faces.map(f=>f.inert),[back,!back])
  assert.equal(panel.dataset.side,back?'back':'front')
  assert.match(turn['aria-label'],back?/illustration/:/technical diagram/)
  assert.match(nodes['.turn-status'].textContent,back?/heading 1/:/heading 0/)
  assert(turn.focused&&ids['#sheet'].open)
 }
 if(i===0){
  ids['#sheet'].onclick({target:ids['#sheet'],clientX:7,clientY:55})
  assert(!ids['#sheet'].open)
 }else ids['#close'].onclick()
 const input=ids['#slide']
 assert.equal(input.hidden,i!==1)
 if(i===1){
  input.value=66;input.oninput();step(2);assert.equal(input.value,66)
 }
 console.log('verified',articles[i+1].id)
}
assert(!ids['#status'].hidden)
window.scrollTo({top:5620});step(3)
assert.equal(ids['#pageNum'].textContent,'05','Scroll past the tour to read the CV')
const plate=ids['#plate'],point={button:0,isPrimary:true,pointerId:1,clientX:174,clientY:138}
plate.onpointerdown(point);plate.onpointerup(point);step()
assert.equal(ids['#status'].textContent,'Visiting target')
pages[0].onclick({preventDefault(){}});step(mobile?22:1)
assert.equal(ids['#pageNum'].textContent,'01')
assert(!ids['#advance'].hidden&&ids['#slide'].hidden)
let frames=counts.length
step(60);assert(counts.length>frames);assert.equal(ids['#model'].style.opacity,0);assert.equal(ids['#pageNum'].textContent,'01')
ids['#experience-link'].onclick({preventDefault(){}});step(3)
assert(ids['#experience'].focused);assert.equal(scrollY,5895)
assert.equal(ids['#pageNum'].textContent,'05')
pages[0].onclick({preventDefault(){}});step(3)
assert.equal(scrollY,0);assert(!articles[0].hidden)
ids['#cv-contact'].onclick();assert(ids['#inside'].innerHTML.includes('mailto:'))
ids['#close'].onclick()
ids['#profile'].onclick();assert(ids['#sheet'].open);ids['#close'].onclick()
ids['#contact'].onclick();assert(ids['#inside'].innerHTML.includes('mailto:'))
console.log('OK',counts.length,'draws including point passes')
}
checkTour().catch(error=>{console.error(error);process.exitCode=1})
