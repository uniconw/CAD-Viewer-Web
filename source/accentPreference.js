// Appearance only. No session/account or document data is read or transmitted.
export const ACCENT_KEY='arch-note:accent:v1';
export const ACCENT_DEFAULT='#FFB13B';
export const ACCENT_PRESETS=[
 ['오렌지',ACCENT_DEFAULT],['블루','#4F8EF7'],['그린','#42BA85'],
 ['바이올렛','#9B7AE5'],['핑크','#E47AAE'],['틸','#35B8B5']
];
export const normalizeColor=value=>typeof value==='string'&&/^#?[0-9a-f]{6}$/i.test(value.trim())?'#'+value.trim().replace(/^#/,'').toUpperCase():null;
const channels=c=>c.slice(1).match(/../g).map(n=>parseInt(n,16));
const hex=rgb=>'#'+rgb.map(n=>Math.round(n).toString(16).padStart(2,'0')).join('').toUpperCase();
const mix=(a,b,w)=>hex(channels(a).map((v,i)=>v*(1-w)+channels(b)[i]*w));
const luminance=c=>channels(c).map(x=>x/255).map(x=>x<=.04045?x/12.92:Math.pow((x+.055)/1.055,2.4)).reduce((v,x,i)=>v+x*[.2126,.7152,.0722][i],0);
const contrast=(a,b)=>{const [lo,hi]=[luminance(a),luminance(b)].sort((a,b)=>a-b);return (hi+.05)/(lo+.05)};
export function readableColor(color){
 let visible=color;
 // Dark custom choices remain available, but UI foregrounds need contrast against the dark panel.
 for(let n=1;n<=100&&contrast(visible,'#222222')<4.5;n++)visible=mix(color,'#FFFFFF',n/100);
 return visible;
}
function applyVariables(value){
 const style=document.documentElement.style;
 if(value===ACCENT_DEFAULT){
  for(const prop of ['--accent','--accent-border','--accent-save-border','--accent-surface','--accent-wheel-border'])style.removeProperty(prop);
  return;
 }
 const visible=readableColor(value);
 for(const [prop,val] of Object.entries({'--accent':visible,'--accent-border':mix(visible,'#202020',.45),'--accent-save-border':mix(visible,'#202020',.49),'--accent-surface':mix(visible,'#202020',.88),'--accent-wheel-border':mix(visible,'#202020',.36)}))style.setProperty(prop,val);
}
export function installAccentPreference(){
 const $=id=>document.getElementById(id);
 const toggle=$('accentToggle'),dialog=$('accentDialog'),field=$('accentHex'),swatches=$('accentSwatches'),error=$('accentError'),hint=$('accentHint');
 if(!toggle||!dialog||!field||!swatches||!error||!hint)return;
 let current=ACCENT_DEFAULT;
 try{current=normalizeColor(localStorage.getItem(ACCENT_KEY))||ACCENT_DEFAULT}catch{}
 function sync(value,save=false){
  current=value;applyVariables(current);field.value=current;error.hidden=true;
  const exact=readableColor(current)===current;
  hint.textContent=(exact?'':'어두운 색은 가독성을 위해 밝게 표시합니다. ')+'같은 코드를 다른 기기에 입력할 수 있습니다.';
  toggle.title='포인트 컬러 변경 · '+current;
  for(const btn of swatches.querySelectorAll('button'))btn.setAttribute('aria-pressed',String(btn.dataset.color===current));
  if(save){
   try{localStorage.setItem(ACCENT_KEY,current)}catch{error.textContent='브라우저 저장소를 사용할 수 없어 이번 실행에만 적용됩니다.';error.hidden=false}
  }
 }
 for(const [name,value] of ACCENT_PRESETS){
  const button=document.createElement('button');button.type='button';button.dataset.color=value;button.setAttribute('aria-label',name);button.title=name;button.style.setProperty('--swatch',value);
  const span=document.createElement('span');span.setAttribute('aria-hidden','true');button.append(span);button.addEventListener('click',()=>sync(value,true));swatches.append(button);
 }
 sync(current);
 toggle.addEventListener('click',()=>{
  if(dialog.open)return;
  sync(current);dialog.showModal();toggle.setAttribute('aria-expanded','true');
 });
 dialog.addEventListener('close',()=>{toggle.setAttribute('aria-expanded','false');toggle.focus({preventScroll:true})});
 dialog.addEventListener('click',event=>{
  if(event.target!==dialog)return;
  const r=dialog.getBoundingClientRect();
  if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)dialog.close();
 });
 $('accentDone').addEventListener('click',()=>dialog.close());
 $('accentForm').addEventListener('submit',event=>{
  event.preventDefault();const value=normalizeColor(field.value);
  if(value)sync(value,true);else{error.textContent='6자리 색상 코드(예: #4F8EF7)를 입력하세요.';error.hidden=false;field.focus()}
 });
 $('accentReset').addEventListener('click',()=>sync(ACCENT_DEFAULT,true));
 addEventListener('storage',event=>{if(event.key===ACCENT_KEY)sync(normalizeColor(event.newValue)||ACCENT_DEFAULT)});
 // Errors and warnings keep their familiar orange signal independent of cosmetics.
 const status=$('status');if(status){
  const classify=()=>status.dataset.tone=/실패|오류|경고|중단|손상|확인하지 못|확인할 수 없|지원되지 않|지원하지 않/.test(status.textContent)?'warning':'normal';
  classify();new MutationObserver(classify).observe(status,{childList:true,characterData:true,subtree:true});
 }
}
