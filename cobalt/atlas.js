// Affinity and Afterimage share one deterministic set of 3D trajectories.
// The camera, gear layer and final actuator use the same world coordinates.
export function affinity(ctx){
 const TAU=Math.PI*2,N=67000
 let seed=7741
 const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 const norm=()=>Math.sqrt(-2*Math.log(1-rnd()))*Math.cos(rnd()*TAU)
 const data=new Float32Array(N*10)
 for(let i=0;i<N;i++)data.set([rnd(),rnd(),norm(),norm(),norm(),norm(),rnd(),rnd(),rnd(),rnd()],10*i)
 const table=new Float32Array(32768)
 for(let i=0;i<table.length;i++)table[i]=Math.sin(i*TAU/table.length)
 const sin=a=>table[(a*5215.189175|0)&32767],cos=a=>table[((a*5215.189175|0)+8192)&32767]
 const mix=(a,b,t)=>a+(b-a)*t
 const smooth=v=>v<=0?0:v>=1?1:v*v*(3-2*v)
 const anchor=[[-191,67,-35],[-121,-116,90],[105,-155,-90],[158,73,83],[21,145,49],[-47,6,-90]]
 const next=[5,2,3,4,0,2]
 const A=Math.cos(.73),B=Math.sin(.73),C=Math.cos(.478),D=Math.sin(.478)
 // Local flow coordinates are authored in the opening camera's basis.
 function draw(state,w,h,s,buf,rgba,xa,xb,xc,xd,ya,yb,yc,yd){
 const {t,space,cloud}=state,{source,position:f,opacity,echo}=cloud
 const {count,verts}=source,b=echo?.verts
 const size=Math.min(w,h)/710,density=Math.min(2.1,Math.max(.65,size))
 const time=t/16,theta=time*TAU
 const az=sin(theta)*.239-.11,el=.132*cos(theta),caz=cos(az),saz=sin(az),cel=cos(el),sel=sin(el)
 const centers=anchor.map(([x,y,z],i)=>[x+27*sin(theta+i*2),y+32*cos(theta+i*1.61),z+44*sin(i-theta)])
 const spreads=centers.map((_,k)=>23+10*sin(theta+k*2.66))
 const bends=centers.map((_,k)=>21+21*cos(theta+k*1.37)+18*sin(2*theta+k))
 const wind=sin(theta)*1.3+2.3
 const enter=echo?f:0
 const clear=smooth((enter-.235)/.285)
 const wash=1.02-1.24*clear+.18*sin(theta)
 // Basis times view/projection. Avoid allocating a vector for each particle.
 const xx=(xa*A-xc*B)/59,xy=(xa*B*D-xb*C+xc*A*D)/59,xz=(xa*B*C+xb*D+xc*A*C)/59
 const yx=(ya*A-yc*B)/59,yy=(ya*B*D-yb*C+yc*A*D)/59,yz=(ya*B*C+yb*D+yc*A*C)/59
 const marks=space.hits
 function stamp(k,a){
 let old=rgba[k]>>>24
 rgba[k]=((old+(255-old)*Math.min(1,a)+.5)<<24)|0x00c02b09
 }
 rgba.fill(0)
 for(let i=0;i<count+marks.length;i++){
 const record=i>=count?space.records[i-count]:null
 const m=record?record.id*10:i*10
 const p=data[m],q=data[m+1],ax=data[m+2],ay=data[m+3],az1=data[m+4],sw=data[m+5],u=data[m+6],v=data[m+7],j=data[m+8],s0=data[m+9]
 const index=i*3
 const join=echo?smooth((f-.53-.1*q)/.24):smooth((f-.08-.15*q)/.61)
 const gather=echo?smooth((f-.15*p)/.30):0
 let px=0,py=0,depth=1
 if(record||gather<1&&join<1){
 const k=record?record.cluster:i%6,l=next[k]
 const a=centers[k],d=centers[l]
 // The semantic records stay around their own centroid while the smaller
 // particles travel along curved paths between changing neighborhoods.
 const travel=p+time*(i%13===0?2:1)
 const run=1-Math.abs(1-((travel+((i>>1)&1))%2))
 const flow=record?.034*sin(theta+q*TAU):run-.143*sin(TAU*run)
 const r=flow*(1-flow)*4,beta=sw*.63+q*TAU,dir=k%2===1?1:-1
 let spread=(.28+v*v*1.37)*spreads[k]*(1-.59*r)
 if(j<.13)spread*=3.2
 if(record)spread=30+11*sin(theta+q*TAU)
 let x=mix(a[0],d[0],flow)+r*(bends[k]+23*cos(beta+flow*3))*dir+spread*ax
 let y=mix(a[1],d[1],flow)+r*(53+18*sin(beta+flow*4))*dir+spread*ay
 let z=mix(a[2],d[2],flow)+r*(bends[k]+29*cos(beta))+spread*az1
 x+=27*sin(y*.018+z*.012+wind)+9*sin(z*.055+theta+x*.014)+5*cos(y*.032+theta)
 y+=24*sin(z*.015+x*.018+theta)+12*cos(x*.029-theta+z*.025)
 z+=23*cos(x*.016+theta+y*.009)
 let dx=x*caz+z*saz,dz=z*caz-x*saz,dy=y*cel-dz*sel
 dz=dz*cel+y*sel
 depth=1/(1-dz/1280)
 px=(dx*xx+dy*xy+dz*xz)*depth+xd
 py=(dx*yx+dy*yy+dz*yz)*depth+yd
 }
 if(record){
 const mark=marks[record.id];mark.x=px/s;mark.y=py/s
 continue
 }
 if(gather>0&&join<1){
 // A broad moving band of coherent noise leaves part of each race and
 // gear visible. Turning the page clears it from one side to the other.
 let x=b[index],y=b[index+1],z=b[index+2]
 const c=sin(x*.814+y*.592-theta+z*1.036)+.44*cos(theta+y*1.70-x*1.04)
 const loose=(j<.09?1.83:j<.32?.78:.012)+smooth(c+(p-.5)*.47+wash-1.03)
 const dust=loose*(q*q*.82+.06)
 x+=dust*ax*.54+loose*(.73*sin(y*1.04+theta)+.32*cos(z*3.63-theta)+.12*cos(y*3.92+theta))
 y+=dust*ay*.62+loose*(.89*cos(x*1.11+theta)+.23*sin(x*2.81+z*1.63)+.12*sin(x*3.63-theta))
 z+=dust*az1*.89+loose*.84*sin(y*1.18+theta)
 const lift=4*gather*(1-gather)
 px=mix(px,x*xa+y*xb+z*xc+xd,gather)+lift*size*(32*ay+40*sin(p*TAU))
 py=mix(py,x*ya+y*yb+z*yc+yd,gather)+lift*size*(32*ax+40*cos(q*TAU))
 depth=mix(depth,1,gather)
 }
 if(join>0){
 const x=verts[index],y=verts[index+1],z=verts[index+2]
 px=mix(px,x*xa+y*xb+z*xc+xd,join)
 py=mix(py,x*ya+y*yb+z*yc+yd,join)
 }
 let xi=Math.floor(px),yi=Math.floor(py)
 if(xi<2||yi<2||xi>=w-3||yi>=h-3)continue
 const edge=Math.min(px,py,w-px,h-py)
 const fade=smooth(edge/(Math.min(w,h)*.105))
 const alpha=opacity*fade*(.095+u*u*u*u*u*1.63)*depth*depth*density*(j<.13?.68:1)
 const x0=px-xi,y0=py-yi,address=xi+yi*w
 const top=alpha*(1-y0),bottom=alpha*y0
 stamp(address,top*(1-x0));stamp(address+1,top*x0)
 stamp(address+w,bottom*(1-x0));stamp(address+w+1,bottom*x0)
 const extra=(.28+s0*s0*.86+Math.max(0,depth-1))*density-.77
 if(extra>0){
 const e=extra*.47*alpha
 stamp(address-1,e*(1-x0));stamp(address+2,e*x0)
 stamp(address+w-1,e*(1-x0));stamp(address+w+2,e*x0)
 stamp(address-w,e*(1-y0));stamp(address-w+1,e*(1-y0))
 stamp(address+w*2,e*y0);stamp(address+w*2+1,e*y0)
 }
 }
 ctx.putImageData(buf,0,0)
 const strength=1-smooth(f/.29)
 if(strength>0)connections(space,w/s,h/s,s,strength,theta)
 }
 function connections(space,w,h,s,strength,theta){
 const {records,hits,aim}=space
 let closest=-1,best=18
 if(aim&&strength>.99){
 if(aim.fresh)for(let p of hits){
 const d=Math.hypot(aim.x-p.x,aim.y-p.y)
 if(d<best){best=d;closest=p.id}
 }
 aim.fresh=false
 // A little hysteresis keeps a moving point legible while hovered.
 if(space.hover>=0){
 const last=hits[space.hover]
 if(Math.hypot(last.x-aim.x,last.y-aim.y)<26)closest=space.hover
 }
 }
 space.hover=closest
 const selected=records[closest],pair=selected?.closest.id
 const blue='#092cb9',paper='#fbfaf6',unit=Math.min(w,h)/560
 ctx.save();ctx.scale(s,s);ctx.strokeStyle=blue;ctx.fillStyle=blue
 for(let a of hits){
 const rec=records[a.id]
 for(let n of rec.neighbors.slice(0,4)){
 if(n.id<a.id&&n.neighbors.slice(0,4).includes(rec))continue
 let b=hits[n.id],len=Math.hypot(a.x-b.x,a.y-b.y)
 const intensity=1-smooth((len/unit-28)/92)
 const active=(a.id===closest&&n.id===pair)||(a.id===pair&&n.id===closest)
 if(!intensity&&!active)continue
 ctx.lineWidth=active?1.1:.74
 ctx.globalAlpha=strength*(active?.9:intensity*(.21+.10*sin(theta*2+a.id)))
 ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke()
 }
 }
 for(let p of hits){
 let active=p.id===closest||p.id===pair
 let amount=.5+.5*cos(theta*2+p.id*.81)
 ctx.globalAlpha=strength*(active?1:.43+.52*amount)
 ctx.lineWidth=active?1.8:1;ctx.strokeStyle=paper
 ctx.beginPath();ctx.arc(p.x,p.y,active?4.3:Math.max(1.45,Math.min(3.5,unit*(1.65+amount*.98))),0,TAU)
 ctx.fill();ctx.stroke()
 }
 if(selected){
 const p=hits[closest],text=selected.name,sub=selected.closest.name
 ctx.font='13px Inter, Arial, sans-serif'
 const width=Math.max(ctx.measureText(text).width,ctx.measureText(sub).width+17)+20
 const x=Math.max(5,Math.min(w-width-5,p.x+16)),y=p.y<67?p.y+19:p.y-64
 ctx.globalAlpha=.95;ctx.fillStyle=paper;ctx.fillRect(x,y,width,49)
 ctx.globalAlpha=1;ctx.fillStyle='#091d6d';ctx.textBaseline='middle'
 ctx.fillText(text,x+10,y+15);ctx.fillStyle=blue
 ctx.fillText('\u2248 '+sub,x+10,y+34)
 }
 ctx.restore()
 }
 return draw
}
