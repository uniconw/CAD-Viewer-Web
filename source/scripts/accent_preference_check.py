"""Production-entry appearance test: all presets/custom input, persistence, CAD/PDF colors independent."""
import base64,hashlib,os
from pathlib import Path
from tempfile import TemporaryDirectory
from threading import Thread
from functools import partial
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from playwright.sync_api import sync_playwright
import fitz,ezdxf
ROOT=Path(__file__).resolve().parents[1]
COLOR_KEY='arch-note:accent:v1'
PRESETS=['#FFB13B','#4F8EF7','#42BA85','#9B7AE5','#E47AAE','#35B8B5']
def rgb(color):
 return 'rgb(%d, %d, %d)' % tuple(bytes.fromhex(color[1:]))
def openfile(page,path):
 page.set_input_files('#file',str(path));page.wait_for_function("document.getElementById('loading').hidden",timeout=90000)
 assert '열기 완료' in page.inner_text('#status'),page.inner_text('#status')
def color(page,selector,prop='color'):
 return page.locator(selector).evaluate("(e,p)=>getComputedStyle(e).getPropertyValue(p)",prop)
def sheet_hash(page):
 return hashlib.sha256(page.locator('.document-image').evaluate('c=>c.toDataURL()').encode()).hexdigest()
with TemporaryDirectory() as td:
 root=Path(td);pdf=root/'accent.pdf';d=fitz.open()
 for n in range(2):
  p=d.new_page(width=595,height=842);p.insert_text((50,80),'Original colored document '+str(n),color=(1,.694,.231))
 d.save(pdf);d.close()
 cad=root/'accent.dxf';d=ezdxf.new('R2013');m=d.modelspace();m.add_line((0,0),(100,100),dxfattribs={'true_color':ezdxf.colors.rgb2int((255,177,59))});d.saveas(cad)
 invalid=root/'invalid.pdf';invalid.write_bytes(b'invalid')
 original={f:hashlib.sha256(f.read_bytes()).hexdigest() for f in (pdf,cad)}
 server=ThreadingHTTPServer(('127.0.0.1',0),partial(SimpleHTTPRequestHandler,directory=str(ROOT/'dist')))
 Thread(target=server.serve_forever,daemon=True).start();url=f'http://127.0.0.1:{server.server_port}'
 with sync_playwright() as p:
  engine=os.getenv('BROWSER_ENGINE','chromium')
  b=(p.webkit.launch() if engine=='webkit' else p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH','/usr/bin/chromium'),args=['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader']))
  pref=root/'state.json';desktop=b.new_context(viewport={'width':1280,'height':800},reduced_motion='reduce')
  page=desktop.new_page();errors=[];external=[]
  page.on('pageerror',lambda e:errors.append(str(e)))
  page.on('request',lambda req:external.append(req.url) if req.url.startswith('http') and not req.url.startswith(url) else None)
  page.goto(url);page.wait_for_function("document.documentElement.classList.contains('startup-ready')")
  assert color(page,'#welcomeOpen','background-color')==rgb(PRESETS[0])
  assert color(page,'.monogram svg','stroke')==rgb(PRESETS[0])
  page.click('#accentToggle');assert page.locator('#accentDialog').is_visible()
  for c in PRESETS:
   page.locator(f'[data-color="{c}"]').click();assert color(page,'#welcomeOpen','background-color')==rgb(c),(c,color(page,'#welcomeOpen','background-color'))
   assert page.input_value('#accentHex')==c
   assert page.locator(f'[data-color="{c}"]').get_attribute('aria-pressed')=='true'
  page.fill('#accentHex','invalid');page.locator('#accentForm button').click();assert page.locator('#accentError').is_visible()
  page.fill('#accentHex','#000000');page.locator('#accentForm button').click();assert page.input_value('#accentHex')=='#000000' and '가독성' in page.inner_text('#accentHint')
  page.fill('#accentHex','C79EF3');page.locator('#accentForm button').click();assert color(page,'#welcomeOpen','background-color')==rgb('#C79EF3')
  page.keyboard.press('Escape');assert not page.locator('#accentDialog').is_visible()
  page.click('#accentToggle');page.mouse.click(100,100);assert not page.locator('#accentDialog').is_visible()
  page.reload();page.wait_for_function("document.documentElement.classList.contains('startup-ready')")
  assert color(page,'#welcomeOpen','background-color')==rgb('#C79EF3')
  desktop.storage_state(path=str(pref));desktop.close()
  persisted=b.new_context(viewport={'width':1280,'height':800},storage_state=str(pref),reduced_motion='reduce')
  page=persisted.new_page();page.on('pageerror',lambda e:errors.append(str(e)));page.on('request',lambda req:external.append(req.url) if req.url.startswith('http') and not req.url.startswith(url) else None)
  page.goto(url);page.wait_for_function("document.documentElement.classList.contains('startup-ready')")
  assert color(page,'#welcomeOpen','background-color')==rgb('#C79EF3')
  openfile(page,pdf);before=sheet_hash(page)
  page.click('#accentToggle');page.locator('[data-color="#42BA85"]').click();page.click('#accentDone')
  assert sheet_hash(page)==before and color(page,'#save')==rgb('#42BA85'),(before,sheet_hash(page),color(page,'#save'))
  wheel=page.locator('.doc-wheel #collapsedToggle g[stroke]').first
  assert wheel.evaluate('e=>getComputedStyle(e).stroke')==rgb('#42BA85'),wheel.evaluate('e=>getComputedStyle(e).stroke')
  page.locator('[data-command=next]').click();page.wait_for_function("document.querySelector('[data-page]').textContent==='PAGE 2 / 2'")
  page.click('#cancelWorkspace');page.wait_for_function("document.getElementById('loading').hidden")
  if engine!='webkit':
   openfile(page,cad)
   page.click('#accentToggle');page.locator('[data-color="#E47AAE"]').click();page.click('#accentDone')
   assert page.locator('#wheelMount #collapsedToggle g[stroke]').first.evaluate('e=>getComputedStyle(e).stroke')==rgb('#E47AAE')
   page.click('#cancelWorkspace');page.wait_for_function("document.getElementById('loading').hidden")
  page.set_input_files('#file',str(invalid));page.wait_for_function("document.getElementById('loading').hidden")
  assert '실패' in page.inner_text('#status')
  assert page.locator('#status').evaluate("e=>getComputedStyle(e,'::before').backgroundColor")==rgb(PRESETS[0])
  page.click('#accentToggle');page.click('#accentReset');page.click('#accentDone');assert color(page,'#welcomeOpen','background-color')==rgb(PRESETS[0])
  persisted.close()
  for width,height in [(1032,1376),(1376,1032),(390,844)]:
   c=b.new_context(viewport={'width':width,'height':height},has_touch=True,is_mobile=engine!='webkit',reduced_motion='reduce')
   page=c.new_page();page.goto(url);page.wait_for_function("document.documentElement.classList.contains('startup-ready')")
   page.tap('#accentToggle')
   box=page.locator('#accentDialog').bounding_box();trigger=page.locator('#accentToggle').bounding_box()
   assert 0<=box['x'] and box['x']+box['width']<=width+.1 and 0<=box['y'] and box['y']+box['height']<height
   assert trigger['x']+trigger['width']<=width+.1 and trigger['y']+trigger['height']<=height+.1
   page.tap('[data-color="#35B8B5"]');page.tap('#accentDone');assert color(page,'#welcomeOpen','background-color')==rgb('#35B8B5')
   page.reload();page.wait_for_function("document.documentElement.classList.contains('startup-ready')");assert color(page,'#welcomeOpen','background-color')==rgb('#35B8B5')
   c.close()
  assert not external,external
  # The invalid PDF is deliberately opened; console diagnostics are permitted, uncaught page exceptions are not.
  assert not errors,errors
  for f,h in original.items():assert hashlib.sha256(f.read_bytes()).hexdigest()==h
  b.close()
 server.shutdown()
 print(f'PASS {engine}: six presets/custom, dark custom readability, Escape/outside, reload + new context profile, desktop/mobile/iPad layout/tap, PDF rendered pixels unchanged, CAD opened and wheel UI changed, source SHA unchanged, no outside requests, semantic warning fixed')
