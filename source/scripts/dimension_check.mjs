import assert from 'node:assert/strict';
import {dimensionLabel,textBaseline} from '../dimensionLayout.js';
for(const [a,b] of [[{x:0,y:0},{x:100,y:0}],[{x:0,y:0},{x:100,y:100}],[{x:100,y:0},{x:0,y:100}],[{x:0,y:0},{x:0,y:100}],[{x:0,y:0},{x:.01,y:.001}]]){
 const d=dimensionLabel(a,b,10),reverse=dimensionLabel(b,a,10),m={x:(a.x+b.x)/2,y:(a.y+b.y)/2};
 assert.equal(d.align,'center');assert.ok(d.angle>-Math.PI/2-1e-9&&d.angle<=Math.PI/2+1e-9);
 assert.ok(Math.abs(d.x-reverse.x)<1e-9&&Math.abs(d.y-reverse.y)<1e-9&&Math.abs(d.angle-reverse.angle)<1e-9);
 assert.ok(Math.abs((d.x-m.x)*Math.cos(d.angle)+(d.y-m.y)*Math.sin(d.angle))<1e-9);
 assert.ok(Math.abs(Math.hypot(d.x-m.x,d.y-m.y)-4.2)<1e-9);
 const [p,q]=textBaseline(d,24);assert.ok(Math.abs((p.x+q.x)/2-d.x)<1e-9&&Math.abs((p.y+q.y)/2-d.y)<1e-9);
 assert.equal(d.text,String(+Math.hypot(b.x-a.x,b.y-a.y).toFixed(3)));
}
console.log('PASS: horizontal, diagonal, reverse, vertical, short dimension anchor and center baseline');
