// Every committed visual mark must contribute all of its native DWG primitives.
// Never silently skip a malformed mark, path, label, unsupported kind or cap.
const expected={pen:[1,false],cloud:[1,false],arrow:[2,false],leader:[3,true],dim:[3,true],label:[0,true]};
const number=v=>typeof v==='number'&&Number.isFinite(v)&&Math.abs(v)<1e12;
const fail=(i,s)=>{throw Error('DWG 필기 '+(i+1)+'번째 · '+s+' · 원본과 필기를 보존합니다.');};
const validPoint=p=>p&&number(p.x)&&number(p.y);
const bytes=s=>new TextEncoder().encode(s).length;
export function buildNativeDwgMarkupPlan(marks,geometry,textBaseline){
 if(!Array.isArray(marks)||!marks.length)throw Error('저장할 마크업이 없습니다.');
 const items=[];let vertices=0;
 marks.forEach((m,i)=>{
  if(!m||!Object.hasOwn(expected,m.kind)||!Array.isArray(m.points)||!m.points.length||!m.points.every(validPoint)||!number(m.size)||m.size<=0)fail(i,'필기 형상 오류');
  const [count,requiresText]=expected[m.kind];
  if(requiresText&&m.kind!=='dim'&&(typeof m.text!=='string'||!m.text.trim()))fail(i,'필기 문자 누락');
  const color=m.color??'#ff6666';if(!/^#[0-9a-f]{6}$/i.test(color))fail(i,'색상 오류');const rgb=parseInt(color.slice(1),16);
  const {paths,label}=geometry(m);if(!Array.isArray(paths)||paths.length!==count||!!label!==requiresText)fail(i,'필기 구성 누락');
  const width=m.weight??2.5;if(!number(width)||width<=0)fail(i,'선 굵기 오류');
  for(const path of paths){
   if(!Array.isArray(path)||path.length<2||!path.every(validPoint))fail(i,'선 또는 화살표 끝점 누락');
   // Preserve full pressure/width at drawing scale. Long strokes split at a
   // shared endpoint, never truncate; both chunks retain exact world points.
   for(let start=0;start<path.length-1;){
    const end=Math.min(path.length,start+8192),chunk=path.slice(start,end);
    const widths=chunk.map(p=>(p.w??width)*m.size/18);
    if(!widths.every(w=>number(w)&&w>0))fail(i,'선 굵기 오류');
    items.push({kind:'path',xy:chunk.flatMap(p=>[p.x,p.y]),widths,rgb});vertices+=chunk.length;
    start=end-1;
   }
  }
  if(label){
   const text=label.text,h=label.height??m.size,angle=label.angle??0;
   if(typeof text!=='string'||!text.trim()||text.includes('\u0000')||bytes(text)>255)fail(i,'DWG 2000 문자 길이 또는 내용 제한 (DXF/PDF 사용)');
   if(!validPoint(label)||!number(h)||h<=0||!number(angle)||!['center',undefined].includes(label.align))fail(i,'문자 위치 오류');
   const center=label.align==='center',base=center?textBaseline(label,h*text.length*.63)[0]:label;
   if(!validPoint(base))fail(i,'문자 기준점 오류');
   items.push({kind:'text',x:base.x,y:base.y,h,angle,center,ax:label.x,ay:label.y,text,rgb});
  }
  if(items.length>2499||vertices>100000)fail(i,'DWG 시험 저장 안전 한도 초과 (DXF/PDF 사용)');
 });
 return items;
}
