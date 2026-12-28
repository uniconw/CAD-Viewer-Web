// Research only. This exercises the exact deployed WASM on public AC1032 samples.
// The production gate rejects them; no candidate leaves the isolated WASM FS.
import {createHash} from 'node:crypto';
import fs from 'node:fs';import zlib from 'node:zlib';import os from 'node:os';import {join} from 'node:path';
import factory from '../../public/assets/native-dwg-large-engine.mjs';
import {same,id,type,parseDwgJsonValue,ref,near} from '../../nativeDwgVerify.js';
const approvedPublicHashes=new Set([
 'cbbac87415e5fc90ab8b0fad2df7cdbf6dda55907c7bf58694a7606d008ad4ef',
 '95cc558d02a2596d13ce2a8da30e22c734a5fba7e0ba990fcf203955674c7f88'
]);
for(const path of process.argv.slice(2)){
 const source=fs.readFileSync(path);
 if(!approvedPublicHashes.has(createHash('sha256').update(source).digest('hex'))){
  throw Error('Only the two pinned public LibreDWG fixtures may be used by this research probe');
 }
 const M=await factory({wasmBinary:zlib.gunzipSync(fs.readFileSync(new URL('../../public/assets/native-dwg-large-engine.wasm.gz',import.meta.url))),print:()=>{},printErr:s=>console.error(s)});
 const call=(n,t=[],a=[])=>M.ccall(n,'number',t,a);
 const temp=fs.mkdtempSync(join(os.tmpdir(),'dwg-public-only-'));let fd=-1,bytes=0;
 const v=M.FS,dev=v.makedev(64,0);v.registerDevice(dev,{open(){},close(){},write(_s,b,o,n){if(bytes+n>256*1024*1024)throw Error('snapshot cap');const written=fs.writeSync(fd,b,o,n,bytes);bytes+=written;return written}});v.mkdev('/dev/arch-snapshot',0o666,dev);
 const snapshot=name=>{const file=join(temp,name.replace(/^\//,''));fd=fs.openSync(file,'wx');bytes=0;try{const rc=call('arch_snapshot_stream');if(rc<0)throw Error('snapshot '+rc)}finally{fs.closeSync(fd);fd=-1}return parseDwgJsonValue(fs.readFileSync(file,'utf8'))};
 const xy=[0,0,100,100],layerName='ARCH-NOTE-RESEARCH';
 try{
  if(source.subarray(0,6).toString()!=='AC1032')throw Error('AC1032 required');
  M.FS.writeFile('/source.dwg',source);const gate=call('arch_open',['string'],['/source.dwg']);
  if(gate!==-101)throw Error('Unexpected production gate '+gate);
  const before=snapshot('/before.json');
  if(call('arch_begin',['string'],[layerName])!==0)throw Error('begin');
  const ptr=M._malloc(32);M.HEAPF64.set(xy,ptr/8);const aci=call('arch_path',['number','number','number'],[ptr,2,0xff0000]);M._free(ptr);if(aci<0)throw Error('markup '+aci);
  const rc=call('arch_write',['string'],['/output.dwg']);if(rc!==0)throw Error('write '+rc);
  const output=M.FS.readFile('/output.dwg');if(Buffer.from(output.subarray(0,6)).toString()!=='AC1032')throw Error('version downgrade');
  M._arch_close();if(call('arch_open',['string'],['/output.dwg'])!==-101)throw Error('candidate header');
  const after=snapshot('/after.json');
  const map=new Map(after.OBJECTS.map(o=>[id(o),o])),original=new Set(before.OBJECTS.map(id));
  let missing=0,changed=0,expectedChanges=[],semanticChanges=[];
  const extras=after.OBJECTS.filter(o=>!original.has(id(o)));
  const layer=extras.find(o=>type(o)==='LAYER'),line=extras.find(o=>type(o)==='LWPOLYLINE');
  const typeOk=extras.length===2&&layer?.name===layerName&&Array.isArray(line?.points)&&line.points.length===2&&line.points.every((p,i)=>p.every((v,j)=>near(v,xy[2*i+j])))&&ref(line.layer)===id(layer);
  for(const a of before.OBJECTS){const b=map.get(id(a));if(!b){missing++;continue}for(const k of new Set([...Object.keys(a),...Object.keys(b)])){
   if(['size','bitsize'].includes(k)||same(a[k],b[k]))continue;changed++;const row=[type(a),k];
   const append=Array.isArray(a[k])&&Array.isArray(b[k])&&b[k].length===a[k].length+1&&a[k].every((v,i)=>same(v,b[k][i]));
   if((type(a)==='LAYER_CONTROL'&&k==='entries'&&append&&ref(b[k].at(-1))===id(layer))||
     (type(a)==='BLOCK_HEADER'&&String(a.name).toLowerCase()==='*model_space'&&k==='entities'&&append&&ref(b[k].at(-1))===id(line)))expectedChanges.push(row);
   else if(semanticChanges.length<20)semanticChanges.push(row);
  }}
  const headers=Object.keys(before.HEADER).filter(k=>k!=='HANDSEED'&&!same(before.HEADER[k],after.HEADER[k]));
  const other=Object.keys(before).filter(k=>!['OBJECTS','HEADER','created_by'].includes(k)&&!same(before[k],after[k]));
  const otherDetail=[];function difference(a,b,path){if(same(a,b)||otherDetail.length>=160)return;if(a&&b&&typeof a==='object'&&typeof b==='object'){for(const k of new Set([...Object.keys(a),...Object.keys(b)]))difference(a[k],b[k],path+'.'+k);}else otherDetail.push({path,before:typeof a==='string'&&a.length>160?'string len '+a.length:a,after:typeof b==='string'&&b.length>160?'string len '+b.length:b});}
  for(const k of other)difference(before[k],after[k],k);
  console.log(JSON.stringify({file:path.split('/').at(-1),sourceRecords:before.OBJECTS.length,candidateRecords:after.OBJECTS.length,missing,changed,expectedChanges,semanticChanges,headers,other,otherDetail,markupVerified:typeOk,sourceBytes:source.length,candidateBytes:output.length,verdict:'RESEARCH_ONLY_NO_EXPORT'}));
 }catch(e){console.log('REJECTED',path.split('/').at(-1),e.message)}finally{M._arch_close();fs.rmSync(temp,{recursive:true,force:true})}
}
