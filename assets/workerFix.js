// SPDX-License-Identifier: GPL-3.0-only
// Applied to the distributed LibreDWG worker. Ship this transform alongside it.
export function fixDwgWorker(source) {
  // Overlay rendering consumes BLOCK_RECORD model geometry, never paper
  // layouts, thumbnails or the duplicate flat model-space entity list.
  const trim = (from,to)=>{
    if(source.split(from).length!==2)throw Error('Review DWG reference worker '+from);
    source=source.replace(from,to);
  };
  trim('const s = Q.dwg_entity_block_header_get_preview(A);',
    'const s = cadOverlayOnly ? null : Q.dwg_entity_block_header_get_preview(A);');
  trim('const k = w.dwg_bmp(A);','const k = cadOverlayOnly ? null : w.dwg_bmp(A);');
  trim('let t = this.convertEntities(E, w.handle);',
    'if(cadOverlayOnly && QI(w.name))return {...w,basePoint:L,layout:S,flags:k,entities:[]}; let t = this.convertEntities(E, w.handle);');
  trim('(DB(y.name) || QI(y.name)) && y.entities.forEach',
    '!cadOverlayOnly && (DB(y.name) || QI(y.name)) && y.entities.forEach');
  source='const cadOverlayOnly = new URL(self.location.href).searchParams.get("xref")==="1";\n'+source;
  const mount = `// Emscripten MEMFS normally copies all input bytes into a second file.
// Only override this read-only file's read operation, never the shared ops.
function mountReference(fs,path,blob){
 const reader=new FileReaderSync();
 const block=1024*1024;
 let start=-1,cache;
 fs.writeFile(path,new Uint8Array(0));
 const node=fs.lookupPath(path).node;
 node.usedBytes=blob.size;
 node.stream_ops={...node.stream_ops,read(stream,out,offset,length,position){
  let copied=0;
  while(copied<length&&position<blob.size){
   if(!cache||position<start||position>=start+cache.length){
    start=Math.floor(position/block)*block;
    const end=Math.min(blob.size,start+block);
    cache=new Uint8Array(reader.readAsArrayBuffer(blob.slice(start,end)));
    if(cache.length!==end-start)throw Error('Incomplete XREF file read');
   }
   const local=position-start,n=Math.min(length-copied,cache.length-local);
   out.set(cache.subarray(local,local+n),offset+copied);
   copied+=n;position+=n;
  }
  return copied;
 }};
}
`;
  source=mount+source;
  trim(`this.wasmInstance.FS.writeFile(
          Q,
          new Uint8Array(A)
        );`,`if(cadOverlayOnly && A.blob){
          mountReference(this.wasmInstance.FS,Q,A.blob);
        }else{
          this.wasmInstance.FS.writeFile(Q,new Uint8Array(A),{canOwn:true});
        }`);
  // LibreDWG exposes lineweight table indices, not DXF hundredths of a mm.
  const weights = '[0,5,9,13,15,18,20,25,30,35,40,50,53,60,70,80,90,100,106,120,140,158,200,211]';
  for(const variable of ['y','J']){
    const from='lineweight: '+variable+',';
    if(source.split(from).length!==2) throw new Error('Review DWG lineweight fields');
    source=source.replace(from,`lineweight: ${weights}[${variable}] ?? ({29:-1,30:-2,31:-3}[${variable}] ?? -3),`);
  }
  const original = 'w = Q.dwg_entity_mtext_get_style_name(A), o = Q.dwg_dynapi_entity_data(A, "arrowhead_type")';
  if (source.split(original).length !== 2) throw new Error('Review DWG worker leader fields');
  const replacement = `w = (() => {
      const ref = Q.dwg_dynapi_entity_data(A, "dimstyle");
      if (!ref || !Q.dwg_ref_get_absref(ref)) return "";
      try { return Q.dwg_ref_get_object_name(ref) || ""; }
      catch { return ""; }
    })(), o = Q.dwg_dynapi_entity_data(A, "arrowhead_on")`;
  // Relative handles contain an offset, not the actual layer table handle.
  const layer = 'this.layers.get(HA(Q.handleref.value))';
  if (source.split(layer).length !== 2) throw new Error('Review DWG layer reference');
  // Relative handle offsets can collide with an unrelated layer handle.
  const resolveLayer = `(() => {
      const name = Q.absolute_ref && this.layers.get(HA(Q.absolute_ref));
      if (name) return name;
      try {
        const resolved = this.libredwg.dwg_ref_get_object_name(Q);
        if (resolved) return resolved;
      } catch {}
      return this.layers.get(HA(Q.handleref.value));
    })()`;
  const block = 'flags: k,\n      description: i,';
  if (source.split(block).length !== 2) throw new Error('Review DWG xref fields');
  source = source.replace(block, `description: i,
      pathName: Q.dwg_dynapi_entity_data(A, "xref_pname") || "",
      flags: k | (Q.dwg_dynapi_entity_data(A, "blkisxref") ? 4 : 0) | (Q.dwg_dynapi_entity_data(A, "xrefoverlaid") ? 8 : 0),`);
  return '// Modified for CAD Viewer XREF path and flags. GPLv3.\n' + '// Modified 2026-12-20 for CAD Viewer 0.1.4. Read LEADER style, arrow flag and absolute layer handles. GPLv3.\n' +
    source.replace(original, replacement)
          .replace(layer, resolveLayer);
}
