"""Safe R2000 native save via production UI, fail-closed worker and original reader re-open."""
from pathlib import Path
from tempfile import TemporaryDirectory
from threading import Thread
from functools import partial
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
import os,sys,hashlib
from playwright.sync_api import sync_playwright
from ui_helpers import toggle_markup
root=Path(__file__).resolve().parents[1]/'dist';fixture=Path(sys.argv[1]).resolve();modern=Path(sys.argv[2]).resolve()
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
server=ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=str(root)));Thread(target=server.serve_forever,daemon=True).start()
with TemporaryDirectory() as td,sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.environ['CHROMIUM_PATH'],args=['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader'])
 t=b.new_page(viewport={'width':1024,'height':768},has_touch=True,device_scale_factor=2,accept_downloads=True);t.set_default_timeout(180000)
 t.on('dialog',lambda d:d.accept());errors=[];t.on('pageerror',lambda e:errors.append(str(e)))
 def ready():t.wait_for_function("document.getElementById('loading').hidden && document.getElementById('status').textContent.includes('열기 완료')",timeout=180000)
 def open_file(path):t.goto(f'http://127.0.0.1:{server.server_port}');t.set_input_files('#file',str(path));ready()
 def draw():
  toggle_markup(t);t.locator('[data-tool=pen]').evaluate('e=>e.click()');t.mouse.move(510,240);t.mouse.down();t.mouse.move(720,270,steps=4);t.mouse.up();assert '1개' in t.locator('#status').inner_text();t.wait_for_function("document.querySelector('#draftStatus').textContent.includes('임시저장 완료')")
 def snapshot():
  return t.evaluate("""async()=>{const r=performance.getEntriesByType('resource').find(r=>r.name.includes('cad-simple-viewer-'));const d=(await import(r.name)).AcApDocManager.instance.curDocument.database,bt=d.tables.blockTable;return {model:[...bt.modelSpace.newIterator()].map(e=>[e.objectId,e.dxfTypeName]),blocks:[...bt.newIterator()].map(b=>[b.objectId,[...b.newIterator()].map(e=>[e.objectId,e.dxfTypeName])])}}""")
 h=hashlib.sha256(fixture.read_bytes()).hexdigest();open_file(fixture);original=snapshot();t.locator('#save').click();assert t.locator('[data-export=dwg]').is_disabled();t.locator('#exports button').last.click();draw();t.locator('#save').click();t.wait_for_function("!document.querySelector('[data-export=dwg]').disabled");t.locator('[data-export=dwg]').click();t.wait_for_function("!document.querySelector('#downloadFile').hidden || document.querySelector('#saveInfo').textContent.includes('저장 실패')",timeout=180000)
 assert t.locator('#downloadFile').is_visible(),t.locator('#saveInfo').inner_text()
 with t.expect_download(timeout=180000) as d:t.locator('#downloadFile').click()
 dest=Path(td)/'saved.dwg';d.value.save_as(dest);assert dest.read_bytes()[:6]==b'AC1015';ready();assert not t.locator('#undo').is_disabled();t.locator('#undo').click();assert '0개' in t.locator('#status').inner_text();t.locator('#redo').click();assert '1개' in t.locator('#status').inner_text()
 open_file(dest);out=snapshot();assert len(out['model'])==len(original['model'])+1 and out['model'][:len(original['model'])]==original['model'],(original['model'],out['model']);assert hashlib.sha256(fixture.read_bytes()).hexdigest()==h
 # Other versions are disabled even with markup. No file is created.
 open_file(modern);draw();t.locator('#save').click();assert t.locator('[data-export=dwg]').is_disabled();t.locator('#exports button').last.click();assert not errors,errors
 b.close();print('PASS verified native R2000 save, source hash and original reader parity, markup, restored undo/redo, unsupported DWG format blocked',flush=True)
server.shutdown()
