import os, math, hashlib
from pathlib import Path
from tempfile import TemporaryDirectory
from threading import Thread
from functools import partial
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from playwright.sync_api import sync_playwright
from PIL import Image
from io import BytesIO
import ezdxf,fitz
from ui_helpers import toggle_markup
tmp=TemporaryDirectory();root=Path(tmp.name)
fixture=root/'drawing.dxf'
d=ezdxf.new('R2013');m=d.modelspace();m.add_line((0,0),(100,100));m.add_line((100,0),(100,100));m.add_circle((35,35),20);d.saveas(fixture)
pdf=root/'doc.pdf';doc=fitz.open();page=doc.new_page(width=595,height=842);page.insert_text((72,72),'Arch Note original');doc.new_page().insert_text((72,72),'Second page');doc.save(pdf)
original=hashlib.sha256(fixture.read_bytes()).hexdigest()
server=ThreadingHTTPServer(('127.0.0.1',0),partial(SimpleHTTPRequestHandler,directory=str(Path(__file__).resolve().parents[1]/'dist')));Thread(target=server.serve_forever,daemon=True).start()
out=Path(os.environ.get('ARCH_TEST_ARTIFACTS',str(root)));out.mkdir(parents=True,exist_ok=True)
engine=os.environ.get('BROWSER_ENGINE','chromium')
with sync_playwright() as p:
 if engine=='webkit':
  b=p.webkit.launch(headless=True)
 else:
  b=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH','/tmp/chromium'),args=['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader'])
 t=b.new_page(viewport={'width':1536,'height':1024},has_touch=True,accept_downloads=True)
 errors=[];t.on('pageerror',lambda e:errors.append(str(e)));t.on('console',lambda e:print('console',e.text[:150],flush=True) if e.type=='error' else None)
 t.on('dialog',lambda d:d.accept('검토') if d.type=='prompt' else d.accept())
 t.goto(f'http://127.0.0.1:{server.server_port}')
 t.wait_for_function("document.documentElement.classList.contains('startup-ready')")
 t.wait_for_timeout(1000)
 assert t.locator('#startup').evaluate("e=>getComputedStyle(e).visibility")== 'hidden'
 # Verify sheet ratios and aligned margins at tablet, phone, and split-screen dimensions.
 for w,h in [(1536,1024),(2048,1420),(1024,1366),(390,820),(844,390)]:
  t.set_viewport_size({'width':w,'height':h});t.wait_for_timeout(180)
  rects=t.evaluate("""()=>[...document.querySelectorAll('.project-grid img')].map(e=>{const r=e.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height}})""");a,r,s=rects
  assert abs(a['x']-r['x'])<1.5 and abs(a['x']+a['w']-s['x']-s['w'])<1.5,rects
  assert abs(a['w']/a['h']-420/297)<.02 and abs(r['w']/r['h']-210/297)<.02 and abs(s['w']/s['h']-210/297)<.02,rects
  assert abs(s['x']-(r['x']+r['w'])-(r['y']-(a['y']+a['h'])))<1.2,rects
  assert t.evaluate("document.documentElement.scrollWidth<=innerWidth")
  t.screenshot(path=str(out/f'{engine}-welcome-{w}x{h}.png'))
 print(engine,'PASS: A3/A4 grid and responsive viewport',flush=True)
 t.set_viewport_size({'width':1536,'height':1024});t.wait_for_timeout(200)
 # Assert fully opaque loader conceals any underneath UI, irrespective of engine progress.
 t.evaluate("""()=>{const cover=document.createElement('div');cover.id='fakeParser';Object.assign(cover.style,{position:'absolute',inset:0,background:'#ff0000'});document.getElementById('cad').append(cover);document.getElementById('loading').hidden=false}""")
 assert t.locator('#loading').evaluate("e=>getComputedStyle(e).backgroundColor")=='rgb(24, 24, 24)'
 sc=Image.open(BytesIO(t.screenshot(path=str(out/f'{engine}-loading.png')))).convert('RGB');assert sc.getpixel((300,300))==(24,24,24),sc.getpixel((300,300))
 t.evaluate("document.getElementById('fakeParser').remove();document.getElementById('loading').hidden=true")
 print(engine,'PASS: opaque loading mask',flush=True)
 # File-open, 3A radial wheel, centered dimension, collapse with active palette,
 # document/CAD swap and original preservation.
 def open_file(f):
  t.set_input_files('#file',str(f));t.wait_for_function("document.getElementById('loading').hidden",timeout=60000);t.wait_for_timeout(500)
  result=t.inner_text('#status');assert '열기 완료' in result,result
 def mark():
  t.mouse.move(730,290);t.mouse.down();t.mouse.move(790,330,steps=8);t.mouse.up()
 open_file(fixture)
 assert not t.locator('#field').is_visible()
 assert t.locator('#wheelMount [data-action=exit]').is_visible()
 assert t.locator('#ink').evaluate("e=>getComputedStyle(e).pointerEvents")=='none'
 assert t.locator('#wheelMount svg').get_attribute('data-expanded')=='1.000'
 hub=t.locator('#wheelMount #hub').bounding_box();mount=t.locator('#wheelMount').bounding_box();assert abs((hub['x']-mount['x'])-(hub['y']-mount['y']))<5,(hub,mount)
 assert t.locator('#wheelMount [data-action=pen]').get_attribute('aria-disabled')=='true'
 assert t.locator('#cadHistory').is_visible() and t.locator('#undo').is_disabled() and t.locator('#redo').is_disabled()
 history=t.locator('#cadHistory').bounding_box();quick=t.locator('#wheelMount #quick').bounding_box();assert abs(history['y']-hub['y']-hub['height']-(quick['y']-history['y']-history['height']))<5,(hub,history,quick);assert abs(t.locator('#undo').bounding_box()['y']-t.locator('#redo').bounding_box()['y'])<.2 and t.locator('#undo').bounding_box()['x']<t.locator('#redo').bounding_box()['x']
 mark();assert t.locator('#save').inner_text()=='저장'
 t.screenshot(path=str(out/f'{engine}-collapsed.png'))
 toggle_markup(t)
 wheel=t.locator('#wheelMount svg[data-wheel]');assert wheel.locator('[data-slot]').count()==10
 assert wheel.locator('[data-action=exit]').get_attribute('aria-label')=='마크업 종료'
 mark();assert '1개' in t.inner_text('#status');assert t.locator('#undo').is_enabled();t.click('#undo');assert '0개' in t.inner_text('#status');t.click('#redo');assert '1개' in t.inner_text('#status');assert t.locator('#cadHistory').bounding_box()==history
 wheel.locator('#colorToggle').click();t.wait_for_timeout(850);assert wheel.locator('#palette').evaluate("e=>getComputedStyle(e).visibility")=='visible'
 t.screenshot(path=str(out/f'{engine}-palette.png'))
 # Resize while fan is open, then use the dedicated X.
 t.set_viewport_size({'width':1024,'height':1366});t.wait_for_timeout(250);toggle_markup(t)
 assert wheel.locator('#palette').evaluate("e=>getComputedStyle(e).visibility")=='hidden'
 assert t.locator('#save').inner_text().endswith('•')
 assert t.locator('#ink').evaluate("e=>getComputedStyle(e).pointerEvents")=='none'
 assert t.locator('#wheelMount [data-action=exit]').is_visible()
 assert t.locator('#wheelMount svg').get_attribute('data-expanded')=='1.000';assert t.locator('#undo').is_enabled();mark();assert '1개' in t.inner_text('#status')
 toggle_markup(t);t.screenshot(path=str(out/f'{engine}-wheel-portrait.png'))
 t.set_viewport_size({'width':1536,'height':1024});t.wait_for_timeout(250)
 mark();assert '2개' in t.inner_text('#status')
 toggle_markup(t);t.click('#save');t.locator('[data-export=dxf]').click()
 with t.expect_download() as dl:t.click('#downloadFile')
 dest=root/'saved.dxf';dl.value.save_as(dest);saved=ezdxf.readfile(dest);assert not saved.audit().errors;assert len(saved.modelspace().query('LWPOLYLINE[layer=="FIELD-MARKUP"]'))==2
 assert hashlib.sha256(fixture.read_bytes()).hexdigest()==original
 print(engine,'PASS: radial toggle, resize with color palette open, original preserved and DXF marks retained',flush=True)
 open_file(pdf);assert t.locator('#wheelMount').is_hidden();assert t.locator('#documents .doc-wheel [data-action=exit]').is_visible()
 assert t.locator('.doc-history').is_visible() and t.locator('#cadHistory').is_hidden()
 assert t.locator('.doc-wheel svg').get_attribute('data-expanded')=='1.000'
 assert t.locator('.doc-history [data-command=undo]').is_disabled()
 mark();assert t.locator('#save').inner_text()=='저장'
 toggle_markup(t);mark();assert '문서 마크업' in t.inner_text('#status')
 t.click('.doc-history [data-command=undo]');assert t.locator('.doc-history [data-command=redo]').is_enabled()
 t.click('.doc-history [data-command=redo]');assert t.locator('.doc-history [data-command=undo]').is_enabled()
 t.locator('#documents .doc-wheel #colorToggle').click();t.wait_for_timeout(750);toggle_markup(t)
 assert t.locator('#save').inner_text().endswith('•')
 t.click('#save');t.click('#docExport [data-prepare]');t.wait_for_selector('#docExport [data-download]:visible',timeout=60000)
 with t.expect_download() as d:t.click('#docExport [data-download]')
 dp=root/'out.pdf';d.value.save_as(dp);pd=fitz.open(dp);old=fitz.open(pdf)
 assert pd[0].get_text()==old[0].get_text() and pd[1].get_pixmap().samples==old[1].get_pixmap().samples
 assert pd[0].get_pixmap().samples!=old[0].get_pixmap().samples
 open_file(fixture);assert t.locator('#documents').is_hidden() and t.locator('#wheelMount [data-action=exit]').is_visible()
 assert not errors,errors
 print(engine,'PASS: PDF markup persistence and CAD/doc switching',flush=True)
 b.close()
server.shutdown()
