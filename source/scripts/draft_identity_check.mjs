import assert from 'node:assert/strict';
import {webcrypto} from 'node:crypto';
import {fileFingerprint,validPayload,CHUNK} from '../draftRecovery.js';
if(!globalThis.crypto)globalThis.crypto=webcrypto;
const bytes=new Uint8Array(CHUNK*2+17);for(let i=0;i<bytes.length;i++)bytes[i]=i%251;
const original=new Blob([bytes]);
let max=0,reads=0;
const wrapped={size:original.size,slice(a,b){max=Math.max(max,b-a);reads++;return original.slice(a,b)}};
const fingerprint=await fileFingerprint(wrapped);
assert.equal(max,CHUNK);assert.equal(reads,3);
assert.equal(fingerprint,await fileFingerprint(new Blob([bytes])));
for(const offset of [0,CHUNK-1,CHUNK,bytes.length-1]){
 const modified=bytes.slice();modified[offset]^=0x1;
 assert.notEqual(fingerprint,await fileFingerprint(new Blob([modified])));
}
const mark={kind:'pen',points:[{x:1,y:2}],size:3,color:'#ff0000'};
assert(validPayload({kind:'cad',marks:[mark]},'cad'));
assert(!validPayload({kind:'cad',marks:[{...mark,points:[{x:NaN,y:1}]}]},'cad'));
assert(!validPayload({kind:'document',pages:[[-1,[mark]]],current:0},'document'));
console.log('PASS complete-file fingerprint, every chunk, max 1 MiB read, corrupt markup rejected');
