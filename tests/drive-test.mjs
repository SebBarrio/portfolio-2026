import {navigation} from '../cobalt/route.js'
import assert from 'node:assert/strict'
for(let t of [[],[.6,7,29,44,65],[1,1.3,2,12,18,30,39,43,55,70,80]]){
let n=navigation(),resume=0,armed=false,old,index,m=0,i=0,reach=0
console.log('first',n.route)
for(i=0;i<240*60&&!n.passes;i++){
 if(m<t.length&&i>=t[m]*60){
 if(!armed){old=n.mode;index=n.index;armed=true}
 assert(n.click(7*Math.sin(m*11),5*Math.cos(m*17)));m++
 }
 let mode=n.mode
 n.tick(1/60)
 assert(n.clear(n.x,n.z),[i,n.x,n.z])
 if(mode==='detour'&&n.mode==='return')reach++
 if(armed&&n.mode===old){assert.equal(n.index,index);resume++;armed=false}
}
assert.equal(n.passes,1);assert(!armed)
console.log({seconds:i/60,requested:t.length,reach,resume,observed:n.grid.filter(v=>v).length,linearError:(n.left+n.right)*.413*.5-n.distance,angularError:(n.right-n.left)*.413/1.652-n.turn})
}
