/* Research-only benchmark. Inputs/outputs stay outside repository. */
import fs from 'node:fs';import os from 'node:os';import path from 'node:path';import zlib from 'node:zlib';
import factory from '../public/assets/native-dwg-large-engine.mjs';
import {snapshotLines,verifyDwgCandidateStream} from '../nativeDwgStreamVerify.js';
const [source,output]=process.argv.slice(2);if(!source||!output)throw Error('source and output required');
const beforeHash=await hash(source),temporary=fs.mkdtempSync(path.join(os.tmpdir(),'dwg-stream-'));if(process.env.KEEP_SNAPSHOTS==='1')console.log('PRIVATE snapshot dir',temporary);
const stats=[];
function log(phase,M){const m=process.memoryUsage();const row={phase,wasmMiB:Math.round(M.HEAPU8.length/1048576),rssMiB:Math.round(m.rss/1048576),jsMiB:Math.round(m.heapUsed/1048576),arrayMiB:Math.round(m.arrayBuffers/1048576)};stats.push(row);console.log(JSON.stringify(row));}
async function hash(f){const {createHash}=await import('node:crypto');const h=createHash('sha256');for await(const b of fs.createReadStream(f))h.update(b);return h.digest('hex');}
let M,fd=-1,written=0;
try {
 M=await factory({wasmBinary:zlib.gunzipSync(fs.readFileSync(new URL('../public/assets/native-dwg-large-engine.wasm.gz',import.meta.url))),print:()=>{},printErr:s=>console.error(s)});const v=M.FS;
 const call=(n,types,args)=>{const ret=M.ccall(n,'number',types,args);if(ret<0){if(n==='arch_open'){M.ccall('arch_diagnose','number',[],[]);log('read rejected',M);}throw Error(n+' failed '+ret);}return ret;};
 const dev=v.makedev(64,0);v.registerDevice(dev,{open(){},close(){},write(_s,buffer,offset,length){if(fd<0)throw Error('snapshot device closed');if(written+length>2*1024*1024*1024)throw Error('snapshot storage limit');const n=fs.writeSync(fd,buffer,offset,length,written);if(n!==length)throw Error('short snapshot write');written+=n;return n;}});v.mkdev('/dev/arch-snapshot',0o666,dev);
 function snapshot(name){const dest=path.join(temporary,name);written=0;fd=fs.openSync(dest,'wx');try{call('arch_snapshot_stream',[],[])}finally{fs.closeSync(fd);fd=-1;}console.log('snapshot bytes',written);return dest;}
 function transferFile(input,dest){const i=fs.openSync(input,'r'),o=v.open(dest,'w'),buf=new Uint8Array(1024*1024);try{for(let off=0,n;(n=fs.readSync(i,buf,0,buf.length,off))>0;off+=n)v.write(o,buf,0,n,off);}finally{fs.closeSync(i);v.close(o);}}
 transferFile(source,'/source.dwg');log('input',M);const n=call('arch_open',['string'],['/source.dwg']);v.unlink('/source.dwg');console.log('records',n);log('decoded',M);
 const before=snapshot('before');log('snapshot 1',M);
 // Find a new markup layer defensively in real deployments. This benchmark uses a fixed synthetic test name.
 const layerName='ARCH-NOTE-LARGE-TEST',items=[{kind:'path',xy:[0,0,100,100,100,200],widths:[1,2,3],rgb:0xff0000},{kind:'text',text:'ARCH NOTE',x:0,y:0,h:30,angle:0.2,center:true,ax:20,ay:10,rgb:0xff6600}];
 if(process.env.MULTI_MARKUP==='1'){for(let i=0;i<20;i++)items.push({kind:'path',xy:[i,10,i+10,20,i+20,30],widths:[.5+i/10,1+i/10,.8+i/10],rgb:(i*123457)&0xffffff});items.push({kind:'text',text:process.env.KOREAN_MARKUP==='1'?'현장 메모 확인':'FIELD NOTE',x:10,y:20,h:15,angle:0,center:false,ax:10,ay:20,rgb:0x3366ff});}
 call('arch_begin',['string'],[layerName]);for(const p of items){if(p.kind==='text'){p.aci=call('arch_text',['string','number','number','number','number','number','number','number','number'],[p.text,p.x,p.y,p.h,p.angle,p.center?1:0,p.ax,p.ay,p.rgb]);continue;}const t=new Float64Array(p.xy),w=p.widths?new Float64Array(p.widths):null,ptr=M._malloc(t.byteLength+(w?.byteLength||0));if(!ptr)throw Error('malloc');try{M.HEAPF64.set(t,ptr/8);if(w){M.HEAPF64.set(w,(ptr+t.byteLength)/8);p.aci=call('arch_path_widths',['number','number','number','number'],[ptr,ptr+t.byteLength,t.length/2,p.rgb]);}else p.aci=call('arch_path',['number','number','number'],[ptr,t.length/2,p.rgb]);}finally{M._free(ptr);}}
 log('markup',M);call('arch_write',['string'],['/output.dwg']);log('encoded',M);M._arch_close();log('closed',M);
 const n2=call('arch_open',['string'],['/output.dwg']);console.log('candidate records',n2);log('redecoded',M);
 const after=snapshot('after');M._arch_close();log('snapshot 2',M);
 function lines(p){const f=fs.openSync(p,'r');return {f,lines:snapshotLines((b,at,n)=>fs.readSync(f,b,0,n,at),fs.fstatSync(f).size)};}
 const a=lines(before),b=lines(after);let report;try{report=verifyDwgCandidateStream(a.lines,b.lines,{layerName,items});}finally{fs.closeSync(a.f);fs.closeSync(b.f);}
 log('verified',M);const bytes=v.readFile('/output.dwg');if(Buffer.from(bytes.subarray(0,6)).toString()!=='AC1015')throw Error('output version');fs.writeFileSync(output,bytes,{flag:'wx'});if(await hash(source)!==beforeHash)throw Error('source changed');console.log('PASS',JSON.stringify({...report,inputBytes:fs.statSync(source).size,outputBytes:bytes.length,sourceHashUnchanged:true,stats}));
} finally{if(fd>=0)fs.closeSync(fd);if(process.env.KEEP_SNAPSHOTS!=='1')fs.rmSync(temporary,{recursive:true,force:true});}
