from pathlib import Path
import subprocess,json,collections,hashlib,time,os
R=Path(__file__).resolve().parent; S=R/'libredwg-0.15'; OUT=R/'results';OUT.mkdir(exist_ok=True)
def run(name,cmd):
 with (OUT/(name+'.stdout')).open('w') as o,(OUT/(name+'.stderr')).open('w') as e:
  p=subprocess.run([str(x) for x in cmd],stdout=o,stderr=e,cwd=OUT,timeout=180)
 return p.returncode
def getobjects(p):
 data=json.loads(p.read_text());objs=data['OBJECTS']; return {tuple(o['handle'])[2]:o for o in objs if isinstance(o,dict) and 'handle' in o},data
for version in ('2000','2004','2007','2010','2013','2018','dynblocks'):
 x='2018' if version=='dynblocks' else version; src=S/'test/test-data'/('2018/Dynblocks.dwg' if version=='dynblocks' else f'example_{x}.dwg'); src=src.resolve(); original_hash=hashlib.sha256(src.read_bytes()).hexdigest(); output=OUT/f'{version}-markup.dwg'; base=OUT/f'{version}-rewrite.dwg'; spec=OUT/f'{version}.add'; spec.write_text(f'readdwg "{src}"\nlwpolyline 4 ((918293 918294) (918295 918297) (918301 918304) (918309 918310))\ntext "ARCH_NOTE_TEST_1234" (918300 918300 0) 2.5\n');
 print('\nCASE',version,'original',src.read_bytes()[:6].decode(),src.stat().st_size,flush=True)
 try:
  for label,path,cmd in [('rewrite',base,[S/'programs/dwgrewrite','-a',f'r{x}','-o',base,src]),('markup',output,[S/'examples/dwgadd','-a',f'r{x}','-o',output,spec])]:
   if path.exists():path.unlink()
   rc=run(f'{version}-{label}',cmd);print(label,'rc',rc,'bytes',path.stat().st_size if path.exists() else 0,'header',path.open('rb').read(6) if path.exists() else None,flush=True)
  decoded={}
  for label,path in [('original',src),('rewrite',base),('markup',output)]:
   if not path.exists():continue
   dest=OUT/f'{version}-{label}.json';rc=run(f'{version}-{label}-read',[S/'programs/dwgread','-O','JSON','-o',dest,path]);print('decode',label,rc,dest.stat().st_size if dest.exists() else 0,flush=True)
   if dest.exists():decoded[label]=getobjects(dest)
  if 'original' not in decoded:continue
  orig,origdoc=decoded['original']; print('original handles',len(orig),'sample keys',list(next(iter(orig.values())).keys())[:30],flush=True)
  for label in ['rewrite','markup']:
   if label not in decoded:continue
   other,_=decoded[label];missing=orig.keys()-other.keys();added=other.keys()-orig.keys();common=orig.keys()&other.keys();typechanges=[h for h in common if orig[h].get('object',orig[h].get('entity'))!=other[h].get('object',other[h].get('entity'))];differences=collections.Counter(k for h in common for k in set(orig[h])|set(other[h]) if orig[h].get(k)!=other[h].get(k));
   print(label,'original',len(orig),'output',len(other),'missing',len(missing),'added',len(added),'typechanges',len(typechanges),'fields',differences.most_common(25),'added objects',[(other[h].get('entity',other[h].get('object')),h) for h in sorted(added)[:10]],flush=True)
   if label=='markup':
    print('contains expected label', any('ARCH_NOTE_TEST_1234' in str(other[h]) for h in added),flush=True)
  assert hashlib.sha256(src.read_bytes()).hexdigest()==original_hash
 except Exception as e:print('ERROR',type(e).__name__,str(e),flush=True)
