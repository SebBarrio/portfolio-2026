import assert from 'node:assert/strict'
import {journey} from '../cobalt/journey.js'
const j=journey(),space=j.space
assert.equal(space.records.length,60)
assert.equal(space.groups.length,5)
for(let g of space.groups){
 assert.equal(g.members.length,12)
 assert.equal(new Set(g.members.map(q=>q.family)).size,1)
 for(let q of g.members){
 assert.equal(q.closest.id,q.id^1)
 for(let other of space.records)if(other!==q)
 assert(q.cosine+1e-8>=q.pos.clone().normalize().dot(other.pos.clone().normalize()))
 }
}
const home=j.compute(0,0,1.23)
assert.equal(home.cloud.source.count,67000)
assert(home.cloud.source.verts.every(Number.isFinite))
assert(home.cloud.echo.verts.every(Number.isFinite))
assert.deepEqual(home.cloud.echo.names,['Planetary train','Planetary train','Ball bearing'])
let camera=j.camera.position.toArray()
for(let dt of [1,5,60,3600]){
 let state=j.compute(0,dt,1.23)
 assert.equal(state.real,0);assert.equal(state.intro,0);assert.equal(state.cloud.position,0)
 assert.deepEqual(j.camera.position.toArray(),camera)
}
for(let i=0;i<=100;i++){
 let r=j.compute(i/100,1/60,1.23)
 assert(r.cloud||r.real===1)
 if(r.cloud)assert(Math.abs(r.real+r.cloud.opacity-1)<.001)
}
assert(!j.compute(1,0,1.23).cloud)
let end=j.compute(5,0,1.23)
assert.equal(end.cloud.position,0)
assert.deepEqual(j.camera.position.toArray(),camera)
assert(end.cloud.source.verts.every(Number.isFinite))
assert.equal(j.compute(0,1,1.23).intro,0)
console.log('60 cosine matches, five families, idle state, morph, and return verified')
