import assert from 'node:assert/strict';
import {snapshotLines,verifyDwgCandidateStream as verify,createStreamingVerifier,createSnapshotLineSink} from '../nativeDwgStreamVerify.js';
const H=x=>[0,1,x],R=x=>[5,1,x,x],original={FILEHEADER:{version:'AC1015',codepage:30},HEADER:{HANDSEED:H(4),LUNITS:2},CLASSES:[],OBJECTS:[{object:'LAYER_CONTROL',handle:H(1),entries:[]},{object:'BLOCK_HEADER',name:'*Model_Space',handle:H(2),first_entity:R(3),last_entity:R(3)},{entity:'LINE',handle:H(3),next_entity:R(0),start:[0,0,0],end:[1,1,0]}],Template:{measurement:0}};
const output=structuredClone(original);output.HEADER.HANDSEED=H(6);output.OBJECTS[0].entries.push(R(4));output.OBJECTS[1].last_entity=R(5);output.OBJECTS[2].next_entity=R(5);output.OBJECTS.push({object:'LAYER',handle:H(4),name:'ARCH-NOTE-MARKUP',ownerhandle:R(1),flag0:16},{entity:'LWPOLYLINE',handle:H(5),layer:R(4),color:{index:1},entmode:2,invisible:0,nolinks:0,prev_entity:R(3),next_entity:R(0),flag:32,points:[[0,0],[1,1]],widths:[{start:1,end:2},{start:2,end:2}]});
const plan={layerName:'ARCH-NOTE-MARKUP',items:[{kind:'path',xy:[0,0,1,1],widths:[1,2],aci:1}]};
function lines(s){
 const t=JSON.stringify(s).replace(/"OBJECTS":\[/,'"OBJECTS":[\n').replace(/\},\{"(?:entity|object)":/g,m=>m.replace('},{','}\n,{')).replace(/\}\],"Template"/,'}\n],"Template"');
 const buf=Buffer.from(t);return snapshotLines((b,at,n)=>{n=Math.min(n,7);b.set(buf.subarray(at,at+n));return n;},buf.length);
}
assert.deepEqual(verify(lines(original),lines(output),plan),{records:3,added:2});
for(const change of [x=>x.OBJECTS.splice(2,1),x=>x.OBJECTS.pop(),x=>{[x.OBJECTS[1],x.OBJECTS[2]]=[x.OBJECTS[2],x.OBJECTS[1]]},x=>x.OBJECTS[2].end[0]=2,x=>x.OBJECTS[2].handle=H(30),x=>x.OBJECTS[0].entries[0]=R(5),x=>x.OBJECTS[4].layer=R(2),x=>x.OBJECTS[4].points[1]=[9,8],x=>x.HEADER.LUNITS=3,x=>x.FILEHEADER.version='AC1027',x=>x.OBJECTS[1].last_entity=R(4),x=>x.OBJECTS[4].color.index=7,x=>x.OBJECTS[4].prev_entity=R(0),x=>x.OBJECTS[4].next_entity=R(3),x=>x.OBJECTS[4].invisible=1,x=>x.OBJECTS[4].entmode=1,x=>x.OBJECTS[4].widths[0].end=1,x=>x.OBJECTS[3].flag0=18,x=>x.OBJECTS[3].ownerhandle=R(3),x=>x.Template.measurement=1,x=>x.OBJECTS[4].handle=H(3)]){const x=structuredClone(output);change(x);assert.throws(()=>verify(lines(original),lines(x),plan));}
console.log('PASS streaming record comparison, tiny fragmented reads, structural corruption, duplicate IDs, metadata');

function push(a,b){const verifier=createStreamingVerifier(lines(a),plan),sink=createSnapshotLineSink(v=>verifier.line(v));const buf=Buffer.from([...lines(b)].join('\n'));for(let at=0;at<buf.length;at+=3)sink.write(buf.subarray(at,at+3));sink.finish();return verifier.finish();}
assert.deepEqual(push(original,output),{records:3,added:2});
const changed=structuredClone(output);changed.OBJECTS[2].end[0]=99;assert.throws(()=>push(original,changed));
console.log('PASS push-mode candidate verification');
