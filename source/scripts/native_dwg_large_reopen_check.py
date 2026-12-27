"""Independent existing Arch Note parser: re-open a large native DWG without
allocating or rendering the entire CAD display. Report block/entity counts."""
import os,sys
from pathlib import Path
from functools import partial
from threading import Thread
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]/'dist'
class Handler(SimpleHTTPRequestHandler):
 def do_GET(self):
  if self.path=='/probe.html':
   b=b'<input id="file" type="file">';self.send_response(200);self.send_header('Content-Type','text/html');self.send_header('Content-Length',str(len(b)));self.end_headers();self.wfile.write(b)
  else:super().do_GET()
 def log_message(self,*a):pass
server=ThreadingHTTPServer(('127.0.0.1',0),partial(Handler,directory=str(root)));Thread(target=server.serve_forever,daemon=True).start()
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.environ['CHROMIUM_PATH'],args=['--no-sandbox','--disable-dev-shm-usage'])
 t=b.new_page();results=[]
 for path in sys.argv[1:]:
  t.goto(f'http://127.0.0.1:{server.server_port}/probe.html');t.set_input_files('#file',str(Path(path).resolve()))
  result=t.evaluate("""async()=>{const file=document.querySelector('#file').files[0],{decodeDwgChunk}=await import('/assets/dwgStreamCodec.js');await import('/assets/pako.min.js');
   return new Promise((resolve,reject)=>{const w=new Worker('/assets/libredwg-parser-large-worker.js?v=0.4.9',{type:'module'}),counts=new Map();
   const done=(fn,v)=>{clearTimeout(timeout);w.terminate();fn(v);},timeout=setTimeout(()=>done(reject,Error('independent reader timeout')),240000);
   w.onerror=e=>done(reject,Error(e.message));w.onmessage=e=>{try{const m=e.data;if(m.archChunk){const bytes=m.compressed?window.pako.inflateRaw(new Uint8Array(m.buffer)):new Uint8Array(m.buffer);if(bytes.byteLength!==m.rawBytes)throw Error('wire byte count');const arr=decodeDwgChunk(bytes);counts.set(m.handle,(counts.get(m.handle)||0)+arr.length);return;}
   if(!m.success)throw Error(m.error);const records=m.data.model.tables.BLOCK_RECORD.entries,blocks={};let count=0,model;
   for(const r of records){const n=counts.get(r.handle)||0;if(n!==r.archCount)throw Error('record count mismatch');blocks[r.handle]=n;count+=n;if(String(r.name).toLowerCase()==='*model_space')model=r.handle;}
   if(count!==m.data.model.archEntityCount||!model)throw Error('entity count/model space mismatch');
   done(resolve,{blocks,count,model});}catch(e){done(reject,e);}};w.postMessage({id:1,input:{blob:file,byteLength:file.size}});});}""")
  print('independent decode',Path(path).stat().st_size,result['count'],len(result['blocks']),result['blocks'][result['model']],flush=True);results.append(result)
 a,c=results;added=int(os.environ.get('EXPECTED_MARKUP','2'));assert a['model']==c['model'] and a['blocks'].keys()==c['blocks'].keys()
 for k,n in a['blocks'].items():assert c['blocks'][k]==n+(added if k==a['model'] else 0),(k,n,c['blocks'][k])
 assert c['count']==a['count']+added
 print('PASS independent large DWG parser model/block count parity + '+str(added)+' markup entities',flush=True);b.close()
server.shutdown()
