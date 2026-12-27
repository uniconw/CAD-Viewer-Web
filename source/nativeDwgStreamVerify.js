// Research: bounded, sequential verifier for line-delimited LibreDWG snapshots.
// Holds at most one pair of ordinary records rather than two entire JSON trees.
import {parseDwgJsonValue as parse,assert,same,near,point,type,id,ref,storageKeys,verifyHeaders,verifyMarkupLayer,verifyMarkupPrimitive} from './nativeDwgVerify.js';
export const recordLimit=800000;
const LIMIT=32*1024*1024;
export function* snapshotLines(read,size){
 const decoder=new TextDecoder('utf-8',{fatal:true});let remainder='',offset=0;const bytes=new Uint8Array(512*1024);
 while(offset<size){
  const n=read(bytes,offset,Math.min(bytes.length,size-offset));
  assert(n>0&&n<=bytes.length&&offset+n<=size,'스냅샷 읽기 길이');offset+=n;
  const chunk=remainder+decoder.decode(bytes.subarray(0,n),{stream:offset<size});let start=0,at;
  while((at=chunk.indexOf('\n',start))!==-1){assert(at-start<=LIMIT,'스냅샷 레코드 한도');yield chunk.slice(start,at);start=at+1;}
  remainder=chunk.slice(start);assert(remainder.length<=LIMIT,'스냅샷 레코드 한도');
 }
 if(remainder)yield remainder;
}
function prefix(line){
 assert(typeof line==='string'&&line.endsWith('"OBJECTS":['),'스냅샷 객체 시작');
 const root=parse(line+']}');assert(Array.isArray(root.OBJECTS),'스냅샷 머리');delete root.OBJECTS;return root;
}
function tail(root,v){
 assert(v.startsWith(']'),'스냅샷 객체 종료');
 const suffix=v.slice(1),extra=parse(suffix.startsWith(',')?'{'+suffix.slice(1):'{'+suffix);
 for(const [k,x] of Object.entries(extra)){assert(!Object.hasOwn(root,k)&&k!=='OBJECTS','스냅샷 중복 필드');root[k]=x;}
}
function record(v,count){
 assert(count<recordLimit+2501&&(count===0?v.startsWith('{'):v.startsWith(',{')),'스냅샷 객체 구문 또는 한도');
 const o=parse(v[0]===','?v.slice(1):v);assert(o&&typeof o==='object'&&!Array.isArray(o),'객체 데이터');return o;
}
function reader(lines){
 const it=lines[Symbol.iterator](),first=it.next();assert(!first.done,'스냅샷 객체 시작');const root=prefix(first.value);
 let ended=false,count=0;
 return {root,next(){
  if(ended)return null;const line=it.next();assert(!line.done,'스냅샷 객체 종료');
  const v=line.value;
  if(v.startsWith(']')){tail(root,v);assert(it.next().done,'스냅샷 후행 데이터');ended=true;return null;}
  return record(v,count++);
 }};
}
function* compareRecords(beforeLines,plan){
 const a=reader(beforeLines),bRoot=yield;
 // Common DWG handles are compact. A bitset avoids hundreds of thousands
 // of boxed JS Set entries; unusually large handles still get exact checks.
 const compact=new Uint8Array(8*1024*1024),high=new Set();
 let model,ctrl,changedLast,maxHandle=0,count=0,collision=false;
 function addHandle(o){const h=id(o);assert(Number.isSafeInteger(h)&&h>0,'객체 핸들');if(h<compact.length*8){const i=h>>>3,mask=1<<(h&7);assert(!(compact[i]&mask),'중복 객체 핸들');compact[i]|=mask;}else{assert(!high.has(h),'중복 객체 핸들');high.add(h);}if(h>maxHandle)maxHandle=h;}
 for(let x;(x=a.next())!==null;){
  const y=yield;assert(y&&id(x)===id(y)&&type(x)===type(y),'기존 객체 순서 및 형식');addHandle(x);assert(++count<=recordLimit,'원본 객체 수');
  if(['UNKNOWN_OBJ','UNKNOWN_ENT'].includes(type(x)))assert(Number.isSafeInteger(x.num_unknown_bits)&&x.num_unknown_bits>0&&typeof x.unknown_bits==='string'&&x.unknown_bits.length===2*Math.ceil(x.num_unknown_bits/8)&&same(x.unknown_bits,y.unknown_bits)&&x.num_unknown_bits===y.num_unknown_bits,'불투명 객체 원본 비트');
  if(type(x)==='LAYER'&&String(x.name).toUpperCase()===plan.layerName.toUpperCase())collision=true;
  if(type(x)==='LAYER_CONTROL'){assert(!ctrl,'레이어 제어 중복');ctrl=[x,y];}
  if(type(x)==='BLOCK_HEADER'&&String(x.name).toLowerCase()==='*model_space'){assert(!model,'모형 공간 중복');model=[x,y];}
  for(const k of new Set([...Object.keys(x),...Object.keys(y)])){
   if(storageKeys.has(k)||same(x[k],y[k]))continue;
   if(ctrl?.[0]===x&&k==='entries')continue;
   if(model?.[0]===x&&['last_entity','first_entity'].includes(k))continue;
   if(k==='next_entity'){assert(!changedLast,'다중 기존 객체 연결 변경');changedLast=[x,y];continue;}
   throw Error('DWG 원본 보존 검사 실패 · '+type(x)+' '+k+' 변경');
  }
 }
 assert(model&&ctrl&&!collision,'모형 공간 및 레이어 테이블');
 const layer=yield;assert(layer&&type(layer)==='LAYER'&&layer.name===plan.layerName,'독립 마크업 레이어');addHandle(layer);
 verifyMarkupLayer(layer,ctrl[0],plan);
 let first,last,previous=ref(model[0].last_entity)||0,previousRecord;
 for(const p of plan.items){
  const o=yield;assert(o,'마크업 누락');addHandle(o);if(first===undefined)first=id(o);last=id(o);
  if(previousRecord)assert(ref(previousRecord.next_entity)===last,'마크업 정방향 연결');
  verifyMarkupPrimitive(o,p,layer,previous);previous=last;previousRecord=o;
 }
 assert(previousRecord&&ref(previousRecord.next_entity)===0,'마지막 마크업 연결');
 assert(first&&last&&(yield)===null,'객체 개수');
 const [m,mm]=model,[c,cc]=ctrl,oldLast=ref(m.last_entity),oldFirst=ref(m.first_entity);
 assert(ref(mm.last_entity)===last&&ref(mm.first_entity)===(oldFirst||first),'모형 공간 연결');
 if(oldFirst)assert(same(m.first_entity,mm.first_entity),'모형 공간 기존 첫 연결');
 assert(Array.isArray(c.entries)&&Array.isArray(cc.entries)&&cc.entries.length===c.entries.length+1&&c.entries.every((v,i)=>same(v,cc.entries[i]))&&ref(cc.entries.at(-1))===id(layer),'레이어 테이블 연결');
 if(oldLast)assert(changedLast&&id(changedLast[0])===oldLast&&ref(changedLast[1].next_entity)===first,'기존 도면과 새 필기 연결');
 else assert(!changedLast,'예상하지 않은 기존 객체 연결 변경');
 assert(a.root.FILEHEADER?.version==='AC1015'&&bRoot.FILEHEADER?.version==='AC1015'&&a.root.FILEHEADER.codepage===bRoot.FILEHEADER.codepage,'DWG 버전 및 코드페이지');
 verifyHeaders(a.root,bRoot,maxHandle);
 return {records:count,added:plan.items.length+1};
}


// Pull-mode comparator used by the file-backed Node benchmark.
export function verifyDwgCandidateStream(beforeLines,afterLines,plan){
 const b=reader(afterLines),g=compareRecords(beforeLines,plan);g.next();let r=g.next(b.root);
 while(!r.done){const x=b.next();r=g.next(x);if(x===null)assert(r.done,'후보 레코드 누락');}
 return r.value;
}
// Push-mode verifier: the second native snapshot is checked as it is written.
// Only the original snapshot is retained in OPFS, cutting storage in half.
export function createStreamingVerifier(beforeLines,plan){
 const g=compareRecords(beforeLines,plan);g.next();let root=null,count=0,report=null,ended=false;
 return {line(v){
  assert(!ended,'스냅샷 후행 데이터');
  if(!root){root=prefix(v);assert(!g.next(root).done,'스냅샷 빈 객체');return;}
  if(v.startsWith(']')){tail(root,v);const x=g.next(null);assert(x.done,'후보 레코드 누락');report=x.value;ended=true;return;}
  assert(!g.next(record(v,count++)).done,'예상하지 않은 후보 레코드');
 },finish(){assert(ended&&report,'스냅샷 검증 미완료');return report;}};
}
export function createSnapshotLineSink(onLine){
 const decoder=new TextDecoder('utf-8',{fatal:true});let rest='';
 function accept(text){const chunk=rest+text;let start=0,at;
  while((at=chunk.indexOf('\n',start))!==-1){assert(at-start<=LIMIT,'스냅샷 레코드 한도');onLine(chunk.slice(start,at));start=at+1;}
  rest=chunk.slice(start);assert(rest.length<=LIMIT,'스냅샷 레코드 한도');
 }
 return {write(bytes){accept(decoder.decode(bytes,{stream:true}));},finish(){accept(decoder.decode());if(rest){onLine(rest);rest='';}}};
}
