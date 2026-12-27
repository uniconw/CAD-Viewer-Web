// Fail closed; never publish a candidate DWG after a failed structural check.
const storageKeys=new Set(['size','bitsize']);
const type=o=>o?.entity||o?.object;
const id=o=>o?.handle?.[2];
const ref=v=>Array.isArray(v)?v.at(-1):null;
const near=(a,b)=>typeof a==='number'&&typeof b==='number'&&Number.isFinite(a)&&Number.isFinite(b)&&Math.abs(a-b)<=Math.max(1e-10,Math.max(Math.abs(a),Math.abs(b))*1e-12);
function same(a,b){if(a===b)return true;if(typeof a==='number'&&typeof b==='number')return Number.isInteger(a)&&Number.isInteger(b)?false:near(a,b);if(Array.isArray(a)&&Array.isArray(b))return a.length===b.length&&a.every((v,i)=>same(v,b[i]));if(a&&b&&typeof a==='object'&&typeof b==='object'&&!Array.isArray(a)&&!Array.isArray(b)){const keys=Object.keys(a);return keys.length===Object.keys(b).length&&keys.every(k=>Object.hasOwn(b,k)&&same(a[k],b[k]));}return false;}
function assert(ok,why){if(!ok)throw Error('DWG 원본 보존 검사 실패 · '+why);}
const zero=v=>v==null||ref(v)===0;
const point=(a,b)=>Array.isArray(a)&&a.length===b.length&&a.every((x,i)=>near(x,b[i]));
function hasUnsafe(n){if(typeof n==='number')return !Number.isFinite(n);if(n&&typeof n==='object')return Object.values(n).some(hasUnsafe);return false;}
export function parseDwgJsonValue(text){
 // Preserve 64-bit integer metadata exactly, without allowing it as an
 // addressable object handle. Never compare rounded JS numbers.
 const tokens=/"(?:\\.|[^"\\])*"|-?(?:0|[1-9][0-9]*)(?:\.[0-9]+)?(?:[eE][+-]?[0-9]+)?/g;
 const tag='\u0000ARCH_DWG_INT:';
 const exact=text.replace(tokens,t=>{if(t[0]==='"'){assert(!JSON.parse(t).startsWith(tag),'정수 식별 충돌');return t;}const n=Number(t);if(Number.isInteger(n)&&!Number.isSafeInteger(n))return JSON.stringify(tag+t);return t;});
 const obj=JSON.parse(exact);assert(!hasUnsafe(obj),'정확한 숫자 표현 불가');return obj;}
export function parseDwgSnapshot(bytes){const obj=parseDwgJsonValue(new TextDecoder('utf-8',{fatal:true}).decode(bytes));assert(obj&&Array.isArray(obj.OBJECTS)&&obj.OBJECTS.length<=14501,'객체 목록 또는 안전 한도');return obj;}
// Check semantic visibility, the explicit R2000 linked list, and every
// primitive payload, not only the number of newly allocated records.
export function verifyMarkupLayer(layer,ctrl,plan){
 assert(type(layer)==='LAYER'&&layer.name===plan.layerName&&ref(layer.ownerhandle)===id(ctrl),'마크업 레이어 소유권');
 assert(Number.isInteger(layer.flag0)&&(layer.flag0&15)===0&&(layer.flag0&16)!==0&&!layer.is_xref_dep,'마크업 레이어 표시/출력 상태');
}
export function verifyMarkupPrimitive(o,p,layer,previous){
 assert(ref(o.layer)===id(layer)&&o.entmode===2&&o.invisible===0&&o.nolinks===0,'마크업 공간/표시/연결 상태');
 assert(ref(o.prev_entity)===previous,'마크업 역방향 연결');
 assert((o.color?.index??o.color)===p.aci,'마크업 색상');
 if(p.kind==='path'){
  assert(type(o)==='LWPOLYLINE'&&Array.isArray(o.points)&&o.points.length===p.xy.length/2&&o.points.every((v,j)=>point(v,p.xy.slice(j*2,j*2+2))),'마크업 선 좌표');
  assert(!(o.flag&512)&&(!o.bulges||o.bulges.every(b=>near(b,0))),'마크업 선 형상');
  if(p.widths){
   assert((o.flag&32)!==0&&Array.isArray(o.widths)&&o.widths.length===p.widths.length,'마크업 선 굵기 누락');
   assert(o.widths.every((w,j)=>near(w.start??w[0],p.widths[j])&&near(w.end??w[1],p.widths[Math.min(j+1,p.widths.length-1)])),'마크업 선 굵기 변경');
  }
 }else{
  assert(p.kind==='text'&&type(o)==='TEXT'&&o.text_value===p.text&&point(o.ins_pt,[p.x,p.y])&&near(o.height,p.h)&&near(o.width_factor??1,1)&&near(o.rotation??0,p.angle),'마크업 문자');
  assert((o.vert_alignment??0)===0&&(o.horiz_alignment??0)===(p.center?1:0),'마크업 문자 정렬');
  if(p.center)assert(point(o.alignment_pt,[p.ax,p.ay]),'문자 가운데 정렬 위치');
 }
}
export function verifyDwgCandidate(before,after,plan){
 const a=before.OBJECTS,b=after.OBJECTS;assert(a.length<=12000&&b.length===a.length+1+plan.items.length,'객체 개수');
 const original=new Map(a.map(o=>[id(o),o])),seen=new Set();assert(original.size===a.length&&[...original.keys()].every(x=>Number.isSafeInteger(x)&&x>0),'원본 핸들');
 for(const o of b){assert(Number.isSafeInteger(id(o))&&id(o)>0&&!seen.has(id(o)),'중복 핸들');seen.add(id(o));}
 assert(before.FILEHEADER?.version==='AC1015'&&after.FILEHEADER?.version==='AC1015'&&before.FILEHEADER?.codepage===after.FILEHEADER?.codepage,'DWG 버전 및 코드페이지');
 const layer=b[a.length],extras=b.slice(a.length+1);assert(type(layer)==='LAYER'&&layer.name===plan.layerName&&!original.has(id(layer)),'독립 마크업 레이어');
 const ctrl=a.find(o=>type(o)==='LAYER_CONTROL'),blocks=a.filter(o=>type(o)==='BLOCK_HEADER'),model=blocks.find(o=>String(o.name).toLowerCase()==='*model_space');assert(ctrl&&model,'모형 공간 및 레이어 테이블');
 const oldLast=ref(model.last_entity),oldFirst=ref(model.first_entity),first=id(extras[0]),last=id(extras.at(-1));assert(first&&last,'마크업 객체');
 const updatedModel=b[a.indexOf(model)],updatedCtrl=b[a.indexOf(ctrl)];
 assert(ref(updatedModel.last_entity)===last&&ref(updatedModel.first_entity)===(oldFirst||first),'모형 공간 연결');
 assert(Array.isArray(updatedCtrl.entries)&&Array.isArray(ctrl.entries)&&updatedCtrl.entries.length===ctrl.entries.length+1&&ctrl.entries.every((v,i)=>same(v,updatedCtrl.entries[i]))&&ref(updatedCtrl.entries.at(-1))===id(layer),'레이어 테이블 연결');
 if(oldLast){const at=a.findIndex(o=>id(o)===oldLast);assert(at>=0&&ref(b[at].next_entity)===first,'기존 도면과 새 필기 연결');}
 for(let i=0;i<a.length;i++){
  const x=a[i],y=b[i];assert(id(x)===id(y)&&type(x)===type(y),'기존 객체 순서 및 형식');
  const keys=new Set([...Object.keys(x),...Object.keys(y)]);
  for(const k of keys){
   if(storageKeys.has(k)||same(x[k],y[k]))continue;
   if(id(x)===id(ctrl)&&k==='entries'&&Array.isArray(x[k])&&Array.isArray(y[k])&&y[k].length===x[k].length+1&&x[k].every((v,j)=>same(v,y[k][j]))&&ref(y[k].at(-1))===id(layer))continue;
   if(id(x)===id(model)&&k==='last_entity'&&ref(y[k])===last)continue;
   if(id(x)===id(model)&&k==='first_entity'&&(!oldFirst||oldFirst===0)&&ref(y[k])===first)continue;
   if(id(x)===oldLast&&k==='next_entity'&&ref(y[k])===first)continue;
   throw Error('DWG 원본 보존 검사 실패 · '+type(x)+' '+k+' 변경');
  }
 }
 verifyMarkupLayer(layer,ctrl,plan);
 for(let i=0;i<extras.length;i++){
  const o=extras[i],p=plan.items[i];assert(!original.has(id(o)),'마크업 핸들');
  verifyMarkupPrimitive(o,p,layer,i?id(extras[i-1]):oldLast||0);
  assert(ref(o.next_entity)===(i+1<extras.length?id(extras[i+1]):0),'마크업 정방향 연결');
 }
 verifyHeaders(before,after,Math.max(...seen));
 // Output may have different encoded file offsets, not altered settings.
 return {records:a.length,added:extras.length+1};
}

function verifyHeaders(before,after,maxHandle){ // The source database header is semantically important. HANDSEED is the
 // allocator's next handle, not a geometry or display setting.
 const h=before.HEADER,hh=after.HEADER;assert(h&&hh,'원본 헤더');
 for(const k of new Set([...Object.keys(h),...Object.keys(hh)])){
  if(k==='HANDSEED'){assert(ref(hh[k])>maxHandle,'다음 핸들');continue;}
  assert(same(h[k],hh[k]),'헤더 '+k+' 변경');
 }
 assert(same(before.CLASSES,after.CLASSES),'클래스 정의');
 for(const k of new Set([...Object.keys(before.FILEHEADER),...Object.keys(after.FILEHEADER)]))if(!['thumbnail_address'].includes(k))assert(same(before.FILEHEADER[k],after.FILEHEADER[k]),'파일 헤더 '+k+' 변경');
 for(const key of new Set([...Object.keys(before),...Object.keys(after)])){
  if(['OBJECTS','HEADER','FILEHEADER','CLASSES','created_by'].includes(key))continue;
  if(key==='SecondHeader'){
   const x=before[key],y=after[key];assert(x&&y,'보조 헤더');
   for(const k of new Set([...Object.keys(x),...Object.keys(y)])){
    if(['size','address'].includes(k))continue;
    if(k==='sections'){assert(Array.isArray(x[k])&&Array.isArray(y[k])&&same(x[k].map(v=>v.nr),y[k].map(v=>v.nr)),'보조 헤더 섹션');continue;}
    if(k==='handles'){assert(Array.isArray(x[k])&&Array.isArray(y[k])&&same(x[k].slice(1),y[k].slice(1))&&x[k][0]?.nr===0&&y[k][0]?.nr===0,'보조 헤더 핸들');continue;}
    assert(same(x[k],y[k]),'보조 헤더 '+k+' 변경');
   }
  }else assert(same(before[key],after[key]),'원본 데이터 섹션 '+key+' 변경');
 }

}

export {assert,same,near,point,type,id,ref,storageKeys,verifyHeaders};
