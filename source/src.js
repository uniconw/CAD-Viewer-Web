import {installAccentPreference} from './accentPreference.js';
import {assertDocumentSize,inspectDocument,largeDocument} from './documentInput.js';
import {openCheckpoint,showRecoveryHelp,flushCheckpoint} from './draftRecovery.js';
import {revealWorkspace,stopFade,openPanel,closePanel,revealPanelRows} from './motion.js';
import {applyReferenceClip,collectClips,readDxfClips} from './xclip.js';
import {start,canReplace,stopCad,discardCadDraft,toggleCadMarkup,openCadExport,setCadExportHooks,restoreCadSession,reportInterruptedCadExport} from './field.js';
import {prepareDocument,mountDocument,closeDoc,discardDocDraft,docCanReplace,activeDocument} from './documentViewer.js';
const $=id=>document.getElementById(id);
// Start the welcome motion only after the lightweight sheet graphics are ready.
// Do not introduce a minimum splash duration; a failed asset cannot keep it open.
async function revealWelcome(){
 const images=[...document.querySelectorAll('.project-grid img')];
 let timer;
 await Promise.race([Promise.allSettled(images.map(img=>img.decode?img.decode():Promise.resolve())),new Promise(resolve=>{timer=setTimeout(resolve,850)})]);
 clearTimeout(timer);document.documentElement.classList.remove('startup-pending');document.documentElement.classList.add('startup-ready');
}
installAccentPreference();revealWelcome();showRecoveryHelp();reportInterruptedCadExport();
let manager=null;
let fontReady=false;
async function prepareViewer(){
 const {AcApDocManager,AcApFontUtil,AcApSettingManager}=await import('@mlightcad/cad-simple-viewer');
 if(!manager){
  // The engine appends "fonts/" to baseUrl. Keep the Pages project path.
  AcApDocManager.createInstance({
   container:$('cad'),autoResize:true,simpleUi:false,builtinOpenFileDialog:false,
   baseUrl:new URL('./',document.baseURI).href,
   notLoadDefaultFonts:true,
   webworkerFileUrls:{
    mtextRender:new URL('./assets/mtext-renderer-worker.js',document.baseURI).href,
    dwgParser:new URL('./assets/dwg-primary-worker.js?v=0.4.9',document.baseURI).href
   }
  });
  manager=AcApDocManager.instance;AcApSettingManager.instance.osnapModes=1|2|4|16|512;
 }
 if(!fontReady){
  // The viewer's modern preset looks up its CJK fallback by the "simsun" alias.
  try{
   await manager.loadDefaultFonts();
   fontReady=AcApFontUtil.isFontLoaded('NotoSansKR-CAD-v2');
  }catch(error){
   console.warn('도면 글꼴을 불러오지 못했습니다.',error);
  }
 }
}
let main, files=[], adding=false, report=[];
const basename=path=>path.split(/[\\/]/).pop().trim();
const key=name=>basename(name).normalize('NFC').toLowerCase();
function panel(choose, candidates=[]){
 $('title').textContent=choose?'메인 도면 선택':'외부참조 연결 상태';
 $('list').replaceChildren();
 for(const item of choose?candidates:report){
  const row=document.createElement(choose?'button':'p');
  row.textContent=choose?item.name:item;
  if(choose)row.onclick=()=>{if(!mayReplace())return;files=candidates; main=item; closePanel($('panel')); openDrawing($('skipRefs').checked);};
  $('list').append(row);
 }
 $('add').hidden=choose;
 $('retry').textContent=report.some(line=>line.includes('대용량'))?'대용량 연결 시도':'외부참조 다시 연결';
 $('retry').hidden=choose||!report.some(line=>!line.endsWith(' · 연결됨'));
 $('onlyMain').hidden=!choose;
 $('skipRefs').checked=false;
 openPanel($('panel'),choose?$('open'):$('refs'));revealPanelRows($('list'));
}
$('close').onclick=()=>closePanel($('panel'));
$('refs').onclick=()=>panel(false);
$('add').onclick=()=>{adding=true; $('file').click();};
function mayReplace(message='저장하지 않은 마크업이 있습니다. 이 기기에 임시저장한 뒤 다른 파일을 열까요?'){return activeDocument()?docCanReplace(message):canReplace(message)}
$('open').onclick=$('welcomeOpen').onclick=()=>{adding=false;$('file').click()};
$('field').onclick=()=>activeDocument()?activeDocument().toggle():toggleCadMarkup();
$('save').onclick=()=>activeDocument()?activeDocument().exportDialog():openCadExport();
$('themeDoc').onclick=()=>activeDocument()?.theme();
const isCad=f=>/\.(dwg|dxf)$/i.test(f.name),isDoc=f=>/\.(pdf|hwp|hwpx|xls|xlsx|ppt|pptx)$/i.test(f.name);
$('file').onchange=async()=>{
 const selected=Array.from($('file').files);
 $('file').value='';
 if(!selected.length)return;
 if(adding){
  const cad=selected.filter(isCad);if(!cad.length){$('status').textContent='외부참조는 DWG 또는 DXF만 가능합니다.';return;}
  closePanel($('panel'));const keys=new Set(cad.map(f=>key(f.name)));files=files.filter(f=>f===main||!keys.has(key(f.name))).concat(cad);loadReferences();return;
 }
 if(selected.some(f=>!isCad(f)&&!isDoc(f))){$('status').textContent='지원되는 파일 형식을 선택하세요.';return;}
 if(selected.some(isDoc)){
  if(selected.length!==1){$('status').textContent='문서는 한 번에 한 파일을 선택하세요.';return;}
  if(!mayReplace())return;await openDocumentFile(selected[0]);return;
 }
 if(selected.length===1){
  if(!mayReplace())return;files=selected;main=files[0];openDrawing();
 }else panel(true,selected);
};
function busy(value){$('cancelWorkspace').disabled=$('field').disabled=$('save').disabled=value;$('open').disabled=$('refs').disabled=$('welcomeOpen').disabled=value;}
function loading(value,label='파일을 불러오는 중…'){
 const loader=$('loading');if(value)stopFade(loader);loader.hidden=!value;$('loadLabel').textContent=label
}
function revealReady(duration=700){const loader=$('loading');revealWorkspace(loader,duration);loader.hidden=true}
for(const event of ['pointerdown','wheel','touchstart'])window.addEventListener(event,()=>stopFade($('loading')),{capture:true,passive:true});

async function openDocumentFile(file){
 busy(true);loading(true,file.name);let prepared;
 try{
  assertDocumentSize(file);
  if(!(await flushCheckpoint()))throw Error('임시저장을 완료하지 못했습니다. 먼저 현재 마크업을 직접 저장하세요.');
  const recovery=await openCheckpoint(file,'document');
  // Large decoders must not compete with a previous CAD/document workspace.
  // The previous draft was flushed above, not discarded; a failed open leaves
  // welcome screen and its exact-original recovery available.
  if(file.size>=largeDocument&&(activeDocument()||manager)){
   await inspectDocument(file);
   await closeDoc();$('docExport')?.remove();stopCad();globalThis.archLargeRenderMode=false;
   if(manager){try{manager.clearOverlays();await manager.destroy()}catch(e){console.warn('CAD 리소스 정리',e)}manager=null}
   fontReady=false;linked.clear();dxfClips=null;main=null;files=[];report=[];adding=false;
   $('cad').replaceChildren();$('name').textContent='파일 미선택';
   $('open').hidden=$('field').hidden=$('save').hidden=$('refs').hidden=$('themeDoc').hidden=$('cancelWorkspace').hidden=true;
   $('field').setAttribute('aria-pressed','false');$('save').textContent='저장';$('welcome').style.display='';
  }
  prepared=await prepareDocument(file,recovery);
  await closeDoc();stopCad();globalThis.archLargeRenderMode=false;if(manager){try{manager.clearOverlays();await manager.destroy()}catch(e){console.warn('CAD 리소스 정리',e)}manager=null;fontReady=false;linked.clear()}
  mountDocument(prepared);$('cancelWorkspace').hidden=false;$('welcome').style.display='none';$('name').textContent=file.name;$('open').hidden=$('field').hidden=$('save').hidden=$('themeDoc').hidden=false;$('refs').hidden=true;$('field').setAttribute('aria-pressed','false');$('save').textContent=activeDocument()?.dirty?'저장 •':'저장';
  $('status').textContent='문서 열기 완료 · '+(file.size/1048576).toFixed(1)+' MB · 원본 변경 없음'+(/\.pdf$/i.test(file.name)?'':' · 변환 미리보기: 복잡한 서식은 원본과 대조');
  revealReady();
 }catch(e){await prepared?.source?.destroy?.();$('status').textContent='열기 실패: '+e.message;console.error(e)}finally{loading(false);busy(false)}
}
// Explicit workspace close: only discard session-local annotations after confirmation.
$('cancelWorkspace').onclick=async()=>{
 if($('cancelWorkspace').disabled||$('cancelWorkspace').hidden)return;
 if(!mayReplace('저장하지 않은 마크업이 있습니다. 저장하지 않고 초기 화면으로 돌아갈까요?'))return;
 busy(true);loading(true,'작업공간 닫는 중…');
 try{
  if(!(await (activeDocument()?discardDocDraft():discardCadDraft()))){$('status').textContent='임시저장 삭제를 확인할 수 없습니다. 직접 저장 후 다시 시도하세요.';return}
  await closeDoc();$('docExport')?.remove();stopCad();globalThis.archLargeRenderMode=false;
  if(manager){try{manager.clearOverlays();await manager.destroy()}catch(e){console.warn('CAD 리소스 정리',e)}manager=null}
  fontReady=false;linked.clear();dxfClips=null;
  if(main){stage(null);remember(null)}
  main=null;files=[];report=[];adding=false;
  $('cad').replaceChildren();$('file').value='';$('name').textContent='파일 미선택';
  $('open').hidden=$('field').hidden=$('save').hidden=$('refs').hidden=$('themeDoc').hidden=$('cancelWorkspace').hidden=true;
  $('field').setAttribute('aria-pressed','false');$('save').textContent='저장';
  $('welcome').classList.add('returning');$('welcome').style.display='';$('status').textContent='파일을 선택하세요.';revealReady(370);
 }finally{loading(false);busy(false)}
};
// Only store the interrupted drawing's identity in this tab, never CAD data.
const marker='cad.pendingXref';
const linked=new Map();
let dxfClips;
const identity=file=>JSON.stringify([key(file.name),file.size]);
function interrupted(){
 try{return sessionStorage.getItem(marker);}catch{return null;}
}
function remember(value){
 try{if(value)sessionStorage.setItem(marker,value);else sessionStorage.removeItem(marker);}catch{}
}
// A Safari process restart can also discard sessionStorage. Persist only a
// short-lived fingerprint (file size and timestamp) and the last stage.
const fallback='cad.xrefStage';
const largeMarker='cad.largeStage.v1';
function largeStage(phase){try{if(phase)localStorage.setItem(largeMarker,JSON.stringify({phase,time:Date.now()}));else localStorage.removeItem(largeMarker)}catch{}}
try{const x=JSON.parse(localStorage.getItem(largeMarker));if(x&&Date.now()-x.time<24*3600000){$('status').textContent='이전 대용량 DWG '+x.phase+' 중 처리 중단 · 다시 열기 전 다른 작업창을 닫아 주세요.';largeStage(null)}}catch{}
const stamp=file=>file.size+'-'+file.lastModified;
function recent(){
 try{
  const data=JSON.parse(localStorage.getItem(fallback));
  if(data&&Date.now()-data.time<3600000&&['파일 해석','도형 변환','화면 표시'].includes(data.phase))return data;
 }catch{}
}
function stage(phase,label){
 try{
  if(phase)localStorage.setItem(fallback,JSON.stringify({id:stamp(main),time:Date.now(),phase}));
  else if(recent()?.id===stamp(main))localStorage.removeItem(fallback);
 }catch{}
 if(phase)$('status').textContent='외부참조 '+phase+' 중… '+label;
}
const lastStage=recent();
if(interrupted()||lastStage)$('status').textContent='외부참조 '+(lastStage?.phase||'연결')+' 중 중단됨 · 같은 도면을 다시 선택하면 주 도면만 엽니다.';
$('retry').onclick=()=>{closePanel($('panel'));loadReferences(false,true);};
async function loadReferences(skip=false,manual=false){
 busy(true);
 report=[];
 let count=0,total=0,failed=false,deferred=false;
 try{
  const groups=new Map();
  for(const insert of manager.curDocument.database.tables.blockTable.modelSpace.newIterator()){
   if(insert.dxfTypeName!=='INSERT'||!insert.visibility)continue;
   const block=insert.blockTableRecord;
   if(!block?.isXref&&!block?.isOverlayReference)continue;
   const name=basename(block.pathName||block.name);
   const target=/\.(dwg|dxf)$/i.test(name)?name:name+'.dwg';
   const k=key(target);
   if(!groups.has(k))groups.set(k,{target,matrices:[],clips:[]});
   groups.get(k).matrices.push(Array.from(insert.blockTransform.elements));
   const clip=dxfClips?.get(insert.objectId.toUpperCase())??manager.curDocument.database.cadReferenceClips?.get(insert.objectId.toUpperCase());
   groups.get(k).clips.push(clip);
   total++;
  }
  $('refs').hidden=!total;
  for(const [k,{target,matrices,clips}] of groups){
   const n=matrices.length;
   const label=target+(n>1?' ('+n+'곳)':'');
   const matches=files.filter(f=>f!==main&&key(f.name)===k);
   const large=matches.length===1&&matches[0].size>=32*1024*1024;
   if(skip&&!large){report.push(label+' · 연결 보류');continue;}
   const prev=linked.get(k);
   if(prev&&matches.length===1&&matches[0]===prev.file){
    count+=n;report.push(label+' · 연결됨');continue;
   }
   if(large&&!manual){
    deferred=true;
    report.push(label+' · 대용량 '+(matches[0].size/1048576).toFixed(1)+' MB · 연결 보류. 연결 시 탭이 종료될 수 있습니다. 미저장 필기는 먼저 저장해 주세요.');
    continue;
   }
   if(prev){manager.removeOverlay(prev.id);linked.delete(k);}
   if(matches.length!==1){
    report.push(label+(matches.length?' · 이름 중복':' · 파일 필요'));
    failed=true;continue;
   }
   const file=matches[0];
   stage('파일 해석',label);
   let id;
   remember(identity(main));
   try{
    await new Promise(resolve=>setTimeout(resolve,20));
    if(!file.size||(/\.dwg$/i.test(file.name)&&!/^AC10\d\d/.test(await file.slice(0,6).text())))
     throw Error('외부참조 형식 오류');
    // A Blob crosses the worker boundary without materializing the whole
    // file in the main thread. DXF still uses the engine's text decoder.
    const input=/\.dwg$/i.test(file.name)?{blob:file,byteLength:file.size}:await file.arrayBuffer();
    id=await manager.loadOverlay(file.name,input,{
     minimumChunkSize:500,drawNoPlotLayers:true,onDrawing:()=>stage('도형 변환',label)
    });
    stage('화면 표시',label);
    manager.placeReference(id,matrices,(node,index)=>applyReferenceClip(node,clips[index]));
    linked.set(k,{id,file});
    report.push(label+' · 연결됨');count+=n;
    // Allow the first rendered frame before starting another parser.
    await new Promise(resolve=>{
     const timer=setTimeout(resolve,1500);
     requestAnimationFrame(()=>requestAnimationFrame(()=>{clearTimeout(timer);resolve();}));
    });
   }catch(error){
    if(id)manager.removeOverlay(id);
    console.error(error);report.push(label+' · 읽기 실패');failed=true;
   }finally{remember(null);stage(null);}
  }
  $('status').textContent=skip&&total?'주 도면만 열었습니다 · 외부참조에서 다시 연결 가능':
   '열기 완료 · '+(main.size/1048576).toFixed(1)+' MB · 원본 변경 없음'+
   (total?' · 외부참조 '+count+'/'+total:'')+
   (fontReady?'':' · 글꼴 로드 실패로 문자가 누락될 수 있습니다.');
  if(deferred)$('status').textContent='주 도면 열림 · 대용량 외부참조 보류 · 외부참조에서 연결 가능';
  if(failed||deferred)panel(false);
 }catch(error){$('status').textContent='주 도면 열림 · 외부참조 확인 실패 · '+error.message;}
 finally{loading(false);busy(false);}
}
setCadExportHooks({
 async suspend(){
  busy(true);
  stopCad();$('ink').width=$('ink').height=1;
  if(manager){
   const old=manager,db=old.curDocument.database;
   try{
    old.clearOverlays();old.curView.clear();
    const {AcDbRenderingCache}=await import('@mlightcad/data-model');
    AcDbRenderingCache.instance.clear();
    await old.destroy();
   }finally{
    // destroy() releases services, not the underlying database.
    try{db.clear()}catch{}
    manager=null;fontReady=false;
   }
  }
  linked.clear();dxfClips=null;$('cad').replaceChildren();
  globalThis.archLargeRenderMode=false;
 },
 async resume(session){await openDrawing(false,session)}
});
async function openDrawing(skip=false,resumeSession=null){
 const file=main,large=/\.dwg$/i.test(file.name)&&file.size>=24*1024*1024;
 if(!resumeSession&&file.size>50*1024*1024&&!confirm('50MB 권장 용량을 초과합니다. 대용량 처리 모드로 열지만 기기 메모리에 따라 중단될 수 있습니다. 계속할까요?'))return;
 $('refs').hidden=true;
 const welcome=$('welcome');
 const previousDisplay=welcome.style.display;
 welcome.style.display='none';
 busy(true);loading(true,file.name); $('status').textContent='CAD 엔진 준비 중…';
 try{
  if(/\.dwg$/i.test(file.name)&&!/^AC10\d\d/.test(await file.slice(0,6).text()))throw Error('DWG 헤더를 확인할 수 없습니다.');
  if(!(await flushCheckpoint()))throw Error('임시저장을 완료하지 못했습니다. 먼저 현재 마크업을 직접 저장하세요.');
  const recovery=await openCheckpoint(file,'cad');
  if(large||globalThis.archLargeRenderMode){
   await closeDoc();stopCad();
   if(manager){try{manager.clearOverlays();await manager.destroy()}catch(e){console.warn('CAD 리소스 정리',e)}manager=null;fontReady=false;linked.clear();$('cad').replaceChildren()}
  }
  globalThis.archLargeRenderMode=large;
  if(large){largeStage('해석');$('status').textContent='대용량 전용 해석 엔진 준비 중…';}
  await prepareViewer();
  manager.clearOverlays();linked.clear();
  $('status').textContent='도면 해석 중…';
  let data=/\.dwg$/i.test(file.name)?{blob:file,byteLength:file.size}:await file.arrayBuffer();
  dxfClips=/\.dxf$/i.test(file.name)?readDxfClips(data):null;
  let ok;
  if(large){
   globalThis.archLargeActiveView=()=>manager?.curView;
   globalThis.archLargePhase=phase=>{largeStage(phase);$('status').textContent='대용량 DWG '+phase+' 중…';$('loadLabel').textContent='대용량 DWG · '+phase+' 중…';};
   globalThis.archLargeProgress=(count,total)=>{$('loadLabel').textContent=total?'도면 객체 변환 · '+Math.min(100,Math.floor(count/Math.max(1,total)*100))+'%':'도면 해석 · '+count.toLocaleString('ko-KR')+'개 객체';};
  }
  try{ok=await manager.openDocument(file.name,data,{minimumChunkSize:large?250:1000,readOnly:true,drawNoPlotLayers:true,progressiveRendering:false});}
  finally{delete globalThis.archLargeActiveView;delete globalThis.archLargePhase;delete globalThis.archLargeProgress;}
  if(large){
   if(ok===false||!manager.curDocument.database.archLargeRead?.complete)throw Error('대용량 DWG 객체 변환이 완료되지 않았습니다.');
   largeStage('화면 표시');$('status').textContent='도형 화면 변환 중…';$('loadLabel').textContent='도형 화면 변환 중…';while(manager.curView.isProcessingEntities)await new Promise(r=>setTimeout(r,32));largeStage(null);
  }
  data=null;
  if(ok===false)throw Error('엔진에서 도면 열기에 실패했습니다.');
  const database=manager.curDocument.database;
  if(database.cadSpatialData){
   const {dictionaries,filters,owners}=database.cadSpatialData;
   const clips=collectClips(dictionaries,filters);
   database.cadReferenceClips=new Map(owners.map(([insert,dict])=>[insert.toUpperCase(),clips.get(dict.toUpperCase())]));
   delete database.cadSpatialData;
  }
  manager.curView.backgroundColor=0x181818;
  await closeDoc();$('themeDoc').hidden=true;$('open').hidden=false;$('name').textContent=file.name;
  start(manager,file,recovery);if(resumeSession)await restoreCadSession(resumeSession);$('cancelWorkspace').hidden=false;revealReady();
  await loadReferences(skip||interrupted()===identity(file)||recent()?.id===stamp(file));
 }catch(e){
  largeStage(null);
  if(large){
   globalThis.archLargeRenderMode=false;stopCad();if(manager){try{manager.clearOverlays();await manager.destroy()}catch{}manager=null;fontReady=false}
   linked.clear();$('cad').replaceChildren();$('open').hidden=$('field').hidden=$('save').hidden=$('refs').hidden=$('themeDoc').hidden=$('cancelWorkspace').hidden=true;
   $('name').textContent='파일 미선택';welcome.style.display='';
  }else welcome.style.display=previousDisplay;
  $('status').textContent='열기 실패: '+(e?.message||String(e));console.error(e);
 }
 finally{loading(false);busy(false);}
}
