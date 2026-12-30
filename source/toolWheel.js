import {visualMotion} from './motion.js';
const data={
  "colors": [
    [
      "#B0333A",
      "#C24142",
      "#DF514C",
      "#FD7775",
      "#FDA5A1",
      "#FEBBB2",
      "#4D3734"
    ],
    [
      "#893643",
      "#B13A49",
      "#DA4B57",
      "#FD9695",
      "#FCCDBF"
    ],
    [
      "#B13944",
      "#FC7A8C",
      "#D36F7B"
    ],
    [
      "#7A3A3D",
      "#C66E89",
      "#975969"
    ],
    [
      "#713A38",
      "#CA6079",
      "#E690A9",
      "#F2B7C6"
    ],
    [
      "#DD4C33",
      "#F6582C",
      "#FC7F31",
      "#FC9362",
      "#FCB18A",
      "#FCC09C",
      "#FDDFC5",
      "#FDEDDD"
    ],
    [
      "#D15736",
      "#FC7A2B",
      "#FD8935",
      "#FC833C",
      "#FC974B"
    ],
    [
      "#CB582F",
      "#E57F2B",
      "#EA903B",
      "#FBBC68",
      "#FDD4A2"
    ],
    [
      "#FDC674",
      "#FBEDD1",
      "#B7AC9E"
    ],
    [
      "#F75C2B",
      "#FB925E",
      "#FCB996"
    ],
    [
      "#FCCB91",
      "#967A66"
    ],
    [
      "#8D413B",
      "#B65043",
      "#AE4A43",
      "#C37F81",
      "#FBB091",
      "#FDCCB1",
      "#FCD9BE",
      "#FCE8D3",
      "#FCEFDE"
    ],
    [
      "#91453D",
      "#713F3B",
      "#9F5749",
      "#C06B4F",
      "#E0916D",
      "#FAB891"
    ],
    [
      "#61413B",
      "#744D41",
      "#97604E",
      "#B87455",
      "#FDC492"
    ],
    [
      "#904D37",
      "#90543C",
      "#B9764A",
      "#D18B5F",
      "#D78F63",
      "#EBBB87",
      "#FCDAB4"
    ],
    [
      "#433A36",
      "#6A4E43",
      "#8D7352",
      "#C6A680",
      "#E5C49C",
      "#F5DCBA",
      "#F0E1CB",
      "#4A433B"
    ],
    [
      "#63473D",
      "#8E5B44",
      "#CB9861",
      "#EFBD8A",
      "#FCDBB1",
      "#FDEACD"
    ],
    [
      "#5C4A46",
      "#705752",
      "#92746D",
      "#B1928A",
      "#CFB6AB"
    ],
    [
      "#4C3D2F",
      "#67533E",
      "#A09171",
      "#E7D5AA"
    ],
    [
      "#9E5436",
      "#E8844E",
      "#FDAA80",
      "#FCB29A"
    ],
    [
      "#FCC113",
      "#FDE908",
      "#FDEC32",
      "#FDE957",
      "#F7FC8E",
      "#F4FBAF",
      "#F4FCC9",
      "#595949"
    ],
    [
      "#FBA924",
      "#FDB00E",
      "#FDAC26",
      "#FDC526",
      "#FCE854",
      "#FDF270",
      "#464332"
    ],
    [
      "#B89364",
      "#E59F45",
      "#FBC877",
      "#FCCB71"
    ],
    [
      "#FA982D",
      "#FCB53C",
      "#FBCC80"
    ],
    [
      "#3BA43C",
      "#6CC039",
      "#81CF3F",
      "#9FD23D",
      "#BCCE41",
      "#E3EB45",
      "#F7F170",
      "#F9F6BD"
    ],
    [
      "#769648",
      "#A2CA44",
      "#D1EE97"
    ],
    [
      "#9AB039",
      "#A7C235",
      "#F1E667"
    ],
    [
      "#59985F",
      "#A4E195",
      "#8AA57B"
    ],
    [
      "#5A6F46",
      "#88955E",
      "#CED6A5"
    ],
    [
      "#544F3B",
      "#6D6046",
      "#947C45",
      "#A59D5E",
      "#C4B283"
    ],
    [
      "#068542",
      "#498248",
      "#3D9F4A",
      "#49C065",
      "#5CCB7B",
      "#B5EECD",
      "#D3F3DC",
      "#E0F4E2"
    ],
    [
      "#10824D",
      "#207B4D",
      "#1B8459",
      "#5EAF45",
      "#A7D69B"
    ],
    [
      "#3B5446",
      "#44604B",
      "#89A165",
      "#A6BD82",
      "#EBF1B6"
    ],
    [
      "#4C8D67",
      "#CFE09B",
      "#E3E8B4"
    ],
    [
      "#768460",
      "#9FB173",
      "#808A68"
    ],
    [
      "#52513A",
      "#77855D",
      "#6E785D"
    ],
    [
      "#097881",
      "#028491",
      "#04ADBF",
      "#42D1E2",
      "#77E0E5",
      "#D3F3EC",
      "#E4F5EC",
      "#484E4A"
    ],
    [
      "#387877",
      "#14B297",
      "#31C8AC",
      "#B6ECD7",
      "#CFEDDD"
    ],
    [
      "#70D5B7",
      "#59988A"
    ],
    [
      "#56D19F",
      "#70DABC",
      "#72B2A5"
    ],
    [
      "#06867E",
      "#35CBC6",
      "#3B9F9F"
    ],
    [
      "#5BB1B1",
      "#71CFCF",
      "#71A5A7"
    ],
    [
      "#3F5D5D",
      "#557979",
      "#71A29E",
      "#EAF3EC"
    ],
    [
      "#5C5F54",
      "#5E6451",
      "#91967D",
      "#DDE2DC"
    ],
    [
      "#0476A9",
      "#0091C6",
      "#00ABD1",
      "#3EC8E7",
      "#7FE2E8",
      "#AEEAEC",
      "#CBF2EE",
      "#E0F6EE"
    ],
    [
      "#27629B",
      "#0F8AC1",
      "#0092BF",
      "#6DCEE9"
    ],
    [
      "#364BAF",
      "#2251B4",
      "#2D71AB",
      "#2C9EDB",
      "#5E9AD1",
      "#98D2EC",
      "#425058"
    ],
    [
      "#3C4364",
      "#1F5072",
      "#4F8DB1",
      "#79CDF3"
    ],
    [
      "#5090B7",
      "#ACD5E7",
      "#AEC8D0"
    ],
    [
      "#85C2CA",
      "#79A4AE"
    ],
    [
      "#383A95",
      "#3A6AB8",
      "#8EB7DF",
      "#DBE6EB"
    ],
    [
      "#453A87",
      "#332C4C"
    ],
    [
      "#3C4857",
      "#3F6882",
      "#5A98B7",
      "#7EB4CA",
      "#A7D0DF"
    ],
    [
      "#45455F",
      "#4F699D",
      "#92A4D2",
      "#A1ACD5",
      "#BCBAD6",
      "#D2CFE1",
      "#EAE8EA"
    ],
    [
      "#506083",
      "#5C7AB8",
      "#9895B8"
    ],
    [
      "#3E3A45",
      "#606C80",
      "#7E8CA0",
      "#BDC2D2"
    ],
    [
      "#9499B4",
      "#C9CFE2",
      "#989EAA"
    ],
    [
      "#513F5C",
      "#935E8A",
      "#BD71A4",
      "#B37CDE",
      "#DDB7D9",
      "#F9E2E9",
      "#FBEAEA",
      "#645E5D"
    ],
    [
      "#685F8E",
      "#9975A7",
      "#CB9FCB"
    ],
    [
      "#5D577C",
      "#8680A1",
      "#A6A2C5",
      "#D9D4DF"
    ],
    [
      "#53454D",
      "#AB8798",
      "#CCAAB8",
      "#E0C8CC"
    ],
    [
      "#C43B6A",
      "#F351A7",
      "#FC669D",
      "#FDC5E9",
      "#FCE3E9",
      "#FDEDED",
      "#FCF1ED"
    ],
    [
      "#A33F5E",
      "#AB446D",
      "#EB5677",
      "#FC81A0",
      "#F8B0B9",
      "#FDDBE5",
      "#433438"
    ],
    [
      "#BF3B4C",
      "#EA5471",
      "#FB8FAA",
      "#FDB1C6"
    ],
    [
      "#D46E8F",
      "#EF9EAA",
      "#A9848D"
    ],
    [
      "#FC9891",
      "#8E5C59"
    ],
    [
      "#DE76A9",
      "#F5BFD4",
      "#C4A9AD"
    ],
    [
      "#753E3F",
      "#9B4F80",
      "#E3A2CC"
    ],
    [
      "#554143",
      "#AF7889",
      "#D9A3B3",
      "#F0CED4"
    ],
    [
      "#CD4739",
      "#E74F3D",
      "#FCA082",
      "#FCCDB7",
      "#FEDDCC",
      "#FDE9DD",
      "#FBEFE5",
      "#544E4B"
    ],
    [
      "#DE4B47",
      "#F35F5C",
      "#FCB39C",
      "#FECBB8"
    ]
  ],
  "hue": [
    "#050505",
    "#0E0E0E",
    "#060606",
    "#0C0C0C",
    "#050505",
    "#080707",
    "#060606",
    "#0B0B0B",
    "#000000",
    "#39393A",
    "#FCFCFC",
    "#B0B0B0",
    "#0E0D0E",
    "#403B3D",
    "#403A3D",
    "#3F393B",
    "#3E3839",
    "#F5F5EC",
    "#F5F4EE",
    "#3C112C",
    "#FB8DD7",
    "#FB94BB",
    "#FDA749",
    "#FAAA41",
    "#FBDC3C",
    "#F5DC43",
    "#F6FC6B",
    "#EFFC6D",
    "#63B53E",
    "#5DB63F",
    "#44CFDF",
    "#41CFE0",
    "#0090EC",
    "#0F8EEB",
    "#4E60D5",
    "#4D5FD4",
    "#0A090A",
    "#090909",
    "#0A0A0A",
    "#0E0E0D",
    "#0C0C0C",
    "#0F1010",
    "#0C0C0C",
    "#0C0B0C",
    "#0E0E0E",
    "#070707",
    "#0D0D0D",
    "#0B0B0B",
    "#0F0F0F",
    "#111111",
    "#090909",
    "#151515",
    "#090909",
    "#070707",
    "#050505",
    "#090909",
    "#050505",
    "#0A0A0A",
    "#070605",
    "#090909",
    "#0E0D0D",
    "#0B0B0B",
    "#0F0F0F",
    "#080707",
    "#0C0C0C",
    "#0D0D0D",
    "#0D0D0D",
    "#151515",
    "#0A090A",
    "#0E0E0E",
    "#070707",
    "#090909"
  ],
  "gray": [
    "#504844",
    "#49433F",
    "#413B39",
    "#403B39",
    "#3B3A39",
    "#F3F3EC",
    "#F3F3EB",
    "#ECEEE7",
    "#E2E6E2",
    "#DFE5E2",
    "#CBD2D5",
    "#B1BDC1",
    "#AFBBC1",
    "#97A2AB",
    "#798590",
    "#79848E",
    "#616B74",
    "#545A62",
    "#545961",
    "#4A4B51",
    "#46464B",
    "#454549",
    "#433B40",
    "#0D0C0C",
    "#E2E4DD",
    "#DADCD6",
    "#D5D7D2",
    "#C0C4C4",
    "#B0B4B6",
    "#A0A6A8",
    "#868B8F",
    "#7D8186",
    "#6A6E72",
    "#55585D",
    "#525357",
    "#4F4D50",
    "#464347",
    "#454043",
    "#433F40",
    "#3F383B",
    "#373335",
    "#E7E5DE",
    "#E6E4DD",
    "#D8D6CE",
    "#C5C3BD",
    "#C4C2BD",
    "#AAA7A1",
    "#8C8A85",
    "#8A8983",
    "#716F6B",
    "#605E5B",
    "#5F5D5A",
    "#4C4A48",
    "#3A3537",
    "#3A3537",
    "#3B3639",
    "#3D383A",
    "#3C383B",
    "#F2EFE3",
    "#F4F0E3",
    "#EFEBDE",
    "#ECE7D8",
    "#E4DDCE",
    "#DAD3C2",
    "#D0CAB6",
    "#C3BCAA",
    "#A8A08C",
    "#9D9587",
    "#8B8275",
    "#766D62",
    "#6C655C",
    "#5B554E"
  ]
};
const W=1536,H=1024,CX=88,CY=140,O='#FFB13B',UI='var(--accent, #FFB13B)', N=data.colors.length, step=360/N, phase=100-3/4;
const polar=(r,d)=>[CX+r*Math.cos(d*Math.PI/180),CY+r*Math.sin(d*Math.PI/180)];
const path=(d,fill,stroke='none',sw=0)=>'<path d="'+d+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+sw+'" stroke-linejoin="round"/>';
function wedge(r1,r2,d1,d2){let a=polar(r2,d1),b=polar(r2,d2),c=polar(r1,d2),d=polar(r1,d1);return 'M'+a.join(' ')+'A'+r2+' '+r2+' 0 0 1 '+b.join(' ')+'L'+c.join(' ')+'A'+r1+' '+r1+' 0 0 0 '+d.join(' ')+'Z'}
const text=(x,y,s,z,fill,attrs='')=>'<text x="'+x+'" y="'+y+'" font-size="'+z+'" fill="'+fill+'" text-anchor="middle" dominant-baseline="central" '+attrs+'>'+s+'</text>';
const circle=(x,y,r,fill,stroke='none',sw=0)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+sw+'"/>';
const value=c=>[1,3,5].map(x=>parseInt(c.slice(x,x+2),16));
const light=c=>{let [r,g,b]=value(c);return .299*r+.587*g+.114*b};
const ink=c=>light(c)<75?'#C4B8B0':'#241D1D';
for(let row of data.colors){while(row.length>2&&light(row.at(-2))-light(row.at(-1))>52)row.pop();}
data.colors[5][3]=O;
// Mirrored reference: 44 px control disk, 79 px nine-slot ring, compact five controls.
const tools=[
 ['펜','#ECECEC','1.6'],
 ['형광펜','#368CC6','5.0'],
 ['가는 펜','#61B779','0.5'],
 ['지우개','#CFCFCF',''],
 ['올가미','#C5C5C5',''],
 ['지시선','#EFEFEF',''],
 ['거리','#9C77B0',''],
 ['구름선','#E6E6E6',''],
 ['화살표','#CFCFCF','']
];
// Custom 24-unit technical drafting glyphs. A single optical stroke weight across every icon.
const glyphs=[
 // Technical pen: cylindrical barrel, taper, separate nib tip and barrel seam.
 '<path d="M5.1 15.1 15.7 4.5l3.8 3.8L8.9 18.9 4 20zM5.1 15.1l3.8 3.8M13.9 6.3l3.8 3.8M4 20l2.1-2.1"/><path d="M17.2 4l1.1-1.1 2.8 2.8L20 6.8" stroke-width="1.15"/>',
 // Chisel highlighter: rectangular cap, barrel taper, wedge-shaped working tip.
 '<path d="M6.1 13.2 15.9 3.4l4.7 4.7-9.8 9.8-3.9-.6-2.4 2.4-2-2 2.4-2.4zM12.8 6.5l4.7 4.7M6.1 13.2l4.7 4.7"/><path d="M2.5 21h7.5" opacity=".65"/>',
 // Mechanical drafting pencil: slender cylinder and true graphite lead.
 '<path d="M5.6 16.5 17 5.1l2 2L7.6 18.5 4 20zM14.9 7.2l2 2M5.6 16.5l2 2M4 20l-1 1M17 5.1l1.7-1.7 2 2L19 7.1"/><path d="M9.4 13.8l4.3-4.3" opacity=".5"/>',
 // Eraser: bevel, distinct split edge, short baseline.
 '<path d="M3.7 13.3 13.4 3.6a1.2 1.2 0 0 1 1.7 0l5.3 5.3a1.2 1.2 0 0 1 0 1.7l-8.8 8.8H8.1zM9.1 7.9l7.1 7.1M11.6 19.4H21"/>',
 // Dashed closed selection loop and a small CAD grip.
 '<path d="M8 19.3C3.5 18.7 2.2 14.8 4 10.4 5.8 6 11.8 3.4 16.8 5.2 22.2 7 21.9 13 18.3 16.3L14 18.2" stroke-dasharray="2.2 1.6"/><rect x="8.5" y="17" width="4.2" height="4.2" rx=".15"/>',
 // Leader: arrow on an inclined line, horizontal landing, fine text representation.
 '<path d="M4 19 11.5 10.5H17M13.4 6.6H21M13.4 3.6H19.5M4 19l1.1-4.8M4 19l4.7-1.3"/><path d="M7.4 14.9l-3.4 4.1 4.5-1.3z" fill="currentColor" stroke="none"/>',
 // Architectural dimension: extension lines, diagonal ticks and dimension span.
 '<path d="M5 4v16M19 4v16M3 12h18M3.5 13.5l3-3M17.5 13.5l3-3M9 7h6" />',
 // Tool library: four precisely aligned compact tiles.
 '<path d="M5 18a3.6 3.6 0 0 1-1-7.1 4.4 4.4 0 0 1 7.2-5.2 4.4 4.4 0 0 1 7.9 4.2 3.8 3.8 0 0 1-.9 7.4 4 4 0 0 1-6.5 1.2 3.8 3.8 0 0 1-6.7-.5Z"/>',
 // Annotation arrow: single thin shaft with an engineered arrow tip.
 '<path d="M4 20 19.3 4.7M12.7 6.1l7.1-2-2 7.1"/><path d="M19.8 4.1l-4.5 4.5 2.5 2.6z" fill="currentColor" stroke="none"/>'
];
const quickColors=['#181818','#188EDA','#4CB66D',O,'#9972B3','#F4F4F0','#F05A58'];
function quickPalette(active){
 const x=11,y=254,w=22,h=19;
 let q='<defs><clipPath id="quickClip"><rect x="'+x+'" y="'+y+'" width="'+(w*quickColors.length)+'" height="'+h+'" rx="3"/></clipPath></defs><g clip-path="url(#quickClip)">';
 quickColors.forEach((col,i)=>{q+='<rect x="'+(x+i*w)+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+col+'"/>';if(col===active)q+=circle(x+(i+.5)*w,y+h/2,2.1,light(col)>120?'#232323':'#E5E5E5');});
 return q+'</g>';
}
// Approved 3A design: nine existing tools plus one dedicated exit sector.
const ids=['pen','highlight','fountain','erase','lasso','leader','dim','cloud','arrow'];
const order=[0,1,2,9,3,4,5,6,7,8];
const slotAngle=i=>-126+i*36;
const exitGlyph='<path d="M6 6 18 18M18 6 6 18"/>';
function collapsedButton(){
 return '<g id="collapsedToggle" role="button" tabindex="0" aria-label="마크업 시작" style="pointer-events:auto">'+circle(CX,CY,26,'#242424','var(--accent-wheel-border, #a47c42)',1.15)+
 '<g transform="translate('+(CX-12)+' '+(CY-12)+')" color="'+UI+'" fill="none" stroke="'+UI+'" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">'+glyphs[0]+'</g>'+
 circle(CX,CY,29,'transparent')+'</g>';
}
function hub(active='#F4F4F0',selected=0,weight=2.5,toolFor=()=>true,mode=false){
 let q='';
 for(let slot=0;slot<order.length;slot++){
  let i=order[slot],ang=slotAngle(slot),exit=i===9,chosen=mode&&i===selected, enabled=exit||mode&&toolFor(ids[i]), [x,y]=polar(!exit&&tools[i][2]?58.5:61,ang);
  const name=exit?(mode?'마크업 종료':'마크업 시작'):tools[i][0];
  q+='<g data-slot="'+slot+'" data-action="'+(exit?'exit':ids[i])+'" role="button" tabindex="'+(enabled?'0':'-1')+'" aria-label="'+name+'" aria-disabled="'+!enabled+'" aria-pressed="'+(exit?mode:chosen)+'">';
  q+=path(wedge(45,chosen?80:78,ang-17.4,ang+17.4),chosen?'#F4F4F2':'#101010',chosen?'#D7D7D7':'#383838',chosen?.3:.55);
  let col=exit?UI:chosen?'#292929':enabled?'#D5D7DA':'#676767';
  q+='<g transform="translate('+(x-8.5)+' '+(y-8.5)+') scale(.71)" color="'+col+'" fill="none" stroke="'+col+'" stroke-width="1.38" stroke-linecap="round" stroke-linejoin="round">'+(exit?(mode?exitGlyph:glyphs[0]):glyphs[i])+'</g>';
  if(!exit&&tools[i][2]){let [tx,ty]=polar(72,ang);q+=text(tx,ty,tools[i][2],6.6,chosen?'#292929':'#A5A5A5','font-weight="500"');}
  if(exit||i===1||i===2||i===6)q+=path(wedge(44,46,ang-13,ang+13),exit?UI:tools[i][1]);
  q+='</g>';
 }
 q+='<g id="hubCenter">';
 q+=circle(CX,CY,44,'#2C2C2C','#505050',.55);
 q+=path('M'+(CX-24)+' '+(CY-27)+'h13','none','#EEEEEE',1.65);
 q+=text(CX+8,CY-27,(selected===3?'ERASE':weight.toFixed(1)+' px'),8.1,'#E1E1E1','font-weight="500" data-wheel-weight="true"');
 q+='<circle data-wheel-swatch cx="'+CX+'" cy="'+CY+'" r="15" fill="'+active+'"/>';
 q+=circle(CX-29,CY+7,4.7,'none','#DCDCDC',.85)+path('M'+(CX-29)+' '+(CY+2)+'a5.1 5.1 0 0 1 0 10.2Z','#DCDCDC');
 q+=path('M'+(CX+23)+' '+(CY+6)+'c2 0 2 -4 4 -4s2 8 4 8 2 -4 4 -4','none','#D1D1D1',.85);
 q+=text(CX-22,CY+25,selected===1?'40%':'100%',7.9,'#BDBDBD')+text(CX+21,CY+25,'INK',7.9,'#BDBDBD');
 q+='<circle id="colorToggle" role="button" tabindex="0" aria-label="색상 팔레트" cx="'+CX+'" cy="'+CY+'" r="44" fill="transparent"/></g>';
 return q;
}
function ringCells(colors,r1,r2,kind){
 let q='';
 let num=colors.length,st=360/num;
 for(let i=0;i<num;i++){
 const d=100-i*st, col=colors[i],ang=d-st/2;
 let fill=col;
 if(kind==='hue'&&light(col)<25)fill='none';
 if(fill==='none')continue;
 q+=path(wedge(r1,r2,d-st+.05,d-.05),fill,'none');
 if(kind==='gray'&&i%2===0&&light(col)>46||kind==='hue'&&light(col)>100&&i%3===0){
  let [x,y]=polar((r1+r2)/2,ang),rot=ang+90;if(rot>90&&rot<270)rot+=180;
  q+=text(x,y,kind==='gray'?String(i%10):'•',7.1,ink(col),'transform="rotate('+rot+' '+x+' '+y+')"');
 }
 }
 return q;
}
const category=ringCells(data.hue,210,232,'hue'),neutral=ringCells(data.gray,244,267,'gray');
function spoke(i){
 let d=phase-i*step, ang=d-step/2,q='';
 data.colors[i].forEach((col,j)=>{
 const r1=272+j*26.4,r2=r1+26.4;
 q+=path(wedge(r1,r2,d-step+.025,d-.025),col,'none');
 let [x,y]=polar((r1+r2)/2,ang),rot=ang+90;
 while(rot>90)rot-=180;while(rot<-90)rot+=180;
 const label=String((i+1)).padStart(2,'0')+'·'+(j+1);
 q+=text(x,y,label,7.3,ink(col),'font-weight="550" transform="rotate('+rot+' '+x+' '+y+')"');
 });
 return q;
}
const angle=i=>phase-(i+.5)*step;
const clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>1-Math.pow(1-clamp(x),3);
function state(t,i){
 let d=.09+((i*37)%71)/71*.30, f=ease((t-d)/(.82-d));
 return {f,op:clamp((t-d)*10)};
}
function groups(){
 let q='<g id="palette"><g id="rotation"><g id="categories">'+category+'</g><g id="neutrals">'+neutral+'</g>';
 for(let i=0;i<N;i++)q+='<g class="spoke" id="spoke'+i+'">'+spoke(i)+'</g>';
 return q+'</g></g><g id="hub" style="pointer-events:auto"></g><g data-wheel-indicator aria-hidden="true" style="pointer-events:none">'+path(wedge(78.5,80,-143.4,-108.6),UI,'none')+'</g><g id="quick" style="pointer-events:auto"></g>'+collapsedButton();
}
let instanceNo=0;
export function installWheel({host=document.getElementById('wheelMount'),onTool,onColor,onToggle=()=>{},toolFor=()=>true}){
 const instance=++instanceNo;
 host.innerHTML='<svg data-wheel="'+instance+'" xmlns="http://www.w3.org/2000/svg" aria-label="마크업 툴휠" role="group" font-family="system-ui,sans-serif"><g transform="translate(0 -52)">'+groups()+'</g></svg>';
 const root=host.firstElementChild,pal=root.querySelector('#palette'),rot=root.querySelector('#rotation'),cat=root.querySelector('#categories'),neu=root.querySelector('#neutrals'),hubEl=root.querySelector('#hub'),quick=root.querySelector('#quick'),collapsed=root.querySelector('#collapsedToggle'),spokes=Array.from({length:N},(_,i)=>root.querySelector('#spoke'+i));
 let t=0,target=0,rotation=0,active='#ff6666',selected=0,weight=2.5,anim=0,inert=0,drag=null,expanded=0,mode=false,available=false,modeAnim=0,destroyed=false;
 const media=matchMedia('(prefers-reduced-motion: reduce)'),reduced=()=>media.matches;
 const indicator=root.querySelector('[data-wheel-indicator]');let indicatorAngle=0,indicatorRaf=0,visualState=null,swatchMotion=null,weightMotion=null;
 function settleIndicator(){cancelAnimationFrame(indicatorRaf);indicatorRaf=0;indicatorAngle=order.indexOf(selected)*36;indicator.setAttribute('transform','rotate('+indicatorAngle+' '+CX+' '+CY+')')}
 function animateIndicator(){cancelAnimationFrame(indicatorRaf);indicatorRaf=0;
  if(!mode||!available||reduced()){settleIndicator();return}
  const from=indicatorAngle,dest=order.indexOf(selected)*36,delta=((dest-from+540)%360)-180,start=performance.now();
  if(Math.abs(delta)<.1){settleIndicator();return}
  const tick=now=>{const q=clamp((now-start)/250);indicatorAngle=from+delta*ease(q);indicator.setAttribute('transform','rotate('+indicatorAngle+' '+CX+' '+CY+')');if(q<1)indicatorRaf=requestAnimationFrame(tick);else settleIndicator()};indicatorRaf=requestAnimationFrame(tick)
 }
 function motionPreference(){if(reduced()){settleIndicator();swatchMotion?.cancel();weightMotion?.cancel();cancelAnimationFrame(anim);cancelAnimationFrame(inert);t=target;renderOpen()}}
 media.addEventListener?.('change',motionPreference);
 function resize(){const w=host.clientWidth,h=host.clientHeight;if(!w||!h)return;let sc=Math.min(1,w/610,h/650);host.parentElement.style.setProperty('--wheel-scale',String(sc));root.setAttribute('viewBox','0 0 '+w/sc+' '+h/sc);root.setAttribute('preserveAspectRatio','none')}
 const observer=new ResizeObserver(resize);observer.observe(host);
 function renderMode(){
  const shown=available;
  hubEl.style.visibility=shown?'visible':'hidden';hubEl.style.pointerEvents=shown?'auto':'none';
  hubEl.querySelectorAll('[data-slot]').forEach(el=>{el.style.opacity='1';el.setAttribute('tabindex',shown&&el.getAttribute('aria-disabled')!=='true'?'0':'-1')});
  const center=hubEl.querySelector('#hubCenter');if(center){center.style.opacity=mode?'1':'.7';const control=center.querySelector('#colorToggle');control?.setAttribute('tabindex',shown&&mode?'0':'-1');control?.setAttribute('aria-disabled',String(!mode))}
  collapsed.style.visibility='hidden';collapsed.style.pointerEvents='none';collapsed.setAttribute('tabindex','-1');
  quick.style.visibility=shown&&t<.199?'visible':'hidden';quick.style.opacity=String((mode?1:.55)*clamp(1-t*5));quick.style.pointerEvents=shown&&mode&&!target?'auto':'none';
  root.style.pointerEvents=available&&mode&&target?'auto':'none';
  indicator.style.visibility=shown&&mode?'visible':'hidden';root.dataset.markup=String(mode);root.dataset.expanded=shown?'1.000':'0.000';
 }
 function renderOpen(){pal.style.visibility=available&&mode&&t>.001?'visible':'hidden';pal.style.opacity=clamp(t*10);host.parentElement.classList.toggle('wheel-open',Boolean(available&&mode&&target));const scale=p=>'translate('+CX+' '+CY+') scale('+p+') translate('+(-CX)+' '+(-CY)+')';cat.setAttribute('transform',scale(.26+.74*ease(t/.58)));neu.setAttribute('transform',scale(.26+.74*ease((t-.055)/.61)));spokes.forEach((el,i)=>{let {f,op}=state(t,i),a=angle(i)*Math.PI/180,dr=-(1-f)*195;el.setAttribute('transform','translate('+dr*Math.cos(a)+' '+dr*Math.sin(a)+')');el.style.opacity=op});renderMode()}
 function renderRot(){rot.setAttribute('transform','rotate('+rotation+' '+CX+' '+CY+')')}
 function renderHub(){
  const previous=visualState,next={active,selected,weight,mode,available};
  if(previous&&Object.keys(next).every(k=>next[k]===previous[k])){renderMode();return}
  const beforeSwatch=hubEl.querySelector('[data-wheel-swatch]'),fromColor=beforeSwatch?getComputedStyle(beforeSwatch).fill:previous?.active;
  swatchMotion?.cancel();weightMotion?.cancel();
  hubEl.innerHTML=hub(active,selected,weight,toolFor,mode);quick.innerHTML=quickPalette(active).replaceAll('quickClip','quickClip'+instance);visualState=next;
  if(mode&&available&&previous?.mode&&previous.available){
   if(previous.selected!==selected)animateIndicator();
   if(previous.active!==active)swatchMotion=visualMotion(hubEl.querySelector('[data-wheel-swatch]'),[{fill:fromColor},{fill:active}],250);
   if(previous.weight!==weight||((previous.selected===3)!==(selected===3)))weightMotion=visualMotion(hubEl.querySelector('[data-wheel-weight]'),[{opacity:.4},{opacity:1}],220)
  }else settleIndicator();
  renderMode()
 }
 function togglePalette(to){if(!available||!mode)return;target=to;cancelAnimationFrame(anim);cancelAnimationFrame(inert);const from=t,start=performance.now(),duration=reduced()?1:(to?700:370)*Math.max(.18,Math.abs(to-from));const tick=now=>{if(destroyed||!mode)return;let q=clamp((now-start)/duration);t=from+(to-from)*q;renderOpen();if(q<1)anim=requestAnimationFrame(tick)};anim=requestAnimationFrame(tick)}
 function resetPalette(){target=t=0;cancelAnimationFrame(anim);cancelAnimationFrame(inert);drag=null;renderOpen()}
 function animateMode(next,immediate=false){next=Boolean(next&&available);if(next===mode&&!immediate)return;mode=next;expanded=available?1:0;resetPalette();cancelAnimationFrame(modeAnim);renderHub()}
 function setAvailable(next){available=Boolean(next);host.hidden=!available;if(!available){animateMode(false,true);host.parentElement.classList.remove('wheel-open')}else{resize();animateMode(false,true)}}
 function geom(e){let p=root.createSVGPoint();p.x=e.clientX;p.y=e.clientY;p=p.matrixTransform(root.getScreenCTM().inverse());p.y+=52;return{x:p.x,y:p.y,r:Math.hypot(p.x-CX,p.y-CY),a:Math.atan2(p.y-CY,p.x-CX)*180/Math.PI}}
 const norm=a=>((a%360)+360)%360;
 function pick(g){let d=norm(phase-(g.a-rotation)),i=Math.floor(d/step),j=Math.floor((g.r-272)/26.4);if(j>=0&&data.colors[i]&&j<data.colors[i].length)return data.colors[i][j];let k=Math.floor(norm(100-(g.a-rotation))/(360/data.gray.length));if(g.r>=244&&g.r<=267)return data.gray[k];if(g.r>=210&&g.r<=232&&light(data.hue[k])>=25)return data.hue[k];return null}
 function color(col){active=col;onColor(col);renderHub()}
 function runSlot(i){if(i===9){onToggle(!mode);return}const id=ids[i];if(mode&&toolFor(id)){selected=i;onTool(id);renderHub();if(target)togglePalette(0)}}
 root.addEventListener('pointerdown',e=>{if(!available)return;cancelAnimationFrame(inert);let g=geom(e);if(!mode){if(g.r<45||g.r>81||order[Math.round(norm(g.a+126)/36)%order.length]!==9)return;}else if(!target&&g.r>81&&!(g.y>=254&&g.y<=273&&g.x>=11&&g.x<165))return;root.setPointerCapture(e.pointerId);drag={...g,last:g.a,time:performance.now(),velocity:0,moved:false,pointerId:e.pointerId,mode};e.stopPropagation();e.preventDefault()});
 root.addEventListener('pointermove',e=>{if(!drag||drag.pointerId!==e.pointerId||!mode||!target||drag.r<190)return;let g=geom(e);if(Math.hypot(g.x-drag.x,g.y-drag.y)>5)drag.moved=true;if(!drag.moved)return;let d=((g.a-drag.last+540)%360)-180,now=performance.now();rotation+=d;drag.velocity=.6*drag.velocity+.4*d/Math.max(8,now-drag.time);drag.time=now;drag.last=g.a;renderRot();e.stopPropagation()});
 root.addEventListener('pointerup',e=>{if(!drag||e.pointerId!==drag.pointerId)return;let d=drag,g=geom(e);drag=null;e.stopPropagation();if(!available||d.mode!==mode)return;
 if(!mode){if(g.r>=45&&g.r<=81&&order[Math.round(norm(g.a+126)/36)%order.length]===9)onToggle(true);return}
 if(d.moved){if(reduced())return;let v=performance.now()-d.time>90?0:Math.max(-1.3,Math.min(1.3,d.velocity)),last=performance.now();const glide=now=>{if(!mode||!target)return;let dt=Math.min(32,now-last);last=now;rotation+=v*dt;v*=Math.exp(-dt/135);renderRot();if(Math.abs(v)>.009)inert=requestAnimationFrame(glide)};inert=requestAnimationFrame(glide);return}
 if(g.r<45){togglePalette(target?0:1);return}
 if(g.r<=81){let slot=Math.round(norm(g.a+126)/36)%order.length;runSlot(order[slot]);return}
 if(!target&&g.y>=254&&g.y<=273&&g.x>=11&&g.x<165){color(quickColors[Math.floor((g.x-11)/22)]);return}
 if(target){let col=pick(g);if(col){color(col);togglePalette(0)}else if(g.r>510||g.r<180)togglePalette(0)}});
 root.addEventListener('pointercancel',()=>drag=null);root.addEventListener('lostpointercapture',()=>drag=null);root.addEventListener('wheel',e=>{if(mode&&target){e.preventDefault();rotation+=e.deltaY*.22;renderRot()}},{passive:false});
 root.addEventListener('keydown',e=>{if(e.key==='Escape'&&mode){e.preventDefault();if(target)togglePalette(0);else onToggle(false);return}if(!['Enter',' '].includes(e.key))return;const btn=e.target.closest?.('[data-action],#collapsedToggle,#colorToggle');if(!btn)return;e.preventDefault();if(btn.id==='collapsedToggle'&&!mode)onToggle(true);else if(btn.id==='colorToggle'&&mode)togglePalette(target?0:1);else if(btn.dataset.action&&(mode||btn.dataset.action==='exit'))runSlot(btn.dataset.action==='exit'?9:ids.indexOf(btn.dataset.action))});
 renderHub();renderOpen();renderRot();setAvailable(false);
 return {show:animateMode,setAvailable,setTool(k){let i=ids.indexOf(k);if(i>=0){selected=i;renderHub()}},setColor(c){active=c;renderHub()},setWeight(w){if(Number.isFinite(w)){weight=w;renderHub()}},destroy(){destroyed=true;setAvailable(false);media.removeEventListener?.('change',motionPreference);cancelAnimationFrame(indicatorRaf);swatchMotion?.cancel();weightMotion?.cancel();observer.disconnect();cancelAnimationFrame(modeAnim);cancelAnimationFrame(anim);cancelAnimationFrame(inert);host.parentElement.classList.remove('wheel-open');host.replaceChildren()}};
}
