import assert from 'node:assert/strict';
import {cut,inside,smooth} from '../ink.js';
const p=(x,y=0)=>({x,y});
const line=[p(-100),p(100)];
for(const [a,b] of [[p(0),p(0)],[p(0,-100),p(0,100)],[p(0,100),p(0,-100)]]){
 const parts=cut(line,a,b,12);
 assert.equal(parts.length,2);
 assert.ok(Math.abs(parts[0].at(-1).x+12)<1e-8);
 assert.ok(Math.abs(parts[1][0].x-12)<1e-8);
}
assert.equal(cut(line,p(0,14),p(1,14),12)[0],line);
assert.deepEqual(cut(line,p(-100),p(100),1),[]);
const loop=[p(-2,-2),p(2,-2),p(2,2),p(-2,2)];
assert.ok(inside(p(0),loop)&&!inside(p(3),loop));
const curve=smooth([{x:0,y:0,w:1},{x:1,y:2,w:2},{x:2,y:2,w:3}]);
assert.ok(curve.every(v=>Number.isFinite(v.w)));
console.log('Ink geometry passed');
