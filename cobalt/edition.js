import {journey} from './journey.js'
import {plotter} from './ink.js'
import {studio} from './studio.js'
import {letterpress} from './type.js'
import {press} from './press.js'

const $=s=>document.querySelector(s),all=s=>Array.from(document.querySelectorAll(s))
const book=$('#book'),plate=$('#plate'),slider=$('#slide'),sheet=$('#sheet'),gauge=$('#gauge'),mark=$('#mark')
let canvas=$('#model')
const articles=all('article'),links=all('#chapters button'),compact=matchMedia('(max-width:800px),(max-height:560px)'),still=matchMedia('(prefers-reduced-motion: reduce)')
const play=$('#play'),number=$('#value'),poster=$('#poster'),out=$('#driveData')
const story=journey(),camera=story.camera,plot=plotter($('#plot'),camera)
let stamp=''
for(let i=0;i<31;i++)stamp+='<ellipse rx="22" ry="39" transform="rotate('+i*360/31+') translate(0,-10)" stroke-width="1.25"/>'
$('#stamp').innerHTML=stamp+'<circle r="8" stroke-width="2"/>'
const notes=[
 ["Siemens · Industrial data","Component matching",
 "A keyword search works well when everyone uses the same vocabulary. Across industrial catalogs, even the name of a single device can vary from one record to the next.",
 "I used language models to extract component information and normalize it into a common format. I then encoded the descriptions as vectors and grouped records by similarity. That let us find candidates even when their names had little in common.",
 "I kept the final decision with the engineers. A similar description is a reason to compare two parts, but it doesn’t establish that they’re interchangeable."],
 ["Siemens · AIssembly","Assembly planning",
 "I split the problem into two searches. First I generated possible disassembly orders and pruned infeasible moves. For each remaining step, I searched for a path that cleared the surrounding geometry.",
 "I explored ML-RRT, D* and reinforcement learning for path planning. I also developed a Fourier-based method to estimate the density of feasible robot configurations.",
 "I worked on exporting AI-generated assembly instructions to a virtual reality environment in Siemens NX, where engineers could review the steps in 3D."],
 ["Robot arm · Embedded control","Pick and place",
 "I used OpenCV and fiducial markers to locate objects in the arm’s workspace. Given a target position, my solver used the link lengths to calculate the shoulder and elbow angles, then adjusted the wrist to orient the gripper.",
 "A Python program coordinated camera capture, motion planning and execution. It sent joint commands over Wi-Fi to the ESP32 running my C++ firmware.",
 "The controller acknowledged each move before the Python program issued the next command. That kept the arm and gripper in sequence during a pickup."],
 ["RoboMop · 2D SLAM","Mapping and localization",
 "A planar LiDAR scan measures distances from the robot. A wall appears at a different distance and angle in each scan as the robot travels alongside it.",
 "I synchronized wheel encoder readings, inertial measurements and LiDAR scans in C++ and Python. The SLAM system used those inputs to estimate where the robot was while it built a 2D occupancy grid.",
 "The grid distinguishes open space, obstacles and areas the robot hasn’t observed yet. It gives the planner a way to reason about where the cleaning chassis can fit."],
 ["RoboMop · Autonomy","Coverage planning",
 "The robot needed to reach a destination and clean the accessible floor around it. An obstacle could split one cleaning pass into several stretches, leaving work on the far side.",
 "I worked on navigation and coverage in C++ and Python. The planner had to account for the width of the chassis when connecting cleaning passes around obstacles.",
 "I used React and Node.js to give the operator a live map and remote controls. WebSockets carried updates between the robot and the browser."],
 ["Profile","Sebastian Barrio Bejarano",
 "I'm a mechatronics engineer from Mexico. I led a RoboCup team as a teenager, studied at Tecnológico de Monterrey and TU Dresden, and received a DAAD-KOSPIE scholarship and a national CENEVAL award.",
 "At Siemens in Munich I worked on robotic assembly planning, computer vision and language models for industrial data. At Newsela, I work on production AI services, including model evaluation and deployment.",
 "I speak Spanish, English and German."],
 ["Contact","Get in touch.",
 "I'm interested in work that brings robotics, AI and physical systems together.",
 '<a href="mailto:sebastian.barrio.b@gmail.com">sebastian.barrio.b@gmail.com</a>',
 '<a href="https://www.linkedin.com/in/sebastian-barrio/">LinkedIn</a> &nbsp; &nbsp; <a href="https://github.com/papalino456">GitHub</a>']
]
function openSheet(n){
 let [name,title,a,b,c]=notes[n]
 $('#inside').innerHTML='<div class="mono">'+name+'</div><h2 id="sheetTitle">'+title+'</h2><p>'+a+'</p><p>'+b+'</p><p class="exhibit">'+c+'</p>'
 sheet.showModal();sheet.scrollTop=0
}
for(let b of all('[data-note]'))b.onclick=()=>openSheet(Number(b.dataset.note))
$('#profile').onclick=()=>openSheet(5);$('#contact').onclick=()=>openSheet(6)
$('#close').onclick=()=>sheet.close()
sheet.onclick=e=>{let r=sheet.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)sheet.close()}
sheet.onclose=()=>{prev=0;wake()}
const modes=[
 ['',0,''],
 ['Separation',91,'Separate the actuator along its axis. Drag to rotate.'],
 ['Reach',50,'Set the gripper reach to solve the joint angles.'],
 ['Scan',0,'Sweep the sensor through the arm. Drag to inspect the returns.'],
 ['',0,'Click the floor to detour. Continue to Intelligence to replay.']
]
const descriptions=['Drifting clusters of industrial components. Hover over a dot to see a similar part','Exploded planetary actuator','Four-axis robotic arm','LiDAR and scanned robot arm','RoboMop navigation floor']
let page=-1,progress=0,desired=0,running=!still.matches,autoScan=true,raf=0,prev=0,manual=null,engine,soft=false,sizeDirty=true,quality=1.58,slow=0
let w=1,h=1,aspect=1,pointer=null,cursor=null
const clamp=(n,a=0,b=1)=>Math.max(a,Math.min(n,b))
const space=story.space,cutaway=$('#cutaway')
let cutting=false
function release(){
 space.aim=null;space.hover=-1
}
function mode(){
 const opening=page===0
 $('.bench').classList.toggle('explorer',opening)
 $('#advance').hidden=!opening;$('.legend').hidden=opening
 slider.hidden=$('#caption').hidden=number.hidden=opening
 cutaway.hidden=current!==2
 cutaway.setAttribute('aria-pressed',String(cutting))
 cutaway.textContent=cutting?'Separation':'Cutaway'
 $('#caption').textContent=cutting?'Cutaway':modes[page][0]
}
cutaway.onclick=()=>{
 cutting=!cutting
 story.levels[0]=cutting?36:0
 mode();wake()
}
function pauseLabel(){
 let label=running?'Pause animation':'Play animation';play.setAttribute('aria-label',label);play.title=label
 $('#symbol').setAttribute('d',running?'M3 2h3v12H3zm7 0h3v12h-3z':'M3 1v14L14 8z')
}
// The introduction and the first project share Intelligence and the same live scene.
const chapterCount=links.length,loopAt=chapterCount+1
const title=$('#headline'),byline=$('#byline'),advance=$('#advance')
const setWord=letterpress($('#keyword'),$('#baseline'),$('#lettering'),still)
let current=-1,route=0
const pieces=[$('#lead'),$('#accent'),$('#tail')]
let lifts=[]
function layout(){
 return [...pieces,byline].map(el=>el.getBoundingClientRect())
}
function moveLines(before,opening){
 const after=layout(),first=opening?after:before,last=opening?before:after
 // Keep the moving italic word below the first row until it clears the g.
 const height=last[0].height
 lifts=[...pieces,byline].map((el,i)=>{
  const src=first[i],dst=last[i],end=after[i]
  const place=(box,offset)=>({
   offset,transform:'translate('+(box.left-end.left)+'px,'+(box.top-end.top)+'px) scale('+(box.height/end.height)+')'
  })
  let mid={...dst,left:dst.left,top:dst.top,height:dst.height}
  if(i===1)mid.top+=height*.96
  if(i===2)mid.top+=height*.95
  const frames=[place(src,0),place(mid,.57),place(dst,1)]
  return el.animate(frames,{duration:735,direction:opening?'reverse':'normal',easing:'cubic-bezier(.36,.06,.23,1)'})
 })
}
function typeset(n){
 const entry=articles[n],changeSize=(n===0)!==(current===0)
 const motion=current>=0&&changeSize&&!still.matches&&title.animate
 const before=motion&&layout()
 if(changeSize){for(let anim of lifts)anim.cancel();lifts=[]}
 book.classList.toggle('reading',n>0)
 byline.textContent=entry.dataset.label
 articles.forEach((el,k)=>{el.hidden=k!==n})
 setWord(n?entry.id:'intelligence')
 if(motion)moveLines(before,n===0)
 if(current>=0&&!still.matches&&entry.animate){
  entry.animate([{opacity:0,transform:'translateY(9px)'},{opacity:1,transform:'none'}],{duration:390,delay:changeSize?410:80,fill:'backwards',easing:'ease-out'})
 }
}
function activate(n){
 if(n===current)return
 const i=Math.max(0,n-1)
 if(i===3&&page!==-1&&autoScan)story.scanAmount=still.matches?1:0
 if(i===4){running=true;pauseLabel()}
 if(i===0&&still.matches){running=false;pauseLabel()}
 if(page!==i){story.angle=0;story.pitch=0}
 typeset(n)
 current=n;page=i
 if(n!==2){cutting=false;story.levels[0]=0}
 release()
 const chapter=Math.max(1,n)
 links.forEach((el,k)=>{
  if(k+1===chapter)el.setAttribute('aria-current','page')
  else el.removeAttribute('aria-current')
 })
 advance.textContent=n===0?'Explore my work':'Explore assembly'
 advance.dataset.page=String(n+1)
 const subject=descriptions[i]
 plate.setAttribute('aria-label',subject+(i===4?'. Use arrow keys to position a target and Enter to visit it.':'. Drag or use arrow keys to rotate. Space pauses motion. Home resets.'))
 mode();$('#pageNum').textContent='0'+chapter
 $('.bench').hidden=i===4;$('.mission').hidden=i!==4
 plate.classList.toggle('floor',i===4);out.hidden=i!==2
 if(i!==4)cursor=null
}
function wake(){if(!raf)raf=requestAnimationFrame(frame)}
const distance=()=>Math.max(1,document.documentElement.scrollHeight-innerHeight)
function follow(){
 if(manual||compact.matches)return
 let raw=clamp(scrollY/distance())*loopAt
 let whole=Math.floor(raw),u=raw-whole
 // Finish the first lift even if the reader stops after a small wheel tick.
 desired=whole===0?(scrollY>10?1:0):whole+clamp((u-.105)/.77)
 if(desired>1)release()
 wake()
}
function setScroll(n){window.scrollTo({top:compact.matches?0:n*distance()/loopAt,behavior:'instant'})}
function replay(){
 story.spin=0;story.angle=story.pitch=0;release();route=progress=desired=0;manual=null
 setScroll(0);activate(0);wake()
}
function go(n){
 if(n===0&&current===0){replay();return}
 release()
 if((n===0||n===1)&&current===chapterCount)n=loopAt
 const d=Math.abs(n-route)
 let duration=d<.01?0:Math.max(1.05,Math.min(3.8,d*.79))
 if(n<=1&&route<=1)duration=.38
 if((current<=1&&n===2)||(current===2&&n===1))duration=3.15
 if(current===4&&n===5)duration=2.94
 if(current===chapterCount&&n===loopAt)duration=2.46
 if(current===2&&n===3)duration=2.28
 const keepArt=compact.matches&&current===1&&n===2&&scrollY+innerHeight>=document.documentElement.scrollHeight-30
 manual={start:route,end:n,duration:still.matches?0:duration,time:0,keepArt};desired=n
 if(!keepArt)setScroll(n)
 wake()
}
all('[data-page]').forEach(l=>l.onclick=e=>{e.preventDefault();go(Number(l.dataset.page))})
window.addEventListener('scroll',follow,{passive:true})
window.addEventListener('pageshow',wake)
function interrupt(){if(manual&&!compact.matches){manual=null;follow()}}
window.addEventListener('wheel',interrupt,{passive:true})
// On narrow screens allow normal reading between distinct gestures.
let touchStart=null,lastWheel=-Infinity
function gesture(){
 if(!compact.matches||manual||sheet.open)return -1
 if(current===0)return 1
 if(current===1&&scrollY+innerHeight>=document.documentElement.scrollHeight-3)return 2
 return -1
}
window.addEventListener('touchstart',e=>{
 interrupt()
 touchStart=e.touches.length===1?{at:gesture(),point:e.touches[0]}:null
},{passive:true})
window.addEventListener('touchend',e=>{
 let a=touchStart?.point,n=touchStart?.at,b=e.changedTouches[0];touchStart=null
 if(!a||!b||Math.abs(a.clientX-b.clientX)>54)return
 if(n>0&&a.clientY-b.clientY>(n===1?28:66))go(n)
 else if(current===1&&scrollY<=0&&b.clientY-a.clientY>60)go(0)
},{passive:true})
window.addEventListener('wheel',e=>{
 let fresh=e.timeStamp-lastWheel>320;lastWheel=e.timeStamp
 if(!compact.matches||!fresh||e.ctrlKey||sheet.open)return
 if(e.deltaY>0&&gesture()>0)go(gesture())
 else if(e.deltaY<0&&current===1&&scrollY<=0)go(0)
},{passive:true})
window.addEventListener('resize',()=>{for(const a of lifts)a.cancel();lifts=[];sizeDirty=true;follow();wake()})
compact.addEventListener('change',()=>{
 const target=manual?manual.end:current
 manual=null;route=desired=target===loopAt?0:target
 setScroll(route);wake()
})
still.addEventListener('change',()=>{running=!still.matches;pauseLabel();wake()})
function setLevel(v){
 if(page===4||page===0)return
 story.levels[cutting?0:page]=v
 if(page===2)story.autoArm=false
 if(page===3){autoScan=false;story.scanAmount=v/100}
 wake()
}
function toggle(){if(page===4)return;running=!running;pauseLabel();wake()}
function reset(){
 if(page===4)return
 story.angle=story.pitch=0;story.levels[page]=modes[page][1]
 if(page===0){story.spin=0;release()}
 if(page===1){cutting=false;story.levels[0]=0;mode()}
 if(page===2)story.autoArm=true
 if(page===3){autoScan=true;story.scanAmount=0}
 running=!still.matches;pauseLabel();wake()
}
$('#reset').onclick=reset;play.onclick=toggle;slider.oninput=()=>setLevel(Number(slider.value))
$('#lidar').onchange=e=>{story.lidar=e.target.checked;wake()}
plate.onkeydown=e=>{
 if(page===4){
 if(!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Enter'].includes(e.key))return
 cursor=cursor||[story.nav.x,story.nav.z]
 cursor[0]=clamp(cursor[0]+(e.key==='ArrowLeft'?-.5:e.key==='ArrowRight'?.5:0),-8,8)
 cursor[1]=clamp(cursor[1]+(e.key==='ArrowUp'?-.5:e.key==='ArrowDown'?.5:0),-5.5,5.5)
 if(e.key==='Enter'){story.nav.click(...cursor);cursor=null}
 }else if(e.key==='Home')reset()
 else if(e.key===' ')toggle()
 else if(e.key.startsWith('Arrow')){story.angle+=e.key==='ArrowLeft'?.1:e.key==='ArrowRight'?-.1:0;story.pitch=clamp(story.pitch+(e.key==='ArrowUp'?.1:e.key==='ArrowDown'?-.1:0),-1.1,1)}
 else return
 e.preventDefault();wake()
}
plate.onpointerdown=e=>{
 if(!e.isPrimary||e.button!==0)return
 release();wake()
 let b=plate.getBoundingClientRect()
 pointer={id:e.pointerId,x:e.clientX,y:e.clientY,dx:story.angle,dy:story.pitch,cut:!gauge.hidden&&(e.target===gauge.firstElementChild||Math.abs(e.clientX-b.x-gauge.offsetLeft)<13)}
 plate.setPointerCapture(e.pointerId)
}
plate.onpointerleave=()=>{release();wake()}
plate.onpointermove=e=>{
 if(!manual&&!pointer&&page===0&&progress<.025&&e.pointerType==='mouse'){
 const b=plate.getBoundingClientRect()
 space.aim={x:e.clientX-b.left,y:e.clientY-b.top,fresh:true};wake()
 }
 if(!pointer||pointer.id!==e.pointerId||page===4)return
 if(Math.hypot(e.clientX-pointer.x,e.clientY-pointer.y)<5&&!pointer.dragged)return
 pointer.dragged=true;release()
 if(pointer.cut){let b=plate.getBoundingClientRect();setLevel(clamp(Math.round(100*(1-(e.clientX-b.x)/b.width)),0,100))}
 else{story.angle=pointer.dx-(e.clientX-pointer.x)*5/w;story.pitch=clamp(pointer.dy+(e.clientY-pointer.y)*2.6/h,-1.16,1.1)}
 wake()
}
plate.onpointerup=e=>{
 if(page===4&&pointer&&Math.hypot(e.clientX-pointer.x,e.clientY-pointer.y)<8&&Math.abs(progress-4)<.12){
 let b=plate.getBoundingClientRect()
 story.click((e.clientX-b.left)/b.width,(e.clientY-b.top)/b.height);cursor=null
 }
 pointer=null;wake()
}
plate.onlostpointercapture=()=>pointer=null
function usePress(){
 let next=document.createElement('canvas');next.id='model';next.setAttribute('aria-hidden','true');canvas.replaceWith(next);canvas=next;soft=true
 engine=press(canvas,story,camera);sizeDirty=true
}
function init(){
 try{engine=studio(canvas,story,camera)}catch(error){console.warn(error);usePress()}
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();usePress();wake()},{once:true})
}
function measure(){
 w=Math.max(1,plate.clientWidth);h=Math.max(1,plate.clientHeight);aspect=w/h
 engine.resize(w,h,Math.min(quality,Math.max(1.38,devicePixelRatio)));plot.resize(w,h,Math.min(2,Math.max(1.5,devicePixelRatio)));sizeDirty=false
}
function update(dt){
 if(manual){
  let m=manual;m.time+=dt;let f=m.duration?Math.min(1,m.time/m.duration):1
  route=m.start+(m.end-m.start)*(f*f*(3-2*f))
  if(f>=1){route=m.end;manual=null}
 }else{
  const gap=desired-route
  const speed=route<1&&desired<=1?7:route>=1&&route<1.62&&desired<=2.05?.61:1.38
  route=still.matches||Math.abs(gap)<.001?desired:route+clamp(gap*(1-Math.exp(-dt*10)),-dt*speed,dt*speed)
 }
 if(route>=loopAt-.001)replay()
 const previous=current
 progress=Math.max(0,route-1)
 const chapter=route<1&&desired>=1&&route>.035?1:Math.min(chapterCount,Math.round(route))
 activate(chapter)
 if(manual?.keepArt&&previous!==current)window.scrollTo({top:distance(),behavior:'instant'})
 if(running){
 if(autoScan&&progress>2.65&&progress<3.05)story.scanAmount=Math.min(1,story.scanAmount+dt/4.95)
 }
 if(still.matches&&autoScan&&page===3&&!running)story.scanAmount=1
 let r=story.compute(progress,running?dt:0,aspect)
 if(page===4){
 const n=r.nav
 $('#status').textContent=n.mode==='waypoints'?'Waypoint '+(n.index+1)+' / 3':n.mode==='detour'?'Visiting target':n.mode==='return'?'Resuming route':'Coverage cleaning'
 }else if(page!==0){
 let v=Math.round(page===3?r.scanU*100:page===2?(r.reach-8.9)/.076:story.levels[cutting?0:page])
 if(document.activeElement!==slider||page!==2||story.autoArm)slider.value=String(v)
 number.textContent=v+'%';slider.setAttribute('aria-valuetext',number.textContent)
 }
 if(page===2){out.querySelector('span').textContent='ELBOW';out.querySelector('b').textContent=Math.round(r.elbow*180/Math.PI)+'°'}
 plate.classList.toggle('vectors',!!r.cloud&&r.cloud.position<.86)
 gauge.hidden=mark.hidden=!(page===1&&cutting&&progress>.94&&progress<1.04)
 gauge.style.left=clamp(r.seam,.016,.98)*100+'%';mark.style.left=gauge.style.left
 let legend=cutting?'Drag the divider to look inside the actuator.':modes[page][2]

 if(page===3&&r.scanU>=.999)legend=r.sample.hits.toLocaleString('en-US')+' range returns. Drag to inspect the point cloud.'
 if(page===4&&cursor)legend='Target '+cursor.map(f=>f.toFixed(1)).join(', ')+' · Enter to visit'
 if($('#captionText').textContent!==legend)$('#captionText').textContent=legend
 book.style.setProperty('--folio',Math.min(100,Math.max(1,route)*100/chapterCount)+'%')
 if(r.real>0){
 try{engine.render(r)}catch(error){if(soft)throw error;console.warn(error);usePress();measure();engine.render(r)}
 }
 canvas.style.opacity=r.real;poster.hidden=true;plot.draw(r)
}
function frame(now){
 raf=0
 if(document.hidden||sheet.open)return
 let dt=prev?Math.min(.135,(now-prev)*.001):.016
 if(prev&&dt<(progress<.6?.014:.026)&&running&&!pointer){wake();return}
 prev=now
 if(!engine)init()
 if(sizeDirty)measure()
 update(dt)
 if(!soft&&dt>.055&&quality>1.1&&running&&++slow>=20){quality=1.05;sizeDirty=true}
 if(running||manual||Math.abs(desired-route)>.0001)wake()
}
document.addEventListener('visibilitychange',()=>{prev=0;wake()})
new ResizeObserver(()=>{sizeDirty=true;wake()}).observe(plate)
activate(0);pauseLabel();follow()
const initial=articles.findIndex(el=>el.id===location.hash.slice(1))
if(initial>0)go(initial)
wake()

