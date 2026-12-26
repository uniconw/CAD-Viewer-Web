export const nativeDwgLimit=5*1024*1024;
export async function dwgEligible(file){return !!file&&/\.dwg$/i.test(file.name)&&file.size<=nativeDwgLimit&&file.size>6&&await file.slice(0,6).text()==='AC1015';}
export function saveNativeDwg(file,items,progress){return new Promise((resolve,reject)=>{
 const worker=new Worker(new URL('./nativeDwgWorker.js',import.meta.url),{type:'module'});let done=false;
 const finish=(fn,v)=>{if(done)return;done=true;clearTimeout(timeout);worker.terminate();fn(v);};
 const timeout=setTimeout(()=>finish(reject,Error('DWG 검사 시간이 초과되었습니다. 원본과 임시저장은 그대로 있습니다.')),120000);
 worker.onerror=()=>finish(reject,Error('DWG 전용 저장 엔진 오류. DXF/PDF 저장을 사용하세요.'));
 worker.onmessageerror=()=>finish(reject,Error('DWG 저장 결과를 읽을 수 없습니다.'));
 worker.onmessage=({data})=>{if(data.phase){progress?.(data.phase);return;}if(data.error)return finish(reject,Error(data.error));if(!(data.bytes instanceof ArrayBuffer)||!data.report)return finish(reject,Error('DWG 저장 결과가 검증되지 않았습니다.'));finish(resolve,{blob:new Blob([data.bytes],{type:'application/acad'}),report:data.report});};
 worker.postMessage({file,items});
});}
