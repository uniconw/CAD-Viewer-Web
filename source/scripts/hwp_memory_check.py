"""Real UI HWP memory/page lifecycle regression; test only local public/synthetic files."""
import base64,hashlib,json,os,sys,time,threading
from pathlib import Path
from functools import partial
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from playwright.sync_api import sync_playwright
import psutil
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
root=Path(os.environ.get('TEST_DIST',Path(__file__).resolve().parents[1]/'dist')).resolve()
server=ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=str(root)));threading.Thread(target=server.serve_forever,daemon=True).start()
fixture=Path(sys.argv[1]).resolve();source=hashlib.sha256(fixture.read_bytes()).hexdigest();engine=os.environ.get('BROWSER_ENGINE','chromium')
peak=0;done=False;proc=psutil.Process()
def memory():
 global peak
 while not done:
  rss=0
  for ch in proc.children(recursive=True):
   try:
    if any(n in ch.name().lower() for n in ('chromium','chrome','webkit','minibrowser','wpe')):rss+=ch.memory_info().rss
   except (psutil.NoSuchProcess,psutil.AccessDenied):pass
  peak=max(peak,rss);time.sleep(.04)
threading.Thread(target=memory,daemon=True).start()
with sync_playwright() as p:
 b=p.webkit.launch() if engine=='webkit' else p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH','/usr/bin/chromium'),args=['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader'])
 t=b.new_page(viewport={'width':1024,'height':1366},device_scale_factor=2,has_touch=True)
 errors=[];external=[];t.on('pageerror',lambda e:errors.append(str(e)));t.on('request',lambda r:external.append(r.url) if not r.url.startswith(('http://127.0.0.1:','blob:','data:','about:')) else None);t.on('dialog',lambda d:d.accept())
 t.add_init_script("""window.hwpURLs={active:new Map(),peak:0,created:0};const make=URL.createObjectURL,revoke=URL.revokeObjectURL;URL.createObjectURL=function(b){let u=make.call(URL,b);if(b instanceof Blob&&/^images?\\//.test(b.type)){const m=window.hwpURLs;m.active.set(u,b.size);m.created++;m.peak=Math.max(m.peak,[...m.active.values()].reduce((a,b)=>a+b,0));}return u};URL.revokeObjectURL=function(u){window.hwpURLs.active.delete(u);return revoke.call(URL,u)};""")
 t.goto(f'http://127.0.0.1:{server.server_port}');start=time.monotonic();t.set_input_files('#file',str(fixture));t.wait_for_function("document.getElementById('loading').hidden && !document.getElementById('open').disabled",timeout=120000)
 status=t.inner_text('#status');assert '열기 완료' in status,status;elapsed=time.monotonic()-start
 count=int(t.locator('[data-page]').inner_text().rsplit('/',1)[1]);assert 2<=count<=30
 results=[]
 def snapshot():
  return t.evaluate("""async()=>{const c=document.querySelector('.document-image'),data=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let color=0;for(let i=0;i<data.length;i+=4){if(Math.max(data[i],data[i+1],data[i+2])-Math.min(data[i],data[i+1],data[i+2])>25)color++}const h=await crypto.subtle.digest('SHA-256',data);return {width:c.width,height:c.height,hash:Array.from(new Uint8Array(h),x=>x.toString(16).padStart(2,'0')).join(''),color,active:window.hwpURLs.active.size,dom:document.querySelectorAll('.hwp-staging [data-page-number]:not(.hwpjs-observer)').length}}""")
 for i in range(min(count,2) if os.environ.get('ONLY_PIXEL')=='1' else count):
  if i:t.locator('[data-command=next]').click();t.wait_for_function("(i)=>document.querySelector('[data-page]').textContent.includes(i+' /')",arg=i+1,timeout=90000)
  r=snapshot();results.append(r);print('PAGE',i+1,r,flush=True)
  if os.environ.get('PAGE_PNG_DIR') and i<2:
   pd=Path(os.environ['PAGE_PNG_DIR']);pd.mkdir(parents=True,exist_ok=True);(pd/f'page{i+1}.png').write_bytes(base64.b64decode(t.locator('.document-image').evaluate('c=>c.toDataURL().split(\',\')[1]')))
  if os.environ.get('EXPECT_LAZY')=='1':assert r['active']==0 and r['dom']==0,r
 if os.environ.get('ONLY_PIXEL')=='1':
  b.close();done=True;server.shutdown();sys.exit(0)
 # Return to first page to prove reconstruction, and exercise markup.
 for i in range(count-2,-1,-1):
  t.locator('[data-command=prev]').click();t.wait_for_function("(i)=>document.querySelector('[data-page]').textContent.includes(i+' /')",arg=i+1,timeout=90000)
 assert snapshot()['hash']==results[0]['hash']
 t.locator('.doc-wheel svg[data-wheel] [data-action=exit]').click();t.wait_for_timeout(800)
 r=t.locator('.document-ink').bounding_box();x=r['x']+r['width']*.55;y=r['y']+min(130,r['height']*.35);t.mouse.move(x,y);t.mouse.down();t.mouse.move(x+35,y+40,steps=6);t.mouse.up();assert t.inner_text('#save').endswith('•')
 t.click('#cancelWorkspace');t.wait_for_function("document.getElementById('loading').hidden");assert t.locator('#welcome').is_visible() and t.locator('#documents canvas').count()==0
 active=t.evaluate('window.hwpURLs.active.size');created=t.evaluate('window.hwpURLs.created');blobpeak=t.evaluate('window.hwpURLs.peak');assert not errors and not external,(errors,external);assert hashlib.sha256(fixture.read_bytes()).hexdigest()==source
 if os.environ.get('EXPECT_LAZY')=='1':assert active==0
 print('RESULT',json.dumps({'engine':engine,'bytes':fixture.stat().st_size,'open_seconds':round(elapsed,2),'pages':results,'image_urls_created':created,'image_urls_after_close':active,'peak_image_blob_bytes':blobpeak,'peak_browser_rss_mib':round(peak/2**20,1)}),flush=True)
 b.close()
done=True;server.shutdown()
