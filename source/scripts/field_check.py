from ui_helpers import toggle_markup
import ezdxf
from datetime import datetime, timezone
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

d=ezdxf.new()
d.styles.add_shx('ltypeshp.shx')
d.styles.add_shx('custom.shx')
d.styles.add('한글',font='malgun.ttf')
for name in ['GAS','MISSING']:
 d.linetypes.add(name,pattern='A,.5,-.2,["GAS",Standard,S=.1,R=20,X=-.1,Y=-.05],-.25',length=.95)
for tag in d.linetypes.get('MISSING').pattern_tags.tags:
 if tag.code==340:
  tags=d.linetypes.get('MISSING').pattern_tags.tags
  tags[tags.index(tag)]=type(tag)(340,'FFFFFF')
m=d.modelspace()
m.add_line((0,0),(100,100))
d.add_xref_def(r'C:\plans\BASE.dxf','alias')
m.add_blockref('alias',(50,30),dxfattribs={'rotation':90,'xscale':2,'yscale':2})
d.saveas(root/'main.dxf')
d=ezdxf.new()
d.modelspace().add_line((0,0),(15,0),dxfattribs={'color':1})
d.saveas(root/'base.dxf')
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=__import__('os').environ.get('CHROMIUM_PATH') or which('chromium'),args=['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader'])
 t=b.new_page(has_touch=True,timezone_id='Asia/Seoul')
 # January 2 on the device and January 1 in UTC.
 t.clock.set_fixed_time(datetime(2026,1,1,16,tzinfo=timezone.utc))
 t.on('pageerror',lambda e:print(e))
 t.on('console',lambda e:print(e.text[:150]) if e.type=='error' else None)
 t.goto(f'http://127.0.0.1:{server.server_port}')
 def check():
  t.wait_for_selector('#open:enabled',timeout=30000)
  t.wait_for_timeout(800)
  print(t.inner_text('#status'),t.locator('#list').text_content())
 t.set_input_files('#file',[root/'main.dxf',root/'base.dxf'])
 t.click('#list button:first-child')
 check()
 t.on("dialog",lambda e:e.accept("수정 확인") if e.type=='prompt' else e.accept())
 toggle_markup(t)
 t.locator('[data-tool=pen]').evaluate('e=>e.click()')
 t.evaluate("""()=>{
  window.leaks=[];
  for(const type of ['pointerdown','mousedown','mousemove','mouseup','pointerup','click','touchstart']){
   document.addEventListener(type,e=>{
    if(e.target.closest('canvas'))window.leaks.push(type);
   },true);
  }
 }""")
 cdp=t.context.new_cdp_session(t)
 def pen(event,x,y):
  cdp.send('Input.dispatchMouseEvent',dict(type=event,x=x,y=y,pointerType='pen',
   button='left',buttons=0 if event=='mouseReleased' else 1,clickCount=1))
 pen('mousePressed',640,360)
 pen('mouseMoved',670,390)
 t.evaluate("""document.querySelector('#ink').dispatchEvent(new PointerEvent('pointercancel',{pointerId:9999}))""")
 pen('mouseReleased',700,415)
 assert '1개' in t.inner_text('#status')
 assert t.evaluate('window.leaks')==[]
 t.click('#undo')
 toggle_markup(t)
 t.mouse.move(640,360)
 assert 'mousemove' in t.evaluate('window.leaks')
 toggle_markup(t)
 assert not t.locator('#restore,[data-tool=pan],[data-tool=text]').count()
 for i,k in enumerate(['pen','cloud','leader','dim','arrow']):
  t.locator('[data-tool='+k+']').evaluate('e=>e.click()')
  t.mouse.move(510,240+40*i)
  t.mouse.down()
  t.mouse.move(720,260+40*i,steps=4)
  t.mouse.up()
 assert '5개' in t.inner_text('#status')
 t.locator('[data-tool=erase]').evaluate('e=>e.click()')
 t.mouse.move(615,220);t.mouse.down();t.mouse.move(615,260);t.mouse.up()
 assert '6개' in t.inner_text('#status'), t.inner_text('#status')
 t.click('#undo');t.click('#redo')
 assert '6개' in t.inner_text('#status'), t.inner_text('#status')
 t.click('#undo')
 t.locator('[data-tool=lasso]').evaluate('e=>e.click()')
 t.mouse.move(490,220);t.mouse.down()
 for x,y in [(750,220),(750,268),(490,268),(490,220)]:t.mouse.move(x,y)
 t.mouse.up()
 assert '1개 선택' in t.inner_text('#status'),t.inner_text('#status')
 t.mouse.move(610,245);t.mouse.down();t.mouse.move(650,200);t.mouse.up()
 t.click('#duplicate')
 assert '6개' in t.inner_text('#status'), t.inner_text('#status')
 t.click('#remove')
 t.click('#undo');t.click('#undo');t.click('#undo')
 assert '5개' in t.inner_text('#status')
 def touch(kind,*xs):
  cdp.send('Input.dispatchTouchEvent',dict(type='touch'+kind,touchPoints=[dict(x=x,y=350,id=i+1) for i,x in enumerate(xs)]))
  t.wait_for_timeout(180)
 def bounds():
  return t.evaluate("""()=>{
   const c=document.querySelector('#ink'),p=c.getContext('2d').getImageData(0,0,c.width,c.height).data;
   let lo=c.width,hi=0;
   for(let i=3;i<p.length;i+=4)if(p[i]){const x=(i>>2)%c.width;lo=Math.min(lo,x);hi=Math.max(hi,x);}
   return [lo,hi-lo];
  }""")
 x,w=bounds()
 # Simulate Safari's independent gesture stream without touch movement.
 def native(scale):
  t.evaluate("""scale=>{
   for(const [type,s] of [['gesturestart',1],['gesturechange',scale],['gestureend',scale]]){
    const e=new Event(type,{bubbles:true,cancelable:true});
    Object.defineProperty(e,'scale',{value:s});
    document.querySelector('#ink').dispatchEvent(e);
   }
  }""",scale)
  t.wait_for_timeout(300)
 native(1.4)
 assert abs(bounds()[1]-1.4*w)<6
 native(1/1.4)
 assert abs(bounds()[1]-w)<5
 t.click('#zoomIn');t.wait_for_timeout(300)
 assert abs(bounds()[1]-1.4*w)<6
 t.click('#zoomOut');t.wait_for_timeout(300)
 assert abs(bounds()[1]-w)<5
 x,w=bounds()
 touch('Start',600);touch('Move',650);touch('End')
 print('pan',x,w,bounds())
 assert abs(bounds()[0]-x-50)<4
 touch('Start',500,700);touch('Move',450,750);touch('End')
 print('pinch',bounds())
 assert bounds()[1]>w*1.3
 touch('Start',450,750);touch('Move',500,700);touch('End')
 t.wait_for_timeout(500)
 print('zoom out',bounds())
 assert abs(bounds()[1]-w)<5
 # Add a second finger during an active drag, then lift it.
 touch('Start',500);touch('Start',500,700)
 touch('Move',450,750);touch('End')
 assert bounds()[1]>w*1.3
 assert '5개' in t.inner_text('#status')
 toggle_markup(t)
 t.mouse.move(640,360)
 t.mouse.wheel(0,-120)
 t.wait_for_timeout(600)
 assert t.locator('[data-export]').evaluate_all('els=>els.map(e=>e.dataset.export)')==['dwg','dxf','pdf']
 for k in ['dxf','pdf']:
  t.click('#save')
  expected_name='(iPad)main(2026.01.02)'
  assert t.input_value('#filename')==expected_name
  t.click('[data-export='+k+']')
  with t.expect_download(timeout=30000) as dl:t.click('#downloadFile')
  assert dl.value.suggested_filename==expected_name+'.'+k
  dl.value.save_as(root/('field.'+k))
 assert (root/'field.pdf').read_bytes().startswith(b'%PDF-')
 lines=(root/'field.dxf').read_text().splitlines()
 assert lines[lines.index('$LWDISPLAY')+1].strip()=='290'
 # Inspect the raw export before ezdxf can repair missing objects.
 assert lines[lines.index('$PSTYLEMODE')+1:lines.index('$PSTYLEMODE')+3]==['290','1']
 records=[]
 for code,value in zip(lines[::2],lines[1::2]):
  if code=='0': records.append([value,{}])
  else: records[-1][1].setdefault(code,[]).append(value)
 shapes=[t for k,t in records if k=='STYLE' and int(t['70'][0]) & 1]
 assert len(shapes)==2 and all(t['2']==[''] for t in shapes)
 assert {t['3'][0] for t in shapes}=={'ltypeshp.shx','custom.shx'}
 layers=[tags for kind,tags in records if kind=='LAYER']
 assert any(t['2']==['FIELD-MARKUP'] for t in layers)
 root_dict=next(t for k,t in records if k=='DICTIONARY' and 'ACAD_PLOTSTYLENAME' in t.get('3',[]))
 handle=root_dict['350'][root_dict['3'].index('ACAD_PLOTSTYLENAME')]
 styles=next(t for k,t in records if k=='ACDBDICTIONARYWDFLT' and t['5']==[handle])
 assert styles['330']==root_dict['5'] and styles['3']==['Normal']
 assert styles['340']==styles['350']
 assert any(k=='ACDBPLACEHOLDER' and t['5']==styles['340'] and t['330']==[handle] for k,t in records)
 assert all(t.get('390')==styles['340'] for t in layers)
 print('Verified plot style references',len(layers))
 d=ezdxf.readfile(root/'field.dxf')
 assert len(d.modelspace().query('*[layer=="FIELD-MARKUP"]'))==12
 assert any(e.dxf.text=='수정 확인' for e in d.modelspace().query('TEXT'))
 dimlabels=[e for e in d.modelspace().query('TEXT[layer=="FIELD-MARKUP"]') if e.dxf.text.replace('.','',1).isdigit()]
 assert len(dimlabels)==1 and dimlabels[0].dxf.halign==1
 print('Centered fallback export', dimlabels[0].dxf.align_point,dimlabels[0].dxf.rotation)
 audit=d.audit()
 assert len(d.modelspace())==14 and not audit.errors and not audit.fixes, [e.message for e in audit.fixes[:5]]
 assert '$CMLEADERSTYLE' not in lines and '$HPCOLOR' not in lines
 for name in ('GAS','MISSING'):
  tags=d.linetypes.get(name).pattern_tags.tags
  print(name,tags)
  assert any(tag.code==75 for tag in tags)==(name=='GAS')
  if name=='MISSING':assert not any(tag.code==74 and tag.value for tag in tags)
 t.evaluate("""()=>{
  navigator.canShare=()=>true;
  navigator.share=async({files})=>{window.shared=files[0].name};
 }""")
 t.click('#save');t.fill('#filename','검토');t.click('[data-export=pdf]');t.click('#shareFile')
 assert t.evaluate('window.shared')=='검토.pdf'
 t.evaluate("()=>{delete navigator.share; delete navigator.canShare}")
 # On a valid DXF, compare world coordinates before and after navigation
 # and a second save. Nothing outside the new layer should be rebuilt.
 t.set_input_files('#file',root/'base.dxf')
 check()
 toggle_markup(t)
 t.mouse.move(570,350);t.mouse.down();t.mouse.move(690,380,steps=3);t.mouse.up()
 def save_paths(n):
  print(t.inner_text("#status"),t.evaluate("document.elementFromPoint(620,350).id"),t.get_attribute("#field","aria-pressed"))
  t.click('#save')
  t.click('[data-export=dxf]')
  with t.expect_download() as dl:t.click('#downloadFile')
  dst=root/f'round{n}.dxf'
  dl.value.save_as(dst)
  doc=ezdxf.readfile(dst)
  audit=doc.audit()
  assert not audit.errors and not audit.fixes
  assert len(doc.modelspace().query('LINE'))==1
  print([(e.dxftype(),e.dxf.layer) for e in doc.modelspace()])
  paths=doc.modelspace().query('LWPOLYLINE[layer=="FIELD-MARKUP"]')
  return [list(line.get_points('xy')) for line in paths]
 first=save_paths(1)
 assert len(first)==1
 touch('Start',500,700);touch('Move',440,760);touch('End')
 assert first==save_paths(2)
 t.set_input_files('#file',root/'round2.dxf')
 check()
 toggle_markup(t)
 t.mouse.move(600,320);t.mouse.down();t.mouse.move(700,360,steps=3);t.mouse.up()
 again=save_paths(3)
 assert len(again)==2 and again[0]==first[0]
 print('Preserved original line and stroke coordinates after pinch, reopen and re-export')
 for w,h in [(960,1280),(1280,960),(390,820)]:
  t.set_viewport_size(dict(width=w,height=h))
  t.wait_for_timeout(150)
  box=t.locator('#bar').bounding_box()
  assert box['x']>=0 and box['x']+box['width']<=w and box['y']<h/2
  assert t.locator('#bar').evaluate('e=>e.scrollWidth<=e.clientWidth')
 t.set_viewport_size(dict(width=1280,height=720))
 t.wait_for_timeout(500)
 t.locator('[data-tool=fountain]').evaluate('e=>e.click()');t.locator('[data-color="#57aaff"]').evaluate('e=>e.click()')
 pen('mousePressed',400,300)
 for x in range(410,550,10):pen('mouseMoved',x,300)
 pen('mouseReleased',550,380)
 t.locator('[data-tool=highlight]').evaluate('e=>e.click()')
 t.mouse.move(350,440);t.mouse.down();t.mouse.move(600,440,steps=6);t.mouse.up()
 t.locator('[data-tool=erase]').evaluate('e=>e.click()')
 t.mouse.move(480,260);t.mouse.down();t.mouse.move(480,470);t.mouse.up()
 result=save_paths(4)
 assert len(result)==6,len(result)
 doc=ezdxf.readfile(root/'round4.dxf')
 assert sum(e.rgb==(87,170,255) for e in doc.modelspace())==4
 print('Toolbar layout, partial erasure and blue DXF strokes passed')
server.shutdown()
