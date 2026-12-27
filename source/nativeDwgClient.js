export const nativeDwgSmallLimit=5*1024*1024,nativeDwgLimit=64*1024*1024;
export const needsLargeDwg=file=>file?.size>nativeDwgSmallLimit;
export function largeSaveAvailable(){return !!(navigator.storage?.getDirectory&&navigator.locks&&globalThis.isSecureContext);}
export async function dwgEligible(file){return !!file&&/\.dwg$/i.test(file.name)&&file.size<=nativeDwgLimit&&file.size>6&&(!needsLargeDwg(file)||largeSaveAvailable())&&await file.slice(0,6).text()==='AC1015';}
export function saveNativeDwg(file,items,progress,signal){return new Promise((resolve,reject)=>{
 const large=needsLargeDwg(file);
 if(signal?.aborted)return reject(Error('DWG 저장을 취소했습니다.'));
 const worker=large?new Worker(new URL('./nativeDwgLargeSaveWorker.js',import.meta.url),{type:'module'}):new Worker(new URL('./nativeDwgWorker.js',import.meta.url),{type:'module'});let done=false;
 const abort=()=>finish(reject,Error('DWG 저장을 취소했습니다. 원본과 마크업을 유지합니다.'));
 const finish=(fn,v)=>{if(done)return;done=true;clearTimeout(timeout);signal?.removeEventListener('abort',abort);worker.terminate();fn(v);};
 const timeout=setTimeout(()=>finish(reject,Error('DWG 검사 시간이 초과되었습니다. 원본과 임시저장은 그대로 있습니다.')),large?480000:120000);
 signal?.addEventListener('abort',abort,{once:true});
 worker.onerror=()=>finish(reject,Error('DWG 전용 저장 엔진 오류. DXF/PDF 저장을 사용하세요.'));
 worker.onmessageerror=()=>finish(reject,Error('DWG 저장 결과를 읽을 수 없습니다.'));
 worker.onmessage=({data})=>{if(data.phase){progress?.(data.phase);return;}if(data.error)return finish(reject,Error(data.error));if(!(data.bytes instanceof ArrayBuffer)||data.bytes.byteLength<7||new TextDecoder().decode(new Uint8Array(data.bytes,0,6))!=='AC1015'||!Number.isSafeInteger(data.report?.records)||data.report.records<=0||data.report.added!==items.length+1)return finish(reject,Error('DWG 저장 결과 또는 필기 개수 검증이 일치하지 않습니다.'));finish(resolve,{blob:new Blob([data.bytes],{type:'application/acad'}),report:data.report});};
 worker.postMessage({file,items});
});}
