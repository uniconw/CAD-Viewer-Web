"""Ready opening visual-frame QA: real pixels and hidden/visible lifecycle."""
import os,hashlib
from pathlib import Path
from tempfile import TemporaryDirectory
from threading import Thread
from functools import partial
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from playwright.sync_api import sync_playwright
from PIL import Image
from io import BytesIO
import numpy as np,fitz,ezdxf
with TemporaryDirectory() as td:
 root=Path(td);pdf=root/'opening.pdf';doc=fitz.open();p=doc.new_page(width=595,height=842);p.draw_rect(fitz.Rect(100,160,490,540),fill=(0,0,0));p.insert_text((100,100),'Opening transition');doc.save(pdf)
 dxf=root/'opening.dxf';d=ezdxf.new('R2013');m=d.modelspace();m.add_line((0,0),(100,100));m.add_circle((35,35),20);d.saveas(dxf)
 bad=root/'bad.pdf';bad.write_bytes(b'bad pdf')
 fixtures=[pdf,dxf];optional=os.environ.get('DWG_FIXTURE')
 if optional:fixtures.append(Path(optional))
 hashes={f:hashlib.sha256(f.read_bytes()).hexdigest() for f in fixtures}
 server=ThreadingHTTPServer(('127.0.0.1',0),partial(SimpleHTTPRequestHandler,directory=str(Path(__file__).resolve().parents[1]/'dist')));Thread(target=server.serve_forever,daemon=True).start()
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH','/tmp/chromium'),args=['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader'])
  page=b.new_page(viewport={'width':1536,'height':2048},has_touch=True);errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
  page.goto(f'http://127.0.0.1:{server.server_port}');page.wait_for_function("document.documentElement.classList.contains('startup-ready')")
  # Delay initial PDF module import to prove the actual loader remains visible;
  # no opening veil may exist before file-ready.
  delay={'seen':False}
  def delayed(route):
   delay['seen']=True
   assert page.locator('#loading').is_visible() and page.locator('.opening-veil').count()==0
   route.continue_()
  page.route('**/pdf-V*.js',delayed)
  def open_file(f,hidden=False):
   if hidden:page.evaluate("""()=>{window.simHidden=true;Object.defineProperty(document,'hidden',{configurable:true,get:()=>window.simHidden});document.dispatchEvent(new Event('visibilitychange'))}""")
   page.set_input_files('#file',str(f));page.wait_for_function("document.getElementById('loading').hidden",timeout=90000);assert '열기 완료' in page.inner_text('#status'),page.inner_text('#status')
   if hidden:
    assert page.locator('.opening-veil').get_attribute('data-opening-phase')=='waiting'
    page.wait_for_timeout(800);assert page.locator('.opening-veil').count()==1 and page.locator('.opening-veil').evaluate("e=>getComputedStyle(e).opacity")=='1'
    page.evaluate("()=>{window.simHidden=false;document.dispatchEvent(new Event('visibilitychange'))}")
   page.wait_for_function("document.querySelector('.opening-veil')?.dataset.openingPhase==='playing'")
  def check_frames(f,w,h):
   # Freeze the actual browser animation at elapsed times to inspect real
   # composed screen pixels with the exact same ready drawing geometry.
   page.evaluate("()=>{let a=document.querySelector('.opening-veil').getAnimations()[0];a.pause();a.currentTime=0}")
   frames=[];alpha=[]
   for elapsed in (0,200,350,550,699):
    alpha.append(page.evaluate("(t)=>{let e=document.querySelector('.opening-veil'),a=e.getAnimations()[0];a.currentTime=t;return Number(getComputedStyle(e).opacity)}",elapsed))
    img=Image.open(BytesIO(page.screenshot())).convert('RGB')
    # Keep only actual document/drawing area below toolbar, away from loading label.
    frames.append(np.asarray(img.crop((int(w*.18),int(h*.22),int(w*.88),int(h*.88)))).astype(float))
   assert alpha[0]>.99 and alpha[1]>.60 and .3<alpha[2]<.85 and alpha[3]<.35 and alpha[4]<.02,alpha
   final=frames[-1].mean(axis=2);mask=final>145;assert mask.sum()>100,(f.name,mask.sum())
   values=[round(float(im.mean(axis=2)[mask].mean()),1) for im in frames]
   assert values[0]<60 and values[-1]>145 and values[0]<values[1]<values[2]<values[3]<values[4],values
   print('PASS',f.suffix,w,h,'alpha',alpha,'drawing luminance',values,flush=True)
   page.mouse.click(w*.75,h*.35);assert page.locator('.opening-veil').count()==0
  for index,f in enumerate(fixtures):
   w,h=(1536,2048) if index!=1 else (1024,1366)
   page.set_viewport_size({'width':w,'height':h});open_file(f,hidden=index==0);check_frames(f,w,h);page.click('#cancelWorkspace');page.wait_for_function("document.getElementById('loading').hidden")
  # Reopen cached PDF and allow the natural timeline to finish. The new
  # veil must not be suppressed by the prior workspace close.
  open_file(pdf);assert page.locator('.opening-veil').evaluate("e=>e.getAnimations()[0].effect.getTiming().duration")==700
  page.wait_for_selector('.opening-veil',state='detached',timeout=2000);assert page.locator('#documents').is_visible();page.click('#cancelWorkspace');page.wait_for_function("document.getElementById('loading').hidden")
  page.set_input_files('#file',str(bad));page.wait_for_function("document.getElementById('loading').hidden");assert '열기 실패' in page.inner_text('#status');assert page.locator('.opening-veil').count()==0
  page.emulate_media(reduced_motion='reduce');page.set_input_files('#file',str(pdf));page.wait_for_function("document.getElementById('loading').hidden");assert page.locator('.opening-veil').count()==0
  assert not errors,errors
  for f,h in hashes.items():assert hashlib.sha256(f.read_bytes()).hexdigest()==h
  print('PASS: pending loader, visible-frame synchronization, hidden wait, natural 700ms, immediate input dismissal, reduced motion, invalid file and unchanged originals',flush=True)
  b.close()
 server.shutdown()
