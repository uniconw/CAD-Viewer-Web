import assert from 'node:assert/strict';
import {buildNativeDwgMarkupPlan as plan} from '../nativeDwgMarkupPlan.js';
import {textBaseline} from '../dimensionLayout.js';
const a={x:0,y:0,w:1},b={x:4,y:2,w:3},path=[a,b];
const kind=(kind,extra={})=>({kind,points:path,size:18,weight:2.5,color:'#ff3366',...extra});
const geom=m=>({paths:Array.from({length:{pen:1,cloud:1,arrow:2,leader:3,dim:3,label:0}[m.kind]},()=>m.points),label:['leader','dim','label'].includes(m.kind)?{x:7,y:8,text:m.kind==='dim'?'42.50':m.text,height:3,angle:0.1,align:m.kind==='dim'?'center':undefined}:undefined});
const marks=[kind('pen'),kind('pen',{highlight:true,weight:10}),kind('cloud'),kind('arrow'),kind('leader',{text:'현장 메모'}),kind('dim'),kind('label',{text:'독립 라벨',points:[a]})];
const p=plan(marks,geom,textBaseline);
assert.equal(p.length,14);assert.equal(p.filter(x=>x.kind==='text').length,3);assert.deepEqual(p[0].widths,[1,3]);
assert.equal(p.filter(x=>x.kind==='text').map(x=>x.text).join('|'),'현장 메모|42.50|독립 라벨');
const long=kind('pen',{points:Array.from({length:9000},(_,i)=>({x:i,y:1,w:1}))}),chunks=plan([long],geom,textBaseline);
assert.equal(chunks.length,2);assert.equal(chunks[0].xy.length,16384);assert.deepEqual(chunks[0].xy.slice(-2),chunks[1].xy.slice(0,2));assert.equal(chunks[1].xy.at(-2),8999);
for(const change of [
  x=>x.push(kind('unknown')),
  x=>x.push(kind('pen',{points:[a]})),
  x=>x.push(kind('pen',{points:[a,{x:NaN,y:2}]})),
  x=>x.push(kind('leader',{text:'가'.repeat(100)})),
  x=>x.push(kind('leader',{text:''})),
  x=>x.push(kind('pen',{points:[a,{x:1,y:2,w:0}]})),
 ]){const copy=structuredClone(marks);change(copy);assert.throws(()=>plan(copy,geom,textBaseline));}
assert.throws(()=>plan(marks,m=>m.kind==='arrow'?{paths:[path]}:geom(m),textBaseline));
assert.throws(()=>plan(marks,m=>m.kind==='dim'?{paths:[path,path,path]}:geom(m),textBaseline));
console.log('PASS all markup kinds, split endpoint continuity, pressure widths, UTF-8 labels, missing fragment/label and malformed/cap checks');
