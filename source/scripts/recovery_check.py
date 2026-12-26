"""Actual production UI recovery test. No source files leave this computer."""
import os,sys,hashlib,shutil
from pathlib import Path
from tempfile import TemporaryDirectory
from threading import Thread
from functools import partial
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from playwright.sync_api import sync_playwright
import ezdxf,fitz
from ui_helpers import toggle_markup

with TemporaryDirectory() as temp:
 root=Path(temp)
 a=root/'A';b=root/'B';a.mkdir();b.mkdir()
 pdf=a/'review.pdf';pdf2=b/'review.pdf'
 p=fitz.open()
 for i in range(3):p.new_page(width=595,height=842).insert_text((72,72),f'Original page {i+1}')
 p.save(pdf);p.close()
 # One byte changes at equal length/name; must never share a checkpoint.
 data=pdf.read_bytes();changed=data.replace(b'%PDF-1.7',b'%PDF-1.6',1)
 assert changed!=data and len(changed)==len(data);pdf2.write_bytes(changed)
 dxf=root/'drawing.dxf';doc=ezdxf.new('R2013');m=doc.modelspace();m.add_line((0,0),(100,100));m.add_circle((35,35),20);doc.saveas(dxf)
 renamed=root/'renamed.pdf';shutil.copyfile(pdf,renamed)
 files=[pdf,dxf]+[Path(x).resolve() for x in sys.argv[1:]]
 hashes={f:hashlib.sha256(f.read_bytes()).hexdigest() for f in files+[pdf2,renamed]}
 server=ThreadingHTTPServer(('127.0.0.1',0),partial(SimpleHTTPRequestHandler,directory=str(Path(__file__).resolve().parents[1]/'dist')));Thread(target=server.serve_forever,daemon=True).start()
 with sync_playwright() as pw:
  browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH','/tmp/chromium'),args=['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader'])
  context=browser.new_context(viewport={'width':1536,'height':1024},has_touch=True)
  t=context.new_page();errors=[];dialog_decision={'accept':True};dialogs=[]
  t.on('pageerror',lambda e:errors.append(str(e)))
  def handle(d):
   dialogs.append(d.message)
   d.accept() if dialog_decision['accept'] else d.dismiss()
  t.on('dialog',handle)
  url=f'http://127.0.0.1:{server.server_port}'
  t.goto(url);t.wait_for_function("document.documentElement.classList.contains('startup-ready')")
  def open_file(f):
   t.set_input_files('#file',str(f));t.wait_for_function("document.getElementById('loading').hidden && !document.getElementById('open').disabled",timeout=120000)
   assert '열기 완료' in t.inner_text('#status'),(f,t.inner_text('#status'))
   t.wait_for_timeout(750)
  def close():
   t.click('#cancelWorkspace');t.wait_for_function("document.getElementById('loading').hidden && !document.getElementById('open').disabled")
   assert t.locator('#welcome').is_visible()
  def mark(f):
   toggle_markup(t)
   selector='.document-ink' if f.suffix=='.pdf' else '#ink'
   r=t.locator(selector).bounding_box();x=r['x']+r['width']*.55;y=r['y']+min(160,r['height']*.3)
   t.mouse.move(x,y);t.mouse.down();t.mouse.move(x+50,y+60,steps=10);t.mouse.up()
   assert t.inner_text('#save').endswith('•'),(f,t.inner_text('#status'))
   t.wait_for_function("document.getElementById('draftStatus').textContent.includes('임시저장 완료')")
   assert alpha(selector)>100
  def alpha(selector):
   return t.locator(selector).evaluate("e=>{const a=e.getContext('2d').getImageData(0,0,e.width,e.height).data;let n=0;for(let i=3;i<a.length;i+=4)if(a[i])n++;return n}")
  for f in files:
   open_file(f)
   if f.suffix=='.pdf':t.click('[data-command=next]');t.wait_for_function("document.querySelector('[data-page]').textContent.startsWith('PAGE 2')")
   mark(f)
   # Reload and reselect exact file. The source itself is never retained.
   t.reload();t.wait_for_function("document.documentElement.classList.contains('startup-ready')")
   open_file(f)
   assert '복구됨' in t.inner_text('#draftStatus') and t.inner_text('#save').endswith('•')
   sel='.document-ink' if f.suffix=='.pdf' else '#ink'
   assert alpha(sel)>100
   if f.suffix=='.pdf':
    assert t.locator('[data-page]').inner_text().startswith('PAGE 2')
    # Same-name and equal-size but different content never restores the draft.
    open_file(pdf2);assert t.inner_text('#save')=='저장' and alpha('.document-ink')==0
    open_file(renamed);assert '복구됨' in t.inner_text('#draftStatus') and alpha('.document-ink')>100
   dialog_decision['accept']=False;t.click('#cancelWorkspace');assert t.locator('#welcome').is_hidden()
   dialog_decision['accept']=True;close()
   open_file(f);assert t.inner_text('#save')=='저장' and alpha(sel)==0
   close()
   assert hashlib.sha256(f.read_bytes()).hexdigest()==hashes[f]
   print('PASS recovery, exact identity, explicit discard, untouched original:',f.suffix,flush=True)
  # Simulate storage quota exhausted. IndexedDB must recover, while the app
  # must not claim a synchronous localStorage save that did not happen.
  open_file(pdf)
  t.evaluate("""()=>{const original=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k.startsWith('arch.note.draft.'))throw new DOMException('Full','QuotaExceededError');return original.call(this,k,v)}}""")
  mark(pdf);t.reload();t.wait_for_function("document.documentElement.classList.contains('startup-ready')");open_file(pdf)
  assert '복구됨' in t.inner_text('#draftStatus') and alpha('.document-ink')>100
  close();print('PASS durable IndexedDB fallback after simulated localStorage quota exhaustion',flush=True)
  assert not errors,errors
  assert all(hashlib.sha256(f.read_bytes()).hexdigest()==h for f,h in hashes.items())
  browser.close()
 server.shutdown()
