// Original files never enter storage. The fingerprint covers every byte in
// fixed-size chunks, and the journal contains only schema-versioned markup.
const PREFIX='arch.note.draft.v1:',DATABASE='arch-note-drafts',STORE='drafts';
export const CHUNK=1024*1024;
const hex=bytes=>Array.from(new Uint8Array(bytes),b=>b.toString(16).padStart(2,'0')).join('');
export async function fileFingerprint(file){
 if(!globalThis.crypto?.subtle)throw Error('안전한 파일 식별 기능을 사용할 수 없습니다.');
 const count=Math.ceil(file.size/CHUNK),digests=new Uint8Array(count*32+8);
 new DataView(digests.buffer).setBigUint64(0,BigInt(file.size),false);
 for(let offset=0,index=0;offset<file.size;offset+=CHUNK,index++){
  const bytes=await file.slice(offset,offset+CHUNK).arrayBuffer();
  if(bytes.byteLength!==Math.min(CHUNK,file.size-offset))throw Error('원본 파일을 모두 읽지 못했습니다.');
  digests.set(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),8+index*32);
 }
 return 'sha256-tree-1m-v1:'+hex(await crypto.subtle.digest('SHA-256',digests));
}
const ext=file=>file.name.split('.').at(-1).toLowerCase();
const kinds=new Set(['pen','fountain','highlight','cloud','leader','arrow','dim','label']);
const validMark=m=>m&&kinds.has(m.kind)&&Array.isArray(m.points)&&m.points.length>0&&m.points.every(p=>p&&Number.isFinite(p.x)&&Number.isFinite(p.y))&&
 typeof m.color==='string'&&/^#[0-9a-f]{6}$/i.test(m.color)&&['size','weight','width'].every(k=>m[k]==null||(Number.isFinite(m[k])&&m[k]>0))&&
 (m.text==null||typeof m.text==='string');
export function validPayload(payload,kind){
 if(payload?.kind!==kind)return false;
 if(kind==='cad')return Array.isArray(payload.marks)&&payload.marks.every(validMark);
 return Array.isArray(payload.pages)&&payload.pages.every(entry=>Array.isArray(entry)&&Number.isSafeInteger(entry[0])&&entry[0]>=0&&Array.isArray(entry[1])&&entry[1].every(validMark))&&Number.isSafeInteger(payload.current)&&payload.current>=0;
}
let opening;
function db(){
 if(!opening)opening=new Promise((resolve,reject)=>{
  try{
   const request=indexedDB.open(DATABASE,1);
   request.onupgradeneeded=()=>request.result.createObjectStore(STORE);
   request.onsuccess=()=>resolve(request.result);
   request.onerror=()=>reject(request.error||Error('임시저장 DB 열기 실패'));
   request.onblocked=()=>reject(Error('임시저장 DB 사용 중'));
  }catch(e){reject(e)}
 }).catch(e=>{opening=null;throw e});
 return opening;
}
async function readDB(key){
 const d=await db();
 return new Promise((resolve,reject)=>{const r=d.transaction(STORE).objectStore(STORE).get(key);r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)});
}
async function writeDB(key,record){
 const d=await db();
 return new Promise((resolve,reject)=>{
  const tx=d.transaction(STORE,'readwrite'),s=tx.objectStore(STORE),r=s.get(key);
  let conflict=false;
  r.onsuccess=()=>{
   // Keep a tombstone so delayed writes from a closed tab cannot resurrect it.
   if(r.result&&r.result.rev>record.rev){conflict=true;return}
   s.put(record,key);
  };
  tx.oncomplete=()=>resolve(conflict?'conflict':true);
  tx.onabort=tx.onerror=()=>reject(tx.error||Error('임시저장 실패'));
 });
}
function localRecord(key){try{return JSON.parse(localStorage.getItem(key))}catch{return null}}
function putLocal(key,record){
 // A compact synchronous crash journal for ordinary sessions. Large markup
 // is handled by IndexedDB rather than blocking every stroke on large JSON.
 try{
  const encoded=JSON.stringify(record);
  if(encoded.length>750000)return false;
  localStorage.setItem(key,encoded);return true;
 }catch{return false}
}
const currentRecord=(a,b)=>!a?b:!b?a:a.rev>=b.rev?a:b;
const validRecord=(r,kind)=>r&&r.schema===1&&Number.isSafeInteger(r.rev)&&
 ((r.deleted===true)||validPayload(r.payload,kind));
const nextRevision=previous=>Math.max(Date.now()*1000,previous+1);
const clone=value=>globalThis.structuredClone?structuredClone(value):JSON.parse(JSON.stringify(value));
export function setRecoveryStatus(text='',warning=false){
 const node=document.getElementById('draftStatus');if(!node)return;
 node.hidden=!text;node.textContent=text;node.dataset.warning=String(warning);node.title=warning?text:'이 기기에만 임시저장됩니다. 원본 파일을 다시 열면 복구할 수 있습니다.';
}
let active=null;
export function activateCheckpoint(checkpoint){
 active=checkpoint||null;setRecoveryStatus(checkpoint?.notice||'',!!checkpoint?.warning);
}
export async function flushCheckpoint(){return await active?.flush()??true}
export function deactivateCheckpoint(checkpoint){
 if(active===checkpoint){active=null;setRecoveryStatus()}
}
export async function openCheckpoint(file,kind){
 let key;
 try{key=PREFIX+ext(file)+':'+await fileFingerprint(file)}
 catch(e){return makeCheckpoint(null,kind,null,'임시저장 불가 · 직접 저장 필요',true)}
 const stored=localRecord(key);
 let persistent=null,storageFailed=false;
 try{persistent=await readDB(key)}catch{storageFailed=true}
 const latest=currentRecord(stored,persistent);
 if(latest&&!validRecord(latest,kind)){
  return makeCheckpoint(null,kind,null,'복구본 형식 확인 필요 · 기존 복구본 보존',true);
 }
 const recovered=latest&&!latest.deleted;
 return makeCheckpoint(key,kind,latest,recovered?'임시 마크업 복구됨':storageFailed?'임시저장: 브라우저 저장소 제한':'',storageFailed&&!recovered);
}
function makeCheckpoint(key,kind,initial,notice,warning=false){
 let revision=initial?.rev||0,queue=Promise.resolve(),closed=false,latest=initial,hasLocal=false,everStored=!!initial,exported=false;
 const api={
  notice,warning,recovered:initial&&!initial.deleted?clone(initial.payload):null,
  write(payload){
   if(closed||!validPayload(payload,kind))return;exported=false;
   if(!key){show('임시저장 불가 · 직접 저장 필요',true);queue=Promise.resolve(false);return}
   // Detect concurrent saves in a second tab before replacing its work.
   if((localRecord(key)?.rev||0)>revision){show('다른 창에서 변경됨 · 직접 저장 필요',true);return}
   const record={schema:1,rev:nextRevision(revision),payload:clone(payload)};
   revision=record.rev;latest=record;hasLocal=putLocal(key,record);everStored ||=hasLocal;
   if(hasLocal)show('기기 임시저장 완료');
   else show('기기 임시저장 중…');
   enqueue(record,hasLocal);
  },
  async clear(){
   if(!key||!latest)return true;await queue;if(!everStored)return true;
   if((localRecord(key)?.rev||0)>revision){show('다른 창의 복구본은 삭제하지 않았습니다.',true);return false}
   const record={schema:1,rev:nextRevision(revision),deleted:true};
   revision=record.rev;latest=record;hasLocal=putLocal(key,record);
   const ok=await enqueue(record,hasLocal);
   if(!ok)show('임시저장 삭제 실패 · 현재 작업 유지',true);
   return ok;
  },
  close(){closed=true;deactivateCheckpoint(api)},
  exportRequested(){exported=true},
  flush(){return exported?Promise.resolve(true):queue}
 };
 function show(text,warn=false){api.notice=text;api.warning=warn;if(active===api)setRecoveryStatus(text,warn)}
 function enqueue(record,journal){
  queue=queue.catch(()=>false).then(async()=>{
   let stored=false;try{stored=await writeDB(key,record)}catch{}
   if(stored===true)everStored=true;
   if(stored==='conflict'){show('다른 창에서 변경됨 · 직접 저장 필요',true);return false}
   if(record.rev!==revision)return stored||journal;
   if(!stored&&!journal){show('임시저장 실패 · 저장공간 확인 후 직접 저장',true);return false}
   if(!record.deleted)show(stored||journal?'기기 임시저장 완료':'임시저장 실패',!(stored||journal));
   else show('');
   return true;
  });
  return queue;
 }
 return api;
}
// No original file or name is retained; welcome screen only indicates that
// reselecting the exact source may restore a working draft.
export function showRecoveryHelp(){
 try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k?.startsWith(PREFIX)&&!localRecord(k)?.deleted){setRecoveryStatus('같은 원본을 열면 임시 마크업 복구');return}}}catch{}
}
