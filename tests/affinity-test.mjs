import {journey} from '../cobalt/journey.js'
import {plotter} from '../cobalt/ink.js'
import assert from 'node:assert/strict'
const paths=[],labels=[]
let pixels
const ctx=new Proxy({
 createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),
 putImageData:img=>pixels=Buffer.from(img.data),
 fillText:s=>labels.push(s),
 measureText:s=>({width:s.length*8}),
 lineTo:(x,y)=>paths.push([x,y])
},{get:(o,k)=>o[k]??(()=>{})})
const j=journey(),plot=plotter({getContext:()=>ctx},j.camera)
for(let [w,h,dpr] of [[652,588,1.5],[322,256,2]]){
 plot.resize(w,h,dpr)
 function render(p){
 labels.length=paths.length=0
 plot.draw(j.compute(p,0,w/h))
 return pixels
 }
 j.space.aim=null
 const idle=render(0)
 assert.equal(labels.length,0)
 assert(paths.length>10)
 const {x,y,id}=j.space.hits[1]
 j.space.aim={x,y,fresh:true}
 render(0)
 assert.equal(j.space.hover,id)
 assert.deepEqual(labels,[j.space.records[id].name,'\u2248 '+j.space.records[id].closest.name])
 j.space.aim=null
 render(0);assert.equal(labels.length,0)
 const mid=render(.31)
 assert.equal(paths.length+labels.length,0)
 assert(!Buffer.from(mid).equals(idle))
 render(.56)
 assert(Buffer.from(render(.31)).equals(mid),'scroll must reverse')
 assert(Buffer.from(render(0)).equals(idle),'idle must be restored')
 assert(Buffer.from(render(5)).equals(idle),'Motion must rejoin the same animation')
 console.log('Verified field, hover, rewind and loop at',w,h)
}
