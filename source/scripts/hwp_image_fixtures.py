"""Local-only HWP fixtures: official BinData flags, real raster data and vector headers."""
import argparse,hashlib,io,json,struct,subprocess,zlib
from pathlib import Path
import numpy as np,olefile
from PIL import Image,ImageDraw
p=argparse.ArgumentParser();p.add_argument('source',type=Path);p.add_argument('output',type=Path);a=p.parse_args();source=a.source.resolve();out=a.output.resolve();out.mkdir(parents=True,exist_ok=True)
assert hashlib.sha256(source.read_bytes()).hexdigest()=='6458ad26537739d68b93bf264c9d0c08b05b47e7fdff59b81f14586c31740ced'
cfb=olefile.OleFileIO(str(source));head=cfb.openstream('FileHeader').read();doc=zlib.decompress(cfb.openstream('DocInfo').read(),-15)
def deflate(b):
 c=zlib.compressobj(6,zlib.DEFLATED,-15);return c.compress(b)+c.flush()
def records(b):
 i=0
 while i<len(b):
  v=struct.unpack_from('<I',b,i)[0];i+=4;n=v>>20
  if n==0xfff:n=struct.unpack_from('<I',b,i)[0];i+=4
  assert i+n<=len(b);yield v&0xfffff,b[i:i+n];i+=n
 assert i==len(b)
def pack(v,b):return struct.pack('<I',v|(min(len(b),0xfff)<<20))+(struct.pack('<I',len(b)) if len(b)>=0xfff else b'')+b
original={}
for v,b in records(doc):
 if v&0x3ff==18:
  flag,id,n=struct.unpack_from('<HHH',b);assert flag==1 and len(b)==6+2*n;ext=b[6:].decode('utf-16le');original[id]=ext
assert original=={3:'jpg',1:'bmp',2:'bmp'}
rng=np.random.default_rng(20261230)
def raster(ext,w,h,rand=False,seed=1):
 if rand:im=Image.fromarray(rng.integers(0,256,(h,w,3),dtype=np.uint8))
 else:
  im=Image.new('RGB',(w,h),(230,230,230));d=ImageDraw.Draw(im);d.rectangle((0,0,w//2,h//2),fill=(255,0,0));d.rectangle((w//2,h//2,w-1,h-1),fill=(0,180,255));d.line((0,h-1,w-1,0),fill=(10,210,40),width=max(1,w//20))
 buf=io.BytesIO();im.save(buf,format={'jpg':'JPEG','png':'PNG','gif':'GIF','bmp':'BMP'}[ext],**({'quality':100,'subsampling':0} if ext=='jpg' else {}));data=buf.getvalue();assert Image.open(io.BytesIO(data)).size==(w,h);return data
def emf():
 # EMR_HEADER (108 bytes), a valid rectangle record, EMR_EOF.
 rect=struct.pack('<II4i',43,24,5,5,95,95);eof=struct.pack('<IIIII',14,20,0,0,20);h=bytearray(108)
 struct.pack_into('<II4i4iIIIIHHIII4i',h,0,1,108,0,0,100,100,0,0,2646,2646,0x464d4520,0x10000,108+len(rect)+len(eof),3,1,0,0,0,0,100,100,26,26)
 return bytes(h)+rect+eof
def wmf():
 # Placeable WMF plus standard metafile header, META_RECTANGLE and META_EOF.
 w=struct.pack('<I H hhhh H I',0x9ac6cdd7,0,0,0,100,100,1440,0);cs=0
 for x in struct.unpack('<10H',w):cs^=x
 rect=struct.pack('<IH4h',7,0x041b,95,95,5,5);eof=struct.pack('<IH',3,0);header=struct.pack('<HHHIHIH',1,9,0x300,9+7+3,0,7,0)
 return w+struct.pack('<H',cs)+header+rect+eof
# Each item: declared extension, actual image bytes, compression bits, stored compressed.
small={'jpg':raster('jpg',240,180),'png':raster('png',240,180),'gif':raster('gif',240,180),'bmp':raster('bmp',240,180)}
large_png=raster('png',3400,3400,True);large_bmp=raster('bmp',3200,3200,True);large_jpg=raster('jpg',2600,2600,True)
print('large bytes',len(large_png),len(large_bmp),len(large_jpg),flush=True)
def build(name,items,default=True):
 # Update only known DocInfo BinData metadata, FileHeader default bit, and
 # matching stream contents; preserve every other original byte stream.
 work=out/name;work.mkdir(exist_ok=True);plan=[];d=[]
 for v,b in records(doc):
  if v&0x3ff==18:
   flag,id,n=struct.unpack_from('<HHH',b);ext,data,mode,compressed=items[id];b=struct.pack('<HHH',1|mode,id,len(ext))+ext.encode('utf-16le');stored=deflate(data) if compressed else data;f=work/f'bin{id}';f.write_bytes(stored);plan.append({'old':f'BinData/BIN{id:04X}.{original[id]}','new':f'BinData/BIN{id:04X}.{ext}','file':str(f)})
  d.append(pack(v,b))
 raw=b''.join(d);f=work/'docinfo';f.write_bytes(deflate(raw) if default else raw);plan.append({'old':'DocInfo','new':'DocInfo','file':str(f)})
 if not default:
  h=bytearray(head);h[36]&=254;f=work/'header';f.write_bytes(h);plan.append({'old':'FileHeader','new':'FileHeader','file':str(f)})
  for x in cfb.listdir():
   if x[0]=='BodyText':f=work/x[-1];f.write_bytes(zlib.decompress(cfb.openstream(x).read(),-15));plan.append({'old':'/'.join(x),'new':'/'.join(x),'file':str(f)})
 dest=out/(name+'.hwp');jp=work/'plan.json';jp.write_text(json.dumps(plan))
 js="""import * as XLSX from 'xlsx';import fs from 'node:fs';const [s,p,d]=process.argv.slice(1),c=XLSX.CFB.read(fs.readFileSync(s),{type:'buffer'});for(const a of JSON.parse(fs.readFileSync(p))){let i=c.FullPaths.indexOf('Root Entry/'+a.old);if(i<0)throw Error(a.old);let e=c.FileIndex[i],data=fs.readFileSync(a.file);if(a.old!==a.new){c.FullPaths[i]='Root Entry/'+a.new;e.name=a.new.split('/').at(-1)}e.content=data;e.size=data.length;}fs.writeFileSync(d,XLSX.CFB.write(c,{type:'buffer'}));"""
 subprocess.run(['node','--input-type=module','-e',js,str(source),str(jp),str(dest)],cwd=Path(__file__).resolve().parents[1],check=True)
 # Independent parser verifies exact authored metadata, stream data and unchanged
 # untouched source streams. No padding-only fixtures.
 b=olefile.OleFileIO(str(dest));changes={tuple(x['old'].split('/')) for x in plan};assert all(b.openstream(x).read()==cfb.openstream(x).read() for x in map(tuple,cfb.listdir()) if x not in changes)
 for x in plan:assert b.openstream(x['new']).read()==Path(x['file']).read_bytes()
 for v,z in records(zlib.decompress(b.openstream('DocInfo').read(),-15) if default else b.openstream('DocInfo').read()):
  if v&0x3ff==18:
   fl,id,n=struct.unpack_from('<HHH',z);ext,data,mode,compressed=items[id];assert fl==1|mode and z[6:].decode('utf-16le')==ext
   stored=b.openstream(f'BinData/BIN{id:04X}.{ext}').read();assert (zlib.decompress(stored,-15) if compressed else stored)==data
 print(name,dest.stat().st_size,flush=True)
build('mixed-small',{1:('png',small['png'],0x20,False),2:('gif',small['gif'],0,True),3:('jpg',small['jpg'],0x10,True)})
build('default-raw',{1:('bmp',small['bmp'],0,False),2:('gif',small['gif'],0x10,True),3:('jpg',small['jpg'],0,False)},False)
build('mismatch',{1:('bmp',small['png'],0x10,False),2:('gif',small['gif'],0x20,True),3:('jpg',small['jpg'],0x20,False)})
build('mixed-large',{1:('png',large_png,0x20,False),2:('bmp',large_bmp,0,True),3:('jpg',large_jpg,0x20,False)})
build('unsupported-emf',{1:('emf',emf(),0x20,False),2:('bmp',small['bmp'],0,True),3:('jpg',small['jpg'],0,True)})
build('unsupported-wmf',{1:('wmf',wmf(),0x20,False),2:('bmp',small['bmp'],0,True),3:('jpg',small['jpg'],0,True)})
build('later-emf',{1:('png',large_png,0x20,False),2:('emf',emf(),0x10,True),3:('jpg',small['jpg'],0,True)})
build('corrupt',{1:('png',b'invalid compressed image',0x10,False),2:('bmp',small['bmp'],0,True),3:('jpg',small['jpg'],0,True)})
# Real BMP >64MiB with very small compressed size triggers the guard.
build('expand-limit',{1:('bmp',raster('bmp',4800,4800),0x10,True),2:('bmp',small['bmp'],0,True),3:('jpg',small['jpg'],0,True)})
