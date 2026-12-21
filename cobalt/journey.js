import * as T from './three.js'
import {makeDrive} from './drive.js'
import {navigation} from './route.js'
import {machines} from './machines.js'
import {collect,returnsFrom} from './samples.js'
import {embedding} from './embedding.js'
export function journey(){
 const Vec=T.Vector3,root=new T.Group(),drive=makeDrive(),parts=drive.parts,mech=machines(),kit=machines()
 const arm=mech.armature(),nav=navigation(),bot=kit.rover(),floor=kit.floor(nav),eye=kit.scanner(),mount=new T.Group()
 const camera=new T.OrthographicCamera(-1,1,1,-1,.1,112),clipPlane=new T.Plane(new Vec(0,1,0),100)
 const O=new Vec(6,-3.86,11),F=new Vec(-10,0,-11).normalize()
 root.add(arm.root,drive.root,eye.root,mount,bot.root,floor)
 kit.disc(mount,kit.steel,1.77,.25,0,0,0,'y')
 kit.disc(mount,kit.gun,1.51,.34,0,.23,0,'y')
 kit.disc(mount,kit.white,1.32,.76,0,.76,0,'y',1.09)
 mount.position.set(6,-6.59,11)
 for(let obj of [drive.root,arm.root])obj.traverse(o=>{if(o.isMesh)o.material.clippingPlanes=[clipPlane]})
 arm.pose(11.7,-1.6,0,1);drive.setPose(0,0)
 root.updateMatrixWorld(true)
 const sample=returnsFrom([drive.root,arm.root],O,F)
 drive.setPose(.69,.38)
 root.updateMatrixWorld(true)
 const space=embedding(),count=67000,start=collect(drive.parts.map(p=>p.g),count)
 const train=parts.find(p=>p.name==='Planetary train').g
 const bearing=parts.find(p=>p.name==='Ball bearing').g
 // The two intermediate layers share the final pose and vertex indices.
 const echo=collect([train,train,bearing],count)
 // Pair the other parts by polar angle. They can then slide axially
 // out of the gear imprint without crossing through its center.
 const free=[]
 for(let i=0;i<count;i++){
 if(['Planetary train','Ball bearing'].includes(start.names[i%start.names.length])){
 for(let k=3*i;k<3*i+3;k++)echo.verts[k]=start.verts[k]
 }else free.push(i)
 }
 function angularOrder(v){
 const angle=new Float32Array(count)
 for(let i of free)angle[i]=Math.atan2(v[3*i+1],v[3*i])
 return free.slice().sort((a,b)=>angle[a]-angle[b])
 }
 const from=angularOrder(echo.verts),to=angularOrder(start.verts)
 const original=echo.verts.slice()
 for(let i=0;i<free.length;i++){
 for(let a=0;a<3;a++)echo.verts[3*to[i]+a]=original[3*from[i]+a]
 }
 let end=null
 const ease=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)}
 const smooth=(p,a,b)=>ease((p-a)/(b-a)),lerp=(a,b,u)=>a+u*(b-a)
 const levels=[0,91,50,0]
 let s={space,root,camera,parts,levels,nav,sample,drive,arm,bot,eye,compute,click,project,autoArm:true,lidar:true,spin:0,time:0,angle:0,pitch:0,scanAmount:0}
 function click(u,v){
 let ray=new T.Raycaster()
 ray.setFromCamera(new T.Vector2(2*u-1,1-2*v),camera)
 let p=ray.ray.intersectPlane(new T.Plane(new Vec(0,1,0),0),new Vec())
 return !!p&&nav.click(p.x,p.z)
 }
 function project(x,y,z){
 let q=new Vec(x,y,z).project(camera)
 return [(q.x+1)*.5,(1-q.y)*.5]
 }
 function compute(p,dt,aspect){
 s.time+=dt
 let t=s.time
 if(p>=3.94&&p<4.045)nav.tick(dt)
 // Only chapter progress can move the catalog toward the machine.
 // Linger on the emerging teeth through the middle of the first scroll.
 const u=Math.min(1,Math.max(0,(p-.018)/.572))
 const intro=u+.086*Math.sin(2*Math.PI*u)
 let expand=smooth(p,.59,1),fold=smooth(p,1,1.35),deploy=smooth(p,1.39,1.95),discover=smooth(p,2.11,2.79)
 let focus=smooth(p,3.025,3.31),dock=smooth(p,3.32,3.61),wide=smooth(p,3.71,4)*(1-smooth(p,4.01,4.29)),exit=smooth(p,4.32,4.95)
 let r=lerp(11.7,s.autoArm?12.5+3.26*Math.sin(t*.93):8.9+levels[2]*.076,1-discover)
 let h=lerp(-1.6,s.autoArm?-1.21+2.14*Math.cos(t*1.13):-.83,1-discover)
 let yaw=(s.autoArm?.213*Math.sin(t*.77):.12)*(1-discover)*deploy
 let [shoulder,elbow]=arm.pose(r,h,yaw,deploy)
 let spread=(.38*(1-expand)+levels[1]*.0192*expand)*(1-fold)
 if(p>.59)s.spin+=dt*(1-smooth(p,1.05,1.39))*.61
 let angle=lerp(.69+s.spin*smooth(p,.59,.85),4*shoulder,deploy)*(1-discover)
 drive.root.rotation.y=yaw
 drive.setPose(angle,spread)
 const station=p>=3.31
 let real=1-smooth(p,4.315,4.44)
 if(p<.59)real=smooth(intro,.86,1)
 let scanU=smooth(p,2.42,2.91)*s.scanAmount
 if(p>3)scanU=lerp(scanU,1,smooth(p,3,3.14))
 let plane=lerp(sample.min,sample.max,scanU)
 if(p>=2.5&&p<3.31){
 clipPlane.normal.set(-F.x*plane,1,-F.z*plane).normalize();clipPlane.constant=-O.dot(clipPlane.normal)
 }else{clipPlane.normal.set(0,1,0);clipPlane.constant=100}
 arm.root.visible=deploy>.001&&p<3.31&&scanU<.9999
 drive.root.visible=p<3.31&&real>.001&&scanU<.9999
 if(p>=3.31&&p<4.44){
 bot.root.visible=true
 bot.root.position.set(nav.x,-4.38*(1-dock),nav.z)
 bot.root.rotation.y=nav.angle
 bot.wheels[0].rotation.z=-nav.left;bot.wheels[1].rotation.z=-nav.right
 }else bot.root.visible=false
 floor.visible=wide>.001
 floor.position.y=-3.86*(1-wide)
 eye.root.visible=(p>=2.12&&p<4.44)
 mount.visible=p>=2.12&&p<3.31
 eye.spin.rotation.y=t*3.39
 if(!station){
 let move=(1-discover)*9
 eye.root.position.set(O.x+move,O.y-.476,O.z+move)
 eye.root.scale.setScalar(1.7)
 mount.position.set(O.x+move,-6.59-8*focus,O.z+move)
 }else{
 eye.root.scale.setScalar(.34)
 eye.root.position.set(nav.x,1.937,nav.z)
 }
 let az=.73,el=.478,span=9.62,horiz=10.64,center=new Vec()
 let blend=(q,a,b,c,d,x=0,y=0,z=0)=>{
 az=lerp(az,a,q);el=lerp(el,b,q);span=lerp(span,c,q);horiz=lerp(horiz,d,q)
 center.lerp(new Vec(x,y,z),q)
 }
 let framing=levels[1]*.0192
 blend(expand,1.035,.442,9.03+framing*3.18,9.4+framing*5.79,0,0,-framing*.65)
 blend(fold,.41,.26,9.3,9.5)
 blend(smooth(p,1.3,1.94),-.39,.314,27.6,30.4,-4.3,4.04,0)
 blend(discover,-.365,.334,31,34.32,-4,3.3,2)
 if(!station){
 blend(focus,.72,.462,6.06,6.99,O.x,O.y-.476,O.z)
 }else{
 az=.72;el=.462;span=1.212;horiz=1.398;center.set(nav.x,1.937,nav.z)
 let close=smooth(p,3.331,3.665)
 blend(close,nav.angle+.78,.506,4.14,4.47,nav.x,1.104,nav.z)
 blend(wide,.21,.91,18.46,22.15)
 blend(exit,.73,.478,9.62,10.64)
 }
 let orbitWeight=1-smooth(p,3,3.285)
 if(p<1)orbitWeight*=1-smooth(p,.08,.49)+smooth(p,.5,.88)
 az+=s.angle*orbitWeight;el+=s.pitch*orbitWeight
 const mapWeight=p<1?1-intro:exit
 const reveal=smooth(p,.08,.255)*(1-smooth(p,.35,.61))
 az-=.29*reveal;el-=.16*reveal;span-=.67*reveal;horiz-=.67*reveal
 if(p<1.18){az+=intro*.077*Math.sin(t*.6);el+=intro*.029*Math.sin(t*.69)}
 span+=1.46*mapWeight;horiz+=1.46*mapWeight
 el=Math.min(1.39,Math.max(-1.33,el))
 let zoom=Math.max(span,horiz/aspect)
 if(p<3.22)zoom+=orbitWeight*Math.min(1,Math.abs(s.pitch)*1.36+Math.abs(s.angle)*.2)*(.58+1.48*spread+4.85*deploy)
 camera.position.set(Math.sin(az)*Math.cos(el),Math.sin(el),Math.cos(az)*Math.cos(el)).multiplyScalar(45).add(center)
 camera.lookAt(center);camera.left=-zoom*aspect/2;camera.right=-camera.left;camera.top=zoom/2;camera.bottom=-zoom/2
 camera.updateProjectionMatrix();camera.updateMatrixWorld();root.updateMatrixWorld(true)
 if(p<4.27)end=null
 if(!end&&p>=4.27){
 bot.root.visible=eye.root.visible=true
 bot.root.position.set(nav.x,0,nav.z);bot.root.rotation.y=nav.angle;root.updateMatrixWorld(true)
 end=collect([bot.root,eye.root],count);bot.root.visible=eye.root.visible=p<4.44
 }
 const cut=levels[0]*.01*smooth(p,.68,.94)*(1-fold)
 const seam=cut>0?1-cut:1.05
 let etch=.84*Math.pow(Math.sin(Math.PI*expand),4)+.48*Math.pow(Math.sin(Math.PI*fold),4)+.82*Math.pow(Math.sin(Math.PI*deploy),4)
 let cloud=null
 if(intro<1)cloud={source:start,echo,position:intro,opacity:1-real}
 if(p>4.315)cloud={source:end,position:1-exit,opacity:smooth(p,4.315,4.428)}
 let state={space,p,t,plane,scan:0,seam,aspect,span:zoom,etch,cloud,real,wide,scanU,focus,station,sample,elbow,shoulder,reach:r,nav,lidar:s.lidar,intro,exit,discover}
 return state
 }
 return s
}

