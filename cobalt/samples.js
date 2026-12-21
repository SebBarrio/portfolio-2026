import * as T from './three.js'
// Sample actual vertices, preserving the source layer for every record.
export function collect(groups,count=34400){
 let seed=31261,rng=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 const sets=groups.map(g=>{
 let chunks=[],total=0
 g.traverseVisible(o=>{if(o.isMesh){total+=o.geometry.attributes.position.count;chunks.push({o,to:total})}})
 return {chunks,total,name:g.name}
 }).filter(s=>s.total)
 const v=new T.Vector3(),verts=new Float32Array(count*3)
 for(let i=0;i<count;i++){
 const s=sets[i%sets.length],q=Math.floor(rng()*s.total),item=s.chunks.find(k=>k.to>q),m=item.o.geometry.attributes.position
 v.fromBufferAttribute(m,q-item.to+m.count).applyMatrix4(item.o.matrixWorld)
 v.toArray(verts,i*3)
 }
 return {verts,count,names:sets.map(s=>s.name)}
}
// Nearest ray intersections on a rectilinear angular grid.
// Reciprocal range is affine in screen space for each projected triangle.
export function returnsFrom(roots,O,F){
 const right=new T.Vector3(-F.z,0,F.x),nx=454,ny=496,xmin=-1.36,ymin=-.49,sx=nx/2.72,sy=ny/3.26
 let depth=new Float32Array(nx*ny),hits=0
 for(let root of roots)root.traverseVisible(o=>{
 if(!o.isMesh)return
 const pos=o.geometry.attributes.position,indices=o.geometry.index?.array,p=new T.Vector3(),a=new Float32Array(pos.count*3)
 for(let k=0;k<pos.count;k++){
 p.fromBufferAttribute(pos,k).applyMatrix4(o.matrixWorld).sub(O)
 const d=1/p.dot(F)
 a[3*k]=(p.dot(right)*d-xmin)*sx;a[3*k+1]=(p.y*d-ymin)*sy;a[3*k+2]=d
 }
 for(let k=0;k<(indices?.length||a.length/3);k+=3){
 let i=3*(indices?indices[k]:k),j=3*(indices?indices[k+1]:k+1),l=3*(indices?indices[k+2]:k+2)
 if(a[i+2]<=0||a[j+2]<=0||a[l+2]<=0)continue
 let x=a[i],y=a[i+1],dx=a[j]-x,dy=a[j+1]-y,ex=a[l]-x,ey=a[l+1]-y,D=dx*ey-dy*ex
 if(Math.abs(D)<1e-6)continue
 let left=Math.max(0,Math.ceil(x+Math.min(0,dx,ex))),end=Math.min(nx-1,Math.floor(x+Math.max(0,dx,ex)))
 let top=Math.max(0,Math.ceil(y+Math.min(0,dy,ey))),low=Math.min(ny-1,Math.floor(y+Math.max(0,dy,ey)))
 for(let b=top;b<=low;b++)for(let c=left;c<=end;c++){
 let u=((c-x)*ey-(b-y)*ex)/D,v=((b-y)*dx-(c-x)*dy)/D
 if(u<0||v<0||u+v>1)continue
 let idx=b*nx+c,z=(1-u-v)*a[i+2]+u*a[j+2]+v*a[l+2]
 if(z>depth[idx]){if(!depth[idx])hits++;depth[idx]=z}
 }
 }
 })
 const pts=new Float32Array(hits*4)
 let cursor=0,max=-Infinity,min=Infinity
 for(let k=0;k<depth.length;k++)if(depth[k]){
 let u=(k%nx)/sx+xmin,v=Math.floor(k/nx)/sy+ymin,d=1/depth[k]
 min=Math.min(min,v);max=Math.max(max,v)
 pts[cursor++]=O.x+d*(F.x+u*right.x);pts[cursor++]=O.y+v*d;pts[cursor++]=O.z+d*(F.z+u*right.z);pts[cursor++]=v
 }
 return {pts,min:min-.035,max:max+.05,origin:O,forward:F,hits}
}

