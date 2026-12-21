// Coordinates in the floor plane. Clearance includes a full in-place turn.
export function navigation(){
 const H=6.5,W=9,R=1.54,step=.25,blocks=[[-3.6,-1.74,1.08,1.01],[1.1,1.94,.93,1.05],[5.3,-2.45,.76,.74]]
 const finish=[[-.5,-4.65],[7,-.28],[7,4.5]]
 const sat=(n,a,b)=>Math.max(a,Math.min(b,n)),dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])
 function clear(x,z){
 if(Math.abs(x)>W-R||Math.abs(z)>H-R)return false
 for(let [u,v,a,b] of blocks)if(Math.hypot(Math.max(0,Math.abs(x-u)-a),Math.max(0,Math.abs(z-v)-b))<R)return false
 return true
 }
 function visible(p,q){
 let n=Math.ceil(dist(p,q)/.074)
 for(let i=1;i<=n;i++)if(!clear(p[0]+(q[0]-p[0])*i/n,p[1]+(q[1]-p[1])*i/n))return false
 return true
 }
 const cols=W*2/step+1,rows=H*2/step+1,valid=[],positions=[],edges=[]
 for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
 let x=i*step-W,z=j*step-H,n=positions.length
 positions.push([x,z]);edges.push([]);if(clear(x,z))valid.push(n)
 }
 let ok=new Set(valid)
 for(let n of valid)for(let k of [1,-1,cols,-cols,cols+1,cols-1,-cols-1,1-cols])if(ok.has(n+k)&&visible(positions[n],positions[n+k]))edges[n].push(n+k)
 function nearest(p){
 let near=0,low=Infinity
 for(let n of valid){
 let d=(positions[n][0]-p[0])**2+(positions[n][1]-p[1])**2
 if(d<low&&visible(p,positions[n])){near=n;low=d}
 }
 return low<Infinity?near:-1
 }
 function plan(a,b){
 if(!clear(...b))return null
 if(visible(a,b))return [b]
 let s=nearest(a),end=nearest(b);if(s<0||end<0)return null
 let g=new Float64Array(positions.length).fill(Infinity),f=g.slice(),prev=new Int32Array(g.length).fill(-1),open=new Set([s])
 g[s]=0;f[s]=dist(a,b)
 while(open.size){
 let u=-1
 for(let v of open)if(u<0||f[v]<f[u])u=v
 if(u===end){
 let nodes=[b]
 for(let j=u;j!==-1;j=prev[j])nodes.unshift(positions[j])
 let route=[],p=a
 for(let i=0;i<nodes.length;){
 let j=nodes.length-1;while(j>i&&!visible(p,nodes[j]))j--
 p=nodes[j];route.push(p);i=j+1
 }
 return route
 }
 open.delete(u)
 for(let v of edges[u]){
 let d=g[u]+dist(positions[u],positions[v])
 if(d<g[v]){g[v]=d;prev[v]=u;f[v]=d+dist(positions[v],b);open.add(v)}
 }
 }
 return null
 }
 // Boustrophedon sweeps. Split each row at inflated obstacles.
 const sweeps=[]
 for(let row=0;row<8;row++){
 let z=4.75-row*1.35,segment=[]
 for(let i=0;i<=58;i++){
 let x=(row%2?1:-1)*(7.25-i*.25)
 if(clear(x,z))segment.push([x,z])
 if((i===58||!clear(x,z))&&segment.length){sweeps.push(segment[0]);if(segment.length>1)sweeps.push(segment.at(-1));segment=[]}
 }
 }
 const nav={x:-6.55,z:4.45,angle:Math.PI/2,left:0,right:0,index:0,passes:0,mode:'waypoints',cleaned:[],route:[],detour:null,blocks,W,H,R,finish,plan,clear,sweeps,visible,ray,click,tick,grid:new Uint8Array(73*53),beams:[],distance:0,turn:0}
 let pause=0,scanTime=1,restore=null,lastClean=null,revision=0
 const pos=()=>[nav.x,nav.z]
 function next(){
 let target=nav.mode==='waypoints'?finish[nav.index]:sweeps[nav.index]
 let result=plan(pos(),target)
 if(!result)throw Error('Disconnected coverage lane '+nav.index)
 nav.route=result
 }
 function click(x,z){
 if(Math.abs(x)>W||Math.abs(z)>H)return false
 let target=[x,z]
 if(!clear(x,z)){
 let id=valid.reduce((a,b)=>dist(target,positions[a])<dist(target,positions[b])?a:b)
 target=positions[id]
 }
 let p=plan(pos(),target);if(!p)return false
 if(!restore)restore={point:pos(),tail:nav.route.slice(),mode:nav.mode}
 nav.route=p;nav.mode='detour';nav.detour=target;pause=0;lastClean=null
 return true
 }
 function arrival(){
 if(nav.route.length)return
 pause=.13
 if(nav.mode==='detour'){
 nav.mode='return';nav.route=plan(pos(),restore.point);pause=.57;nav.detour=null
 }else if(nav.mode==='return'){
 nav.mode=restore.mode;nav.route=restore.tail;restore=null
 }else{
 nav.index++
 if(nav.mode==='waypoints'){
 pause=.34
 if(nav.index===finish.length){nav.index=0;nav.mode='cleaning'}
 }else if(nav.index===sweeps.length){nav.index=0;nav.passes++;nav.cleaned=[];lastClean=null}
 next()
 }
 }
 function ray(x,z,dx,dz){
 let length=Math.min((Math.sign(dx||1)*W-x)/(dx||1e-10),(Math.sign(dz||1)*H-z)/(dz||1e-10))
 for(let [cx,cz,u,v] of blocks){
 let x1=(cx-u-x)/(dx||1e-10),x2=(cx+u-x)/(dx||1e-10),z1=(cz-v-z)/(dz||1e-10),z2=(cz+v-z)/(dz||1e-10)
 let enter=Math.max(Math.min(x1,x2),Math.min(z1,z2))
 if(enter>=0&&enter<=Math.min(Math.max(x1,x2),Math.max(z1,z2)))length=Math.min(length,enter)
 }
 return [x+dx*length,z+dz*length]
 }
 function scan(){
 nav.beams.length=0
 for(let j=0;j<120;j++){
 let a=j*Math.PI/60+nav.angle,dx=Math.cos(a),dz=Math.sin(a),q=ray(nav.x,nav.z,dx,dz)
 nav.beams.push(q)
 let len=dist(q,pos())
 for(let r=0;r<len-.16;r+=.17){let id=Math.round((nav.z+dz*r+H)*4)*cols+Math.round((nav.x+dx*r+W)*4);if(!nav.grid[id])nav.grid[id]=1}
 nav.grid[Math.round((q[1]+H)*4)*cols+Math.round((q[0]+W)*4)]=2
 }
 nav.revision=++revision
 }
 function tick(dt){
 let time=dt
 while(time>1e-8){
 let h=Math.min(time,1/60);time-=h
 if(pause>0){pause-=h;continue}
 let target=nav.route[0]
 if(!target){arrival();continue}
 let delta=dist(pos(),target)
 if(delta<.0001){nav.route.shift();arrival();continue}
 let err=Math.atan2(nav.z-target[1],target[0]-nav.x)-nav.angle
 err=Math.atan2(Math.sin(err),Math.cos(err))
 let turn=sat(err,-2.64*h,2.64*h),ds=Math.abs(err)>.0001?0:Math.min(delta,2.24*h)
 nav.angle+=turn
 nav.x+=Math.cos(nav.angle)*ds;nav.z-=Math.sin(nav.angle)*ds
 nav.distance+=ds;nav.turn+=turn
 nav.left+=(ds-.826*turn)/.413;nav.right+=(ds+.826*turn)/.413
 if(nav.mode==='cleaning'&&ds>0){
 if(!lastClean||dist(lastClean,pos())>.16){lastClean=pos();nav.cleaned.push(lastClean)}
 }
 }
 scanTime+=dt
 if(scanTime>=.08){scanTime=0;scan()}
 }
 next();scan();return nav
}

