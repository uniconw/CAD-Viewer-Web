// Inspect the final ASCII stream, before a tolerant reader can substitute
// defaults or silently discard objects. Keep only one record and handle ids.
const weights=new Set([-3,-2,-1,0,5,9,13,15,18,20,25,30,35,40,50,53,60,70,80,90,100,106,120,140,158,200,211]);
const texts=new Set(['TEXT','MTEXT','ATTRIB','ATTDEF']);
export function createDxfCheck(){
 let offset=0;
 const ids=new Map(),refs=new Map(),styles=new Set(),sections=new Set();
 const meta={layers:new Map(),styles,max:0n};
 let section='',table='',kind='',line=0,start=0,count=0;
 const errors=[];
 function issue(reason,at=start){
  count++;
  if(errors.length<4)errors.push(at+'행 '+reason);
 }
 let fields=new Map(),dashCount=0,complex=false;
 function finish(){
  if(!kind)return;
  const get=c=>fields.get(c),name=get(2),flags=Number(get(70));
  if(kind==='TABLE'&&name==='LAYER')meta.layerTable=get(5);
  if(kind==='ENDTAB'&&table==='LAYER')meta.layerEnd=offset;
  if(kind==='ENDSEC'&&section==='ENTITIES')meta.entitiesEnd=offset;
  if(kind==='BLOCK_RECORD'&&name?.toUpperCase()==='*MODEL_SPACE')meta.model=get(5);
  if(kind==='LAYER'&&name)meta.layers.set(name.toUpperCase(),{
   name,plot:get(390),visible:!(flags&5)&&Number(get(62))>0&&get(290)!=='0'
  });
  if(kind==='SECTION'){
   if(section||!name||sections.has(name))issue('SECTION');
   sections.add(name);section=name;
  }else if(kind==='ENDSEC'){
   if(!section||table)issue('ENDSEC');
   section='';
  }else if(kind==='TABLE')table=name;
  else if(kind==='ENDTAB')table='';
  else if(kind==='STYLE'){
   if(flags&1){
    if(name!==''||!get(3)?.trim())issue('셰이프 파일 이름');
   }else{
    const key=name?.trim().toUpperCase();
    if(!key||styles.has(key))issue('문자 스타일 이름');
    styles.add(key);
   }
   if(!(Number(get(41))>0))issue('문자 폭');
  }else if(kind==='LTYPE'){
   if(dashCount!==Number(get(73))||complex)issue('선종류 패턴');
  }else if(kind==='LAYER'){
   if(!name||!get(6)||!(Math.abs(Number(get(62)))>=1&&Math.abs(Number(get(62)))<=255))issue('레이어 속성');
   if(!get(390)||get(390)==='0')issue('플롯 스타일');
  }else if(texts.has(kind)&&get(7)!=null&&!styles.has(get(7).toUpperCase()))issue('미정의 문자 스타일');
  if(kind==='LWPOLYLINE'&&Number(get(90))!==dashCount)issue('폴리선 정점 수');
  if(kind==='SECTION'||kind==='ENDSEC'||kind==='EOF')return;
  const id=get(kind==='DIMSTYLE'?105:5);
  if(id){
   if(!/^[1-9A-F][0-9A-F]*$/i.test(id)||ids.has(id))issue('객체 번호 '+id);
   if(/^[0-9A-F]{1,16}$/i.test(id)){
    const n=BigInt('0x'+id);if(n>meta.max)meta.max=n;
   }
   ids.set(id,kind);
  }
 }
 let headerKey='';
 function pairValue(codeText,value,pair,mid){
  const code=Number(codeText);line+=2;
  if(!/^\d+$/.test(codeText)||code>1071){issue('그룹 코드',line-1);return false;}
  if(code===0){
   finish();offset=pair;kind=value;start=line;fields.clear();dashCount=0;complex=false;headerKey='';
   return;
  }
  if(kind==='TABLE'&&fields.get(2)==='LAYER'&&code===70)meta.layerCount=[mid+1,mid+1+value.length];
  if(code===370&&!weights.has(Number(value)))issue('선 굵기',line);
  if(code===440&&![1,2].includes(Number(value)>>>24))issue('투명도',line);
  if(code>=10&&code<=59&&(!value.trim()||!Number.isFinite(Number(value))))issue('숫자 값',line);
  if(kind==='SECTION'&&fields.get(2)==='HEADER'){
   if(code===9)headerKey=value;
   else if(headerKey==='$HANDSEED'&&code===5&&/^[A-F0-9]{1,16}$/i.test(value)){
    meta.seed=[mid+1,mid+1+value.length];meta.next=BigInt('0x'+value);
   }
   else if((headerKey==='$LWDISPLAY'||headerKey==='$PSTYLEMODE')&&
           (code!==290||!['0','1'].includes(value)))issue(headerKey,line);
   else if(headerKey==='$ACADVER'&&!['AC1021','AC1024','AC1027','AC1032'].includes(value))issue('버전',line);
   return;
  }
  if(kind==='LTYPE'){
   if(code===49){if(complex)issue('선종류 코드 75',line);dashCount++;}
   if(code===74)complex=Boolean(Number(value)&6);
   if(code===75)complex=false;
  }
  if(kind==='LWPOLYLINE'&&code===10)dashCount++;
  if((code>=330&&code<=369||code===390)&&value!=='0'){
   const expected=code===390?'ACDBPLACEHOLDER':kind==='LTYPE'&&code===340?'STYLE':'';
   if(!refs.has(value)||expected)refs.set(value,{line,expected});
  }
  if(!fields.has(code))fields.set(code,value);
 }
 function finishCheck(){
 finish();
 if(section||table||kind!=='EOF'||!['HEADER','TABLES','BLOCKS','ENTITIES','OBJECTS'].every(k=>sections.has(k)))issue('DXF 구역');
 for(const [id,ref] of refs){
  if(!ids.has(id)||ref.expected&&ids.get(id)!==ref.expected)issue('객체 참조 '+id,ref.line);
 }
 if(count)throw Error('DXF 검사 '+count+'건 · '+errors.join(' / '));
 return meta;
 }
 return {pairValue,finish:finishCheck};
}
export function checkDxf(body){
 const check=createDxfCheck();let pos=0;
 while(pos<body.length){
  const pair=pos,mid=body.indexOf('\n',pos);
  if(mid<0)throw Error('DXF 그룹 코드 누락');
  const end=body.indexOf('\n',mid+1);
  const value=body.slice(mid+1,end<0?body.length:end).replace(/\r$/,'');
  if(check.pairValue(body.slice(pos,mid).trim(),value,pair,mid)===false)break;
  pos=end<0?body.length:end+1;
 }
 return check.finish();
}
