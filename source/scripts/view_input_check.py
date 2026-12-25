"""Actual entry-point regression: native CAD selection vs touch navigation."""
import os,hashlib
from pathlib import Path
from tempfile import TemporaryDirectory
from threading import Thread
from functools import partial
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from playwright.sync_api import sync_playwright
from PIL import Image,ImageChops
from io import BytesIO
import ezdxf
with TemporaryDirectory() as tmp:
 f=Path(tmp)/'selection.dxf';d=ezdxf.new('R2013');m=d.modelspace();m.add_line((0,0),(100,100));m.add_line((100,0),(100,100));m.add_circle((35,35),20);d.saveas(f)
 original=hashlib.sha256(f.read_bytes()).hexdigest()
 srv=ThreadingHTTPServer(('127.0.0.1',0),partial(SimpleHTTPRequestHandler,directory=str(Path(__file__).resolve().parents[1]/'dist')));Thread(target=srv.serve_forever,daemon=True).start()
 with sync_playwright() as p:
  browser=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH','/tmp/chromium'),args=['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader'])
  page=browser.new_page(viewport={'width':1536,'height':1024},has_touch=True)
  errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
  page.goto(f'http://127.0.0.1:{srv.server_port}');page.wait_for_function("document.documentElement.classList.contains('startup-ready')")
  page.set_input_files('#file',str(f));page.wait_for_function("document.getElementById('loading').hidden",timeout=60000);page.wait_for_timeout(500);assert '열기 완료' in page.inner_text('#status')
  clear=page.locator('#cadClearSelection');assert clear.is_hidden()
  page.mouse.click(768,512);clear.wait_for(state='visible',timeout=5000)
  clear.click();assert clear.is_hidden()
  page.mouse.click(768,512);clear.wait_for(state='visible',timeout=5000)
  page.touchscreen.tap(768,512);page.wait_for_timeout(300);assert clear.is_hidden(),'touch tap must clear selection and not repick'
  page.touchscreen.tap(1206,350);page.wait_for_timeout(300);assert clear.is_hidden(),'touch tap on native entity must not select'
  before=Image.open(BytesIO(page.screenshot())).convert('RGB').crop((280,250,1350,900))
  cdp=page.context.new_cdp_session(page)
  cdp.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':800,'y':520}]})
  for i in range(1,11):cdp.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[{'x':800+10*i,'y':520+5*i}]})
  cdp.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]});page.wait_for_timeout(650)
  assert clear.is_hidden();after=Image.open(BytesIO(page.screenshot())).convert('RGB').crop((280,250,1350,900));assert ImageChops.difference(before,after).getbbox(),'touch pan must move actual drawing'
  assert page.locator('#save').inner_text()=='저장';assert hashlib.sha256(f.read_bytes()).hexdigest()==original;assert not errors,errors
  print('PASS: real mouse select, explicit clear, touch tap clears prior highlight, touch entity tap does not select, actual touch drag pans, no mark/source changes',flush=True)
  browser.close()
 srv.shutdown()
