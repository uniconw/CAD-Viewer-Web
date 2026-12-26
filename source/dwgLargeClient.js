import pako from 'pako';
import {decodeDwgChunk} from './dwgStreamCodec.js';
export const isLargeDwg=data=>!!data?.blob&&data.byteLength>=24*1024*1024&&!data.cadOverlay;
// Collect compact transfer buffers, not the giant JS model, until the native
// parser's worker is terminated. Decode at most one batch at a time later.
export function parseLargeDwg(input,url,timeout){
 return new Promise((resolve,reject)=>{
  const worker=new Worker(new URL('libredwg-parser-large-worker.js?v=0.4.9',url),{type:'module'});
  const chunks=new Map();let count=0,nextReport=5000,closed=false;
  const finish=(err,value)=>{
   if(closed)return;closed=true;clearTimeout(timer);worker.terminate();
   if(err){chunks.clear();reject(err)}else resolve(value);
  };
  const timer=setTimeout(()=>finish(new Error('대용량 DWG 해석 시간 초과')),Math.max(timeout||0,300000));
  worker.onerror=e=>finish(new Error(e.message||'대용량 DWG 해석 중단'));
  worker.onmessageerror=()=>finish(new Error('대용량 DWG 데이터 전달 실패'));
  worker.onmessage=e=>{
   const m=e.data;
   if(m?.id!==1)return;
   if(m.archChunk){
    if(typeof m.handle!=='string'||!(m.buffer instanceof ArrayBuffer)||!Number.isInteger(m.count)||m.count<=0||!Number.isSafeInteger(m.rawBytes)||m.rawBytes<=0){finish(new Error('잘못된 DWG 데이터 배치'));return}
    const c=chunks.get(m.handle)||[];c.push({buffer:m.buffer,count:m.count,compressed:m.compressed,rawBytes:m.rawBytes});chunks.set(m.handle,c);count+=m.count;if(count>=nextReport){nextReport=count+5000;globalThis.archLargeProgress?.(count,0)}return;
   }
   if(!m.success){finish(new Error(m.error||'DWG 해석 실패'));return}
   const result=m.data, model=result?.model;
   if(!model?.archLarge||count!==model.archEntityCount){finish(new Error('DWG 객체 전달 개수 불일치'));return}
   let verified=0;
   for(const block of model.tables.BLOCK_RECORD.entries){
    const list=chunks.get(block.handle)||[],c=list.reduce((n,p)=>n+p.count,0);
    if(c!==(block.archCount||0)){finish(new Error('DWG 블록 객체 개수 불일치'));return}
    block.archChunks=list;verified+=c;chunks.delete(block.handle);
   }
   if(chunks.size||verified!==count){finish(new Error('DWG 블록 배치 누락'));return}
   model.archViewportIds=new Map(model.archViewportHandles.sort((a,b)=>parseInt(a,16)-parseInt(b,16)).map((h,i)=>[h,i+1]));
   delete model.archViewportHandles;finish(null,result);globalThis.archLargePhase?.('객체 변환');
  };
  worker.postMessage({id:1,input});
 });
}
export function* takeDwgBatches(block,model){
 const chunks=block.archChunks||[];block.archChunks=[];
 for(let i=0;i<chunks.length;i++){
  const chunk=chunks[i],bytes=chunk.compressed?pako.inflateRaw(new Uint8Array(chunk.buffer)):new Uint8Array(chunk.buffer);
  if(bytes.byteLength!==chunk.rawBytes)throw Error('DWG 객체 배치 해제 오류');
  const batch=decodeDwgChunk(bytes);chunks[i]=null;
  if(!Array.isArray(batch)||batch.length!==chunk.count)throw Error('DWG 객체 배치 손상');
  for(const entity of batch)if(entity.type==='VIEWPORT'&&model.archViewportIds.has(entity.handle))entity.viewportId=model.archViewportIds.get(entity.handle);
  yield batch;
 }
}
