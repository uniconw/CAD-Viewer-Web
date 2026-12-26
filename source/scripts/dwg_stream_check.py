"""Check worker wire fidelity and exact entity/metadata parity on public DWG fixtures."""
import os,sys
from pathlib import Path
from threading import Thread
from functools import partial
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]/'dist'
class Handler(SimpleHTTPRequestHandler):
 def do_GET(self):
  if self.path=='/probe.html':
   b=b'<input id="file" type="file">'
   self.send_response(200);self.send_header('Content-Type','text/html');self.send_header('Content-Length',str(len(b)));self.end_headers();self.wfile.write(b)
  else:super().do_GET()
 def log_message(self,*args):pass
server=ThreadingHTTPServer(('127.0.0.1',0),partial(Handler,directory=str(root)));Thread(target=server.serve_forever,daemon=True).start()
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH','/tmp/chromium'),args=['--no-sandbox','--disable-dev-shm-usage'])
 t=b.new_page()
 for name in sys.argv[1:]:
  t.goto(f'http://127.0.0.1:{server.server_port}/probe.html')
  t.set_input_files('#file',str(Path(name).resolve()))
  result=t.evaluate("""async()=>{
   const file=document.querySelector('#file').files[0],{decodeDwgChunk,encodeDwgChunk}=await import('/assets/dwgStreamCodec.js');await import('/assets/pako.min.js');
   const run=(url,input,chunked)=>new Promise((resolve,reject)=>{
    const w=new Worker(url,{type:'module'}),chunks=new Map();const timer=setTimeout(()=>{w.terminate();reject(Error('timeout'))},90000);
    w.onerror=e=>{clearTimeout(timer);w.terminate();reject(Error(e.message))};
    w.onmessage=e=>{const m=e.data;if(m.archChunk){const a=chunks.get(m.handle)||[];const bytes=m.compressed?window.pako.inflateRaw(new Uint8Array(m.buffer)):new Uint8Array(m.buffer);if(bytes.byteLength!==m.rawBytes)throw Error('wire byte mismatch');a.push(...decodeDwgChunk(bytes));chunks.set(m.handle,a);return}
      clearTimeout(timer);w.terminate();if(!m.success){reject(Error(m.error));return}
      if(chunked){for(const r of m.data.model.tables.BLOCK_RECORD.entries){r.entities=chunks.get(r.handle)||[];if(r.entities.length!==r.archCount)throw Error('count mismatch');delete r.archCount}}
      resolve(m.data);
    };w.postMessage({id:1,input})
   });
   const raw=await run('/assets/dwg-primary-worker.js?v=0.4.8',{blob:file,byteLength:file.size},false);
   const stream=await run('/assets/libredwg-parser-large-worker.js?v=0.4.9',{blob:file,byteLength:file.size},true);
   const a=raw.model,b=stream.model;
   const v=new Map(b.archViewportHandles.sort((x,y)=>parseInt(x,16)-parseInt(y,16)).map((h,i)=>[h,i+1]));
   let count=0;const norm=x=>new Uint8Array(encodeDwgChunk(x));
   const equal=(x,y)=>{const X=norm(x),Y=norm(y);return X.length===Y.length&&X.every((z,i)=>z===Y[i])};
   for(let i=0;i<a.tables.BLOCK_RECORD.entries.length;i++){
    const x=a.tables.BLOCK_RECORD.entries[i],y=b.tables.BLOCK_RECORD.entries[i];
    if(x.handle!==y.handle||x.entities.length!==y.entities.length)throw Error('block identity/count mismatch');
    for(let j=0;j<x.entities.length;j++){const e=y.entities[j];if(e.type==='VIEWPORT'&&v.has(e.handle))e.viewportId=v.get(e.handle);
     if(!equal(x.entities[j],e))throw Error('entity parity mismatch '+e.type+' '+e.handle);count++}
    const {entities:xe,bmpPreview:xp,...xm}=x,{entities:ye,bmpPreview:yp,...ym}=y;
    // The pre-existing parser may retain block thumbnail metadata; geometry,
    // flags, paths, origins and all other block fields must remain identical.
    if(!equal(xm,ym))throw Error('block metadata mismatch');
   }
   for(const k of Object.keys(a.tables))if(k!=='BLOCK_RECORD'&&!equal(a.tables[k],b.tables[k]))throw Error('table mismatch '+k);
   for(const k of Object.keys(a.objects))if(!equal(a.objects[k],b.objects[k]))throw Error('object table mismatch '+k);
   if(!equal(a.header,b.header)||!equal(a.classes,b.classes)||!equal(raw.data,stream.data))throw Error('drawing metadata mismatch');
   if(count!==b.archEntityCount)throw Error('total count mismatch');
   return {blocks:a.tables.BLOCK_RECORD.entries.length,count,rawBytes:b.archRawBytes,wireBytes:b.archWireBytes};
  }""")
  print('PASS worker parity',Path(name).name,result,flush=True)
 b.close()
server.shutdown()
