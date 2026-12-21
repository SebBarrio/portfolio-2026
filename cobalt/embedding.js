import * as T from './three.js'

// A small synthetic parts catalog. Paired descriptions and spatial anchors
// are authored examples. Similarities and cluster memberships are computed.
export function embedding(){
 const catalog=[
 ['Bearings',[-.44,.68,.59],[
 'Deep-groove bearing','Radial ball bearing','Thrust bearing','Axial ball bearing',
 'Needle roller bearing','Needle bearing','Sleeve bearing','Plain bushing',
 'Conical roller bearing','Tapered bearing','Thin-section bearing','Slim ring bearing']],
 ['Gears',[.62,.57,-.54],[
 'Internal ring gear','Annulus gear','Sun gear','Central pinion',
 'Planet gear','Satellite pinion','Spur gear','Straight-cut gear',
 'Worm wheel','Worm gear','Helical gear','Angled tooth gear']],
 ['Encoders',[.75,-.29,.59],[
 'Rotary encoder','Shaft encoder','Optical encoder','Photoelectric encoder',
 'Magnetic encoder','Hall angle sensor','Incremental encoder','Pulse encoder',
 'Absolute encoder','Coded angle sensor','Multiturn encoder','Turn counter encoder']],
 ['Housings',[-.04,-.78,-.62],[
 'Gearbox housing','Reducer casing','Motor end cap','End shield',
 'Mounting flange','Mounting plate','Bearing housing','Bearing block',
 'Rear cover','Back plate','Inspection window','Sight glass']],
 ['Motors',[-.78,-.18,-.60],[
 'Brushless DC motor','BLDC motor','Stator winding','Field coil',
 'Stepper motor','Stepping motor','Servo motor','Servo drive motor',
 'PM rotor','Magnet rotor','Armature winding','Armature coil']]
 ]
 const V=T.Vector3,records=[],groups=[]
 const basis=new T.Euler(-.478,.73,0,'YXZ')
 // Each pair has a common direction and a small angular residual. Length
 // varies independently, so matching by angle differs from matching by radius.
 catalog.forEach(([label,anchor,names],family)=>{
 const n=new V(...anchor).normalize(),u=new V(n.y,-n.x,0).normalize(),v=n.clone().cross(u)
 names.forEach((name,j)=>{
 let pair=j>>1,side=j%2?1:-1,phase=pair*Math.PI/3+family*1.78+.34
 let a=.27+.028*Math.sin(phase*2.2),b=.052+.011*((family+pair*2)%4)
 let x=(a+side*b)*Math.cos(phase),y=(a+side*b)*Math.sin(phase)
 let dir=n.clone().addScaledVector(u,x).addScaledVector(v,y).normalize().applyEuler(basis)
 let pos=dir.clone().multiplyScalar(3.96+.71*Math.sin(j*3.88+family*1.3+.8))
 records.push({id:records.length,name,dir,pos,family})
 })
 })
 // Spherical k-means with farthest-first centers, no catalog labels as inputs.
 const centers=[records[0].dir.clone()]
 const score=r=>Math.max(...centers.map(c=>c.dot(r.dir)))
 while(centers.length<5)centers.push(records.reduce((a,b)=>score(a)<score(b)?a:b).dir.clone())
 for(let step=0;step<20;step++){
 let changed=false
 const sums=centers.map(()=>new V())
 for(let r of records){
 let index=centers.reduce((best,c,i)=>c.dot(r.dir)>centers[best].dot(r.dir)?i:best,0)
 if(index!==r.cluster)changed=true
 r.cluster=index;sums[index].add(r.dir)
 }
 sums.forEach((sum,i)=>centers[i].copy(sum).normalize())
 if(!changed)break
 }
 centers.forEach((axis,index)=>{
 const members=records.filter(r=>r.cluster===index)
 const name=catalog[members[0].family][0]
 groups.push({name,members,center:axis.clone().multiplyScalar(3.98),axis,index})
 })
 for(let r of records){
 r.neighbors=records.filter(a=>a!==r).sort((a,b)=>r.dir.dot(b.dir)-r.dir.dot(a.dir))
 r.closest=r.neighbors[0]
 r.cosine=r.dir.dot(r.closest.dir)
 }

 // The flow uses an attractor for each cluster and a shared mixing region.
 const hits=records.map(r=>({id:r.id,x:0,y:0}))
 const space={groups,records,hits,hover:-1,aim:null}
 return space
}
