import ijson,collections,itertools,math,pathlib,decimal,sys
if len(sys.argv)!=3: raise SystemExit('Usage: compare_dwg_objects.py input.json output.json')
a,b=map(pathlib.Path,sys.argv[1:])
# Input/output object order is independently checked; original IDs/types unchanged.
def objs(p):
 with p.open('rb') as f:yield from ijson.items(f,'OBJECTS.item',use_float=False)
def eq(x,y):
 if x==y:return True
 if isinstance(x,(int,float,decimal.Decimal)) and isinstance(y,(int,float,decimal.Decimal)):return math.isclose(x,y,rel_tol=1e-12,abs_tol=1e-10)
 if isinstance(x,list) and isinstance(y,list):return len(x)==len(y) and all(eq(i,j) for i,j in zip(x,y))
 if isinstance(x,dict) and isinstance(y,dict):return set(x)==set(y) and all(eq(x[k],y[k]) for k in x)
 return False
changes=collections.Counter();types=collections.Counter();meta=collections.Counter();handles=0;n=0;extra=[];newids=[];badids=0
old,new=objs(a),objs(b)
for x,y in itertools.zip_longest(old,new):
 if x is None:extra.append(y);continue
 n+=1
 if not y:badids+=1;continue
 if x.get('handle')!=y.get('handle') or x.get('entity',x.get('object'))!=y.get('entity',y.get('object')):badids+=1
 else:handles+=1
 tp=x.get('entity',x.get('object'));types[tp]+=1
 for k in x.keys()|y.keys():
  if eq(x.get(k),y.get(k)):continue
  if k in {'size','bitsize'}:meta[k]+=1;continue
  if k in {'entries','entities'} and isinstance(x.get(k),list) and isinstance(y.get(k),list) and y[k][:len(x[k])]==x[k]:meta[(tp,k,'append-only')]+=1;continue
  if (tp=='BLOCK_HEADER' and k=='last_entity') or k=='next_entity':meta[(tp,k)]+=1;continue
  if tp in ('TEXT','ATTDEF','ATTRIB') and x.get('horiz_alignment',0)==0 and x.get('vert_alignment',0)==0 and k in {'alignment_pt','dataflags'} and x.get('alignment_pt') is None and y.get('alignment_pt') in ([0,0],None):meta[(tp,k,'default alignment')]+=1;continue
  changes[(tp,k)]+=1
 if n%100000==0:print('compare',n,'matching IDs',handles,'semantic changed fields',sum(changes.values()),flush=True)
print('original objects',n,'matching IDs and types',handles,'mismatches',badids,'added',len(extra),'types added',[(o.get('entity',o.get('object')),o.get('handle'),o.get('layer'),o.get('text_value'),o.get('name')) for o in extra],flush=True)
print('storage/link amendments',meta,flush=True);print('other field changes',changes,flush=True);print('entity classes',len(types),flush=True)
assert not badids and len(extra)==3 and any(o.get('text_value')=='ARCH_NOTE_TEST_1234 - 한글검토' for o in extra)
assert not changes, "Unexpected original object fields changed"
