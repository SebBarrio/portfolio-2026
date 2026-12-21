import * as T from './three.js'
const TAU=Math.PI*2, V=T.Vector3
export function makeDrive(){
 const root=new T.Group(), parts=[],spins=[],cache=new Map()
 const material=(name,hex,metalness,roughness,more={})=>{
 let m=new T.MeshPhysicalMaterial({color:hex,roughness,metalness,...more});m.name=name;return m
 }
 const alloy=material('Satin steel',0xbec4ce,.91,.285)
 const mirror=material('Ground steel',0xd7dae2,.98,.14)
 const smoke=material('Titanium',0x414651,.85,.26)
 const dark=material('Graphite',0x121722,.49,.34)
 const milk=material('Ceramic',0xf8f7ef,.06,.3,{clearcoat:.36})
 const enamel=material('Enamel',0x0c28ba,.23,.22,{clearcoat:.8})
 const blue=material('Cobalt',0x3457ef,.02,.095,{transmission:.87,ior:1.53,thickness:.82,attenuationDistance:1.85,attenuationColor:0x0822c0,clearcoat:1,clearcoatRoughness:.07})
 function group(parent,x=0,y=0,z=0){
 let g=new T.Group();parent.add(g);g.position.set(x,y,z);return g
 }
 function layer(name,separation,front=false){let g=group(root);g.name=name;parts.push({name,g,separation,front});return g}
 function drive(o,ratio,phase=0){spins.push({o,ratio,phase});o.rotation.z=phase;return o}
 function place(p,g,m,x=0,y=0,z=0){let o=new T.Mesh(g,m);o.position.set(x,y,z);p.add(o);return o}
 function cached(key,fn){if(!cache.has(key))cache.set(key,fn());return cache.get(key)}
 function lathe(g,m,path,x=0,y=0,segments=96){
 let geo=cached('l'+[segments,...path],()=>new T.LatheGeometry(path.map(([r,z])=>new T.Vector2(r,z)),segments).rotateX(Math.PI/2))
 return place(g,geo,m,x,y)
 }
 function ann(g,m,inner,outer,z,h,b=.018,x=0,y=0,n=outer>.5?96:32){
 let f=z-h/2,t=z+h/2;b=Math.min(b,(outer-inner)*.42,h*.41)
 let a=[[inner+b,f],[outer-b,f],[outer-.27*b,f+.27*b],[outer,f+b],[outer,t-b],[outer-.27*b,t-.27*b],[outer-b,t],[inner+b,t],[inner,t-b],[inner,f+b],[inner+b,f]]
 return lathe(g,m,a,x,y,n)
 }
 function disk(g,m,r,z,h,x=0,y=0,n=40){let geo=cached('d'+[r,h,n],()=>new T.CylinderGeometry(r,r,h,n).rotateX(Math.PI/2));return place(g,geo,m,x,y,z)}
 function bar(g,m,w,h,d,x,y,z,a=0){let o=place(g,cached('b'+[w,h,d],()=>new T.BoxGeometry(w,h,d)),m,x,y,z);o.rotation.z=a;return o}
 function radial(n,r,callback,start=0){for(let i=0;i<n;i++){let a=start+TAU*i/n;callback(r*Math.cos(a),r*Math.sin(a),a,i)}}
 function bolt(g,x,y,z,r=.086){
 disk(g,dark,r*1.18,z,.017,x,y,20);ann(g,mirror,.001,r,z+.012,.03,.008,x,y,20);disk(g,dark,r*.55,z+.029,.006,x,y,6)
 }
 function perforated(g,m,r,R,z,h,holes,cb){
 let shape=new T.Shape();shape.absarc(0,0,R,0,TAU,false)
 function hole(x,y,a){let p=new T.Path();p.absarc(x,y,a,0,TAU,true);shape.holes.push(p)}
 if(r)hole(0,0,r)
 for(let [n,radius,a,start] of holes)radial(n,radius,(x,y)=>hole(x,y,a),start)
 cb?.(shape)
 return extrude(g,m,shape,h,z,.014)
 }
 function extrude(g,m,shape,h,z,b=.01){
 let geo=new T.ExtrudeGeometry(shape,{depth:h-2*b,curveSegments:20,bevelEnabled:true,bevelSize:b,bevelThickness:b,bevelSegments:2})
 return place(g,geo,m,0,0,z-h/2+b)
 }
 // Approximate involute flanks for an 18/18/54 planetary gear set.
 const mod=.094
 function tooth(n,internal){
 const sign=internal?-1:1, pitch=mod*n/2, rb=pitch*Math.cos(Math.PI/9)
 const a=pitch-sign*1.23*mod,b=pitch+sign*.96*mod
 function half(r){let t=Math.acos(Math.min(1,rb/r));return Math.PI/(2*n)-.018*mod/pitch+sign*(Math.tan(Math.PI/9)-Math.PI/9-Math.tan(t)+t)}
 const path=internal?new T.Path():new T.Shape()
 let first=true
 for(let i=0;i<n;i++){
 let phase=i*TAU/n
 function p(r,u){let x=r*Math.cos(phase+u),y=r*Math.sin(phase+u);if(first)path.moveTo(x,y);else path.lineTo(x,y);first=false}
 p(a,-Math.PI/n)
 for(let j=0;j<=5;j++){let r=a+(b-a)*j/5;p(r,-half(r))}
 for(let j=5;j>=0;j--){let r=a+(b-a)*j/5;p(r,half(r))}
 }
 path.closePath();return path
 }
 function cog(g,m){
 let s=tooth(18,false)
 function cut(x,y,r){let p=new T.Path();p.absarc(x,y,r,0,TAU,true);s.holes.push(p)}
 cut(0,0,.293);radial(6,.501,(x,y)=>cut(x,y,.105))
 const geo=cached('cog',()=>new T.ExtrudeGeometry(s,{depth:.508,bevelEnabled:true,bevelSegments:1,curveSegments:6,bevelSize:.006,bevelThickness:.006}))
 place(g,geo,m,0,0,-.26)
 ann(g,mirror,.278,.383,.252,.055);ann(g,smoke,.64,.65,.26,.007)
 ann(g,dark,.184,.292,.012,.55);ann(g,mirror,.115,.207,.014,.575)
 disk(g,smoke,.12,.015,.57);disk(g,dark,.066,.303,.009,0,0,6)
 }
 // Encoder board, rear cover and three-phase stator.
 const pcb=layer('Encoder and controller',-3.62)
 const cover=layer('Rear window',-4.38)
 const copper=material('Copper',0xc67946,.78,.29)
 ann(cover,blue,.24,2.37,-2.591,.203,.075)
 ann(cover,mirror,2.31,2.45,-2.586,.166)
 ann(pcb,enamel,.36,2.4,-2.238,.117)
 ann(pcb,mirror,.48,.68,-2.32,.061)
 radial(12,1.741,(x,y,a,i)=>{
 bar(pcb,i%3===0?smoke:dark,.5,.45,.162,x,y,-2.365,a)
 bar(pcb,mirror,.49,.32,.045,x,y,-2.461,a)
 for(let k of [-.117,0,.117]){let b=a+k;bar(pcb,alloy,.47,.038,.018,1.099*Math.cos(b),1.099*Math.sin(b),-2.305,b)}
 })
 const field=layer('Stator',-2.14)
 ann(field,smoke,1.94,2.36,-1.548,.137)
 radial(24,1.62,(x,y,a)=>{
 bar(field,copper,.748,.326,.237,x,y,-1.57,a)
 for(let v of [-.27,-.18,-.09,0,.09,.18,.27]){
 bar(field,mirror,.016,.292,.25,x+v*Math.cos(a),y+v*Math.sin(a),-1.57,a)}
 })
 // Rear fasteners and rotor fins
 const back=layer('Mounting flange',-2.83)
 perforated(back,milk,1.02,2.89,-1.78,.295,[[12,2.61,.12]])
 ann(back,mirror,2.05,2.87,-1.596,.072)
 ann(back,smoke,.63,1.12,-1.82,.55)
 radial(12,2.61,(x,y)=>{bolt(back,x,y,-1.548,.103);disk(back,alloy,.079,-2.1,.4,x,y,16)})
 const motor=layer('Rotor',-1.62)
 let rotor=drive(group(motor),1)
 ann(motor,alloy,2.37,2.75,-1.05,.88,.058)
 radial(60,2.758,(x,y,a,i)=>bar(motor,i%5===0?alloy:smoke,.085,.079,.745,x,y,-1.08,a))
 ann(motor,dark,2.48,2.8,-1.467,.055)
 ann(motor,mirror,2.42,2.80,-.658,.087)
 ann(motor,enamel,2.523,2.794,-.73,.046)
 ann(rotor,alloy,.59,2.34,-1.18,.41)
 ann(rotor,dark,.38,2.31,-.922,.076)
 radial(36,1.65,(x,y,a)=>bar(rotor,mirror,1.163,.084,.065,x,y,-.849,a+.19))
 ann(rotor,smoke,.22,1.047,-.936,.44)
 ann(rotor,mirror,.18,.601,-.682,.1);ann(rotor,enamel,.06,.42,-.67,.15);disk(rotor,mirror,.117,-.495,.451)
 const gearbox=layer('Planetary train',0)
 const shell=layer('Cobalt housing',-.62,true)
 const ring=new T.Shape();ring.absarc(0,0,2.816,0,TAU,false);ring.holes.push(tooth(54,true));extrude(gearbox,alloy,ring,.56,0,.006)
 ann(gearbox,smoke,2.692,2.8,.287,.04)
 radial(30,2.74,(x,y)=>disk(gearbox,dark,.024,.311,.014,x,y,10))
 let sun=drive(group(gearbox),1);cog(sun,enamel)
 let carrier=drive(group(gearbox),1/4)
 radial(3,mod*18,(x,y,a)=>cog(drive(group(carrier,x,y),-3/4,Math.PI/18),alloy))
 // Polished transparent jacket, separate from the fixed annulus.
 ann(shell,blue,2.845,3.13,-.028,1.069,.061)
 ann(shell,mirror,2.812,3.055,-.56,.068)
 ann(shell,enamel,3.085,3.14,-.355,.046)
 ann(shell,mirror,3.093,3.142,.386,.033)
 radial(24,2.936,(x,y,a,i)=>{if(i%2===0)disk(shell,mirror,.049,-.035,.99,x,y,16);else bar(shell,alloy,.043,.025,.26,x,y,.091,a)})
 const bearing=layer('Ball bearing',.72,true)
 ann(bearing,mirror,2.762,2.965,.669,.239,.024)
 ann(bearing,alloy,2.24,2.45,.669,.228,.022)
 ann(bearing,smoke,2.411,2.81,.567,.056)
 let cage=drive(group(bearing),.125)
 radial(38,2.604,(x,y)=>place(cage,cached('ball',()=>new T.SphereGeometry(.151,18,12)),mirror,x,y,.679))
 const output=layer('Output carrier',1.38,true),hub=drive(group(output),.25)
 perforated(hub,milk,.607,2.232,.669,.194,[[3,mod*18,.201],[3,1.43,.615,Math.PI/3]])
 radial(3,mod*18,(x,y)=>{ann(hub,smoke,.089,.258,.783,.104,.016,x,y);bolt(hub,x,y,.856,.139)})
 ann(hub,alloy,.49,.893,.791,.213)
 ann(hub,dark,.476,.603,.875,.119)
 ann(hub,mirror,.344,.465,.835,.254)
 ann(hub,blue,.037,.346,.841,.198)
 const bezel=layer('Index collar',2.16,true)
 ann(bezel,milk,2.32,3.011,1.064,.398,.069)
 ann(bezel,mirror,2.295,2.355,1.141,.212)
 ann(bezel,smoke,2.978,3.047,.928,.11)
 ann(bezel,enamel,2.931,2.961,1.26,.012)
 ann(bezel,alloy,2.567,2.58,1.264,.006)
 radial(120,2.464,(x,y,a,i)=>bar(bezel,i%5?smoke:enamel,i%5?.067:.143,i%5?.009:.021,.004,x,y,1.266,a))
 radial(12,2.747,(x,y)=>bolt(bezel,x,y,1.268,.103))
 const crown=layer('Output flange',2.94,true)
 const cap=drive(group(crown),.25)
 perforated(cap,alloy,.375,1.247,1.102,.234,[[8,.967,.129]])
 ann(cap,mirror,1.227,1.266,1.121,.127)
 ann(cap,dark,.32,.753,1.228,.048)
 ann(cap,mirror,.24,.617,1.279,.105)
 ann(cap,blue,.027,.442,1.396,.206,.037)
 disk(cap,mirror,.111,1.394,.226,0,0,6)
 radial(8,.966,(x,y)=>{disk(cap,smoke,.081,1.36,.419,x,y,14);bolt(cap,x,y,1.578,.108)})
 // Batch only rigidly connected surfaces. Motion groups remain independent.
 const mobile=new Set([...parts.map(p=>p.g),...spins.map(p=>p.o)])
 for(let parent of mobile){
 const batches=new Map()
 for(let child of [...parent.children]){
 if(!child.isMesh)continue
 child.updateMatrix()
 let bucket=batches.get(child.material)||[];bucket.push(child);batches.set(child.material,bucket)
 }
 for(let [m,bucket] of batches){
 if(bucket.length<2)continue
 let total=bucket.reduce((s,o)=>s+o.geometry.attributes.position.count,0)
 let pos=new Float32Array(total*3),norm=new Float32Array(total*3),idx=[],off=0
 for(let o of bucket){
 let g=o.geometry.clone().applyMatrix4(o.matrix)
 pos.set(g.attributes.position.array,off*3);norm.set(g.attributes.normal.array,off*3)
 let seq=g.index?.array
 for(let i=0;i<(seq?.length||g.attributes.position.count);i++)idx.push(off+(seq?seq[i]:i))
 off+=g.attributes.position.count;parent.remove(o);g.dispose()
 }
 let geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(pos,3));geo.setAttribute('normal',new T.BufferAttribute(norm,3));geo.setIndex(idx);place(parent,geo,m)
 }
 }
 function setPose(theta,spread,reveal=0){
 for(let s of spins)s.o.rotation.z=s.phase+theta*s.ratio
 for(let p of parts){
 p.g.position.z=p.separation*spread+(p.front?reveal*Math.max(0,p.separation)*3.6:0)
 p.g.visible=!(reveal>.999&&p.front)
 }
 root.updateMatrixWorld(true)
 }
 setPose(0,0)
 for(let p of parts)p.g.userData.front=p.front
 return {root,parts,setPose}
}
export function aim(camera,az,el,span,aspect){
 camera.position.set(Math.sin(az)*Math.cos(el),Math.sin(el),Math.cos(az)*Math.cos(el)).multiplyScalar(23)
 camera.lookAt(0,0,0)
 camera.left=-span*aspect/2;camera.right=span*aspect/2;camera.top=span/2;camera.bottom=-span/2;camera.updateProjectionMatrix();camera.updateMatrixWorld()
}

