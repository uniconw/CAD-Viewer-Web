import {openPanel,closePanel,startSaveFeedback,clearSaveFeedback,readySaveFeedback} from './motion.js';
import {activateCheckpoint,deactivateCheckpoint} from './draftRecovery.js';
import {dimensionLabel,textBaseline} from './dimensionLayout.js';
import {installWheel} from './toolWheel.js';
import {cut,inside,smooth} from './ink.js';
import {appendMarkup} from './preserveDxf.js';
import {checkDxf} from './dxfCheck.js';
import {normalizeHeader} from './dxfHeader.js';
import {createDxfStream} from './dxfStream.js';
import {dwgEligible,dwgSaveStatus,saveNativeDwg,needsLargeDwg} from './nativeDwgClient.js';
import {buildNativeDwgMarkupPlan} from './nativeDwgMarkupPlan.js';
const $=id=>document.getElementById(id);
const tools={pen:'펜',fountain:'만년필',highlight:'형광펜',erase:'부분 지우개',lasso:'올가미',cloud:'구름선',arrow:'화살표',leader:'지시선',dim:'거리'};
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const note=t=>$('status').textContent=t;
let snapPoint=null;
let database, view, marks=[], history=[], draft, pointer, tool='pan', dirty=false, original, checkpoint;
const canvas=$('ink'), ctx=canvas.getContext('2d');
const screen=p=>view.worldToScreen(p);
function geometry({kind,points,size,text}){
 const a=points[0],b=points.at(-1), paths=[];
 let label;
 if(kind==='label')return {paths,label:{...a,text}};
 if(kind==='cloud'){
  const rx=(b.x-a.x)/2,ry=(b.y-a.y)/2;
  const at=t=>({x:a.x+rx*(1+Math.cos(t)),y:a.y+ry*(1+Math.sin(t))});
  const n=Math.min(200,Math.max(8,Math.ceil(Math.PI*(Math.abs(rx)+Math.abs(ry))/size)));
  const line=[];
  for(let i=0;i<=n*8;i++){
   const angle=2*Math.PI*i/(n*8),p=at(angle),r=Math.sin(Math.PI*(i%8)/8)*size*.25;
   line.push({x:p.x+Math.sign(rx)*r*Math.cos(angle),y:p.y+Math.sign(ry)*r*Math.sin(angle)});
  }
  paths.push(line);
 }else{
  paths.push(points);
  function head(p,q){
   const t=Math.atan2(q.y-p.y,q.x-p.x),r=Math.min(size*.85,distance(p,q)*.35);
   const end=u=>({x:p.x+r*Math.cos(u),y:p.y+r*Math.sin(u)});
   paths.push([end(t-.42),p,end(t+.42)]);
  }
  if(kind==='arrow'||kind==='leader')head(a,b);
  if(kind==='leader'&&text){
   const h=size*1.15,gap=h*.5,dir=b.x>=a.x?1:-1,end={x:b.x+dir*h*2.25,y:b.y};
   // Approximate rendered glyph advance in CAD units with the same canvas font. Original objects untouched.
   ctx.save();ctx.font='100px sans-serif';const advance=ctx.measureText(text).width*h/100;ctx.restore();
   paths.push([b,end]);label={x:dir>0?end.x+gap:end.x-gap-advance,y:end.y+h*.28,text,height:h};
  }
  if(kind==='dim'){
   head(a,b);head(b,a);
   label=dimensionLabel(a,b,size);
  }
 }
 if(text&&!label)label={...b,text};
 return {paths,label};
}
function segment(a,b){
 const p=screen(a),q=screen(b);
 ctx.lineWidth=(a.w+b.w)/2;
 ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(q.x,q.y);ctx.stroke();
}
function paint(m){
 ctx.strokeStyle=ctx.fillStyle=m.color||'#ff6666';
 ctx.lineWidth=m.weight||2.5;
 if(m.points[0].w!=null&&!m.highlight){
  for(let i=1;i<m.points.length;i++)segment(m.points[i-1],m.points[i]);
  return;
 }
 ctx.globalAlpha=m.highlight ? .4 : 1;
 const {paths,label}=geometry(m);
 ctx.beginPath();
 for(const path of paths)path.forEach((p,i)=>{
  const {x,y}=screen(p);
  if(i)ctx.lineTo(x,y);else ctx.moveTo(x,y);
 });
 ctx.stroke();ctx.globalAlpha=1;
 if(label){
  const {x,y}=screen(label);
  ctx.save();
  ctx.font=distance(screen(label),screen({...label,y:label.y+(label.height||m.size)}))+'px sans-serif';
  if(label.align==='center'){
   const direction=screen({x:label.x+Math.cos(label.angle||0)*(label.height||m.size),y:label.y+Math.sin(label.angle||0)*(label.height||m.size)});
   ctx.translate(x,y);ctx.rotate(Math.atan2(direction.y-y,direction.x-x));ctx.textAlign='center';ctx.fillText(label.text,0,0);
  }else ctx.fillText(label.text,x,y);
  ctx.restore();
 }
}
let last='';
function redraw(force=false){
 if(!view)return;
 const model=database.currentSpaceId===database.tables.blockTable.modelSpace.objectId;
 canvas.hidden=!model;
 if(!model){last='';return;}
 const rect=view.canvas.getBoundingClientRect(),parent=canvas.parentElement.getBoundingClientRect();
 const ratio=Math.min(2,devicePixelRatio);
 const key=[rect.width,rect.height,rect.left,rect.top,ratio,...[0,100].flatMap(x=>{
  const p=view.screenToWorld({x,y:x});return [p.x,p.y];
 })].join();
 if(!force&&last===key)return;
 last=key;
 Object.assign(canvas.style,{left:rect.left-parent.left+'px',top:rect.top-parent.top+'px',width:rect.width+'px',height:rect.height+'px'});
 const w=Math.round(rect.width*ratio),h=Math.round(rect.height*ratio);
 if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}
 ctx.resetTransform();ctx.clearRect(0,0,w,h);
 ctx.scale(canvas.width/view.width,canvas.height/view.height);
 ctx.strokeStyle=ctx.fillStyle='#ff4141';ctx.lineWidth=2.5;ctx.lineJoin=ctx.lineCap='round';
 (preview||marks).forEach(paint);
 if(draft?.color)paint(draft);
 overlay();
}
function tick(){
 if(view&&(marks.length||tool!=='pan'))redraw();
 requestAnimationFrame(tick);
}
tick();
function select(k){
 snapPoint=null;clearSelection();resetTouches();tool=k;
 $('weight').hidden=k==='erase';$('radius').hidden=k!=='erase';draft=null;pointer=null;
 canvas.style.pointerEvents=k==='pan'?'none':'auto';
 for(const el of $('tools').children)el.setAttribute('aria-pressed',el.dataset.tool===k);
 wheel?.setTool(k);redraw(true);
}
const icons={
 "pen": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M4 20l4-1L21 6l-3-3L5 16zM15 6l3 3\"/></svg>",
 "fountain": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M3 21l3-11 7-3 4 4-3 7zM3 21l7-7M14 6l4-4 4 4-4 4z\"/></svg>",
 "highlight": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M3 17l6-6 5 5-6 4H3zM9 11l8-8 5 5-8 8\"/></svg>",
 "cloud": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M6 18a4 4 0 0 1-1-8 5 5 0 0 1 8-5 5 5 0 0 1 7 6 4 4 0 0 1-3 7 4 4 0 0 1-7 1 3 3 0 0 1-4-1Z\"/></svg>",
 "arrow": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M4 20L20 4M8 4h12v12\"/></svg>",
 "leader": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M3 20l8-11h10M3 13v7h7\"/></svg>",
 "dim": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M3 5v14M21 5v14M3 12h18M7 8l-4 4 4 4M17 8l4 4-4 4\"/></svg>",
 "erase": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"m7 21-4-4a2 2 0 0 1 0-3L13 3a2 2 0 0 1 3 0l5 5a2 2 0 0 1 0 3L11 21H7Zm1-12 8 8M11 21h10\"/></svg>",
 "lasso": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path stroke-dasharray=\"3 2\" d=\"M5 15c-8-5 0-13 8-12 9 1 11 11 3 14-3 1-6 0-8-2\"/><path d=\"M8 15c-5 1-5 6-2 6s3-4 2-6\"/></svg>"
};
for(const [k,title] of Object.entries(tools)){
 const btn=document.createElement('button');btn.dataset.tool=k;btn.textContent=title;
 btn.title=title;btn.setAttribute('aria-label',title);btn.innerHTML=icons[k];
 btn.onclick=()=>select(k);$('tools').append(btn);
}
let future=[],color='#ff6666';
function setColor(value){
 color=value;for(const button of $('colors').children)button.setAttribute('aria-pressed',button.dataset.color.toLowerCase()===value.toLowerCase());
 if(tool==='erase'||tool==='lasso')select('pen');wheel?.setColor(value);
}
for(const el of $('colors').children)el.onclick=()=>setColor(el.dataset.color);
let wheel=installWheel({onTool:select,onColor:setColor,onToggle:toggleCadMarkup});
$('weight').addEventListener('change',()=>wheel.setWeight(Number($('weight').value)));
function changed(){
 $('redo').disabled=!future.length;
 dirty=true;$('save').textContent='저장 •';$('undo').disabled=!history.length;
 note('현장 마크업 '+marks.length+'개 · 원본 보호');checkpoint?.write({kind:'cad',marks});redraw(true);
}
function update(next){
 future=[];history.push(marks);if(history.length>80)history.shift();marks=next;changed();
}
$('undo').onclick=()=>{if(history.length&&!draft){clearSelection();future.push(marks);marks=history.pop();changed();}};
$('redo').onclick=()=>{if(future.length&&!draft){clearSelection();history.push(marks);marks=future.pop();changed();}};
function point(e,snap=false){
 const r=canvas.getBoundingClientRect();
 const {x,y}=view.screenToWorld({x:(e.clientX-r.left)*view.width/r.width,y:(e.clientY-r.top)*view.height/r.height});
 if(snap&&tool==='dim'){
  try{
   const snapped=view.osnapResolver?.resolve({cursorWcs:{x,y},lastPoint:draft?.points?.[0]?{...draft.points[0],z:0}:undefined,hitRadiusPx:12});
   snapPoint=snapped&&Number.isFinite(snapped.x)&&Number.isFinite(snapped.y)?{x:snapped.x,y:snapped.y,type:snapped.type}:null;
   if(snapPoint)return {x:snapPoint.x,y:snapPoint.y};
  }catch(error){snapPoint=null;console.warn('객체 스냅 실패',error);}
 }
 return {x,y};
}
// CAD engine uses SELECTION by default, which can interpret a touch
// compatibility mouse event as an entity selection. Touch/pen in view mode
// must pan without changing the drawing; real desktop mouse selection remains.
const CAD_SELECTION=0,CAD_PAN=1; // AcEdViewMode enum from pinned engine
let nativeSelection=null,lastTouchAt=-Infinity;
function updateNativeSelection(){ $('cadClearSelection').hidden=!nativeSelection?.count }
function clearNativeSelection(){nativeSelection?.clear();updateNativeSelection()}
$('cadClearSelection').onclick=clearNativeSelection;
function detachNativeSelection(){if(nativeSelection){nativeSelection.events.selectionAdded.removeEventListener(updateNativeSelection);nativeSelection.events.selectionRemoved.removeEventListener(updateNativeSelection);nativeSelection=null}updateNativeSelection()}
function attachNativeSelection(){
 detachNativeSelection();nativeSelection=view.selectionSet;
 nativeSelection.events.selectionAdded.addEventListener(updateNativeSelection);
 nativeSelection.events.selectionRemoved.addEventListener(updateNativeSelection);
 clearNativeSelection();lastTouchAt=-Infinity;
}
function setViewInputMode(mode){try{if(view&&view.mode!==mode)view.mode=mode}catch(e){console.warn('CAD 보기 모드 설정 실패',e)}}
function viewInput(e){
 if(!view||tool!=='pan'||!$('cad').contains(e.target))return;
 const touch=e.type==='touchstart'||e.pointerType==='touch'||e.pointerType==='pen'||e.sourceCapabilities?.firesTouchEvents;
 if(touch){lastTouchAt=performance.now();clearNativeSelection();setViewInputMode(CAD_PAN);return}
 if(e.type==='pointerdown'&&e.pointerType==='mouse'){
  // Compatibility mouse events immediately following touch may omit
  // sourceCapabilities in Safari; do not switch them back to selection.
  if(performance.now()-lastTouchAt>600)setViewInputMode(CAD_SELECTION)
 }
}
window.addEventListener('pointerdown',viewInput,true);
window.addEventListener('touchstart',viewInput,{capture:true,passive:true});
window.addEventListener('keydown',e=>{if(e.key==='Escape'&&view&&nativeSelection?.count)clearNativeSelection()},true);

// Register before the lazy-loaded CAD engine. Its document listeners can
// otherwise see pen compatibility mouse events and start a selection.
const inputEvents=['pointerdown','pointermove','pointerup','pointercancel','lostpointercapture',
 'gesturestart','gesturechange','gestureend','touchstart','touchmove','touchend','touchcancel','mousedown','mousemove','mouseup',
 'click','dblclick','contextmenu','selectstart','dragstart','wheel'];
for(const type of inputEvents)window.addEventListener(type,e=>{
 if(tool==='pan')return;
 const native=type.startsWith('gesture');
 if(e.target!==canvas&&!(native&&touches.size>=2))return;
 e.stopImmediatePropagation();
 if(e.cancelable)e.preventDefault();
 // Safari can report both gesture.scale and touch coordinates. Use a
 // single scale source per pinch so the two event streams never compound.
 if(native){
  if(pointer!=null)return;
  if(type==='gestureend'){nativeScale=null;return;}
  if(type==='gesturestart'){nativeScale=1;return;}
  if(!Number.isFinite(e.scale)||e.scale<=0||pinchSource==='contacts')return;
  const factor=e.scale/(nativeScale||1);
  nativeScale=e.scale;
  if(factor!==1){
   pinchSource='native';
   zoomAt(factor,gesture()||centerPoint());
  }
  return;
 }
 if(type.startsWith('touch')){
  if(pointer!=null)return;
  const before=gesture();
  touches.clear();
  for(const t of Array.from(e.touches||e.targetTouches)){
   if(t.touchType!=='stylus'&&(!t.target||t.target===canvas))
    touches.set(t.identifier,{clientX:t.clientX,clientY:t.clientY});
  }
  if(touches.size<2&&type!=='touchmove')resetPinch();
  if(type==='touchmove'){
   const after=gesture();
   if(before?.span&&after?.span&&before.span!==after.span&&!pinchSource)pinchSource='contacts';
   transformGesture(before,after,pinchSource==='native'?1:undefined);
  }
  return;
 }
 if(e.pointerType==='touch'){
  if('ontouchstart' in window)return;
  navigate(e);return;
 }
 if(type==='pointerdown'){
  if(e.pointerType!=='pen'&&e.pointerType!=='mouse')return;
  resetTouches();beginStroke(e);
 }
 else if(type==='pointermove')moveStroke(e);
 else if(type==='pointerup')endStroke(e);
 else if((type==='pointercancel'||type==='lostpointercapture')&&pointer===e.pointerId)cancelStroke();
},{capture:true,passive:false});
window.addEventListener('blur',()=>{resetTouches();cancelStroke();});
const touches=new Map();
let nativeScale=null,pinchSource=null;
function resetPinch(){nativeScale=null;pinchSource=null;}
function resetTouches(){touches.clear();resetPinch();}
function centerPoint(){
 const r=canvas.getBoundingClientRect();
 return {clientX:r.left+r.width/2,clientY:r.top+r.height/2,span:0};
}
function zoomAt(factor,at){
 if(view&&pointer==null)transformGesture(at,at,factor);
}
$('zoomIn').onclick=()=>zoomAt(1.4,centerPoint());
$('zoomOut').onclick=()=>zoomAt(1/1.4,centerPoint());
function gesture(){
 if(!touches.size||touches.size>2)return null;
 const [a,b]=touches.values();
 if(!b)return {clientX:a.clientX,clientY:a.clientY,span:0};
 return {clientX:(a.clientX+b.clientX)/2,clientY:(a.clientY+b.clientY)/2,
  span:Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)};
}
function navigate(e){
 if(pointer!=null)return;
 const id=e.pointerId;
 if(e.type==='pointerdown'){
  if(touches.size>=2||Math.max(e.width,e.height)>60)return;
  canvas.setPointerCapture(id);touches.set(id,e);return;
 }
 if(!touches.has(id))return;
 if(e.type!=='pointermove'){touches.delete(id);return;}
 const before=gesture();
 touches.set(id,e);
 transformGesture(before,gesture());
}
function transformGesture(before,after,scale){
 if(!before||!after||Boolean(before.span)!==Boolean(after.span))return;
 const anchor=point(before),target=point(after);
 const camera=view.internalCamera;
 const factor=scale??(before.span>4&&after.span>4?after.span/before.span:1);
 const zoom=Math.max(1e-9,Math.min(1e10,camera.zoom*factor));
 const ratio=camera.zoom/zoom;
 const center=view.center;
 view.activeLayoutView.flyTo({
  x:anchor.x+(center.x-target.x)*ratio,
  y:anchor.y+(center.y-target.y)*ratio
 },zoom);
 camera.updateMatrixWorld(true);
 view.renderer.syncCameraZoom(zoom);
 view.isDirty=true;
}
let selection=new Set(),loop=[],preview;
function clearSelection(){
 selection.clear();loop=[];preview=null;$('selection').hidden=true;
}
function overlay(){
 if(tool==='dim'&&snapPoint){let q=screen(snapPoint);ctx.save();ctx.strokeStyle='#FFB13B';ctx.lineWidth=1.4;ctx.strokeRect(q.x-5,q.y-5,10,10);ctx.restore();}
 const ring=draft?.kind==='lasso'?draft.points:loop;
 ctx.save();
 ctx.strokeStyle='#85baff';ctx.fillStyle='#6299ff14';ctx.lineWidth=1.5;
 if(ring.length){
  ctx.setLineDash([5,4]);ctx.beginPath();
  for(const p of ring){const q=screen(p);ctx.lineTo(q.x,q.y);}
  ctx.closePath();ctx.fill();ctx.stroke();
 }
 if(draft?.kind==='erase'){
  const p=screen(draft.last);
  ctx.beginPath();ctx.arc(p.x,p.y,Number($('radius').value),0,2*Math.PI);ctx.fill();ctx.stroke();
 }
 ctx.restore();
}
$('release').onclick=()=>{clearSelection();redraw(true);note('선택 해제');};
$('duplicate').onclick=()=>{
 const a=loop[0],p=screen(a),q=view.screenToWorld({x:p.x+20,y:p.y+20});
 const shift=v=>({...v,x:v.x+q.x-a.x,y:v.y+q.y-a.y});
 const copies=[...selection].map(m=>({...m,points:m.points.map(shift)}));
 selection=new Set(copies);loop=loop.map(shift);update([...marks,...copies]);
};
$('remove').onclick=()=>{
 if(!selection.size)return;
 const next=marks.filter(m=>!selection.has(m));clearSelection();update(next);
};
function eraseTo(p){
 const a=draft.last,r=draft.size*2/3;
 draft.last=p;
 preview=preview.flatMap(m=>{
  const {paths,label}=geometry(m);
  const fragments=paths.map(path=>cut(path,a,p,r));
  // Text is one CAD entity. Keep it independent of the clipped linework.
  const baseline=label&&textBaseline(label,(label.height||m.size)*label.text.length*.65);
  const hit=label&&cut(baseline,a,p,r)[0]!==baseline;
  if(!hit&&fragments.every((f,i)=>f[0]===paths[i]))return [m];
  draft.changed=true;
  const next=fragments.flat().map(points=>({...m,kind:'pen',points,text:undefined}));
  if(label&&!hit)next.push({...m,kind:'label',points:[label],text:label.text});
  return next;
 });
}
function cancelStroke(){
 if(pointer==null)return;
 if(draft.kind==='move')loop=draft.loop;
 preview=null;draft=null;pointer=null;redraw(true);
}
function beginStroke(e){
 if(pointer!=null||e.button!==0)return;
 const raw=point(e),a=point(e,true),size=distance(raw,point({clientX:e.clientX+18,clientY:e.clientY}));
 pointer=e.pointerId;canvas.setPointerCapture(pointer);
 const weight=Number($('weight').value);
 const style={color,weight};
 if(tool==='erase'){
  draft={kind:tool,size:size*Number($('radius').value)/12,last:a};preview=marks;eraseTo(a);
 }else if(tool==='lasso'){
  if(selection.size&&inside(a,loop))draft={kind:'move',a,loop};
  else{clearSelection();draft={kind:tool,points:[a],size};}
 }else if(['pen','fountain','highlight'].includes(tool)){
  const highlight=tool==='highlight';
  if(highlight)style.weight*=5;
  a.w=width(e,style.weight);draft={...style,highlight,kind:'pen',points:[a],size};
 }else draft={...style,kind:tool,points:[a,a],size};
 redraw(true);
}
function width(e,weight){
 return tool==='fountain'&&e.pointerType==='pen'&&e.pressure?weight*(.35+1.65*e.pressure):weight;
}
function moveStroke(e){
 if(e.pointerId!==pointer)return;
 let samples=[];
 try{samples=e.getCoalescedEvents?.()||[];}catch{}
 for(const sample of [...samples,e]){
  const p=point(sample,true),m=draft;
  if(m.kind==='erase'){
   if(distance(p,m.last)>m.size/40)eraseTo(p);
  }else if(m.kind==='move'){
   const shift=q=>({...q,x:q.x+p.x-m.a.x,y:q.y+p.y-m.a.y});
   loop=m.loop.map(shift);
   preview=marks.map(mark=>selection.has(mark)?{...mark,points:mark.points.map(shift)}:mark);
  }else if(m.kind==='pen'){
   const q=m.points.at(-1),d=distance(p,q);
   const px=m.size/18;
   if(d<.2*px)continue;
   if(e.type==='pointerup'&&e.pointerType==='pen'){
    const prev=m.points.at(-2);
    if(!prev||d<.65*px)continue;
    const step=distance(prev,q);
    const along=((p.x-q.x)*(q.x-prev.x)+(p.y-q.y)*(q.y-prev.y))/(d*step||1);
    if(along<=.88||d>Math.min(4*px,Math.max(1.3*px,step*.8)))continue;
   }
   const alpha=d<1.25*px ? .78 : 1;
   const n={x:q.x+(p.x-q.x)*alpha,y:q.y+(p.y-q.y)*alpha,
    w:e.type==='pointerup'?q.w:q.w*.45+width(sample,m.weight)*.55};
   m.points.push(n);if(!m.highlight)segment(q,n);
  }else if(m.kind==='lasso'){
   if(distance(p,m.points.at(-1))>m.size/12)m.points.push(p);
  }else m.points[1]=p;
 }
 if(draft.kind!=='pen'||draft.highlight)redraw(true);
}
function endStroke(e){
 if(e.pointerId!==pointer)return;
 moveStroke(e);
 const m=draft,next=preview;
 draft=null;pointer=null;preview=null;
 if(m.kind==='erase')return m.changed?update(next):redraw(true);
 if(m.kind==='move'){
  selection=new Set(next.filter((v,i)=>selection.has(marks[i])));
  return distance(m.a,point(e))?update(next):redraw(true);
 }
 if(m.kind==='lasso'){
  selection=new Set(marks.filter(mark=>{
   const {paths,label}=geometry(mark);
   return (!label||inside(label,m.points))&&paths.every(path=>path.every(p=>inside(p,m.points)));
  }));
  loop=selection.size?m.points:[];
  $('selection').hidden=!selection.size;
  note(selection.size?selection.size+'개 선택 · 안쪽을 끌어 이동':'마크업 전체를 둘러싸 주세요');
  return redraw(true);
 }
 if(m.kind==='leader'){
  m.text=prompt('현장 메모')?.trim().slice(0,200);
  if(!m.text)return redraw(true);
 }
 if(m.kind==='pen')m.points=smooth(m.points);
 if(m.kind==='pen'&&m.points.length===1){
  const a=m.points[0];m.points.push({...a,x:a.x+m.size/100});
 }else if(m.kind!=='pen'&&m.points.every(p=>distance(p,m.points[0])<m.size/12))return redraw(true);
 update([...marks,m]);
}
window.addEventListener('beforeunload',e=>{if(dirty){e.preventDefault();e.returnValue=true;}});
export function canReplace(message='저장하지 않은 마크업이 있습니다. 다른 도면을 열까요?'){return !dirty||confirm(message);}
export async function discardCadDraft(){return !checkpoint||await checkpoint.clear()}
export function stopCad(){checkpoint?.close();checkpoint=null;detachNativeSelection();resetTouches();clearSelection();tool='pan';canvas.style.pointerEvents='none';original=null;view=null;database=null;marks=[];history=[];future=[];draft=null;pointer=null;dirty=false;canvas.hidden=true;wheel.setAvailable(false);$('bar').hidden=true;$('cadHistory').hidden=true;}
export function start(manager,file,recovery){
 checkpoint?.close();checkpoint=recovery;activateCheckpoint(checkpoint);
 canvas.hidden=false;
 database=manager.curDocument.database;original=file;view=manager.curView;attachNativeSelection();marks=checkpoint?.recovered?.marks||[];history=[];future=[];$('redo').disabled=true;dirty=marks.length>0;
 $('save').textContent=dirty?'저장 •':'저장';$('undo').disabled=true;
 $('field').hidden=$('save').hidden=false;
 $('bar').hidden=true;$('cadHistory').hidden=false;wheel.setAvailable(true);$('field').setAttribute('aria-pressed','false');select('pan');redraw(true);
}
export function toggleCadMarkup(force){
 if(!database)return;
 const next=typeof force==='boolean'?force:$('bar').hidden;if(next===!$('bar').hidden)return;
 if(database.currentSpaceId!==database.tables.blockTable.modelSpace.objectId&&next){
  note('모형 공간에서 마크업을 사용할 수 있습니다.');return;
 }
 if(next)clearNativeSelection();$('bar').hidden=!next;wheel.show(next);select(next?'pen':'pan');
 $('field').setAttribute('aria-pressed',!$('bar').hidden);
 if(next)note('펜슬로 작성 · 한 손가락으로 이동 · 두 손가락으로 확대/축소');else note('보기 모드 · 마크업 '+marks.length+'개 유지');
}
let exportHooks, suspended=null;
export function setCadExportHooks(hooks){exportHooks=hooks}
const exportStageKey='cad.exportStage.v1';
function exportStage(phase){
 try{if(phase)localStorage.setItem(exportStageKey,JSON.stringify({phase,time:Date.now()}));else localStorage.removeItem(exportStageKey)}catch{}
}
export function reportInterruptedCadExport(){
 try{const x=JSON.parse(localStorage.getItem(exportStageKey));if(x&&Date.now()-x.time<24*3600000){note('이전 CAD 저장 '+x.phase+' 중 중단 · 원본을 다시 열어 마크업 복구 가능');exportStage(null)}}catch{}
}
export async function restoreCadSession(session){
 if(!session||!view||!database)return;
 // Never replace a newer recovered draft from another tab.
 if(JSON.stringify(marks)===JSON.stringify(session.marks)){
  history=session.history;future=session.future;dirty=session.dirty;
  $('undo').disabled=!history.length;$('redo').disabled=!future.length;
  $('save').textContent=dirty?'저장 •':'저장';
 }
 if(session.bounds){
  try{const {AcGeBox2d,AcGePoint2d}=await import('@mlightcad/data-model');
   const [a,b]=session.bounds;view.zoomTo(new AcGeBox2d(new AcGePoint2d(Math.min(a.x,b.x),Math.min(a.y,b.y)),new AcGePoint2d(Math.max(a.x,b.x),Math.max(a.y,b.y))));}catch{}
 }
 if(session.tool!=='pan'){toggleCadMarkup(true);select(session.tool);}
 redraw(true);
}
async function nativeDwg(signal){
 const file=original;
 if(!await dwgEligible(file)||!marks.length)throw Error('DWG 2000 · 64MiB 이하이며 지원 기기에서 마크업이 있는 도면만 시험 저장할 수 있습니다.');
 if(!exportHooks)throw Error('DWG 저장 준비 실패');
 const items=buildNativeDwgMarkupPlan(marks,geometry,textBaseline);
 checkpoint?.write({kind:'cad',marks});if(!checkpoint||!(await checkpoint.flush())||checkpoint.warning)throw Error('마크업 임시저장을 확인하지 못했습니다. PDF로 먼저 저장하세요.');
 const a=view.screenToWorld({x:0,y:0}),b=view.screenToWorld({x:view.width,y:view.height});suspended={marks,history,future,dirty,tool,bounds:[{x:a.x,y:a.y},{x:b.x,y:b.y}]};
 exportStage('DWG 화면 정리');info.textContent='DWG 시험 저장 · 화면 메모리 정리 중…';await exportHooks.suspend();
 if(needsLargeDwg(file))await new Promise(r=>setTimeout(r,150));
 const result=await saveNativeDwg(file,items,phase=>{exportStage('DWG '+phase);info.textContent='DWG 시험 저장 · '+phase+' 중…';},signal);
 return result.blob;
}
async function dxf(){
 const file=original,large=/\.dwg$/i.test(file.name)&&file.size>=24*1024*1024;
 // Capture only markup (not CAD objects) and geometry before unloading the
 // renderer. The export re-reads the original into a separate, headless DB.
 let sourceMarks=marks;
 if(large){
  if(marks.length){checkpoint?.write({kind:'cad',marks});if(!checkpoint||!(await checkpoint.flush())||checkpoint.warning)throw Error('마크업 임시저장을 확인하지 못했습니다. PDF로 먼저 저장하세요.');}
  const a=view.screenToWorld({x:0,y:0}),b=view.screenToWorld({x:view.width,y:view.height});
  const session={marks,history,future,dirty,tool,bounds:[{x:a.x,y:a.y},{x:b.x,y:b.y}]};
  sourceMarks=marks.map(m=>({mark:m,result:geometry(m)}));
  if(!exportHooks)throw Error('대용량 저장 준비 실패');
  exportStage('화면 정리');info.textContent='대용량 저장 · 화면 메모리 정리 중… (저장 후 원본 복귀)';
  suspended=session;
  await exportHooks.suspend();
  await new Promise(r=>setTimeout(r,150));
 }
 const buffer=large?null:await file.arrayBuffer();
 if(/\.dxf$/i.test(file.name)){
  try{
   const copy=appendMarkup(buffer,marks,geometry);
   if(copy)return copy;
  }catch(error){
   if(!confirm('원본 DXF 구조를 유지할 수 없습니다. '+error.message+
     '\n재변환하면 일부 객체가 달라지거나 누락될 수 있습니다. 변환본으로 저장할까요?'))throw Error('변환 취소');
  }
 }
 const {AcDbDatabase,AcDbFileType,AcDbLayerTableRecord,AcDbPolyline,AcDbText,AcDbTextHorizontalMode,AcGePoint2d,AcGePoint3d}=await import('@mlightcad/data-model');
 let db=new AcDbDatabase();
 try{
 if(large){
  exportStage('해석');info.textContent='대용량 저장 · 원본 해석 중…';
  globalThis.archLargePhase=phase=>{exportStage(phase);info.textContent='대용량 저장 · '+phase+' 중…';};
  globalThis.archLargeProgress=(count,total)=>{info.textContent='대용량 저장 · '+(total?'객체 변환 '+Math.min(100,Math.floor(count/total*100))+'%':'해석 '+count.toLocaleString('ko-KR')+'개');};
 }
 await db.read(large?{blob:file,byteLength:file.size}:buffer,{readOnly:false,minimumChunkSize:large?250:10},/\.dwg$/i.test(file.name)?AcDbFileType.DWG:AcDbFileType.DXF);
 if(large&&!db.archLargeRead?.complete)throw Error('대용량 DXF 변환에 필요한 원본 해석 미완료');
 // Imported dictionaries sometimes index one style by both handle and name.
 const styles=db.objects.mleaderStyle,seen=new Set();
 for(const [name,style] of [...styles.entries()].reverse()){
  if(!style.objectId)continue;
  if(seen.has(style.objectId))styles.remove(name);
  seen.add(style.objectId);
 }
 const layer='FIELD-MARKUP',layers=db.tables.layerTable;
 if(!layers.getAt(layer))layers.add(new AcDbLayerTableRecord({name:layer,lineWeight:-3,linetype:"Continuous"}));
 function add(entity,m){
  entity.layer=layer;if(m.color)entity.color.setRGBValue(parseInt(m.color.slice(1),16));else entity.color.colorIndex=1;
  db.tables.blockTable.modelSpace.appendEntity(entity);
 }
 for(const item of sourceMarks){
  const m=large?item.mark:item,{paths,label}=large?item.result:geometry(m);
  for(const {x,y} of m.points){
   db.extents.expandByPoint(new AcGePoint3d(x-m.size,y-m.size,0));
   db.extents.expandByPoint(new AcGePoint3d(x+m.size,y+m.size,0));
  }
  for(const path of paths){
   const line=new AcDbPolyline();
   path.forEach(({x,y},i)=>line.addVertexAt(i,new AcGePoint2d(x,y)));
   add(line,m);
  }
  if(label){
   const text=new AcDbText();
   text.textString=label.text;text.height=label.height||m.size;
   if(label.align==='center'){
    const base=textBaseline(label,text.height*label.text.length*.63)[0];
    text.position=new AcGePoint3d(base.x,base.y,0);text.horizontalMode=AcDbTextHorizontalMode.CENTER;text.alignmentPoint=new AcGePoint3d(label.x,label.y,0);text.rotation=label.angle||0;
   }else{text.position=new AcGePoint3d(label.x,label.y,0);if(label.angle)text.rotation=label.angle;}
   add(text,m);
  }
 }
 if(large){
  exportStage('DXF 기록 및 검사');info.textContent='대용량 저장 · DXF 기록 및 검사 중…';
  await new Promise(r=>setTimeout(r,32));
  return await db.dxfOut(undefined,12,'AC1027',{archSink:createDxfStream((pairs)=>{info.textContent='대용량 저장 · '+pairs.toLocaleString('ko-KR')+'개 데이터 기록';})});
 }
 // The engine writes the header before allocating handles for its defaults.
 const body=normalizeHeader(db.dxfOut(undefined,12,'AC1027'));
 const seed=db.generateHandle();
 const output=body.replace(/(\$HANDSEED\r?\n5\r?\n)[0-9A-F]+/i,(_,prefix)=>prefix+seed);
 checkDxf(output);
 return new Blob([output],{type:'application/dxf'});
 }finally{if(large){delete globalThis.archLargePhase;delete globalThis.archLargeProgress;try{db.clear()}catch{}db=null;}}
}
// Single-page raster PDF. Keep byte offsets independent of the JPEG contents.
async function pdf(){
 const {AcApPngConvertor}=await import('@mlightcad/cad-simple-viewer');
 const converter=new AcApPngConvertor();
 let image;
 converter.createFileAndDownloadIt=c=>{image=c;};
 converter.convert(undefined,2400);
 if(!image)throw Error('화면 캡처 실패');
 redraw(true);
 const {width,height}=image;
 image.getContext('2d').drawImage(canvas,0,0,width,height);
 const jpg=await new Promise(resolve=>image.toBlob(resolve,'image/jpeg',.96));
 image.width=image.height=1;
 if(!jpg?.size)throw Error('PDF 화면 이미지 생성 실패');
 const w=width/3,h=height/3;
 const parts=['%PDF-1.4\n'],offsets=[];
 function object(...body){
  offsets.push(new Blob(parts).size);
  parts.push(offsets.length+' 0 obj\n',...body,'\nendobj\n');
 }
 object('<< /Type /Catalog /Pages 2 0 R >>');
 object('<< /Type /Pages /Kids [3 0 R] /Count 1 >>');
 object(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${w} ${h}] /Resources << /XObject << /Img 4 0 R >> >> /Contents 5 0 R >>`);
 object(`<< /Type /XObject /Subtype /Image /Width ${width} /Height ${height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpg.size} >>\nstream\n`,jpg,'\nendstream');
 const commands=`q ${w} 0 0 ${h} 0 0 cm /Img Do Q`;
 object(`<< /Length ${commands.length} >>\nstream\n${commands}\nendstream`);
 const start=new Blob(parts).size;
 parts.push('xref\n0 6\n0000000000 65535 f \n',...offsets.map(n=>String(n).padStart(10,'0')+' 00000 n \n'),
  `trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${start}\n%%EOF`);
 return new Blob(parts,{type:'application/pdf'});
}
const panel=$('exports'),filename=$('filename'),info=$('saveInfo');
let pending,exportAbort,dwgStatusRun=0;
$('cancelNativeSave').onclick=()=>{exportAbort?.abort();$('cancelNativeSave').disabled=true;};
function resetExport(){
 clearSaveFeedback(panel);dwgStatusRun++;pending=null;info.textContent='';$('dwgStatus').textContent='';$('cancelNativeSave').hidden=true;
 $('shareFile').hidden=$('downloadFile').hidden=true;
 $('formats').hidden=filename.disabled=false;
}
export async function openCadExport(){
 if(pointer!=null)return;clearSelection();redraw(true);
 resetExport();
 const today=new Date();
 const date=[today.getFullYear(),today.getMonth()+1,today.getDate()]
  .map((part,index)=>String(part).padStart(index===0?4:2,'0')).join('.');
 const originalName=original.name.replace(/\.[^.]+$/,'');
 filename.value=`(iPad)${originalName}(${date})`;
 openPanel(panel,$('save'));
 await refreshDwgStatus();
}
async function refreshDwgStatus(){
 const button=panel.querySelector('[data-export=dwg]'),status=$('dwgStatus'),file=original,count=marks.length,run=++dwgStatusRun;
 button.disabled=true;status.textContent='DWG 저장 가능 여부 확인 중…';
 try{
  const result=await dwgSaveStatus(file,count);
  if(run!==dwgStatusRun||original!==file||!panel.open)return;
  button.disabled=!result.eligible;
  status.textContent=result.eligible?'DWG 2000 · 마크업 '+count+'개 · 시험 저장 가능':result.reasons.join(' · ');
 }catch{if(run===dwgStatusRun&&panel.open)status.textContent='DWG 저장 가능 여부를 확인하지 못했습니다.';}
}
panel.onclose=()=>{
 resetExport();exportStage(null);
 if(suspended){const session=suspended;suspended=null;exportHooks.resume(session);}
};
function exported(message){
 checkpoint?.exportRequested();
 if(pending.name.endsWith('.dxf')||pending.name.endsWith('.dwg')){dirty=false;$('save').textContent='저장';if(suspended)suspended.dirty=false;}
 note(message);closePanel(panel);
}
$('shareFile').onclick=async()=>{
 try{
  await navigator.share({files:[pending]});
  exported('공유 창을 닫았습니다. 파일 앱에서 저장 여부를 확인하세요.');
 }catch(e){
  clearSaveFeedback(panel);if(e.name==='AbortError'){info.textContent='공유를 취소했습니다.';return;}
  info.textContent='공유가 지원되지 않습니다. 다운로드를 선택하세요.';
  $('downloadFile').hidden=false;
 }
};
$('downloadFile').onclick=()=>{
 const link=document.createElement('a');
 link.download=pending.name;link.href=URL.createObjectURL(pending);
 document.body.append(link);link.click();link.remove();
 setTimeout(()=>URL.revokeObjectURL(link.href),60000);
 exported(link.download+' 다운로드 요청 · 저장 여부를 확인하세요.');
};
for(const button of document.querySelectorAll('[data-export]'))button.onclick=async()=>{
 if(!database||button.disabled)return;
 const type=button.dataset.export;
 if(type==='dwg'&&!confirm('DWG 2000 시험 저장입니다. '+(needsLargeDwg(original)?'대용량 도면은 메모리와 기기 임시 저장공간을 많이 사용하며 iPad 실기기 검증이 필요합니다. 저장이 중단되면 원본을 다시 열어 필기를 복구하세요. ':'')+'원본을 덮어쓰지 않고 검사 통과한 복사본만 제공합니다. DWG 2000 색상은 ACI 유사색이며 형광펜 투명도와 화면용 필압 표현은 PDF와 다를 수 있습니다. AutoCAD에서 복사본을 열어 AUDIT 및 표시 상태를 확인하세요. 계속할까요?'))return;
 const base=filename.value.trim().replace(/\.(pdf|dxf|dwg)$/i,'').trim();
 const name=base+'.'+type;
 if(!base||/[\\/:*?"<>|]/.test(base)||keyName(name)===keyName(original.name)){
  info.textContent='원본과 다른 올바른 파일명을 입력하세요.';return;
 }
 const buttons=panel.querySelectorAll('button');
 buttons.forEach(b=>b.disabled=true);filename.disabled=true;
 panel.oncancel=e=>e.preventDefault();
 startSaveFeedback(panel,button);info.textContent='파일 준비 중…';
 if(type==='dwg'){exportAbort=new AbortController();$('cancelNativeSave').hidden=false;$('cancelNativeSave').disabled=false;}
 try{
  const blob=type==='pdf'?await pdf():type==='dwg'?await nativeDwg(exportAbort.signal):await dxf();
  pending=new File([blob],name,{type:blob.type});
  if(suspended)exportStage('파일 공유 준비');
  $('formats').hidden=true;
  if(navigator.share&&navigator.canShare?.({files:[pending]})){
   $('shareFile').hidden=false;
   readySaveFeedback(panel,$('shareFile'));info.textContent='복사본 준비 완료 · '+name+' · 공유 창에서 ‘파일에 저장’을 선택한 뒤 폴더를 지정하세요.';
  }else{
   info.textContent='복사본 준비 완료 · 파일 공유를 지원하지 않는 브라우저입니다. 다운로드를 선택하세요.';
   $('downloadFile').hidden=false;readySaveFeedback(panel,$('downloadFile'));
  }
 }catch(e){resetExport();info.textContent='저장 실패 · '+e.message+(suspended?' · 닫기를 누르면 원본 작업공간으로 돌아갑니다.':'');exportStage(null);}
 finally{exportAbort=null;$('cancelNativeSave').hidden=true;buttons.forEach(b=>b.disabled=false);panel.querySelector('[data-export=dwg]').disabled=true;if(!suspended&&panel.open)await refreshDwgStatus();
  if(suspended){$('formats').hidden=true;filename.disabled=true;}
  panel.oncancel=null;}
};
function keyName(name){return name.normalize('NFC').toLowerCase();}
