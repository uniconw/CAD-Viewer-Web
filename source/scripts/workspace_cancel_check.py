"""Production entry test for header cancel and layout: CAD/PDF, clean/dirty."""
import os,hashlib
from pathlib import Path
from tempfile import TemporaryDirectory
from threading import Thread
from functools import partial
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from playwright.sync_api import sync_playwright
from ui_helpers import toggle_markup
import ezdxf,fitz
with TemporaryDirectory() as temp:
 root=Path(temp);dxf=root/'review.dxf';doc=ezdxf.new('R2013');m=doc.modelspace();m.add_line((0,0),(100,100));m.add_circle((35,35),20);doc.saveas(dxf)
 pdf=root/'review.pdf';p=fitz.open();p.new_page(width=595,height=842).insert_text((72,72),'Original source');p.save(pdf)
 hashes={f:hashlib.sha256(f.read_bytes()).hexdigest() for f in [dxf,pdf]}
 server=ThreadingHTTPServer(('127.0.0.1',0),partial(SimpleHTTPRequestHandler,directory=str(Path(__file__).resolve().parents[1]/'dist')));Thread(target=server.serve_forever,daemon=True).start()
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH','/tmp/chromium'),args=['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader'])
  t=b.new_page(viewport={'width':1536,'height':1024},has_touch=True,accept_downloads=True)
  errors=[];dialogs=[];decision={'accept':False}
  t.on('pageerror',lambda e:errors.append(str(e)))
  def dialog(d):
   dialogs.append(d.message);d.accept() if decision['accept'] else d.dismiss()
  t.on('dialog',dialog)
  t.goto(f'http://127.0.0.1:{server.server_port}');t.wait_for_function("document.documentElement.classList.contains('startup-ready')")
  def open_file(f):
   t.set_input_files('#file',str(f));t.wait_for_function("document.getElementById('loading').hidden",timeout=90000);t.wait_for_timeout(350)
   assert '열기 완료' in t.inner_text('#status'),t.inner_text('#status')
   assert t.locator('#save').is_visible() and t.locator('#cancelWorkspace').is_visible()
   assert t.locator('#save').bounding_box()['x'] < t.locator('#cancelWorkspace').bounding_box()['x']
   mount='.doc-wheel' if f==pdf else '#wheelMount';hist='.doc-history' if f==pdf else '#cadHistory'
   h=t.locator(mount+' #hub').bounding_box();q=t.locator(mount+' #quick').bounding_box();r=t.locator(hist).bounding_box()
   gap1=r['y']-h['y']-h['height'];gap2=q['y']-r['y']-r['height']
   assert 3<=gap1<=10 and 3<=gap2<=10 and abs(gap1-gap2)<4,(gap1,gap2)
   buttons=t.locator(hist+' button');a=buttons.nth(0).bounding_box();c=buttons.nth(1).bounding_box();assert abs(a['y']-c['y'])<.1 and a['x']<c['x']
   assert abs((h['x']+h['width']/2)-(r['x']+r['width']/2))<3
  def close():
   t.click('#cancelWorkspace');t.wait_for_function("document.getElementById('loading').hidden");t.wait_for_timeout(250)
  def initial():
   assert t.locator('#welcome').is_visible() and t.locator('#save').is_hidden() and t.locator('#cancelWorkspace').is_hidden()
   assert t.locator('#wheelMount').is_hidden() and t.locator('#documents').is_hidden()
   assert t.inner_text('#name')=='파일 미선택' and t.inner_text('#status')=='파일을 선택하세요.'
  def mark(f):
   toggle_markup(t)
   m='.doc-wheel' if f==pdf else '#wheelMount'
   # Select a quick color through its actual new SVG strip.
   quick=t.locator(m+' #quick').bounding_box();t.mouse.click(quick['x']+quick['width']-11,quick['y']+quick['height']/2)
   t.mouse.move(750,300);t.mouse.down();t.mouse.move(800,345,steps=8);t.mouse.up()
   assert t.inner_text('#save').endswith('•'),t.inner_text('#status')
  initial()
  for f in [dxf,pdf]:
   count=len(dialogs);open_file(f);close();initial();assert len(dialogs)==count
   open_file(f);mark(f);status=t.inner_text('#status');decision['accept']=False;close()
   assert '초기 화면' in dialogs[-1] and t.inner_text('#save').endswith('•') and t.inner_text('#name')==f.name and t.inner_text('#status')==status,(dialogs,t.inner_text('#save'),t.inner_text('#name'),t.inner_text('#status'),status)
   assert t.locator('#welcome').is_hidden()
   decision['accept']=True;close();initial();assert len(dialogs)==count+2
   open_file(f);assert t.inner_text('#save')=='저장';mark(f);t.click('#save')
   if f==dxf:
    t.click('[data-export=dxf]');t.wait_for_selector('#downloadFile:visible',timeout=90000)
    with t.expect_download() as dl:t.click('#downloadFile')
   else:
    t.click('#docExport [data-prepare]');t.wait_for_selector('#docExport [data-download]:visible',timeout=90000)
    with t.expect_download() as dl:t.click('#docExport [data-download]')
   output=root/('saved'+f.suffix);dl.value.save_as(output);assert output.stat().st_size>0
   if f==dxf:assert not ezdxf.readfile(output).audit().errors
   else:assert fitz.open(output)[0].get_text().strip()=='Original source'
   assert t.inner_text('#save')=='저장';count_after_save=len(dialogs);close();initial();assert len(dialogs)==count_after_save
   open_file(f);close();initial()
   assert hashlib.sha256(f.read_bytes()).hexdigest()==hashes[f]
   print('PASS:',f.suffix,'clean close, dirty decline retains marks/file, dirty confirm returns to welcome, save then clean cancel, reopening safely, equal stack gap and quick color hit',flush=True)
  assert not errors,errors;b.close()
 server.shutdown()
