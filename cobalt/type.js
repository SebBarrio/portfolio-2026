// Keep browser text at rest. During a word change, match ink samples
// from the two italic glyph runs in narrow columns, then by height.
export function letterpress(word,baseline,layer,still){
 let token=0
 function finish(){
  layer.hidden=true
  word.style.opacity=''
 }
 function change(text){
  const old=word.textContent
  if(text===old)return
  const id=++token
  finish()
  word.textContent=text
  if(!old||still.matches||!document.fonts||document.fonts.status!=='loaded')return
  const style=getComputedStyle(word),size=parseFloat(style.fontSize),d=2
  const ctx=layer.getContext('2d',{willReadFrequently:true})
  if(!ctx||size<1)return
  const font='italic '+size*d+'px '+style.fontFamily
  const tracking=(parseFloat(style.letterSpacing)||0)*d+'px'
  ctx.font=font;ctx.letterSpacing=tracking
  const pad=Math.ceil(.32*size*d),base=Math.ceil(1.08*size*d)
  const width=layer.width=Math.ceil(Math.max(ctx.measureText(old).width,ctx.measureText(text).width))+2*pad
  const height=layer.height=base+Math.ceil(size*d*.48)
  const box=baseline.getBoundingClientRect(),origin=layer.parentElement.getBoundingClientRect()
  Object.assign(layer.style,{width:width/d+'px',height:height/d+'px',left:box.left-origin.left-pad/d+'px',top:box.top-origin.top-base/d+'px'})
  ctx.font=font;ctx.letterSpacing=tracking;ctx.fillStyle=style.color
  function sample(value){
   ctx.clearRect(0,0,width,height)
   ctx.fillText(value,pad,base)
   const pixels=ctx.getImageData(0,0,width,height).data,pts=[]
   // A small, repeatable dither preserves antialiased edges.
   for(let x=0;x<width;x++)for(let y=0;y<height;y++){
    if(pixels[(y*width+x)*4+3]>((x*113+y*179)%255))pts.push(y*width+x)
   }
   return pts
  }
  const a=sample(old),b=sample(text)
  if(!a.length||!b.length)return
  const count=Math.min(15000,Math.max(a.length,b.length))
  function pair(pts){
   const p=new Uint32Array(count)
   for(let i=0;i<count;i++)p[i]=pts[Math.floor(pts.length*i/count)]
   const block=Math.ceil(count/68)
   for(let i=0;i<count;i+=block)p.subarray(i,i+block).sort()
   return p
  }
  const from=pair(a),to=pair(b)
  const phase=new Float32Array(count),sway=new Float32Array(count)
  for(let i=0;i<count;i++){
   phase[i]=.29*i/count+.054*Math.sin(i*43)
   sway[i]=size*d*(.055*Math.sin(i*27)+.055*Math.sin(i/count*15))
  }
  const start=performance.now()
  function draw(now){
   if(token!==id)return
   const elapsed=Math.max(0,(now-start)/620)
   if(elapsed>=1||still.matches){finish();return}
   ctx.clearRect(0,0,width,height)
   const k=Math.min(1,(1-elapsed)*6)
   word.style.opacity=String(1-k)
   ctx.globalAlpha=k
   const radius=Math.max(1,Math.sqrt((a.length+(b.length-a.length)*elapsed)/count)*1.16)
   for(let i=0;i<count;i++){
    let f=Math.max(0,Math.min(1,(elapsed-phase[i])/.55))
    f=f*f*(3-2*f)
    const arc=4*f*(1-f)
    const x=from[i]%width*(1-f)+to[i]%width*f
    const y=Math.floor(from[i]/width)*(1-f)+Math.floor(to[i]/width)*f+arc*sway[i]
    ctx.fillRect(x,y,radius,radius)
   }
   layer.hidden=false
   requestAnimationFrame(draw)
  }
  draw(start)
 }
 return change
}

