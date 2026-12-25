from ui_helpers import toggle_markup
from playwright.sync_api import sync_playwright
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from functools import partial
from threading import Thread
from pathlib import Path
import ezdxf
from tempfile import TemporaryDirectory
from shutil import which
import os
fixture=TemporaryDirectory();root=Path(fixture.name)
d=ezdxf.new('R2013');m=d.modelspace();m.add_line((0,0),(100,100));m.add_line((100,0),(100,100));m.add_circle((35,35),20);m.add_text('Arch Note test',dxfattribs={'height':6,'insert':(5,80)});d.saveas(root/'test.dxf')
srv=ThreadingHTTPServer(('127.0.0.1',0),partial(SimpleHTTPRequestHandler,directory=str(Path(__file__).resolve().parents[1]/'dist')));Thread(target=srv.serve_forever,daemon=True).start()
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH') or which('chromium'),args=['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader'])
 t=b.new_page(viewport={'width':1536,'height':1024},accept_downloads=True);t.on('pageerror',lambda e:print(e,flush=True));t.on('dialog',lambda x:x.accept())
 t.goto('http://127.0.0.1:'+str(srv.server_port));t.set_input_files('#file',str(root/'test.dxf'));t.wait_for_function("document.getElementById('loading').hidden");t.wait_for_timeout(500)
 print(t.evaluate("()=>[...document.querySelectorAll('input')].filter(x=>x.placeholder.includes('command')).map(x=>x.parentElement.parentElement.outerHTML.slice(0,1200))"),flush=True)
 toggle_markup(t);t.locator('[data-tool=dim]').evaluate('e=>e.click()')
 t.mouse.move(1202,80);t.mouse.down();t.mouse.move(334,946,steps=15);t.mouse.up();print(t.inner_text('#status'),flush=True)
 t.click('#save');t.locator('[data-export=dxf]').click()
 with t.expect_download() as d:t.click('#downloadFile')
 d.value.save_as(root/'snap.dxf');doc=ezdxf.readfile(root/'snap.dxf');p=doc.modelspace().query('LWPOLYLINE[layer=="FIELD-MARKUP"]')[0];coords=list(p.get_points('xy'));print('snap coords',coords,flush=True)
 assert abs(coords[0][0]-100)<1e-6 and abs(coords[0][1]-100)<1e-6 and abs(coords[1][0])<1e-6 and abs(coords[1][1])<1e-6
 label=doc.modelspace().query('TEXT[layer=="FIELD-MARKUP"]')[0];assert label.dxf.halign==1 and abs(label.dxf.rotation-45)<1e-6,(label.dxf.halign,label.dxf.rotation)
 center=label.dxf.align_point;assert abs((center.x-50)+(center.y-50))<1e-6 and center.y>50
 print('Centered aligned TEXT',center,label.dxf.rotation,'audit',len(doc.audit().errors),flush=True)
 b.close()
