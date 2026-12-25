import ezdxf
from ezdxf.xclip import XClip
from PIL import Image
from io import BytesIO
from playwright.sync_api import sync_playwright
from pathlib import Path
from tempfile import TemporaryDirectory
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from functools import partial
from threading import Thread
from shutil import which


tmp=TemporaryDirectory()
root=Path(tmp.name)
server=ThreadingHTTPServer(('127.0.0.1',0),partial(SimpleHTTPRequestHandler,directory=str(Path(__file__).resolve().parents[1]/'dist')))
Thread(target=server.serve_forever,daemon=True).start()

doc=ezdxf.new()
m=doc.modelspace()
m.add_line((0,0),(150,150))
doc.add_xref_def(r'C:\CAD\BASE.dxf','ref')
for i in range(12):
 ref=m.add_blockref('ref',(i*10,20),dxfattribs={'rotation':90 if i%2 else 0})
 if i==0:XClip(ref).set_block_clipping_path([(0,0),(2,2)])
 if i==1:XClip(ref).set_block_clipping_path([(0,0),(4,0),(4,1),(1,1),(1,4),(0,4)])
doc.add_xref_def('other.dwg','extra')
m.add_blockref('extra',(20,20))
doc.saveas(root/'main.dxf')
base=ezdxf.new()
for i in range(2500):
 base.modelspace().add_line((0,i/200),(5,i/200))
base.modelspace().add_solid([(0,0),(5,0),(0,5),(5,5)],dxfattribs={'color':3})
base.saveas(root/'base.dxf')
(root/'other.dwg').write_bytes(b'invalid')
files=[root/name for name in ['main.dxf','base.dxf','other.dwg']]
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=__import__('os').environ.get('CHROMIUM_PATH') or which('chromium'),args=['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader'])
 t=b.new_page()
 t.set_default_timeout(90000)
 errors=[]
 t.on('pageerror',lambda e:errors.append(str(e)))
 t.add_init_script("""window.reads=0;
 const read=File.prototype.arrayBuffer;
 File.prototype.arrayBuffer=function(){
  if(this.name==='main.dxf')window.idStamp=this.size+'-'+this.lastModified;
  if(this.name==='base.dxf')window.reads++;
  if(this.name==='other.dwg')throw Error('Unexpected full DWG read');
  return read.call(this)
 }""")
 t.goto(f'http://127.0.0.1:{server.server_port}')
 def done():
  t.wait_for_selector('#open:enabled')
  print(t.inner_text('#status'))
  assert t.is_hidden('#welcome') and t.is_enabled('#field')
 def open_main(skip=False):
  with t.expect_file_chooser() as chooser:t.click('#welcomeOpen' if t.locator('#welcome').is_visible() else '#open')
  chooser.value.set_files(files)
  if skip:t.check('#skipRefs')
  t.click('#list button:first-child')
  done()
 open_main()
 assert '12/13' in t.inner_text('#status') and t.evaluate('reads')==1
 assert '읽기 실패' in t.inner_text('#list')
 t.evaluate("""async()=>{
 const url=performance.getEntriesByType('resource').find(r=>r.name.includes('cad-simple-viewer-')).name;
 window.dm=(await import(url)).AcApDocManager.instance;
 const entry=dm._overlays.get(dm.overlayIds[0]);
 const root=entry.layout.internalObject;
 window.instances=[root,...entry.copies];
 const meshes=n=>{const g=[];n.traverse(o=>{if(o.geometry)g.push(o.geometry)});return g};
 const g=meshes(root);
 if(!g.length||entry.db||instances.length!==12)throw Error('overlay allocation');
 instances.forEach((node,i)=>{
 const h=meshes(node);
 if(!node.parent||h.length!==g.length||h.some((v,j)=>v!==g[j])||
    Math.abs(node.matrix.elements[12]-i*10)>1e-6||
    Math.abs(node.matrix.elements[1]-i%2)>1e-6)throw Error('placement '+i)
 });
 }""")
 points=t.evaluate('''()=>{
  dm.curView.zoomToFitDrawing();
  return [[1,21],[3,21],[9.5,22],[8,22]].map(([x,y])=>{
   const s=dm.curView.worldToScreen({x,y,z:0});
   const r=dm.curView.canvas.getBoundingClientRect();
   return [Math.round(s.x+r.left),Math.round(s.y+r.top)];
  })
 }''')
 t.wait_for_timeout(300)
 img=Image.open(BytesIO(t.screenshot())).convert('RGB')
 pixels=[img.getpixel(tuple(p)) for p in points]
 assert [g>60 and r<80 and b<80 for r,g,b in pixels]==[True,False,True,False],(points,pixels)
 t.click('#retry');done()
 assert t.evaluate('reads')==1
 t.click('#close')
 open_main(True)
 assert t.evaluate('instances.every(x=>!x.parent)&&dm.overlayIds.length===0&&reads===1')
 t.click('#refs');t.click('#retry');done()
 assert t.evaluate('reads')==2
 t.click('#close')
 t.evaluate("n=>sessionStorage.setItem('cad.pendingXref',JSON.stringify(['main.dxf',n]))",files[0].stat().st_size)
 t.reload()
 open_main()
 assert '주 도면만' in t.inner_text('#status') and t.evaluate('reads')==0
 t.click('#refs');t.click('#retry');done()
 assert t.evaluate("reads===1&&!sessionStorage.getItem('cad.pendingXref')")
 # Optional local DWG replaces the invalid reference without reloading base.
 import sys
 if len(sys.argv)>1:
  with t.expect_file_chooser() as chooser:t.click('#add')
  chooser.value.set_files(dict(name='other.dwg',mimeType='application/octet-stream',
                               buffer=Path(sys.argv[1]).read_bytes()))
  done()
  assert '13/13' in t.inner_text('#status') and t.evaluate('reads===1')
 assert t.evaluate("!localStorage.getItem('cad.xrefStage')")
 # Synthetic size boundary, not an architectural DWG decoding benchmark.
 if t.is_visible('#panel'):t.click('#close')
 with (root/'other.dwg').open('wb') as large:large.truncate(150*1024*1024)
 open_main()
 assert '대용량' in t.inner_text('#status') and '150.0 MB' in t.inner_text('#list')
 assert t.is_visible('#retry') and t.evaluate('reads===2')
 t.click('#retry');done()
 assert '읽기 실패' in t.inner_text('#list') and t.evaluate('reads===2')
 t.click('#close')
 (root/'other.dwg').write_bytes(b'invalid')
 t.evaluate("""()=>localStorage.setItem('cad.xrefStage',JSON.stringify({
   id:window.idStamp,time:Date.now(),phase:'도형 변환'
 }))""")
 t.reload()
 t.wait_for_function("document.querySelector('#status').textContent.includes('도형 변환')")
 open_main()
 assert '주 도면만' in t.inner_text('#status') and t.evaluate('reads')==0
 assert not errors,errors
 print('XREF shared geometry, transforms, cleanup, retry and recovery passed')
server.shutdown()
