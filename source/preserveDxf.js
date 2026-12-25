import {textBaseline} from './dimensionLayout.js';
import {checkDxf} from './dxfCheck.js';

// For UTF-8 text DXF, never reserialize existing blocks, attributes, model
// entities or extension dictionaries. Splice only at checked record boundaries.
export function appendMarkup(buffer,marks,geometry){
 const prefix=new TextDecoder().decode(buffer.slice(0,4096));
 if(!/\$ACADVER\r?\n\s*1\r?\nAC10(21|24|27|32)\b/.test(prefix))return null;
 const body=new TextDecoder('utf-8',{fatal:true}).decode(buffer);
 const meta=checkDxf(body);
 if(!marks.length)return new Blob([buffer],{type:'application/dxf'});
 const {model,layerTable,layerEnd,entitiesEnd,seed,layerCount,layers}=meta;
 if(!model||!layerTable||!layerEnd||!entitiesEnd||!seed||!layerCount||
    !layers.get('0')?.plot||!meta.styles.has('STANDARD'))throw Error('DXF 기본 테이블 누락');
 let next=meta.max>=meta.next?meta.max+1n:meta.next;
 const handle=()=> (next++).toString(16).toUpperCase();
 const newline=body.includes('\r\n')?'\r\n':'\n';
 const edits=[],tags=[];
 let name='FIELD-MARKUP';
 for(let i=2;layers.has(name)&&!layers.get(name).visible;i++)name='FIELD-MARKUP-'+i;
 if(!layers.has(name)){
  const layer=[0,'LAYER',5,handle(),330,layerTable,100,'AcDbSymbolTableRecord',
   100,'AcDbLayerTableRecord',2,name,70,0,62,1,6,'Continuous',290,1,370,-3,390,layers.get('0').plot];
  edits.push([...layerCount,String(layers.size+1)],[layerEnd,layerEnd,layer.join(newline)+newline]);
 }else name=layers.get(name).name;
 function begin(kind,subclass,mark){
  tags.push(0,kind,5,handle(),330,model,100,'AcDbEntity',8,name,62,1);
  if(mark.color)tags.push(420,parseInt(mark.color.slice(1),16));
  tags.push(100,subclass);
 }
 for(const mark of marks){
  const {paths,label}=geometry(mark);
  for(const path of paths){
   begin('LWPOLYLINE','AcDbPolyline',mark);
   tags.push(90,path.length,70,0);
   for(const p of path)tags.push(10,p.x,20,p.y);
  }
  if(label){
   begin('TEXT','AcDbText',mark);
   const height=label.height||mark.size,base=label.align==='center'?textBaseline(label,height*label.text.length*.63)[0]:label;
   tags.push(10,base.x,20,base.y,30,0,40,height,1,label.text.replace(/[\r\n\0]/g,' '),7,'Standard');
   if(label.angle)tags.push(50,label.angle*180/Math.PI);
   if(label.align==='center')tags.push(72,1,11,label.x,21,label.y,31,0);
   tags.push(100,'AcDbText',73,0);
  }
 }
 edits.push([...seed,handle()],[entitiesEnd,entitiesEnd,tags.join(newline)+newline]);
 const parts=[];
 let from=0;
 for(const [a,b,content] of edits.sort((u,v)=>u[0]-v[0])){
  parts.push(body.slice(from,a),content);from=b;
 }
 const output=parts.join('')+body.slice(from);
 checkDxf(output);
 return new Blob([output],{type:'application/dxf'});
}
