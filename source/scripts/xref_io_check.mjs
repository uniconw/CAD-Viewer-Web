// Run the exact injected MEMFS adapter with seek and EOF requests.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const worker=readFileSync('dist/assets/libredwg-parser-worker.js','utf8');
const part=worker.slice(worker.indexOf('function mountReference'),worker.indexOf('const cadOverlayOnly'));
const requests=[];
class Reader {
 readAsArrayBuffer({start,end}){
  requests.push(end-start);
  const bytes=new Uint8Array(end-start);
  for(let i=0;i<bytes.length;i++)bytes[i]=(i+start)%251;
  return bytes.buffer;
 }
}
const mount=Function('FileReaderSync',part+';return mountReference')(Reader);
const block=1024*1024,size=150*block;
const node={stream_ops:{llseek:true}};
mount({writeFile:(path,data)=>assert.equal(data.length,0),lookupPath:()=>({node})},'tmp.dwg',
 {size,slice:(start,end)=>({start,end})});
assert.equal(node.usedBytes,size);
assert.equal(node.stream_ops.llseek,true);
for(const position of [0,block-7,size-1,size,2*block+1,10]){
 const dst=new Uint8Array(67);
 const n=node.stream_ops.read(null,dst,3,64,position);
 assert.equal(n,Math.min(64,size-position));
 for(let i=0;i<n;i++)assert.equal(dst[i+3],(position+i)%251);
}
assert.equal(Math.max(...requests),block);
console.log('150 MiB virtual file: random reads, block boundary and EOF passed');
