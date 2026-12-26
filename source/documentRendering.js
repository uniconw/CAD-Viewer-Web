// Viewer-only color treatment. The original rendered canvas and export never change.
export const PAPER = 32;
export const INK = 226;
const MAX_PIXELS = 5_990_000;
const MAX_EDGE = 4096;
export function boundedScale(width,height,desired=2.5) {
 if(!Number.isFinite(width)||!Number.isFinite(height)||width<=0||height<=0)throw Error('문서 크기를 확인할 수 없습니다.');
 // Allow a larger single page without exceeding iPad-class canvas allocation limits.
 return Math.min(desired,MAX_EDGE/width,MAX_EDGE/height,Math.sqrt(MAX_PIXELS/(width*height)));
}
export function darkenPixels(data) {
 // Each color is the sum of neutral white, neutral black and a pure chromatic
 // component. Swap only the neutral endpoints. This interpolates continuously
 // across antialiased color edges instead of leaving their white paper matte.
 // The chromatic channel differences remain exact, including saturated red seals.
 for(let i=0;i<data.length;i+=4) {
  if(!data[i+3])continue;
  const r=data[i],g=data[i+1],b=data[i+2],hi=Math.max(r,g,b),lo=Math.min(r,g,b);
  const neutral=Math.round((lo*PAPER+(255-hi)*INK)/255);
  data[i]=neutral+r-lo;data[i+1]=neutral+g-lo;data[i+2]=neutral+b-lo;
 }
 return data;
}
export function paintDocument(source,target,dark,images=[]) {
 target.width=source.width;target.height=source.height;
 const ctx=target.getContext('2d',{willReadFrequently:true});
 ctx.drawImage(source,0,0);
 if(!dark)return;
 // Bound transient pixel buffers even at the maximum canvas area.
 const stripe=Math.max(1,Math.floor(262144/target.width));
 for(let y=0;y<target.height;y+=stripe){
  const data=ctx.getImageData(0,y,target.width,Math.min(stripe,target.height-y));
  darkenPixels(data.data);ctx.putImageData(data,0,y);
 }
 if(!images.length)return;
 // Restore original pixels in known embedded images (including rotated PDF
 // image quads). Use a same-size copy through a clip, never a resampled crop.
 ctx.save();ctx.beginPath();
 let found=false;
 for(const item of images){
  if(!Array.isArray(item))continue;
  if(item.length===4&&item.every(Number.isFinite)){
   const [x,y,w,h]=item,l=Math.max(0,Math.floor(x)),t=Math.max(0,Math.floor(y)),r=Math.min(target.width,Math.ceil(x+w)),b=Math.min(target.height,Math.ceil(y+h));
   if(r>l&&b>t){ctx.rect(l,t,r-l,b-t);found=true;}
  }else if(item.length===8&&item.every(Number.isFinite)){
   // Quad vertices are consistently ordered; nonzero unions avoid a hole when
   // adjacent or repeated images overlap. An outwards 1px stroke preserves AA.
   let p=[];for(let i=0;i<8;i+=2)p.push([item[i],item[i+1]]);
   const signed=p.reduce((sum,q,i)=>{const n=p[(i+1)%4];return sum+q[0]*n[1]-n[0]*q[1]},0);
   if(signed===0)continue;
   if(signed<0)p.reverse();
   const xs=p.map(q=>q[0]),ys=p.map(q=>q[1]);
   // Axis-aligned quads use an integer rect so the original edge is exact.
   if(p.every(q=>q[0]===Math.min(...xs)||q[0]===Math.max(...xs))&&p.every(q=>q[1]===Math.min(...ys)||q[1]===Math.max(...ys))){
    const l=Math.floor(Math.min(...xs)),t=Math.floor(Math.min(...ys)),r=Math.ceil(Math.max(...xs)),b=Math.ceil(Math.max(...ys));
    if(r>l&&b>t){ctx.rect(l,t,r-l,b-t);found=true;}
   }else{p.forEach((q,j)=>j?ctx.lineTo(...q):ctx.moveTo(...q));ctx.closePath();found=true;}
  }
 }
 if(found){ctx.clip();ctx.drawImage(source,0,0)}
 ctx.restore();
}
