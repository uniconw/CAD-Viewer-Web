from ui_helpers import toggle_markup
import os,sys
from pathlib import Path
from playwright.sync_api import sync_playwright
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from functools import partial
from threading import Thread
import ezdxf,fitz,openpyxl
from pptx import Presentation
from pptx.util import Inches,Pt
from tempfile import TemporaryDirectory
from shutil import which
fixture_dir=TemporaryDirectory();root=Path(fixture_dir.name)
d=ezdxf.new('R2013');m=d.modelspace();m.add_line((0,0),(100,100));m.add_line((100,0),(100,100));m.add_circle((35,35),20);m.add_text('Arch Note test',dxfattribs={'height':6,'insert':(5,80)});d.saveas(root/'test.dxf')
doc=fitz.open();p=doc.new_page(width=595,height=842);p.insert_text((72,72),'Arch Note PDF page 1',fontsize=16);p.draw_rect(fitz.Rect(72,110,200,210),color=(1,0,0));p=doc.new_page(width=842,height=595);p.insert_text((80,80),'Second page');doc.save(root/'test.pdf')
w=openpyxl.Workbook();s=w.active;s.title='Area';s.append(['Room','Area','Total']);s.append(['Lab',24,48]);s.merge_cells('A3:C3');s['A3']='Merged header';w.save(root/'test.xlsx')
prs=Presentation();slide=prs.slides.add_slide(prs.slide_layouts[6]);tb=slide.shapes.add_textbox(Inches(.5),Inches(.5),Inches(8),Inches(2));tb.text='Arch Note PPTX Slide';slide=prs.slides.add_slide(prs.slide_layouts[6]);slide.shapes.add_textbox(Inches(1),Inches(1),Inches(5),Inches(1)).text='Slide two';prs.save(root/'test.pptx')
srv=ThreadingHTTPServer(('127.0.0.1',0),partial(SimpleHTTPRequestHandler,directory=str(Path(__file__).resolve().parents[1]/'dist')));Thread(target=srv.serve_forever,daemon=True).start()
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH') or which('chromium'),args=['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader'])
 t=b.new_page(viewport={'width':1536,'height':1024},has_touch=True,accept_downloads=True)
 errors=[];t.on('pageerror',lambda e:errors.append(str(e)));t.on('console',lambda e:print('CONSOLE',e.text[:250]) if e.type=='error' else None)
 t.on('dialog',lambda x:x.accept('검토 확인') if x.type=='prompt' else x.accept())
 t.goto('http://127.0.0.1:'+str(srv.server_port));t.wait_for_timeout(1000);print('initial',t.title(),t.locator('#welcome').is_visible(),errors,flush=True);t.screenshot(path=str(root/'arch-initial.png'))
 def open_file(f):
  t.set_input_files('#file',str(root/f));t.wait_for_function("document.getElementById('loading').hidden",timeout=60000);t.wait_for_timeout(1000);print('OPEN',f,t.inner_text('#status'),errors,flush=True)
 open_file('test.dxf');t.screenshot(path=str(root/'arch-cad.png'));assert '열기 완료' in t.inner_text('#status')
 toggle_markup(t);t.wait_for_timeout(300);t.screenshot(path=str(root/'arch-cad-wheel.png'))
 # Actual hub color tap and full palette 
 t.locator('#wheelMount #colorToggle').click();t.wait_for_timeout(850);t.screenshot(path=str(root/'arch-cad-palette.png'));print('palette',t.locator('#wheelMount #palette').evaluate('(x)=>x.style.visibility'),flush=True)
 t.locator('#wheelMount #colorToggle').click();t.wait_for_timeout(500)
 # actual CAD pen stroke 
 t.mouse.move(700,490);t.mouse.down();t.mouse.move(740,540,steps=6);t.mouse.up();t.wait_for_timeout(150);print('stroke',t.inner_text('#status'),flush=True)
 t.click('#save');print('save name',t.locator('#filename').input_value(),flush=True);t.locator('[data-export=dxf]').click();t.wait_for_timeout(1200);print('export',t.locator('#saveInfo').inner_text(),flush=True)
 if t.locator('#downloadFile').is_visible():
  with t.expect_download() as dl:t.click('#downloadFile')
  dl.value.save_as(root/'out.dxf');print('DXF audit',len(ezdxf.readfile(root/'out.dxf').audit().errors),flush=True)
 else:t.locator('#exports').evaluate('x=>x.close()')
 open_file('test.pdf');assert t.locator('#documents').is_visible();t.screenshot(path=str(root/'arch-pdf-dark.png'));t.click('#themeDoc');t.screenshot(path=str(root/'arch-pdf-light.png'))
 toggle_markup(t);t.wait_for_timeout(200);t.mouse.move(750,300);t.mouse.down();t.mouse.move(780,350,steps=10);t.mouse.up();print('doc mark',t.inner_text('#status'),flush=True)
 t.click('#save');t.click('#docExport [data-prepare]');t.wait_for_selector('#docExport [data-download]:visible',timeout=60000)
 with t.expect_download() as dl:t.click('#docExport [data-download]')
 dl.value.save_as(root/'out.pdf');out=fitz.open(root/'out.pdf');print('PDF pages',len(out),'text',out[0].get_text().strip(),flush=True)
 open_file('test.xlsx');t.screenshot(path=str(root/'arch-xlsx.png'));assert t.locator('#documents').is_visible()
 open_file('test.pptx');t.screenshot(path=str(root/'arch-pptx.png'));print('pptx status',t.inner_text('#status'),flush=True)
 open_file('test.dxf');print('switch back',t.inner_text('#status'),errors,flush=True)
 b.close()
