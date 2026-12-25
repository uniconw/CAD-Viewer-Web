"""Cross-engine file-format and all-page PDF export checks. Optional HWP/DWG fixtures via argv."""
import os,sys,hashlib
from pathlib import Path
from tempfile import TemporaryDirectory
from threading import Thread
from functools import partial
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from playwright.sync_api import sync_playwright
import fitz,openpyxl
from pptx import Presentation
from pptx.util import Inches
from ui_helpers import toggle_markup
from reportlab.pdfgen import canvas
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.cidfonts import UnicodeCIDFont
from subprocess import run
fixture=TemporaryDirectory();root=Path(fixture.name)
p=root/'korean.pdf';pdfmetrics.registerFont(UnicodeCIDFont('HYSMyeongJo-Medium'));c=canvas.Canvas(str(p));c.setFont('HYSMyeongJo-Medium',16);c.drawString(72,760,'건축 계획서 검토');c.showPage();c.drawString(72,760,'두 번째 페이지');c.save()
w=openpyxl.Workbook();w.active.title='Area';w.active.append(['실명','면적']);w.active.append(['업무실',25.4]);w.active.merge_cells('A3:B3');w.active['A3']='합계';w.save(root/'test.xlsx')
run(['node','--input-type=module','-e',"import * as XLSX from 'xlsx';import fs from 'node:fs';const w=XLSX.utils.book_new();XLSX.utils.book_append_sheet(w,XLSX.utils.aoa_to_sheet([['실명','면적'],['회의실',42]]),'표');fs.writeFileSync(process.argv[1],XLSX.write(w,{bookType:'biff8',type:'buffer'}));",str(root/'test.xls')],check=True,cwd=str(Path(__file__).resolve().parents[1]))
prs=Presentation()
for name in ['ARCH NOTE SLIDE ONE','ARCH NOTE SLIDE TWO']:
 sl=prs.slides.add_slide(prs.slide_layouts[6]);sl.shapes.add_textbox(Inches(.5),Inches(.5),Inches(8),Inches(1)).text=name
prs.save(root/'test.pptx')
files=[p,root/'test.xlsx',root/'test.xls',root/'test.pptx']+[Path(x).resolve() for x in sys.argv[1:]]
server=ThreadingHTTPServer(('127.0.0.1',0),partial(SimpleHTTPRequestHandler,directory=str(Path(__file__).resolve().parents[1]/'dist')));Thread(target=server.serve_forever,daemon=True).start()
engine=os.environ.get('BROWSER_ENGINE','chromium')
with sync_playwright() as pw:
 b=pw.webkit.launch(headless=True) if engine=='webkit' else pw.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH','/tmp/chromium'),args=['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader'])
 t=b.new_page(viewport={'width':1024,'height':1366},has_touch=True,accept_downloads=True)
 errors=[];external=[]
 t.on('pageerror',lambda e:errors.append(str(e)));t.on('request',lambda r:external.append(r.url) if not r.url.startswith(('http://127.0.0.1:','blob:','data:','about:')) else None)
 t.on('console',lambda e:print('console',e.text[:160],flush=True) if e.type=='error' else None)
 t.on('dialog',lambda d:d.accept('검토 확인') if d.type=='prompt' else d.accept())
 t.goto(f'http://127.0.0.1:{server.server_port}');t.wait_for_function("document.documentElement.classList.contains('startup-ready')")
 for f in files:
  h=hashlib.sha256(f.read_bytes()).hexdigest()
  t.set_input_files('#file',str(f));t.wait_for_function("document.getElementById('loading').hidden",timeout=90000);t.wait_for_timeout(400)
  status=t.inner_text('#status');assert '열기 완료' in status,(f.suffix,status)
  print(engine,f.suffix,'open',status,flush=True)
  if f.suffix=='.dwg':
   toggle_markup(t);t.mouse.move(650,500);t.mouse.down();t.mouse.move(710,560,steps=6);t.mouse.up();toggle_markup(t)
   assert t.locator('#save').inner_text().endswith('•')
   t.click('#save');t.click('[data-export=pdf]');t.wait_for_selector('#downloadFile:visible',timeout=60000)
   with t.expect_download() as dl:t.click('#downloadFile')
   dest=root/'dwg-screen.pdf';dl.value.save_as(dest);assert len(fitz.open(dest))==1
  else:
   img=t.locator('.document-image');assert img.evaluate("e=>{const a=e.getContext('2d').getImageData(0,0,e.width,e.height).data;let min=255,max=0;for(let i=0;i<a.length;i+=4){min=Math.min(min,a[i]);max=Math.max(max,a[i]);}return max-min>30}")
   pages=int(t.locator('[data-page]').inner_text().rsplit('/',1)[1])
   toggle_markup(t)
   r=t.locator('.document-ink').bounding_box();x=r['x']+r['width']*.5;y=r['y']+min(100,r['height']*.35);t.mouse.move(x,y);t.mouse.down();t.mouse.move(x+30,y+20,steps=4);t.mouse.up();assert '문서 마크업' in t.inner_text('#status')
   toggle_markup(t);t.click('#save');t.click('#docExport [data-prepare]');t.wait_for_selector('#docExport [data-download]:visible',timeout=90000)
   with t.expect_download() as dl:t.click('#docExport [data-download]')
   dest=root/(f.name+'.out.pdf');dl.value.save_as(dest);out=fitz.open(dest);assert len(out)==pages,(f.suffix,len(out),pages)
   assert all(pg.rect.width>10 and pg.rect.height>10 for pg in out)
   if f.suffix=='.pdf':
    old=fitz.open(f);assert old[0].get_text()==out[0].get_text();assert old[1].get_pixmap().samples==out[1].get_pixmap().samples
  assert hashlib.sha256(f.read_bytes()).hexdigest()==h
  print(engine,f.suffix,'PDF export pass; source unchanged',flush=True)
  t.click('#cancelWorkspace');t.wait_for_function("document.getElementById('loading').hidden");assert t.locator('#welcome').is_visible() and t.locator('#documents').is_hidden() and t.locator('#cancelWorkspace').is_hidden()
  print(engine,f.suffix,'workspace close pass',flush=True)
 assert not errors,errors
 assert not external,external
 b.close()
server.shutdown()
