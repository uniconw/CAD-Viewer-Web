// Build a separate large-file worker from exactly the pinned, patched parser.
// The existing normal worker also supplies its immutable embedded WASM bytes;
// the large worker reads those bytes as data only (never evaluates script text).
import {createHash} from 'node:crypto';
export function makeLargeDwgWorker(source){
 const replace=(from,to)=>{if(source.split(from).length!==2)throw Error('Review large DWG worker: '+from.slice(0,80));source=source.replace(from,to)};
 const pattern=/data:application\/wasm;base64,([A-Za-z0-9+/=]+)/;
 const m=source.match(pattern);if(!m)throw Error('Embedded LibreDWG wasm not found');
 const sha=createHash('sha256').update(Buffer.from(m[1],'base64')).digest('hex');
 replace(m[0],'data:application/wasm;base64,');
 source=`import {encodeDwgChunk} from './dwgStreamCodec.js?v=1';
 import './pako.min.js?v=1.0.11';
 let archSession=null;
 async function archWasm(){
  let txt=await (await fetch(new URL('./libredwg-parser-worker.js?v=0.3.10',self.location.href))).text();
  const marker='data:application/wasm;base64,',start=txt.indexOf(marker)+marker.length,end=txt.indexOf('"',start);
  if(start<marker.length||end<=start)throw Error('LibreDWG wasm bytes unavailable');
  let raw=atob(txt.slice(start,end));txt=null;
  let bytes=new Uint8Array(raw.length);for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i);raw=null;
  const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),b=>b.toString(16).padStart(2,'0')).join('');
  if(hash!=='${sha}')throw Error('LibreDWG wasm integrity check failed');
  return bytes;
 }
 function archChunk(handle,entities){
  if(!entities.length)return;
  for(const e of entities){
   if(archSession.space&&(e.type==='VIEWPORT'))archSession.viewports.push(e.handle);
   if(e.type==='INSERT'&&e.ownerDictionaryHardId)archSession.owners.push([e.handle,e.ownerDictionaryHardId]);
   const collect=x=>{
    if(['TEXT','MTEXT','ATTRIB','ATTDEF','SHAPE','TOLERANCE','MULTILEADER','MLEADER'].includes(x.type)){
     const f={type:x.type,styleName:x.styleName,textStyleName:x.textStyleName,text:x.type==='MTEXT'||x.type==='TOLERANCE'?x.text:undefined,textContent:x.textContent};
     archSession.fonts.set(JSON.stringify(f),f);
    }
   };
   collect(e);if(e.type==='INSERT')for(const a of e.attribs||[])collect(a);
  }
  const original=encodeDwgChunk(entities),rawBytes=original.byteLength;
  let buffer=original,compressed=false;
  if(rawBytes>=16384){
   const packed=self.pako.deflateRaw(new Uint8Array(original),{level:1});
   if(packed.byteLength<rawBytes){buffer=packed.buffer.slice(packed.byteOffset,packed.byteOffset+packed.byteLength);compressed=true;}
  }
  archSession.count+=entities.length;archSession.rawBytes+=rawBytes;archSession.wireBytes+=buffer.byteLength;
  self.postMessage({id:archSession.id,archChunk:true,handle,count:entities.length,buffer,compressed,rawBytes},[buffer]);
 }
 `+source;
 replace('await nQ() : await nQ({','await nQ({wasmBinary:await archWasm()}) : await nQ({');
 replace('if(cadOverlayOnly && A.blob){','if(A.blob){');
 replace('const E = A.dwg_read_data(C, sQ.DWG);','const E = A.dwg_read_data(C, sQ.DWG); C=null;');
 replace('Q = E.data, w = Q.id, o = Q.input, i.label = 1;', 'Q = E.data, w = Q.id, o = Q.input, archSession={id:w,count:0,rawBytes:0,wireBytes:0,viewports:[],owners:[],fonts:new Map(),space:false}, i.label = 1;');
 replace('const y = this.convertBlockRecord(U, L);\n                Q.tables.BLOCK_RECORD.entries.push(y), !cadOverlayOnly && (DB(y.name) || QI(y.name)) && y.entities.forEach((H) => {\n                  Q.entities.push(H), H.type === "INSERT" && H.attribs.forEach((S) => {\n                    Q.entities.push(S);\n                  });\n                });',`const y=this.convertBlockRecord(U,L);
                Q.tables.BLOCK_RECORD.entries.push(y);`);
 replace('if(cadOverlayOnly && QI(w.name))return {...w,basePoint:L,layout:S,flags:k,entities:[]}; let t = this.convertEntities(E, w.handle);',`archSession.space=DB(w.name)||QI(w.name);
    let t = this.convertEntities(E,w.handle);`);
 replace('return {\n      ...w,\n      description: i,\n      pathName:',`if(Array.isArray(t)){
      const count=t.length;
      for(let offset=0;offset<count;offset+=500)archChunk(w.handle,t.slice(offset,offset+500));
      t={length:count};
    }
    return {
      ...w,
      archCount:t.length,
      description: i,
      pathName:`);
 replace('entities: t\n    };\n  }\n  convertEntities(A, E)', 'entities: []\n    };\n  }\n  convertEntities(A, E)');
 replace('const Q = this.libredwg, w = this.entityConverter, o = [];\n    let N = Q.get_first_owned_entity(A);\n    for (; N; ) {\n      const k = w.convert(N);\n      k && (k.ownerBlockRecordSoftId = E, o.push(k)), N = Q.get_next_owned_entity(A, N);\n    }\n    return o;',`const Q=this.libredwg,w=this.entityConverter,o=[];
    let count=0,N=Q.get_first_owned_entity(A);
    for(;N;){const k=w.convert(N);if(k){k.ownerBlockRecordSoftId=E;o.push(k);count++;if(o.length===500){archChunk(E,o);o.length=0;}}N=Q.get_next_owned_entity(A,N);}
    archChunk(E,o);return {length:count};`);
 replace('return (E = k == null ? void 0 : k.data) != null && E.length && (Q.thumbnailImage = k.data), Q;',`Q.archLarge=true;Q.archEntityCount=archSession.count;Q.archRawBytes=archSession.rawBytes;Q.archWireBytes=archSession.wireBytes;Q.archViewportHandles=archSession.viewports;Q.archOwners=archSession.owners;
    Q.archFontEntities=Array.from(archSession.fonts.values());
    return (E = k == null ? void 0 : k.data) != null && E.length && (Q.thumbnailImage = k.data), Q;`);
 // Keep viewport geometry, image definitions, dimensions and block metadata.
 // Only embedded block thumbnails (not drawing geometry) are unnecessary and
 // not used by this review UI. Preserve database geometry and user file bytes.
 replace('const s = cadOverlayOnly ? null : Q.dwg_entity_block_header_get_preview(A);','const s = null;');
 return source;
}
