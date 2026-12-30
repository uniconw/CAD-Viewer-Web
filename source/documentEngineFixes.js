// SheetJS CE 0.20.3 (Apache-2.0): keep CFB parser semantics but avoid boxed
// numeric buffers (large BIFF8 documents can exhaust V8's Array capacity).
// Exact pinned-source substitutions fail the build if dependency changes.
export function fixSheetCfb(source){
 const change=(a,b)=>{if(source.split(a).length!==2)throw Error('Verify pinned SheetJS CFB code: '+a.slice(0,55));source=source.replace(a,b)};
 change('var ___toBuffer = function(bufs/*:Array<Array<RawBytes> >*/)/*:RawBytes*/ { var x=[],w=10240; for(var i=0;i<bufs[0].length;++i) if(bufs[0][i]) for(var j=0,L=bufs[0][i].length;j<L;j+=w) x.push.apply(x, bufs[0][i].slice(j,j+w)); return x; };',
 'var ___toBuffer = function(bufs){var n=0,i=0,p=0;for(i=0;i<bufs[0].length;i++)if(bufs[0][i]){n+=bufs[0][i].length;if(n>128*1024*1024)throw new Error("CFB stream safety limit");}var x=new Uint8Array(n);for(i=0;i<bufs[0].length;i++)if(bufs[0][i]){x.set(bufs[0][i],p);p+=bufs[0][i].length;}return x;};');
 change('o.content = (sector_list[o.start].data.slice(0,o.size)/*:any*/);','var streamData=sector_list[o.start].data; o.content = (streamData.subarray?streamData.subarray(0,o.size):streamData.slice(0,o.size));');
 return source
}
export const documentEngineCompatibility={name:'document-cfb-memory',enforce:'pre',transform(source,id){if(id.endsWith('/xlsx/xlsx.mjs'))return {code:fixSheetCfb(source),map:null}}};
