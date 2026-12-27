"""Real UI test of diagnostic reason and unchanged DWG gate."""
from pathlib import Path
from threading import Thread
from functools import partial
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from playwright.sync_api import sync_playwright
from ui_helpers import toggle_markup
import os,sys
root=Path(__file__).resolve().parents[1]/'dist'
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
server=ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=str(root)))
Thread(target=server.serve_forever,daemon=True).start()
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.environ['CHROMIUM_PATH'],args=['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader'])
 t=b.new_page(viewport={'width':1024,'height':768},has_touch=True)
 t.set_default_timeout(120000)
 errors=[];t.on('pageerror',lambda e:errors.append(str(e)))
 def load(path):
  t.goto(f'http://127.0.0.1:{server.server_port}');t.set_input_files('#file',str(path));t.wait_for_function("document.getElementById('loading').hidden && document.getElementById('status').textContent.includes('열기 완료')")
 def check(text,disabled):
  t.locator('#save').click();t.wait_for_function("(text)=>document.querySelector('#dwgStatus').textContent.includes(text)",arg=text)
  assert t.locator('[data-export=dwg]').is_disabled()==disabled
  print(t.locator('#dwgStatus').inner_text(),flush=True)
  t.locator('#exports form button').click()
 load(Path(sys.argv[1]));check('마크업이 아직 없습니다',True)
 toggle_markup(t);t.locator('[data-tool=pen]').evaluate('e=>e.click()');t.mouse.move(510,240);t.mouse.down();t.mouse.move(720,270,steps=4);t.mouse.up();assert '1개' in t.locator('#status').inner_text()
 check('시험 저장 가능',False)
 load(Path(sys.argv[2]));check('AC1032',True)
 assert not errors,errors
 b.close()
server.shutdown()
print('PASS reason UI; pen enables R2000; modern source remains blocked')
