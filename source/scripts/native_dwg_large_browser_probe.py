"""Research-only: large save worker, physical file > 5 MiB, no upload."""
import sys,os,hashlib,subprocess,time,json
from pathlib import Path
from tempfile import TemporaryDirectory
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
source=Path(sys.argv[1]).resolve();out=Path(sys.argv[2]).resolve()
digest=lambda f:hashlib.sha256(f.read_bytes()).hexdigest()
before=digest(source)
page=root/'large-probe.html'
if page.exists(): raise RuntimeError('temporary probe page exists')
items=[dict(kind='path',xy=[0,0,100,100,100,200],widths=[1,2,3],rgb=16711680)]
if os.environ.get('MULTI_MARKUP')=='1':
 for i in range(20):items.append(dict(kind='path',xy=[i,10,i+10,20,i+20,30],widths=[.5+i/10,1+i/10,.8+i/10],rgb=(i*123457)&0xffffff))
 items.append(dict(kind='text',text='현장 메모 확인' if os.environ.get('KOREAN_MARKUP')=='1' else 'FIELD NOTE',x=10,y=20,h=15,angle=0,center=False,ax=10,ay=20,rgb=0x3366ff))
if os.environ.get('INVALID_WIDTH')=='1':items[0]['widths']=[1,2]
page.write_text('''<input id="file" type="file"><button id="run">Run</button><pre id="status"></pre><a id="download" hidden>Download</a><script type="module">
document.querySelector('#run').onclick=()=>{
const w=new Worker(new URL('./nativeDwgLargeSaveWorker.js',import.meta.url),{type:'module'});
const log=(x)=>{document.querySelector('#status').textContent+=x+'\\n';console.log(x)};
w.onerror=e=>log('ERROR '+e.message);w.onmessage=({data})=>{if(data.phase)log(data.phase+' '+data.wasmMiB+'MiB');else if(data.error)log('ERROR '+data.error);else{const a=document.querySelector('#download');a.href=URL.createObjectURL(new Blob([data.bytes]));a.download='probe.dwg';a.hidden=false;log('PASS '+JSON.stringify(data.report));w.terminate();}};
w.postMessage({file:document.querySelector('#file').files[0],items:__ITEMS__});
};</script>'''.replace('__ITEMS__',json.dumps(items,ensure_ascii=False)))
try:
 # Build Vite worker assets through the app's normal bundler, separate output.
 # Vite dev worker dynamic module URL resolves from source, so use a minimal
 # independent bundle configuration and static copy the exact wasm engine.
 with TemporaryDirectory() as td:
  import shutil
  from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
  from functools import partial
  from threading import Thread
  # Vite worker build: use temporary HTML as explicit build entry.
  cfg=root/'vite.probe.config.mjs'
  if cfg.exists(): raise RuntimeError('temporary probe config exists')
  cfg.write_text("import {defineConfig} from 'vite';export default defineConfig({base:'./',worker:{format:'es'},build:{outDir:"+repr(td)+",emptyOutDir:true,rollupOptions:{input:'large-probe.html'}}});")
  try: subprocess.run(['node_modules/.bin/vite','build','--config',str(cfg)],cwd=root,check=True)
  finally: cfg.unlink(missing_ok=True)
  assets=Path(td)/'assets';assets.mkdir(exist_ok=True)
  for f in ['native-dwg-large-engine.mjs','native-dwg-large-engine.wasm.gz']:shutil.copy(root/'public/assets'/f,assets/f)
  server=ThreadingHTTPServer(('127.0.0.1',0),partial(SimpleHTTPRequestHandler,directory=td));Thread(target=server.serve_forever,daemon=True).start()
  try:
   with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.environ['CHROMIUM_PATH'],args=['--no-sandbox','--disable-dev-shm-usage']);t=browser.new_page(accept_downloads=True)
    t.on('console',lambda x:print(x.text,flush=True));t.on('pageerror',lambda e:print('PAGE ERROR',e,flush=True))
    t.goto(f'http://127.0.0.1:{server.server_port}/large-probe.html');t.set_input_files('#file',str(source));t.locator('#run').click()
    t.wait_for_function("!document.querySelector('#download').hidden||document.querySelector('#status').textContent.includes('ERROR')",timeout=600000)
    print(t.locator('#status').inner_text(),flush=True)
    if os.environ.get('EXPECT_REJECT')=='1':
     assert not t.locator('#download').is_visible() and 'ERROR' in t.locator('#status').inner_text() and digest(source)==before
     assert not out.exists();print('PASS fail-closed, no candidate, source digest unchanged',flush=True);browser.close();sys.exit(0)
    assert t.locator('#download').is_visible() and '"added":'+str(len(items)+1) in t.locator('#status').inner_text()
    with t.expect_download(timeout=180000) as d:t.locator('#download').click()
    d.value.save_as(out);assert out.read_bytes()[:6]==b'AC1015' and digest(source)==before
    print('PASS source digest and candidate header',source.stat().st_size,out.stat().st_size,flush=True);browser.close()
  finally:server.shutdown()
finally:page.unlink(missing_ok=True)
