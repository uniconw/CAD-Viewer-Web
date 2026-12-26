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
// Clone the opaque loading cover only once its destination has been prepared.
// The real loading state is hidden immediately, remaining overlay is inert.
export function revealWorkspace(loader,duration){
 stopFade(loader);
 if(reduce()||loader.hidden)return;
 const veil=loader.cloneNode(true);veil.removeAttribute('id');veil.removeAttribute('role');veil.setAttribute('aria-hidden','true');veil.setAttribute('inert','');veil.classList.add('workspace-veil');veil.hidden=false;
 for(const n of veil.querySelectorAll('[id]'))n.removeAttribute('id');
 loader.parentElement.append(veil);fade(loader,veil,duration);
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
