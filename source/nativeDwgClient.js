export const nativeDwgSmallLimit=5*1024*1024,nativeDwgLimit=64*1024*1024;
export const needsLargeDwg=file=>file?.size>nativeDwgSmallLimit;
export function largeSaveAvailable(){return !!(navigator.storage?.getDirectory&&navigator.locks&&globalThis.isSecureContext);}
const versionNames={AC1012:'R13',AC1014:'R14',AC1015:'2000',AC1018:'2004',AC1021:'2007',AC1024:'2010',AC1027:'2013',AC1032:'2018 이상'};
export async function dwgSaveStatus(file,markCount=1){
 const reasons=[];
 if(!file||!/\.dwg$/i.test(file.name))return {eligible:false,reasons:['DWG 원본이 아닙니다.'],version:null};
 if(file.size<=6)return {eligible:false,reasons:['DWG 헤더가 손상되었거나 파일이 너무 작습니다.'],version:null};
 let version=null;
 try{version=await file.slice(0,6).text();}catch{reasons.push('원본 DWG 버전을 읽을 수 없습니다.');}
 if(version!==null&&version!=='AC1015')reasons.push(/^AC[0-9]{4}$/.test(version)?'원본: DWG '+(versionNames[version]||'미지원 버전')+' ('+version+'). 현재는 원본 DWG 2000만 시험 저장할 수 있습니다.':'DWG 버전 헤더가 올바르지 않습니다.');
 if(file.size>nativeDwgLimit)reasons.push('64MiB 용량 제한을 초과했습니다.');
 if(needsLargeDwg(file)){
  if(!globalThis.isSecureContext)reasons.push('대용량 저장에 보안 연결(HTTPS)이 필요합니다.');
  if(!globalThis.navigator?.storage?.getDirectory)reasons.push('브라우저에 대용량 저장용 임시 파일 기능(OPFS)이 없습니다.');
  if(!globalThis.navigator?.locks)reasons.push('브라우저에 동시 저장 보호 기능(Web Locks)이 없습니다.');
 }
 if(!markCount)reasons.push('마크업이 아직 없습니다. 필기 후 다시 저장하세요.');
 return {eligible:reasons.length===0,reasons,version};
}
export async function dwgEligible(file){return (await dwgSaveStatus(file)).eligible;}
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
