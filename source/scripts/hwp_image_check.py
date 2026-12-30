"""HWP compression and image compatibility exercised through real file-picker UI."""
import hashlib,os,sys,time,threading
from pathlib import Path
from functools import partial
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from playwright.sync_api import sync_playwright
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
root=Path(os.environ.get('TEST_DIST',Path(__file__).resolve().parents[1]/'dist')).resolve();server=ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=str(root)));threading.Thread(target=server.serve_forever,daemon=True).start()
engine=os.environ.get('BROWSER_ENGINE','chromium');baseline=os.environ.get('EXPECT_OLD_FAILURE')=='1';directory=Path(sys.argv[1]).resolve()
with sync_playwright() as p:
 b=p.webkit.launch() if engine=='webkit' else p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH','/usr/bin/chromium'),args=['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader'])
 files=['mixed-small'] if baseline else ['mixed-small','default-raw','mismatch','mixed-large','unsupported-emf','unsupported-wmf','corrupt','expand-limit','later-emf']
 if os.environ.get('ONLY_FIXTURE'):files=[os.environ['ONLY_FIXTURE']]
 for name in files:
  f=directory/(name+'.hwp');h=hashlib.sha256(f.read_bytes()).hexdigest();t=b.new_page(viewport={'width':1024,'height':1366},has_touch=True,accept_downloads=True);ext=[];errors=[]
  t.on('request',lambda r:ext.append(r.url) if not r.url.startswith(('http://127.0.0.1:','blob:','data:','about:')) else None);t.on('pageerror',lambda e:errors.append(str(e)));t.on('dialog',lambda d:d.accept())
  t.add_init_script("""window.hwpBlobs={active:new Map(),types:[]};const create=URL.createObjectURL,revoke=URL.revokeObjectURL;URL.createObjectURL=function(b){const u=create.call(URL,b);if(b instanceof Blob&&b.type.startsWith('image/')){hwpBlobs.active.set(u,b.type);hwpBlobs.types.push(b.type)}return u};URL.revokeObjectURL=function(u){hwpBlobs.active.delete(u);return revoke.call(URL,u)};""")
  t.goto(f'http://127.0.0.1:{server.server_port}');start=time.monotonic();t.set_input_files('#file',str(f));t.wait_for_function("document.getElementById('loading').hidden && !document.getElementById('welcomeOpen').disabled",timeout=120000);status=t.inner_text('#status');print(engine,name,f.stat().st_size,round(time.monotonic()-start,2),status,flush=True)
  if baseline: assert 'HWP image decode failed' in status,status
  elif name in ('unsupported-emf','unsupported-wmf','corrupt','expand-limit'):
   expect={'unsupported-emf':'EMF','unsupported-wmf':'WMF','corrupt':'압축 해제 실패','expand-limit':'압축 해제 안전 한도 초과'}[name]
   assert '열기 실패' in status and expect in status and '페이지 ' in status and '그림 ' in status,(name,status)
   assert t.locator('#welcome').is_visible() and t.locator('#documents').is_hidden() and t.evaluate('hwpBlobs.active.size')==0
  else:
   assert '열기 완료' in status,(name,status)
   assert int(t.locator('[data-page]').inner_text().rsplit('/',1)[1])>=2
   def chroma():return t.locator('.document-image').evaluate("c=>{let d=c.getContext('2d').getImageData(0,0,c.width,c.height).data,k=0;for(let i=0;i<d.length;i+=4)if(Math.max(d[i],d[i+1],d[i+2])-Math.min(d[i],d[i+1],d[i+2])>25)k++;return k}")
   assert chroma()>200,(name,'first-page color',chroma())
   t.locator('[data-command=next]').click()
   if name=='later-emf':
    t.wait_for_function("document.getElementById('status').textContent.includes('페이지 열기 실패')",timeout=90000);assert 'EMF' in t.inner_text('#status');assert '1 /' in t.locator('[data-page]').inner_text()
    t.click('#save');t.click('#docExport [data-prepare]');t.wait_for_function("document.querySelector('#docExport [role=status]').textContent.includes('저장 실패')",timeout=90000);assert 'EMF' in t.locator('#docExport [role=status]').inner_text();assert t.locator('#docExport [data-download]').is_hidden();t.click('#docExport form button')
   else:
    t.wait_for_function("document.querySelector('[data-page]').textContent.includes('2 /')",timeout=90000);assert chroma()>200,(name,'second-page color',chroma())
    got=set(t.evaluate('hwpBlobs.types'));expected={'mixed-small':{'image/png','image/gif','image/jpeg'},'default-raw':{'image/bmp','image/gif','image/jpeg'},'mismatch':{'image/png','image/gif','image/jpeg'},'mixed-large':{'image/png','image/bmp','image/jpeg'}}[name];assert expected<=got,(name,got,expected)
    t.locator('.doc-wheel svg[data-wheel] [data-action=exit]').click();t.wait_for_timeout(800);r=t.locator('.document-ink').bounding_box();x=r['x']+r['width']*.55;y=r['y']+min(130,r['height']*.35);t.mouse.move(x,y);t.mouse.down();t.mouse.move(x+35,y+40,steps=6);t.mouse.up();assert t.inner_text('#save').endswith('•')
   if os.environ.get('CHECK_EXPORT')=='1' and name=='mixed-large':
    import fitz,tempfile
    t.locator('.doc-wheel svg[data-wheel] [data-action=exit]').click();t.click('#save');t.click('#docExport [data-prepare]');t.wait_for_selector('#docExport [data-download]:visible',timeout=120000)
    with t.expect_download() as dl:t.click('#docExport [data-download]')
    with tempfile.TemporaryDirectory() as tmp:
     dest=Path(tmp)/'export.pdf';dl.value.save_as(dest);out=fitz.open(dest);assert len(out)==6 and all(pg.rect.width>10 and pg.rect.height>10 for pg in out);out.close()
    print('PASS',engine,'94MB mixed HWP all-page PDF export',flush=True)
   t.click('#cancelWorkspace');t.wait_for_function("document.getElementById('loading').hidden");assert t.locator('#welcome').is_visible() and t.evaluate('hwpBlobs.active.size')==0
  assert hashlib.sha256(f.read_bytes()).hexdigest()==h and not ext and not errors,(name,ext,errors);print('PASS',engine,name,flush=True);t.close()
 b.close();server.shutdown()
