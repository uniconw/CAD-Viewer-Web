"""Generate real image-heavy document fixtures locally; never commit binaries.
Optional public HWP fixture SHA-256 pinned in release_check.py.
"""
import argparse,hashlib,io,random,string,subprocess,zlib
from pathlib import Path
import fitz,numpy as np,openpyxl
from PIL import Image
from pptx import Presentation
from pptx.util import Inches
from openpyxl.drawing.image import Image as XLImage
parser=argparse.ArgumentParser();parser.add_argument('output',type=Path);parser.add_argument('--hwp',type=Path);parser.add_argument('--xls',action='store_true');args=parser.parse_args()
root=args.output.resolve();root.mkdir(parents=True,exist_ok=True)
rng=np.random.default_rng(20261229);files=[]
for i in range(10):
 name=root/f'image-{i}.png';Image.fromarray(rng.integers(0,256,(1800,1800,3),dtype=np.uint8)).save(name,compress_level=1);files.append(name)
pdf=fitz.open()
for i,name in enumerate(files):
 p=pdf.new_page(width=595,height=842);p.insert_text((30,40),f'PAGE {i+1} ARCH NOTE LARGE DOCUMENT');p.insert_image(fitz.Rect(40,90,555,605),filename=str(name))
pdf.save(root/'large.pdf',deflate=True);pdf.close()
prs=Presentation()
for i,name in enumerate(files):
 slide=prs.slides.add_slide(prs.slide_layouts[6]);slide.shapes.add_textbox(Inches(.3),Inches(.2),Inches(8),Inches(.4)).text=f'SLIDE {i+1}'
 slide.shapes.add_picture(str(name),Inches(1.5),Inches(1),height=Inches(5))
prs.save(root/'large.pptx')
wb=openpyxl.Workbook()
for i,name in enumerate(files):
 ws=wb.active if i==0 else wb.create_sheet();ws.title=f'Sheet{i+1}';ws['A1']=f'SHEET {i+1} - ARCH NOTE';ws['A2']=i;ws.add_image(XLImage(str(name)),'D4')
wb.save(root/'large.xlsx')
if args.xls:
 import xlwt
 r=random.Random(20261230);book=xlwt.Workbook()
 for n in range(10):
  sheet=book.add_sheet(f'Sheet{n+1}')
  for row in range(1000):
   for col in range(5):sheet.write(row,col,f'R{row}C{col} '+''.join(r.choices(string.ascii_letters+string.digits,k=1880)))
 book.save(str(root/'large.xls'))
if args.hwp:
 import olefile
 small=args.hwp.resolve();assert hashlib.sha256(small.read_bytes()).hexdigest()=='6458ad26537739d68b93bf264c9d0c08b05b47e7fdff59b81f14586c31740ced'
 r=np.random.default_rng(20261230)
 for i in range(1,4):
  buf=io.BytesIO();Image.fromarray(r.integers(0,256,(3260,3260,3),dtype=np.uint8)).save(buf,format='BMP')
  co=zlib.compressobj(6,zlib.DEFLATED,-15);(root/f'replacement{i}.bmp.deflate').write_bytes(co.compress(buf.getvalue())+co.flush())
 js="""import fs from 'node:fs';import * as XLSX from 'xlsx';import path from 'node:path';
 const [source,dest]=process.argv.slice(1),cfb=XLSX.CFB.read(fs.readFileSync(source),{type:'buffer'});
 for(let i=1;i<=3;i++){const n='BIN000'+i+'.bmp',index=cfb.FullPaths.findIndex(x=>x.endsWith('/BinData/'+n));if(index<0)throw Error(n);const data=fs.readFileSync(path.join(dest,'replacement'+i+'.bmp.deflate'));cfb.FileIndex[index].content=data;cfb.FileIndex[index].size=data.length}
 fs.writeFileSync(path.join(dest,'large.hwp'),XLSX.CFB.write(cfb,{type:'buffer'}));"""
 subprocess.run(['node','--input-type=module','-e',js,str(small),str(root)],cwd=Path(__file__).resolve().parents[1],check=True)
 a=olefile.OleFileIO(str(small));b=olefile.OleFileIO(str(root/'large.hwp'));ap=set(map(tuple,a.listdir()));bp=set(map(tuple,b.listdir()))
 assert bp==ap or (bp-ap=={('\x01Sh33tJ5',)} and not ap-bp);assert len(b.listdir())==len(bp)
 for x in ap:
  if x in [('BinData',f'BIN000{i}.bmp') for i in (1,2,3)]:
   img=Image.open(io.BytesIO(zlib.decompress(b.openstream(x).read(),-15)));assert img.size==(3260,3260)
  else:assert a.openstream(x).read()==b.openstream(x).read()
for p in root.glob('large.*'):print(p.name,p.stat().st_size)
