// SheetJS's cell.s exposes only fills for many workbooks. XLSX also retains
// style tables and the original ZIP XML, allowing local reading of real font,
// alignment and border settings without a second formula/data interpretation.
const tags=(node,name)=>[...(node?.getElementsByTagNameNS('*',name)||[])];
const child=(node,name)=>[...(node?.children||[])].find(n=>n.localName===name);
const rgb=c=>typeof c==='string'&&/^(?:[0-9a-f]{6}|[0-9a-f]{8})$/i.test(c)?'#'+c.slice(-6):undefined;
const INDEXED=('000000 FFFFFF FF0000 00FF00 0000FF FFFF00 FF00FF 00FFFF 000000 FFFFFF FF0000 00FF00 0000FF FFFF00 FF00FF 00FFFF 800000 008000 000080 808000 800080 008080 C0C0C0 808080 9999FF 993366 FFFFCC CCFFFF 660066 FF8080 0066CC CCCCFF 000080 FF00FF FFFF00 00FFFF 800080 800000 008080 0000FF 00CCFF CCFFFF CCFFCC FFFF99 99CCFF FF99CC CC99FF FFCC99 3366FF 33CCCC 99CC00 FFCC00 FF9900 FF6600 666699 969696 003366 339966 003300 333300 993300 993366 333399 333333').split(' ');
function color(value,themes){
 if(!value)return;
 const direct=rgb(value.rgb);if(direct)return direct;
 const index=value.indexed??value.index;if(index!=null)return rgb(INDEXED[Number(index)]);
 const theme=themes?.[Number(value.theme)]?.rgb;if(!theme)return;
 // Excel theme tints adjust luminance. SheetJS resolves most into RGB; this
 // fallback handles the border colors, which are read from XML.
 const tint=Math.max(-1,Math.min(1,Number(value.tint)||0)),channels=[0,2,4].map(j=>parseInt(theme.slice(j,j+2),16)/255);
 const max=Math.max(...channels),min=Math.min(...channels),l=(max+min)/2;
 let h=0,s=0;
 if(max!==min){
  const d=max-min;s=l>.5?d/(2-max-min):d/(max+min);
  h=(max===channels[0]?(channels[1]-channels[2])/d+(channels[1]<channels[2]?6:0):max===channels[1]?(channels[2]-channels[0])/d+2:(channels[0]-channels[1])/d+4)/6;
 }
 const ll=tint<0?l*(1+tint):l+(1-l)*tint,q=ll<.5?ll*(1+s):ll+s-ll*s,p=2*ll-q;
 const hue=t=>{if(t<0)t++;if(t>1)t--;return t<1/6?p+(q-p)*6*t:t<.5?q:t<2/3?p+(q-p)*(2/3-t)*6:p};
 return '#'+(s?[hue(h+1/3),hue(h),hue(h-1/3)]:[ll,ll,ll]).map(v=>Math.round(v*255).toString(16).padStart(2,'0')).join('');
}
function xml(workbook,path){
 const bytes=workbook.files?.[path.replace(/^\//,'')]?.content;
 if(!bytes)return null;
 const text=typeof bytes==='string'?bytes:new TextDecoder().decode(bytes);
 const parsed=new DOMParser().parseFromString(text,'application/xml');
 return tags(parsed,'parsererror').length?null:parsed;
}
function relativePath(parent,target){
 if(!target)return null;
 const url=new URL(target,'https://local.invalid/'+parent.replace(/^\//,''));
 return url.origin==='https://local.invalid'?decodeURIComponent(url.pathname.slice(1)):null;
}
export function makeSheetStyles(workbook){
 const themes=workbook.Themes?.themeElements?.clrScheme,styles=workbook.Styles||{},fontTable=styles.Fonts||[],xfTable=styles.CellXf||[];
 const bordersDoc=xml(workbook,workbook.Directory?.style||'xl/styles.xml');
 const borders=tags(tags(bordersDoc,'borders')[0],'border').map(b=>{
  const sides={};for(const name of ['left','right','top','bottom']){const n=child(b,name),kind=n?.getAttribute('style');if(!kind||kind==='none')continue;
   const c=child(n,'color'),attrs={};if(c)for(const a of c.attributes)attrs[a.name]=a.value;sides[name]={kind,color:color(attrs,themes)||'#222'};
  }return sides;
 });
 const workbookPath=(workbook.Directory?.workbooks?.[0]||'xl/workbook.xml').replace(/^\//,''),slash=workbookPath.lastIndexOf('/');
 const rels=xml(workbook,workbookPath.slice(0,slash+1)+'_rels/'+workbookPath.slice(slash+1)+'.rels');
 const relationship=new Map(tags(rels,'Relationship').map(n=>[n.getAttribute('Id'),n]));
 const assignments=new Map();
 for(const sheet of workbook.Workbook?.Sheets||[]){
  const rel=relationship.get(sheet.id);if(!rel||rel.getAttribute('TargetMode')==='External')continue;
  const path=relativePath(workbookPath,rel.getAttribute('Target'));if(!path)continue;
  const doc=xml(workbook,path),map=new Map();if(!doc)continue;
  for(const cell of tags(doc,'c')){const addr=cell.getAttribute('r'),id=Number(cell.getAttribute('s')||0);if(addr&&Number.isInteger(id)&&id>=0)map.set(addr,id)}
  assignments.set(sheet.name,map);
 }
 return (name,addr,cell)=>{
  const id=assignments.get(name)?.get(addr)??0,xf=xfTable[id]||{},font=fontTable[xf.fontId]||{},align=xf.alignment||{};
  const fill=cell?.s||styles.Fills?.[xf.fillId]||{};
  return {fill:fill.patternType==='solid'?color(fill.fgColor,themes):null,font:{size:Math.max(5,Math.min(72,Number(font.sz)||9))*4/3,
    family:font.name||'sans-serif',bold:!!font.bold,italic:!!font.italic,underline:!!font.underline,strike:!!font.strike,color:color(font.color,themes)||'#222'},
   align,borders:borders[xf.borderId]||{}};
 };
}
export function sheetFont(font){
 // Quotes are removed to avoid malformed canvas font property values.
 const family=String(font.family).replace(/["'\\]/g,'').slice(0,100);
 return (font.italic?'italic ':'')+(font.bold?'700 ':'')+font.size+'px "'+family+'", sans-serif';
}
export function sheetCellText(ctx,cell,style,x,y,w,h){
 const {font,align}=style;const value=cell?.w??cell?.v??'';if(value==='')return;
 ctx.save();ctx.beginPath();ctx.rect(x+1,y+1,Math.max(0,w-2),Math.max(0,h-2));ctx.clip();ctx.font=sheetFont(font);ctx.fillStyle=font.color;ctx.textBaseline='middle';
 const horizontal=align.horizontal==='center'||align.horizontal==='centerContinuous'?'center':align.horizontal==='right'?'right':align.horizontal==='left'?'left':cell?.t==='n'?'right':cell?.t==='b'?'center':'left';
 const inset=4+(Number(align.indent)||0)*font.size*.6,tx=horizontal==='center'?x+w/2:horizontal==='right'?x+w-inset:x+inset,available=Math.max(0,w-inset-4);
 ctx.textAlign=horizontal;
 let lines=[];
 for(const para of String(value).split(/\r?\n/)){
  if(!align.wrapText||!available){lines.push(para);continue}
  let line='';for(const ch of para){if(line&&ctx.measureText(line+ch).width>available){lines.push(line);line=ch}else line+=ch}lines.push(line)
 }
 const lineHeight=font.size*1.2,middle=align.vertical==='top'?y+lineHeight/2+2:align.vertical==='center'?y+h/2-lineHeight*(lines.length-1)/2:y+h-lineHeight*(lines.length-.5)-2;
 const maxLines=Math.min(lines.length,Math.max(1,Math.ceil(h/lineHeight)+1));
 for(let i=0;i<maxLines;i++){
  const line=lines[i],ty=middle+i*lineHeight;ctx.fillText(line,tx,ty);
  if(font.underline||font.strike){const width=ctx.measureText(line).width,left=horizontal==='center'?tx-width/2:horizontal==='right'?tx-width:tx;ctx.strokeStyle=font.color;ctx.lineWidth=Math.max(.6,font.size*.06);ctx.beginPath();for(const dy of [font.underline?font.size*.35:null,font.strike?0:null])if(dy!==null){ctx.moveTo(left,ty+dy);ctx.lineTo(left+width,ty+dy)}ctx.stroke()}
 }
 ctx.restore();
}
export function sheetCellBorder(ctx,borders,side,x1,y1,x2,y2){
 const b=borders?.[side];if(!b)return;
 const width=b.kind==='thick'?3:b.kind.startsWith('medium')?2:b.kind==='double'?1:1;
 ctx.save();ctx.lineWidth=width;ctx.strokeStyle=b.color;
 if(/dash/i.test(b.kind))ctx.setLineDash(/dot/i.test(b.kind)?[5,2,1,2]:[5,3]);
 else if(b.kind==='dotted')ctx.setLineDash([1,2]);
 ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);
 if(b.kind==='double'){const ox=x1===x2?2:0,oy=y1===y2?2:0;ctx.moveTo(x1+ox,y1+oy);ctx.lineTo(x2+ox,y2+oy)}
 ctx.stroke();ctx.restore();
}

// BIFF8 (.xls) style records are not exposed by SheetJS, although its parsed
// cell values are reliable. Read only the small formatting fields and record
// addresses from the already-parsed local OLE Workbook stream. Do not evaluate
// formulas or reconstruct cell values. Older BIFF or unknown records fall back.
function legacySheetStyles(workbook,utils){
 const content=workbook.cfb?.FileIndex?.find(f=>/^(Workbook|Book)$/i.test(f.name)&&f.content)?.content;
 if(!content)return null;
 const b=content instanceof Uint8Array?content:Uint8Array.from(content),v=new DataView(b.buffer,b.byteOffset,b.byteLength);
 const u16=i=>v.getUint16(i,true),u32=i=>v.getUint32(i,true);
 if(b.length<8||u16(0)!==0x0809||u16(4)!==0x0600)return null;
 const fonts=[],xfs=[],sheets=[],palette=[],maps=new Map();
 const record=(p)=>{if(p+4>b.length)return null;const id=u16(p),length=u16(p+2),start=p+4,end=start+length;return end<=b.length?{id,length,start,end}:null};
 const readShort=(p,end)=>{if(p+2>end)return '';const count=b[p],wide=b[p+1]&1,stride=wide?2:1;let s='';for(let i=0;i<count&&p+2+(i+1)*stride<=end;i++)s+=String.fromCharCode(wide?u16(p+2+i*2):b[p+2+i]);return s};
 let p=0;
 while(p+4<=b.length){const r=record(p);if(!r)return null;const {id,start,end,length}=r;p=end;
  if(id===0x000a)break;
  if(id===0x002f)return null; // encrypted workbook stream; use parser fallback
  if(id===0x0031&&length>=16){const flags=u16(start+2);fonts.push({name:readShort(start+14,end),sz:u16(start)/20,italic:!!(flags&2),strike:!!(flags&8),bold:u16(start+6)>=700,underline:!!b[start+10],colorIndex:u16(start+4)})}
  else if(id===0x00e0&&length>=20)xfs.push({fontId:u16(start),a:u32(start+6),b:u32(start+10),c:u32(start+14),d:u16(start+18)});
  else if(id===0x0085&&length>=8)sheets.push({offset:u32(start),name:readShort(start+6,end)});
  else if(id===0x0092&&length>=2){for(let j=0;j<u16(start)&&start+2+(j+1)*4<=end;j++){const k=start+2+j*4;palette.push([...b.slice(k,k+3)].map(c=>c.toString(16).padStart(2,'0')).join(''))}}
 }
 const colorIndex=i=>rgb(i>=8&&i<64?(palette[i-8]||INDEXED[i]):INDEXED[i]);
 const cells=new Set([0x0006,0x0201,0x0203,0x0204,0x0205,0x027e,0x00fd,0x00d6]);
 for(const sheet of sheets){
  if(!workbook.Sheets?.[sheet.name]||sheet.offset>=b.length)continue;
  const map=new Map();let depth=0,at=sheet.offset;
  while(at+4<=b.length){const r=record(at);if(!r)break;const {id,start,end,length}=r;at=end;
   if(id===0x0809){depth++;continue}if(id===0x000a){if(--depth<=0)break;continue}if(depth!==1)continue;
   if(cells.has(id)&&length>=6)map.set(utils.encode_cell({r:u16(start),c:u16(start+2)}),u16(start+4));
   else if((id===0x00bd||id===0x00be)&&length>=6){const stride=id===0x00bd?6:2,row=u16(start),col=u16(start+2),last=u16(end-2);if(last-col<256&&(last-col+1)*stride===length-6)for(let j=0;j<=last-col;j++)map.set(utils.encode_cell({r:row,c:col+j}),u16(start+4+j*stride))}
  }
  maps.set(sheet.name,map);
 }
 const kinds=['none','thin','medium','dashed','dotted','thick','double','hair','mediumDashed','dashDot','mediumDashDot','dashDotDot','mediumDashDotDot','slantDashDot'];
 const prepared=xfs.map(xf=>{
  // BIFF8 reserves font index 4, so the physical record index skips it.
  const f=fonts[xf.fontId>4?xf.fontId-1:xf.fontId===4?0:xf.fontId]||{},a=xf.a,b=xf.b,c=xf.c,d=xf.d;
  const border=(kind,idx)=>kind&&kinds[kind]?{kind:kinds[kind],color:colorIndex(idx)||'#222'}:undefined;
  return {font:{family:f.name||'sans-serif',size:Math.max(5,Math.min(72,Number(f.sz)||9))*4/3,bold:!!f.bold,italic:!!f.italic,underline:!!f.underline,strike:!!f.strike,color:colorIndex(f.colorIndex)||'#222'},
   fill:(c>>>26)===1?colorIndex(d&127):null,
   align:{horizontal:['general','left','center','right','fill','justify','centerContinuous','distributed'][a&7],vertical:['top','center','bottom','justify','distributed'][(a>>>4)&7],wrapText:!!(a&8),indent:(a>>>16)&15},
   borders:{left:border(b&15,(b>>>16)&127),right:border((b>>>4)&15,(b>>>23)&127),top:border((b>>>8)&15,c&127),bottom:border((b>>>12)&15,(c>>>7)&127)}};
 });
 return (sheet,addr)=>prepared[maps.get(sheet)?.get(addr)];
}
export function workbookCellStyles(workbook,utils){
 const base=makeSheetStyles(workbook),legacy=legacySheetStyles(workbook,utils);
 return (sheet,addr,cell)=>legacy?.(sheet,addr)||base(sheet,addr,cell);
}
