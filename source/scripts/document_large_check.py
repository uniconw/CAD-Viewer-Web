"""Near-100MiB valid document opening from production UI. Fixtures local only."""
import sys,os,hashlib,time
from pathlib import Path
from threading import Thread
from functools import partial
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from playwright.sync_api import sync_playwright
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
root=Path(__file__).resolve().parents[1]/'dist'
server=ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=str(root)));Thread(target=server.serve_forever,daemon=True).start()
with sync_playwright() as p:
 for arg in sys.argv[1:]:
  f=Path(arg).resolve();h=hashlib.sha256(f.read_bytes()).hexdigest();assert 90*1000*1000<=f.stat().st_size<=100*1024*1024
  b=p.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH','/tmp/chromium'),args=['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader'])
  t=b.new_page(viewport={'width':1024,'height':1366},device_scale_factor=2,has_touch=True)
  errors=[];foreign=[];t.on('pageerror',lambda e:errors.append(str(e)));t.on('request',lambda r:foreign.append(r.url) if not r.url.startswith(('http://127.0.0.1:','blob:','data:','about:')) else None);t.on('dialog',lambda d:d.accept())
  t.add_init_script("""window.fileReads=[];const seen=new WeakSet(),slice=Blob.prototype.slice,read=Blob.prototype.arrayBuffer;const input=x=>x instanceof File||seen.has(x);Blob.prototype.slice=function(...a){const out=slice.apply(this,a);if(input(this))seen.add(out);return out};Blob.prototype.arrayBuffer=function(...a){if(input(this))window.fileReads.push(this.size);return read.apply(this,a)}""")
  t.goto(f'http://127.0.0.1:{server.server_port}');start=time.monotonic()
  t.set_input_files('#file',str(f));t.wait_for_function("document.getElementById('loading').hidden && !document.getElementById('open').disabled",timeout=150000)
  status=t.inner_text('#status');print('OPEN',f.suffix,f.stat().st_size,round(time.monotonic()-start,2),status,flush=True);assert '열기 완료' in status
  assert int(t.locator('[data-page]').inner_text().rsplit('/',1)[1])>=2
  sizes=t.evaluate('window.fileReads');print('READS count/max',len(sizes),max(sizes,default=0),flush=True)
  if f.suffix=='.pdf':assert max(sizes)<f.stat().st_size/2, sizes
  for i in range(2,4):
   t.locator('[data-command=next]').click()
   t.wait_for_function("(i)=>document.querySelector('[data-page]').textContent.includes(i+' /')",arg=i,timeout=90000)
   assert t.locator('.document-image').evaluate("e=>e.width>0&&e.height>0&&e.width*e.height<=6010000")
  t.locator('.doc-wheel svg[data-wheel] [data-action=exit]').click();t.wait_for_timeout(800)
  r=t.locator('.document-ink').bounding_box();x=r['x']+r['width']*.55;y=r['y']+min(130,r['height']*.35)
  t.mouse.move(x,y);t.mouse.down();t.mouse.move(x+35,y+40,steps=6);t.mouse.up()
  assert t.inner_text('#save').endswith('•')
  t.click('#cancelWorkspace');t.wait_for_function("document.getElementById('loading').hidden")
  assert t.locator('#welcome').is_visible() and t.locator('#documents canvas').count()==0
  assert not errors and not foreign,(errors,foreign)
  assert hashlib.sha256(f.read_bytes()).hexdigest()==h
  print('PASS page navigation, markup, close, no external requests and original hash',f.suffix,flush=True)
  b.close()
server.shutdown()
