"""Real built entry: selection, visual-only panel/list reveals, copy readiness
and errors, page targeting, immediate markup/scroll, reduced motion. No
private inputs and no mock success: real PDF/DXF copy bytes are inspected."""
import os, hashlib, tempfile
from pathlib import Path
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from threading import Thread
from playwright.sync_api import sync_playwright
import fitz, ezdxf
from ui_helpers import toggle_markup

ROOT=Path(__file__).resolve().parents[1]
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*args):pass

with tempfile.TemporaryDirectory() as td,sync_playwright() as p:
 root=Path(td);pdf=root/'motion.pdf'
 d=fitz.open()
 for i in range(3):d.new_page(width=595,height=842).insert_text((72,72),f'Page {i+1} retained vector')
 d.save(pdf);d.close()
 cad=root/'motion.dxf';cad2=root/'reference.dxf'
 for path in [cad,cad2]:
  d=ezdxf.new('R2013');d.modelspace().add_line((0,0),(100,100));d.saveas(path)
 SHA={f:hashlib.sha256(f.read_bytes()).hexdigest() for f in [pdf,cad,cad2]}
 server=ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=str(ROOT/'dist')))
 Thread(target=server.serve_forever,daemon=True).start()
 b=p.chromium.launch(executable_path=os.environ['CHROMIUM_PATH'],args=['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader'])
 t=b.new_page(viewport={'width':1366,'height':1032},device_scale_factor=2,has_touch=True,accept_downloads=True)
 t.set_default_timeout(90000);errors=[];t.on('pageerror',lambda e:errors.append(str(e)))
 t.on('dialog',lambda d:d.accept('Field note') if d.type=='prompt' else d.accept())
 t.add_init_script("""window.events=[];new MutationObserver(ms=>{for(const m of ms){
  if(m.type==='attributes'){
   if(m.target.hasAttribute('data-save-feedback'))window.events.push(['save',m.target.dataset.saveFeedback,m.target.closest('dialog')?.innerText]);
   continue
  }
  for(const n of m.addedNodes){if(n.nodeType!==1)continue;
   if(n.matches('.panel-motion-surface,.panel-motion-copy,.page-target-highlight'))
    window.events.push([n.className,n.getAttribute('aria-hidden'),getComputedStyle(n).pointerEvents,n.getAnimations()[0]?.effect.getTiming().duration]);
   if(n.parentElement?.id==='list'&&n.getAnimations().length)window.events.push(['row',n.getAnimations()[0].effect.getTiming().duration]);
  }
 }}).observe(document,{subtree:true,childList:true,attributes:true,attributeFilter:['data-save-feedback']})""")
 t.goto(f'http://127.0.0.1:{server.server_port}');t.wait_for_function("document.documentElement.classList.contains('startup-ready')")
 def file(path):
  t.set_input_files('#file',str(path))
  t.wait_for_function("document.querySelector('#loading').hidden && document.querySelector('#status').textContent.includes('열기 완료')")
 def visible(sel):return t.locator(sel).is_visible()
 def count(sel):return t.locator(sel).count()
 def angle():
  return float(t.locator('.doc-wheel [data-wheel-indicator]' if visible('#documents') else '#wheelMount [data-wheel-indicator]').get_attribute('transform').split('(')[1].split(' ')[0])
 def choose(action):
  loc=t.locator(('.doc-wheel' if visible('#documents') else '#wheelMount')+' [data-action='+action+']')
  loc.focus();loc.press('Enter')
  assert loc.get_attribute('aria-pressed')=='true'
 def check_events(kind):
  return [e for e in t.evaluate('window.events') if e[0]==kind]
 def close_work():
  t.click('#cancelWorkspace');t.wait_for_function("document.querySelector('#loading').hidden && getComputedStyle(document.querySelector('#welcome')).display!=='none'")
 # Multiple real drawing candidates and actual secondary dialog, no layout shift.
 t.set_input_files('#file',[str(cad),str(cad2)]);t.wait_for_selector('#panel[open]')
 assert count('#list button')==2
 assert t.locator('#list button').first.evaluate("e=>e.getAnimations().length")>0 or check_events('row')
 assert check_events('panel-motion-surface')
 assert all(e[1:3]==['true','none'] and e[3]==280 for e in check_events('panel-motion-surface'))
 t.click('#close');assert not visible('#panel');assert count('#panel')==1
 assert check_events('panel-motion-copy')
 assert all(e[1:3]==['true','none'] and e[3]==370 for e in check_events('panel-motion-copy'))
 t.wait_for_timeout(400);assert count('.panel-motion-copy')==0
 # Actual PDF: fast tool changes and first ink stroke without waiting for motion.
 file(pdf);toggle_markup(t);choose('erase');choose('pen');choose('highlight');t.wait_for_timeout(280)
 assert angle()==36
 choose('erase');choose('pen');assert t.locator('.doc-wheel [data-action=pen]').get_attribute('aria-pressed')=='true'
 assert t.locator('.doc-wheel [data-wheel-weight]').get_attribute('data-wheel-weight')=='true'
 quick=t.locator('.doc-wheel #quick').bounding_box();t.mouse.click(quick['x']+quick['width']/7*1.5,quick['y']+quick['height']/2)
 assert t.locator('.doc-wheel [data-wheel-swatch]').get_attribute('fill')=='#188EDA'
 t.locator('.doc-controls select').select_option('4.5')
 assert t.locator('.doc-wheel [data-wheel-weight]').text_content()=='4.5 px'
 ink=t.locator('.document-ink').bounding_box();x=ink['x']+ink['width']*.45;y=ink['y']+ink['height']*.3
 t.mouse.move(x,y);t.mouse.down();t.mouse.move(x+80,y+25,steps=4);t.mouse.up()
 assert not t.locator('[data-command=undo]').is_disabled()
 t.click('[data-command=undo]');assert t.locator('[data-command=undo]').is_disabled()
 t.click('[data-command=redo]');assert not t.locator('[data-command=undo]').is_disabled()
 # Real page commit and visual outline, no draw/reflow or scroll blocking.
 t.click('[data-command=next]');t.wait_for_function("document.querySelector('[data-page]').textContent==='PAGE 2 / 3'")
 assert check_events('page-target-highlight') and check_events('page-target-highlight')[-1][1:]==['true','none',700]
 t.mouse.move(900,500);t.mouse.wheel(0,500);t.wait_for_timeout(150)
 assert count('.page-target-highlight,.page-veil')==0
 t.click('[data-command=prev]');t.wait_for_function("document.querySelector('[data-page]').textContent==='PAGE 1 / 3'")
 # Invalid filename must not claim ready. Real failure injected only at File
 # constructor after real export prepares PDF, then repeat real success.
 t.click('#save');t.fill('#docExport input','motion');t.click('#docExport [data-prepare]')
 assert '원본과 다른' in t.inner_text('#docExport [role=status]')
 assert not count('#docExport [data-save-feedback]')
 t.fill('#docExport input','new-copy')
 t.evaluate("""()=>{window.realFile=window.File;window.File=class extends window.realFile{constructor(...args){if(args[1]==='new-copy.pdf')throw Error('simulated write failure');super(...args)}}}""")
 t.click('#docExport [data-prepare]');t.wait_for_function("document.querySelector('#docExport [role=status]').textContent.includes('저장 실패')")
 assert not count('#docExport [data-save-feedback]') and not visible('#docExport [data-download]')
 t.evaluate('()=>{window.File=window.realFile}')
 t.click('#docExport [data-prepare]');t.wait_for_selector('#docExport [data-download]:visible')
 assert '복사본 준비 완료' in t.inner_text('#docExport [role=status]')
 assert any(e[1]=='working' for e in check_events('save')) and any(e[1]=='ready' for e in check_events('save'))
 with t.expect_download() as dl:t.click('#docExport [data-download]')
 out=root/'out.pdf';dl.value.save_as(out);d=fitz.open(out);assert d.page_count==3 and 'Page 1 retained vector' in d[0].get_text();d.close()
 assert '다운로드 요청' in t.inner_text('#status')
 close_work()
 # Real CAD markup, undo, redo then export audited actual DXF data.
 file(cad);toggle_markup(t);choose('erase');choose('pen')
 t.mouse.move(650,420);t.mouse.down();t.mouse.move(740,460,steps=4);t.mouse.up()
 assert not t.locator('#undo').is_disabled();t.click('#undo');assert t.locator('#undo').is_disabled();t.click('#redo')
 t.click('#save');t.fill('#filename','cad-new');t.click('[data-export=dxf]');t.wait_for_selector('#downloadFile:visible')
 assert '복사본 준비 완료' in t.inner_text('#saveInfo')
 with t.expect_download() as dl:t.click('#downloadFile')
 out=root/'out.dxf';dl.value.save_as(out);a=ezdxf.readfile(out);audit=a.audit();assert not audit.errors and not audit.fixes;assert len(a.modelspace())>=2
 close_work()
 # Reduced motion applies dynamically to an existing radial wheel. Selection,
 # page state, copy readiness and modal interaction still work.
 file(pdf);toggle_markup(t);t.emulate_media(reduced_motion='reduce')
 before=len(t.evaluate('window.events'));choose('erase');assert angle()==144;choose('pen');assert angle()==0
 t.click('[data-command=next]');t.wait_for_function("document.querySelector('[data-page]').textContent==='PAGE 2 / 3'")
 assert count('.page-target-highlight,.page-veil')==0
 t.click('#save');assert count('.panel-motion-surface')==0;t.keyboard.press('Escape')
 assert not visible('#docExport');assert count('.panel-motion-copy')==0
 assert len(t.evaluate('window.events'))==before
 assert not errors,errors
 for f,h in SHA.items():assert hashlib.sha256(f.read_bytes()).hexdigest()==h
 print('PASS: live wheel selection/color/weight, CAD & PDF immediate ink/undo/redo, result panel and page outline/scroll, real saved copies, failed prep, reduced-motion, originals unchanged',flush=True)
 b.close();server.shutdown()
