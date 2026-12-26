"""Representative dense multi-page PDF: bounded bitmaps, page-switch integrity."""
import os,hashlib
from pathlib import Path
from tempfile import TemporaryDirectory
from threading import Thread
from functools import partial
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from playwright.sync_api import sync_playwright
import fitz
from ui_helpers import toggle_markup
with TemporaryDirectory() as temp:
 f=Path(temp)/'dense.pdf';doc=fitz.open()
 for n in range(24):
  pg=doc.new_page(width=1191,height=842)
  pg.insert_text((45,45),f'Architectural detail page {n+1}')
  shape=pg.new_shape()
  for i in range(1200):
   x=40+(i%50)*21;y=65+(i//50)*30
   shape.draw_rect(fitz.Rect(x,y,x+20,y+20))
  shape.finish(width=.2,color=(.2,.2,.2),fill=None);shape.commit()
 doc.save(f,deflate=True);doc.close();initial=hashlib.sha256(f.read_bytes()).hexdigest()
 server=ThreadingHTTPServer(('127.0.0.1',0),partial(SimpleHTTPRequestHandler,directory=str(Path(__file__).resolve().parents[1]/'dist')));Thread(target=server.serve_forever,daemon=True).start()
 with sync_playwright() as p:
  b=p.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH','/tmp/chromium'),args=['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader'])
  t=b.new_page(viewport={'width':1024,'height':1366},device_scale_factor=2,has_touch=True)
  errors=[];t.on('pageerror',lambda e:errors.append(str(e)));t.on('dialog',lambda d:d.accept())
  t.goto(f'http://127.0.0.1:{server.server_port}')
  for cycle in range(2):
   t.set_input_files('#file',str(f));t.wait_for_function("document.getElementById('loading').hidden",timeout=120000);assert '열기 완료' in t.inner_text('#status')
   for page in range(1,9):
    # Image and ink are only the current page; transitional raster is bounded.
    sizes=t.locator('#documents canvas').evaluate_all("es=>es.map(e=>[e.className,e.width*e.height,e.width,e.height])")
    assert len(sizes)<=3 and all(x[1]<=6010000 and x[2]<=4096 and x[3]<=4096 for x in sizes),sizes
    assert t.locator('.document-image').evaluate("e=>e.getContext('2d').getImageData(0,0,e.width,e.height).data.some((x,i)=>i%4!==3 && x>50)")
    t.click('[data-command=plus]');t.click('[data-command=minus]')
    t.click('[data-command=next]');t.wait_for_function("(i)=>document.querySelector('[data-page]').textContent.startsWith('PAGE '+i+' /')",arg=page+1,timeout=90000)
   t.click('#cancelWorkspace');t.wait_for_function("document.getElementById('loading').hidden")
   assert t.locator('#documents canvas').count()==0 and t.locator('.page-veil').count()==0
  assert not errors,errors
  assert hashlib.sha256(f.read_bytes()).hexdigest()==initial
  print('PASS 24-page / 28,800 vector shapes; 16 page transitions, zoom, 2 reopen/close cycles; bounded live canvases, original unchanged',flush=True)
  b.close()
 server.shutdown()
