import {projectDetail,bindBlueprint} from './details.js'
import {journey} from './journey.js'
import {plotter} from './ink.js'
import {studio} from './studio.js'
import {letterpress} from './type.js'
import {press} from './press.js'

const $=s=>document.querySelector(s),all=s=>Array.from(document.querySelectorAll(s))
const book=$('#book'),plate=$('#plate'),slider=$('#slide'),sheet=$('#sheet'),tour=$('#tour')
let canvas=$('#model')
const articles=all('#writing article'),links=all('#chapters button'),still=matchMedia('(prefers-reduced-motion: reduce)')
const poster=$('#poster'),statusText=$('#status'),hint=$('#hint')
const story=journey(),camera=story.camera,plot=plotter($('#plot'),camera)
const notes=[
 ["Profile","Sebastian Barrio Bejarano",
 "I'm a mechatronics engineer from Mexico. I led a RoboCup team as a teenager, studied at Tecnológico de Monterrey and TU Dresden, and received a DAAD-KOSPIE scholarship and a national CENEVAL award.",
 "At Siemens in Munich, I planned assembly sequences in NX, standardized switchgear data and worked on computer vision. At Newsela, I work on production AI services, including model evaluation and deployment.",
 "I speak Spanish, English and German."],
 ["Contact","Get in touch.",
 "I'm interested in work that brings robotics, AI and physical systems together.",
 '<a href="mailto:sebastian.barrio.b@gmail.com">sebastian.barrio.b@gmail.com</a>',
 '<a href="https://www.linkedin.com/in/sebastian-barrio/">LinkedIn</a> &nbsp; &nbsp; <a href="https://github.com/SebBarrio">GitHub</a>']
]
function openSheet(n){
 sheet.classList.toggle('project-sheet',n<5)
 if(n<5){
  $('#inside').innerHTML=projectDetail(n)
  bindBlueprint($('#inside .blueprint'),still)
 }
 else{
 let [name,title,a,b,c]=notes[n-5]
 $('#inside').innerHTML='<div class="mono">'+name+'</div><h2 id="sheetTitle">'+title+'</h2><p>'+a+'</p><p>'+b+'</p><p class="exhibit">'+c+'</p>'
 }
 sheet.showModal();sheet.scrollTop=0
}
for(let b of all('[data-note]'))b.onclick=()=>openSheet(Number(b.dataset.note))
$('#profile').onclick=()=>openSheet(5);$('#contact').onclick=$('#cv-contact').onclick=()=>openSheet(6)
$('#close').onclick=()=>sheet.close()
sheet.onclick=e=>{
 // A keyboard click on the fold can have coordinates (0, 0).
 if(e.target!==sheet)return
 const r=sheet.getBoundingClientRect()
 if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)sheet.close()
}
sheet.onclose=()=>{prev=0;wake()}
const descriptions=['Clusters of synthetic engineering attributes. Hover over a dot to compare two labels','Illustrative exploded view of a planetary actuator','Four-axis robotic arm','LiDAR and scanned robot arm','RoboMop navigation floor']
let page=-1,progress=0,desired=0,running=!still.matches,raf=0,prev=0,manual=null,engine,soft=false,sizeDirty=true,quality=1.58,slow=0
let w=1,h=1,aspect=1,pointer=null,cursor=null
const clamp=(n,a=0,b=1)=>Math.max(a,Math.min(n,b))
const space=story.space
function release(){
 space.aim=null;space.hover=-1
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
 const intro=articles[0],keepIntro=n<=1&&current<=1
 const before=motion&&layout()
 const previousTop=motion&&keepIntro?intro.getBoundingClientRect().top:0
 if(changeSize){for(let anim of lifts)anim.cancel();lifts=[]}
 book.classList.toggle('reading',n>0)
 book.classList.toggle('matching',n===1)
 byline.textContent=entry.dataset.label
 articles.forEach((el,k)=>{el.hidden=k===0?n>1:k!==n})
 setWord(n?entry.id:'intelligence')
 if(motion){
  moveLines(before,n===0)
  if(keepIntro){
   const delta=previousTop-intro.getBoundingClientRect().top
   lifts.push(intro.animate([{transform:'translateY('+delta+'px)'},{transform:'none'}],
     {duration:735,easing:n===0?'cubic-bezier(.77,0,.64,.94)':'cubic-bezier(.36,.06,.23,1)'}))
  }
 }
 if(current>=0&&!still.matches&&entry.animate&&n!==0){
  entry.animate([{opacity:0,transform:'translateY(9px)'},{opacity:1,transform:'none'}],{duration:390,delay:changeSize?470:70,fill:'backwards',easing:'ease-out'})
 }
}
function activate(n){
 if(n===current)return
 const i=Math.max(0,n-1)
 if(i===3)story.scanAmount=still.matches?1:0
 if(page!==i){story.angle=0;story.pitch=0}
 typeset(n)
 current=n;page=i
 release()
 const chapter=Math.max(1,n)
 links.forEach((el,k)=>{
  if(k+1===chapter)el.setAttribute('aria-current','page')
  else el.removeAttribute('aria-current')
 })
 advance.hidden=i!==0
 advance.textContent=n===0?'Explore my work':'Explore assembly'
 advance.dataset.page=String(n+1)
 slider.hidden=$('#caption').hidden=i!==1
 statusText.hidden=hint.hidden=i!==4
 plate.setAttribute('aria-label',descriptions[i]+(i===4?'. Use arrow keys to position a target and Enter to visit it.':'. Drag or use arrow keys to rotate.')+' Space pauses or resumes animation.')
 $('#pageNum').textContent='0'+chapter
 plate.classList.toggle('floor',i===4)
 if(i!==4)cursor=null
}
function wake(){if(!raf)raf=requestAnimationFrame(frame)}
// Each reading step spans one small viewport. After the fifth chapter
// the sticky book releases and the résumé scrolls in ordinary document flow.
const unit=()=>tour.offsetHeight/(chapterCount+1.55)
function follow(){
 if(manual)return
 const raw=Math.min(chapterCount,Math.max(0,scrollY/unit()))
 const whole=Math.floor(raw),u=raw-whole
 desired=whole===0?(scrollY>10?1:0):whole+clamp((u-.105)/.77)
 if(desired>1)release()
 wake()
}
function setScroll(n){window.scrollTo({top:n*unit(),behavior:'instant'})}
function replay(){
 story.spin=0;story.angle=story.pitch=0;release();route=progress=desired=0;manual=null
 setScroll(0);activate(0);wake()
}
function go(n){
 release()
 if(n===0&&(current===0||scrollY>=tour.offsetHeight-innerHeight/2)){
  replay()
  $('.signature').focus({preventScroll:true})
  return
 }
 if((n===0||n===1)&&current===chapterCount)n=loopAt
 const d=Math.abs(n-route)
 let duration=d<.01?0:Math.max(1.05,Math.min(3.8,d*.79))
 if(n<=1&&route<=1)duration=.38
 if((current<=1&&n===2)||(current===2&&n===1))duration=3.15
 if(current===4&&n===5)duration=2.94
 if(current===chapterCount&&n===loopAt)duration=2.46
 if(current===2&&n===3)duration=2.28
 manual={start:route,end:n,duration:still.matches?0:duration,time:0};desired=n
 // The dissolve belongs only to an intentional return from Motion.
 setScroll(Math.min(n,chapterCount))
 wake()
}
all('[data-page]').forEach(l=>l.onclick=e=>{e.preventDefault();go(Number(l.dataset.page))})
$('#experience-link').onclick=e=>{
 e.preventDefault()
 manual=null
 route=desired=chapterCount
 const resume=$('#experience')
 resume.scrollIntoView({block:'start'})
 resume.focus({preventScroll:true})
 wake()
}
window.addEventListener('scroll',follow,{passive:true})
window.addEventListener('pageshow',follow)
function interrupt(){if(manual){manual=null;follow()}}
window.addEventListener('wheel',interrupt,{passive:true})
window.addEventListener('touchstart',interrupt,{passive:true})
window.addEventListener('resize',()=>{for(const a of lifts)a.cancel();lifts=[];sizeDirty=true;follow();wake()})
// Let short displays scroll the excess height before pinning each spread.
const pin=()=>{
 const top=Math.min(0,innerHeight-book.offsetHeight)
 book.style.setProperty('--pin',top+'px')
}
new ResizeObserver(pin).observe(book)
window.addEventListener('resize',pin)
pin()
still.addEventListener('change',()=>{running=!still.matches;wake()})
slider.oninput=()=>{story.separation=Number(slider.value);wake()}
plate.onkeydown=e=>{
 if(e.key===' '){running=!running}
 else if(page===4){
 if(!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Enter'].includes(e.key))return
 cursor=cursor||[story.nav.x,story.nav.z]
 cursor[0]=clamp(cursor[0]+(e.key==='ArrowLeft'?-.5:e.key==='ArrowRight'?.5:0),-8,8)
 cursor[1]=clamp(cursor[1]+(e.key==='ArrowUp'?-.5:e.key==='ArrowDown'?.5:0),-5.5,5.5)
 if(e.key==='Enter'){story.nav.click(...cursor);cursor=null;running=true}
 }else if(e.key==='Home'){story.angle=story.pitch=0}
 else if(e.key.startsWith('Arrow')){story.angle+=e.key==='ArrowLeft'?.1:e.key==='ArrowRight'?-.1:0;story.pitch=clamp(story.pitch+(e.key==='ArrowUp'?.1:e.key==='ArrowDown'?-.1:0),-1.1,1)}
 else return
 e.preventDefault();wake()
}
plate.onpointerdown=e=>{
 if(!e.isPrimary||e.button!==0)return
 release();wake()
 pointer={id:e.pointerId,x:e.clientX,y:e.clientY,dx:story.angle,dy:story.pitch}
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
 story.angle=pointer.dx-(e.clientX-pointer.x)*5/w;story.pitch=clamp(pointer.dy+(e.clientY-pointer.y)*2.6/h,-1.16,1.1)
 wake()
}
plate.onpointerup=e=>{
 if(page===4&&pointer&&Math.hypot(e.clientX-pointer.x,e.clientY-pointer.y)<8&&Math.abs(progress-4)<.12){
 let b=plate.getBoundingClientRect()
 story.click((e.clientX-b.left)/b.width,(e.clientY-b.top)/b.height);cursor=null;running=true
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
 progress=Math.max(0,route-1)
 const chapter=route<1&&desired>=1&&route>.035?1:Math.min(chapterCount,Math.round(route))
 activate(chapter)
 if(running&&progress>2.65&&progress<3.05)story.scanAmount=Math.min(1,story.scanAmount+dt/4.95)
 if(still.matches&&page===3&&!running)story.scanAmount=1
 let r=story.compute(progress,running?dt:0,aspect)
 if(page===4){
 const n=r.nav
 const label=n.mode==='waypoints'?'Waypoint '+(n.index+1)+' / 3':n.mode==='detour'?'Visiting target':n.mode==='return'?'Resuming route':'Coverage cleaning'
 if(statusText.textContent!==label)statusText.textContent=label
 const tip=cursor?'Target '+cursor.map(f=>f.toFixed(1)).join(', ')+' · Enter to visit':'Select a point on the floor'
 if(hint.textContent!==tip)hint.textContent=tip
 }
 plate.classList.toggle('vectors',!!r.cloud&&r.cloud.position<.86)
 book.style.setProperty('--folio',Math.min(100,Math.max(1,route)*100/chapterCount)+'%')
 if(r.real>0){
 try{engine.render(r)}catch(error){if(soft)throw error;console.warn(error);usePress();measure();engine.render(r)}
 }
 canvas.style.opacity=r.real;poster.hidden=true;plot.draw(r)
}
let visible=true
if('IntersectionObserver' in window){
 new IntersectionObserver(([entry])=>{
  visible=entry.isIntersecting
  if(visible){prev=0;follow();wake()}
 }).observe(book)
}
function frame(now){
 raf=0
 if(document.hidden||sheet.open||!visible)return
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
activate(0);follow()
const initial=articles.findIndex(el=>el.id===location.hash.slice(1))
if(initial>0)go(initial)
wake()

