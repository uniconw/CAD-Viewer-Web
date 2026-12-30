import assert from 'node:assert/strict';
import Zip from 'jszip';
import {assertDocumentSize,inspectOfficeArchive,documentLimit,MiB,localPdfRange} from '../documentInput.js';
assert.doesNotThrow(()=>assertDocumentSize({size:100*MiB}));
assert.throws(()=>assertDocumentSize({size:documentLimit+1}),/100MB/);
assert.throws(()=>assertDocumentSize({size:0}),/빈 문서/);
const z=new Zip();z.file('xl/workbook.xml','<workbook/>');const data=await z.generateAsync({type:'uint8array'});
assert.equal((await inspectOfficeArchive(new Blob([data]))).entries,2);
const view=new DataView(data.buffer,data.byteOffset,data.byteLength);
let i=0;while(i+46<data.length&&view.getUint32(i,true)!==0x02014b50)i++;
assert(i+46<data.length);view.setUint32(i+24,97*MiB,true);
await assert.rejects(inspectOfficeArchive(new Blob([data])),/용량/);
await assert.rejects(inspectOfficeArchive(new Blob(['not zip'])),/구조/);
let got=[],failure;
class FakeTransport{onDataRange(begin,bytes){got.push([begin,Array.from(bytes)])}}
const blob=new Blob([new Uint8Array([1,2,3,4,5])]);const transport=localPdfRange({PDFDataRangeTransport:FakeTransport},blob,new Uint8Array([1]),e=>failure=e);
transport.requestDataRange(1,4);await new Promise(r=>setTimeout(r,10));assert.deepEqual(got,[[1,[2,3,4]]]);transport.requestDataRange(4,9);assert(failure);transport.abort();transport.requestDataRange(0,5);await new Promise(r=>setTimeout(r,5));assert.equal(got.length,1);
console.log('PASS document boundary, malformed/expanded archive guard, local PDF range and abort');
