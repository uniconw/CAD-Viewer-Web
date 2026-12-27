// Research-only OPFS staging. No source or snapshot is transmitted outside device.
// A fresh per-operation subdirectory prevents concurrent exports sharing data.
const CAP=2*1024*1024*1024;
export async function createSnapshotStore(fs){
 if(!navigator.storage?.getDirectory)throw Error('대용량 검증을 위한 기기 임시 저장소를 사용할 수 없습니다.');
 const root=await navigator.storage.getDirectory(),base=await root.getDirectoryHandle('arch-note-dwg-transient',{create:true});
 // The caller must hold the exclusive export lock before staging.
 for await(const [stale,entry] of base.entries()){if(entry.kind==='directory'&&/^export-[0-9a-f-]{36}$/.test(stale))await base.removeEntry(stale,{recursive:true});}
 const name='export-'+crypto.randomUUID(),dir=await base.getDirectoryHandle(name,{create:true});
 let active=null,handles=[];
 const staging=new Uint8Array(1024*1024);
 function flush(){if(!active?.pending)return;if(active.sink){active.sink.write(staging.subarray(0,active.pending));active.size+=active.pending;active.pending=0;return;}let sent=0;while(sent<active.pending){const n=active.handle.write(staging.subarray(sent,active.pending),{at:active.size+sent});if(n<=0||n>active.pending-sent)throw Error('DWG 검증 임시 저장소 기록 실패 (저장공간 및 할당량 확인)');sent+=n;}active.size+=sent;active.pending=0;}
 try {
  const device=fs.makedev(64,0);
  fs.registerDevice(device,{open(){},close(){},write(_stream,bytes,offset,length){
   if(!active||active.size+active.pending+length>CAP)throw Error('DWG 검증 임시 저장소 용량 초과');
   for(let i=0;i<length;){const n=Math.min(length-i,staging.length-active.pending);staging.set(bytes.subarray(offset+i,offset+i+n),active.pending);active.pending+=n;i+=n;if(active.pending===staging.length)flush();}return length;
  }});
  fs.mkdev('/dev/arch-snapshot',0o666,device);
  return {
   async snapshot(filename,callback){
    if(active)throw Error('DWG 스냅샷 동시 쓰기');
    const file=await dir.getFileHandle(filename,{create:true});if(!file.createSyncAccessHandle)throw Error('기기에서 대용량 임시 파일 쓰기를 지원하지 않습니다.');
    const handle=await file.createSyncAccessHandle();handles.push(handle);active={handle,size:0,pending:0};
    try{handle.truncate(0);callback();flush();handle.flush();const size=active.size;if(!size)throw Error('빈 DWG 검증 데이터');
     return {size,read(bytes,at,n){return handle.read(bytes.subarray(0,n),{at});}};
    }finally{active=null;}
   },
   verify(sink,callback){
    if(active)throw Error('DWG 스냅샷 동시 쓰기');active={sink,size:0,pending:0};
    try{callback();flush();if(!active.size)throw Error('빈 DWG 후보 검증 데이터');sink.finish();}finally{active=null;}
   },
   async close(){
    active=null;for(const handle of handles.splice(0)){try{handle.close();}catch{}}
    await base.removeEntry(name,{recursive:true});
   }
  };
 }catch(e){for(const h of handles)try{h.close();}catch{};await base.removeEntry(name,{recursive:true});throw e;}
}
