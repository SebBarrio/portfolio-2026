import * as T from './three.js'
// Procedural radiance map. The bright panels and dark flags are reflected by the metal.
function lightbox(){
 const w=768,h=384,env=new Float32Array(w*h*4)
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
 let u=2*Math.PI*(i/w-.5),v=Math.PI*(j/h-.5),x=Math.cos(v)*Math.cos(u),y=Math.sin(v),z=Math.cos(v)*Math.sin(u)
 let floor=.12+.97*Math.pow(Math.max(-y,0),.52)
 let panel=(a,b,c,d)=>Math.max(0,Math.min(1,Math.min(a-Math.abs(b),c-Math.abs(d))*86))
 let top=panel(.44,x-.2,.46,z+.17)*+(y>0)
 let left=panel(.24,x-.5,.47,y-.28)*+(z>0)
 let strip=panel(.036,x+.44,.68,y-.1)*+(z>0)
 let wall=panel(.53,z+.12,.34,y-.2)*+(x<0)
 let back=panel(.62,x,.095,y-.18)*+(z<0)
 let b=floor+top*3.7+left*4.4+strip*8+wall*2.9+back*6.2
 if(Math.abs(y+.215)<.068)b*=.075
 if(Math.abs(x-.81)<.049&&z>0)b*=.15
 if(y>.45)b+=.42
 let off=(j*w+i)*4;env[off]=b*1.02;env[off+1]=b*1.007;env[off+2]=b+wall*.35+strip*.35;env[off+3]=1
 }
 let texture=new T.DataTexture(env,w,h,T.RGBAFormat,T.FloatType);texture.mapping=T.EquirectangularReflectionMapping;texture.needsUpdate=true
 return texture
}
const vertex=`varying vec2 screenUV;
void main(){screenUV=uv;gl_Position=vec4(position.xy,0.,1.);}`
const fragment=`
varying vec2 screenUV;
uniform sampler2D lit;
uniform sampler2D depthA;
uniform sampler2D interior;
uniform sampler2D depthB;
uniform vec2 px;
uniform float seam;
uniform float etch;
uniform float pointMode;
uniform float density;

float hash21(vec2 p){p=fract(p*vec2(334.21,301.47));p+=dot(p,p+21.57);return fract(p.x*p.y);}
float lum(vec3 c){return dot(c,vec3(.2126,.7152,.0722));}
vec3 srgb(vec3 c){return 1.055*pow(max(vec3(0.),c),vec3(.416667))-.055;}
vec3 film(vec3 c){return clamp(c*(2.51*c+.03)/(c*(2.43*c+.59)+.14),0.,1.);}
float ambient(vec2 uv,float d){
 float sum=0.;
 vec2 ray=vec2(.6,.8);
 for(int i=0;i<14;i++){
  ray=mat2(-.73737,.67549,-.67549,-.73737)*ray;
  float r=(1.55+.087*float(i*i))*density;
  float delta=d-texture2D(depthA,uv+px*ray*r).x;
  sum+=smoothstep(.0006,.0035,delta)*(1.-smoothstep(.008,.033,delta));
 }
 return max(.42,1.-sum*.071);
}
vec4 stipple(vec2 uv){
 float d=texture2D(depthB,uv).x;
 if(d>.9999)return vec4(0.);
 vec2 t=1.16*px*density;
 float l=texture2D(depthB,uv-vec2(t.x,0)).x;
 float r=texture2D(depthB,uv+vec2(t.x,0)).x;
 float b=texture2D(depthB,uv-vec2(0,t.y)).x;
 float a=texture2D(depthB,uv+vec2(0,t.y)).x;
 float edge=smoothstep(.00035,.0026,max(abs(l+r-2.*d),abs(a+b-2.*d)));
 float grey=lum(srgb(film(texture2D(interior,uv).rgb)));
 vec2 p=gl_FragCoord.xy/density;
 vec2 cell=mat2(.866,.5,-.5,.866)*p/3.75;
 float radial=distance(fract(cell),vec2(.5));
 float ink=1.-smoothstep(.014,.165,radial-.395*(1.-grey));
 float hatch=1.-smoothstep(.02,.17,abs(fract((p.x-p.y)/6.)-.5));
 float coverage=max(.05,max(edge,ink*.95+hatch*smoothstep(.46,.95,1.-grey)*.6));
 return vec4(.045,.132,.76,coverage);
}
void main(){
 vec2 uv=screenUV;
 float d=texture2D(depthA,uv).x;
 vec4 pix=texture2D(lit,uv);
 vec4 ordinary=vec4(0.);
 if(pointMode>.5){
  vec4 baseInk=stipple(uv);
  float wave=smoothstep(pointMode-1.015,pointMode-1.0,uv.x);
  float alpha=mix(pix.a,baseInk.a*etch,wave);
  gl_FragColor=vec4(.028,.106,.77,alpha);return;
 }
 if(d<.99999){
  vec3 c=srgb(film(pix.rgb*1.015))*ambient(uv,d);
  float grain=hash21(gl_FragCoord.xy)-.5;
  c+=grain*.022;
  ordinary=vec4(c,1.);
 }
 float cut=smoothstep(seam-.008,seam+.008,uv.x);
 float zone=max(etch,cut);
 if(zone<=.001){gl_FragColor=ordinary;return;}
 vec4 drawing=stipple(uv);
 float alpha=mix(ordinary.a,drawing.a,zone);
 gl_FragColor=vec4(mix(ordinary.rgb*ordinary.a,drawing.rgb*drawing.a,zone)/max(.0001,alpha),alpha);
}`
export function cloudFor(drive){
 let seed=2881
 const random=()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296)
 const cloud=new T.Scene(),items=[]
 drive.root.traverse(o=>{
 if(!o.isMesh)return
 let geo=o.geometry,pos=geo.attributes.position,ind=geo.index?.array,pt=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3()
 let xyz=[]
 for(let i=0;i<(ind?.length||pos.count);i+=3){
 pt.fromBufferAttribute(pos,ind?ind[i]:i);b.fromBufferAttribute(pos,ind?ind[i+1]:i+1).sub(pt);c.fromBufferAttribute(pos,ind?ind[i+2]:i+2).sub(pt)
 let area=.5*Math.sqrt(Math.max(0,b.lengthSq()*c.lengthSq()-Math.pow(b.dot(c),2)))
 let n=Math.floor(179*area+random())
 for(let j=0;j<n;j++){
 let x=random(),y=random();if(x+y>1){x=1-x;y=1-y}
 xyz.push(pt.x+b.x*x+c.x*y,pt.y+b.y*x+c.y*y,pt.z+b.z*x+c.z*y)
 }
 }
 if(!xyz.length)return
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 let obj=new T.Points(g,new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{sweep:{value:0},scale:{value:1}},
 vertexShader:`uniform float scale;uniform float sweep; varying float intensity;
 void main(){vec4 q=modelViewMatrix*vec4(position,1.);float gap=sweep-q.x;intensity=(.20+.64*exp(-abs(gap)*5.))*smoothstep(-.03,.03,gap)*clamp(1.+(q.z+21.)*.14,.2,1.);
 gl_PointSize=scale*(1.95+1.5*exp(-abs(gap)*4.));gl_Position=projectionMatrix*q;}`,
 fragmentShader:`varying float intensity;void main(){gl_FragColor=vec4(.02,.07,.65,intensity*(1.-smoothstep(.22,.51,distance(gl_PointCoord,vec2(.5)))));}`
 }))
 obj.matrixAutoUpdate=false;items.push({o,obj});cloud.add(obj)
 })
 return {cloud,items}
}
export function studio(canvas,drive,camera){
 const renderer=new T.WebGLRenderer({canvas,antialias:false,alpha:true,premultipliedAlpha:false,powerPreference:'high-performance'})
 renderer.localClippingEnabled=true
 if(!renderer.capabilities.isWebGL2)throw Error('WebGL 2 is required for glass.')
 const scene=new T.Scene();scene.add(drive.root)
 let generator=new T.PMREMGenerator(renderer),env=lightbox()
 scene.environment=generator.fromEquirectangular(env).texture
 generator.dispose();env.dispose()
 // An opaque, light studio surrounds the assembly for the refraction pass.
 scene.background=new T.Color(0xf9f8f4)
 let key=new T.DirectionalLight(0xfff6e9,1.87);key.position.set(-3,6,4);scene.add(key)
 let rim=new T.DirectionalLight(0xd0dfff,1.6);rim.position.set(5,2,-3);scene.add(rim)
 scene.add(new T.HemisphereLight(0xf9fbff,0xeee8da,.52))
 let half=renderer.extensions.has('EXT_color_buffer_float')
 function target(){
 let t=new T.WebGLRenderTarget(8,8,{type:half?T.HalfFloatType:T.UnsignedByteType,depthBuffer:true})
 t.depthTexture=new T.DepthTexture(8,8,T.UnsignedIntType)
 return t
 }
 const full=target(),section=target(),fx=new T.Scene(),flat=new T.OrthographicCamera(-1,1,1,-1,0,1)
 const u={lit:{value:full.texture},depthA:{value:full.depthTexture},interior:{value:section.texture},depthB:{value:section.depthTexture},seam:{value:.75},etch:{value:0},pointMode:{value:0},px:{value:new T.Vector2()},density:{value:1}}
 const post=new T.ShaderMaterial({uniforms:u,vertexShader:vertex,fragmentShader:fragment,depthTest:false,depthWrite:false})
 fx.add(new T.Mesh(new T.PlaneGeometry(2,2),post))
 let errors=false;renderer.debug.onShaderError=(gl,program,vs,fs)=>{console.warn(gl.getProgramInfoLog(program),gl.getShaderInfoLog(vs),gl.getShaderInfoLog(fs));errors=true}
 let points,dirty=true
 const resize=(w,h,dpr)=>{
 let s=Math.min(1700/Math.max(w,h),dpr),ww=Math.round(w*s),hh=Math.round(h*s)
 if(canvas.width===ww&&canvas.height===hh)return
 renderer.setSize(ww,hh,false);full.setSize(ww,hh);section.setSize(ww,hh)
 u.px.value.set(1/ww,1/hh);u.density.value=s;dirty=true
 }
 function render(state){
 const isScan=state.scan>0
 u.pointMode.value=isScan?1+state.scan:0;u.seam.value=state.seam;u.etch.value=state.etch
 renderer.setRenderTarget(full)
 if(isScan){
 if(!points)points=cloudFor(drive)
 for(let {o,obj} of points.items){
 obj.matrix.copy(o.matrixWorld);obj.matrixWorldNeedsUpdate=true
 obj.material.uniforms.sweep.value=(state.scan-.5)*state.span*state.aspect
 obj.material.uniforms.scale.value=u.density.value
 }
 renderer.setClearColor(0,0);renderer.render(points.cloud,camera)
 }else renderer.render(scene,camera)
 if(dirty||state.seam<1.01||state.etch>.0001){
 let hidden=drive.parts.filter(p=>p.front&&p.g.visible)
 for(let p of hidden)p.g.visible=false
 renderer.setRenderTarget(section);renderer.render(scene,camera)
 for(let p of hidden)p.g.visible=true
 dirty=false
 }
 renderer.setRenderTarget(null);renderer.setClearColor(0,0);renderer.render(fx,flat)
 if(errors)throw Error('Shader compilation failed')
 }
 return {resize,render}
}

