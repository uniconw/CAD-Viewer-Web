import {Matrix4,Vector2,Vector3,Vector4} from 'three';

const handle=value=>String(value??'').trim().toUpperCase();

// SPATIAL_FILTER stores the boundary before the inverse original INSERT
// transform. The resulting local coordinates follow subsequent INSERT edits.
export function clipBoundary(filter){
 if(!filter?.clipBoundaryVisible)return null;
 const matrix=Array.from(filter.invertBlockMatrix??[]);
 if(matrix.length!==12||!matrix.every(Number.isFinite))return null;
 const points=filter.vertices.map(({x,y})=>new Vector3(
  matrix[0]*x+matrix[1]*y+matrix[3],
  matrix[4]*x+matrix[5]*y+matrix[7],
  matrix[8]*x+matrix[9]*y+matrix[11]
 ));
 if(points.length===2){
  const [a,b]=filter.vertices;
  return clipBoundary({...filter,vertices:[a,{x:b.x,y:a.y},b,{x:a.x,y:b.y}]});
 }
 return points.length>=3&&points.length<=256&&points.every(p=>p.toArray().every(Number.isFinite))?points:null;
}

export function collectClips(dictionaries,filters){
 const dict=new Map(dictionaries?.map(object=>[handle(object.handle),object.entries]));
 const shapes=new Map(filters?.map(shape=>[handle(shape.handle),clipBoundary(shape)]));
 const result=new Map();
 for(const [id,entries] of dict){
  const target=dict.get(handle(entries?.ACAD_FILTER))?.SPATIAL;
  if(target&&shapes.get(handle(target)))result.set(id,shapes.get(handle(target)));
 }
 return result;
}

export function readDxfClips(buffer){
 const text=new TextDecoder().decode(buffer);
 if(!text.includes('SPATIAL_FILTER'))return new Map();
 const dictionaries=[],filters=[],inserts=[];
 const line=/[^\r\n]*(?:\r\n|\n|\r|$)/g;
 const next=()=>line.exec(text)?.[0].trim();
 let type,record,key;
 const flush=()=>{
  if(type==='DICTIONARY'&&(record.entries.ACAD_FILTER||record.entries.SPATIAL))
   dictionaries.push(record);
  if(type==='SPATIAL_FILTER'){
   record.invertBlockMatrix=record.values.slice(-24,-12);
   filters.push(record);
  }
  if(type==='INSERT'&&record.dictionary)inserts.push(record);
 };
 while(line.lastIndex<text.length){
  const code=Number(next()),value=next();
  if(code===0){
   flush();type=value;key=null;
   record=type==='DICTIONARY'?{entries:{}}:type==='SPATIAL_FILTER'?{vertices:[],values:[]}:type==='INSERT'?{}:null;
  }
  if(!record)continue;
  if(code===5)record.handle=value;
  if(type==='DICTIONARY'){
   if(code===3)key=value;
   if(key&&(code===350||code===360)){record.entries[key]=value;key=null;}
  }else if(type==='INSERT'){
   if(code===102)record.inDictionary=value==='{ACAD_XDICTIONARY';
   if(code===360&&record.inDictionary)record.dictionary=value;
  }else{
   if(code===71)record.clipBoundaryVisible=value==='1';
   if(code===10)record.vertices.push({x:Number(value),y:NaN});
   if(code===20&&record.vertices.length)record.vertices.at(-1).y=Number(value);
   if(code===40)record.values.push(Number(value));
  }
 }
 flush();
 const clips=collectClips(dictionaries,filters);
 return new Map(inserts.filter(insert=>clips.has(handle(insert.dictionary)))
  .map(insert=>[handle(insert.handle),clips.get(handle(insert.dictionary))]));
}

// Screen-space parity clipping works with the viewer's packed lines,
// meshes and custom hatch shaders and does not duplicate geometry buffers.
export function applyReferenceClip(root,points){
 if(!points)return;
 const projected=points.map(()=>new Vector2());
 const materials=new Map();
 const viewport=new Vector4(),point=new Vector3(),viewProjection=new Matrix4();
 const projection=new Matrix4(),world=new Matrix4();
 const previousViewport=new Vector4();
 let initialized=false;
 function update(renderer,camera){
  renderer.getCurrentViewport(viewport);
  if(initialized&&viewProjection.equals(camera.projectionMatrix)&&
     world.equals(camera.matrixWorldInverse)&&previousViewport.equals(viewport))return;
  initialized=true;
  viewProjection.copy(camera.projectionMatrix);
  world.copy(camera.matrixWorldInverse);
  previousViewport.copy(viewport);
  projection.multiplyMatrices(viewProjection,world).multiply(root.matrixWorld);
  points.forEach((vertex,i)=>{
   point.copy(vertex).applyMatrix4(projection);
   projected[i].set(viewport.x+(point.x+1)*viewport.z/2,viewport.y+(point.y+1)*viewport.w/2);
  });
 }
 function material(source){
  if(materials.has(source))return materials.get(source);
  const clipped=source.clone();
  // The viewer updates shader uniforms (e.g. wide-line resolution) on the
  // original material. Share those values with the variant.
  if(source.uniforms)clipped.uniforms={...source.uniforms};
  clipped.onBeforeCompile=function(shader,renderer){
   source.onBeforeCompile.call(source,shader,renderer);
   shader.uniforms.cadClip={value:projected};
   const count=points.length;
   shader.fragmentShader=shader.fragmentShader.replace(/void\s+main\s*\(\s*(?:void)?\s*\)\s*\{/, `
uniform vec2 cadClip[${count}];
void main() {
 vec2 pixel = gl_FragCoord.xy;
 bool inside = false;
 for(int i=0;i<${count};i++){
   vec2 a=cadClip[i], b=cadClip[(i+${count}-1)%${count}];
   if((a.y>pixel.y)!=(b.y>pixel.y)){
     if(pixel.x<(b.x-a.x)*(pixel.y-a.y)/(b.y-a.y)+a.x)inside=!inside;
   }
 }
 if(!inside)discard;`);
  };
  clipped.customProgramCacheKey=()=>source.customProgramCacheKey()+'|cad-clip:'+points.length;
  materials.set(source,clipped);
  return clipped;
 }
 const originals=[];
 root.traverse(node=>{
  if(!node.geometry||!node.material)return;
  const previousMaterial=node.material, previousRender=node.onBeforeRender;
  node.material=Array.isArray(previousMaterial)?previousMaterial.map(material):material(previousMaterial);
  node.onBeforeRender=function(renderer,scene,camera,...args){
   previousRender.call(this,renderer,scene,camera,...args);
   update(renderer,camera);
  };
  originals.push({node,previousMaterial,previousRender});
 });
 return ()=>{
  for(const {node,previousMaterial,previousRender} of originals){
   node.material=previousMaterial;node.onBeforeRender=previousRender;
  }
  for(const clipped of materials.values())clipped.dispose();
 };
}
