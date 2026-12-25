import assert from 'node:assert/strict';
import {boundedScale,darkenPixels} from '../documentRendering.js';
const pixel=(r,g,b)=>Array.from(darkenPixels(new Uint8ClampedArray([r,g,b,255]))).slice(0,3);
assert.deepEqual(pixel(255,255,255),[32,32,32]);
assert.deepEqual(pixel(0,0,0),[226,226,226]);
assert.deepEqual(pixel(255,0,0),[255,0,0]);
let prev=pixel(255,255,255);
for(let i=1;i<=255;i++){
 const next=pixel(255,255-i,255-i);
 assert.ok(next[0]>=prev[0]&&next[1]<=prev[1]&&next[2]<=prev[2]);
 assert.ok(next.every((v,j)=>Math.abs(v-prev[j])<=1),'red antialias edge is continuous');
 prev=next;
}
for(let r=0;r<=255;r+=5)for(let g=0;g<=255;g+=5)for(let b=0;b<=255;b+=5){
 const q=pixel(r,g,b);
 assert.equal(q[0]-q[1],r-g);assert.equal(q[1]-q[2],g-b);
}
for(const [w,h,desired] of [[793,1122,2.5],[3500,3600,2.5],[200,30000,3],[1,1,4],[960,540,2.5]]){
 const scale=boundedScale(w,h,desired);const sw=Math.ceil(w*scale),sh=Math.ceil(h*scale);
 assert.ok(sw<=4096&&sh<=4096&&sw*sh<=6000000);
}
console.log('PASS: neutral/chroma continuity, saturation, image density budget');
