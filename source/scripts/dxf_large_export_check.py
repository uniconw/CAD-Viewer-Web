"""Large-mode DXF export: same public DWG, with and without padded threshold.
The padding verifies code path only; real complexity is separately tested."""
from pathlib import Path
from tempfile import TemporaryDirectory
from threading import Thread
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import os,sys,hashlib
from collections import Counter
from playwright.sync_api import sync_playwright
from ui_helpers import toggle_markup
import ezdxf
from ezdxf.lldxf.tagwriter import TagCollector

root=Path(os.environ.get('CAD_DIST',str(Path(__file__).resolve().parents[1]/'dist')))
fixture=Path(sys.argv[1]).resolve()
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
server=ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=str(root)))
Thread(target=server.serve_forever,daemon=True).start()
with TemporaryDirectory() as td,sync_playwright() as p:
 tmp=Path(td);large=tmp/'threshold.dwg'
 with large.open('wb') as f:
  f.write(fixture.read_bytes());f.truncate(25*1024*1024)
 digest=hashlib.sha256(large.read_bytes()).hexdigest()
 b=p.chromium.launch(executable_path=os.environ['CHROMIUM_PATH'],args=['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader'])
 t=b.new_page(viewport={'width':1024,'height':768},has_touch=True,device_scale_factor=2,accept_downloads=True)
 t.set_default_timeout(180000)
 errors=[];t.on('pageerror',lambda e:errors.append(str(e)));t.on('dialog',lambda d:d.accept())
 def ready():
  t.wait_for_function("document.getElementById('loading').hidden && document.getElementById('status').textContent.includes('열기 완료')",timeout=180000)
 def open_file(path):
  t.goto(f'http://127.0.0.1:{server.server_port}');t.set_input_files('#file',str(path));ready()
 def save(path):
  t.locator('#save').click();assert t.locator('[data-export=dwg]').is_disabled()
  t.locator('[data-export=dxf]').click()
  t.wait_for_function("!document.querySelector('#downloadFile').hidden || document.querySelector('#saveInfo').textContent.includes('저장 실패')",timeout=180000)
  assert t.locator('#downloadFile').is_visible(),t.locator('#saveInfo').inner_text()
  with t.expect_download(timeout=300000) as out:t.locator('#downloadFile').click()
  out.value.save_as(path)
 def draw():
  toggle_markup(t);t.locator('[data-tool=pen]').evaluate('e=>e.click()')
  t.mouse.move(510,240);t.mouse.down();t.mouse.move(720,270,steps=4);t.mouse.up()
  assert '1개' in t.locator('#status').inner_text()
  t.wait_for_function("document.querySelector('#draftStatus').textContent.includes('임시저장 완료')")
 # Normal path: no markup, same public DWG. Preserve original export behavior.
 open_file(fixture);save(tmp/'normal.dxf')
 # Large path: actual user workflow with markup and restored undo/redo.
 open_file(large);draw();save(tmp/'large.dxf');ready()
 assert not t.locator('#undo').is_disabled()
 assert t.locator('#wheelMount svg[data-wheel]').get_attribute('data-markup')=='true'
 t.locator('#undo').click();assert '0개' in t.locator('#status').inner_text()
 t.locator('#redo').click();assert '1개' in t.locator('#status').inner_text()
 assert not errors,errors
 assert hashlib.sha256(large.read_bytes()).hexdigest()==digest
 b.close()
 a,c=[ezdxf.readfile(tmp/n) for n in ('normal.dxf','large.dxf')]
 for doc in (a,c):
  audit=doc.audit();assert not audit.errors and not audit.fixes,[e.message for e in audit.errors+audit.fixes][:5]
 # All supported original entities (including owned attributes) and block
 # content must be the same, aside from the one new markup polyline.
 def sig(space):
  return Counter((e.dxftype(),e.dxf.handle,hashlib.sha256(repr([(tag.code,tag.value) for tag in TagCollector.dxftags(e,dxfversion='AC1027')]).encode()).hexdigest())
                 for e in space if e.dxf.layer!='FIELD-MARKUP')
 assert sig(a.modelspace())==sig(c.modelspace())
 assert {x.name:sig(x) for x in a.blocks}=={x.name:sig(x) for x in c.blocks}
 assert len(c.modelspace().query('LWPOLYLINE[layer=="FIELD-MARKUP"]'))==1
 print('PASS normal/large DXF model & block parity, attributed INSERTs, clean independent audit, markup, resume, undo/redo',flush=True)
server.shutdown()
