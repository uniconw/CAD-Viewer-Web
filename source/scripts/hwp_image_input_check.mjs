import assert from 'node:assert/strict';import pako from 'pako';import {sniffHwpImage,decodeHwpImage} from '../hwpImage.js';
// Signature + valid dimensions, actual image completeness separately exercised by browsers.
const png=Uint8Array.from([137,80,78,71,13,10,26,10,0,0,0,13,73,72,68,82,0,0,0,8,0,0,0,8]);
const pngLarge=Uint8Array.from(png);pngLarge.set([0,0,255,255,0,0,255,255],16);
const packed=pako.deflateRaw(png);
for(const [payload,compressed] of [[png,false],[packed,true],[png,true],[packed,false]]){
 const a=decodeHwpImage({payload,compressed,mode:compressed?1:2},1024,pako,0,0);assert.equal(a.info.format,'PNG');assert.equal(a.blob.type,'image/png');assert.deepEqual(new Uint8Array(await a.blob.arrayBuffer()),png);
}
assert.equal(sniffHwpImage(Uint8Array.from([71,73,70,56,57,97,1,0,1,0])).format,'GIF');
assert.throws(()=>decodeHwpImage({payload:packed,compressed:true,mode:1},10,pako,1,2),/안전 한도 초과.*페이지 2, 그림 3/);
assert.throws(()=>decodeHwpImage({payload:pngLarge,compressed:false,mode:2},1024,pako,0,0),/해상도 안전 한도/);
assert.throws(()=>decodeHwpImage({payload:new TextEncoder().encode('invalid compressed image'),compressed:true,mode:1},1024,pako,0,0),/압축 해제 실패/);
assert.throws(()=>decodeHwpImage({payload:pako.deflateRaw(Uint8Array.from([1,2,3,4])),compressed:true,mode:1},1024,pako,0,0),/표시 형식 미지원/);
assert.throws(()=>decodeHwpImage({external:true},1024,pako,0,0),/외부 참조 미지원/);
assert.throws(()=>decodeHwpImage({payload:png,compressed:false,mode:3},1024,pako,0,0),/저장 방식 미지원/);
const wmf=Uint8Array.from([215,205,198,154]);assert.throws(()=>decodeHwpImage({payload:wmf,compressed:false,mode:2},1024,pako,0,0),/WMF/);
console.log('PASS HWP raw/deflate/default mode recovery, signature, expansion/pixel budget and fail-closed diagnostics');
