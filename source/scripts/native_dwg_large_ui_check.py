"""Large save UI/restore/cancel at 50 MiB file threshold using padded public
R2000 fixture. This is a workflow test, not a complexity or iPad memory test."""
import os,sys,tempfile,hashlib
from pathlib import Path
from threading import Thread
from functools import partial
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from playwright.sync_api import sync_playwright
from ui_helpers import toggle_markup
root=Path(__file__).resolve().parents[1]/'dist';f=Path(sys.argv[1]).resolve()
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
server=ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=str(root)));Thread(target=server.serve_forever,daemon=True).start()
with tempfile.TemporaryDirectory() as temp,sync_playwright() as p:
 source=Path(temp)/'threshold.dwg'
 with source.open('wb') as out:out.write(f.read_bytes());out.truncate(50*1024*1024)
 original=hashlib.sha256(source.read_bytes()).hexdigest()
 b=p.chromium.launch(executable_path=os.environ['CHROMIUM_PATH'],args=['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader'])
 t=b.new_page(viewport={'width':1024,'height':768},has_touch=True,device_scale_factor=2,accept_downloads=True)
 t.on('dialog',lambda d:d.accept('FIELD NOTE') if d.type=='prompt' else d.accept());errors=[];t.on('pageerror',lambda e:errors.append(str(e)))
 t.set_default_timeout(180000)
 def ready():t.wait_for_function("document.getElementById('loading').hidden && document.getElementById('status').textContent.includes('열기 완료')")
 def openf(path):
  t.goto(f'http://127.0.0.1:{server.server_port}');t.set_input_files('#file',str(path));ready()
 def records():return t.evaluate("""async()=>{const r=performance.getEntriesByType('resource').find(r=>r.name.includes('cad-simple-viewer-'));const d=(await import(r.name)).AcApDocManager.instance.curDocument.database;return [...d.tables.blockTable.modelSpace.newIterator()].map(e=>[e.objectId,e.dxfTypeName]);}""")
 def draw():
  toggle_markup(t)
  kinds=['pen','fountain','highlight','cloud','arrow','leader','dim'] if os.environ.get('ALL_MARKUP')=='1' else ['pen']
  for i,k in enumerate(kinds):
   t.locator('[data-tool='+k+']').evaluate('e=>e.click()');y=180+i*58;t.mouse.move(510,y);t.mouse.down();t.mouse.move(720,y+25,steps=5);t.mouse.up();t.wait_for_function("document.querySelector('#status').textContent.includes('마크업 '+arguments[0]+'개')".replace('arguments[0]',str(i+1)))
  t.wait_for_function("document.querySelector('#draftStatus').textContent.includes('임시저장 완료')")
  if len(kinds)>1:
   t.locator('#undo').click();t.wait_for_function("document.querySelector('#status').textContent.includes('마크업 6개')");t.locator('#redo').click();t.wait_for_function("document.querySelector('#status').textContent.includes('마크업 7개')");t.wait_for_function("document.querySelector('#draftStatus').textContent.includes('임시저장 완료')")
  return 14 if len(kinds)>1 else 1
 def export():
  t.locator('#save').click();t.wait_for_function("!document.querySelector('[data-export=dwg]').disabled");t.locator('[data-export=dwg]').click()
 openf(source);before=records();expected=draw();export();t.wait_for_function("!document.querySelector('#cancelNativeSave').hidden");t.locator('#cancelNativeSave').click()
 t.wait_for_function("document.querySelector('#saveInfo').textContent.includes('취소')");assert t.locator('#downloadFile').is_hidden()
 t.locator('#exports form button').click();ready();assert not t.locator('#undo').is_disabled()
 export();t.wait_for_function("!document.querySelector('#downloadFile').hidden || document.querySelector('#saveInfo').textContent.includes('저장 실패')",timeout=180000);assert t.locator('#downloadFile').is_visible(),t.locator('#saveInfo').inner_text()
 with t.expect_download(timeout=180000) as d:t.locator('#downloadFile').click()
 candidate=Path(temp)/'candidate.dwg';d.value.save_as(candidate);assert candidate.read_bytes()[:6]==b'AC1015';ready();assert not t.locator('#undo').is_disabled()
 openf(candidate);after=records();assert len(after)==len(before)+expected and after[:len(before)]==before,(len(before),len(after),expected)
 if expected>1:
  assert sorted(x[1] for x in after[len(before):])==sorted(['LWPOLYLINE']*12+['TEXT']*2),after[len(before):]
 assert hashlib.sha256(source.read_bytes()).hexdigest()==original and not errors,errors
 print('PASS 50 MiB padded threshold, '+str(expected)+' markup primitives, cancel/restore, original digest, independent viewer re-open',flush=True);b.close()
server.shutdown()
