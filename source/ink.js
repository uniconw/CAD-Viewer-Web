// Clip in drawing coordinates against the full sweep between two pen samples.
const mix=(a,b,t)=>({x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t,
 ...(a.w!=null?{w:a.w+(b.w-a.w)*t}:{})});
export function cut(path,a,b,r){
 const dx=b.x-a.x,dy=b.y-a.y,len=Math.hypot(dx,dy);
 const ux=len?dx/len:1,uy=len?dy/len:0;
 const local=p=>({x:(p.x-a.x)*ux+(p.y-a.y)*uy,y:(p.y-a.y)*ux-(p.x-a.x)*uy});
 const result=[];
 let run,changed=false;
 for(let i=1;i<path.length;i++){
  const p=path[i-1],q=path[i],s=local(p),e=local(q);
  const x=e.x-s.x,y=e.y-s.y,k=x*x+y*y;
  if(!k)continue;
  if(Math.min(s.x,e.x)>len+r||Math.max(s.x,e.x)<-r||
     Math.min(s.y,e.y)>r||Math.max(s.y,e.y)<-r){
   if(!run){run=[p];result.push(run);}
   run.push(q);continue;
  }
  const ts=[0,1];
  const split=t=>{if(t>0&&t<1)ts.push(t);};
  if(y){split((r-s.y)/y);split((-r-s.y)/y);}
  for(const c of [0,len]){
   const h=(c-s.x)*x-s.y*y,cross=(c-s.x)*y+s.y*x;
   const d=k*r*r-cross*cross;
   if(d>0){split((h-Math.sqrt(d))/k);split((h+Math.sqrt(d))/k);}
  }
  ts.sort((u,v)=>u-v);
  for(let j=1;j<ts.length;j++){
   const lo=ts[j-1],hi=ts[j],t=(lo+hi)/2;
   if(hi-lo<1e-10)continue;
   const u=s.x+x*t;
   if(Math.hypot(u-Math.max(0,Math.min(len,u)),s.y+y*t)<r){
    changed=true;run=null;
   }else{
    if(!run){run=[lo?mix(p,q,lo):p];result.push(run);}
    run.push(hi===1?q:mix(p,q,hi));
   }
  }
 }
 return changed?result:[path];
}
export function inside(p,polygon){
 let hit=false;
 for(let i=0,j=polygon.length-1;i<polygon.length;j=i++){
  const a=polygon[i],b=polygon[j];
  if((a.y>p.y)!==(b.y>p.y)&&p.x<(b.x-a.x)*(p.y-a.y)/(b.y-a.y)+a.x)hit=!hit;
 }
 return hit;
}

// Sample the midpoint quadratic once, keeping clipping, DXF and PDF aligned.
export function smooth(points){
 if(points.length<3)return points;
 const out=[points[0]];
 for(let i=1;i<points.length-1;i++){
  const a=out.at(-1),b=points[i],c=mix(b,points[i+1],.5);
  out.push(mix(mix(a,b,.5),mix(b,c,.5),.5),c);
 }
 out.push(points.at(-1));
 return out;
}
