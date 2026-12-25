"""Pixel-level rendering regression through production file-open UI.
Optional public HWP fixtures passed by filename; never copied into dist.
Tests dark/light antialias continuity, unaltered image pixels, PPT content,
XLSX colors and HWP source geometry; separate test covers export.
"""
import os,sys,hashlib,base64
from io import BytesIO
from pathlib import Path
from tempfile import TemporaryDirectory
from threading import Thread
from functools import partial
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from playwright.sync_api import sync_playwright
import fitz,openpyxl,numpy as np,xlwt
from PIL import Image,ImageDraw
from pptx import Presentation
from pptx.util import Inches,Pt
from pptx.dml.color import RGBColor
from pptx.enum.shapes import MSO_SHAPE
from openpyxl.styles import Font,PatternFill,Border,Side,Alignment
from ui_helpers import toggle_markup
fixture=TemporaryDirectory();root=Path(fixture.name)
outdir=Path(os.getenv('ARCH_TEST_ARTIFACTS',str(root)));outdir.mkdir(exist_ok=True,parents=True)
p=root/'color.pdf'
photo=Image.new('RGB',(160,80));d=ImageDraw.Draw(photo)
for i in range(16):
 d.rectangle((i*10,0,i*10+9,40),fill=(i*17,)*3);d.rectangle((i*10,41,i*10+9,79),fill=(i*17,255-i*17,80))
buf=BytesIO();photo.save(buf,format='PNG')
pdf=fitz.open()
for i in range(2):
 pg=pdf.new_page(width=595,height=842);pg.insert_text((55,90),'Red text | RGB anti-alias',fontsize=23,color=(1,0,0));pg.insert_text((55,130),'Black text',fontsize=22);pg.insert_text((55,170),'Blue text',fontsize=22,color=(0,0,1));pg.insert_image(fitz.Rect(72,230,392,390),stream=buf.getvalue())
 if i:pg.set_rotation(90)
pdf.save(p)
w=openpyxl.Workbook();s=w.active;s.title='Area';s.column_dimensions['A'].width=20;s.column_dimensions['B'].width=20;s.row_dimensions[1].height=36
s['A1']='RED TEXT';s['A1'].font=Font(name='Arial',size=20,bold=True,color='FFFF0000');s['A1'].alignment=Alignment(horizontal='center',vertical='center')
s['B1']='BLUE FILL';s['B1'].fill=PatternFill('solid',fgColor='FF66CCFF')
s['A2']=25.4;s['A2'].number_format='0.00';s['A2'].border=Border(bottom=Side(style='thick',color='FF008800'))
s.merge_cells('A3:B3');s['A3']='Merged cell';s['A3'].alignment=Alignment(horizontal='center');w.save(root/'style.xlsx')
legacy=xlwt.Workbook();legacy.set_colour_RGB(0x21,102,204,255);legacy.set_colour_RGB(0x22,0,136,0)
ls=legacy.add_sheet('Area');ls.col(0).width=20*256;ls.col(1).width=20*256;ls.row(0).height=720
font=xlwt.Font();font.name='Arial';font.height=400;font.bold=True;font.colour_index=10
alignment=xlwt.Alignment();alignment.horz=xlwt.Alignment.HORZ_CENTER;alignment.vert=xlwt.Alignment.VERT_CENTER
style=xlwt.XFStyle();style.font=font;style.alignment=alignment;ls.write(0,0,'RED TEXT',style)
fill=xlwt.Pattern();fill.pattern=xlwt.Pattern.SOLID_PATTERN;fill.pattern_fore_colour=0x21;style=xlwt.XFStyle();style.pattern=fill;ls.write(0,1,'BLUE FILL',style)
border=xlwt.Borders();border.bottom=xlwt.Borders.THICK;border.bottom_colour=0x22;style=xlwt.XFStyle();style.borders=border;style.num_format_str='0.00';ls.write(1,0,25.4,style)
ls.write_merge(2,2,0,1,'Merged cell');legacy.save(str(root/'style.xls'))
prs=Presentation();prs.slide_width=Inches(10);prs.slide_height=Inches(7.5)
for i in range(2):
 sl=prs.slides.add_slide(prs.slide_layouts[6])
 sl.background.fill.solid();sl.background.fill.fore_color.rgb=RGBColor(255,255,255)
 for x,y,c in [(0,0,(255,0,0)),(9,6.5,(0,0,255))]:
  sh=sl.shapes.add_shape(MSO_SHAPE.RECTANGLE,Inches(x),Inches(y),Inches(1),Inches(1));sh.fill.solid();sh.fill.fore_color.rgb=RGBColor(*c);sh.line.fill.background()
 text=sl.shapes.add_textbox(Inches(2),Inches(2),Inches(7),Inches(1)).text_frame.paragraphs[0].add_run();text.text='SLIDE '+str(i+1);text.font.size=Pt(32);text.font.color.rgb=RGBColor(0,128,0)
prs.save(root/'color.pptx')
server=ThreadingHTTPServer(('127.0.0.1',0),partial(SimpleHTTPRequestHandler,directory=str(Path(__file__).resolve().parents[1]/'dist')));Thread(target=server.serve_forever,daemon=True).start()
engine=os.environ.get('BROWSER_ENGINE','chromium')
def pixels(page):
 uri=page.locator('.document-image').evaluate("c=>c.toDataURL('image/png')")
 return np.array(Image.open(BytesIO(base64.b64decode(uri.split(',',1)[1]))).convert('RGB'),dtype=np.int16)
def exact_transform(rgb):
 hi=rgb.max(axis=2);lo=rgb.min(axis=2);neutral=np.floor((lo.astype(float)*32+(255-hi)*226)/255+.5).astype(np.int16)
 return neutral[:,:,None]+rgb-lo[:,:,None]
def save(arr,name):Image.fromarray(arr.astype('uint8')).save(outdir/(engine+'-'+name+'.png'))
def red_edge_mask(a):
 r,g,b=a[:,:,0],a[:,:,1],a[:,:,2]
 return (r>=245)&(g>20)&(g<235)&(abs(g-b)<=3)&(r-g>20)
def check_red_dark(dark,light,label):
 edge=red_edge_mask(light)
 assert int(edge.sum())>25,(label,'missing red antialias edges',int(edge.sum()))
 expected=exact_transform(light)
 equal=(np.abs(dark-expected).max(axis=2)<=1)&edge
 assert equal.sum()>edge.sum()*.96,(label,'red edge is not continuous',int(equal.sum()),int(edge.sum()))
 # Verify previously pale red edges do not remain a halo.
 pale=edge&(light[:,:,1]>180)
 assert pale.sum()>10 and np.median(dark[:,:,1][pale])<45,(label,'white halo remains')
 print(engine,label,'PASS red-edge pixels',int(equal.sum()),'/',int(edge.sum()),flush=True)
def source_hash(path):return hashlib.sha256(path.read_bytes()).hexdigest()
with sync_playwright() as pw:
 b=pw.webkit.launch(headless=True) if engine=='webkit' else pw.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH','/tmp/chromium'),args=['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader'])
 t=b.new_page(viewport={'width':1024,'height':1366},device_scale_factor=2,has_touch=True,accept_downloads=True)
 errs=[];t.on('pageerror',lambda e:errs.append(str(e)));t.on('dialog',lambda d:d.accept('확인') if d.type=='prompt' else d.accept())
 t.goto(f'http://127.0.0.1:{server.server_port}');t.wait_for_function("document.documentElement.classList.contains('startup-ready')")
 def open_file(path):
  original=source_hash(path);t.set_input_files('#file',str(path));t.wait_for_function("document.getElementById('loading').hidden",timeout=90000)
  assert '문서 열기 완료' in t.inner_text('#status'),t.inner_text('#status');assert source_hash(path)==original
  assert t.locator('.docpage').is_visible() and t.locator('#themeDoc').inner_text()=='☼'
  canvas=t.locator('.document-image').evaluate("c=>[c.width,c.height]");assert np.prod(canvas)<=6000000,(path,canvas)
  assert t.locator('#documents').evaluate("e=>getComputedStyle(e).backgroundColor")=='rgb(22, 22, 22)'
 def toggled(label):
  dark=pixels(t);t.click('#themeDoc');light=pixels(t)
  save(dark,label+'-dark');save(light,label+'-light');return dark,light
 open_file(p);dark,light=toggled('pdf')
 check_red_dark(dark,light,'PDF')
 # Embedded image interior is unchanged, including pure black/white pixels.
 h,ww=light.shape[:2];x0,x1=int(82/595*ww),int(382/595*ww);y0,y1=int(240/842*h),int(380/842*h)
 assert np.array_equal(dark[y0:y1,x0:x1],light[y0:y1,x0:x1]),'PDF image pixels altered'
 t.click('#themeDoc');assert np.array_equal(dark,pixels(t))
 t.click('[data-command=next]');t.wait_for_function("document.querySelector('[data-page]').textContent.includes('2 / 2')")
 rd,rl=toggled('pdf-rotated');assert rd.shape[1]>rd.shape[0]
 # Page rotated 90°: original image interior maps x=842-y, y=x.
 h,ww=rl.shape[:2];x0,x1=int((842-380)/842*ww),int((842-240)/842*ww);y0,y1=int(82/595*h),int(382/595*h)
 assert np.array_equal(rd[y0:y1,x0:x1],rl[y0:y1,x0:x1]),'Rotated PDF image pixels altered'
 print(engine,'PDF image and rotation PASS',flush=True)
 open_file(root/'style.xlsx');dark,light=toggled('xlsx')
 check_red_dark(dark,light,'XLSX')
 assert (np.abs(light-np.array([102,204,255])).max(axis=2)<=1).sum()>200,'XLSX original fill missing'
 assert (np.abs(light-np.array([0,136,0])).max(axis=2)<=1).sum()>10,'XLSX colored border missing'
 print(engine,'XLSX styled fill/font/border PASS',flush=True)
 open_file(root/'style.xls');dark,light=toggled('xls');check_red_dark(dark,light,'XLS')
 assert (np.abs(light-np.array([102,204,255])).max(axis=2)<=1).sum()>200,'XLS custom palette fill missing'
 assert (np.abs(light-np.array([0,136,0])).max(axis=2)<=1).sum()>10,'XLS custom palette border missing'
 print(engine,'XLS styled palette/font/border PASS',flush=True)
 open_file(root/'color.pptx');dark,light=toggled('pptx')
 assert np.array_equal(dark,light),'PPTX slide color changed with UI mode'
 h,ww=light.shape[:2];assert abs(ww/h-4/3)<.01
 assert np.array_equal(light[int(h*.06),int(ww*.05)],[255,0,0]),'PPT top-left content missing'
 assert np.array_equal(light[int(h*.94),int(ww*.95)],[0,0,255]),'PPT bottom-right content missing'
 print(engine,'PPTX original colors and full slide PASS',flush=True)
 for path in map(Path,sys.argv[1:]):
  open_file(path);dark,light=toggled('hwp-'+path.stem)
  # HWP page outer dimensions equal the library's declared paper dimensions.
  geom=t.evaluate("""()=>{const e=document.querySelector('.doc-staging.hwp-staging [data-page-number]:not(.hwpjs-observer)'),r=e.getBoundingClientRect(),s=getComputedStyle(e);return [r.width,r.height,parseFloat(s.width),parseFloat(s.height),s.boxSizing]}""")
  assert geom[4]=='border-box' and abs(geom[0]-geom[2])<1 and abs(geom[1]-geom[3])<1,geom
  h,ww=light.shape[:2];assert abs(ww/h-geom[0]/geom[1])<.01
  # Reproduce red HWP text by setting the color in one actual next-page HWP
  # rendering glyph node (without changing the fixture bytes or format parser).
  if int(t.locator('[data-page]').inner_text().rsplit('/',1)[1])>1:
   t.evaluate("""()=>{const p=document.querySelector('.doc-staging.hwp-staging [data-page-number="1"]:not(.hwpjs-observer)');const e=[...p.querySelectorAll('div')].find(e=>e.style.fontSize&&e.childElementCount===0&&e.textContent.trim().length>6);e.style.color='rgb(255,0,0)';e.textContent='붉은 글자 경계 확인 RED TEXT';}""")
   t.click('#themeDoc');t.click('[data-command=next]');t.wait_for_function("document.querySelector('[data-page]').textContent.includes('2 / ')")
   dark,light=toggled('hwp-red-'+path.stem);check_red_dark(dark,light,'HWP')
  print(engine,'HWP geometry PASS',path.name,geom,flush=True)
 assert not errs,errs
 b.close()
server.shutdown()
