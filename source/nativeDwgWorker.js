import pako from 'pako';
import {parseDwgSnapshot,verifyDwgCandidate} from './nativeDwgVerify.js';
const MAX_BYTES=5*1024*1024;
const failure=(why)=>{throw Error(why);};
self.onmessage=async({data:{file,items}})=>{
 try{
  if(!(file instanceof Blob)||file.size>MAX_BYTES||await file.slice(0,6).text()!=='AC1015'||!Array.isArray(items)||!items.length||items.length>2500)failure('DWG 2000 · 5MB 이내 시험 저장만 지원합니다.');
  const {default:factory}=await import(/* @vite-ignore */new URL('./native-dwg-engine.mjs',import.meta.url).href);
  const binary=await fetch(new URL('./native-dwg-engine.wasm.gz',import.meta.url));if(!binary.ok)failure('DWG 저장 엔진을 불러올 수 없습니다.');const packed=new Uint8Array(await binary.arrayBuffer());if(packed.length>8*1024*1024)failure('DWG 엔진 용량 확인 실패');const wasmBinary=pako.ungzip(packed);if(wasmBinary.length>28*1024*1024)failure('DWG 엔진 크기 확인 실패');const M=await factory({wasmBinary,print:()=>{},printErr:()=>{}}),fs=M.FS;
  const phase=(text)=>postMessage({phase:text});
  function call(name,types,args){const n=M.ccall(name,'number',types,args);if(n<0)failure('지원하지 않는 도면 구조 또는 저장 오류 ('+(-n)+')');return n;}
  fs.writeFile('/source.dwg',new Uint8Array(await file.arrayBuffer()));
  phase('원본 검사');call('arch_open',['string'],['/source.dwg']);call('arch_snapshot',['string'],['/before.json']);
  const before=parseDwgSnapshot(fs.readFile('/before.json'));fs.unlink('/before.json');
  const used=new Set(before.OBJECTS.filter(o=>o.object==='LAYER').map(o=>String(o.name).toUpperCase()));let layerName='ARCH-NOTE-MARKUP';for(let i=1;used.has(layerName);i++)layerName='ARCH-NOTE-MARKUP-'+i;
  call('arch_begin',['string'],[layerName]);phase('마크업 추가');
  for(const p of items){
   if(p.kind==='path'){const buf=new Float64Array(p.xy),w=p.widths?new Float64Array(p.widths):null,ptr=M._malloc(buf.byteLength+(w?.byteLength||0));if(!ptr)failure('마크업 메모리 부족');try{M.HEAPF64.set(buf,ptr/8);if(w){if(w.length!==buf.length/2)throw Error('필기 굵기 개수 불일치');M.HEAPF64.set(w,(ptr+buf.byteLength)/8);p.aci=call('arch_path_widths',['number','number','number','number'],[ptr,ptr+buf.byteLength,buf.length/2,p.rgb]);}else p.aci=call('arch_path',['number','number','number'],[ptr,buf.length/2,p.rgb]);}finally{M._free(ptr);}}
   else if(p.kind==='text')p.aci=call('arch_text',['string','number','number','number','number','number','number','number','number'],[p.text,p.x,p.y,p.h,p.angle,p.center?1:0,p.ax,p.ay,p.rgb]);else failure('잘못된 마크업');
  }
  phase('DWG 기록');call('arch_write',['string'],['/output.dwg']);M._arch_close();fs.unlink('/source.dwg');
  phase('복사본 재해석 · 원본 대조');call('arch_open',['string'],['/output.dwg']);call('arch_snapshot',['string'],['/after.json']);M._arch_close();
  const after=parseDwgSnapshot(fs.readFile('/after.json'));fs.unlink('/after.json');const report=verifyDwgCandidate(before,after,{layerName,items});
  const output=fs.readFile('/output.dwg');if(new TextDecoder().decode(output.subarray(0,6))!=='AC1015')failure('출력 DWG 버전 불일치');
  postMessage({bytes:output.buffer,report},[output.buffer]);
 }catch(error){postMessage({error:String(error?.message||error)});}
};
