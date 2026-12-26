"""Real DWG file input: ensure the main thread never reads an entire large Blob."""
import os,sys,hashlib
from pathlib import Path
from threading import Thread
from functools import partial
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from playwright.sync_api import sync_playwright
f=Path(sys.argv[1]).resolve();assert f.stat().st_size>1024*1024
original=hashlib.sha256(f.read_bytes()).hexdigest()
server=ThreadingHTTPServer(('127.0.0.1',0),partial(SimpleHTTPRequestHandler,directory=str(Path(__file__).resolve().parents[1]/'dist')));Thread(target=server.serve_forever,daemon=True).start()
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH','/tmp/chromium'),args=['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader'])
 t=b.new_page(viewport={'width':1024,'height':1366},has_touch=True)
 t.add_init_script("""(()=>{const observed=new WeakSet(),slice=Blob.prototype.slice,read=Blob.prototype.arrayBuffer;window.dwgReads=[];const isSource=x=>x instanceof File&&x.name.toLowerCase().endsWith('.dwg')||observed.has(x);Blob.prototype.slice=function(...args){const result=slice.apply(this,args);if(isSource(this))observed.add(result);return result};Blob.prototype.arrayBuffer=function(...args){if(isSource(this))window.dwgReads.push(this.size);return read.apply(this,args)}})()""")
 errors=[];t.on('pageerror',lambda e:errors.append(str(e)));t.on('dialog',lambda d:d.accept())
 t.goto(f'http://127.0.0.1:{server.server_port}')
 t.set_input_files('#file',str(f));t.wait_for_function("document.getElementById('loading').hidden && document.getElementById('status').textContent.includes('열기 완료')",timeout=120000)
 sizes=t.evaluate('window.dwgReads');assert len(sizes)>=2 and max(sizes)<=1024*1024,(f.stat().st_size,sizes)
 # Actual parsed geometry must exist, not just an empty viewer.
 count=t.evaluate("""async()=>{const resource=performance.getEntriesByType('resource').find(r=>r.name.includes('cad-simple-viewer-'));const m=(await import(resource.name)).AcApDocManager.instance;return Array.from(m.curDocument.database.tables.blockTable.modelSpace.newIterator()).length}""")
 assert count>0 and not errors,(count,errors)
 assert hashlib.sha256(f.read_bytes()).hexdigest()==original
 print('PASS actual DWG',f.stat().st_size,'bytes,',count,'model entities; main-thread source read chunks',sizes,'(no full-buffer read)',flush=True)
 b.close()
server.shutdown()
