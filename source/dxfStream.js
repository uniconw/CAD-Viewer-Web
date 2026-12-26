import {createDxfCheck} from './dxfCheck.js';
import {normalizeHeader} from './dxfHeader.js';

// The ASCII DXF writer submits one group pair at a time. Never create a
// multi-million-item line array, a full joined string or a second full string.
export function createDxfStream(progress=()=>{},limit=512*1024){
 let chunks=[],parts=[],length=0,total=0,pairs=0,head='',inHeader=true,headerReady=false,sectionStart=false;
 let validator=createDxfCheck();
 function accept(code,value){
  const c=String(code),pos=total;total+=c.length+value.length+2;
  validator.pairValue(c,value,pos,pos+c.length);
 }
 function flush(){
  if(parts.length){chunks.push(new Blob([parts.join('')],{type:'application/dxf'}));parts=[];length=0;}
 }
 function bodyPair(code,value){
  accept(code,value);
  const s=code+'\n'+value+'\n';parts.push(s);length+=s.length;
  if(length>=limit)flush();
 }
 function startBody(){
  // Normalize only HEADER, not arbitrary text in the entities.
  head=normalizeHeader(head);
  for(const pair of head.matchAll(/([^\n]*)\n([^\n]*)\n/g))accept(Number(pair[1]),pair[2]);
  headerReady=true;
 }
 return {
  push(code,value){
   if(typeof value!=='string'||/[\r\n]/.test(value))throw Error('DXF 그룹 값 줄바꿈 오류');
   if(inHeader){
    if(code===0&&value==='SECTION')sectionStart=true;
    if(code===0&&value==='ENDSEC'&&sectionStart){head+=code+'\n'+value+'\n';inHeader=false;startBody();}
    else head+=code+'\n'+value+'\n';
    if(head.length>2*1024*1024)throw Error('DXF 헤더 범위 초과');
   }else bodyPair(code,value);
   if(++pairs%250000===0)progress(pairs,chunks.length);
  },
  finish(seed){
   if(!headerReady)throw Error('DXF 헤더 누락');
   const meta=validator.finish();validator=null;
   if(!/^[0-9A-F]+$/i.test(seed)||BigInt('0x'+seed)<=meta.max)throw Error('DXF 최종 객체 번호 불일치');
   // HANDSEED is generated after all objects have been written.
   const next=head.replace(/(\$HANDSEED\r?\n5\r?\n)[0-9A-F]+/i,(_,prefix)=>prefix+seed);
   if(!/\$HANDSEED\n5\n[0-9A-F]+\n/i.test(next))throw Error('DXF 객체 번호 헤더 누락');
   flush();const result=new Blob([next,...chunks],{type:'application/dxf'});
   chunks=[];parts=[];head='';return result;
  }
 };
}
