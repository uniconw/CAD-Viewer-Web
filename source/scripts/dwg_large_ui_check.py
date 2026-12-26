"""Exercise the real 24MiB threshold with a padded public DWG (not a 24MiB complexity benchmark)."""
import os,sys,tempfile,hashlib
from pathlib import Path
from threading import Thread
from functools import partial
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]/'dist';f=Path(sys.argv[1]).resolve()
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
server=ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=str(root)));Thread(target=server.serve_forever,daemon=True).start()
with tempfile.TemporaryDirectory() as temp,sync_playwright() as p:
 large=Path(temp)/'threshold.dwg'
 with large.open('wb') as out:
  out.write(f.read_bytes());out.truncate(25*1024*1024)
 original=hashlib.sha256(large.read_bytes()).hexdigest()
 b=p.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH','/tmp/chromium'),args=['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader'])
 t=b.new_page(viewport={'width':1024,'height':1366},has_touch=True,device_scale_factor=2)
 errors=[];t.on('pageerror',lambda e:errors.append(str(e)));t.on('dialog',lambda d:d.accept())
 def openf(path):
  t.goto(f'http://127.0.0.1:{server.server_port}');t.set_input_files('#file',str(path))
  t.wait_for_function("document.getElementById('loading').hidden && document.getElementById('status').textContent.includes('열기 완료')",timeout=180000)
  return t.evaluate("""async()=>{const resource=performance.getEntriesByType('resource').find(r=>r.name.includes('cad-simple-viewer-'));const m=(await import(resource.name)).AcApDocManager.instance,d=m.curDocument.database,bt=d.tables.blockTable;
  return {model:[...bt.modelSpace.newIterator()].map(e=>[e.objectId,e.dxfTypeName]),blocks:[...bt.newIterator()].map(b=>[b.objectId,[...b.newIterator()].length]),report:d.archLargeRead??null,width:document.querySelector('#cad canvas').width}}""")
 small=openf(f);big=openf(large);assert small['model']==big['model'] and small['blocks']==big['blocks'],(len(small['model']),len(big['model']))
 assert big['report']['complete'] and big['report']['rawCount']>0 and big['width']<small['width'],(small['width'],big['width'],big['report'])
 assert hashlib.sha256(large.read_bytes()).hexdigest()==original and not errors,errors
 # Close and reopen a normal file, ensuring no large-mode state or reduced DPR remains.
 t.locator('#cancelWorkspace').click();t.wait_for_function("document.getElementById('welcome').style.display !== 'none'")
 t.set_input_files('#file',str(f));t.wait_for_function("document.getElementById('loading').hidden && document.getElementById('status').textContent.includes('열기 완료')",timeout=90000)
 assert t.evaluate("document.querySelector('#cad canvas').width")==small['width']
 print('PASS large threshold, exact database model/block parity, adaptive framebuffer, close/reopen',big['report'],flush=True)
 b.close()
server.shutdown()
