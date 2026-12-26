"""Actual production entry animation lifecycle, timings, accessibility and input."""
import os,hashlib
from pathlib import Path
from tempfile import TemporaryDirectory
from threading import Thread
from functools import partial
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from playwright.sync_api import sync_playwright
import fitz,ezdxf
with TemporaryDirectory() as td:
 root=Path(td);pdf=root/'motion.pdf';d=fitz.open()
 for i in range(3):d.new_page(width=595,height=842).insert_text((72,72),f'Original page {i+1}')
 d.save(pdf);dxf=root/'motion.dxf';a=ezdxf.new('R2013');a.modelspace().add_line((0,0),(100,100));a.saveas(dxf);bad=root/'invalid.pdf';bad.write_bytes(b'invalid')
 attrs={f:hashlib.sha256(f.read_bytes()).hexdigest() for f in [pdf,dxf]}
 server=ThreadingHTTPServer(('127.0.0.1',0),partial(SimpleHTTPRequestHandler,directory=str(Path(__file__).resolve().parents[1]/'dist')));Thread(target=server.serve_forever,daemon=True).start()
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH','/tmp/chromium'),args=['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader'])
  page=b.new_page(viewport={'width':1536,'height':1024},has_touch=True);errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
  page.add_init_script("""window.motionEvents=[];const record=n=>{if(n.nodeType!==1||!n.matches('.workspace-veil,.page-veil'))return;let a=n.getAnimations()[0];if(!a||n.dataset.motionRecorded)return;n.dataset.motionRecorded='1';window.motionEvents.push({type:n.className,duration:a.effect.getTiming().duration,interactive:getComputedStyle(n).pointerEvents,loading:document.getElementById('loading').hidden,page:document.querySelector('[data-page]')?.textContent,aria:n.getAttribute('aria-hidden')})};new MutationObserver(ms=>{for(const m of ms){if(m.type==='attributes')record(m.target);else for(const n of m.addedNodes)record(n)}}).observe(document,{childList:true,subtree:true,attributes:true,attributeFilter:['data-opening-phase']})""")

  page.goto(f'http://127.0.0.1:{server.server_port}');page.wait_for_function("document.documentElement.classList.contains('startup-ready')")
  def open_file(f):
   page.set_input_files('#file',str(f));page.wait_for_function("document.getElementById('loading').hidden",timeout=90000);assert '열기 완료' in page.inner_text('#status'),page.inner_text('#status')
  def events():return page.evaluate('window.motionEvents')
  def last(type,duration):
   page.wait_for_function(f"window.motionEvents.some(e=>e.type.includes('{type}')&&e.duration==={duration})")
   n=[e for e in events() if type in e['type']][-1]
   assert n['duration']==duration and n['interactive']=='none' and n['aria']=='true',n
   return n
  open_file(pdf);assert last('workspace-veil',700)['loading'];assert page.locator('#documents').is_visible()
  # Actual page transition starts only with the new page fully committed. Rapid
  # repeat clicks during pending renderer are ignored safely, not queued.
  page.evaluate("()=>{const n=document.querySelector('[data-command=next]');n.click();n.click();n.click()}")
  page.wait_for_function("document.querySelector('[data-page]').textContent==='PAGE 2 / 3'");assert 'PAGE 2 / 3'==last('page-veil',370)['page']
  page.locator('[data-command=plus]').click();assert page.locator('.page-veil').count()==0
  page.locator('[data-command=next]').click();page.wait_for_function("document.querySelector('[data-page]').textContent==='PAGE 3 / 3'")
  # Cancel while a page veil is active. Both resources and veils must disappear.
  page.click('#cancelWorkspace');page.wait_for_function("document.getElementById('loading').hidden");assert last('workspace-veil',370)['loading'];assert page.locator('#welcome').is_visible();assert page.locator('.page-veil').count()==0;assert page.locator('#welcome .intro').evaluate("e=>getComputedStyle(e).animationName")=='none'
  open_file(dxf);assert last('workspace-veil',700)['loading'];page.mouse.click(750,350);assert page.locator('.workspace-veil').count()==0
  page.click('#cancelWorkspace');page.wait_for_function("document.getElementById('loading').hidden");assert page.locator('#welcome').is_visible()
  # Invalid input should return to the prior view without pretending readiness.
  before=len(events());page.set_input_files('#file',str(bad));page.wait_for_function("document.getElementById('loading').hidden");assert '열기 실패' in page.inner_text('#status');assert len(events())==before and page.locator('#welcome').is_visible()
  page.emulate_media(reduced_motion='reduce');before=len(events());open_file(pdf);page.locator('[data-command=next]').click();page.wait_for_function("document.querySelector('[data-page]').textContent==='PAGE 2 / 3'");page.click('#cancelWorkspace');page.wait_for_function("document.getElementById('loading').hidden")
  assert len(events())==before and page.locator('.workspace-veil,.page-veil').count()==0 and page.locator('#welcome').is_visible()
  assert not errors,errors
  for f,h in attrs.items():assert hashlib.sha256(f.read_bytes()).hexdigest()==h
  print('PASS: ready-only 700ms open, 370ms page crossing/close; rapid clicks, pointer cancellation, invalid file, reduced motion, CAD/PDF and original SHA',flush=True)
  b.close()
 server.shutdown()
