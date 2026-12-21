import {affinity} from './atlas.js'
import * as T from './three.js'
// Project actual world-space samples and paths into a transparent ink layer.
export function plotter(canvas,camera){
 const ctx=canvas.getContext('2d'),vp=new T.Matrix4()
 const particles=affinity(ctx)
 let w,h,s,buf,rgba
 function resize(width,height,dpr){
 s=Math.min(2,dpr);w=canvas.width=Math.round(width*s);h=canvas.height=Math.round(height*s)
 buf=ctx.createImageData(w,h);rgba=new Uint32Array(buf.data.buffer)
 }
 function draw(state){
 ctx.clearRect(0,0,w,h)
 if(!state.cloud&&!state.wide&&state.scanU<=0)return
 let a=vp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).elements
 let xa=a[0]*w/2,xb=a[4]*w/2,xc=a[8]*w/2,xd=(a[12]+1)*w/2
 let ya=-a[1]*h/2,yb=-a[5]*h/2,yc=-a[9]*h/2,yd=(1-a[13])*h/2
 function screen(x,y,z){return [x*xa+y*xb+z*xc+xd,x*ya+y*yb+z*yc+yd]}
 function line(pts,c,width=1,fill=false){
 if(!pts.length)return
 ctx.beginPath();ctx.moveTo(...pts[0]);for(let i=1;i<pts.length;i++)ctx.lineTo(...pts[i])
 if(fill){ctx.closePath();ctx.fillStyle=c;ctx.fill()}else{ctx.strokeStyle=c;ctx.lineWidth=width*s;ctx.stroke()}
 }
 function ink(x,y,z,strength,radius){
 let u=Math.floor(x*xa+y*xb+z*xc+xd),v=Math.floor(x*ya+y*yb+z*yc+yd)
 if(u<1||u>=w-2||v<1||v>=h-2)return
 let t=v*w+u
 for(let j=0;j<radius;j++){
 let address=t+(j%2)+(j>>1)*w
 let old=rgba[address]>>>24
 rgba[address]=((old+(255-old)*Math.min(1,strength))<<24)|0x00c3280b
 }
 }
 if(state.cloud)particles(state,w,h,s,buf,rgba,xa,xb,xc,xd,ya,yb,yc,yd)
 if(state.scanU>0&&!state.station&&state.focus<.99){
 const {pts,origin:O,forward:F}=state.sample,q=state.plane
 rgba.fill(0)
 let fanEnd=[],decay=(1-state.focus)**2
 for(let i=0;i<pts.length;i+=4){
 let diff=q-pts[i+3];if(diff<0)break
 let x=pts[i],y=pts[i+1],z=pts[i+2]
 ink(x,y,z,decay*(.51+Math.max(0,.47-diff*7)),s>1.5?4:2)
 if(diff<.038&&i%24===0)fanEnd.push(screen(x,y,z))
 }
 ctx.putImageData(buf,0,0)
 if(state.scanU<.993){
 let o=screen(O.x,O.y,O.z)
 let u=F.x*15,v=F.z*15
 let left=screen(O.x+u-F.z*9,O.y+15*q,O.z+v+F.x*9),right=screen(O.x+u+F.z*9,O.y+15*q,O.z+v-F.x*9)
 let g=ctx.createLinearGradient(...o,(left[0]+right[0])/2,(left[1]+right[1])/2)
 g.addColorStop(0,'rgba(0,45,230,.32)');g.addColorStop(1,'rgba(24,96,255,.027)')
 line([o,left,right],g,1,true)
 for(let j=0;j<fanEnd.length;j+=Math.max(1,Math.floor(fanEnd.length/34)))line([o,fanEnd[j]],'#073eff38',.8)
 for(let p of fanEnd){ctx.fillStyle='#174fff';ctx.fillRect(...p,2*s,1.7*s)}
 }
 }
 if(state.wide>.62){
 let n=state.nav,plan=(p,l=.029)=>screen(p[0],l,p[1]),unit=h/state.span
 ctx.globalAlpha=Math.min(1,(state.wide-.62)/.36);ctx.lineCap='round';ctx.lineJoin='round'
 // Cleared lanes and accumulated obstacle returns remain after the live beams are hidden.
 if(n.cleaned.length){
 line(n.cleaned.map(p=>plan(p)),'rgba(22,65,211,.134)',1.31*unit/s)
 line(n.cleaned.map(p=>plan(p)),'rgba(22,65,211,.42)',.82)
 }
 ctx.fillStyle='#0d2ecd80'
 for(let i=0;i<n.grid.length;i++)if(n.grid[i]===2){
 let xy=screen(i%73/4-9,.03,Math.floor(i/73)/4-6.5);ctx.fillRect(...xy,1.75*s,1.75*s)
 }
 let from=screen(n.x,2.035,n.z)
 if(state.lidar){
 for(let i=0;i<n.beams.length;i++){
 const pt=plan(n.beams[i],1.97),before=plan(n.beams[(i+1)%n.beams.length],1.97)
 if(i%3===0)line([from,pt],'#0d48ea32',.72)
 if(i%120===Math.floor((state.t*45)%120))line([from,pt,before],'#0d48ea48',1,true)
 ctx.fillStyle='#083ae9ab';ctx.fillRect(...pt,1.7*s,1.7*s)
 }
 }
 let route=n.route.map(p=>plan(p)),color='#0b30c2'
 if(route.length){
 let [u,v]=plan([n.x,n.z]),dx=route[0][0]-u,dy=route[0][1]-v,len=Math.hypot(dx,dy)
 if(len>unit)route.unshift([u+dx*unit/len,v+dy*unit/len])
 ctx.setLineDash([4*s,4*s]);line(route,color,1.55);ctx.setLineDash([])
 }
 function target(q,large){
 let [x,y]=plan(q),size=(large?.35:.19)*unit
 ctx.beginPath();ctx.ellipse(x,y,size,.78*size,0,0,2*Math.PI);ctx.fillStyle=large?'#f9f9f3c6':'#f9f9f399';ctx.fill();ctx.strokeStyle=color;ctx.lineWidth=1.4*s;ctx.stroke()
 ctx.beginPath();ctx.arc(x,y,2.1*s,0,2*Math.PI);ctx.fillStyle=color;ctx.fill()
 }
 if(n.mode==='waypoints')for(let j=n.index;j<3;j++)target(n.finish[j],n.index===j)
 if(n.detour)target(n.detour,true)
 ctx.globalAlpha=1
 }
 }
 return {resize,draw}
}

