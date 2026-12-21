import * as T from './three.js'
export function machines(){
 const pi=Math.PI,half=pi/2,V=T.Vector3
 const mat=(hex,metalness=.34,roughness=.32,opts={})=>new T.MeshPhysicalMaterial({color:hex,metalness,roughness,...opts})
 const glass=mat(0x214efd,.06,.084,{transmission:.84,thickness:.49,attenuationColor:0x224ce8,attenuationDistance:1.37,ior:1.5,clearcoat:1})
 const white=mat(0xf9f9f5,.09,.29,{clearcoat:.28}),steel=mat(0xc7cbd1,.91,.265),shine=mat(0xe1e5ef,.995,.154)
 const ink=mat(0x102db4,.18,.23),black=mat(0x171a23,.24,.38),rubber=mat(0x222532,.015,.6),gun=mat(0x545869,.89,.26),lens=mat(0x121e3d,.55,.14,{clearcoat:1})
 const gleam=mat(0x96deff,.05,.13,{emissive:0x3761ed,emissiveIntensity:.74}),porcelain=mat(0xd4d8e0,.12,.48)
 const cache=new Map()
 function geometry(k,f){if(!cache.has(k))cache.set(k,f());return cache.get(k)}
 function place(p,o,x=0,y=0,z=0){p.add(o);o.position.set(x,y,z);return o}
 const group=(p,...v)=>place(p,new T.Group(),...v)
 function mesh(p,m,g,...v){return place(p,new T.Mesh(g,m),...v)}
 function box(p,m,w,h,d,x=0,y=0,z=0,b=.03){
 let g=geometry('b'+[w,h,d,b],()=>{
 let geo=new T.BoxGeometry(w,h,d,b?5:1,b?5:1,b?5:1),pos=geo.attributes.position,N=geo.attributes.normal
 if(!b)return geo
 let r=Math.min(b,.487*w,.487*h,.487*d)
 for(let i=0;i<pos.count;i++){
 let a=new V().fromBufferAttribute(pos,i),u=new V()
 for(let [j,l] of [w,h,d].entries()){
 let key='xyz'[j],t=Math.round(5*(a[key]/l+.5))
 u[key]=Math.sign(t-2.5)*(l/2-r)
 a[key]=u[key]+Math.sign(t-2.5)*Math.abs(t-Math.max(2,Math.min(3,t)))*r*.5
 }
 let n=a.sub(u).normalize();u.addScaledVector(n,r);pos.setXYZ(i,u.x,u.y,u.z);N.setXYZ(i,n.x,n.y,n.z)
 }
 return geo})
 return mesh(p,m,g,x,y,z)
 }
 function disc(p,m,r,h,x,y,z,axis='z',top=r,n=44){
 const geo=geometry('c'+[r,top,h,n],()=>new T.CylinderGeometry(top,r,h,n))
 let o=mesh(p,m,geo,x,y,z)
 if(axis==='z')o.rotation.x=half;if(axis==='x')o.rotation.z=-half
 return o
 }
 function loop(p,m,r,t,x,y,z,axis='z'){
 let o=mesh(p,m,geometry('t'+[r,t],()=>new T.TorusGeometry(r,t,8,64)),x,y,z)
 if(axis==='y')o.rotation.x=half;if(axis==='x')o.rotation.y=half
 return o
 }
 function braid(p,m,r,coords){
 return mesh(p,m,new T.TubeGeometry(new T.CatmullRomCurve3(coords.map(q=>new V(...q))),24,r,8))
 }
 function face(p,r,z,n=8){
 for(let i=0;i<n;i++){
 let x=r*Math.cos(2*pi*i/n),y=r*Math.sin(2*pi*i/n)
 disc(p,shine,.067*r,.034*r,x,y,z,'z',.067*r,12)
 disc(p,black,.037*r,.014*r,x,y,z+.02*r,'z',.037*r,6)
 }}
 function joint(p,r,depth){
 const j=group(p);j.scale.setScalar(r)
 disc(j,gun,1,depth,0,0,0)
 for(let side of [-1,1]){
 const s=group(j,0,0,side*depth*.5);if(side<0)s.rotation.y=pi
 disc(s,black,.987,.1,0,0,0);disc(s,shine,.965,.09,0,0,.071);disc(s,white,.945,.146,0,0,.155,'z',.88)
 loop(s,shine,.857,.029,0,0,.22)
 disc(s,steel,.722,.06,0,0,.229);disc(s,ink,.616,.036,0,0,.268)
 for(let i=0;i<24;i++){let a=i*pi/12;box(s,shine,.054,.02,.012,.539*Math.cos(a),.539*Math.sin(a),.295,0).rotation.z=a}
 disc(s,glass,.63,.12,0,0,.332,'z',.61);loop(s,gun,.64,.021,0,0,.378)
 disc(s,steel,.363,.055,0,0,.39);disc(s,gun,.245,.036,0,0,.43);disc(s,shine,.133,.043,0,0,.452,'z',.127,6);face(s,.793,.235)
 }
 }
 function shell(p,m,R,r,l,d,x=0,y=0,z=0){
 const geom=geometry('s'+[R,r,l,d],()=>{
 let s=new T.Shape(),a=Math.acos((R-r)/l)
 s.absarc(0,0,R,half+a,5*half-a,false)
 s.lineTo(Math.sin(a)*r,l+Math.cos(a)*r);s.absarc(0,l,r,half-a,half+a,false);s.closePath()
 let b=Math.min(.15,d*.28)
 return new T.ExtrudeGeometry(s,{depth:d-2*b,bevelEnabled:true,bevelThickness:b,bevelSize:b,bevelSegments:4,curveSegments:18}).translate(0,0,-d*.5+b)
 })
 return mesh(p,m,geom,x,y,z)
 }
 function electronics(p,w,h,z){
 let board=box(p,ink,w,h,.08,0,0,z,.019)
 for(let i=0;i<8;i++){
 let x=(i%2-.5)*w*.68,y=(Math.floor(i*.5)-1.5)*h*.228
 box(p,steel,.12,.23,.13,x,y,z+.07,.015)
 box(p,shine,.057,h*.16,.018,x*.66,y,z+.057,0)
 }
 for(let y of [-h*.25,h*.11]){box(p,black,w*.36,w*.36,.16,0,y,z+.086);box(p,gun,w*.23,w*.23,.014,0,y,z+.176,.006)}
 return board
 }
 function armature(){
 let root=new T.Group(),foundation=group(root),swing=group(root),upper=group(swing),elb=group(upper,0,12,0),fore=group(elb),wrist=group(fore,0,14,0),tool=group(wrist)
 for(let [m,r,h,y,t] of [[rubber,4.1,.34,-6.41],[steel,4.18,.4,-6.08],[gun,3.72,.29,-5.74],[white,3.78,1.35,-4.95,3.06],[ink,3.14,.19,-4.22],[steel,3.099,.21,-4.04],[black,2.98,.27,-3.85],[glass,3.03,.48,-3.5],[shine,2.98,.12,-3.21]])disc(foundation,m,r,h,0,y,0,'y',t||r)
 for(let i=0;i<12;i++){let a=i*pi/6;disc(foundation,black,.105,.084,3.95*Math.cos(a),-5.871,3.95*Math.sin(a),'y',.11,6)}
 disc(swing,white,2.92,.64,0,-2.94,0,'y',2.69)
 shell(swing,white,1.46,2.19,2.58,1.19,0,-2.58,-2.24)
 disc(swing,gun,2.57,.39,0,0,-1.94)
 shell(upper,white,2.16,1.684,12,2.46,0,0,-.62)
 shell(upper,steel,1.45,1.18,6.93,.165,0,2.86,.644)
 shell(upper,black,1.31,1.05,6.93,.12,0,2.86,.757)
 electronics(group(upper,0,6.64,0),1.66,4.6,.82)
 for(let i of [-1,1]){
  braid(upper,i===1?shine:ink,.09,[[.75*i,2.47,.88],[.99*i,4.04,.99],[.89*i,8.44,.97],[.47*i,9.9,.89]])
  for(let y of [3.53,6.16,8.69])disc(upper,gun,.114,.088,i*(1.57-y*.036),y,.694,'z',.106,6)
 }
 shell(upper,glass,1.28,1.021,6.32,.29,0,3.25,1.18)
 for(let k of [-1,1]){
 let z=-.78+k*.25
 braid(upper,rubber,.187,[[1.65,1.76,z],[2.41,3.23,z],[2.54,7.32,z],[2.4,11.97,z],[1.77,13.58,z],[.11,13.88,z],[-1,13.46,z]])
 }
 disc(upper,gun,.5,4.85,2.22,5.48,-.94,'y');disc(upper,shine,.3,3.58,2.22,9.08,-.94,'y')
 for(let y of [3.77,6.89,7.88,10.24])box(upper,steel,.97,.29,1.35,2.13,y,-.91,.12)
 joint(elb,2.05,1.86)
 shell(fore,white,1.53,1.004,14,2.22,0,0,.23)
 shell(fore,gun,1.05,.65,8.19,.18,0,2.9,1.36)
 for(let k of [-1,0,1]){
 braid(fore,k===0?steel:ink,.114,[[.6*k,2.8,1.56],[.63*k,5.4,1.54],[.32*k,9,1.56],[.29*k,11.37,1.54]])
 }
 for(let y of [3.46,5.28,7.91,10.41])box(fore,alloyForClips(),1.82-y*.059,.21,.19,0,y,1.62,.068)
 function alloyForClips(){return shine}
 shell(fore,glass,1.01,.62,7.83,.235,0,3.04,1.76)
 for(let k of [-1,1])braid(fore,black,.127,[[-1.11,1.15,k*.29],[-1.98,3.28,k*.29],[-1.76,7.92,k*.29],[-1.38,12.25,k*.29],[-.88,13.43,k*.29]])
 joint(wrist,1.49,1.79)
 for(let [m,r,h,y] of [[gun,1.06,2.62,1.72],[steel,1.25,.27,2.49],[glass,1.205,.58,2.92],[black,1.22,.13,3.27],[white,1.1,.61,3.64],[shine,1.14,.19,4]])disc(tool,m,r,h,0,y,0,'y')
 box(tool,white,3.39,1.58,2.06,0,4.81,0,.23)
 box(tool,gun,3.57,.41,2.14,0,5.61,0,.074)
 box(tool,glass,2.88,.75,.24,0,4.86,1.02,.1)
 for(let s of [-1,1]){
 disc(tool,shine,.15,.17,1.22*s,4.86,1.21,'z',.15,6)
 box(tool,black,.51,1.84,1.12,1.24*s,6.38,0,.08)
 box(tool,steel,.42,1.18,.92,1.077*s,7.42,0,.08).rotation.z=s*.32
 box(tool,rubber,.24,1.04,.87,.82*s,8.19,0,.06)
 for(let i=0;i<5;i++)box(tool,gun,.08,.065,.83,.688*s,7.88+i*.157,0,0)
 }
 box(tool,gun,1.21,1.7,1.95,-1.41,3.27,0,.12)
 disc(tool,black,.517,.53,-1.46,4.23,0,'y');disc(tool,lens,.41,.14,-1.46,4.53,0,'y')
 let sockets=[foundation,swing,upper,fore,tool]
 function pose(r,h,yaw,deploy){
 const L=12,M=14,v=h+8.7
 let beta=Math.acos(T.MathUtils.clamp((r*r+v*v-L*L-M*M)/(2*L*M),-1,1))
 let alpha=Math.atan2(r,v)-Math.atan2(M*Math.sin(beta),L+M*Math.cos(beta))
 swing.rotation.y=yaw;upper.rotation.z=alpha;fore.rotation.z=beta;tool.rotation.z=pi-alpha-beta
 foundation.position.y=-13*(1-deploy);upper.position.y=7*(1-deploy)
 fore.position.y=6*(1-deploy);tool.position.y=6*(1-deploy)
 for(let o of sockets)o.visible=deploy>.001
 return [alpha,beta]
 }
 return {root,swing,pose,tool}
 }
 function scanner(){
 let root=new T.Group(),spin=group(root)
 for(let [m,r,h,y] of [[black,1,.23,-.63],[steel,1.01,.14,-.448],[white,.93,.39,-.232],[gun,.88,.105,.008],[lens,.887,.52,.291],[steel,.947,.1,.6],[white,.952,.29,.777],[glass,.748,.078,.932]])disc(root,m,r,h,0,y,0,'y')
 loop(root,ink,.939,.035,0,.684,0,'y')
 for(let i=0;i<8;i++){
 let a=i*pi/4;disc(root,gun,.046,.05,.835*Math.sin(a),.933,.835*Math.cos(a),'y',.047,6)}
 for(let k of [-1,1]){disc(spin,steel,.179,.089,0,.28,k*.872);disc(spin,gleam,.122,.099,0,.28,k*.89)}
 return {root,spin}
 }
 function rover(){
 let root=new T.Group(),wheels=[]
 box(root,black,1.78,.43,1.44,0,.481,0,.144)
 box(root,gun,2.1,.168,2.02,0,.754,0,.079)
 box(root,ink,2.162,.085,2.06,0,.839,0,.042)
 box(root,white,2.147,.626,2.055,0,1.149,0,.22)
 box(root,steel,1.84,.068,1.82,0,1.465,0,.033)
 box(root,porcelain,1.798,.079,1.79,0,1.501,0,.039)
 for(let s of [-1,1]){
 let wheel=group(root,0,.413,s*.826)
 wheels.push(wheel)
 disc(wheel,rubber,.4,.306,0,0,0)
 for(let i=0;i<38;i++){
 let a=i*2*pi/38
 box(wheel,black,.043,.028,.284,.398*Math.cos(a),.398*Math.sin(a),0,0).rotation.z=a-half
 }
 let rim=group(wheel,0,0,s*.158);if(s<0)rim.rotation.y=pi
 disc(rim,steel,.309,.051,0,0,.01);disc(rim,gun,.258,.055,0,0,.021);face(rim,.21,.049)
 disc(rim,glass,.152,.052,0,0,.031);disc(rim,shine,.083,.072,0,0,.043,'z',.08,6)
 for(let x of [-.731,.731]){
 let f=group(root,x,.211,s*.69)
 disc(f,steel,.11,.19,0,.142,0,'y');disc(f,rubber,.195,.137,0,0,0)
 disc(f,gun,.133,.156,0,0,0)
 }
 box(root,steel,1.77,.399,.053,0,1.144,s*1.017,.024)
 box(root,black,1.7,.345,.046,0,1.144,s*1.047,.022)
 for(let j=0;j<9;j++){box(root,shine,.026,.194,.047,-.704+j*.082,1.16,s*1.08,0)}
 for(let j=0;j<4;j++){box(root,ink,.086,.179,.052,.209+j*.144,1.16,s*1.08,.009)}
 box(root,glass,1.612,.322,.061,0,1.146,s*1.112,.028)
 for(let x of [-.888,.888])disc(root,gun,.038,.034,x,1.157,s*1.031,'z',.038,6)
 }
 box(root,black,.187,.325,1.638,1.045,1.129,0,.082)
 for(let z of [-.621,0,.621]){
 disc(root,steel,.133,.061,1.15,1.132,z,'x')
 disc(root,lens,.103,.071,1.165,1.132,z,'x');disc(root,ink,.054,.019,1.208,1.132,z,'x')
 }
 box(root,glass,.673,.173,1.524,-.49,1.594,0,.079)
 for(let i=0;i<7;i++)box(root,steel,.388,.061,.079,-.502,1.562,-.56+.181*i,.01)
 box(root,white,.722,.048,.184,-.496,1.703,0,.022)
 for(let z of [-.75,.75])box(root,gleam,.093,.042,.259,.951,1.426,z,.018)
 disc(root,gun,.47,.099,0,1.563,0,'y');disc(root,steel,.407,.11,0,1.632,0,'y')
 box(root,steel,.43,.232,1.94,-.836,.294,0,.08)
 box(root,ink,.49,.162,1.98,-.836,.121,0,.059)
 box(root,white,.559,.087,2.002,-.836,.053,0,.04)
 return {root,wheels}
 }
 function floor(nav){
 const root=new T.Group()
 box(root,milkFloor(),18,.222,13,0,-.123,0,.108)
 function milkFloor(){return mat(0xf5f4ec,.02,.78)}
 for(let k=-8;k<=8;k++)box(root,porcelain,.011,.006,13,k,-.009,0,0)
 for(let k=-6;k<=6;k++)box(root,porcelain,18,.006,.011,0,-.009,k,0)
 for(let s of [-1,1]){
 box(root,steel,.055,.06,13,9*s,.007,0,0)
 box(root,steel,18,.06,.055,0,.007,6.5*s,0)
 }
 for(let [x,z,a,b] of nav.blocks){
 box(root,gun,a*2,.18,b*2,x,.09,z,.078)
 box(root,white,a*2,1.93,b*2,x,1.101,z,.145)
 box(root,ink,a*2+.01,.069,b*2+.01,x,1.457,z,.023)
 box(root,porcelain,a*1.68,.045,b*1.68,x,2.073,z,.022)
 for(let i=0;i<3;i++)box(root,gun,.071,.015,b*.95,x-.199+i*.199,2.104,z,0)
 }
 return root
 }
 return {armature,scanner,rover,floor,box,group,disc,steel,gun,white,glass,ink,black}
}

