// Visual-only transitions. Never await them or gate pointer input on motion.
const easing='cubic-bezier(.22,.61,.36,1)';
const reduce=()=>window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
const running=new WeakMap();
export function stopFade(owner){const stop=running.get(owner);if(stop)stop()}
function fade(owner,node,duration){
 stopFade(owner);
 if(reduce()||typeof node.animate!=='function'){node.remove();return}
 const animation=node.animate([{opacity:1},{opacity:0}],{duration,easing,fill:'both'});
 const stop=()=>{if(running.get(owner)===stop)running.delete(owner);animation.cancel();node.remove();if(node instanceof HTMLCanvasElement)node.width=node.height=0};
 running.set(owner,stop);animation.onfinish=stop;animation.oncancel=()=>{if(node.isConnected)stop()};
}
// A native file picker can briefly cover Safari even after file data arrives.
 // Keep the ready-only veil opaque until a visible painted frame, then expose
 // the drawing gradually for the full 700ms. This is entirely visual: the
 // destination is already mounted and any pointer/touch/scroll dismisses it.
function openingFade(owner,node){
 stopFade(owner);
 const media=window.matchMedia?.('(prefers-reduced-motion: reduce)');
 if(media?.matches||typeof node.animate!=='function'){node.remove();return}
 let animation=null,frame1=0,frame2=0,done=false;
 node.classList.add('opening-veil');node.dataset.openingPhase='waiting';
 const stop=()=>{
  if(done)return;done=true;
  if(running.get(owner)===stop)running.delete(owner);
  cancelAnimationFrame(frame1);cancelAnimationFrame(frame2);
  document.removeEventListener('visibilitychange',visibility);
  media?.removeEventListener?.('change',preference);
  if(animation){animation.onfinish=null;animation.oncancel=null;animation.cancel()}
  node.remove();
 };
 const start=()=>{
  frame2=0;if(done||document.hidden)return;
  if(media?.matches){stop();return}
  // Keep the opening obvious without a fake hold; all keyframes progress.
  animation=node.animate([
   {opacity:1,offset:0},
   {opacity:.82,offset:.30},
   {opacity:.37,offset:.70},
   {opacity:0,offset:1}
  ],{duration:700,easing:'cubic-bezier(.28,.12,.48,1)',fill:'both'});
  node.dataset.openingPhase='playing';animation.onfinish=stop;animation.oncancel=stop;
 };
 const schedule=()=>{
  if(done||document.hidden||animation||frame1||frame2)return;
  frame1=requestAnimationFrame(()=>{frame1=0;if(!done&&!document.hidden)frame2=requestAnimationFrame(start)});
 };
 function visibility(){
  if(done)return;
  if(document.hidden){
   cancelAnimationFrame(frame1);cancelAnimationFrame(frame2);frame1=frame2=0;
   if(animation&&animation.playState==='running')animation.pause();
  }else if(animation){if(animation.playState==='paused')animation.play()}else schedule();
 }
 function preference(){if(media?.matches)stop()}
 running.set(owner,stop);document.addEventListener('visibilitychange',visibility);media?.addEventListener?.('change',preference);schedule();
}
// Clone the opaque loading cover only once its destination has been prepared.
// The real loading state is hidden immediately, remaining overlay is inert.
export function revealWorkspace(loader,duration){
 stopFade(loader);
 if(reduce()||loader.hidden)return;
 const veil=loader.cloneNode(true);veil.removeAttribute('id');veil.removeAttribute('role');veil.setAttribute('aria-hidden','true');veil.setAttribute('inert','');veil.classList.add('workspace-veil');veil.hidden=false;
 for(const n of veil.querySelectorAll('[id]'))n.removeAttribute('id');
 loader.parentElement.append(veil);if(duration===700)openingFade(loader,veil);else fade(loader,veil,duration);
}
// Copy only the visible part of the previous raster, capped at ~1.5 M pixels.
// Markup is composited visually only; actual strokes and PDF bytes stay intact.
export function snapshotPage(host,scroll,image,ink){
 stopFade(host);
 if(reduce()||!image.width||!image.height)return null;
 const r=image.getBoundingClientRect(),s=scroll.getBoundingClientRect(),h=host.getBoundingClientRect();
 const left=Math.max(r.left,s.left),top=Math.max(r.top,s.top),right=Math.min(r.right,s.right),bottom=Math.min(r.bottom,s.bottom);
 const w=right-left,height=bottom-top;if(w<1||height<1||r.width<=0||r.height<=0)return null;
 const scale=Math.min(1,Math.sqrt(1500000/(w*height)));
 const c=document.createElement('canvas');c.width=Math.max(1,Math.round(w*scale));c.height=Math.max(1,Math.round(height*scale));c.className='page-veil';c.setAttribute('aria-hidden','true');c.setAttribute('inert','');
 Object.assign(c.style,{left:(left-h.left)+'px',top:(top-h.top)+'px',width:w+'px',height:height+'px'});
 const x=c.getContext('2d');if(!x)return null;
 try{for(const layer of [image,ink]){if(layer.width&&layer.height)x.drawImage(layer,(left-r.left)/r.width*layer.width,(top-r.top)/r.height*layer.height,w/r.width*layer.width,height/r.height*layer.height,0,0,c.width,c.height)}}catch{c.width=c.height=0;return null}
 return c
}
export function revealPage(host,snapshot){
 if(!snapshot)return;host.append(snapshot);fade(host,snapshot,370)
}

// Small UI feedback is independent of CAD coordinates, document pixel data
// and export operations. WAAPI is optional and motion can be disabled live.
const microEase='cubic-bezier(.22,.61,.36,1)';
export function visualMotion(node,frames,duration=250,extra={}){
 if(!node||reduce()||!node.animate)return null;
 let animation;try{animation=node.animate(frames,{duration,easing:microEase,...extra})}catch{return null}
 const media=window.matchMedia?.('(prefers-reduced-motion: reduce)');
 const clean=()=>{media?.removeEventListener?.('change',preference)};
 const preference=()=>{if(media.matches)animation.cancel()};
 media?.addEventListener?.('change',preference);
 animation.addEventListener('finish',clean,{once:true});animation.addEventListener('cancel',clean,{once:true});
 return animation
}
const modalStates=new WeakMap();
function modalState(dialog){
 let state=modalStates.get(dialog);
 if(state)return state;
 state={anchor:null,animation:null,ghost:null};modalStates.set(dialog,state);
 // Form and Escape close immediately; a pointer-inert copy supplies the exit
 // visual. A busy export retains its existing cancellation rules.
 dialog.addEventListener('submit',e=>{
  if(e.defaultPrevented||e.target.getAttribute('method')?.toLowerCase()!=='dialog')return;
  e.preventDefault();if(dialog.dataset.savingBusy!=='true')closePanel(dialog,e.submitter?.value||'')
 });
 dialog.addEventListener('cancel',e=>{
  if(e.defaultPrevented)return;e.preventDefault();if(dialog.dataset.savingBusy!=='true')closePanel(dialog)
 });
 for(const type of ['pointerdown','keydown','touchstart'])dialog.addEventListener(type,()=>state.animation?.cancel(),{capture:true,passive:true});
 return state
}
function anchorPoint(rect,anchor){
 const a=anchor?.isConnected&&anchor.getBoundingClientRect();
 const x=a?.width?Math.max(0,Math.min(rect.width,a.left+a.width/2-rect.left)):rect.width/2;
 const y=a?.height?Math.max(0,Math.min(rect.height,a.top+a.height/2-rect.top)):0;
 return x+'px '+y+'px'
}
export function openPanel(dialog,anchor){
 const state=modalState(dialog);state.ghost?.();state.animation?.cancel();state.anchor=anchor;
 if(!dialog.open)dialog.showModal();
 const origin=anchorPoint(dialog.getBoundingClientRect(),anchor);
 // Animate an inert inner veil, not the dialog's clickable geometry.
 const surface=document.createElement('span');surface.className='panel-motion-surface';surface.setAttribute('aria-hidden','true');surface.setAttribute('inert','');surface.style.transformOrigin=origin;
 if(reduce())return;
 dialog.append(surface);
 const animation=visualMotion(surface,[{opacity:.62,transform:'scale(.955)'},{opacity:0,transform:'scale(1)'}],280);
 state.animation=animation;
 if(animation){const clean=()=>surface.remove();animation.addEventListener('finish',clean,{once:true});animation.addEventListener('cancel',clean,{once:true})}else surface.remove()
}
export function closePanel(dialog,value){
 if(!dialog?.open)return;
 const state=modalState(dialog);
 state.animation?.cancel();state.ghost?.();
 if(!reduce()&&dialog.animate){
  const rect=dialog.getBoundingClientRect(),copy=dialog.cloneNode(true);
  // No duplicate ids, active controls, top-layer/modal locks or focus.
  for(const n of [copy,...copy.querySelectorAll('[id]')])if(n.id){n.dataset.motionCopy=n.id;n.removeAttribute('id')}
  for(const n of copy.querySelectorAll('[data-export],[data-prepare],[data-download],[data-save-feedback]'))for(const key of ['data-export','data-prepare','data-download','data-save-feedback'])if(n.hasAttribute(key)){if(key==='data-prepare')n.setAttribute('data-motion-prepare','');n.removeAttribute(key)}
  copy.querySelector('.panel-motion-surface')?.remove();
  copy.setAttribute('aria-hidden','true');copy.setAttribute('inert','');copy.classList.add('panel-motion-copy');
  Object.assign(copy.style,{position:'fixed',inset:'auto',left:rect.left+'px',top:rect.top+'px',width:rect.width+'px',height:rect.height+'px',margin:'0',transformOrigin:anchorPoint(rect,state.anchor)});
  document.body.append(copy);
  const animation=visualMotion(copy,[{opacity:.85,transform:'scale(1)'},{opacity:0,transform:'scale(.955)'}],370);
  let done=false;const stop=()=>{if(done)return;done=true;animation?.cancel();copy.remove();if(state.ghost===stop)state.ghost=null;for(const name of ['pointerdown','touchstart','keydown'])window.removeEventListener(name,stop,true)};
  if(animation){state.ghost=stop;animation.addEventListener('finish',stop,{once:true});animation.addEventListener('cancel',stop,{once:true});for(const name of ['pointerdown','touchstart','keydown'])window.addEventListener(name,stop,{capture:true,passive:true})}else stop()
 }
 if(value===undefined)dialog.close();else dialog.close(value)
}
export function revealPanelRows(list){
 if(reduce())return;
 [...list.children].slice(0,10).forEach((row,i)=>visualMotion(row,[{opacity:.3},{opacity:1}],270,{delay:Math.min(i*22,132),fill:'backwards'}))
}
const readyTimers=new WeakMap();
export function clearSaveFeedback(scope){
 if(!scope)return;
 for(const el of scope.querySelectorAll('[data-save-feedback]')){clearTimeout(readyTimers.get(el));readyTimers.delete(el);el.removeAttribute('data-save-feedback')}
 scope.removeAttribute('data-saving-busy');scope.removeAttribute('aria-busy')
}
export function startSaveFeedback(scope,button){
 clearSaveFeedback(scope);scope.dataset.savingBusy='true';scope.setAttribute('aria-busy','true');button.dataset.saveFeedback='working'
}
export function readySaveFeedback(scope,button){
 clearSaveFeedback(scope);if(!button||button.hidden)return;
 // This check means a validated copy was prepared, not that the OS saved it.
 button.dataset.saveFeedback='ready';
 readyTimers.set(button,setTimeout(()=>{button.removeAttribute('data-save-feedback');readyTimers.delete(button)},1200))
}
const targetMotions=new WeakMap();
export function clearTargetHighlight(page){
 const stop=targetMotions.get(page);stop?.()
}
export function highlightPageTarget(page,label){
 clearTargetHighlight(page);
 if(reduce())return;
 const frame=document.createElement('span');frame.className='page-target-highlight';frame.setAttribute('aria-hidden','true');frame.setAttribute('inert','');page.append(frame);
 const animation=visualMotion(frame,[{opacity:.85},{opacity:.65,offset:.25},{opacity:0}],700);
 const theme=getComputedStyle(document.documentElement).getPropertyValue('--accent').trim()||'#ffb13b';
 const accent=visualMotion(label,[{color:theme},{color:theme,offset:.25},{color:getComputedStyle(label).color}],700);
 let done=false;const stop=()=>{if(done)return;done=true;animation?.cancel();accent?.cancel();frame.remove();if(targetMotions.get(page)===stop)targetMotions.delete(page)};
 if(animation){targetMotions.set(page,stop);animation.addEventListener('finish',stop,{once:true});animation.addEventListener('cancel',stop,{once:true})}else stop()
}
