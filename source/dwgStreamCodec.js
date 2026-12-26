// Lossless JSON wire representation for the plain LibreDWG model. Chunks are
// encoded and transferred (not cloned as a single huge object graph).
const TAG='__arch_note_wire_v1__';
const types={Uint8Array,Uint8ClampedArray,Int8Array,Uint16Array,Int16Array,Uint32Array,Int32Array,Float32Array,Float64Array,BigInt64Array,BigUint64Array};
export function encodeDwgChunk(values){
 return new TextEncoder().encode(JSON.stringify(values,function(key,v){
  if(v===undefined)return {[TAG]:'undefined'};
  if(typeof v==='number'&&(!Number.isFinite(v)||Object.is(v,-0)))return {[TAG]:'number',v:String(v===0?'-0':v)};
  if(typeof v==='bigint')return {[TAG]:'bigint',v:String(v)};
  if(v instanceof ArrayBuffer)return {[TAG]:'ArrayBuffer',v:Array.from(new Uint8Array(v))};
  if(ArrayBuffer.isView(v)){
   const k=v.constructor.name;if(!types[k]&&k!=='DataView')throw Error('Unsupported DWG binary type: '+k);
   return {[TAG]:k,v:Array.from(new Uint8Array(v.buffer,v.byteOffset,v.byteLength))};
  }
  if(v&&typeof v==='object'&&!Array.isArray(v)){
   if(Object.prototype.hasOwnProperty.call(v,TAG))throw Error('Unexpected DWG wire key');
   const p=Object.getPrototypeOf(v);
   if(p!==null&&p!==Object.prototype)throw Error('Unsupported DWG value: '+v.constructor?.name);
  }
  return v;
 })).buffer;
}
export function decodeDwgChunk(buffer){
 const restore=v=>{
  if(!v||typeof v!=='object')return v;
  if(Object.prototype.hasOwnProperty.call(v,TAG)){
   const k=v[TAG];if(k==='undefined')return undefined;if(k==='number')return Number(v.v);if(k==='bigint')return BigInt(v.v);
   const bytes=Uint8Array.from(v.v);if(k==='ArrayBuffer')return bytes.buffer;
   if(k==='DataView')return new DataView(bytes.buffer);
   if(!types[k])throw Error('Unknown DWG wire type');return new types[k](bytes.buffer);
  }
  for(const k of Object.keys(v)){const x=v[k];if(x&&typeof x==='object')v[k]=restore(x)}
  return v;
 };
 return restore(JSON.parse(new TextDecoder().decode(buffer)));
}
