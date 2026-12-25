// Dimension text follows the line, upright in WCS, with the same normal
// offset regardless of drag direction. The alignment point is the text anchor.
export function dimensionLabel(a,b,size){
 let angle=Math.atan2(b.y-a.y,b.x-a.x);
 if(angle>Math.PI/2)angle-=Math.PI;
 if(angle<=-Math.PI/2)angle+=Math.PI;
 const gap=size*.42;
 return {x:(a.x+b.x)/2-Math.sin(angle)*gap,y:(a.y+b.y)/2+Math.cos(angle)*gap,
  height:size,angle,align:'center',text:String(+Math.hypot(b.x-a.x,b.y-a.y).toFixed(3))};
}
export function textBaseline(label,advance){
 const a=label.angle||0,offset=label.align==='center'?advance/2:0,dx=Math.cos(a),dy=Math.sin(a);
 return [{x:label.x-dx*offset,y:label.y-dy*offset},{x:label.x+dx*(advance-offset),y:label.y+dy*(advance-offset)}];
}
