import {validateHwpImages} from './hwpImage.js';
import {inspectDocument,extension,MiB,largeDocument,localPdfRange} from './documentInput.js';
import {activateCheckpoint} from './draftRecovery.js';
import {stopFade,snapshotPage,revealPage,openPanel,closePanel,startSaveFeedback,clearSaveFeedback,readySaveFeedback,highlightPageTarget,clearTargetHighlight} from './motion.js';
import {installWheel} from './toolWheel.js';
import {cut,inside} from './ink.js';
import {boundedScale,paintDocument} from './documentRendering.js';
import {makeSheetStyles,workbookCellStyles,sheetCellText,sheetCellBorder} from './sheetStyles.js';
const $=id=>document.getElementById(id);
const status=t=>$('status').textContent=t;
const el=(tag,className)=>Object.assign(document.createElement(tag),{className:className||''});
const makeCanvas=(w,h)=>Object.assign(el('canvas'),{width:Math.max(1,Math.ceil(w)),height:Math.max(1,Math.ceil(h))});
const blobOf=(canvas,type='image/png')=>new Promise((res,rej)=>canvas.toBlob(b=>b?res(b):rej(Error('이미지 변환 실패')),type,.96));
function localName(file){const d=new Date(),date=[d.getFullYear(),d.getMonth()+1,d.getDate()].map((x,i)=>String(x).padStart(i?2:4,'0')).join('.');return '(iPad)'+file.name.replace(/\.[^.]+$/,'')+'('+date+')';}
const waitFrame=()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
async function capture(node,density=2.5){
 const {default:html2canvas}=await import('html2canvas');
 await Promise.allSettled([document.fonts.ready,...[...node.querySelectorAll('img')].map(img=>img.decode?.())]);await waitFrame();
 const rect=node.getBoundingClientRect(),scale=boundedScale(rect.width,rect.height,density);
 return html2canvas(node,{scale,backgroundColor:'#fff',useCORS:false,allowTaint:false,logging:false,removeContainer:true});
}
function sandbox(){const n=el('div','doc-staging');document.body.append(n);return n}
let pdfArchive;
async function pdfResource(path){if(!pdfArchive)pdfArchive=(async()=>{const {default:Zip}=await import('jszip');const r=await fetch(new URL('./assets/pdf-resources.zip',document.baseURI));if(!r.ok)throw Error('PDF 글꼴 자료 로드 실패');return Zip.loadAsync(await r.arrayBuffer())})().catch(e=>{pdfArchive=null;throw e});const z=await pdfArchive,f=z.file(path);if(!f)throw Error('PDF 글꼴 자료 없음: '+path);return f.async('uint8array')}
class PackedCMap {async fetch({name}){return {cMapData:await pdfResource('cmaps/'+name+'.bcmap'),isCompressed:true}}}
class PackedFont {async fetch({filename}){return pdfResource('standard_fonts/'+filename)}}
async function sourceFor(file){
 const ext=extension(file);await inspectDocument(file);
 if(ext==='pdf'){
  const pdfjs=await import('pdfjs-dist/legacy/build/pdf.mjs');const {default:workerUrl}=await import('pdfjs-dist/legacy/build/pdf.worker.min.mjs?url');
  pdfjs.GlobalWorkerOptions.workerSrc=workerUrl;
  const large=file.size>=largeDocument,chunk=MiB;
  let range,task,readFailure;
  const failed=new Promise((_,reject)=>{readFailure=reject});
  const input=large?{range:range=localPdfRange(pdfjs,file,new Uint8Array(await file.slice(0,chunk).arrayBuffer()),e=>{readFailure(e);task?.destroy().catch(()=>{})}),rangeChunkSize:chunk}:{data:new Uint8Array(await file.arrayBuffer())};
  let timer,pdf;
  try{
   task=pdfjs.getDocument({...input,CMapReaderFactory:PackedCMap,StandardFontDataFactory:PackedFont,useWorkerFetch:false,cMapPacked:true,isEvalSupported:false,disableAutoFetch:true,disableStream:true,canvasMaxAreaInBytes:64*MiB});
   const timeout=new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('PDF 해석 시간이 초과되었습니다.')),120000)});
   pdf=await Promise.race([task.promise,failed,timeout]);
  }catch(e){range?.abort();if(task)await task.destroy().catch(()=>{});throw e}finally{clearTimeout(timer)}
  return {count:pdf.numPages,native:file,kind:'pdf',label:i=>'PAGE '+(i+1),async render(i,density=2.5){
   const page=await pdf.getPage(i+1),base=page.getViewport({scale:1});
   const cssScale=Math.min(2,1700/Math.max(base.width,base.height))/1.5;
   const displayWidth=base.width*cssScale,displayHeight=base.height*cssScale;
   const renderScale=boundedScale(displayWidth,displayHeight,density)*cssScale;
   const v=page.getViewport({scale:renderScale});
   const c=makeCanvas(v.width,v.height);
   try{await page.render({canvasContext:c.getContext('2d'),viewport:v,background:'#fff'}).promise;
   const images=[];try{
    const op=await page.getOperatorList(),stack=[];let tr=[1,0,0,1,0,0];const O=pdfjs.OPS;
    const multiply=(a,b)=>[a[0]*b[0]+a[2]*b[1],a[1]*b[0]+a[3]*b[1],a[0]*b[2]+a[2]*b[3],a[1]*b[2]+a[3]*b[3],a[0]*b[4]+a[2]*b[5]+a[4],a[1]*b[4]+a[3]*b[5]+a[5]];
    const addImage=matrix=>{const t=multiply(v.transform,matrix);images.push([[0,0],[1,0],[1,1],[0,1]].flatMap(([x,y])=>[t[0]*x+t[2]*y+t[4],t[1]*x+t[3]*y+t[5]]))};
    for(let k=0;k<op.fnArray.length;k++){const f=op.fnArray[k],a=op.argsArray[k];
     if(f===O.save||f===O.paintFormXObjectBegin){stack.push(tr.slice());if(f===O.paintFormXObjectBegin&&a?.[0])tr=multiply(tr,a[0])}
     else if(f===O.restore||f===O.paintFormXObjectEnd)tr=stack.pop()||tr;
     else if(f===O.transform)tr=multiply(tr,a);
     else if(f===O.paintImageXObject||f===O.paintInlineImageXObject)addImage(tr);
     else if(f===O.paintImageXObjectRepeat){const [,sx,sy,positions]=a;for(let j=0;j<positions.length;j+=2)addImage(multiply(tr,[sx,0,0,sy,positions[j],positions[j+1]]))}
     else if(f===O.paintInlineImageXObjectGroup)for(const entry of a[1])addImage(multiply(tr,entry.transform));
    }
   }catch(e){console.warn('이미지 영역 분석',e)}
   return {canvas:c,width:base.width,height:base.height,displayWidth,displayHeight,viewport:base,images,annotationWidth:Math.ceil(displayWidth*boundedScale(displayWidth,displayHeight,2.5))};
   }catch(e){c.width=c.height=0;throw e}finally{page.cleanup()}
  },async destroy(){range?.abort();await pdf.destroy()}};
 }
 const buffer=await file.arrayBuffer();
 if(ext==='xls'||ext==='xlsx'){
  const XLSX=await import('xlsx');const workbook=XLSX.read(buffer,{type:'array',cellStyles:true,cellText:true,cellNF:true,bookVBA:false,cellHTML:false,bookFiles:true});
  let styleFor;try{styleFor=workbookCellStyles(workbook,XLSX.utils)}catch(e){console.warn('표 서식 분석',e);styleFor=makeSheetStyles({})}
  delete workbook.files;delete workbook.cfb;
  const pages=[];
  for(const name of workbook.SheetNames){
   const sheet=workbook.Sheets[name];if(!sheet['!ref'])continue;
   const range=XLSX.utils.decode_range(sheet['!ref']);
   // Avoid enormous styled-but-empty ranges; retain occupied cells and merges.
   let lastRow=range.s.r,lastCol=range.s.c;
   for(const k of Object.keys(sheet)){if(k.startsWith('!'))continue;const c=XLSX.utils.decode_cell(k);if(sheet[k].v!=null||sheet[k].f){lastRow=Math.max(lastRow,c.r);lastCol=Math.max(lastCol,c.c)}}
   for(const m of sheet['!merges']||[]){lastRow=Math.max(lastRow,m.e.r);lastCol=Math.max(lastCol,m.e.c)}
   if(lastRow-range.s.r>10000||lastCol-range.s.c>300)throw Error('표시 범위가 너무 큽니다. 필요한 범위만 복사하거나 PDF로 저장해 주세요.');
   for(let r=range.s.r;r<=lastRow;r+=36)for(let c=range.s.c;c<=lastCol;c+=14)pages.push({name,sheet,r,c,lastRow:Math.min(lastRow,r+35),lastCol:Math.min(lastCol,c+13)})
  }
  if(!pages.length)throw Error('표시할 셀이 없습니다.');
  return {kind:'sheet',count:pages.length,label:i=>pages[i].name+' · '+(i+1),async render(i,density=2.5){
   const p=pages[i],cw=[],rh=[];let W=46,H=29;
   for(let c=p.c;c<=p.lastCol;c++){const col=p.sheet['!cols']?.[c];cw.push(Math.max(8,Math.min(2000,col?.wpx??(col?.wch!=null?col.wch*8:96))));W+=cw.at(-1)}
   for(let r=p.r;r<=p.lastRow;r++){rh.push(Math.max(6,Math.min(600,p.sheet['!rows']?.[r]?.hpx??(p.sheet['!rows']?.[r]?.hpt!=null?p.sheet['!rows'][r].hpt*4/3:24))));H+=rh.at(-1)}
   const scale=boundedScale(W,H,density),canvas=makeCanvas(W*scale,H*scale),ctx=canvas.getContext('2d');ctx.scale(canvas.width/W,canvas.height/H);ctx.fillStyle='#fff';ctx.fillRect(0,0,W,H);ctx.font='12px sans-serif';ctx.textBaseline='middle';
   ctx.fillStyle='#e6e8eb';ctx.fillRect(0,0,W,29);ctx.fillRect(0,0,46,H);ctx.strokeStyle='#c8c8c8';ctx.lineWidth=.7;
   const X=[46],Y=[29];cw.forEach(v=>X.push(X.at(-1)+v));rh.forEach(v=>Y.push(Y.at(-1)+v));ctx.fillStyle='#555';
   cw.forEach((w,j)=>{ctx.textAlign='center';ctx.fillText(XLSX.utils.encode_col(p.c+j),X[j]+w/2,14)});rh.forEach((h,j)=>ctx.fillText(String(p.r+j+1),23,Y[j]+h/2));
   const mergeMap=new Map();for(const m of p.sheet['!merges']||[]){if(m.e.r<p.r||m.s.r>p.lastRow||m.e.c<p.c||m.s.c>p.lastCol)continue;for(let r=Math.max(p.r,m.s.r);r<=Math.min(p.lastRow,m.e.r);r++)for(let c=Math.max(p.c,m.s.c);c<=Math.min(p.lastCol,m.e.c);c++)mergeMap.set(r+':'+c,m)}
   ctx.textAlign='left';const renderCells=[];
   for(let r=p.r;r<=p.lastRow;r++)for(let c=p.c;c<=p.lastCol;c++){
    const m=mergeMap.get(r+':'+c),rr=r-p.r,cc=c-p.c;
    if(m&&(r!==Math.max(p.r,m.s.r)||c!==Math.max(p.c,m.s.c)))continue;
    const addr=XLSX.utils.encode_cell(m?m.s:{r,c}),cell=p.sheet[addr],x=X[cc],y=Y[rr],w=m?X[Math.min(p.lastCol,m.e.c)-p.c+1]-x:cw[cc],h=m?Y[Math.min(p.lastRow,m.e.r)-p.r+1]-y:rh[rr],style=styleFor(p.name,addr,cell);
    if(style.fill){ctx.fillStyle=style.fill;ctx.fillRect(x,y,w,h)}
    ctx.strokeStyle='#c4c4c4';ctx.strokeRect(x,y,w,h);
    // Draw fills before all explicit borders, so neighbouring fills cannot
    // overwrite the original shared edge or a thicker coloured border.
    const showText=!m||(r===m.s.r&&c===m.s.c);renderCells.push({x,y,w,h,style,cell,showText})
   }
   for(const {x,y,w,h,style,cell,showText} of renderCells){
    sheetCellBorder(ctx,style.borders,'left',x,y,x,y+h);sheetCellBorder(ctx,style.borders,'right',x+w,y,x+w,y+h);
    sheetCellBorder(ctx,style.borders,'top',x,y,x+w,y);sheetCellBorder(ctx,style.borders,'bottom',x,y+h,x+w,y+h);
    if(showText)sheetCellText(ctx,cell,style,x,y,w,h);
   }
   return {canvas,width:W*.75,height:H*.75,displayWidth:W,displayHeight:H};
  }};
 }
 if(ext==='hwp'){
  const stage=sandbox();stage.classList.add('hwp-staging');let viewer;
  try{
   const {Viewer}=await import('hwp.js');const single=file.size>=largeDocument;
   viewer=new Viewer(stage,new Uint8Array(buffer),{type:'array',archSinglePage:single});
   const pages=single?null:[...stage.querySelectorAll('div[data-page-number]')].filter(n=>!n.classList.contains('hwpjs-observer')&&n.style.width);
   const count=single?viewer.hwpDocument.sections.length:pages.length;
   if(!count)throw Error('지원되지 않는 HWP 문서입니다. PDF로 변환해 주세요.');
   return {kind:'hwp',count,label:i=>'PAGE '+(i+1),async render(i,density=2.5){
    const n=single?viewer.archRenderPage(i):pages[i];
    try{await validateHwpImages(n);const c=await capture(n,density),r=n.getBoundingClientRect(),sx=c.width/r.width,sy=c.height/r.height,images=[...n.querySelectorAll('img,canvas,svg image,[style*="background-image"]')].filter(x=>x.matches('img,canvas,svg image')||/url\(/i.test(getComputedStyle(x).backgroundImage)).map(x=>{let a=x.getBoundingClientRect();return [(a.left-r.left)*sx,(a.top-r.top)*sy,a.width*sx,a.height*sy]});return {canvas:c,width:r.width*.75,height:r.height*.75,displayWidth:r.width,displayHeight:r.height,images}}
    finally{if(single)viewer.archReleasePage()}
   },destroy(){viewer.distory();stage.remove()}};
  }catch(e){viewer?.distory();stage.remove();throw e}
 }

 if(ext==='pptx'){
  const stage=sandbox();
  try{
   const {init}=await import('pptx-preview');const preview=init(stage,{width:960,height:540,mode:'slide'});await preview.preview(buffer);
   if(!preview.slideCount)throw Error('슬라이드를 찾을 수 없습니다.');
   // Use each slide's original aspect ratio, not the preview toolbar.
   const ratio=preview.pptx.width/preview.pptx.height||16/9;
   return {kind:'pptx',count:preview.slideCount,label:i=>'SLIDE '+(i+1),async render(i,density=2.5){
    preview.renderSingleSlide(i);await waitFrame();
    const candidates=[...stage.querySelectorAll('div,svg,canvas')].filter(n=>{let r=n.getBoundingClientRect();return r.width>=400&&r.height>=240&&Math.abs(r.width/r.height-ratio)<.09});
    const wrapper=stage.querySelector('.pptx-preview-slide-wrapper-'+i);
    const target=wrapper&&candidates.includes(wrapper)?wrapper:candidates.sort((a,b)=>a.childElementCount-b.childElementCount).find(n=>n.childElementCount>0)||stage.querySelector('canvas');
    if(!target)throw Error('슬라이드 렌더링을 확인할 수 없습니다. PDF로 변환해 주세요.');
    const raw=target.tagName==='CANVAS'?target:await capture(target,density);
    // Never return a mutable renderer-owned canvas as the source for later export.
    const c=target.tagName==='CANVAS'?makeCanvas(raw.width,raw.height):raw;if(c!==raw)c.getContext('2d').drawImage(raw,0,0);
    return {canvas:c,width:720,height:720/ratio,displayWidth:960,displayHeight:960/ratio}
   },destroy(){preview.destroy();stage.remove()}};
  }catch(e){stage.remove();throw e}
 }
 throw Error('이 형식은 직접 열 수 없습니다. PPT는 PPTX, HWPX는 PDF 또는 HWP로 저장해 주세요.');
}
function strokes(canvas,marks,draft,clear=true,annotationWidth=canvas.width){
 const ctx=canvas.getContext('2d'),w=canvas.width,h=canvas.height,glyphScale=w/Math.max(1,annotationWidth);
 if(clear)ctx.clearRect(0,0,w,h);ctx.lineJoin=ctx.lineCap='round';
 for(const m of [...marks,...(draft?[draft]:[])]){
  if(!m.points?.length)continue;
  ctx.save();ctx.strokeStyle=ctx.fillStyle=m.color;ctx.lineWidth=m.width*w;ctx.globalAlpha=m.kind==='highlight'?.38:1;
  const p=m.points[0],b=m.points.at(-1),path=pts=>{ctx.beginPath();pts.forEach((a,j)=>j?ctx.lineTo(a.x*w,a.y*h):ctx.moveTo(a.x*w,a.y*h));ctx.stroke()};
  if(m.kind==='cloud'){ctx.beginPath();const cx=(p.x+b.x)*w/2,cy=(p.y+b.y)*h/2,rx=Math.abs(p.x-b.x)*w/2,ry=Math.abs(p.y-b.y)*h/2;for(let j=0;j<=96;j++){let a=j/96*Math.PI*2,d=Math.sin(j/96*Math.PI*32)*2*glyphScale,x=cx+(rx+d)*Math.cos(a),y=cy+(ry+d)*Math.sin(a);j?ctx.lineTo(x,y):ctx.moveTo(x,y)}ctx.stroke()}
  else if(m.kind==='leader'||m.kind==='arrow'){
   let dx=(b.x-p.x)*w,dy=(b.y-p.y)*h,ang=Math.atan2(dy,dx),r=12*glyphScale;path([p,b]);path([{x:p.x+r*Math.cos(ang-.42)/w,y:p.y+r*Math.sin(ang-.42)/h},p,{x:p.x+r*Math.cos(ang+.42)/w,y:p.y+r*Math.sin(ang+.42)/h}]);
   if(m.kind==='leader'&&m.text){let dir=dx>=0?1:-1,ex=b.x*w+dir*23*glyphScale;ctx.beginPath();ctx.moveTo(b.x*w,b.y*h);ctx.lineTo(ex,b.y*h);ctx.stroke();ctx.font=(15*glyphScale)+'px sans-serif';ctx.textAlign=dir>0?'left':'right';ctx.fillText(m.text,ex+dir*6*glyphScale,b.y*h-4*glyphScale)}
  }else{path(m.points);if(m.points.length===1){ctx.beginPath();ctx.arc(p.x*w,p.y*h,ctx.lineWidth/2,0,Math.PI*2);ctx.fill()}}
  ctx.restore();
 }
}
export async function prepareDocument(file,recovery){
 const source=await sourceFor(file);let rendered;
 const current=Math.max(0,Math.min(source.count-1,recovery?.recovered?.current||0));
 try{rendered=await source.render(current)}catch(e){await source.destroy?.();throw e}
 return {file,source,rendered,recovery,current};
}
let session=null;
export function docCanReplace(message='저장하지 않은 문서 마크업이 있습니다. 다른 파일을 열까요?'){return !session?.dirty||confirm(message)}
export async function discardDocDraft(){return !session||await session.discardDraft()}
export async function closeDoc(){if(!session)return;const previous=session;session=null;$('documents').hidden=true;try{await previous.destroy()}catch(e){console.warn('문서 리소스 정리',e)}}
export function mountDocument(prepared){
 const {file,source,recovery}=prepared;activateCheckpoint(recovery);
 const host=$('documents');host.hidden=false;host.style.background='#161616';$('themeDoc').textContent='☼';host.innerHTML='<div class="docnav"><button data-command="prev" aria-label="이전 페이지">‹</button><span data-page></span><button data-command="next" aria-label="다음 페이지">›</button><span class="docnav-gap"></span><button data-command="minus" aria-label="축소">−</button><button data-command="plus" aria-label="확대">+</button></div><div class="docscroll"><div class="docpage"><canvas class="document-image"></canvas><canvas class="document-ink"></canvas></div></div><div class="doc-wheel" hidden></div><div class="markup-history doc-history" role="group" aria-label="마크업 실행 취소·다시 실행"><button data-command="undo" aria-label="실행 취소"><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6 3 12l6 6M3 12h11a6 6 0 0 1 6 6"/></svg></button><button data-command="redo" aria-label="다시 실행"><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="m15 6 6 6-6 6M21 12H10a6 6 0 0 0-6 6"/></svg></button></div><div class="doc-controls" hidden><select aria-label="펜 굵기"><option value="1.6">얇게</option><option value="2.5" selected>보통</option><option value="4.5">굵게</option></select></div>';
 const scroll=host.querySelector('.docscroll'),page=host.querySelector('.docpage'),image=host.querySelector('.document-image'),ink=host.querySelector('.document-ink'),controls=host.querySelector('.doc-controls'),wheelHost=host.querySelector('.doc-wheel');
 let paintFrame=0;
 let closed=false,current=prepared.current||0,rendered=prepared.rendered,zoom=1,dark=true,mode=false,tool='pen',color='#ff6666',draft=null,pointer=null,dirty=false,locked=false,loop=[],selection=new Set(),move=null,erasePreview=null;
 const marks=new Map((recovery?.recovered?.pages||[]).filter(([i])=>i<source.count)),undo=[],redo=[];
 dirty=[...marks.values()].some(ms=>ms.length);
 const store=()=>recovery?.write({kind:'document',current,pages:[...marks]});
 const currentMarks=()=>marks.get(current)||[];
 const refresh=()=>{if(paintFrame){cancelAnimationFrame(paintFrame);paintFrame=0}strokes(ink,move?.preview||erasePreview||currentMarks(),draft?.kind==='lasso'?null:draft,true,rendered.annotationWidth||ink.width);const poly=draft?.kind==='lasso'?draft.points:loop;if(poly.length){const x=ink.getContext('2d');x.save();x.lineWidth=1.5;x.strokeStyle='#ffb13b';x.setLineDash([5,4]);x.beginPath();poly.forEach((p,j)=>j?x.lineTo(p.x*ink.width,p.y*ink.height):x.moveTo(p.x*ink.width,p.y*ink.height));x.closePath();x.stroke();x.restore();}host.querySelector('[data-page]').textContent=source.label(current)+' / '+source.count;host.querySelector('[data-command=prev]').disabled=locked||current===0;host.querySelector('[data-command=next]').disabled=locked||current+1===source.count;host.querySelector('[data-command=undo]').disabled=!undo.length;host.querySelector('[data-command=redo]').disabled=!redo.length};
 const scheduleRefresh=()=>{if(!paintFrame)paintFrame=requestAnimationFrame(()=>{paintFrame=0;if(!closed)refresh()})};
 const layout=()=>{let w=Math.min(scroll.clientWidth-24,rendered.displayWidth??rendered.canvas.width/1.5)*zoom;page.style.width=Math.max(100,w)+'px';page.style.aspectRatio=rendered.width+'/'+rendered.height};
 const display=()=>{paintDocument(rendered.canvas,image,dark&&source.kind!=='pptx',rendered.images);ink.width=image.width;ink.height=image.height;layout();refresh()};
 const wheel=installWheel({host:wheelHost,onTool:k=>{tool=k;draft=null;erasePreview=null;loop=[];selection.clear();refresh()},onColor:c=>{color=c;if(tool==='erase'){tool='pen';wheel.setTool(tool)}},toolFor:k=>k!=='dim',onToggle:force=>toggle(force)});
 controls.querySelector('select').addEventListener('change',()=>wheel.setWeight(Number(controls.querySelector('select').value)));
 const releaseCanvas=c=>{if(c){c.width=0;c.height=0}};
 let revealScroll={top:0,left:0},zoomTimer=0,zoomTask=null,zoomEpoch=0;
 function cancelZoom(){clearTimeout(zoomTimer);zoomEpoch++}
 function refineZoom(){
  if(source.kind!=='pdf'||closed||locked)return;
  cancelZoom();const epoch=zoomEpoch;
  zoomTimer=setTimeout(async()=>{
   if(closed||locked||epoch!==zoomEpoch)return;
   if(pointer!=null){refineZoom();return}
   if(zoomTask){await zoomTask;if(closed||locked||epoch!==zoomEpoch)return}
   const desired=Math.max(2.5,zoom*2),targetWidth=Math.ceil(rendered.displayWidth*boundedScale(rendered.displayWidth,rendered.displayHeight,desired));
   if(Math.abs(targetWidth-rendered.canvas.width)<2)return;
   zoomTask=(async()=>{
    try{
     const next=await source.render(current,desired);
     if(closed||locked||epoch!==zoomEpoch||pointer!=null){releaseCanvas(next.canvas);return}
     const old=rendered.canvas;rendered=next;display();releaseCanvas(old)
    }catch(e){if(!closed)console.warn('확대 표시 최적화 실패',e)}
   })();
   try{await zoomTask}finally{zoomTask=null}
  },180)
 }
 const cancelPageFade=()=>{stopFade(host);clearTargetHighlight(page)};
 for(const event of ['pointerdown','wheel','touchstart'])host.addEventListener(event,cancelPageFade,{capture:true,passive:true});
 scroll.addEventListener('scroll',()=>{if(scroll.scrollTop!==revealScroll.top||scroll.scrollLeft!==revealScroll.left)cancelPageFade()},{passive:true});
 const change=async i=>{
  if(closed||locked||i<0||i>=source.count||i===current)return;
  cancelPageFade();cancelZoom();if(pointer!=null){const id=pointer;pointer=null;draft=null;erasePreview=null;if(move){loop=move.old;move=null}try{ink.releasePointerCapture(id)}catch{}}
  locked=true;refresh();
  let snap=null;
  try{
   if(zoomTask)await zoomTask;const next=await source.render(i,source.kind==='pdf'?Math.max(2.5,zoom*2):2.5);if(!next?.canvas)throw Error('문서를 표시할 수 없습니다.');
   if(closed){releaseCanvas(next.canvas);return}
   snap=snapshotPage(host,scroll,image,ink);
   const old=rendered.canvas;current=i;rendered=next;if(dirty)store();loop=[];selection.clear();scroll.scrollTop=0;display();revealScroll={top:scroll.scrollTop,left:scroll.scrollLeft};
   revealPage(host,snap);snap=null;highlightPageTarget(page,host.querySelector('[data-page]'));
   if(old!==next.canvas)releaseCanvas(old)
  }catch(e){if(!closed)status('페이지 열기 실패 · '+e.message)}
  finally{if(snap){snap.width=snap.height=0; snap.remove()}locked=false;if(!closed)refresh()}
 };
 const cmd=k=>host.querySelector('[data-command='+k+']');
 cmd('prev').onclick=()=>change(current-1);cmd('next').onclick=()=>change(current+1);
 cmd('minus').onclick=()=>{cancelPageFade();zoom=Math.max(.6,zoom/1.25);layout();refineZoom()};cmd('plus').onclick=()=>{cancelPageFade();zoom=Math.min(4,zoom*1.25);layout();refineZoom()};
 const record=next=>{undo.push({i:current,before:currentMarks(),after:next});marks.set(current,next);redo.length=0;if(undo.length>80)undo.shift();dirty=true;store();$('save').textContent='저장 •';status('문서 마크업 · 원본 변경 없음');refresh()};
 cmd('undo').onclick=()=>{if(!undo.length)return;const m=undo.pop();redo.push(m);marks.set(m.i,m.before);dirty=true;store();$('save').textContent='저장 •';refresh()};cmd('redo').onclick=()=>{if(!redo.length)return;const m=redo.pop();undo.push(m);marks.set(m.i,m.after);dirty=true;store();$('save').textContent='저장 •';refresh()};
 function point(e){const r=ink.getBoundingClientRect();return {x:Math.max(0,Math.min(1,(e.clientX-r.left)/r.width)),y:Math.max(0,Math.min(1,(e.clientY-r.top)/r.height))}}
 function erase(p){const r=12/ink.clientWidth;let next=[];for(const m of erasePreview||currentMarks()){
   if(m.kind==='pen'||m.kind==='fountain'||m.kind==='highlight'){if(m.points.length===1){if(Math.hypot(m.points[0].x-p.x,m.points[0].y-p.y)>=r)next.push(m);continue}const pieces=cut(m.points,p,p,r);next.push(...pieces.map(points=>({...m,points})))}
   else if(!m.points.some(q=>Math.hypot(p.x-q.x,p.y-q.y)<r))next.push(m);
  }erasePreview=next;scheduleRefresh()}
 ink.addEventListener('pointerdown',e=>{if(!mode||locked||pointer!=null||e.pointerType==='touch'||e.button!==0)return;const p=point(e);pointer=e.pointerId;ink.setPointerCapture(pointer);e.preventDefault();if(tool==='erase'){erasePreview=currentMarks();erase(p);return}if(tool==='lasso'&&selection.size&&loop.length&&inside(p,loop)){move={start:p,old:loop.slice(),preview:currentMarks()};return}if(tool==='lasso'){selection.clear();loop=[]}draft={kind:tool,points:[p],color,width:Number(controls.querySelector('select').value)/ink.clientWidth*(tool==='highlight'?5:1)};refresh()});
 ink.addEventListener('pointermove',e=>{if(e.pointerId!==pointer)return;const p=point(e);if(tool==='erase'){erase(p);return}if(move){let dx=p.x-move.start.x,dy=p.y-move.start.y,shift=q=>({...q,x:q.x+dx,y:q.y+dy});loop=move.old.map(shift);move.preview=currentMarks().map(m=>selection.has(m)?{...m,points:m.points.map(shift)}:m);scheduleRefresh();return}if(!draft)return;if(['arrow','leader','cloud'].includes(tool))draft.points=[draft.points[0],p];else draft.points.push(p);scheduleRefresh()});
 ink.addEventListener('pointerup',e=>{if(e.pointerId!==pointer)return;pointer=null;if(erasePreview){const next=erasePreview;erasePreview=null;if(JSON.stringify(next)!==JSON.stringify(currentMarks()))record(next);else refresh();return}if(move){let prev=currentMarks(),next=move.preview;selection=new Set(next.filter((m,i)=>selection.has(prev[i])));move=null;record(next);return}if(!draft)return;let m=draft;draft=null;if(m.kind==='lasso'){selection=new Set(currentMarks().filter(mk=>mk.points.every(p=>inside(p,m.points))));loop=selection.size?m.points:[];refresh();return}if(m.kind==='leader'){m.text=prompt('현장 메모')?.trim().slice(0,200);if(!m.text){refresh();return}}record([...currentMarks(),m])});
 ink.addEventListener('pointercancel',()=>{pointer=null;draft=null;erasePreview=null;if(move){loop=move.old;move=null};refresh()});
 const observer=new ResizeObserver(layout);observer.observe(scroll);
 const toggle=(force)=>{const next=typeof force==='boolean'?force:!mode;if(mode===next)return;mode=next;if(!mode){pointer=null;draft=null;move=null;erasePreview=null;selection.clear();loop=[];refresh()}ink.style.pointerEvents=mode?'auto':'none';wheel.show(mode);controls.hidden=!mode;$('field').setAttribute('aria-pressed',String(mode));if(mode)status('펜슬로 문서 필기 · 손가락으로 이동');else status('보기 모드 · 문서 마크업 유지')};
 const theme=()=>{cancelPageFade();dark=!dark;host.style.background=dark?'#161616':'#dedede';display();$('themeDoc').textContent=dark?'☼':'☾'};
 async function exportPdf(){
  cancelZoom();if(zoomTask)await zoomTask;
  const {PDFDocument,degrees}=await import('pdf-lib');const pdf=source.native?await PDFDocument.load(await source.native.arrayBuffer()):await PDFDocument.create();
  for(let i=0;i<source.count;i++){
   const m=marks.get(i)||[];if(source.native&&!m.length)continue;
   if(closed)throw Error('문서가 닫혔습니다.');const render=i===current?rendered:await source.render(i),c=render.canvas;
   try{if(source.native){
    const overlay=makeCanvas(c.width,c.height);strokes(overlay,m,null,true,render.annotationWidth||overlay.width);
    let png;try{png=await (await blobOf(overlay)).arrayBuffer()}finally{releaseCanvas(overlay)}const im=await pdf.embedPng(png),vp=render.viewport,P=pdf.getPage(i);
    const o=vp.convertToPdfPoint(0,vp.height),right=vp.convertToPdfPoint(vp.width,vp.height),top=vp.convertToPdfPoint(0,0);
    const width=Math.hypot(right[0]-o[0],right[1]-o[1]),height=Math.hypot(top[0]-o[0],top[1]-o[1]),a=Math.atan2(right[1]-o[1],right[0]-o[0])*180/Math.PI;
    P.drawImage(im,{x:o[0],y:o[1],width,height,rotate:degrees(a)});
   }else{
    const copy=makeCanvas(c.width,c.height);copy.getContext('2d').drawImage(c,0,0);strokes(copy,m,null,false);let png;try{png=await (await blobOf(copy)).arrayBuffer()}finally{releaseCanvas(copy)}const im=await pdf.embedPng(png),p=pdf.addPage([render.width,render.height]);p.drawImage(im,{x:0,y:0,width:render.width,height:render.height})
   }}finally{if(render!==rendered)releaseCanvas(c)}
  }
  return new Blob([await pdf.save()],{type:'application/pdf'});
 }
 function exportDialog(){
  let dialog=document.getElementById('docExport');if(!dialog){dialog=el('dialog');dialog.id='docExport';document.body.append(dialog)}
  dialog.innerHTML='<div class="dialog-heading"><span>EXPORT</span><h3>복사본 저장</h3></div><label class="name-label">파일명 <input autocomplete="off"></label><p>PDF · 전체 페이지 및 마크업 · 원본 변경 없음</p><p role="status"></p><button data-prepare>저장 위치 선택</button> <button data-download hidden>다운로드</button><form method="dialog"><button>닫기</button></form>';
  const input=dialog.querySelector('input'),info=dialog.querySelector('[role=status]'),prepare=dialog.querySelector('[data-prepare]'),dl=dialog.querySelector('[data-download]');input.value=localName(file);let pending=null;
  function download(){const a=el('a');a.href=URL.createObjectURL(pending);a.download=pending.name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000);dirty=false;recovery?.exportRequested();$('save').textContent='저장';closePanel(dialog);status('다운로드 요청 · 파일 앱에서 저장 확인')}
  dl.onclick=download;prepare.onclick=async()=>{if(!pending){
   const name=input.value.trim().replace(/\.pdf$/i,'');if(!name||/[\\/:*?"<>|]/.test(name)||(name+'.pdf').toLowerCase()===file.name.toLowerCase()){info.textContent='원본과 다른 파일명을 입력하세요.';return}
   const done=dialog.querySelector('form button');prepare.disabled=true;input.disabled=true;done.disabled=true;startSaveFeedback(dialog,prepare);info.textContent='전체 페이지 PDF 준비 중…';try{pending=new File([await exportPdf()],name+'.pdf',{type:'application/pdf'});prepare.textContent='공유 창 열기';dl.hidden=false;info.textContent='복사본 준비 완료';if(!navigator.canShare?.({files:[pending]})){prepare.hidden=true;dl.hidden=false}readySaveFeedback(dialog,prepare.hidden?dl:prepare)}catch(e){clearSaveFeedback(dialog);info.textContent='저장 실패 · '+e.message;input.disabled=false}finally{prepare.disabled=false;done.disabled=false}return}
   try{await navigator.share({files:[pending]});dirty=false;recovery?.exportRequested();$('save').textContent='저장';closePanel(dialog)}catch(e){clearSaveFeedback(dialog);info.textContent=e.name==='AbortError'?'공유 취소':'다운로드를 선택하세요.'}
  };dialog.onclose=()=>clearSaveFeedback(dialog);openPanel(dialog,$('save'))
 }
 session={get dirty(){return dirty},toggle,theme,exportDialog,discardDraft:()=>recovery?.clear()??true,async destroy(){closed=true;cancelZoom();if(paintFrame)cancelAnimationFrame(paintFrame);recovery?.close();cancelPageFade();observer.disconnect();wheel.destroy();releaseCanvas(rendered.canvas);releaseCanvas(image);releaseCanvas(ink);host.replaceChildren();await source.destroy?.()}};wheel.setAvailable(true);display();return session
}
export const activeDocument=()=>session;
window.addEventListener('beforeunload',e=>{if(session?.dirty){e.preventDefault();e.returnValue=true}});
