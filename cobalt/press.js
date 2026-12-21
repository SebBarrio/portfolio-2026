import * as T from './three.js'
import {cloudFor} from './studio.js'
// Local software rasterizer for machines with WebGL disabled.
export function press(canvas,drive,camera,maxSize=708){
 const ctx=canvas.getContext('2d'),objects=[],m=new T.Matrix4(),nm=new T.Matrix3()
 drive.root.traverse(o=>{if(o.isMesh)objects.push({o,g:o.geometry,buf:new Float32Array(o.geometry.attributes.position.count*7),col:o.material.color.getHex(),M:o.material.metalness,glass:o.material.transmission>.2})})
 objects.sort((a,b)=>Number(a.isGlass)-Number(b.isGlass))
 let w,h,image,pixels,Z,glass,diff,scale,res
 const resize=(width,height,dpr)=>{
 res=Math.min(dpr,maxSize/Math.max(width,height))
 w=canvas.width=Math.round(width*res);h=canvas.height=Math.round(height*res)
 image=ctx.createImageData(w,h);pixels=new Uint32Array(image.data.buffer)
 Z=new Float32Array(w*h);diff=new Float32Array(w*h);glass=new Uint8Array(w*h)
 }
 let points
 function draw(state){
 scale=w/(camera.right-camera.left)
 const cut=state.seam*w
 if(state.scanU>0&&state.scanU<1){
 const cp=new T.Plane().setFromNormalAndCoplanarPoint(new T.Vector3(-state.sample.forward.x*state.plane,1,-state.sample.forward.z*state.plane).normalize(),state.sample.origin)
 cp.applyMatrix4(camera.matrixWorldInverse)
 let n=cp.normal;state.clip=[n.x/scale,-n.y/scale,n.z,cp.constant-(n.x*w-n.y*h)/(2*scale)]
 }
 if(state.scan>0&&state.etch<.6){
   if(!points)points=cloudFor(drive)
   pixels.fill(0)
   for(let {o,obj} of points.items){
    const a=m.multiplyMatrices(camera.matrixWorldInverse,o.matrixWorld).elements,p=obj.geometry.attributes.position.array
    for(let i=0;i<p.length;i+=3){
     const x=p[i],y=p[i+1],z=p[i+2],u=(w*.5+scale*(a[0]*x+a[4]*y+a[8]*z+a[12]))|0
     if(u<0||u>=w*state.scan)continue
     const v=(h*.5-scale*(a[1]*x+a[5]*y+a[9]*z+a[13]))|0
     if(v<0||v>=h)continue
     let opacity=Math.max(10,60+(a[2]*x+a[6]*y+a[10]*z+a[14]+23)*14)+Math.max(0,115-7*Math.abs(w*state.scan-u))
     const t=v*w+u
     for(let j of [t,t+1,t+w]){let old=pixels[j]>>>24;pixels[j]=((old+(255-old)*opacity/255)<<24)|0x00c52410}
    }
   }
   ctx.putImageData(image,0,0);return
 }
 Z.fill(-9999);pixels.fill(0);glass.fill(0)
 const c=new T.Vector3().setFromMatrixColumn(camera.matrixWorld,2),a0=c.x,a1=c.y,a2=c.z
 for(let {o,g,buf,col,M,glass:isGlass} of objects){
 let part=o,shown=true,before=false;while(part){if(!part.visible){shown=false;break}if(part.userData.front)before=true;part=part.parent}
 if(!shown)continue
 let right=before&&!state.scan?(state.etch>=.98?-1:Math.floor(cut)):w-1
 if(right<0)continue
 const p=g.attributes.position.array,n=g.attributes.normal.array,idx=g.index?.array
 let a=m.multiplyMatrices(camera.matrixWorldInverse,o.matrixWorld).elements,b=nm.getNormalMatrix(o.matrixWorld).elements
 for(let i=0,j=0;i<p.length;i+=3,j+=7){
 let x=p[i],y=p[i+1],z=p[i+2]
 buf[j]=w*.5+scale*(a[0]*x+a[4]*y+a[8]*z+a[12]);buf[j+1]=h*.5-scale*(a[1]*x+a[5]*y+a[9]*z+a[13]);buf[j+2]=a[2]*x+a[6]*y+a[10]*z+a[14]
 x=n[i];y=n[i+1];z=n[i+2]
 buf[j+3]=b[0]*x+b[3]*y+b[6]*z;buf[j+4]=b[1]*x+b[4]*y+b[7]*z;buf[j+5]=b[2]*x+b[5]*y+b[8]*z
 }
 const red=col>>16,green=col>>8&255,blue=col&255
 for(let i=0;i<(idx?.length||p.length/3);i+=3){
 let j=(idx?idx[i]:i)*7,k=(idx?idx[i+1]:i+1)*7,l=(idx?idx[i+2]:i+2)*7
 let x0=buf[j],y0=buf[j+1],dx=buf[k]-x0,dy=buf[k+1]-y0,ex=buf[l]-x0,ey=buf[l+1]-y0,D=dx*ey-dy*ex
 if(D>=-.00001)continue
 let L=Math.max(0,Math.ceil(x0+Math.min(0,dx,ex))),R=Math.min(right,w-1,x0+Math.max(0,dx,ex)),U=Math.max(0,Math.ceil(y0+Math.min(0,dy,ey))),B=Math.min(h-1,y0+Math.max(0,dy,ey))
 for(let y=U;y<=B;y++)for(let x=L;x<=R;x++){
 let v=((x-x0)*ey-(y-y0)*ex)/D,q=((y-y0)*dx-(x-x0)*dy)/D,u=1-v-q
 if(v<0||q<0||u<0)continue
 let t=y*w+x,z=buf[j+2]*u+buf[k+2]*v+buf[l+2]*q
 if(z<Z[t])continue
 if(state.clip&&o.material.clippingPlanes?.length&&x*state.clip[0]+y*state.clip[1]+z*state.clip[2]+state.clip[3]<0)continue
 Z[t]=z
 let X=buf[j+3]*u+buf[k+3]*v+buf[l+3]*q,Y=buf[j+4]*u+buf[k+4]*v+buf[l+4]*q,A=buf[j+5]*u+buf[k+5]*v+buf[l+5]*q
 let inv=1/Math.sqrt(X*X+Y*Y+A*A+.00000001);X*=inv;Y*=inv;A*=inv
 let dp=Math.min(1,Math.abs(a0*X+a1*Y+a2*A)),rx=2*dp*X-a0,ry=2*dp*Y-a1,rz=2*dp*A-a2
 let amount=.59+.26*Y+.23*Math.max(0,-X*.72+Y*.57+A*.4)+.085*A
 let studio=.15+.43*Math.abs(ry)+.36*(rx+1)*.5
 if(ry<-.15&&ry>-.28)studio=.06
 if(ry>.42&&Math.abs(rx)<.51)studio+=.53
 if(Math.abs(rx-.46)<.16&&rz>0)studio+=.54
 if(Math.abs(rx+.64)<.042&&rz>0)studio+=.65
 if(rz<0&&Math.abs(ry-.3)<.08)studio+=.8
 let f=isGlass?.14+studio*.84:amount+(studio-amount)*M*M
 let spec=Math.pow(Math.max(0,ry*.84-rx*.46+rz*.28),24)
 let rim=1-dp,light=(1.6*spec+rim*rim*rim*.58)*(isGlass?141:45)+Math.max(0,studio-1)*(isGlass?139:39)
 let R=Math.min(255,red*f+light),G=Math.min(255,green*f+light+2),B0=Math.min(255,blue*f+light+4)
 if(isGlass&&pixels[t]){
 let p=pixels[t],trans=.57*dp
 R=Math.min(255,R*(1-.6*trans)+(p&255)*trans*.85)
 G=Math.min(255,G*(1-.6*trans)+((p>>8)&255)*trans*.86)
 B0=Math.min(255,B0*(1-.41*trans)+((p>>16)&255)*trans)
 }
 diff[t]=(R+G+B0)/765;glass[t]=Number(isGlass)
 pixels[t]=0xff000000|(B0<<16)|(G<<8)|R
 }
 }
 }
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
 let t=y*w+x,z=Z[t];if(z< -500)continue
 let center=pixels[t],r=center&255,g=center>>8&255,b=center>>16&255
 if(state.scan>0&&(x/w<=state.scan||state.etch<.55)){
 let gap=state.scan-x/w,noise=((Math.imul(t,1171459)^Math.imul(t,2654435761))>>>0)/4294967296
 pixels[t]=gap<0||noise>.39?0:((Math.min(255,141+110*diff[t]+80*Math.exp(-gap*80))<<24)|0x00c52410)
 continue
 }
 let edge=Math.max(Math.abs(Z[t+1]+Z[t-1]-2*z),Math.abs(Z[t+w]+Z[t-w]-2*z))
 let occ=0
 for(let p of [t-3,t+3,t-3*w,t+3*w,t-7*w+5,t-6*w-5,t+6*w-5,t+7*w+5]){
 let d=Z[p]-z;if(d>.05&&d<.72)occ+=.076
 }
 let mix=x>=cut?1:state.etch,alpha=1
 if(mix>0){
 let xx=((x+y*.5)/res/3.6)%1-.5,yy=(((y-x*.5)/res/3.6)%1+1)%1-.5
 let ink=edge>.027||xx*xx+yy*yy<.16*Math.pow(1-diff[t],1.45)
 alpha=1-mix+(ink?1:.043)*mix
 r=r*(1-mix)+mix*13;g=g*(1-mix)+mix*39;b=b*(1-mix)+mix*190;occ*=1-mix
 }
 pixels[t]=((alpha*255)<<24)|((b*(1-occ))<<16)|((g*(1-occ))<<8)|r*(1-occ)
 }
 ctx.putImageData(image,0,0)
 }
 return {resize,render:draw}
}

