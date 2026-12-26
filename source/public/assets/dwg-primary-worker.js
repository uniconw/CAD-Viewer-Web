// SPDX-License-Identifier: GPL-3.0-only
// Preserve the pinned, already validated LibreDWG parser byte-for-byte. The
// original module obtains its mode from self.location (the wrapper URL).
import './libredwg-parser-worker.js?v=0.3.10';
const originalHandler=self.onmessage;
const overlay=new URL(self.location.href).searchParams.get('xref')==='1';
self.onmessage=async event=>{
 const message=event.data;
 if(overlay||!message?.input?.blob)return originalHandler.call(self,event);
 // DWG input remains a File/Blob when crossing the main-thread boundary.
 // Materialize one ArrayBuffer inside the worker; its MEMFS write canOwn=true.
 // Overlay mode continues its existing 1 MiB streaming read path, unchanged.
 try{
  const input=await message.input.blob.arrayBuffer();
  if(input.byteLength!==message.input.byteLength)throw Error('Incomplete DWG read');
  return originalHandler.call(self,{data:{...message,input}});
 }catch(error){self.postMessage({id:message.id,success:false,error:error.message})}
};
