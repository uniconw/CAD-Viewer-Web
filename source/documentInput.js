// Local document opening budget. This does not change CAD or export limits.
export const MiB=1024*1024,documentLimit=100*MiB,largeDocument=24*MiB;
const ZIP_MAX_TOTAL=384*MiB,ZIP_MAX_ENTRY=96*MiB,ZIP_MAX_DIRECTORY=8*MiB,ZIP_MAX_ENTRIES=20000;
export const extension=file=>file.name.split('.').at(-1).toLowerCase();
export function assertDocumentSize(file){
 if(!file.size)throw Error('빈 문서는 열 수 없습니다.');
 if(file.size>documentLimit)throw Error('문서 열기 권장 한도 100MB를 초과했습니다. 필요한 부분을 분리해 주세요.');
}
// Read only the ZIP central directory before any eager OOXML decoder.
// This bounds declared expanded bytes, not the complete parser working set.
export async function inspectOfficeArchive(file){
 const n=Math.min(file.size,65557),tail=new Uint8Array(await file.slice(file.size-n).arrayBuffer()),v=new DataView(tail.buffer);
 let end=-1;for(let i=tail.length-22;i>=0;i--)if(v.getUint32(i,true)===0x06054b50&&i+22+v.getUint16(i+20,true)===tail.length){end=i;break;}
 if(end<0)throw Error('압축 문서 구조를 확인할 수 없습니다.');
 const entries=v.getUint16(end+10,true),size=v.getUint32(end+12,true),offset=v.getUint32(end+16,true);
 if(v.getUint16(end+4,true)||v.getUint16(end+6,true)||v.getUint16(end+8,true)!==entries||entries>ZIP_MAX_ENTRIES||entries===65535||size>ZIP_MAX_DIRECTORY||offset+size>file.size-n+end)throw Error('압축 문서의 구조가 너무 복잡하거나 지원되지 않습니다.');
 const dir=new DataView(await file.slice(offset,offset+size).arrayBuffer());let p=0,total=0;
 for(let i=0;i<entries;i++){
  if(p+46>dir.byteLength||dir.getUint32(p,true)!==0x02014b50)throw Error('압축 문서 목록이 손상되었습니다.');
  const flags=dir.getUint16(p+8,true),method=dir.getUint16(p+10,true),packed=dir.getUint32(p+20,true),unpacked=dir.getUint32(p+24,true),disk=dir.getUint16(p+34,true),local=dir.getUint32(p+42,true);
  if(flags&1||![0,8].includes(method)||disk||packed===0xffffffff||unpacked===0xffffffff||local>=offset||packed>file.size||unpacked>ZIP_MAX_ENTRY||(total+=unpacked)>ZIP_MAX_TOTAL)throw Error('압축 해제 용량 또는 구조 안전 한도를 초과했습니다. 문서를 분리해 주세요.');
  p+=46+dir.getUint16(p+28,true)+dir.getUint16(p+30,true)+dir.getUint16(p+32,true);
  if(p>dir.byteLength)throw Error('압축 문서 목록이 손상되었습니다.');
 }
 if(p!==dir.byteLength)throw Error('압축 문서 목록을 확인할 수 없습니다.');
 return {entries,total};
}
export async function inspectDocument(file){
 assertDocumentSize(file);
 const ext=extension(file);
 if(ext==='xlsx'||ext==='pptx')return inspectOfficeArchive(file);
}
// Large PDF input stays in the local File; the parser requests only ranges.
// No Blob URL, network data or full ArrayBuffer is sent from the main thread.
export function localPdfRange(pdfjs,file,initial,failed){
 let closed=false;
 class LocalPdfRange extends pdfjs.PDFDataRangeTransport {
  requestDataRange(begin,end){
   if(closed)return;
   if(!Number.isSafeInteger(begin)||!Number.isSafeInteger(end)||begin<0||end>file.size||begin>=end){failed(Error('PDF 읽기 범위 오류'));return;}
   file.slice(begin,end).arrayBuffer().then(bytes=>{
    if(closed)return;if(bytes.byteLength!==end-begin)throw Error('PDF 읽기 길이 오류');this.onDataRange(begin,new Uint8Array(bytes));
   }).catch(e=>{if(!closed)failed(e)});
  }
  abort(){closed=true}
 }
 return new LocalPdfRange(file.size,initial,true);
}
