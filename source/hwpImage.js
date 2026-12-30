// HWP 5.0 BinData: type bits 0..3, compression bits 4..5; mode 0 follows
// FileHeader bit 0, 0x10 always compressed, 0x20 always uncompressed.
// See Hancom's official parser guide (tables 6/7):
// https://tech.hancom.com/python-hwp-parsing-1/
export function sniffHwpImage(bytes){
 const a=bytes,l=a?.length||0;
 const is=(at,v)=>at+v.length<=l&&v.every((b,i)=>a[at+i]===b);
 const le=(p,n)=>{if(p+n>l)return 0;let v=0;for(let i=n-1;i>=0;i--)v=v*256+a[p+i];return v};
 const be=(p,n)=>{if(p+n>l)return 0;let v=0;for(let i=0;i<n;i++)v=v*256+a[p+i];return v};
 if(is(0,[137,80,78,71,13,10,26,10])&&is(12,[73,72,68,82]))return {format:'PNG',mime:'image/png',width:be(16,4),height:be(20,4)};
 if(is(0,[255,216,255])){
  let width=0,height=0,p=2;
  while(p+4<=l){if(a[p++]!==255)break;while(a[p]===255)p++;const m=a[p++];if(m===0xd9||m===0xda)break;if(m===0x01||m>=0xd0&&m<=0xd7)continue;const n=be(p,2);if(n<2||p+n>l)break;if([0xc0,0xc1,0xc2,0xc3,0xc5,0xc6,0xc7,0xc9,0xca,0xcb,0xcd,0xce,0xcf].includes(m)&&n>=7){height=be(p+3,2);width=be(p+5,2);break}p+=n;}
  return {format:'JPEG',mime:'image/jpeg',width,height};
 }
 if(is(0,[66,77])&&l>=26){const dib=le(14,4),signed=n=>n>0x7fffffff?n-0x100000000:n;return {format:'BMP',mime:'image/bmp',width:dib===12?le(18,2):Math.abs(signed(le(18,4))),height:dib===12?le(20,2):Math.abs(signed(le(22,4)))};}
 if(is(0,[71,73,70,56,55,97])||is(0,[71,73,70,56,57,97]))return {format:'GIF',mime:'image/gif',width:le(6,2),height:le(8,2)};
 if(is(0,[82,73,70,70])&&is(8,[87,69,66,80]))return {format:'WEBP',mime:'image/webp',width:0,height:0};
 if(is(0,[73,73,42,0])||is(0,[77,77,0,42]))return {format:'TIFF',mime:'image/tiff',width:0,height:0};
 if(le(0,4)===1&&is(40,[32,69,77,70]))return {format:'EMF',mime:null};
 if(is(0,[215,205,198,154])||(le(0,2)===1||le(0,2)===2)&&le(2,2)===9&&[0x100,0x300].includes(le(4,2)))return {format:'WMF',mime:null};
 return {format:'미확인',mime:null};
}
// Only these fields ever appear in local diagnostics; no file name or content.
export function hwpImageError(reason,page,index,info={}){
 const dimensions=info.width&&info.height?' '+info.width+'×'+info.height:'';
 const e=new Error('HWP 그림 '+reason+' (페이지 '+(page+1)+', 그림 '+(index+1)+', '+(info.format||'미확인')+dimensions+')');e.hwpReason=reason;return e;
}
export function checkHwpImageSize(info,page,index){
 const {width:w,height:h}=info;
 if(w&&h&&(!Number.isSafeInteger(w)||!Number.isSafeInteger(h)||w>32768||h>32768||w*h>40_000_000))throw hwpImageError('해상도 안전 한도 초과',page,index,info);
}
// Decompress at most the established image / aggregate work limits. When an
// actual file uses the alternate storage mode, only verified image signatures
// qualify for a fallback. Invalid streams never become blank successful images.
export function decodeHwpImage(image,remaining,pako,page,index){
 const cap=Math.min(remaining,64*1024*1024),payload=image?.payload;
 if(image?.external)throw hwpImageError('외부 참조 미지원',page,index);
 if(!payload?.length)throw hwpImageError('데이터 없음',page,index);
 if(image.mode===3)throw hwpImageError('저장 방식 미지원',page,index);
 const raw=sniffHwpImage(payload);
 const check=n=>{if(n>cap)throw hwpImageError('압축 해제 안전 한도 초과',page,index,raw)};
 function inflate(){
  const chunks=[];let size=0;const inflator=new pako.Inflate({windowBits:-15,chunkSize:262144});
  inflator.onData=chunk=>{size+=chunk.length;check(size);chunks.push(chunk)};
  inflator.onEnd=function(status){this.err=status;this.msg=this.strm.msg};
  try{if(!inflator.push(payload,true)||inflator.err||!inflator.ended)return null}catch(e){if(e?.hwpReason)throw e;return null}
  return {chunks,size,info:sniffHwpImage(chunks[0])};
 }
 function rawData(){check(payload.length);return {chunks:[payload],size:payload.length,info:raw};}
 let data;
 if(image.compressed){data=inflate();if(!data){if(raw.format!=='미확인')data=rawData();else throw hwpImageError('압축 해제 실패',page,index,raw)}}
 else if(raw.format!=='미확인')data=rawData();
 else {data=inflate();if(!data||data.info.format==='미확인')throw hwpImageError('비압축 데이터 형식 확인 실패',page,index,raw)}
 const {info}=data;
 if(!info.mime)throw hwpImageError('표시 형식 미지원',page,index,info);
 checkHwpImageSize(info,page,index);
 return {blob:new Blob(data.chunks,{type:info.mime}),size:data.size,info};
}
// Background-image is used by the pinned HWP renderer. Verify actual browser
// image readiness instead of trusting CSS or a rejected decode() promise.
// onload/natural dimensions work even when Safari decode() rejects.
export async function validateHwpImages(pageNode){
 const nodes=[...pageNode.querySelectorAll('[data-hwp-image-index]')],seen=new Set();
 for(const n of nodes){
  const index=Number(n.dataset.hwpImageIndex),page=Number(n.dataset.hwpPage),format=n.dataset.hwpImageFormat,match=/url\(["']?(blob:[^"')]+)["']?\)/.exec(n.style.backgroundImage);
  if(!match)throw hwpImageError('로컬 이미지 확인 실패',page,index,{format});
  if(seen.has(match[1]))continue;seen.add(match[1]);
  const image=new Image();let timer;
  try{
   await new Promise((resolve,reject)=>{image.onload=()=>resolve();image.onerror=()=>reject(hwpImageError('브라우저 표시 실패',page,index,{format}));timer=setTimeout(()=>reject(hwpImageError('표시 시간 초과',page,index,{format})),30000);image.src=match[1];if(image.complete&&image.naturalWidth>0)resolve()});
   const info={format,width:image.naturalWidth,height:image.naturalHeight};if(!info.width||!info.height)throw hwpImageError('표시 크기 확인 실패',page,index,info);checkHwpImageSize(info,page,index);
  }finally{clearTimeout(timer);image.onload=image.onerror=null;}
 }
}
