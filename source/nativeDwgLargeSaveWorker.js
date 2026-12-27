import pako from 'pako';
import {snapshotLines,createStreamingVerifier,createSnapshotLineSink} from './nativeDwgStreamVerify.js';
import {createSnapshotStore} from './nativeDwgSnapshotStore.js';
// This research worker is not connected to the production export UI.
const ceiling=64*1024*1024;
const fail=(s)=>{throw Error(s);};
async function execute({file,items}){
 let M,store,opened=false,errorMessage;
 try{
  if(!(file instanceof Blob)||file.size>ceiling||await file.slice(0,6).text()!=='AC1015'||!Array.isArray(items)||!items.length||items.length>2500)fail('DWG 2000 연구용 시험 저장 범위');
  const {default:factory}=await import(/* @vite-ignore */new URL('./native-dwg-large-engine.mjs',import.meta.url).href);
  const response=await fetch(new URL('./native-dwg-large-engine.wasm.gz',import.meta.url));if(!response.ok)fail('DWG 저장 엔진을 불러올 수 없습니다.');
  const bytes=new Uint8Array(await response.arrayBuffer());if(bytes.length>8*1024*1024)fail('DWG 엔진 용량 확인 실패');
  const wasmBinary=pako.ungzip(bytes);if(wasmBinary.length>28*1024*1024)fail('DWG 엔진 크기 확인 실패');M=await factory({wasmBinary,print:()=>{},printErr:()=>{}});const fs=M.FS;
  const phase=text=>postMessage({phase:text,wasmMiB:Math.round(M.HEAPU8.length/1048576)});
  function call(name,types,args){const n=M.ccall(name,'number',types,args);if(n<0)fail('지원하지 않는 도면 구조 또는 저장 오류 ('+(-n)+')');return n;}
  store=await createSnapshotStore(fs);
  phase('원본 읽기');{const input=new Uint8Array(file.size);for(let offset=0;offset<file.size;offset+=1024*1024){const b=new Uint8Array(await file.slice(offset,offset+1024*1024).arrayBuffer());input.set(b,offset);}fs.writeFile('/source.dwg',input,{canOwn:true});}
  opened=true;call('arch_open',['string'],['/source.dwg']);fs.unlink('/source.dwg');phase('원본 객체 검사');
  const before=await store.snapshot('before',()=>call('arch_snapshot_stream',[],[]));
  // A random suffix avoids an additional complete snapshot pass; native
  // layer creation and the independent verifier both reject collisions.
  const layerName='ARCH-NOTE-MARKUP-'+crypto.randomUUID().slice(0,8).toUpperCase();
  call('arch_begin',['string'],[layerName]);phase('마크업 추가');
  for(const p of items){
   if(p.kind==='path'){const buf=new Float64Array(p.xy),w=p.widths?new Float64Array(p.widths):null,ptr=M._malloc(buf.byteLength+(w?.byteLength||0));if(!ptr)fail('마크업 메모리 부족');try{M.HEAPF64.set(buf,ptr/8);if(w){if(w.length!==buf.length/2)throw Error('필기 굵기 개수 불일치');M.HEAPF64.set(w,(ptr+buf.byteLength)/8);p.aci=call('arch_path_widths',['number','number','number','number'],[ptr,ptr+buf.byteLength,buf.length/2,p.rgb]);}else p.aci=call('arch_path',['number','number','number'],[ptr,buf.length/2,p.rgb]);}finally{M._free(ptr);}}
   else if(p.kind==='text')p.aci=call('arch_text',['string','number','number','number','number','number','number','number','number'],[p.text,p.x,p.y,p.h,p.angle,p.center?1:0,p.ax,p.ay,p.rgb]);else fail('잘못된 마크업');
  }
  phase('DWG 기록');call('arch_write',['string'],['/output.dwg']);M._arch_close();opened=false;
  phase('복사본 재해석');opened=true;call('arch_open',['string'],['/output.dwg']);
  phase('객체별 원본 보존 검사');const verifier=createStreamingVerifier(snapshotLines(before.read,before.size),{layerName,items}),sink=createSnapshotLineSink(v=>verifier.line(v));
  store.verify(sink,()=>call('arch_snapshot_stream',[],[]));const report=verifier.finish();M._arch_close();opened=false;
  const output=fs.readFile('/output.dwg');if(new TextDecoder().decode(output.subarray(0,6))!=='AC1015')fail('출력 DWG 버전 불일치');
  await store.close();store=null;postMessage({bytes:output.buffer,report},[output.buffer]);
 }catch(error){errorMessage=String(error?.message||error);}
 finally{if(opened)try{M._arch_close();}catch{};if(store)try{await store.close();}catch{}}
 if(errorMessage)postMessage({error:errorMessage});
}
self.onmessage=async({data})=>{
 try{
  if(!navigator.locks)throw Error('이 기기에서는 대용량 DWG 임시저장 잠금을 지원하지 않습니다.');
  await navigator.locks.request('arch-note-native-dwg-large-export',{mode:'exclusive',ifAvailable:true},async lock=>{
   if(!lock)throw Error('이미 다른 대용량 DWG 저장이 진행 중입니다.');
   await execute(data);
  });
 }catch(error){postMessage({error:String(error?.message||error)});}
};
