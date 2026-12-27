const Pf=(function(){const t=typeof document<"u"&&document.createElement("link").relList;return t&&t.supports&&t.supports("modulepreload")?"modulepreload":"preload"})(),Lf=function(n,t){return new URL(n,t).href},Mc={},Ye=function(t,e,i){let r=Promise.resolve();if(e&&e.length>0){let a=function(h){return Promise.all(h.map(f=>Promise.resolve(f).then(u=>({status:"fulfilled",value:u}),u=>({status:"rejected",reason:u}))))};const o=document.getElementsByTagName("link"),l=document.querySelector("meta[property=csp-nonce]"),c=(l==null?void 0:l.nonce)||(l==null?void 0:l.getAttribute("nonce"));r=a(e.map(h=>{if(h=Lf(h,i),h in Mc)return;Mc[h]=!0;const f=h.endsWith(".css"),u=f?'[rel="stylesheet"]':"";if(!!i)for(let _=o.length-1;_>=0;_--){const m=o[_];if(m.href===h&&(!f||m.rel==="stylesheet"))return}else if(document.querySelector(`link[href="${h}"]${u}`))return;const g=document.createElement("link");if(g.rel=f?"stylesheet":Pf,f||(g.as="script"),g.crossOrigin="",g.href=h,c&&g.setAttribute("nonce",c),document.head.appendChild(g),f)return new Promise((_,m)=>{g.addEventListener("load",_),g.addEventListener("error",()=>m(new Error(`Unable to preload CSS for ${h}`)))})}))}function s(a){const o=new Event("vite:preloadError",{cancelable:!0});if(o.payload=a,window.dispatchEvent(o),!o.defaultPrevented)throw a}return r.then(a=>{for(const o of a||[])o.status==="rejected"&&s(o.reason);return t().catch(s)})},Ku="arch.note.draft.v1:",Ff="arch-note-drafts",fs="drafts",Ls=1024*1024,If=n=>Array.from(new Uint8Array(n),t=>t.toString(16).padStart(2,"0")).join("");async function Uf(n){var i;if(!((i=globalThis.crypto)!=null&&i.subtle))throw Error("안전한 파일 식별 기능을 사용할 수 없습니다.");const t=Math.ceil(n.size/Ls),e=new Uint8Array(t*32+8);new DataView(e.buffer).setBigUint64(0,BigInt(n.size),!1);for(let r=0,s=0;r<n.size;r+=Ls,s++){const a=await n.slice(r,r+Ls).arrayBuffer();if(a.byteLength!==Math.min(Ls,n.size-r))throw Error("원본 파일을 모두 읽지 못했습니다.");e.set(new Uint8Array(await crypto.subtle.digest("SHA-256",a)),8+s*32)}return"sha256-tree-1m-v1:"+If(await crypto.subtle.digest("SHA-256",e))}const Nf=n=>n.name.split(".").at(-1).toLowerCase(),Bf=new Set(["pen","fountain","highlight","cloud","leader","arrow","dim","label"]),Sc=n=>n&&Bf.has(n.kind)&&Array.isArray(n.points)&&n.points.length>0&&n.points.every(t=>t&&Number.isFinite(t.x)&&Number.isFinite(t.y))&&typeof n.color=="string"&&/^#[0-9a-f]{6}$/i.test(n.color)&&["size","weight","width"].every(t=>n[t]==null||Number.isFinite(n[t])&&n[t]>0)&&(n.text==null||typeof n.text=="string");function ju(n,t){return(n==null?void 0:n.kind)!==t?!1:t==="cad"?Array.isArray(n.marks)&&n.marks.every(Sc):Array.isArray(n.pages)&&n.pages.every(e=>Array.isArray(e)&&Number.isSafeInteger(e[0])&&e[0]>=0&&Array.isArray(e[1])&&e[1].every(Sc))&&Number.isSafeInteger(n.current)&&n.current>=0}let Fs;function Qu(){return Fs||(Fs=new Promise((n,t)=>{try{const e=indexedDB.open(Ff,1);e.onupgradeneeded=()=>e.result.createObjectStore(fs),e.onsuccess=()=>n(e.result),e.onerror=()=>t(e.error||Error("임시저장 DB 열기 실패")),e.onblocked=()=>t(Error("임시저장 DB 사용 중"))}catch(e){t(e)}}).catch(n=>{throw Fs=null,n})),Fs}async function Of(n){const t=await Qu();return new Promise((e,i)=>{const r=t.transaction(fs).objectStore(fs).get(n);r.onsuccess=()=>e(r.result),r.onerror=()=>i(r.error)})}async function zf(n,t){const e=await Qu();return new Promise((i,r)=>{const s=e.transaction(fs,"readwrite"),a=s.objectStore(fs),o=a.get(n);let l=!1;o.onsuccess=()=>{if(o.result&&o.result.rev>t.rev){l=!0;return}a.put(t,n)},s.oncomplete=()=>i(l?"conflict":!0),s.onabort=s.onerror=()=>r(s.error||Error("임시저장 실패"))})}function wa(n){try{return JSON.parse(localStorage.getItem(n))}catch{return null}}function Ec(n,t){try{const e=JSON.stringify(t);return e.length>75e4?!1:(localStorage.setItem(n,e),!0)}catch{return!1}}const kf=(n,t)=>n?t?n.rev>=t.rev?n:t:n:t,Hf=(n,t)=>n&&n.schema===1&&Number.isSafeInteger(n.rev)&&(n.deleted===!0||ju(n.payload,t)),Ac=n=>Math.max(Date.now()*1e3,n+1),bc=n=>globalThis.structuredClone?structuredClone(n):JSON.parse(JSON.stringify(n));function Oa(n="",t=!1){const e=document.getElementById("draftStatus");e&&(e.hidden=!n,e.textContent=n,e.dataset.warning=String(t),e.title=t?n:"이 기기에만 임시저장됩니다. 원본 파일을 다시 열면 복구할 수 있습니다.")}let Ni=null;function th(n){Ni=n||null,Oa((n==null?void 0:n.notice)||"",!!(n!=null&&n.warning))}async function eh(){return await(Ni==null?void 0:Ni.flush())??!0}function Vf(n){Ni===n&&(Ni=null,Oa())}async function nh(n,t){let e;try{e=Ku+Nf(n)+":"+await Uf(n)}catch{return Ka(null,t,null,"임시저장 불가 · 직접 저장 필요",!0)}const i=wa(e);let r=null,s=!1;try{r=await Of(e)}catch{s=!0}const a=kf(i,r);if(a&&!Hf(a,t))return Ka(null,t,null,"복구본 형식 확인 필요 · 기존 복구본 보존",!0);const o=a&&!a.deleted;return Ka(e,t,a,o?"임시 마크업 복구됨":s?"임시저장: 브라우저 저장소 제한":"",s&&!o)}function Ka(n,t,e,i,r=!1){let s=(e==null?void 0:e.rev)||0,a=Promise.resolve(),o=!1,l=e,c=!1,h=!!e,f=!1;const u={notice:i,warning:r,recovered:e&&!e.deleted?bc(e.payload):null,write(_){var p;if(o||!ju(_,t))return;if(f=!1,!n){d("임시저장 불가 · 직접 저장 필요",!0),a=Promise.resolve(!1);return}if((((p=wa(n))==null?void 0:p.rev)||0)>s){d("다른 창에서 변경됨 · 직접 저장 필요",!0);return}const m={schema:1,rev:Ac(s),payload:bc(_)};s=m.rev,l=m,c=Ec(n,m),h||(h=c),d(c?"기기 임시저장 완료":"기기 임시저장 중…"),g(m,c)},async clear(){var p;if(!n||!l||(await a,!h))return!0;if((((p=wa(n))==null?void 0:p.rev)||0)>s)return d("다른 창의 복구본은 삭제하지 않았습니다.",!0),!1;const _={schema:1,rev:Ac(s),deleted:!0};s=_.rev,l=_,c=Ec(n,_);const m=await g(_,c);return m||d("임시저장 삭제 실패 · 현재 작업 유지",!0),m},close(){o=!0,Vf(u)},exportRequested(){f=!0},flush(){return f?Promise.resolve(!0):a}};function d(_,m=!1){u.notice=_,u.warning=m,Ni===u&&Oa(_,m)}function g(_,m){return a=a.catch(()=>!1).then(async()=>{let p=!1;try{p=await zf(n,_)}catch{}return p===!0&&(h=!0),p==="conflict"?(d("다른 창에서 변경됨 · 직접 저장 필요",!0),!1):_.rev!==s?p||m:!p&&!m?(d("임시저장 실패 · 저장공간 확인 후 직접 저장",!0),!1):(_.deleted?d(""):d(p||m?"기기 임시저장 완료":"임시저장 실패",!(p||m)),!0)}),a}return u}function Gf(){var n;try{for(let t=0;t<localStorage.length;t++){const e=localStorage.key(t);if(e!=null&&e.startsWith(Ku)&&!((n=wa(e))!=null&&n.deleted)){Oa("같은 원본을 열면 임시 마크업 복구");return}}}catch{}}const Wf="cubic-bezier(.22,.61,.36,1)",vi=()=>{var n;return(n=window.matchMedia)==null?void 0:n.call(window,"(prefers-reduced-motion: reduce)").matches},Bi=new WeakMap;function Yi(n){const t=Bi.get(n);t&&t()}function ih(n,t,e){if(Yi(n),vi()||typeof t.animate!="function"){t.remove();return}const i=t.animate([{opacity:1},{opacity:0}],{duration:e,easing:Wf,fill:"both"}),r=()=>{Bi.get(n)===r&&Bi.delete(n),i.cancel(),t.remove(),t instanceof HTMLCanvasElement&&(t.width=t.height=0)};Bi.set(n,r),i.onfinish=r,i.oncancel=()=>{t.isConnected&&r()}}function Xf(n,t){var u,d;Yi(n);const e=(u=window.matchMedia)==null?void 0:u.call(window,"(prefers-reduced-motion: reduce)");if(e!=null&&e.matches||typeof t.animate!="function"){t.remove();return}let i=null,r=0,s=0,a=!1;t.classList.add("opening-veil"),t.dataset.openingPhase="waiting";const o=()=>{var g;a||(a=!0,Bi.get(n)===o&&Bi.delete(n),cancelAnimationFrame(r),cancelAnimationFrame(s),document.removeEventListener("visibilitychange",h),(g=e==null?void 0:e.removeEventListener)==null||g.call(e,"change",f),i&&(i.onfinish=null,i.oncancel=null,i.cancel()),t.remove())},l=()=>{if(s=0,!(a||document.hidden)){if(e!=null&&e.matches){o();return}i=t.animate([{opacity:1,offset:0},{opacity:.82,offset:.3},{opacity:.37,offset:.7},{opacity:0,offset:1}],{duration:700,easing:"cubic-bezier(.28,.12,.48,1)",fill:"both"}),t.dataset.openingPhase="playing",i.onfinish=o,i.oncancel=o}},c=()=>{a||document.hidden||i||r||s||(r=requestAnimationFrame(()=>{r=0,!a&&!document.hidden&&(s=requestAnimationFrame(l))}))};function h(){a||(document.hidden?(cancelAnimationFrame(r),cancelAnimationFrame(s),r=s=0,i&&i.playState==="running"&&i.pause()):i?i.playState==="paused"&&i.play():c())}function f(){e!=null&&e.matches&&o()}Bi.set(n,o),document.addEventListener("visibilitychange",h),(d=e==null?void 0:e.addEventListener)==null||d.call(e,"change",f),c()}function qf(n,t){if(Yi(n),vi()||n.hidden)return;const e=n.cloneNode(!0);e.removeAttribute("id"),e.removeAttribute("role"),e.setAttribute("aria-hidden","true"),e.setAttribute("inert",""),e.classList.add("workspace-veil"),e.hidden=!1;for(const i of e.querySelectorAll("[id]"))i.removeAttribute("id");n.parentElement.append(e),t===700?Xf(n,e):ih(n,e,t)}function Yf(n,t,e,i){if(Yi(n),vi()||!e.width||!e.height)return null;const r=e.getBoundingClientRect(),s=t.getBoundingClientRect(),a=n.getBoundingClientRect(),o=Math.max(r.left,s.left),l=Math.max(r.top,s.top),c=Math.min(r.right,s.right),h=Math.min(r.bottom,s.bottom),f=c-o,u=h-l;if(f<1||u<1||r.width<=0||r.height<=0)return null;const d=Math.min(1,Math.sqrt(15e5/(f*u))),g=document.createElement("canvas");g.width=Math.max(1,Math.round(f*d)),g.height=Math.max(1,Math.round(u*d)),g.className="page-veil",g.setAttribute("aria-hidden","true"),g.setAttribute("inert",""),Object.assign(g.style,{left:o-a.left+"px",top:l-a.top+"px",width:f+"px",height:u+"px"});const _=g.getContext("2d");if(!_)return null;try{for(const m of[e,i])m.width&&m.height&&_.drawImage(m,(o-r.left)/r.width*m.width,(l-r.top)/r.height*m.height,f/r.width*m.width,u/r.height*m.height,0,0,g.width,g.height)}catch{return g.width=g.height=0,null}return g}function $f(n,t){t&&(n.append(t),ih(n,t,370))}const Zf="cubic-bezier(.22,.61,.36,1)";function Hi(n,t,e=250,i={}){var l,c;if(!n||vi()||!n.animate)return null;let r;try{r=n.animate(t,{duration:e,easing:Zf,...i})}catch{return null}const s=(l=window.matchMedia)==null?void 0:l.call(window,"(prefers-reduced-motion: reduce)"),a=()=>{var h;(h=s==null?void 0:s.removeEventListener)==null||h.call(s,"change",o)},o=()=>{s.matches&&r.cancel()};return(c=s==null?void 0:s.addEventListener)==null||c.call(s,"change",o),r.addEventListener("finish",a,{once:!0}),r.addEventListener("cancel",a,{once:!0}),r}const Tc=new WeakMap;function rh(n){let t=Tc.get(n);if(t)return t;t={anchor:null,animation:null,ghost:null},Tc.set(n,t),n.addEventListener("submit",e=>{var i,r;e.defaultPrevented||((i=e.target.getAttribute("method"))==null?void 0:i.toLowerCase())!=="dialog"||(e.preventDefault(),n.dataset.savingBusy!=="true"&&qn(n,((r=e.submitter)==null?void 0:r.value)||""))}),n.addEventListener("cancel",e=>{e.defaultPrevented||(e.preventDefault(),n.dataset.savingBusy!=="true"&&qn(n))});for(const e of["pointerdown","keydown","touchstart"])n.addEventListener(e,()=>{var i;return(i=t.animation)==null?void 0:i.cancel()},{capture:!0,passive:!0});return t}function sh(n,t){const e=(t==null?void 0:t.isConnected)&&t.getBoundingClientRect(),i=e!=null&&e.width?Math.max(0,Math.min(n.width,e.left+e.width/2-n.left)):n.width/2,r=e!=null&&e.height?Math.max(0,Math.min(n.height,e.top+e.height/2-n.top)):0;return i+"px "+r+"px"}function Vl(n,t){var a,o;const e=rh(n);(a=e.ghost)==null||a.call(e),(o=e.animation)==null||o.cancel(),e.anchor=t,n.open||n.showModal();const i=sh(n.getBoundingClientRect(),t),r=document.createElement("span");if(r.className="panel-motion-surface",r.setAttribute("aria-hidden","true"),r.setAttribute("inert",""),r.style.transformOrigin=i,vi())return;n.append(r);const s=Hi(r,[{opacity:.62,transform:"scale(.955)"},{opacity:0,transform:"scale(1)"}],280);if(e.animation=s,s){const l=()=>r.remove();s.addEventListener("finish",l,{once:!0}),s.addEventListener("cancel",l,{once:!0})}else r.remove()}function qn(n,t){var i,r,s;if(!(n!=null&&n.open))return;const e=rh(n);if((i=e.animation)==null||i.cancel(),(r=e.ghost)==null||r.call(e),!vi()&&n.animate){const a=n.getBoundingClientRect(),o=n.cloneNode(!0);for(const f of[o,...o.querySelectorAll("[id]")])f.id&&(f.dataset.motionCopy=f.id,f.removeAttribute("id"));for(const f of o.querySelectorAll("[data-export],[data-prepare],[data-download],[data-save-feedback]"))for(const u of["data-export","data-prepare","data-download","data-save-feedback"])f.hasAttribute(u)&&(u==="data-prepare"&&f.setAttribute("data-motion-prepare",""),f.removeAttribute(u));(s=o.querySelector(".panel-motion-surface"))==null||s.remove(),o.setAttribute("aria-hidden","true"),o.setAttribute("inert",""),o.classList.add("panel-motion-copy"),Object.assign(o.style,{position:"fixed",inset:"auto",left:a.left+"px",top:a.top+"px",width:a.width+"px",height:a.height+"px",margin:"0",transformOrigin:sh(a,e.anchor)}),document.body.append(o);const l=Hi(o,[{opacity:.85,transform:"scale(1)"},{opacity:0,transform:"scale(.955)"}],370);let c=!1;const h=()=>{if(!c){c=!0,l==null||l.cancel(),o.remove(),e.ghost===h&&(e.ghost=null);for(const f of["pointerdown","touchstart","keydown"])window.removeEventListener(f,h,!0)}};if(l){e.ghost=h,l.addEventListener("finish",h,{once:!0}),l.addEventListener("cancel",h,{once:!0});for(const f of["pointerdown","touchstart","keydown"])window.addEventListener(f,h,{capture:!0,passive:!0})}else h()}t===void 0?n.close():n.close(t)}function Jf(n){vi()||[...n.children].slice(0,10).forEach((t,e)=>Hi(t,[{opacity:.3},{opacity:1}],270,{delay:Math.min(e*22,132),fill:"backwards"}))}const Ca=new WeakMap;function Oi(n){if(n){for(const t of n.querySelectorAll("[data-save-feedback]"))clearTimeout(Ca.get(t)),Ca.delete(t),t.removeAttribute("data-save-feedback");n.removeAttribute("data-saving-busy"),n.removeAttribute("aria-busy")}}function ah(n,t){Oi(n),n.dataset.savingBusy="true",n.setAttribute("aria-busy","true"),t.dataset.saveFeedback="working"}function No(n,t){Oi(n),!(!t||t.hidden)&&(t.dataset.saveFeedback="ready",Ca.set(t,setTimeout(()=>{t.removeAttribute("data-save-feedback"),Ca.delete(t)},1200)))}const _a=new WeakMap;function oh(n){const t=_a.get(n);t==null||t()}function Kf(n,t){if(oh(n),vi())return;const e=document.createElement("span");e.className="page-target-highlight",e.setAttribute("aria-hidden","true"),e.setAttribute("inert",""),n.append(e);const i=Hi(e,[{opacity:.85},{opacity:.65,offset:.25},{opacity:0}],700),r=Hi(t,[{color:"#ffb13b"},{color:"#ffb13b",offset:.25},{color:getComputedStyle(t).color}],700);let s=!1;const a=()=>{s||(s=!0,i==null||i.cancel(),r==null||r.cancel(),e.remove(),_a.get(n)===a&&_a.delete(n))};i?(_a.set(n,a),i.addEventListener("finish",a,{once:!0}),i.addEventListener("cancel",a,{once:!0})):a()}/**
 * @license
 * Copyright 2010-2024 Three.js Authors
 * SPDX-License-Identifier: MIT
 */const Gl="172",my={ROTATE:0,DOLLY:1,PAN:2},gy={ROTATE:0,PAN:1,DOLLY_PAN:2,DOLLY_ROTATE:3},jf=0,wc=1,Qf=2,lh=1,td=2,Bn=3,di=0,He=1,On=2,ci=0,Er=1,Cc=2,Rc=3,Dc=4,ed=5,Di=100,nd=101,id=102,rd=103,sd=104,ad=200,od=201,ld=202,cd=203,Bo=204,Oo=205,ud=206,hd=207,fd=208,dd=209,pd=210,md=211,gd=212,_d=213,vd=214,zo=0,ko=1,Ho=2,Dr=3,Vo=4,Go=5,Wo=6,Xo=7,ch=0,xd=1,yd=2,ui=0,Md=1,Sd=2,Ed=3,Ad=4,bd=5,Td=6,wd=7,uh=300,Pr=301,Lr=302,qo=303,Yo=304,za=306,$o=1e3,Fi=1001,Zo=1002,Ze=1003,Cd=1004,Is=1005,An=1006,ja=1007,Ii=1008,Yn=1009,hh=1010,fh=1011,ds=1012,Wl=1013,Vi=1014,zn=1015,As=1016,Xl=1017,ql=1018,Fr=1020,dh=35902,ph=1021,mh=1022,gn=1023,gh=1024,_h=1025,Ar=1026,Ir=1027,vh=1028,Yl=1029,xh=1030,$l=1031,Zl=1033,va=33776,xa=33777,ya=33778,Ma=33779,Jo=35840,Ko=35841,jo=35842,Qo=35843,tl=36196,el=37492,nl=37496,il=37808,rl=37809,sl=37810,al=37811,ol=37812,ll=37813,cl=37814,ul=37815,hl=37816,fl=37817,dl=37818,pl=37819,ml=37820,gl=37821,Sa=36492,_l=36494,vl=36495,yh=36283,xl=36284,yl=36285,Ml=36286,Rd=3200,Dd=3201,Pd=0,Ld=1,ri="",rn="srgb",Ur="srgb-linear",Ra="linear",le="srgb",Ki=7680,Pc=519,Fd=512,Id=513,Ud=514,Mh=515,Nd=516,Bd=517,Od=518,zd=519,Sl=35044,Lc="300 es",kn=2e3,Da=2001;class $i{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});const i=this._listeners;i[t]===void 0&&(i[t]=[]),i[t].indexOf(e)===-1&&i[t].push(e)}hasEventListener(t,e){if(this._listeners===void 0)return!1;const i=this._listeners;return i[t]!==void 0&&i[t].indexOf(e)!==-1}removeEventListener(t,e){if(this._listeners===void 0)return;const r=this._listeners[t];if(r!==void 0){const s=r.indexOf(e);s!==-1&&r.splice(s,1)}}dispatchEvent(t){if(this._listeners===void 0)return;const i=this._listeners[t.type];if(i!==void 0){t.target=this;const r=i.slice(0);for(let s=0,a=r.length;s<a;s++)r[s].call(this,t);t.target=null}}}const Ce=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];let Fc=1234567;const es=Math.PI/180,ps=180/Math.PI;function Tn(){const n=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,i=Math.random()*4294967295|0;return(Ce[n&255]+Ce[n>>8&255]+Ce[n>>16&255]+Ce[n>>24&255]+"-"+Ce[t&255]+Ce[t>>8&255]+"-"+Ce[t>>16&15|64]+Ce[t>>24&255]+"-"+Ce[e&63|128]+Ce[e>>8&255]+"-"+Ce[e>>16&255]+Ce[e>>24&255]+Ce[i&255]+Ce[i>>8&255]+Ce[i>>16&255]+Ce[i>>24&255]).toLowerCase()}function zt(n,t,e){return Math.max(t,Math.min(e,n))}function Jl(n,t){return(n%t+t)%t}function kd(n,t,e,i,r){return i+(n-t)*(r-i)/(e-t)}function Hd(n,t,e){return n!==t?(e-n)/(t-n):0}function ns(n,t,e){return(1-e)*n+e*t}function Vd(n,t,e,i){return ns(n,t,1-Math.exp(-e*i))}function Gd(n,t=1){return t-Math.abs(Jl(n,t*2)-t)}function Wd(n,t,e){return n<=t?0:n>=e?1:(n=(n-t)/(e-t),n*n*(3-2*n))}function Xd(n,t,e){return n<=t?0:n>=e?1:(n=(n-t)/(e-t),n*n*n*(n*(n*6-15)+10))}function qd(n,t){return n+Math.floor(Math.random()*(t-n+1))}function Yd(n,t){return n+Math.random()*(t-n)}function $d(n){return n*(.5-Math.random())}function Zd(n){n!==void 0&&(Fc=n);let t=Fc+=1831565813;return t=Math.imul(t^t>>>15,t|1),t^=t+Math.imul(t^t>>>7,t|61),((t^t>>>14)>>>0)/4294967296}function Jd(n){return n*es}function Kd(n){return n*ps}function jd(n){return(n&n-1)===0&&n!==0}function Qd(n){return Math.pow(2,Math.ceil(Math.log(n)/Math.LN2))}function tp(n){return Math.pow(2,Math.floor(Math.log(n)/Math.LN2))}function ep(n,t,e,i,r){const s=Math.cos,a=Math.sin,o=s(e/2),l=a(e/2),c=s((t+i)/2),h=a((t+i)/2),f=s((t-i)/2),u=a((t-i)/2),d=s((i-t)/2),g=a((i-t)/2);switch(r){case"XYX":n.set(o*h,l*f,l*u,o*c);break;case"YZY":n.set(l*u,o*h,l*f,o*c);break;case"ZXZ":n.set(l*f,l*u,o*h,o*c);break;case"XZX":n.set(o*h,l*g,l*d,o*c);break;case"YXY":n.set(l*d,o*h,l*g,o*c);break;case"ZYZ":n.set(l*g,l*d,o*h,o*c);break;default:console.warn("THREE.MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+r)}}function pn(n,t){switch(t.constructor){case Float32Array:return n;case Uint32Array:return n/4294967295;case Uint16Array:return n/65535;case Uint8Array:return n/255;case Int32Array:return Math.max(n/2147483647,-1);case Int16Array:return Math.max(n/32767,-1);case Int8Array:return Math.max(n/127,-1);default:throw new Error("Invalid component type.")}}function se(n,t){switch(t.constructor){case Float32Array:return n;case Uint32Array:return Math.round(n*4294967295);case Uint16Array:return Math.round(n*65535);case Uint8Array:return Math.round(n*255);case Int32Array:return Math.round(n*2147483647);case Int16Array:return Math.round(n*32767);case Int8Array:return Math.round(n*127);default:throw new Error("Invalid component type.")}}const _y={DEG2RAD:es,RAD2DEG:ps,generateUUID:Tn,clamp:zt,euclideanModulo:Jl,mapLinear:kd,inverseLerp:Hd,lerp:ns,damp:Vd,pingpong:Gd,smoothstep:Wd,smootherstep:Xd,randInt:qd,randFloat:Yd,randFloatSpread:$d,seededRandom:Zd,degToRad:Jd,radToDeg:Kd,isPowerOfTwo:jd,ceilPowerOfTwo:Qd,floorPowerOfTwo:tp,setQuaternionFromProperEuler:ep,normalize:se,denormalize:pn};class Mt{constructor(t=0,e=0){Mt.prototype.isVector2=!0,this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){const e=this.x,i=this.y,r=t.elements;return this.x=r[0]*e+r[3]*i+r[6],this.y=r[1]*e+r[4]*i+r[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=zt(this.x,t.x,e.x),this.y=zt(this.y,t.y,e.y),this}clampScalar(t,e){return this.x=zt(this.x,t,e),this.y=zt(this.y,t,e),this}clampLength(t,e){const i=this.length();return this.divideScalar(i||1).multiplyScalar(zt(i,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){const e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;const i=this.dot(t)/e;return Math.acos(zt(i,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){const e=this.x-t.x,i=this.y-t.y;return e*e+i*i}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,i){return this.x=t.x+(e.x-t.x)*i,this.y=t.y+(e.y-t.y)*i,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){const i=Math.cos(e),r=Math.sin(e),s=this.x-t.x,a=this.y-t.y;return this.x=s*i-a*r+t.x,this.y=s*r+a*i+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}}class Ot{constructor(t,e,i,r,s,a,o,l,c){Ot.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,i,r,s,a,o,l,c)}set(t,e,i,r,s,a,o,l,c){const h=this.elements;return h[0]=t,h[1]=r,h[2]=o,h[3]=e,h[4]=s,h[5]=l,h[6]=i,h[7]=a,h[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){const e=this.elements,i=t.elements;return e[0]=i[0],e[1]=i[1],e[2]=i[2],e[3]=i[3],e[4]=i[4],e[5]=i[5],e[6]=i[6],e[7]=i[7],e[8]=i[8],this}extractBasis(t,e,i){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),i.setFromMatrix3Column(this,2),this}setFromMatrix4(t){const e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){const i=t.elements,r=e.elements,s=this.elements,a=i[0],o=i[3],l=i[6],c=i[1],h=i[4],f=i[7],u=i[2],d=i[5],g=i[8],_=r[0],m=r[3],p=r[6],b=r[1],E=r[4],S=r[7],D=r[2],C=r[5],A=r[8];return s[0]=a*_+o*b+l*D,s[3]=a*m+o*E+l*C,s[6]=a*p+o*S+l*A,s[1]=c*_+h*b+f*D,s[4]=c*m+h*E+f*C,s[7]=c*p+h*S+f*A,s[2]=u*_+d*b+g*D,s[5]=u*m+d*E+g*C,s[8]=u*p+d*S+g*A,this}multiplyScalar(t){const e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){const t=this.elements,e=t[0],i=t[1],r=t[2],s=t[3],a=t[4],o=t[5],l=t[6],c=t[7],h=t[8];return e*a*h-e*o*c-i*s*h+i*o*l+r*s*c-r*a*l}invert(){const t=this.elements,e=t[0],i=t[1],r=t[2],s=t[3],a=t[4],o=t[5],l=t[6],c=t[7],h=t[8],f=h*a-o*c,u=o*l-h*s,d=c*s-a*l,g=e*f+i*u+r*d;if(g===0)return this.set(0,0,0,0,0,0,0,0,0);const _=1/g;return t[0]=f*_,t[1]=(r*c-h*i)*_,t[2]=(o*i-r*a)*_,t[3]=u*_,t[4]=(h*e-r*l)*_,t[5]=(r*s-o*e)*_,t[6]=d*_,t[7]=(i*l-c*e)*_,t[8]=(a*e-i*s)*_,this}transpose(){let t;const e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){const e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,i,r,s,a,o){const l=Math.cos(s),c=Math.sin(s);return this.set(i*l,i*c,-i*(l*a+c*o)+a+t,-r*c,r*l,-r*(-c*a+l*o)+o+e,0,0,1),this}scale(t,e){return this.premultiply(Qa.makeScale(t,e)),this}rotate(t){return this.premultiply(Qa.makeRotation(-t)),this}translate(t,e){return this.premultiply(Qa.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){const e=Math.cos(t),i=Math.sin(t);return this.set(e,-i,0,i,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){const e=this.elements,i=t.elements;for(let r=0;r<9;r++)if(e[r]!==i[r])return!1;return!0}fromArray(t,e=0){for(let i=0;i<9;i++)this.elements[i]=t[i+e];return this}toArray(t=[],e=0){const i=this.elements;return t[e]=i[0],t[e+1]=i[1],t[e+2]=i[2],t[e+3]=i[3],t[e+4]=i[4],t[e+5]=i[5],t[e+6]=i[6],t[e+7]=i[7],t[e+8]=i[8],t}clone(){return new this.constructor().fromArray(this.elements)}}const Qa=new Ot;function Sh(n){for(let t=n.length-1;t>=0;--t)if(n[t]>=65535)return!0;return!1}function ms(n){return document.createElementNS("http://www.w3.org/1999/xhtml",n)}function np(){const n=ms("canvas");return n.style.display="block",n}const Ic={};function mr(n){n in Ic||(Ic[n]=!0,console.warn(n))}function ip(n,t,e){return new Promise(function(i,r){function s(){switch(n.clientWaitSync(t,n.SYNC_FLUSH_COMMANDS_BIT,0)){case n.WAIT_FAILED:r();break;case n.TIMEOUT_EXPIRED:setTimeout(s,e);break;default:i()}}setTimeout(s,e)})}function rp(n){const t=n.elements;t[2]=.5*t[2]+.5*t[3],t[6]=.5*t[6]+.5*t[7],t[10]=.5*t[10]+.5*t[11],t[14]=.5*t[14]+.5*t[15]}function sp(n){const t=n.elements;t[11]===-1?(t[10]=-t[10]-1,t[14]=-t[14]):(t[10]=-t[10],t[14]=-t[14]+1)}const Uc=new Ot().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),Nc=new Ot().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function ap(){const n={enabled:!0,workingColorSpace:Ur,spaces:{},convert:function(r,s,a){return this.enabled===!1||s===a||!s||!a||(this.spaces[s].transfer===le&&(r.r=Gn(r.r),r.g=Gn(r.g),r.b=Gn(r.b)),this.spaces[s].primaries!==this.spaces[a].primaries&&(r.applyMatrix3(this.spaces[s].toXYZ),r.applyMatrix3(this.spaces[a].fromXYZ)),this.spaces[a].transfer===le&&(r.r=br(r.r),r.g=br(r.g),r.b=br(r.b))),r},fromWorkingColorSpace:function(r,s){return this.convert(r,this.workingColorSpace,s)},toWorkingColorSpace:function(r,s){return this.convert(r,s,this.workingColorSpace)},getPrimaries:function(r){return this.spaces[r].primaries},getTransfer:function(r){return r===ri?Ra:this.spaces[r].transfer},getLuminanceCoefficients:function(r,s=this.workingColorSpace){return r.fromArray(this.spaces[s].luminanceCoefficients)},define:function(r){Object.assign(this.spaces,r)},_getMatrix:function(r,s,a){return r.copy(this.spaces[s].toXYZ).multiply(this.spaces[a].fromXYZ)},_getDrawingBufferColorSpace:function(r){return this.spaces[r].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(r=this.workingColorSpace){return this.spaces[r].workingColorSpaceConfig.unpackColorSpace}},t=[.64,.33,.3,.6,.15,.06],e=[.2126,.7152,.0722],i=[.3127,.329];return n.define({[Ur]:{primaries:t,whitePoint:i,transfer:Ra,toXYZ:Uc,fromXYZ:Nc,luminanceCoefficients:e,workingColorSpaceConfig:{unpackColorSpace:rn},outputColorSpaceConfig:{drawingBufferColorSpace:rn}},[rn]:{primaries:t,whitePoint:i,transfer:le,toXYZ:Uc,fromXYZ:Nc,luminanceCoefficients:e,outputColorSpaceConfig:{drawingBufferColorSpace:rn}}}),n}const Qt=ap();function Gn(n){return n<.04045?n*.0773993808:Math.pow(n*.9478672986+.0521327014,2.4)}function br(n){return n<.0031308?n*12.92:1.055*Math.pow(n,.41666)-.055}let ji;class op{static getDataURL(t){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let e;if(t instanceof HTMLCanvasElement)e=t;else{ji===void 0&&(ji=ms("canvas")),ji.width=t.width,ji.height=t.height;const i=ji.getContext("2d");t instanceof ImageData?i.putImageData(t,0,0):i.drawImage(t,0,0,t.width,t.height),e=ji}return e.width>2048||e.height>2048?(console.warn("THREE.ImageUtils.getDataURL: Image converted to jpg for performance reasons",t),e.toDataURL("image/jpeg",.6)):e.toDataURL("image/png")}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){const e=ms("canvas");e.width=t.width,e.height=t.height;const i=e.getContext("2d");i.drawImage(t,0,0,t.width,t.height);const r=i.getImageData(0,0,t.width,t.height),s=r.data;for(let a=0;a<s.length;a++)s[a]=Gn(s[a]/255)*255;return i.putImageData(r,0,0),e}else if(t.data){const e=t.data.slice(0);for(let i=0;i<e.length;i++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[i]=Math.floor(Gn(e[i]/255)*255):e[i]=Gn(e[i]);return{data:e,width:t.width,height:t.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}}let lp=0;class Eh{constructor(t=null){this.isSource=!0,Object.defineProperty(this,"id",{value:lp++}),this.uuid=Tn(),this.data=t,this.dataReady=!0,this.version=0}set needsUpdate(t){t===!0&&this.version++}toJSON(t){const e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];const i={uuid:this.uuid,url:""},r=this.data;if(r!==null){let s;if(Array.isArray(r)){s=[];for(let a=0,o=r.length;a<o;a++)r[a].isDataTexture?s.push(to(r[a].image)):s.push(to(r[a]))}else s=to(r);i.url=s}return e||(t.images[this.uuid]=i),i}}function to(n){return typeof HTMLImageElement<"u"&&n instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&n instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&n instanceof ImageBitmap?op.getDataURL(n):n.data?{data:Array.from(n.data),width:n.width,height:n.height,type:n.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}let cp=0;class Te extends $i{constructor(t=Te.DEFAULT_IMAGE,e=Te.DEFAULT_MAPPING,i=Fi,r=Fi,s=An,a=Ii,o=gn,l=Yn,c=Te.DEFAULT_ANISOTROPY,h=ri){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:cp++}),this.uuid=Tn(),this.name="",this.source=new Eh(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=i,this.wrapT=r,this.magFilter=s,this.minFilter=a,this.anisotropy=c,this.format=o,this.internalFormat=null,this.type=l,this.offset=new Mt(0,0),this.repeat=new Mt(1,1),this.center=new Mt(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Ot,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.pmremVersion=0}get image(){return this.source.data}set image(t=null){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.renderTarget=t.renderTarget,this.isRenderTargetTexture=t.isRenderTargetTexture,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}toJSON(t){const e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];const i={metadata:{version:4.6,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(i.userData=this.userData),e||(t.textures[this.uuid]=i),i}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==uh)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case $o:t.x=t.x-Math.floor(t.x);break;case Fi:t.x=t.x<0?0:1;break;case Zo:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case $o:t.y=t.y-Math.floor(t.y);break;case Fi:t.y=t.y<0?0:1;break;case Zo:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}}Te.DEFAULT_IMAGE=null;Te.DEFAULT_MAPPING=uh;Te.DEFAULT_ANISOTROPY=1;class he{constructor(t=0,e=0,i=0,r=1){he.prototype.isVector4=!0,this.x=t,this.y=e,this.z=i,this.w=r}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,i,r){return this.x=t,this.y=e,this.z=i,this.w=r,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){const e=this.x,i=this.y,r=this.z,s=this.w,a=t.elements;return this.x=a[0]*e+a[4]*i+a[8]*r+a[12]*s,this.y=a[1]*e+a[5]*i+a[9]*r+a[13]*s,this.z=a[2]*e+a[6]*i+a[10]*r+a[14]*s,this.w=a[3]*e+a[7]*i+a[11]*r+a[15]*s,this}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this.w/=t.w,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){this.w=2*Math.acos(t.w);const e=Math.sqrt(1-t.w*t.w);return e<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/e,this.y=t.y/e,this.z=t.z/e),this}setAxisAngleFromRotationMatrix(t){let e,i,r,s;const l=t.elements,c=l[0],h=l[4],f=l[8],u=l[1],d=l[5],g=l[9],_=l[2],m=l[6],p=l[10];if(Math.abs(h-u)<.01&&Math.abs(f-_)<.01&&Math.abs(g-m)<.01){if(Math.abs(h+u)<.1&&Math.abs(f+_)<.1&&Math.abs(g+m)<.1&&Math.abs(c+d+p-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;const E=(c+1)/2,S=(d+1)/2,D=(p+1)/2,C=(h+u)/4,A=(f+_)/4,w=(g+m)/4;return E>S&&E>D?E<.01?(i=0,r=.707106781,s=.707106781):(i=Math.sqrt(E),r=C/i,s=A/i):S>D?S<.01?(i=.707106781,r=0,s=.707106781):(r=Math.sqrt(S),i=C/r,s=w/r):D<.01?(i=.707106781,r=.707106781,s=0):(s=Math.sqrt(D),i=A/s,r=w/s),this.set(i,r,s,e),this}let b=Math.sqrt((m-g)*(m-g)+(f-_)*(f-_)+(u-h)*(u-h));return Math.abs(b)<.001&&(b=1),this.x=(m-g)/b,this.y=(f-_)/b,this.z=(u-h)/b,this.w=Math.acos((c+d+p-1)/2),this}setFromMatrixPosition(t){const e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this.w=e[15],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=zt(this.x,t.x,e.x),this.y=zt(this.y,t.y,e.y),this.z=zt(this.z,t.z,e.z),this.w=zt(this.w,t.w,e.w),this}clampScalar(t,e){return this.x=zt(this.x,t,e),this.y=zt(this.y,t,e),this.z=zt(this.z,t,e),this.w=zt(this.w,t,e),this}clampLength(t,e){const i=this.length();return this.divideScalar(i||1).multiplyScalar(zt(i,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,i){return this.x=t.x+(e.x-t.x)*i,this.y=t.y+(e.y-t.y)*i,this.z=t.z+(e.z-t.z)*i,this.w=t.w+(e.w-t.w)*i,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}}class up extends $i{constructor(t=1,e=1,i={}){super(),this.isRenderTarget=!0,this.width=t,this.height=e,this.depth=1,this.scissor=new he(0,0,t,e),this.scissorTest=!1,this.viewport=new he(0,0,t,e);const r={width:t,height:e,depth:1};i=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:An,depthBuffer:!0,stencilBuffer:!1,resolveDepthBuffer:!0,resolveStencilBuffer:!0,depthTexture:null,samples:0,count:1},i);const s=new Te(r,i.mapping,i.wrapS,i.wrapT,i.magFilter,i.minFilter,i.format,i.type,i.anisotropy,i.colorSpace);s.flipY=!1,s.generateMipmaps=i.generateMipmaps,s.internalFormat=i.internalFormat,this.textures=[];const a=i.count;for(let o=0;o<a;o++)this.textures[o]=s.clone(),this.textures[o].isRenderTargetTexture=!0,this.textures[o].renderTarget=this;this.depthBuffer=i.depthBuffer,this.stencilBuffer=i.stencilBuffer,this.resolveDepthBuffer=i.resolveDepthBuffer,this.resolveStencilBuffer=i.resolveStencilBuffer,this._depthTexture=null,this.depthTexture=i.depthTexture,this.samples=i.samples}get texture(){return this.textures[0]}set texture(t){this.textures[0]=t}set depthTexture(t){this._depthTexture!==null&&(this._depthTexture.renderTarget=null),t!==null&&(t.renderTarget=this),this._depthTexture=t}get depthTexture(){return this._depthTexture}setSize(t,e,i=1){if(this.width!==t||this.height!==e||this.depth!==i){this.width=t,this.height=e,this.depth=i;for(let r=0,s=this.textures.length;r<s;r++)this.textures[r].image.width=t,this.textures[r].image.height=e,this.textures[r].image.depth=i;this.dispose()}this.viewport.set(0,0,t,e),this.scissor.set(0,0,t,e)}clone(){return new this.constructor().copy(this)}copy(t){this.width=t.width,this.height=t.height,this.depth=t.depth,this.scissor.copy(t.scissor),this.scissorTest=t.scissorTest,this.viewport.copy(t.viewport),this.textures.length=0;for(let i=0,r=t.textures.length;i<r;i++)this.textures[i]=t.textures[i].clone(),this.textures[i].isRenderTargetTexture=!0,this.textures[i].renderTarget=this;const e=Object.assign({},t.texture.image);return this.texture.source=new Eh(e),this.depthBuffer=t.depthBuffer,this.stencilBuffer=t.stencilBuffer,this.resolveDepthBuffer=t.resolveDepthBuffer,this.resolveStencilBuffer=t.resolveStencilBuffer,t.depthTexture!==null&&(this.depthTexture=t.depthTexture.clone()),this.samples=t.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}}class Gi extends up{constructor(t=1,e=1,i={}){super(t,e,i),this.isWebGLRenderTarget=!0}}class Ah extends Te{constructor(t=null,e=1,i=1,r=1){super(null),this.isDataArrayTexture=!0,this.image={data:t,width:e,height:i,depth:r},this.magFilter=Ze,this.minFilter=Ze,this.wrapR=Fi,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}addLayerUpdate(t){this.layerUpdates.add(t)}clearLayerUpdates(){this.layerUpdates.clear()}}class hp extends Te{constructor(t=null,e=1,i=1,r=1){super(null),this.isData3DTexture=!0,this.image={data:t,width:e,height:i,depth:r},this.magFilter=Ze,this.minFilter=Ze,this.wrapR=Fi,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class bs{constructor(t=0,e=0,i=0,r=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=i,this._w=r}static slerpFlat(t,e,i,r,s,a,o){let l=i[r+0],c=i[r+1],h=i[r+2],f=i[r+3];const u=s[a+0],d=s[a+1],g=s[a+2],_=s[a+3];if(o===0){t[e+0]=l,t[e+1]=c,t[e+2]=h,t[e+3]=f;return}if(o===1){t[e+0]=u,t[e+1]=d,t[e+2]=g,t[e+3]=_;return}if(f!==_||l!==u||c!==d||h!==g){let m=1-o;const p=l*u+c*d+h*g+f*_,b=p>=0?1:-1,E=1-p*p;if(E>Number.EPSILON){const D=Math.sqrt(E),C=Math.atan2(D,p*b);m=Math.sin(m*C)/D,o=Math.sin(o*C)/D}const S=o*b;if(l=l*m+u*S,c=c*m+d*S,h=h*m+g*S,f=f*m+_*S,m===1-o){const D=1/Math.sqrt(l*l+c*c+h*h+f*f);l*=D,c*=D,h*=D,f*=D}}t[e]=l,t[e+1]=c,t[e+2]=h,t[e+3]=f}static multiplyQuaternionsFlat(t,e,i,r,s,a){const o=i[r],l=i[r+1],c=i[r+2],h=i[r+3],f=s[a],u=s[a+1],d=s[a+2],g=s[a+3];return t[e]=o*g+h*f+l*d-c*u,t[e+1]=l*g+h*u+c*f-o*d,t[e+2]=c*g+h*d+o*u-l*f,t[e+3]=h*g-o*f-l*u-c*d,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,i,r){return this._x=t,this._y=e,this._z=i,this._w=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){const i=t._x,r=t._y,s=t._z,a=t._order,o=Math.cos,l=Math.sin,c=o(i/2),h=o(r/2),f=o(s/2),u=l(i/2),d=l(r/2),g=l(s/2);switch(a){case"XYZ":this._x=u*h*f+c*d*g,this._y=c*d*f-u*h*g,this._z=c*h*g+u*d*f,this._w=c*h*f-u*d*g;break;case"YXZ":this._x=u*h*f+c*d*g,this._y=c*d*f-u*h*g,this._z=c*h*g-u*d*f,this._w=c*h*f+u*d*g;break;case"ZXY":this._x=u*h*f-c*d*g,this._y=c*d*f+u*h*g,this._z=c*h*g+u*d*f,this._w=c*h*f-u*d*g;break;case"ZYX":this._x=u*h*f-c*d*g,this._y=c*d*f+u*h*g,this._z=c*h*g-u*d*f,this._w=c*h*f+u*d*g;break;case"YZX":this._x=u*h*f+c*d*g,this._y=c*d*f+u*h*g,this._z=c*h*g-u*d*f,this._w=c*h*f-u*d*g;break;case"XZY":this._x=u*h*f-c*d*g,this._y=c*d*f-u*h*g,this._z=c*h*g+u*d*f,this._w=c*h*f+u*d*g;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+a)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){const i=e/2,r=Math.sin(i);return this._x=t.x*r,this._y=t.y*r,this._z=t.z*r,this._w=Math.cos(i),this._onChangeCallback(),this}setFromRotationMatrix(t){const e=t.elements,i=e[0],r=e[4],s=e[8],a=e[1],o=e[5],l=e[9],c=e[2],h=e[6],f=e[10],u=i+o+f;if(u>0){const d=.5/Math.sqrt(u+1);this._w=.25/d,this._x=(h-l)*d,this._y=(s-c)*d,this._z=(a-r)*d}else if(i>o&&i>f){const d=2*Math.sqrt(1+i-o-f);this._w=(h-l)/d,this._x=.25*d,this._y=(r+a)/d,this._z=(s+c)/d}else if(o>f){const d=2*Math.sqrt(1+o-i-f);this._w=(s-c)/d,this._x=(r+a)/d,this._y=.25*d,this._z=(l+h)/d}else{const d=2*Math.sqrt(1+f-i-o);this._w=(a-r)/d,this._x=(s+c)/d,this._y=(l+h)/d,this._z=.25*d}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let i=t.dot(e)+1;return i<Number.EPSILON?(i=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=i):(this._x=0,this._y=-t.z,this._z=t.y,this._w=i)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=i),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(zt(this.dot(t),-1,1)))}rotateTowards(t,e){const i=this.angleTo(t);if(i===0)return this;const r=Math.min(1,e/i);return this.slerp(t,r),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){const i=t._x,r=t._y,s=t._z,a=t._w,o=e._x,l=e._y,c=e._z,h=e._w;return this._x=i*h+a*o+r*c-s*l,this._y=r*h+a*l+s*o-i*c,this._z=s*h+a*c+i*l-r*o,this._w=a*h-i*o-r*l-s*c,this._onChangeCallback(),this}slerp(t,e){if(e===0)return this;if(e===1)return this.copy(t);const i=this._x,r=this._y,s=this._z,a=this._w;let o=a*t._w+i*t._x+r*t._y+s*t._z;if(o<0?(this._w=-t._w,this._x=-t._x,this._y=-t._y,this._z=-t._z,o=-o):this.copy(t),o>=1)return this._w=a,this._x=i,this._y=r,this._z=s,this;const l=1-o*o;if(l<=Number.EPSILON){const d=1-e;return this._w=d*a+e*this._w,this._x=d*i+e*this._x,this._y=d*r+e*this._y,this._z=d*s+e*this._z,this.normalize(),this}const c=Math.sqrt(l),h=Math.atan2(c,o),f=Math.sin((1-e)*h)/c,u=Math.sin(e*h)/c;return this._w=a*f+this._w*u,this._x=i*f+this._x*u,this._y=r*f+this._y*u,this._z=s*f+this._z*u,this._onChangeCallback(),this}slerpQuaternions(t,e,i){return this.copy(t).slerp(e,i)}random(){const t=2*Math.PI*Math.random(),e=2*Math.PI*Math.random(),i=Math.random(),r=Math.sqrt(1-i),s=Math.sqrt(i);return this.set(r*Math.sin(t),r*Math.cos(t),s*Math.sin(e),s*Math.cos(e))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}}class U{constructor(t=0,e=0,i=0){U.prototype.isVector3=!0,this.x=t,this.y=e,this.z=i}set(t,e,i){return i===void 0&&(i=this.z),this.x=t,this.y=e,this.z=i,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(Bc.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(Bc.setFromAxisAngle(t,e))}applyMatrix3(t){const e=this.x,i=this.y,r=this.z,s=t.elements;return this.x=s[0]*e+s[3]*i+s[6]*r,this.y=s[1]*e+s[4]*i+s[7]*r,this.z=s[2]*e+s[5]*i+s[8]*r,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){const e=this.x,i=this.y,r=this.z,s=t.elements,a=1/(s[3]*e+s[7]*i+s[11]*r+s[15]);return this.x=(s[0]*e+s[4]*i+s[8]*r+s[12])*a,this.y=(s[1]*e+s[5]*i+s[9]*r+s[13])*a,this.z=(s[2]*e+s[6]*i+s[10]*r+s[14])*a,this}applyQuaternion(t){const e=this.x,i=this.y,r=this.z,s=t.x,a=t.y,o=t.z,l=t.w,c=2*(a*r-o*i),h=2*(o*e-s*r),f=2*(s*i-a*e);return this.x=e+l*c+a*f-o*h,this.y=i+l*h+o*c-s*f,this.z=r+l*f+s*h-a*c,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){const e=this.x,i=this.y,r=this.z,s=t.elements;return this.x=s[0]*e+s[4]*i+s[8]*r,this.y=s[1]*e+s[5]*i+s[9]*r,this.z=s[2]*e+s[6]*i+s[10]*r,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=zt(this.x,t.x,e.x),this.y=zt(this.y,t.y,e.y),this.z=zt(this.z,t.z,e.z),this}clampScalar(t,e){return this.x=zt(this.x,t,e),this.y=zt(this.y,t,e),this.z=zt(this.z,t,e),this}clampLength(t,e){const i=this.length();return this.divideScalar(i||1).multiplyScalar(zt(i,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,i){return this.x=t.x+(e.x-t.x)*i,this.y=t.y+(e.y-t.y)*i,this.z=t.z+(e.z-t.z)*i,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){const i=t.x,r=t.y,s=t.z,a=e.x,o=e.y,l=e.z;return this.x=r*l-s*o,this.y=s*a-i*l,this.z=i*o-r*a,this}projectOnVector(t){const e=t.lengthSq();if(e===0)return this.set(0,0,0);const i=t.dot(this)/e;return this.copy(t).multiplyScalar(i)}projectOnPlane(t){return eo.copy(this).projectOnVector(t),this.sub(eo)}reflect(t){return this.sub(eo.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){const e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;const i=this.dot(t)/e;return Math.acos(zt(i,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){const e=this.x-t.x,i=this.y-t.y,r=this.z-t.z;return e*e+i*i+r*r}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,i){const r=Math.sin(e)*t;return this.x=r*Math.sin(i),this.y=Math.cos(e)*t,this.z=r*Math.cos(i),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,i){return this.x=t*Math.sin(e),this.y=i,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){const e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){const e=this.setFromMatrixColumn(t,0).length(),i=this.setFromMatrixColumn(t,1).length(),r=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=i,this.z=r,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){const t=Math.random()*Math.PI*2,e=Math.random()*2-1,i=Math.sqrt(1-e*e);return this.x=i*Math.cos(t),this.y=e,this.z=i*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}}const eo=new U,Bc=new bs;class Ts{constructor(t=new U(1/0,1/0,1/0),e=new U(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,i=t.length;e<i;e+=3)this.expandByPoint(ln.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,i=t.count;e<i;e++)this.expandByPoint(ln.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,i=t.length;e<i;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){const i=ln.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(i),this.max.copy(t).add(i),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);const i=t.geometry;if(i!==void 0){const s=i.getAttribute("position");if(e===!0&&s!==void 0&&t.isInstancedMesh!==!0)for(let a=0,o=s.count;a<o;a++)t.isMesh===!0?t.getVertexPosition(a,ln):ln.fromBufferAttribute(s,a),ln.applyMatrix4(t.matrixWorld),this.expandByPoint(ln);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),Us.copy(t.boundingBox)):(i.boundingBox===null&&i.computeBoundingBox(),Us.copy(i.boundingBox)),Us.applyMatrix4(t.matrixWorld),this.union(Us)}const r=t.children;for(let s=0,a=r.length;s<a;s++)this.expandByObject(r[s],e);return this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y&&t.z>=this.min.z&&t.z<=this.max.z}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y&&t.max.z>=this.min.z&&t.min.z<=this.max.z}intersectsSphere(t){return this.clampPoint(t.center,ln),ln.distanceToSquared(t.center)<=t.radius*t.radius}intersectsPlane(t){let e,i;return t.normal.x>0?(e=t.normal.x*this.min.x,i=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,i=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,i+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,i+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,i+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,i+=t.normal.z*this.min.z),e<=-t.constant&&i>=-t.constant}intersectsTriangle(t){if(this.isEmpty())return!1;this.getCenter(Hr),Ns.subVectors(this.max,Hr),Qi.subVectors(t.a,Hr),tr.subVectors(t.b,Hr),er.subVectors(t.c,Hr),jn.subVectors(tr,Qi),Qn.subVectors(er,tr),Si.subVectors(Qi,er);let e=[0,-jn.z,jn.y,0,-Qn.z,Qn.y,0,-Si.z,Si.y,jn.z,0,-jn.x,Qn.z,0,-Qn.x,Si.z,0,-Si.x,-jn.y,jn.x,0,-Qn.y,Qn.x,0,-Si.y,Si.x,0];return!no(e,Qi,tr,er,Ns)||(e=[1,0,0,0,1,0,0,0,1],!no(e,Qi,tr,er,Ns))?!1:(Bs.crossVectors(jn,Qn),e=[Bs.x,Bs.y,Bs.z],no(e,Qi,tr,er,Ns))}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,ln).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(ln).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(Pn[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),Pn[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),Pn[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),Pn[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),Pn[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),Pn[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),Pn[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),Pn[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(Pn),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}}const Pn=[new U,new U,new U,new U,new U,new U,new U,new U],ln=new U,Us=new Ts,Qi=new U,tr=new U,er=new U,jn=new U,Qn=new U,Si=new U,Hr=new U,Ns=new U,Bs=new U,Ei=new U;function no(n,t,e,i,r){for(let s=0,a=n.length-3;s<=a;s+=3){Ei.fromArray(n,s);const o=r.x*Math.abs(Ei.x)+r.y*Math.abs(Ei.y)+r.z*Math.abs(Ei.z),l=t.dot(Ei),c=e.dot(Ei),h=i.dot(Ei);if(Math.max(-Math.max(l,c,h),Math.min(l,c,h))>o)return!1}return!0}const fp=new Ts,Vr=new U,io=new U;class ws{constructor(t=new U,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){const i=this.center;e!==void 0?i.copy(e):fp.setFromPoints(t).getCenter(i);let r=0;for(let s=0,a=t.length;s<a;s++)r=Math.max(r,i.distanceToSquared(t[s]));return this.radius=Math.sqrt(r),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){const e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){const i=this.center.distanceToSquared(t);return e.copy(t),i>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;Vr.subVectors(t,this.center);const e=Vr.lengthSq();if(e>this.radius*this.radius){const i=Math.sqrt(e),r=(i-this.radius)*.5;this.center.addScaledVector(Vr,r/i),this.radius+=r}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(io.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(Vr.copy(t.center).add(io)),this.expandByPoint(Vr.copy(t.center).sub(io))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}}const Ln=new U,ro=new U,Os=new U,ti=new U,so=new U,zs=new U,ao=new U;class ka{constructor(t=new U,e=new U(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,Ln)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);const i=e.dot(this.direction);return i<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,i)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){const e=Ln.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):(Ln.copy(this.origin).addScaledVector(this.direction,e),Ln.distanceToSquared(t))}distanceSqToSegment(t,e,i,r){ro.copy(t).add(e).multiplyScalar(.5),Os.copy(e).sub(t).normalize(),ti.copy(this.origin).sub(ro);const s=t.distanceTo(e)*.5,a=-this.direction.dot(Os),o=ti.dot(this.direction),l=-ti.dot(Os),c=ti.lengthSq(),h=Math.abs(1-a*a);let f,u,d,g;if(h>0)if(f=a*l-o,u=a*o-l,g=s*h,f>=0)if(u>=-g)if(u<=g){const _=1/h;f*=_,u*=_,d=f*(f+a*u+2*o)+u*(a*f+u+2*l)+c}else u=s,f=Math.max(0,-(a*u+o)),d=-f*f+u*(u+2*l)+c;else u=-s,f=Math.max(0,-(a*u+o)),d=-f*f+u*(u+2*l)+c;else u<=-g?(f=Math.max(0,-(-a*s+o)),u=f>0?-s:Math.min(Math.max(-s,-l),s),d=-f*f+u*(u+2*l)+c):u<=g?(f=0,u=Math.min(Math.max(-s,-l),s),d=u*(u+2*l)+c):(f=Math.max(0,-(a*s+o)),u=f>0?s:Math.min(Math.max(-s,-l),s),d=-f*f+u*(u+2*l)+c);else u=a>0?-s:s,f=Math.max(0,-(a*u+o)),d=-f*f+u*(u+2*l)+c;return i&&i.copy(this.origin).addScaledVector(this.direction,f),r&&r.copy(ro).addScaledVector(Os,u),d}intersectSphere(t,e){Ln.subVectors(t.center,this.origin);const i=Ln.dot(this.direction),r=Ln.dot(Ln)-i*i,s=t.radius*t.radius;if(r>s)return null;const a=Math.sqrt(s-r),o=i-a,l=i+a;return l<0?null:o<0?this.at(l,e):this.at(o,e)}intersectsSphere(t){return this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){const e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;const i=-(this.origin.dot(t.normal)+t.constant)/e;return i>=0?i:null}intersectPlane(t,e){const i=this.distanceToPlane(t);return i===null?null:this.at(i,e)}intersectsPlane(t){const e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let i,r,s,a,o,l;const c=1/this.direction.x,h=1/this.direction.y,f=1/this.direction.z,u=this.origin;return c>=0?(i=(t.min.x-u.x)*c,r=(t.max.x-u.x)*c):(i=(t.max.x-u.x)*c,r=(t.min.x-u.x)*c),h>=0?(s=(t.min.y-u.y)*h,a=(t.max.y-u.y)*h):(s=(t.max.y-u.y)*h,a=(t.min.y-u.y)*h),i>a||s>r||((s>i||isNaN(i))&&(i=s),(a<r||isNaN(r))&&(r=a),f>=0?(o=(t.min.z-u.z)*f,l=(t.max.z-u.z)*f):(o=(t.max.z-u.z)*f,l=(t.min.z-u.z)*f),i>l||o>r)||((o>i||i!==i)&&(i=o),(l<r||r!==r)&&(r=l),r<0)?null:this.at(i>=0?i:r,e)}intersectsBox(t){return this.intersectBox(t,Ln)!==null}intersectTriangle(t,e,i,r,s){so.subVectors(e,t),zs.subVectors(i,t),ao.crossVectors(so,zs);let a=this.direction.dot(ao),o;if(a>0){if(r)return null;o=1}else if(a<0)o=-1,a=-a;else return null;ti.subVectors(this.origin,t);const l=o*this.direction.dot(zs.crossVectors(ti,zs));if(l<0)return null;const c=o*this.direction.dot(so.cross(ti));if(c<0||l+c>a)return null;const h=-o*ti.dot(ao);return h<0?null:this.at(h/a,s)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}}class ce{constructor(t,e,i,r,s,a,o,l,c,h,f,u,d,g,_,m){ce.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,i,r,s,a,o,l,c,h,f,u,d,g,_,m)}set(t,e,i,r,s,a,o,l,c,h,f,u,d,g,_,m){const p=this.elements;return p[0]=t,p[4]=e,p[8]=i,p[12]=r,p[1]=s,p[5]=a,p[9]=o,p[13]=l,p[2]=c,p[6]=h,p[10]=f,p[14]=u,p[3]=d,p[7]=g,p[11]=_,p[15]=m,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new ce().fromArray(this.elements)}copy(t){const e=this.elements,i=t.elements;return e[0]=i[0],e[1]=i[1],e[2]=i[2],e[3]=i[3],e[4]=i[4],e[5]=i[5],e[6]=i[6],e[7]=i[7],e[8]=i[8],e[9]=i[9],e[10]=i[10],e[11]=i[11],e[12]=i[12],e[13]=i[13],e[14]=i[14],e[15]=i[15],this}copyPosition(t){const e=this.elements,i=t.elements;return e[12]=i[12],e[13]=i[13],e[14]=i[14],this}setFromMatrix3(t){const e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,i){return t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),i.setFromMatrixColumn(this,2),this}makeBasis(t,e,i){return this.set(t.x,e.x,i.x,0,t.y,e.y,i.y,0,t.z,e.z,i.z,0,0,0,0,1),this}extractRotation(t){const e=this.elements,i=t.elements,r=1/nr.setFromMatrixColumn(t,0).length(),s=1/nr.setFromMatrixColumn(t,1).length(),a=1/nr.setFromMatrixColumn(t,2).length();return e[0]=i[0]*r,e[1]=i[1]*r,e[2]=i[2]*r,e[3]=0,e[4]=i[4]*s,e[5]=i[5]*s,e[6]=i[6]*s,e[7]=0,e[8]=i[8]*a,e[9]=i[9]*a,e[10]=i[10]*a,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){const e=this.elements,i=t.x,r=t.y,s=t.z,a=Math.cos(i),o=Math.sin(i),l=Math.cos(r),c=Math.sin(r),h=Math.cos(s),f=Math.sin(s);if(t.order==="XYZ"){const u=a*h,d=a*f,g=o*h,_=o*f;e[0]=l*h,e[4]=-l*f,e[8]=c,e[1]=d+g*c,e[5]=u-_*c,e[9]=-o*l,e[2]=_-u*c,e[6]=g+d*c,e[10]=a*l}else if(t.order==="YXZ"){const u=l*h,d=l*f,g=c*h,_=c*f;e[0]=u+_*o,e[4]=g*o-d,e[8]=a*c,e[1]=a*f,e[5]=a*h,e[9]=-o,e[2]=d*o-g,e[6]=_+u*o,e[10]=a*l}else if(t.order==="ZXY"){const u=l*h,d=l*f,g=c*h,_=c*f;e[0]=u-_*o,e[4]=-a*f,e[8]=g+d*o,e[1]=d+g*o,e[5]=a*h,e[9]=_-u*o,e[2]=-a*c,e[6]=o,e[10]=a*l}else if(t.order==="ZYX"){const u=a*h,d=a*f,g=o*h,_=o*f;e[0]=l*h,e[4]=g*c-d,e[8]=u*c+_,e[1]=l*f,e[5]=_*c+u,e[9]=d*c-g,e[2]=-c,e[6]=o*l,e[10]=a*l}else if(t.order==="YZX"){const u=a*l,d=a*c,g=o*l,_=o*c;e[0]=l*h,e[4]=_-u*f,e[8]=g*f+d,e[1]=f,e[5]=a*h,e[9]=-o*h,e[2]=-c*h,e[6]=d*f+g,e[10]=u-_*f}else if(t.order==="XZY"){const u=a*l,d=a*c,g=o*l,_=o*c;e[0]=l*h,e[4]=-f,e[8]=c*h,e[1]=u*f+_,e[5]=a*h,e[9]=d*f-g,e[2]=g*f-d,e[6]=o*h,e[10]=_*f+u}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(dp,t,pp)}lookAt(t,e,i){const r=this.elements;return We.subVectors(t,e),We.lengthSq()===0&&(We.z=1),We.normalize(),ei.crossVectors(i,We),ei.lengthSq()===0&&(Math.abs(i.z)===1?We.x+=1e-4:We.z+=1e-4,We.normalize(),ei.crossVectors(i,We)),ei.normalize(),ks.crossVectors(We,ei),r[0]=ei.x,r[4]=ks.x,r[8]=We.x,r[1]=ei.y,r[5]=ks.y,r[9]=We.y,r[2]=ei.z,r[6]=ks.z,r[10]=We.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){const i=t.elements,r=e.elements,s=this.elements,a=i[0],o=i[4],l=i[8],c=i[12],h=i[1],f=i[5],u=i[9],d=i[13],g=i[2],_=i[6],m=i[10],p=i[14],b=i[3],E=i[7],S=i[11],D=i[15],C=r[0],A=r[4],w=r[8],y=r[12],v=r[1],R=r[5],F=r[9],N=r[13],G=r[2],K=r[6],W=r[10],Q=r[14],k=r[3],nt=r[7],at=r[11],vt=r[15];return s[0]=a*C+o*v+l*G+c*k,s[4]=a*A+o*R+l*K+c*nt,s[8]=a*w+o*F+l*W+c*at,s[12]=a*y+o*N+l*Q+c*vt,s[1]=h*C+f*v+u*G+d*k,s[5]=h*A+f*R+u*K+d*nt,s[9]=h*w+f*F+u*W+d*at,s[13]=h*y+f*N+u*Q+d*vt,s[2]=g*C+_*v+m*G+p*k,s[6]=g*A+_*R+m*K+p*nt,s[10]=g*w+_*F+m*W+p*at,s[14]=g*y+_*N+m*Q+p*vt,s[3]=b*C+E*v+S*G+D*k,s[7]=b*A+E*R+S*K+D*nt,s[11]=b*w+E*F+S*W+D*at,s[15]=b*y+E*N+S*Q+D*vt,this}multiplyScalar(t){const e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){const t=this.elements,e=t[0],i=t[4],r=t[8],s=t[12],a=t[1],o=t[5],l=t[9],c=t[13],h=t[2],f=t[6],u=t[10],d=t[14],g=t[3],_=t[7],m=t[11],p=t[15];return g*(+s*l*f-r*c*f-s*o*u+i*c*u+r*o*d-i*l*d)+_*(+e*l*d-e*c*u+s*a*u-r*a*d+r*c*h-s*l*h)+m*(+e*c*f-e*o*d-s*a*f+i*a*d+s*o*h-i*c*h)+p*(-r*o*h-e*l*f+e*o*u+r*a*f-i*a*u+i*l*h)}transpose(){const t=this.elements;let e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,i){const r=this.elements;return t.isVector3?(r[12]=t.x,r[13]=t.y,r[14]=t.z):(r[12]=t,r[13]=e,r[14]=i),this}invert(){const t=this.elements,e=t[0],i=t[1],r=t[2],s=t[3],a=t[4],o=t[5],l=t[6],c=t[7],h=t[8],f=t[9],u=t[10],d=t[11],g=t[12],_=t[13],m=t[14],p=t[15],b=f*m*c-_*u*c+_*l*d-o*m*d-f*l*p+o*u*p,E=g*u*c-h*m*c-g*l*d+a*m*d+h*l*p-a*u*p,S=h*_*c-g*f*c+g*o*d-a*_*d-h*o*p+a*f*p,D=g*f*l-h*_*l-g*o*u+a*_*u+h*o*m-a*f*m,C=e*b+i*E+r*S+s*D;if(C===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);const A=1/C;return t[0]=b*A,t[1]=(_*u*s-f*m*s-_*r*d+i*m*d+f*r*p-i*u*p)*A,t[2]=(o*m*s-_*l*s+_*r*c-i*m*c-o*r*p+i*l*p)*A,t[3]=(f*l*s-o*u*s-f*r*c+i*u*c+o*r*d-i*l*d)*A,t[4]=E*A,t[5]=(h*m*s-g*u*s+g*r*d-e*m*d-h*r*p+e*u*p)*A,t[6]=(g*l*s-a*m*s-g*r*c+e*m*c+a*r*p-e*l*p)*A,t[7]=(a*u*s-h*l*s+h*r*c-e*u*c-a*r*d+e*l*d)*A,t[8]=S*A,t[9]=(g*f*s-h*_*s-g*i*d+e*_*d+h*i*p-e*f*p)*A,t[10]=(a*_*s-g*o*s+g*i*c-e*_*c-a*i*p+e*o*p)*A,t[11]=(h*o*s-a*f*s-h*i*c+e*f*c+a*i*d-e*o*d)*A,t[12]=D*A,t[13]=(h*_*r-g*f*r+g*i*u-e*_*u-h*i*m+e*f*m)*A,t[14]=(g*o*r-a*_*r-g*i*l+e*_*l+a*i*m-e*o*m)*A,t[15]=(a*f*r-h*o*r+h*i*l-e*f*l-a*i*u+e*o*u)*A,this}scale(t){const e=this.elements,i=t.x,r=t.y,s=t.z;return e[0]*=i,e[4]*=r,e[8]*=s,e[1]*=i,e[5]*=r,e[9]*=s,e[2]*=i,e[6]*=r,e[10]*=s,e[3]*=i,e[7]*=r,e[11]*=s,this}getMaxScaleOnAxis(){const t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],i=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],r=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,i,r))}makeTranslation(t,e,i){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,i,0,0,0,1),this}makeRotationX(t){const e=Math.cos(t),i=Math.sin(t);return this.set(1,0,0,0,0,e,-i,0,0,i,e,0,0,0,0,1),this}makeRotationY(t){const e=Math.cos(t),i=Math.sin(t);return this.set(e,0,i,0,0,1,0,0,-i,0,e,0,0,0,0,1),this}makeRotationZ(t){const e=Math.cos(t),i=Math.sin(t);return this.set(e,-i,0,0,i,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){const i=Math.cos(e),r=Math.sin(e),s=1-i,a=t.x,o=t.y,l=t.z,c=s*a,h=s*o;return this.set(c*a+i,c*o-r*l,c*l+r*o,0,c*o+r*l,h*o+i,h*l-r*a,0,c*l-r*o,h*l+r*a,s*l*l+i,0,0,0,0,1),this}makeScale(t,e,i){return this.set(t,0,0,0,0,e,0,0,0,0,i,0,0,0,0,1),this}makeShear(t,e,i,r,s,a){return this.set(1,i,s,0,t,1,a,0,e,r,1,0,0,0,0,1),this}compose(t,e,i){const r=this.elements,s=e._x,a=e._y,o=e._z,l=e._w,c=s+s,h=a+a,f=o+o,u=s*c,d=s*h,g=s*f,_=a*h,m=a*f,p=o*f,b=l*c,E=l*h,S=l*f,D=i.x,C=i.y,A=i.z;return r[0]=(1-(_+p))*D,r[1]=(d+S)*D,r[2]=(g-E)*D,r[3]=0,r[4]=(d-S)*C,r[5]=(1-(u+p))*C,r[6]=(m+b)*C,r[7]=0,r[8]=(g+E)*A,r[9]=(m-b)*A,r[10]=(1-(u+_))*A,r[11]=0,r[12]=t.x,r[13]=t.y,r[14]=t.z,r[15]=1,this}decompose(t,e,i){const r=this.elements;let s=nr.set(r[0],r[1],r[2]).length();const a=nr.set(r[4],r[5],r[6]).length(),o=nr.set(r[8],r[9],r[10]).length();this.determinant()<0&&(s=-s),t.x=r[12],t.y=r[13],t.z=r[14],cn.copy(this);const c=1/s,h=1/a,f=1/o;return cn.elements[0]*=c,cn.elements[1]*=c,cn.elements[2]*=c,cn.elements[4]*=h,cn.elements[5]*=h,cn.elements[6]*=h,cn.elements[8]*=f,cn.elements[9]*=f,cn.elements[10]*=f,e.setFromRotationMatrix(cn),i.x=s,i.y=a,i.z=o,this}makePerspective(t,e,i,r,s,a,o=kn){const l=this.elements,c=2*s/(e-t),h=2*s/(i-r),f=(e+t)/(e-t),u=(i+r)/(i-r);let d,g;if(o===kn)d=-(a+s)/(a-s),g=-2*a*s/(a-s);else if(o===Da)d=-a/(a-s),g=-a*s/(a-s);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return l[0]=c,l[4]=0,l[8]=f,l[12]=0,l[1]=0,l[5]=h,l[9]=u,l[13]=0,l[2]=0,l[6]=0,l[10]=d,l[14]=g,l[3]=0,l[7]=0,l[11]=-1,l[15]=0,this}makeOrthographic(t,e,i,r,s,a,o=kn){const l=this.elements,c=1/(e-t),h=1/(i-r),f=1/(a-s),u=(e+t)*c,d=(i+r)*h;let g,_;if(o===kn)g=(a+s)*f,_=-2*f;else if(o===Da)g=s*f,_=-1*f;else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return l[0]=2*c,l[4]=0,l[8]=0,l[12]=-u,l[1]=0,l[5]=2*h,l[9]=0,l[13]=-d,l[2]=0,l[6]=0,l[10]=_,l[14]=-g,l[3]=0,l[7]=0,l[11]=0,l[15]=1,this}equals(t){const e=this.elements,i=t.elements;for(let r=0;r<16;r++)if(e[r]!==i[r])return!1;return!0}fromArray(t,e=0){for(let i=0;i<16;i++)this.elements[i]=t[i+e];return this}toArray(t=[],e=0){const i=this.elements;return t[e]=i[0],t[e+1]=i[1],t[e+2]=i[2],t[e+3]=i[3],t[e+4]=i[4],t[e+5]=i[5],t[e+6]=i[6],t[e+7]=i[7],t[e+8]=i[8],t[e+9]=i[9],t[e+10]=i[10],t[e+11]=i[11],t[e+12]=i[12],t[e+13]=i[13],t[e+14]=i[14],t[e+15]=i[15],t}}const nr=new U,cn=new ce,dp=new U(0,0,0),pp=new U(1,1,1),ei=new U,ks=new U,We=new U,Oc=new ce,zc=new bs;class $n{constructor(t=0,e=0,i=0,r=$n.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=i,this._order=r}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,i,r=this._order){return this._x=t,this._y=e,this._z=i,this._order=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,i=!0){const r=t.elements,s=r[0],a=r[4],o=r[8],l=r[1],c=r[5],h=r[9],f=r[2],u=r[6],d=r[10];switch(e){case"XYZ":this._y=Math.asin(zt(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-h,d),this._z=Math.atan2(-a,s)):(this._x=Math.atan2(u,c),this._z=0);break;case"YXZ":this._x=Math.asin(-zt(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(o,d),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-f,s),this._z=0);break;case"ZXY":this._x=Math.asin(zt(u,-1,1)),Math.abs(u)<.9999999?(this._y=Math.atan2(-f,d),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(l,s));break;case"ZYX":this._y=Math.asin(-zt(f,-1,1)),Math.abs(f)<.9999999?(this._x=Math.atan2(u,d),this._z=Math.atan2(l,s)):(this._x=0,this._z=Math.atan2(-a,c));break;case"YZX":this._z=Math.asin(zt(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-h,c),this._y=Math.atan2(-f,s)):(this._x=0,this._y=Math.atan2(o,d));break;case"XZY":this._z=Math.asin(-zt(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(u,c),this._y=Math.atan2(o,s)):(this._x=Math.atan2(-h,d),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,i===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,i){return Oc.makeRotationFromQuaternion(t),this.setFromRotationMatrix(Oc,e,i)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return zc.setFromEuler(this),this.setFromQuaternion(zc,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}}$n.DEFAULT_ORDER="XYZ";class Kl{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}}let mp=0;const kc=new U,ir=new bs,Fn=new ce,Hs=new U,Gr=new U,gp=new U,_p=new bs,Hc=new U(1,0,0),Vc=new U(0,1,0),Gc=new U(0,0,1),Wc={type:"added"},vp={type:"removed"},rr={type:"childadded",child:null},oo={type:"childremoved",child:null};class Ie extends $i{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:mp++}),this.uuid=Tn(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=Ie.DEFAULT_UP.clone();const t=new U,e=new $n,i=new bs,r=new U(1,1,1);function s(){i.setFromEuler(e,!1)}function a(){e.setFromQuaternion(i,void 0,!1)}e._onChange(s),i._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:i},scale:{configurable:!0,enumerable:!0,value:r},modelViewMatrix:{value:new ce},normalMatrix:{value:new Ot}}),this.matrix=new ce,this.matrixWorld=new ce,this.matrixAutoUpdate=Ie.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=Ie.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new Kl,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return ir.setFromAxisAngle(t,e),this.quaternion.multiply(ir),this}rotateOnWorldAxis(t,e){return ir.setFromAxisAngle(t,e),this.quaternion.premultiply(ir),this}rotateX(t){return this.rotateOnAxis(Hc,t)}rotateY(t){return this.rotateOnAxis(Vc,t)}rotateZ(t){return this.rotateOnAxis(Gc,t)}translateOnAxis(t,e){return kc.copy(t).applyQuaternion(this.quaternion),this.position.add(kc.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(Hc,t)}translateY(t){return this.translateOnAxis(Vc,t)}translateZ(t){return this.translateOnAxis(Gc,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(Fn.copy(this.matrixWorld).invert())}lookAt(t,e,i){t.isVector3?Hs.copy(t):Hs.set(t,e,i);const r=this.parent;this.updateWorldMatrix(!0,!1),Gr.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Fn.lookAt(Gr,Hs,this.up):Fn.lookAt(Hs,Gr,this.up),this.quaternion.setFromRotationMatrix(Fn),r&&(Fn.extractRotation(r.matrixWorld),ir.setFromRotationMatrix(Fn),this.quaternion.premultiply(ir.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent(Wc),rr.child=t,this.dispatchEvent(rr),rr.child=null):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let i=0;i<arguments.length;i++)this.remove(arguments[i]);return this}const e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(vp),oo.child=t,this.dispatchEvent(oo),oo.child=null),this}removeFromParent(){const t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),Fn.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),Fn.multiply(t.parent.matrixWorld)),t.applyMatrix4(Fn),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent(Wc),rr.child=t,this.dispatchEvent(rr),rr.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let i=0,r=this.children.length;i<r;i++){const a=this.children[i].getObjectByProperty(t,e);if(a!==void 0)return a}}getObjectsByProperty(t,e,i=[]){this[t]===e&&i.push(this);const r=this.children;for(let s=0,a=r.length;s<a;s++)r[s].getObjectsByProperty(t,e,i);return i}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Gr,t,gp),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Gr,_p,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);const e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}traverse(t){t(this);const e=this.children;for(let i=0,r=e.length;i<r;i++)e[i].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);const e=this.children;for(let i=0,r=e.length;i<r;i++)e[i].traverseVisible(t)}traverseAncestors(t){const e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);const e=this.children;for(let i=0,r=e.length;i<r;i++)e[i].updateMatrixWorld(t)}updateWorldMatrix(t,e){const i=this.parent;if(t===!0&&i!==null&&i.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),e===!0){const r=this.children;for(let s=0,a=r.length;s<a;s++)r[s].updateWorldMatrix(!1,!0)}}toJSON(t){const e=t===void 0||typeof t=="string",i={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},i.metadata={version:4.6,type:"Object",generator:"Object3D.toJSON"});const r={};r.uuid=this.uuid,r.type=this.type,this.name!==""&&(r.name=this.name),this.castShadow===!0&&(r.castShadow=!0),this.receiveShadow===!0&&(r.receiveShadow=!0),this.visible===!1&&(r.visible=!1),this.frustumCulled===!1&&(r.frustumCulled=!1),this.renderOrder!==0&&(r.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(r.userData=this.userData),r.layers=this.layers.mask,r.matrix=this.matrix.toArray(),r.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(r.matrixAutoUpdate=!1),this.isInstancedMesh&&(r.type="InstancedMesh",r.count=this.count,r.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(r.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(r.type="BatchedMesh",r.perObjectFrustumCulled=this.perObjectFrustumCulled,r.sortObjects=this.sortObjects,r.drawRanges=this._drawRanges,r.reservedRanges=this._reservedRanges,r.visibility=this._visibility,r.active=this._active,r.bounds=this._bounds.map(o=>({boxInitialized:o.boxInitialized,boxMin:o.box.min.toArray(),boxMax:o.box.max.toArray(),sphereInitialized:o.sphereInitialized,sphereRadius:o.sphere.radius,sphereCenter:o.sphere.center.toArray()})),r.maxInstanceCount=this._maxInstanceCount,r.maxVertexCount=this._maxVertexCount,r.maxIndexCount=this._maxIndexCount,r.geometryInitialized=this._geometryInitialized,r.geometryCount=this._geometryCount,r.matricesTexture=this._matricesTexture.toJSON(t),this._colorsTexture!==null&&(r.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(r.boundingSphere={center:r.boundingSphere.center.toArray(),radius:r.boundingSphere.radius}),this.boundingBox!==null&&(r.boundingBox={min:r.boundingBox.min.toArray(),max:r.boundingBox.max.toArray()}));function s(o,l){return o[l.uuid]===void 0&&(o[l.uuid]=l.toJSON(t)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?r.background=this.background.toJSON():this.background.isTexture&&(r.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(r.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){r.geometry=s(t.geometries,this.geometry);const o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){const l=o.shapes;if(Array.isArray(l))for(let c=0,h=l.length;c<h;c++){const f=l[c];s(t.shapes,f)}else s(t.shapes,l)}}if(this.isSkinnedMesh&&(r.bindMode=this.bindMode,r.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(s(t.skeletons,this.skeleton),r.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){const o=[];for(let l=0,c=this.material.length;l<c;l++)o.push(s(t.materials,this.material[l]));r.material=o}else r.material=s(t.materials,this.material);if(this.children.length>0){r.children=[];for(let o=0;o<this.children.length;o++)r.children.push(this.children[o].toJSON(t).object)}if(this.animations.length>0){r.animations=[];for(let o=0;o<this.animations.length;o++){const l=this.animations[o];r.animations.push(s(t.animations,l))}}if(e){const o=a(t.geometries),l=a(t.materials),c=a(t.textures),h=a(t.images),f=a(t.shapes),u=a(t.skeletons),d=a(t.animations),g=a(t.nodes);o.length>0&&(i.geometries=o),l.length>0&&(i.materials=l),c.length>0&&(i.textures=c),h.length>0&&(i.images=h),f.length>0&&(i.shapes=f),u.length>0&&(i.skeletons=u),d.length>0&&(i.animations=d),g.length>0&&(i.nodes=g)}return i.object=r,i;function a(o){const l=[];for(const c in o){const h=o[c];delete h.metadata,l.push(h)}return l}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let i=0;i<t.children.length;i++){const r=t.children[i];this.add(r.clone())}return this}}Ie.DEFAULT_UP=new U(0,1,0);Ie.DEFAULT_MATRIX_AUTO_UPDATE=!0;Ie.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;const un=new U,In=new U,lo=new U,Un=new U,sr=new U,ar=new U,Xc=new U,co=new U,uo=new U,ho=new U,fo=new he,po=new he,mo=new he;class sn{constructor(t=new U,e=new U,i=new U){this.a=t,this.b=e,this.c=i}static getNormal(t,e,i,r){r.subVectors(i,e),un.subVectors(t,e),r.cross(un);const s=r.lengthSq();return s>0?r.multiplyScalar(1/Math.sqrt(s)):r.set(0,0,0)}static getBarycoord(t,e,i,r,s){un.subVectors(r,e),In.subVectors(i,e),lo.subVectors(t,e);const a=un.dot(un),o=un.dot(In),l=un.dot(lo),c=In.dot(In),h=In.dot(lo),f=a*c-o*o;if(f===0)return s.set(0,0,0),null;const u=1/f,d=(c*l-o*h)*u,g=(a*h-o*l)*u;return s.set(1-d-g,g,d)}static containsPoint(t,e,i,r){return this.getBarycoord(t,e,i,r,Un)===null?!1:Un.x>=0&&Un.y>=0&&Un.x+Un.y<=1}static getInterpolation(t,e,i,r,s,a,o,l){return this.getBarycoord(t,e,i,r,Un)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(s,Un.x),l.addScaledVector(a,Un.y),l.addScaledVector(o,Un.z),l)}static getInterpolatedAttribute(t,e,i,r,s,a){return fo.setScalar(0),po.setScalar(0),mo.setScalar(0),fo.fromBufferAttribute(t,e),po.fromBufferAttribute(t,i),mo.fromBufferAttribute(t,r),a.setScalar(0),a.addScaledVector(fo,s.x),a.addScaledVector(po,s.y),a.addScaledVector(mo,s.z),a}static isFrontFacing(t,e,i,r){return un.subVectors(i,e),In.subVectors(t,e),un.cross(In).dot(r)<0}set(t,e,i){return this.a.copy(t),this.b.copy(e),this.c.copy(i),this}setFromPointsAndIndices(t,e,i,r){return this.a.copy(t[e]),this.b.copy(t[i]),this.c.copy(t[r]),this}setFromAttributeAndIndices(t,e,i,r){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,i),this.c.fromBufferAttribute(t,r),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return un.subVectors(this.c,this.b),In.subVectors(this.a,this.b),un.cross(In).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return sn.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return sn.getBarycoord(t,this.a,this.b,this.c,e)}getInterpolation(t,e,i,r,s){return sn.getInterpolation(t,this.a,this.b,this.c,e,i,r,s)}containsPoint(t){return sn.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return sn.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){const i=this.a,r=this.b,s=this.c;let a,o;sr.subVectors(r,i),ar.subVectors(s,i),co.subVectors(t,i);const l=sr.dot(co),c=ar.dot(co);if(l<=0&&c<=0)return e.copy(i);uo.subVectors(t,r);const h=sr.dot(uo),f=ar.dot(uo);if(h>=0&&f<=h)return e.copy(r);const u=l*f-h*c;if(u<=0&&l>=0&&h<=0)return a=l/(l-h),e.copy(i).addScaledVector(sr,a);ho.subVectors(t,s);const d=sr.dot(ho),g=ar.dot(ho);if(g>=0&&d<=g)return e.copy(s);const _=d*c-l*g;if(_<=0&&c>=0&&g<=0)return o=c/(c-g),e.copy(i).addScaledVector(ar,o);const m=h*g-d*f;if(m<=0&&f-h>=0&&d-g>=0)return Xc.subVectors(s,r),o=(f-h)/(f-h+(d-g)),e.copy(r).addScaledVector(Xc,o);const p=1/(m+_+u);return a=_*p,o=u*p,e.copy(i).addScaledVector(sr,a).addScaledVector(ar,o)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}}const bh={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},ni={h:0,s:0,l:0},Vs={h:0,s:0,l:0};function go(n,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?n+(t-n)*6*e:e<1/2?t:e<2/3?n+(t-n)*6*(2/3-e):n}class ee{constructor(t,e,i){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,i)}set(t,e,i){if(e===void 0&&i===void 0){const r=t;r&&r.isColor?this.copy(r):typeof r=="number"?this.setHex(r):typeof r=="string"&&this.setStyle(r)}else this.setRGB(t,e,i);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=rn){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,Qt.toWorkingColorSpace(this,e),this}setRGB(t,e,i,r=Qt.workingColorSpace){return this.r=t,this.g=e,this.b=i,Qt.toWorkingColorSpace(this,r),this}setHSL(t,e,i,r=Qt.workingColorSpace){if(t=Jl(t,1),e=zt(e,0,1),i=zt(i,0,1),e===0)this.r=this.g=this.b=i;else{const s=i<=.5?i*(1+e):i+e-i*e,a=2*i-s;this.r=go(a,s,t+1/3),this.g=go(a,s,t),this.b=go(a,s,t-1/3)}return Qt.toWorkingColorSpace(this,r),this}setStyle(t,e=rn){function i(s){s!==void 0&&parseFloat(s)<1&&console.warn("THREE.Color: Alpha component of "+t+" will be ignored.")}let r;if(r=/^(\w+)\(([^\)]*)\)/.exec(t)){let s;const a=r[1],o=r[2];switch(a){case"rgb":case"rgba":if(s=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return i(s[4]),this.setRGB(Math.min(255,parseInt(s[1],10))/255,Math.min(255,parseInt(s[2],10))/255,Math.min(255,parseInt(s[3],10))/255,e);if(s=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return i(s[4]),this.setRGB(Math.min(100,parseInt(s[1],10))/100,Math.min(100,parseInt(s[2],10))/100,Math.min(100,parseInt(s[3],10))/100,e);break;case"hsl":case"hsla":if(s=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return i(s[4]),this.setHSL(parseFloat(s[1])/360,parseFloat(s[2])/100,parseFloat(s[3])/100,e);break;default:console.warn("THREE.Color: Unknown color model "+t)}}else if(r=/^\#([A-Fa-f\d]+)$/.exec(t)){const s=r[1],a=s.length;if(a===3)return this.setRGB(parseInt(s.charAt(0),16)/15,parseInt(s.charAt(1),16)/15,parseInt(s.charAt(2),16)/15,e);if(a===6)return this.setHex(parseInt(s,16),e);console.warn("THREE.Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=rn){const i=bh[t.toLowerCase()];return i!==void 0?this.setHex(i,e):console.warn("THREE.Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=Gn(t.r),this.g=Gn(t.g),this.b=Gn(t.b),this}copyLinearToSRGB(t){return this.r=br(t.r),this.g=br(t.g),this.b=br(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=rn){return Qt.fromWorkingColorSpace(Re.copy(this),t),Math.round(zt(Re.r*255,0,255))*65536+Math.round(zt(Re.g*255,0,255))*256+Math.round(zt(Re.b*255,0,255))}getHexString(t=rn){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=Qt.workingColorSpace){Qt.fromWorkingColorSpace(Re.copy(this),e);const i=Re.r,r=Re.g,s=Re.b,a=Math.max(i,r,s),o=Math.min(i,r,s);let l,c;const h=(o+a)/2;if(o===a)l=0,c=0;else{const f=a-o;switch(c=h<=.5?f/(a+o):f/(2-a-o),a){case i:l=(r-s)/f+(r<s?6:0);break;case r:l=(s-i)/f+2;break;case s:l=(i-r)/f+4;break}l/=6}return t.h=l,t.s=c,t.l=h,t}getRGB(t,e=Qt.workingColorSpace){return Qt.fromWorkingColorSpace(Re.copy(this),e),t.r=Re.r,t.g=Re.g,t.b=Re.b,t}getStyle(t=rn){Qt.fromWorkingColorSpace(Re.copy(this),t);const e=Re.r,i=Re.g,r=Re.b;return t!==rn?`color(${t} ${e.toFixed(3)} ${i.toFixed(3)} ${r.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(i*255)},${Math.round(r*255)})`}offsetHSL(t,e,i){return this.getHSL(ni),this.setHSL(ni.h+t,ni.s+e,ni.l+i)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,i){return this.r=t.r+(e.r-t.r)*i,this.g=t.g+(e.g-t.g)*i,this.b=t.b+(e.b-t.b)*i,this}lerpHSL(t,e){this.getHSL(ni),t.getHSL(Vs);const i=ns(ni.h,Vs.h,e),r=ns(ni.s,Vs.s,e),s=ns(ni.l,Vs.l,e);return this.setHSL(i,r,s),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){const e=this.r,i=this.g,r=this.b,s=t.elements;return this.r=s[0]*e+s[3]*i+s[6]*r,this.g=s[1]*e+s[4]*i+s[7]*r,this.b=s[2]*e+s[5]*i+s[8]*r,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}}const Re=new ee;ee.NAMES=bh;let xp=0;class Zi extends $i{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:xp++}),this.uuid=Tn(),this.name="",this.type="Material",this.blending=Er,this.side=di,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=Bo,this.blendDst=Oo,this.blendEquation=Di,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new ee(0,0,0),this.blendAlpha=0,this.depthFunc=Dr,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=Pc,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=Ki,this.stencilZFail=Ki,this.stencilZPass=Ki,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(const e in t){const i=t[e];if(i===void 0){console.warn(`THREE.Material: parameter '${e}' has value of undefined.`);continue}const r=this[e];if(r===void 0){console.warn(`THREE.Material: '${e}' is not a property of THREE.${this.type}.`);continue}r&&r.isColor?r.set(i):r&&r.isVector3&&i&&i.isVector3?r.copy(i):this[e]=i}}toJSON(t){const e=t===void 0||typeof t=="string";e&&(t={textures:{},images:{}});const i={metadata:{version:4.6,type:"Material",generator:"Material.toJSON"}};i.uuid=this.uuid,i.type=this.type,this.name!==""&&(i.name=this.name),this.color&&this.color.isColor&&(i.color=this.color.getHex()),this.roughness!==void 0&&(i.roughness=this.roughness),this.metalness!==void 0&&(i.metalness=this.metalness),this.sheen!==void 0&&(i.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(i.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(i.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(i.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(i.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(i.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(i.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(i.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(i.shininess=this.shininess),this.clearcoat!==void 0&&(i.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(i.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(i.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(i.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(i.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,i.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.dispersion!==void 0&&(i.dispersion=this.dispersion),this.iridescence!==void 0&&(i.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(i.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(i.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(i.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(i.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(i.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(i.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(i.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(i.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(i.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(i.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(i.lightMap=this.lightMap.toJSON(t).uuid,i.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(i.aoMap=this.aoMap.toJSON(t).uuid,i.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(i.bumpMap=this.bumpMap.toJSON(t).uuid,i.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(i.normalMap=this.normalMap.toJSON(t).uuid,i.normalMapType=this.normalMapType,i.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(i.displacementMap=this.displacementMap.toJSON(t).uuid,i.displacementScale=this.displacementScale,i.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(i.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(i.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(i.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(i.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(i.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(i.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(i.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(i.combine=this.combine)),this.envMapRotation!==void 0&&(i.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(i.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(i.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(i.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(i.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(i.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(i.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(i.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(i.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(i.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(i.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(i.size=this.size),this.shadowSide!==null&&(i.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(i.sizeAttenuation=this.sizeAttenuation),this.blending!==Er&&(i.blending=this.blending),this.side!==di&&(i.side=this.side),this.vertexColors===!0&&(i.vertexColors=!0),this.opacity<1&&(i.opacity=this.opacity),this.transparent===!0&&(i.transparent=!0),this.blendSrc!==Bo&&(i.blendSrc=this.blendSrc),this.blendDst!==Oo&&(i.blendDst=this.blendDst),this.blendEquation!==Di&&(i.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(i.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(i.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(i.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(i.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(i.blendAlpha=this.blendAlpha),this.depthFunc!==Dr&&(i.depthFunc=this.depthFunc),this.depthTest===!1&&(i.depthTest=this.depthTest),this.depthWrite===!1&&(i.depthWrite=this.depthWrite),this.colorWrite===!1&&(i.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(i.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==Pc&&(i.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(i.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(i.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==Ki&&(i.stencilFail=this.stencilFail),this.stencilZFail!==Ki&&(i.stencilZFail=this.stencilZFail),this.stencilZPass!==Ki&&(i.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(i.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(i.rotation=this.rotation),this.polygonOffset===!0&&(i.polygonOffset=!0),this.polygonOffsetFactor!==0&&(i.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(i.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(i.linewidth=this.linewidth),this.dashSize!==void 0&&(i.dashSize=this.dashSize),this.gapSize!==void 0&&(i.gapSize=this.gapSize),this.scale!==void 0&&(i.scale=this.scale),this.dithering===!0&&(i.dithering=!0),this.alphaTest>0&&(i.alphaTest=this.alphaTest),this.alphaHash===!0&&(i.alphaHash=!0),this.alphaToCoverage===!0&&(i.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(i.premultipliedAlpha=!0),this.forceSinglePass===!0&&(i.forceSinglePass=!0),this.wireframe===!0&&(i.wireframe=!0),this.wireframeLinewidth>1&&(i.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(i.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(i.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(i.flatShading=!0),this.visible===!1&&(i.visible=!1),this.toneMapped===!1&&(i.toneMapped=!1),this.fog===!1&&(i.fog=!1),Object.keys(this.userData).length>0&&(i.userData=this.userData);function r(s){const a=[];for(const o in s){const l=s[o];delete l.metadata,a.push(l)}return a}if(e){const s=r(t.textures),a=r(t.images);s.length>0&&(i.textures=s),a.length>0&&(i.images=a)}return i}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;const e=t.clippingPlanes;let i=null;if(e!==null){const r=e.length;i=new Array(r);for(let s=0;s!==r;++s)i[s]=e[s].clone()}return this.clippingPlanes=i,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}onBuild(){console.warn("Material: onBuild() has been removed.")}}class Th extends Zi{constructor(t){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new ee(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new $n,this.combine=ch,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}}const xe=new U,Gs=new Mt;class vn{constructor(t,e,i=!1){if(Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=i,this.usage=Sl,this.updateRanges=[],this.gpuType=zn,this.version=0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this}copyAt(t,e,i){t*=this.itemSize,i*=e.itemSize;for(let r=0,s=this.itemSize;r<s;r++)this.array[t+r]=e.array[i+r];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,i=this.count;e<i;e++)Gs.fromBufferAttribute(this,e),Gs.applyMatrix3(t),this.setXY(e,Gs.x,Gs.y);else if(this.itemSize===3)for(let e=0,i=this.count;e<i;e++)xe.fromBufferAttribute(this,e),xe.applyMatrix3(t),this.setXYZ(e,xe.x,xe.y,xe.z);return this}applyMatrix4(t){for(let e=0,i=this.count;e<i;e++)xe.fromBufferAttribute(this,e),xe.applyMatrix4(t),this.setXYZ(e,xe.x,xe.y,xe.z);return this}applyNormalMatrix(t){for(let e=0,i=this.count;e<i;e++)xe.fromBufferAttribute(this,e),xe.applyNormalMatrix(t),this.setXYZ(e,xe.x,xe.y,xe.z);return this}transformDirection(t){for(let e=0,i=this.count;e<i;e++)xe.fromBufferAttribute(this,e),xe.transformDirection(t),this.setXYZ(e,xe.x,xe.y,xe.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let i=this.array[t*this.itemSize+e];return this.normalized&&(i=pn(i,this.array)),i}setComponent(t,e,i){return this.normalized&&(i=se(i,this.array)),this.array[t*this.itemSize+e]=i,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=pn(e,this.array)),e}setX(t,e){return this.normalized&&(e=se(e,this.array)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=pn(e,this.array)),e}setY(t,e){return this.normalized&&(e=se(e,this.array)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=pn(e,this.array)),e}setZ(t,e){return this.normalized&&(e=se(e,this.array)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=pn(e,this.array)),e}setW(t,e){return this.normalized&&(e=se(e,this.array)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,i){return t*=this.itemSize,this.normalized&&(e=se(e,this.array),i=se(i,this.array)),this.array[t+0]=e,this.array[t+1]=i,this}setXYZ(t,e,i,r){return t*=this.itemSize,this.normalized&&(e=se(e,this.array),i=se(i,this.array),r=se(r,this.array)),this.array[t+0]=e,this.array[t+1]=i,this.array[t+2]=r,this}setXYZW(t,e,i,r,s){return t*=this.itemSize,this.normalized&&(e=se(e,this.array),i=se(i,this.array),r=se(r,this.array),s=se(s,this.array)),this.array[t+0]=e,this.array[t+1]=i,this.array[t+2]=r,this.array[t+3]=s,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){const t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(t.name=this.name),this.usage!==Sl&&(t.usage=this.usage),t}}class wh extends vn{constructor(t,e,i){super(new Uint16Array(t),e,i)}}class Ch extends vn{constructor(t,e,i){super(new Uint32Array(t),e,i)}}class Je extends vn{constructor(t,e,i){super(new Float32Array(t),e,i)}}let yp=0;const en=new ce,_o=new Ie,or=new U,Xe=new Ts,Wr=new Ts,Ee=new U;class je extends $i{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:yp++}),this.uuid=Tn(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(Sh(t)?Ch:wh)(t,1):this.index=t,this}setIndirect(t){return this.indirect=t,this}getIndirect(){return this.indirect}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,i=0){this.groups.push({start:t,count:e,materialIndex:i})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){const e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);const i=this.attributes.normal;if(i!==void 0){const s=new Ot().getNormalMatrix(t);i.applyNormalMatrix(s),i.needsUpdate=!0}const r=this.attributes.tangent;return r!==void 0&&(r.transformDirection(t),r.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(t){return en.makeRotationFromQuaternion(t),this.applyMatrix4(en),this}rotateX(t){return en.makeRotationX(t),this.applyMatrix4(en),this}rotateY(t){return en.makeRotationY(t),this.applyMatrix4(en),this}rotateZ(t){return en.makeRotationZ(t),this.applyMatrix4(en),this}translate(t,e,i){return en.makeTranslation(t,e,i),this.applyMatrix4(en),this}scale(t,e,i){return en.makeScale(t,e,i),this.applyMatrix4(en),this}lookAt(t){return _o.lookAt(t),_o.updateMatrix(),this.applyMatrix4(_o.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(or).negate(),this.translate(or.x,or.y,or.z),this}setFromPoints(t){const e=this.getAttribute("position");if(e===void 0){const i=[];for(let r=0,s=t.length;r<s;r++){const a=t[r];i.push(a.x,a.y,a.z||0)}this.setAttribute("position",new Je(i,3))}else{const i=Math.min(t.length,e.count);for(let r=0;r<i;r++){const s=t[r];e.setXYZ(r,s.x,s.y,s.z||0)}t.length>e.count&&console.warn("THREE.BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),e.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Ts);const t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new U(-1/0,-1/0,-1/0),new U(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let i=0,r=e.length;i<r;i++){const s=e[i];Xe.setFromBufferAttribute(s),this.morphTargetsRelative?(Ee.addVectors(this.boundingBox.min,Xe.min),this.boundingBox.expandByPoint(Ee),Ee.addVectors(this.boundingBox.max,Xe.max),this.boundingBox.expandByPoint(Ee)):(this.boundingBox.expandByPoint(Xe.min),this.boundingBox.expandByPoint(Xe.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new ws);const t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new U,1/0);return}if(t){const i=this.boundingSphere.center;if(Xe.setFromBufferAttribute(t),e)for(let s=0,a=e.length;s<a;s++){const o=e[s];Wr.setFromBufferAttribute(o),this.morphTargetsRelative?(Ee.addVectors(Xe.min,Wr.min),Xe.expandByPoint(Ee),Ee.addVectors(Xe.max,Wr.max),Xe.expandByPoint(Ee)):(Xe.expandByPoint(Wr.min),Xe.expandByPoint(Wr.max))}Xe.getCenter(i);let r=0;for(let s=0,a=t.count;s<a;s++)Ee.fromBufferAttribute(t,s),r=Math.max(r,i.distanceToSquared(Ee));if(e)for(let s=0,a=e.length;s<a;s++){const o=e[s],l=this.morphTargetsRelative;for(let c=0,h=o.count;c<h;c++)Ee.fromBufferAttribute(o,c),l&&(or.fromBufferAttribute(t,c),Ee.add(or)),r=Math.max(r,i.distanceToSquared(Ee))}this.boundingSphere.radius=Math.sqrt(r),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){const t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}const i=e.position,r=e.normal,s=e.uv;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new vn(new Float32Array(4*i.count),4));const a=this.getAttribute("tangent"),o=[],l=[];for(let w=0;w<i.count;w++)o[w]=new U,l[w]=new U;const c=new U,h=new U,f=new U,u=new Mt,d=new Mt,g=new Mt,_=new U,m=new U;function p(w,y,v){c.fromBufferAttribute(i,w),h.fromBufferAttribute(i,y),f.fromBufferAttribute(i,v),u.fromBufferAttribute(s,w),d.fromBufferAttribute(s,y),g.fromBufferAttribute(s,v),h.sub(c),f.sub(c),d.sub(u),g.sub(u);const R=1/(d.x*g.y-g.x*d.y);isFinite(R)&&(_.copy(h).multiplyScalar(g.y).addScaledVector(f,-d.y).multiplyScalar(R),m.copy(f).multiplyScalar(d.x).addScaledVector(h,-g.x).multiplyScalar(R),o[w].add(_),o[y].add(_),o[v].add(_),l[w].add(m),l[y].add(m),l[v].add(m))}let b=this.groups;b.length===0&&(b=[{start:0,count:t.count}]);for(let w=0,y=b.length;w<y;++w){const v=b[w],R=v.start,F=v.count;for(let N=R,G=R+F;N<G;N+=3)p(t.getX(N+0),t.getX(N+1),t.getX(N+2))}const E=new U,S=new U,D=new U,C=new U;function A(w){D.fromBufferAttribute(r,w),C.copy(D);const y=o[w];E.copy(y),E.sub(D.multiplyScalar(D.dot(y))).normalize(),S.crossVectors(C,y);const R=S.dot(l[w])<0?-1:1;a.setXYZW(w,E.x,E.y,E.z,R)}for(let w=0,y=b.length;w<y;++w){const v=b[w],R=v.start,F=v.count;for(let N=R,G=R+F;N<G;N+=3)A(t.getX(N+0)),A(t.getX(N+1)),A(t.getX(N+2))}}computeVertexNormals(){const t=this.index,e=this.getAttribute("position");if(e!==void 0){let i=this.getAttribute("normal");if(i===void 0)i=new vn(new Float32Array(e.count*3),3),this.setAttribute("normal",i);else for(let u=0,d=i.count;u<d;u++)i.setXYZ(u,0,0,0);const r=new U,s=new U,a=new U,o=new U,l=new U,c=new U,h=new U,f=new U;if(t)for(let u=0,d=t.count;u<d;u+=3){const g=t.getX(u+0),_=t.getX(u+1),m=t.getX(u+2);r.fromBufferAttribute(e,g),s.fromBufferAttribute(e,_),a.fromBufferAttribute(e,m),h.subVectors(a,s),f.subVectors(r,s),h.cross(f),o.fromBufferAttribute(i,g),l.fromBufferAttribute(i,_),c.fromBufferAttribute(i,m),o.add(h),l.add(h),c.add(h),i.setXYZ(g,o.x,o.y,o.z),i.setXYZ(_,l.x,l.y,l.z),i.setXYZ(m,c.x,c.y,c.z)}else for(let u=0,d=e.count;u<d;u+=3)r.fromBufferAttribute(e,u+0),s.fromBufferAttribute(e,u+1),a.fromBufferAttribute(e,u+2),h.subVectors(a,s),f.subVectors(r,s),h.cross(f),i.setXYZ(u+0,h.x,h.y,h.z),i.setXYZ(u+1,h.x,h.y,h.z),i.setXYZ(u+2,h.x,h.y,h.z);this.normalizeNormals(),i.needsUpdate=!0}}normalizeNormals(){const t=this.attributes.normal;for(let e=0,i=t.count;e<i;e++)Ee.fromBufferAttribute(t,e),Ee.normalize(),t.setXYZ(e,Ee.x,Ee.y,Ee.z)}toNonIndexed(){function t(o,l){const c=o.array,h=o.itemSize,f=o.normalized,u=new c.constructor(l.length*h);let d=0,g=0;for(let _=0,m=l.length;_<m;_++){o.isInterleavedBufferAttribute?d=l[_]*o.data.stride+o.offset:d=l[_]*h;for(let p=0;p<h;p++)u[g++]=c[d++]}return new vn(u,h,f)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;const e=new je,i=this.index.array,r=this.attributes;for(const o in r){const l=r[o],c=t(l,i);e.setAttribute(o,c)}const s=this.morphAttributes;for(const o in s){const l=[],c=s[o];for(let h=0,f=c.length;h<f;h++){const u=c[h],d=t(u,i);l.push(d)}e.morphAttributes[o]=l}e.morphTargetsRelative=this.morphTargetsRelative;const a=this.groups;for(let o=0,l=a.length;o<l;o++){const c=a[o];e.addGroup(c.start,c.count,c.materialIndex)}return e}toJSON(){const t={metadata:{version:4.6,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.type,this.name!==""&&(t.name=this.name),Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0){const l=this.parameters;for(const c in l)l[c]!==void 0&&(t[c]=l[c]);return t}t.data={attributes:{}};const e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});const i=this.attributes;for(const l in i){const c=i[l];t.data.attributes[l]=c.toJSON(t.data)}const r={};let s=!1;for(const l in this.morphAttributes){const c=this.morphAttributes[l],h=[];for(let f=0,u=c.length;f<u;f++){const d=c[f];h.push(d.toJSON(t.data))}h.length>0&&(r[l]=h,s=!0)}s&&(t.data.morphAttributes=r,t.data.morphTargetsRelative=this.morphTargetsRelative);const a=this.groups;a.length>0&&(t.data.groups=JSON.parse(JSON.stringify(a)));const o=this.boundingSphere;return o!==null&&(t.data.boundingSphere={center:o.center.toArray(),radius:o.radius}),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;const e={};this.name=t.name;const i=t.index;i!==null&&this.setIndex(i.clone(e));const r=t.attributes;for(const c in r){const h=r[c];this.setAttribute(c,h.clone(e))}const s=t.morphAttributes;for(const c in s){const h=[],f=s[c];for(let u=0,d=f.length;u<d;u++)h.push(f[u].clone(e));this.morphAttributes[c]=h}this.morphTargetsRelative=t.morphTargetsRelative;const a=t.groups;for(let c=0,h=a.length;c<h;c++){const f=a[c];this.addGroup(f.start,f.count,f.materialIndex)}const o=t.boundingBox;o!==null&&(this.boundingBox=o.clone());const l=t.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}}const qc=new ce,Ai=new ka,Ws=new ws,Yc=new U,Xs=new U,qs=new U,Ys=new U,vo=new U,$s=new U,$c=new U,Zs=new U;class Hn extends Ie{constructor(t=new je,e=new Th){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=t.morphTargetInfluences.slice()),t.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary)),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}updateMorphTargets(){const e=this.geometry.morphAttributes,i=Object.keys(e);if(i.length>0){const r=e[i[0]];if(r!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let s=0,a=r.length;s<a;s++){const o=r[s].name||String(s);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=s}}}}getVertexPosition(t,e){const i=this.geometry,r=i.attributes.position,s=i.morphAttributes.position,a=i.morphTargetsRelative;e.fromBufferAttribute(r,t);const o=this.morphTargetInfluences;if(s&&o){$s.set(0,0,0);for(let l=0,c=s.length;l<c;l++){const h=o[l],f=s[l];h!==0&&(vo.fromBufferAttribute(f,t),a?$s.addScaledVector(vo,h):$s.addScaledVector(vo.sub(e),h))}e.add($s)}return e}raycast(t,e){const i=this.geometry,r=this.material,s=this.matrixWorld;r!==void 0&&(i.boundingSphere===null&&i.computeBoundingSphere(),Ws.copy(i.boundingSphere),Ws.applyMatrix4(s),Ai.copy(t.ray).recast(t.near),!(Ws.containsPoint(Ai.origin)===!1&&(Ai.intersectSphere(Ws,Yc)===null||Ai.origin.distanceToSquared(Yc)>(t.far-t.near)**2))&&(qc.copy(s).invert(),Ai.copy(t.ray).applyMatrix4(qc),!(i.boundingBox!==null&&Ai.intersectsBox(i.boundingBox)===!1)&&this._computeIntersections(t,e,Ai)))}_computeIntersections(t,e,i){let r;const s=this.geometry,a=this.material,o=s.index,l=s.attributes.position,c=s.attributes.uv,h=s.attributes.uv1,f=s.attributes.normal,u=s.groups,d=s.drawRange;if(o!==null)if(Array.isArray(a))for(let g=0,_=u.length;g<_;g++){const m=u[g],p=a[m.materialIndex],b=Math.max(m.start,d.start),E=Math.min(o.count,Math.min(m.start+m.count,d.start+d.count));for(let S=b,D=E;S<D;S+=3){const C=o.getX(S),A=o.getX(S+1),w=o.getX(S+2);r=Js(this,p,t,i,c,h,f,C,A,w),r&&(r.faceIndex=Math.floor(S/3),r.face.materialIndex=m.materialIndex,e.push(r))}}else{const g=Math.max(0,d.start),_=Math.min(o.count,d.start+d.count);for(let m=g,p=_;m<p;m+=3){const b=o.getX(m),E=o.getX(m+1),S=o.getX(m+2);r=Js(this,a,t,i,c,h,f,b,E,S),r&&(r.faceIndex=Math.floor(m/3),e.push(r))}}else if(l!==void 0)if(Array.isArray(a))for(let g=0,_=u.length;g<_;g++){const m=u[g],p=a[m.materialIndex],b=Math.max(m.start,d.start),E=Math.min(l.count,Math.min(m.start+m.count,d.start+d.count));for(let S=b,D=E;S<D;S+=3){const C=S,A=S+1,w=S+2;r=Js(this,p,t,i,c,h,f,C,A,w),r&&(r.faceIndex=Math.floor(S/3),r.face.materialIndex=m.materialIndex,e.push(r))}}else{const g=Math.max(0,d.start),_=Math.min(l.count,d.start+d.count);for(let m=g,p=_;m<p;m+=3){const b=m,E=m+1,S=m+2;r=Js(this,a,t,i,c,h,f,b,E,S),r&&(r.faceIndex=Math.floor(m/3),e.push(r))}}}}function Mp(n,t,e,i,r,s,a,o){let l;if(t.side===He?l=i.intersectTriangle(a,s,r,!0,o):l=i.intersectTriangle(r,s,a,t.side===di,o),l===null)return null;Zs.copy(o),Zs.applyMatrix4(n.matrixWorld);const c=e.ray.origin.distanceTo(Zs);return c<e.near||c>e.far?null:{distance:c,point:Zs.clone(),object:n}}function Js(n,t,e,i,r,s,a,o,l,c){n.getVertexPosition(o,Xs),n.getVertexPosition(l,qs),n.getVertexPosition(c,Ys);const h=Mp(n,t,e,i,Xs,qs,Ys,$c);if(h){const f=new U;sn.getBarycoord($c,Xs,qs,Ys,f),r&&(h.uv=sn.getInterpolatedAttribute(r,o,l,c,f,new Mt)),s&&(h.uv1=sn.getInterpolatedAttribute(s,o,l,c,f,new Mt)),a&&(h.normal=sn.getInterpolatedAttribute(a,o,l,c,f,new U),h.normal.dot(i.direction)>0&&h.normal.multiplyScalar(-1));const u={a:o,b:l,c,normal:new U,materialIndex:0};sn.getNormal(Xs,qs,Ys,u.normal),h.face=u,h.barycoord=f}return h}class Cs extends je{constructor(t=1,e=1,i=1,r=1,s=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:t,height:e,depth:i,widthSegments:r,heightSegments:s,depthSegments:a};const o=this;r=Math.floor(r),s=Math.floor(s),a=Math.floor(a);const l=[],c=[],h=[],f=[];let u=0,d=0;g("z","y","x",-1,-1,i,e,t,a,s,0),g("z","y","x",1,-1,i,e,-t,a,s,1),g("x","z","y",1,1,t,i,e,r,a,2),g("x","z","y",1,-1,t,i,-e,r,a,3),g("x","y","z",1,-1,t,e,i,r,s,4),g("x","y","z",-1,-1,t,e,-i,r,s,5),this.setIndex(l),this.setAttribute("position",new Je(c,3)),this.setAttribute("normal",new Je(h,3)),this.setAttribute("uv",new Je(f,2));function g(_,m,p,b,E,S,D,C,A,w,y){const v=S/A,R=D/w,F=S/2,N=D/2,G=C/2,K=A+1,W=w+1;let Q=0,k=0;const nt=new U;for(let at=0;at<W;at++){const vt=at*R-N;for(let Ct=0;Ct<K;Ct++){const $t=Ct*v-F;nt[_]=$t*b,nt[m]=vt*E,nt[p]=G,c.push(nt.x,nt.y,nt.z),nt[_]=0,nt[m]=0,nt[p]=C>0?1:-1,h.push(nt.x,nt.y,nt.z),f.push(Ct/A),f.push(1-at/w),Q+=1}}for(let at=0;at<w;at++)for(let vt=0;vt<A;vt++){const Ct=u+vt+K*at,$t=u+vt+K*(at+1),J=u+(vt+1)+K*(at+1),it=u+(vt+1)+K*at;l.push(Ct,$t,it),l.push($t,J,it),k+=6}o.addGroup(d,k,y),d+=k,u+=Q}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Cs(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}}function Nr(n){const t={};for(const e in n){t[e]={};for(const i in n[e]){const r=n[e][i];r&&(r.isColor||r.isMatrix3||r.isMatrix4||r.isVector2||r.isVector3||r.isVector4||r.isTexture||r.isQuaternion)?r.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][i]=null):t[e][i]=r.clone():Array.isArray(r)?t[e][i]=r.slice():t[e][i]=r}}return t}function Oe(n){const t={};for(let e=0;e<n.length;e++){const i=Nr(n[e]);for(const r in i)t[r]=i[r]}return t}function Sp(n){const t=[];for(let e=0;e<n.length;e++)t.push(n[e].clone());return t}function Rh(n){const t=n.getRenderTarget();return t===null?n.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:Qt.workingColorSpace}const Ep={clone:Nr,merge:Oe};var Ap=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,bp=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`;class pi extends Zi{constructor(t){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=Ap,this.fragmentShader=bp,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,t!==void 0&&this.setValues(t)}copy(t){return super.copy(t),this.fragmentShader=t.fragmentShader,this.vertexShader=t.vertexShader,this.uniforms=Nr(t.uniforms),this.uniformsGroups=Sp(t.uniformsGroups),this.defines=Object.assign({},t.defines),this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.fog=t.fog,this.lights=t.lights,this.clipping=t.clipping,this.extensions=Object.assign({},t.extensions),this.glslVersion=t.glslVersion,this}toJSON(t){const e=super.toJSON(t);e.glslVersion=this.glslVersion,e.uniforms={};for(const r in this.uniforms){const a=this.uniforms[r].value;a&&a.isTexture?e.uniforms[r]={type:"t",value:a.toJSON(t).uuid}:a&&a.isColor?e.uniforms[r]={type:"c",value:a.getHex()}:a&&a.isVector2?e.uniforms[r]={type:"v2",value:a.toArray()}:a&&a.isVector3?e.uniforms[r]={type:"v3",value:a.toArray()}:a&&a.isVector4?e.uniforms[r]={type:"v4",value:a.toArray()}:a&&a.isMatrix3?e.uniforms[r]={type:"m3",value:a.toArray()}:a&&a.isMatrix4?e.uniforms[r]={type:"m4",value:a.toArray()}:e.uniforms[r]={value:a}}Object.keys(this.defines).length>0&&(e.defines=this.defines),e.vertexShader=this.vertexShader,e.fragmentShader=this.fragmentShader,e.lights=this.lights,e.clipping=this.clipping;const i={};for(const r in this.extensions)this.extensions[r]===!0&&(i[r]=!0);return Object.keys(i).length>0&&(e.extensions=i),e}}class Dh extends Ie{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new ce,this.projectionMatrix=new ce,this.projectionMatrixInverse=new ce,this.coordinateSystem=kn}copy(t,e){return super.copy(t,e),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(t,e){super.updateWorldMatrix(t,e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}}const ii=new U,Zc=new Mt,Jc=new Mt;class dn extends Dh{constructor(t=50,e=1,i=.1,r=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=t,this.zoom=1,this.near=i,this.far=r,this.focus=10,this.aspect=e,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.fov=t.fov,this.zoom=t.zoom,this.near=t.near,this.far=t.far,this.focus=t.focus,this.aspect=t.aspect,this.view=t.view===null?null:Object.assign({},t.view),this.filmGauge=t.filmGauge,this.filmOffset=t.filmOffset,this}setFocalLength(t){const e=.5*this.getFilmHeight()/t;this.fov=ps*2*Math.atan(e),this.updateProjectionMatrix()}getFocalLength(){const t=Math.tan(es*.5*this.fov);return .5*this.getFilmHeight()/t}getEffectiveFOV(){return ps*2*Math.atan(Math.tan(es*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(t,e,i){ii.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),e.set(ii.x,ii.y).multiplyScalar(-t/ii.z),ii.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),i.set(ii.x,ii.y).multiplyScalar(-t/ii.z)}getViewSize(t,e){return this.getViewBounds(t,Zc,Jc),e.subVectors(Jc,Zc)}setViewOffset(t,e,i,r,s,a){this.aspect=t/e,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=i,this.view.offsetY=r,this.view.width=s,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const t=this.near;let e=t*Math.tan(es*.5*this.fov)/this.zoom,i=2*e,r=this.aspect*i,s=-.5*r;const a=this.view;if(this.view!==null&&this.view.enabled){const l=a.fullWidth,c=a.fullHeight;s+=a.offsetX*r/l,e-=a.offsetY*i/c,r*=a.width/l,i*=a.height/c}const o=this.filmOffset;o!==0&&(s+=t*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(s,s+r,e,e-i,t,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){const e=super.toJSON(t);return e.object.fov=this.fov,e.object.zoom=this.zoom,e.object.near=this.near,e.object.far=this.far,e.object.focus=this.focus,e.object.aspect=this.aspect,this.view!==null&&(e.object.view=Object.assign({},this.view)),e.object.filmGauge=this.filmGauge,e.object.filmOffset=this.filmOffset,e}}const lr=-90,cr=1;class Tp extends Ie{constructor(t,e,i){super(),this.type="CubeCamera",this.renderTarget=i,this.coordinateSystem=null,this.activeMipmapLevel=0;const r=new dn(lr,cr,t,e);r.layers=this.layers,this.add(r);const s=new dn(lr,cr,t,e);s.layers=this.layers,this.add(s);const a=new dn(lr,cr,t,e);a.layers=this.layers,this.add(a);const o=new dn(lr,cr,t,e);o.layers=this.layers,this.add(o);const l=new dn(lr,cr,t,e);l.layers=this.layers,this.add(l);const c=new dn(lr,cr,t,e);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){const t=this.coordinateSystem,e=this.children.concat(),[i,r,s,a,o,l]=e;for(const c of e)this.remove(c);if(t===kn)i.up.set(0,1,0),i.lookAt(1,0,0),r.up.set(0,1,0),r.lookAt(-1,0,0),s.up.set(0,0,-1),s.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(t===Da)i.up.set(0,-1,0),i.lookAt(-1,0,0),r.up.set(0,-1,0),r.lookAt(1,0,0),s.up.set(0,0,1),s.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+t);for(const c of e)this.add(c),c.updateMatrixWorld()}update(t,e){this.parent===null&&this.updateMatrixWorld();const{renderTarget:i,activeMipmapLevel:r}=this;this.coordinateSystem!==t.coordinateSystem&&(this.coordinateSystem=t.coordinateSystem,this.updateCoordinateSystem());const[s,a,o,l,c,h]=this.children,f=t.getRenderTarget(),u=t.getActiveCubeFace(),d=t.getActiveMipmapLevel(),g=t.xr.enabled;t.xr.enabled=!1;const _=i.texture.generateMipmaps;i.texture.generateMipmaps=!1,t.setRenderTarget(i,0,r),t.render(e,s),t.setRenderTarget(i,1,r),t.render(e,a),t.setRenderTarget(i,2,r),t.render(e,o),t.setRenderTarget(i,3,r),t.render(e,l),t.setRenderTarget(i,4,r),t.render(e,c),i.texture.generateMipmaps=_,t.setRenderTarget(i,5,r),t.render(e,h),t.setRenderTarget(f,u,d),t.xr.enabled=g,i.texture.needsPMREMUpdate=!0}}class Ph extends Te{constructor(t,e,i,r,s,a,o,l,c,h){t=t!==void 0?t:[],e=e!==void 0?e:Pr,super(t,e,i,r,s,a,o,l,c,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(t){this.image=t}}class wp extends Gi{constructor(t=1,e={}){super(t,t,e),this.isWebGLCubeRenderTarget=!0;const i={width:t,height:t,depth:1},r=[i,i,i,i,i,i];this.texture=new Ph(r,e.mapping,e.wrapS,e.wrapT,e.magFilter,e.minFilter,e.format,e.type,e.anisotropy,e.colorSpace),this.texture.isRenderTargetTexture=!0,this.texture.generateMipmaps=e.generateMipmaps!==void 0?e.generateMipmaps:!1,this.texture.minFilter=e.minFilter!==void 0?e.minFilter:An}fromEquirectangularTexture(t,e){this.texture.type=e.type,this.texture.colorSpace=e.colorSpace,this.texture.generateMipmaps=e.generateMipmaps,this.texture.minFilter=e.minFilter,this.texture.magFilter=e.magFilter;const i={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},r=new Cs(5,5,5),s=new pi({name:"CubemapFromEquirect",uniforms:Nr(i.uniforms),vertexShader:i.vertexShader,fragmentShader:i.fragmentShader,side:He,blending:ci});s.uniforms.tEquirect.value=e;const a=new Hn(r,s),o=e.minFilter;return e.minFilter===Ii&&(e.minFilter=An),new Tp(1,10,this).update(t,a),e.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(t,e,i,r){const s=t.getRenderTarget();for(let a=0;a<6;a++)t.setRenderTarget(this,a),t.clear(e,i,r);t.setRenderTarget(s)}}class vy extends Ie{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new $n,this.environmentIntensity=1,this.environmentRotation=new $n,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(t,e){return super.copy(t,e),t.background!==null&&(this.background=t.background.clone()),t.environment!==null&&(this.environment=t.environment.clone()),t.fog!==null&&(this.fog=t.fog.clone()),this.backgroundBlurriness=t.backgroundBlurriness,this.backgroundIntensity=t.backgroundIntensity,this.backgroundRotation.copy(t.backgroundRotation),this.environmentIntensity=t.environmentIntensity,this.environmentRotation.copy(t.environmentRotation),t.overrideMaterial!==null&&(this.overrideMaterial=t.overrideMaterial.clone()),this.matrixAutoUpdate=t.matrixAutoUpdate,this}toJSON(t){const e=super.toJSON(t);return this.fog!==null&&(e.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(e.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(e.object.backgroundIntensity=this.backgroundIntensity),e.object.backgroundRotation=this.backgroundRotation.toArray(),this.environmentIntensity!==1&&(e.object.environmentIntensity=this.environmentIntensity),e.object.environmentRotation=this.environmentRotation.toArray(),e}}class Lh{constructor(t,e){this.isInterleavedBuffer=!0,this.array=t,this.stride=e,this.count=t!==void 0?t.length/e:0,this.usage=Sl,this.updateRanges=[],this.version=0,this.uuid=Tn()}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.array=new t.array.constructor(t.array),this.count=t.count,this.stride=t.stride,this.usage=t.usage,this}copyAt(t,e,i){t*=this.stride,i*=e.stride;for(let r=0,s=this.stride;r<s;r++)this.array[t+r]=e.array[i+r];return this}set(t,e=0){return this.array.set(t,e),this}clone(t){t.arrayBuffers===void 0&&(t.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=Tn()),t.arrayBuffers[this.array.buffer._uuid]===void 0&&(t.arrayBuffers[this.array.buffer._uuid]=this.array.slice(0).buffer);const e=new this.array.constructor(t.arrayBuffers[this.array.buffer._uuid]),i=new this.constructor(e,this.stride);return i.setUsage(this.usage),i}onUpload(t){return this.onUploadCallback=t,this}toJSON(t){return t.arrayBuffers===void 0&&(t.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=Tn()),t.arrayBuffers[this.array.buffer._uuid]===void 0&&(t.arrayBuffers[this.array.buffer._uuid]=Array.from(new Uint32Array(this.array.buffer))),{uuid:this.uuid,buffer:this.array.buffer._uuid,type:this.array.constructor.name,stride:this.stride}}}const Be=new U;class Pa{constructor(t,e,i,r=!1){this.isInterleavedBufferAttribute=!0,this.name="",this.data=t,this.itemSize=e,this.offset=i,this.normalized=r}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(t){this.data.needsUpdate=t}applyMatrix4(t){for(let e=0,i=this.data.count;e<i;e++)Be.fromBufferAttribute(this,e),Be.applyMatrix4(t),this.setXYZ(e,Be.x,Be.y,Be.z);return this}applyNormalMatrix(t){for(let e=0,i=this.count;e<i;e++)Be.fromBufferAttribute(this,e),Be.applyNormalMatrix(t),this.setXYZ(e,Be.x,Be.y,Be.z);return this}transformDirection(t){for(let e=0,i=this.count;e<i;e++)Be.fromBufferAttribute(this,e),Be.transformDirection(t),this.setXYZ(e,Be.x,Be.y,Be.z);return this}getComponent(t,e){let i=this.array[t*this.data.stride+this.offset+e];return this.normalized&&(i=pn(i,this.array)),i}setComponent(t,e,i){return this.normalized&&(i=se(i,this.array)),this.data.array[t*this.data.stride+this.offset+e]=i,this}setX(t,e){return this.normalized&&(e=se(e,this.array)),this.data.array[t*this.data.stride+this.offset]=e,this}setY(t,e){return this.normalized&&(e=se(e,this.array)),this.data.array[t*this.data.stride+this.offset+1]=e,this}setZ(t,e){return this.normalized&&(e=se(e,this.array)),this.data.array[t*this.data.stride+this.offset+2]=e,this}setW(t,e){return this.normalized&&(e=se(e,this.array)),this.data.array[t*this.data.stride+this.offset+3]=e,this}getX(t){let e=this.data.array[t*this.data.stride+this.offset];return this.normalized&&(e=pn(e,this.array)),e}getY(t){let e=this.data.array[t*this.data.stride+this.offset+1];return this.normalized&&(e=pn(e,this.array)),e}getZ(t){let e=this.data.array[t*this.data.stride+this.offset+2];return this.normalized&&(e=pn(e,this.array)),e}getW(t){let e=this.data.array[t*this.data.stride+this.offset+3];return this.normalized&&(e=pn(e,this.array)),e}setXY(t,e,i){return t=t*this.data.stride+this.offset,this.normalized&&(e=se(e,this.array),i=se(i,this.array)),this.data.array[t+0]=e,this.data.array[t+1]=i,this}setXYZ(t,e,i,r){return t=t*this.data.stride+this.offset,this.normalized&&(e=se(e,this.array),i=se(i,this.array),r=se(r,this.array)),this.data.array[t+0]=e,this.data.array[t+1]=i,this.data.array[t+2]=r,this}setXYZW(t,e,i,r,s){return t=t*this.data.stride+this.offset,this.normalized&&(e=se(e,this.array),i=se(i,this.array),r=se(r,this.array),s=se(s,this.array)),this.data.array[t+0]=e,this.data.array[t+1]=i,this.data.array[t+2]=r,this.data.array[t+3]=s,this}clone(t){if(t===void 0){console.log("THREE.InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");const e=[];for(let i=0;i<this.count;i++){const r=i*this.data.stride+this.offset;for(let s=0;s<this.itemSize;s++)e.push(this.data.array[r+s])}return new vn(new this.array.constructor(e),this.itemSize,this.normalized)}else return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.clone(t)),new Pa(t.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(t){if(t===void 0){console.log("THREE.InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");const e=[];for(let i=0;i<this.count;i++){const r=i*this.data.stride+this.offset;for(let s=0;s<this.itemSize;s++)e.push(this.data.array[r+s])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:e,normalized:this.normalized}}else return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.toJSON(t)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}}class Cp extends Zi{constructor(t){super(),this.isSpriteMaterial=!0,this.type="SpriteMaterial",this.color=new ee(16777215),this.map=null,this.alphaMap=null,this.rotation=0,this.sizeAttenuation=!0,this.transparent=!0,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.alphaMap=t.alphaMap,this.rotation=t.rotation,this.sizeAttenuation=t.sizeAttenuation,this.fog=t.fog,this}}let ur;const Xr=new U,hr=new U,fr=new U,dr=new Mt,qr=new Mt,Fh=new ce,Ks=new U,Yr=new U,js=new U,Kc=new Mt,xo=new Mt,jc=new Mt;class xy extends Ie{constructor(t=new Cp){if(super(),this.isSprite=!0,this.type="Sprite",ur===void 0){ur=new je;const e=new Float32Array([-.5,-.5,0,0,0,.5,-.5,0,1,0,.5,.5,0,1,1,-.5,.5,0,0,1]),i=new Lh(e,5);ur.setIndex([0,1,2,0,2,3]),ur.setAttribute("position",new Pa(i,3,0,!1)),ur.setAttribute("uv",new Pa(i,2,3,!1))}this.geometry=ur,this.material=t,this.center=new Mt(.5,.5)}raycast(t,e){t.camera===null&&console.error('THREE.Sprite: "Raycaster.camera" needs to be set in order to raycast against sprites.'),hr.setFromMatrixScale(this.matrixWorld),Fh.copy(t.camera.matrixWorld),this.modelViewMatrix.multiplyMatrices(t.camera.matrixWorldInverse,this.matrixWorld),fr.setFromMatrixPosition(this.modelViewMatrix),t.camera.isPerspectiveCamera&&this.material.sizeAttenuation===!1&&hr.multiplyScalar(-fr.z);const i=this.material.rotation;let r,s;i!==0&&(s=Math.cos(i),r=Math.sin(i));const a=this.center;Qs(Ks.set(-.5,-.5,0),fr,a,hr,r,s),Qs(Yr.set(.5,-.5,0),fr,a,hr,r,s),Qs(js.set(.5,.5,0),fr,a,hr,r,s),Kc.set(0,0),xo.set(1,0),jc.set(1,1);let o=t.ray.intersectTriangle(Ks,Yr,js,!1,Xr);if(o===null&&(Qs(Yr.set(-.5,.5,0),fr,a,hr,r,s),xo.set(0,1),o=t.ray.intersectTriangle(Ks,js,Yr,!1,Xr),o===null))return;const l=t.ray.origin.distanceTo(Xr);l<t.near||l>t.far||e.push({distance:l,point:Xr.clone(),uv:sn.getInterpolation(Xr,Ks,Yr,js,Kc,xo,jc,new Mt),face:null,object:this})}copy(t,e){return super.copy(t,e),t.center!==void 0&&this.center.copy(t.center),this.material=t.material,this}}function Qs(n,t,e,i,r,s){dr.subVectors(n,e).addScalar(.5).multiply(i),r!==void 0?(qr.x=s*dr.x-r*dr.y,qr.y=r*dr.x+s*dr.y):qr.copy(dr),n.copy(t),n.x+=qr.x,n.y+=qr.y,n.applyMatrix4(Fh)}class yy extends Te{constructor(t=null,e=1,i=1,r,s,a,o,l,c=Ze,h=Ze,f,u){super(null,a,o,l,c,h,r,s,f,u),this.isDataTexture=!0,this.image={data:t,width:e,height:i},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}const yo=new U,Rp=new U,Dp=new Ot;class Ci{constructor(t=new U(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,i,r){return this.normal.set(t,e,i),this.constant=r,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,i){const r=yo.subVectors(i,e).cross(Rp.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(r,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){const t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e){const i=t.delta(yo),r=this.normal.dot(i);if(r===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;const s=-(t.start.dot(this.normal)+this.constant)/r;return s<0||s>1?null:e.copy(t.start).addScaledVector(i,s)}intersectsLine(t){const e=this.distanceToPoint(t.start),i=this.distanceToPoint(t.end);return e<0&&i>0||i<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){const i=e||Dp.getNormalMatrix(t),r=this.coplanarPoint(yo).applyMatrix4(t),s=this.normal.applyMatrix3(i).normalize();return this.constant=-r.dot(s),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}}const bi=new ws,ta=new U;class Ih{constructor(t=new Ci,e=new Ci,i=new Ci,r=new Ci,s=new Ci,a=new Ci){this.planes=[t,e,i,r,s,a]}set(t,e,i,r,s,a){const o=this.planes;return o[0].copy(t),o[1].copy(e),o[2].copy(i),o[3].copy(r),o[4].copy(s),o[5].copy(a),this}copy(t){const e=this.planes;for(let i=0;i<6;i++)e[i].copy(t.planes[i]);return this}setFromProjectionMatrix(t,e=kn){const i=this.planes,r=t.elements,s=r[0],a=r[1],o=r[2],l=r[3],c=r[4],h=r[5],f=r[6],u=r[7],d=r[8],g=r[9],_=r[10],m=r[11],p=r[12],b=r[13],E=r[14],S=r[15];if(i[0].setComponents(l-s,u-c,m-d,S-p).normalize(),i[1].setComponents(l+s,u+c,m+d,S+p).normalize(),i[2].setComponents(l+a,u+h,m+g,S+b).normalize(),i[3].setComponents(l-a,u-h,m-g,S-b).normalize(),i[4].setComponents(l-o,u-f,m-_,S-E).normalize(),e===kn)i[5].setComponents(l+o,u+f,m+_,S+E).normalize();else if(e===Da)i[5].setComponents(o,f,_,E).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+e);return this}intersectsObject(t){if(t.boundingSphere!==void 0)t.boundingSphere===null&&t.computeBoundingSphere(),bi.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);else{const e=t.geometry;e.boundingSphere===null&&e.computeBoundingSphere(),bi.copy(e.boundingSphere).applyMatrix4(t.matrixWorld)}return this.intersectsSphere(bi)}intersectsSprite(t){return bi.center.set(0,0,0),bi.radius=.7071067811865476,bi.applyMatrix4(t.matrixWorld),this.intersectsSphere(bi)}intersectsSphere(t){const e=this.planes,i=t.center,r=-t.radius;for(let s=0;s<6;s++)if(e[s].distanceToPoint(i)<r)return!1;return!0}intersectsBox(t){const e=this.planes;for(let i=0;i<6;i++){const r=e[i];if(ta.x=r.normal.x>0?t.max.x:t.min.x,ta.y=r.normal.y>0?t.max.y:t.min.y,ta.z=r.normal.z>0?t.max.z:t.min.z,r.distanceToPoint(ta)<0)return!1}return!0}containsPoint(t){const e=this.planes;for(let i=0;i<6;i++)if(e[i].distanceToPoint(t)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}}class Uh extends Zi{constructor(t){super(),this.isLineBasicMaterial=!0,this.type="LineBasicMaterial",this.color=new ee(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.linewidth=t.linewidth,this.linecap=t.linecap,this.linejoin=t.linejoin,this.fog=t.fog,this}}const La=new U,Fa=new U,Qc=new ce,$r=new ka,ea=new ws,Mo=new U,tu=new U;class Nh extends Ie{constructor(t=new je,e=new Uh){super(),this.isLine=!0,this.type="Line",this.geometry=t,this.material=e,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}computeLineDistances(){const t=this.geometry;if(t.index===null){const e=t.attributes.position,i=[0];for(let r=1,s=e.count;r<s;r++)La.fromBufferAttribute(e,r-1),Fa.fromBufferAttribute(e,r),i[r]=i[r-1],i[r]+=La.distanceTo(Fa);t.setAttribute("lineDistance",new Je(i,1))}else console.warn("THREE.Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}raycast(t,e){const i=this.geometry,r=this.matrixWorld,s=t.params.Line.threshold,a=i.drawRange;if(i.boundingSphere===null&&i.computeBoundingSphere(),ea.copy(i.boundingSphere),ea.applyMatrix4(r),ea.radius+=s,t.ray.intersectsSphere(ea)===!1)return;Qc.copy(r).invert(),$r.copy(t.ray).applyMatrix4(Qc);const o=s/((this.scale.x+this.scale.y+this.scale.z)/3),l=o*o,c=this.isLineSegments?2:1,h=i.index,u=i.attributes.position;if(h!==null){const d=Math.max(0,a.start),g=Math.min(h.count,a.start+a.count);for(let _=d,m=g-1;_<m;_+=c){const p=h.getX(_),b=h.getX(_+1),E=na(this,t,$r,l,p,b);E&&e.push(E)}if(this.isLineLoop){const _=h.getX(g-1),m=h.getX(d),p=na(this,t,$r,l,_,m);p&&e.push(p)}}else{const d=Math.max(0,a.start),g=Math.min(u.count,a.start+a.count);for(let _=d,m=g-1;_<m;_+=c){const p=na(this,t,$r,l,_,_+1);p&&e.push(p)}if(this.isLineLoop){const _=na(this,t,$r,l,g-1,d);_&&e.push(_)}}}updateMorphTargets(){const e=this.geometry.morphAttributes,i=Object.keys(e);if(i.length>0){const r=e[i[0]];if(r!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let s=0,a=r.length;s<a;s++){const o=r[s].name||String(s);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=s}}}}}function na(n,t,e,i,r,s){const a=n.geometry.attributes.position;if(La.fromBufferAttribute(a,r),Fa.fromBufferAttribute(a,s),e.distanceSqToSegment(La,Fa,Mo,tu)>i)return;Mo.applyMatrix4(n.matrixWorld);const l=t.ray.origin.distanceTo(Mo);if(!(l<t.near||l>t.far))return{distance:l,point:tu.clone().applyMatrix4(n.matrixWorld),index:r,face:null,faceIndex:null,barycoord:null,object:n}}const eu=new U,nu=new U;class My extends Nh{constructor(t,e){super(t,e),this.isLineSegments=!0,this.type="LineSegments"}computeLineDistances(){const t=this.geometry;if(t.index===null){const e=t.attributes.position,i=[];for(let r=0,s=e.count;r<s;r+=2)eu.fromBufferAttribute(e,r),nu.fromBufferAttribute(e,r+1),i[r]=r===0?0:i[r-1],i[r+1]=i[r]+eu.distanceTo(nu);t.setAttribute("lineDistance",new Je(i,1))}else console.warn("THREE.LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}}class Sy extends Nh{constructor(t,e){super(t,e),this.isLineLoop=!0,this.type="LineLoop"}}class Pp extends Zi{constructor(t){super(),this.isPointsMaterial=!0,this.type="PointsMaterial",this.color=new ee(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.alphaMap=t.alphaMap,this.size=t.size,this.sizeAttenuation=t.sizeAttenuation,this.fog=t.fog,this}}const iu=new ce,El=new ka,ia=new ws,ra=new U;class Ey extends Ie{constructor(t=new je,e=new Pp){super(),this.isPoints=!0,this.type="Points",this.geometry=t,this.material=e,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}raycast(t,e){const i=this.geometry,r=this.matrixWorld,s=t.params.Points.threshold,a=i.drawRange;if(i.boundingSphere===null&&i.computeBoundingSphere(),ia.copy(i.boundingSphere),ia.applyMatrix4(r),ia.radius+=s,t.ray.intersectsSphere(ia)===!1)return;iu.copy(r).invert(),El.copy(t.ray).applyMatrix4(iu);const o=s/((this.scale.x+this.scale.y+this.scale.z)/3),l=o*o,c=i.index,f=i.attributes.position;if(c!==null){const u=Math.max(0,a.start),d=Math.min(c.count,a.start+a.count);for(let g=u,_=d;g<_;g++){const m=c.getX(g);ra.fromBufferAttribute(f,m),ru(ra,m,l,r,t,e,this)}}else{const u=Math.max(0,a.start),d=Math.min(f.count,a.start+a.count);for(let g=u,_=d;g<_;g++)ra.fromBufferAttribute(f,g),ru(ra,g,l,r,t,e,this)}}updateMorphTargets(){const e=this.geometry.morphAttributes,i=Object.keys(e);if(i.length>0){const r=e[i[0]];if(r!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let s=0,a=r.length;s<a;s++){const o=r[s].name||String(s);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=s}}}}}function ru(n,t,e,i,r,s,a){const o=El.distanceSqToPoint(n);if(o<e){const l=new U;El.closestPointToPoint(n,l),l.applyMatrix4(i);const c=r.ray.origin.distanceTo(l);if(c<r.near||c>r.far)return;s.push({distance:c,distanceToRay:Math.sqrt(o),point:l,index:t,face:null,faceIndex:null,barycoord:null,object:a})}}class sa extends Ie{constructor(){super(),this.isGroup=!0,this.type="Group"}}class Ay extends Te{constructor(t,e,i,r,s,a,o,l,c){super(t,e,i,r,s,a,o,l,c),this.isCanvasTexture=!0,this.needsUpdate=!0}}class Bh extends Te{constructor(t,e,i,r,s,a,o,l,c,h=Ar){if(h!==Ar&&h!==Ir)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");i===void 0&&h===Ar&&(i=Vi),i===void 0&&h===Ir&&(i=Fr),super(null,r,s,a,o,l,h,i,c),this.isDepthTexture=!0,this.image={width:t,height:e},this.magFilter=o!==void 0?o:Ze,this.minFilter=l!==void 0?l:Ze,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(t){return super.copy(t),this.compareFunction=t.compareFunction,this}toJSON(t){const e=super.toJSON(t);return this.compareFunction!==null&&(e.compareFunction=this.compareFunction),e}}class Rn{constructor(){this.type="Curve",this.arcLengthDivisions=200}getPoint(){return console.warn("THREE.Curve: .getPoint() not implemented."),null}getPointAt(t,e){const i=this.getUtoTmapping(t);return this.getPoint(i,e)}getPoints(t=5){const e=[];for(let i=0;i<=t;i++)e.push(this.getPoint(i/t));return e}getSpacedPoints(t=5){const e=[];for(let i=0;i<=t;i++)e.push(this.getPointAt(i/t));return e}getLength(){const t=this.getLengths();return t[t.length-1]}getLengths(t=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===t+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;const e=[];let i,r=this.getPoint(0),s=0;e.push(0);for(let a=1;a<=t;a++)i=this.getPoint(a/t),s+=i.distanceTo(r),e.push(s),r=i;return this.cacheArcLengths=e,e}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(t,e){const i=this.getLengths();let r=0;const s=i.length;let a;e?a=e:a=t*i[s-1];let o=0,l=s-1,c;for(;o<=l;)if(r=Math.floor(o+(l-o)/2),c=i[r]-a,c<0)o=r+1;else if(c>0)l=r-1;else{l=r;break}if(r=l,i[r]===a)return r/(s-1);const h=i[r],u=i[r+1]-h,d=(a-h)/u;return(r+d)/(s-1)}getTangent(t,e){let r=t-1e-4,s=t+1e-4;r<0&&(r=0),s>1&&(s=1);const a=this.getPoint(r),o=this.getPoint(s),l=e||(a.isVector2?new Mt:new U);return l.copy(o).sub(a).normalize(),l}getTangentAt(t,e){const i=this.getUtoTmapping(t);return this.getTangent(i,e)}computeFrenetFrames(t,e){const i=new U,r=[],s=[],a=[],o=new U,l=new ce;for(let d=0;d<=t;d++){const g=d/t;r[d]=this.getTangentAt(g,new U)}s[0]=new U,a[0]=new U;let c=Number.MAX_VALUE;const h=Math.abs(r[0].x),f=Math.abs(r[0].y),u=Math.abs(r[0].z);h<=c&&(c=h,i.set(1,0,0)),f<=c&&(c=f,i.set(0,1,0)),u<=c&&i.set(0,0,1),o.crossVectors(r[0],i).normalize(),s[0].crossVectors(r[0],o),a[0].crossVectors(r[0],s[0]);for(let d=1;d<=t;d++){if(s[d]=s[d-1].clone(),a[d]=a[d-1].clone(),o.crossVectors(r[d-1],r[d]),o.length()>Number.EPSILON){o.normalize();const g=Math.acos(zt(r[d-1].dot(r[d]),-1,1));s[d].applyMatrix4(l.makeRotationAxis(o,g))}a[d].crossVectors(r[d],s[d])}if(e===!0){let d=Math.acos(zt(s[0].dot(s[t]),-1,1));d/=t,r[0].dot(o.crossVectors(s[0],s[t]))>0&&(d=-d);for(let g=1;g<=t;g++)s[g].applyMatrix4(l.makeRotationAxis(r[g],d*g)),a[g].crossVectors(r[g],s[g])}return{tangents:r,normals:s,binormals:a}}clone(){return new this.constructor().copy(this)}copy(t){return this.arcLengthDivisions=t.arcLengthDivisions,this}toJSON(){const t={metadata:{version:4.6,type:"Curve",generator:"Curve.toJSON"}};return t.arcLengthDivisions=this.arcLengthDivisions,t.type=this.type,t}fromJSON(t){return this.arcLengthDivisions=t.arcLengthDivisions,this}}class jl extends Rn{constructor(t=0,e=0,i=1,r=1,s=0,a=Math.PI*2,o=!1,l=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=t,this.aY=e,this.xRadius=i,this.yRadius=r,this.aStartAngle=s,this.aEndAngle=a,this.aClockwise=o,this.aRotation=l}getPoint(t,e=new Mt){const i=e,r=Math.PI*2;let s=this.aEndAngle-this.aStartAngle;const a=Math.abs(s)<Number.EPSILON;for(;s<0;)s+=r;for(;s>r;)s-=r;s<Number.EPSILON&&(a?s=0:s=r),this.aClockwise===!0&&!a&&(s===r?s=-r:s=s-r);const o=this.aStartAngle+t*s;let l=this.aX+this.xRadius*Math.cos(o),c=this.aY+this.yRadius*Math.sin(o);if(this.aRotation!==0){const h=Math.cos(this.aRotation),f=Math.sin(this.aRotation),u=l-this.aX,d=c-this.aY;l=u*h-d*f+this.aX,c=u*f+d*h+this.aY}return i.set(l,c)}copy(t){return super.copy(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}toJSON(){const t=super.toJSON();return t.aX=this.aX,t.aY=this.aY,t.xRadius=this.xRadius,t.yRadius=this.yRadius,t.aStartAngle=this.aStartAngle,t.aEndAngle=this.aEndAngle,t.aClockwise=this.aClockwise,t.aRotation=this.aRotation,t}fromJSON(t){return super.fromJSON(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}}class Lp extends jl{constructor(t,e,i,r,s,a){super(t,e,i,i,r,s,a),this.isArcCurve=!0,this.type="ArcCurve"}}function Ql(){let n=0,t=0,e=0,i=0;function r(s,a,o,l){n=s,t=o,e=-3*s+3*a-2*o-l,i=2*s-2*a+o+l}return{initCatmullRom:function(s,a,o,l,c){r(a,o,c*(o-s),c*(l-a))},initNonuniformCatmullRom:function(s,a,o,l,c,h,f){let u=(a-s)/c-(o-s)/(c+h)+(o-a)/h,d=(o-a)/h-(l-a)/(h+f)+(l-o)/f;u*=h,d*=h,r(a,o,u,d)},calc:function(s){const a=s*s,o=a*s;return n+t*s+e*a+i*o}}}const aa=new U,So=new Ql,Eo=new Ql,Ao=new Ql;class Fp extends Rn{constructor(t=[],e=!1,i="centripetal",r=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=t,this.closed=e,this.curveType=i,this.tension=r}getPoint(t,e=new U){const i=e,r=this.points,s=r.length,a=(s-(this.closed?0:1))*t;let o=Math.floor(a),l=a-o;this.closed?o+=o>0?0:(Math.floor(Math.abs(o)/s)+1)*s:l===0&&o===s-1&&(o=s-2,l=1);let c,h;this.closed||o>0?c=r[(o-1)%s]:(aa.subVectors(r[0],r[1]).add(r[0]),c=aa);const f=r[o%s],u=r[(o+1)%s];if(this.closed||o+2<s?h=r[(o+2)%s]:(aa.subVectors(r[s-1],r[s-2]).add(r[s-1]),h=aa),this.curveType==="centripetal"||this.curveType==="chordal"){const d=this.curveType==="chordal"?.5:.25;let g=Math.pow(c.distanceToSquared(f),d),_=Math.pow(f.distanceToSquared(u),d),m=Math.pow(u.distanceToSquared(h),d);_<1e-4&&(_=1),g<1e-4&&(g=_),m<1e-4&&(m=_),So.initNonuniformCatmullRom(c.x,f.x,u.x,h.x,g,_,m),Eo.initNonuniformCatmullRom(c.y,f.y,u.y,h.y,g,_,m),Ao.initNonuniformCatmullRom(c.z,f.z,u.z,h.z,g,_,m)}else this.curveType==="catmullrom"&&(So.initCatmullRom(c.x,f.x,u.x,h.x,this.tension),Eo.initCatmullRom(c.y,f.y,u.y,h.y,this.tension),Ao.initCatmullRom(c.z,f.z,u.z,h.z,this.tension));return i.set(So.calc(l),Eo.calc(l),Ao.calc(l)),i}copy(t){super.copy(t),this.points=[];for(let e=0,i=t.points.length;e<i;e++){const r=t.points[e];this.points.push(r.clone())}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}toJSON(){const t=super.toJSON();t.points=[];for(let e=0,i=this.points.length;e<i;e++){const r=this.points[e];t.points.push(r.toArray())}return t.closed=this.closed,t.curveType=this.curveType,t.tension=this.tension,t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,i=t.points.length;e<i;e++){const r=t.points[e];this.points.push(new U().fromArray(r))}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}}function su(n,t,e,i,r){const s=(i-t)*.5,a=(r-e)*.5,o=n*n,l=n*o;return(2*e-2*i+s+a)*l+(-3*e+3*i-2*s-a)*o+s*n+e}function Ip(n,t){const e=1-n;return e*e*t}function Up(n,t){return 2*(1-n)*n*t}function Np(n,t){return n*n*t}function is(n,t,e,i){return Ip(n,t)+Up(n,e)+Np(n,i)}function Bp(n,t){const e=1-n;return e*e*e*t}function Op(n,t){const e=1-n;return 3*e*e*n*t}function zp(n,t){return 3*(1-n)*n*n*t}function kp(n,t){return n*n*n*t}function rs(n,t,e,i,r){return Bp(n,t)+Op(n,e)+zp(n,i)+kp(n,r)}class Oh extends Rn{constructor(t=new Mt,e=new Mt,i=new Mt,r=new Mt){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=t,this.v1=e,this.v2=i,this.v3=r}getPoint(t,e=new Mt){const i=e,r=this.v0,s=this.v1,a=this.v2,o=this.v3;return i.set(rs(t,r.x,s.x,a.x,o.x),rs(t,r.y,s.y,a.y,o.y)),i}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){const t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}}class Hp extends Rn{constructor(t=new U,e=new U,i=new U,r=new U){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=t,this.v1=e,this.v2=i,this.v3=r}getPoint(t,e=new U){const i=e,r=this.v0,s=this.v1,a=this.v2,o=this.v3;return i.set(rs(t,r.x,s.x,a.x,o.x),rs(t,r.y,s.y,a.y,o.y),rs(t,r.z,s.z,a.z,o.z)),i}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){const t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}}class zh extends Rn{constructor(t=new Mt,e=new Mt){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=t,this.v2=e}getPoint(t,e=new Mt){const i=e;return t===1?i.copy(this.v2):(i.copy(this.v2).sub(this.v1),i.multiplyScalar(t).add(this.v1)),i}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new Mt){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){const t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}}class Vp extends Rn{constructor(t=new U,e=new U){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=t,this.v2=e}getPoint(t,e=new U){const i=e;return t===1?i.copy(this.v2):(i.copy(this.v2).sub(this.v1),i.multiplyScalar(t).add(this.v1)),i}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new U){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){const t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}}class kh extends Rn{constructor(t=new Mt,e=new Mt,i=new Mt){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=t,this.v1=e,this.v2=i}getPoint(t,e=new Mt){const i=e,r=this.v0,s=this.v1,a=this.v2;return i.set(is(t,r.x,s.x,a.x),is(t,r.y,s.y,a.y)),i}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){const t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}}class Gp extends Rn{constructor(t=new U,e=new U,i=new U){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=t,this.v1=e,this.v2=i}getPoint(t,e=new U){const i=e,r=this.v0,s=this.v1,a=this.v2;return i.set(is(t,r.x,s.x,a.x),is(t,r.y,s.y,a.y),is(t,r.z,s.z,a.z)),i}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){const t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}}class Hh extends Rn{constructor(t=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=t}getPoint(t,e=new Mt){const i=e,r=this.points,s=(r.length-1)*t,a=Math.floor(s),o=s-a,l=r[a===0?a:a-1],c=r[a],h=r[a>r.length-2?r.length-1:a+1],f=r[a>r.length-3?r.length-1:a+2];return i.set(su(o,l.x,c.x,h.x,f.x),su(o,l.y,c.y,h.y,f.y)),i}copy(t){super.copy(t),this.points=[];for(let e=0,i=t.points.length;e<i;e++){const r=t.points[e];this.points.push(r.clone())}return this}toJSON(){const t=super.toJSON();t.points=[];for(let e=0,i=this.points.length;e<i;e++){const r=this.points[e];t.points.push(r.toArray())}return t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,i=t.points.length;e<i;e++){const r=t.points[e];this.points.push(new Mt().fromArray(r))}return this}}var au=Object.freeze({__proto__:null,ArcCurve:Lp,CatmullRomCurve3:Fp,CubicBezierCurve:Oh,CubicBezierCurve3:Hp,EllipseCurve:jl,LineCurve:zh,LineCurve3:Vp,QuadraticBezierCurve:kh,QuadraticBezierCurve3:Gp,SplineCurve:Hh});class Wp extends Rn{constructor(){super(),this.type="CurvePath",this.curves=[],this.autoClose=!1}add(t){this.curves.push(t)}closePath(){const t=this.curves[0].getPoint(0),e=this.curves[this.curves.length-1].getPoint(1);if(!t.equals(e)){const i=t.isVector2===!0?"LineCurve":"LineCurve3";this.curves.push(new au[i](e,t))}return this}getPoint(t,e){const i=t*this.getLength(),r=this.getCurveLengths();let s=0;for(;s<r.length;){if(r[s]>=i){const a=r[s]-i,o=this.curves[s],l=o.getLength(),c=l===0?0:1-a/l;return o.getPointAt(c,e)}s++}return null}getLength(){const t=this.getCurveLengths();return t[t.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;const t=[];let e=0;for(let i=0,r=this.curves.length;i<r;i++)e+=this.curves[i].getLength(),t.push(e);return this.cacheLengths=t,t}getSpacedPoints(t=40){const e=[];for(let i=0;i<=t;i++)e.push(this.getPoint(i/t));return this.autoClose&&e.push(e[0]),e}getPoints(t=12){const e=[];let i;for(let r=0,s=this.curves;r<s.length;r++){const a=s[r],o=a.isEllipseCurve?t*2:a.isLineCurve||a.isLineCurve3?1:a.isSplineCurve?t*a.points.length:t,l=a.getPoints(o);for(let c=0;c<l.length;c++){const h=l[c];i&&i.equals(h)||(e.push(h),i=h)}}return this.autoClose&&e.length>1&&!e[e.length-1].equals(e[0])&&e.push(e[0]),e}copy(t){super.copy(t),this.curves=[];for(let e=0,i=t.curves.length;e<i;e++){const r=t.curves[e];this.curves.push(r.clone())}return this.autoClose=t.autoClose,this}toJSON(){const t=super.toJSON();t.autoClose=this.autoClose,t.curves=[];for(let e=0,i=this.curves.length;e<i;e++){const r=this.curves[e];t.curves.push(r.toJSON())}return t}fromJSON(t){super.fromJSON(t),this.autoClose=t.autoClose,this.curves=[];for(let e=0,i=t.curves.length;e<i;e++){const r=t.curves[e];this.curves.push(new au[r.type]().fromJSON(r))}return this}}class Al extends Wp{constructor(t){super(),this.type="Path",this.currentPoint=new Mt,t&&this.setFromPoints(t)}setFromPoints(t){this.moveTo(t[0].x,t[0].y);for(let e=1,i=t.length;e<i;e++)this.lineTo(t[e].x,t[e].y);return this}moveTo(t,e){return this.currentPoint.set(t,e),this}lineTo(t,e){const i=new zh(this.currentPoint.clone(),new Mt(t,e));return this.curves.push(i),this.currentPoint.set(t,e),this}quadraticCurveTo(t,e,i,r){const s=new kh(this.currentPoint.clone(),new Mt(t,e),new Mt(i,r));return this.curves.push(s),this.currentPoint.set(i,r),this}bezierCurveTo(t,e,i,r,s,a){const o=new Oh(this.currentPoint.clone(),new Mt(t,e),new Mt(i,r),new Mt(s,a));return this.curves.push(o),this.currentPoint.set(s,a),this}splineThru(t){const e=[this.currentPoint.clone()].concat(t),i=new Hh(e);return this.curves.push(i),this.currentPoint.copy(t[t.length-1]),this}arc(t,e,i,r,s,a){const o=this.currentPoint.x,l=this.currentPoint.y;return this.absarc(t+o,e+l,i,r,s,a),this}absarc(t,e,i,r,s,a){return this.absellipse(t,e,i,i,r,s,a),this}ellipse(t,e,i,r,s,a,o,l){const c=this.currentPoint.x,h=this.currentPoint.y;return this.absellipse(t+c,e+h,i,r,s,a,o,l),this}absellipse(t,e,i,r,s,a,o,l){const c=new jl(t,e,i,r,s,a,o,l);if(this.curves.length>0){const f=c.getPoint(0);f.equals(this.currentPoint)||this.lineTo(f.x,f.y)}this.curves.push(c);const h=c.getPoint(1);return this.currentPoint.copy(h),this}copy(t){return super.copy(t),this.currentPoint.copy(t.currentPoint),this}toJSON(){const t=super.toJSON();return t.currentPoint=this.currentPoint.toArray(),t}fromJSON(t){return super.fromJSON(t),this.currentPoint.fromArray(t.currentPoint),this}}class Ea extends Al{constructor(t){super(t),this.uuid=Tn(),this.type="Shape",this.holes=[]}getPointsHoles(t){const e=[];for(let i=0,r=this.holes.length;i<r;i++)e[i]=this.holes[i].getPoints(t);return e}extractPoints(t){return{shape:this.getPoints(t),holes:this.getPointsHoles(t)}}copy(t){super.copy(t),this.holes=[];for(let e=0,i=t.holes.length;e<i;e++){const r=t.holes[e];this.holes.push(r.clone())}return this}toJSON(){const t=super.toJSON();t.uuid=this.uuid,t.holes=[];for(let e=0,i=this.holes.length;e<i;e++){const r=this.holes[e];t.holes.push(r.toJSON())}return t}fromJSON(t){super.fromJSON(t),this.uuid=t.uuid,this.holes=[];for(let e=0,i=t.holes.length;e<i;e++){const r=t.holes[e];this.holes.push(new Al().fromJSON(r))}return this}}const Xp={triangulate:function(n,t,e=2){const i=t&&t.length,r=i?t[0]*e:n.length;let s=Vh(n,0,r,e,!0);const a=[];if(!s||s.next===s.prev)return a;let o,l,c,h,f,u,d;if(i&&(s=Jp(n,t,s,e)),n.length>80*e){o=c=n[0],l=h=n[1];for(let g=e;g<r;g+=e)f=n[g],u=n[g+1],f<o&&(o=f),u<l&&(l=u),f>c&&(c=f),u>h&&(h=u);d=Math.max(c-o,h-l),d=d!==0?32767/d:0}return gs(s,a,e,o,l,d,0),a}};function Vh(n,t,e,i,r){let s,a;if(r===om(n,t,e,i)>0)for(s=t;s<e;s+=i)a=ou(s,n[s],n[s+1],a);else for(s=e-i;s>=t;s-=i)a=ou(s,n[s],n[s+1],a);return a&&Ha(a,a.next)&&(vs(a),a=a.next),a}function Wi(n,t){if(!n)return n;t||(t=n);let e=n,i;do if(i=!1,!e.steiner&&(Ha(e,e.next)||fe(e.prev,e,e.next)===0)){if(vs(e),e=t=e.prev,e===e.next)break;i=!0}else e=e.next;while(i||e!==t);return t}function gs(n,t,e,i,r,s,a){if(!n)return;!a&&s&&em(n,i,r,s);let o=n,l,c;for(;n.prev!==n.next;){if(l=n.prev,c=n.next,s?Yp(n,i,r,s):qp(n)){t.push(l.i/e|0),t.push(n.i/e|0),t.push(c.i/e|0),vs(n),n=c.next,o=c.next;continue}if(n=c,n===o){a?a===1?(n=$p(Wi(n),t,e),gs(n,t,e,i,r,s,2)):a===2&&Zp(n,t,e,i,r,s):gs(Wi(n),t,e,i,r,s,1);break}}}function qp(n){const t=n.prev,e=n,i=n.next;if(fe(t,e,i)>=0)return!1;const r=t.x,s=e.x,a=i.x,o=t.y,l=e.y,c=i.y,h=r<s?r<a?r:a:s<a?s:a,f=o<l?o<c?o:c:l<c?l:c,u=r>s?r>a?r:a:s>a?s:a,d=o>l?o>c?o:c:l>c?l:c;let g=i.next;for(;g!==t;){if(g.x>=h&&g.x<=u&&g.y>=f&&g.y<=d&&vr(r,o,s,l,a,c,g.x,g.y)&&fe(g.prev,g,g.next)>=0)return!1;g=g.next}return!0}function Yp(n,t,e,i){const r=n.prev,s=n,a=n.next;if(fe(r,s,a)>=0)return!1;const o=r.x,l=s.x,c=a.x,h=r.y,f=s.y,u=a.y,d=o<l?o<c?o:c:l<c?l:c,g=h<f?h<u?h:u:f<u?f:u,_=o>l?o>c?o:c:l>c?l:c,m=h>f?h>u?h:u:f>u?f:u,p=bl(d,g,t,e,i),b=bl(_,m,t,e,i);let E=n.prevZ,S=n.nextZ;for(;E&&E.z>=p&&S&&S.z<=b;){if(E.x>=d&&E.x<=_&&E.y>=g&&E.y<=m&&E!==r&&E!==a&&vr(o,h,l,f,c,u,E.x,E.y)&&fe(E.prev,E,E.next)>=0||(E=E.prevZ,S.x>=d&&S.x<=_&&S.y>=g&&S.y<=m&&S!==r&&S!==a&&vr(o,h,l,f,c,u,S.x,S.y)&&fe(S.prev,S,S.next)>=0))return!1;S=S.nextZ}for(;E&&E.z>=p;){if(E.x>=d&&E.x<=_&&E.y>=g&&E.y<=m&&E!==r&&E!==a&&vr(o,h,l,f,c,u,E.x,E.y)&&fe(E.prev,E,E.next)>=0)return!1;E=E.prevZ}for(;S&&S.z<=b;){if(S.x>=d&&S.x<=_&&S.y>=g&&S.y<=m&&S!==r&&S!==a&&vr(o,h,l,f,c,u,S.x,S.y)&&fe(S.prev,S,S.next)>=0)return!1;S=S.nextZ}return!0}function $p(n,t,e){let i=n;do{const r=i.prev,s=i.next.next;!Ha(r,s)&&Gh(r,i,i.next,s)&&_s(r,s)&&_s(s,r)&&(t.push(r.i/e|0),t.push(i.i/e|0),t.push(s.i/e|0),vs(i),vs(i.next),i=n=s),i=i.next}while(i!==n);return Wi(i)}function Zp(n,t,e,i,r,s){let a=n;do{let o=a.next.next;for(;o!==a.prev;){if(a.i!==o.i&&rm(a,o)){let l=Wh(a,o);a=Wi(a,a.next),l=Wi(l,l.next),gs(a,t,e,i,r,s,0),gs(l,t,e,i,r,s,0);return}o=o.next}a=a.next}while(a!==n)}function Jp(n,t,e,i){const r=[];let s,a,o,l,c;for(s=0,a=t.length;s<a;s++)o=t[s]*i,l=s<a-1?t[s+1]*i:n.length,c=Vh(n,o,l,i,!1),c===c.next&&(c.steiner=!0),r.push(im(c));for(r.sort(Kp),s=0;s<r.length;s++)e=jp(r[s],e);return e}function Kp(n,t){return n.x-t.x}function jp(n,t){const e=Qp(n,t);if(!e)return t;const i=Wh(e,n);return Wi(i,i.next),Wi(e,e.next)}function Qp(n,t){let e=t,i=-1/0,r;const s=n.x,a=n.y;do{if(a<=e.y&&a>=e.next.y&&e.next.y!==e.y){const u=e.x+(a-e.y)*(e.next.x-e.x)/(e.next.y-e.y);if(u<=s&&u>i&&(i=u,r=e.x<e.next.x?e:e.next,u===s))return r}e=e.next}while(e!==t);if(!r)return null;const o=r,l=r.x,c=r.y;let h=1/0,f;e=r;do s>=e.x&&e.x>=l&&s!==e.x&&vr(a<c?s:i,a,l,c,a<c?i:s,a,e.x,e.y)&&(f=Math.abs(a-e.y)/(s-e.x),_s(e,n)&&(f<h||f===h&&(e.x>r.x||e.x===r.x&&tm(r,e)))&&(r=e,h=f)),e=e.next;while(e!==o);return r}function tm(n,t){return fe(n.prev,n,t.prev)<0&&fe(t.next,n,n.next)<0}function em(n,t,e,i){let r=n;do r.z===0&&(r.z=bl(r.x,r.y,t,e,i)),r.prevZ=r.prev,r.nextZ=r.next,r=r.next;while(r!==n);r.prevZ.nextZ=null,r.prevZ=null,nm(r)}function nm(n){let t,e,i,r,s,a,o,l,c=1;do{for(e=n,n=null,s=null,a=0;e;){for(a++,i=e,o=0,t=0;t<c&&(o++,i=i.nextZ,!!i);t++);for(l=c;o>0||l>0&&i;)o!==0&&(l===0||!i||e.z<=i.z)?(r=e,e=e.nextZ,o--):(r=i,i=i.nextZ,l--),s?s.nextZ=r:n=r,r.prevZ=s,s=r;e=i}s.nextZ=null,c*=2}while(a>1);return n}function bl(n,t,e,i,r){return n=(n-e)*r|0,t=(t-i)*r|0,n=(n|n<<8)&16711935,n=(n|n<<4)&252645135,n=(n|n<<2)&858993459,n=(n|n<<1)&1431655765,t=(t|t<<8)&16711935,t=(t|t<<4)&252645135,t=(t|t<<2)&858993459,t=(t|t<<1)&1431655765,n|t<<1}function im(n){let t=n,e=n;do(t.x<e.x||t.x===e.x&&t.y<e.y)&&(e=t),t=t.next;while(t!==n);return e}function vr(n,t,e,i,r,s,a,o){return(r-a)*(t-o)>=(n-a)*(s-o)&&(n-a)*(i-o)>=(e-a)*(t-o)&&(e-a)*(s-o)>=(r-a)*(i-o)}function rm(n,t){return n.next.i!==t.i&&n.prev.i!==t.i&&!sm(n,t)&&(_s(n,t)&&_s(t,n)&&am(n,t)&&(fe(n.prev,n,t.prev)||fe(n,t.prev,t))||Ha(n,t)&&fe(n.prev,n,n.next)>0&&fe(t.prev,t,t.next)>0)}function fe(n,t,e){return(t.y-n.y)*(e.x-t.x)-(t.x-n.x)*(e.y-t.y)}function Ha(n,t){return n.x===t.x&&n.y===t.y}function Gh(n,t,e,i){const r=la(fe(n,t,e)),s=la(fe(n,t,i)),a=la(fe(e,i,n)),o=la(fe(e,i,t));return!!(r!==s&&a!==o||r===0&&oa(n,e,t)||s===0&&oa(n,i,t)||a===0&&oa(e,n,i)||o===0&&oa(e,t,i))}function oa(n,t,e){return t.x<=Math.max(n.x,e.x)&&t.x>=Math.min(n.x,e.x)&&t.y<=Math.max(n.y,e.y)&&t.y>=Math.min(n.y,e.y)}function la(n){return n>0?1:n<0?-1:0}function sm(n,t){let e=n;do{if(e.i!==n.i&&e.next.i!==n.i&&e.i!==t.i&&e.next.i!==t.i&&Gh(e,e.next,n,t))return!0;e=e.next}while(e!==n);return!1}function _s(n,t){return fe(n.prev,n,n.next)<0?fe(n,t,n.next)>=0&&fe(n,n.prev,t)>=0:fe(n,t,n.prev)<0||fe(n,n.next,t)<0}function am(n,t){let e=n,i=!1;const r=(n.x+t.x)/2,s=(n.y+t.y)/2;do e.y>s!=e.next.y>s&&e.next.y!==e.y&&r<(e.next.x-e.x)*(s-e.y)/(e.next.y-e.y)+e.x&&(i=!i),e=e.next;while(e!==n);return i}function Wh(n,t){const e=new Tl(n.i,n.x,n.y),i=new Tl(t.i,t.x,t.y),r=n.next,s=t.prev;return n.next=t,t.prev=n,e.next=r,r.prev=e,i.next=e,e.prev=i,s.next=i,i.prev=s,i}function ou(n,t,e,i){const r=new Tl(n,t,e);return i?(r.next=i.next,r.prev=i,i.next.prev=r,i.next=r):(r.prev=r,r.next=r),r}function vs(n){n.next.prev=n.prev,n.prev.next=n.next,n.prevZ&&(n.prevZ.nextZ=n.nextZ),n.nextZ&&(n.nextZ.prevZ=n.prevZ)}function Tl(n,t,e){this.i=n,this.x=t,this.y=e,this.prev=null,this.next=null,this.z=0,this.prevZ=null,this.nextZ=null,this.steiner=!1}function om(n,t,e,i){let r=0;for(let s=t,a=e-i;s<e;s+=i)r+=(n[a]-n[s])*(n[s+1]+n[a+1]),a=s;return r}class Tr{static area(t){const e=t.length;let i=0;for(let r=e-1,s=0;s<e;r=s++)i+=t[r].x*t[s].y-t[s].x*t[r].y;return i*.5}static isClockWise(t){return Tr.area(t)<0}static triangulateShape(t,e){const i=[],r=[],s=[];lu(t),cu(i,t);let a=t.length;e.forEach(lu);for(let l=0;l<e.length;l++)r.push(a),a+=e[l].length,cu(i,e[l]);const o=Xp.triangulate(i,r);for(let l=0;l<o.length;l+=3)s.push(o.slice(l,l+3));return s}}function lu(n){const t=n.length;t>2&&n[t-1].equals(n[0])&&n.pop()}function cu(n,t){for(let e=0;e<t.length;e++)n.push(t[e].x),n.push(t[e].y)}class Va extends je{constructor(t=1,e=1,i=1,r=1){super(),this.type="PlaneGeometry",this.parameters={width:t,height:e,widthSegments:i,heightSegments:r};const s=t/2,a=e/2,o=Math.floor(i),l=Math.floor(r),c=o+1,h=l+1,f=t/o,u=e/l,d=[],g=[],_=[],m=[];for(let p=0;p<h;p++){const b=p*u-a;for(let E=0;E<c;E++){const S=E*f-s;g.push(S,-b,0),_.push(0,0,1),m.push(E/o),m.push(1-p/l)}}for(let p=0;p<l;p++)for(let b=0;b<o;b++){const E=b+c*p,S=b+c*(p+1),D=b+1+c*(p+1),C=b+1+c*p;d.push(E,S,C),d.push(S,D,C)}this.setIndex(d),this.setAttribute("position",new Je(g,3)),this.setAttribute("normal",new Je(_,3)),this.setAttribute("uv",new Je(m,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Va(t.width,t.height,t.widthSegments,t.heightSegments)}}class Xh extends je{constructor(t=new Ea([new Mt(0,.5),new Mt(-.5,-.5),new Mt(.5,-.5)]),e=12){super(),this.type="ShapeGeometry",this.parameters={shapes:t,curveSegments:e};const i=[],r=[],s=[],a=[];let o=0,l=0;if(Array.isArray(t)===!1)c(t);else for(let h=0;h<t.length;h++)c(t[h]),this.addGroup(o,l,h),o+=l,l=0;this.setIndex(i),this.setAttribute("position",new Je(r,3)),this.setAttribute("normal",new Je(s,3)),this.setAttribute("uv",new Je(a,2));function c(h){const f=r.length/3,u=h.extractPoints(e);let d=u.shape;const g=u.holes;Tr.isClockWise(d)===!1&&(d=d.reverse());for(let m=0,p=g.length;m<p;m++){const b=g[m];Tr.isClockWise(b)===!0&&(g[m]=b.reverse())}const _=Tr.triangulateShape(d,g);for(let m=0,p=g.length;m<p;m++){const b=g[m];d=d.concat(b)}for(let m=0,p=d.length;m<p;m++){const b=d[m];r.push(b.x,b.y,0),s.push(0,0,1),a.push(b.x,b.y)}for(let m=0,p=_.length;m<p;m++){const b=_[m],E=b[0]+f,S=b[1]+f,D=b[2]+f;i.push(E,S,D),l+=3}}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}toJSON(){const t=super.toJSON(),e=this.parameters.shapes;return lm(e,t)}static fromJSON(t,e){const i=[];for(let r=0,s=t.shapes.length;r<s;r++){const a=e[t.shapes[r]];i.push(a)}return new Xh(i,t.curveSegments)}}function lm(n,t){if(t.shapes=[],Array.isArray(n))for(let e=0,i=n.length;e<i;e++){const r=n[e];t.shapes.push(r.uuid)}else t.shapes.push(n.uuid);return t}class by extends je{constructor(t=null){if(super(),this.type="WireframeGeometry",this.parameters={geometry:t},t!==null){const e=[],i=new Set,r=new U,s=new U;if(t.index!==null){const a=t.attributes.position,o=t.index;let l=t.groups;l.length===0&&(l=[{start:0,count:o.count,materialIndex:0}]);for(let c=0,h=l.length;c<h;++c){const f=l[c],u=f.start,d=f.count;for(let g=u,_=u+d;g<_;g+=3)for(let m=0;m<3;m++){const p=o.getX(g+m),b=o.getX(g+(m+1)%3);r.fromBufferAttribute(a,p),s.fromBufferAttribute(a,b),uu(r,s,i)===!0&&(e.push(r.x,r.y,r.z),e.push(s.x,s.y,s.z))}}}else{const a=t.attributes.position;for(let o=0,l=a.count/3;o<l;o++)for(let c=0;c<3;c++){const h=3*o+c,f=3*o+(c+1)%3;r.fromBufferAttribute(a,h),s.fromBufferAttribute(a,f),uu(r,s,i)===!0&&(e.push(r.x,r.y,r.z),e.push(s.x,s.y,s.z))}}this.setAttribute("position",new Je(e,3))}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}}function uu(n,t,e){const i=`${n.x},${n.y},${n.z}-${t.x},${t.y},${t.z}`,r=`${t.x},${t.y},${t.z}-${n.x},${n.y},${n.z}`;return e.has(i)===!0||e.has(r)===!0?!1:(e.add(i),e.add(r),!0)}class cm extends Zi{constructor(t){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=Rd,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(t)}copy(t){return super.copy(t),this.depthPacking=t.depthPacking,this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this}}class um extends Zi{constructor(t){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(t)}copy(t){return super.copy(t),this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this}}class Ty extends Uh{constructor(t){super(),this.isLineDashedMaterial=!0,this.type="LineDashedMaterial",this.scale=1,this.dashSize=3,this.gapSize=1,this.setValues(t)}copy(t){return super.copy(t),this.scale=t.scale,this.dashSize=t.dashSize,this.gapSize=t.gapSize,this}}const Ia={enabled:!1,files:{},add:function(n,t){this.enabled!==!1&&(this.files[n]=t)},get:function(n){if(this.enabled!==!1)return this.files[n]},remove:function(n){delete this.files[n]},clear:function(){this.files={}}};class hm{constructor(t,e,i){const r=this;let s=!1,a=0,o=0,l;const c=[];this.onStart=void 0,this.onLoad=t,this.onProgress=e,this.onError=i,this.itemStart=function(h){o++,s===!1&&r.onStart!==void 0&&r.onStart(h,a,o),s=!0},this.itemEnd=function(h){a++,r.onProgress!==void 0&&r.onProgress(h,a,o),a===o&&(s=!1,r.onLoad!==void 0&&r.onLoad())},this.itemError=function(h){r.onError!==void 0&&r.onError(h)},this.resolveURL=function(h){return l?l(h):h},this.setURLModifier=function(h){return l=h,this},this.addHandler=function(h,f){return c.push(h,f),this},this.removeHandler=function(h){const f=c.indexOf(h);return f!==-1&&c.splice(f,2),this},this.getHandler=function(h){for(let f=0,u=c.length;f<u;f+=2){const d=c[f],g=c[f+1];if(d.global&&(d.lastIndex=0),d.test(h))return g}return null}}}const fm=new hm;class Ga{constructor(t){this.manager=t!==void 0?t:fm,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={}}load(){}loadAsync(t,e){const i=this;return new Promise(function(r,s){i.load(t,r,e,s)})}parse(){}setCrossOrigin(t){return this.crossOrigin=t,this}setWithCredentials(t){return this.withCredentials=t,this}setPath(t){return this.path=t,this}setResourcePath(t){return this.resourcePath=t,this}setRequestHeader(t){return this.requestHeader=t,this}}Ga.DEFAULT_MATERIAL_NAME="__DEFAULT";const Nn={};class dm extends Error{constructor(t,e){super(t),this.response=e}}class wy extends Ga{constructor(t){super(t)}load(t,e,i,r){t===void 0&&(t=""),this.path!==void 0&&(t=this.path+t),t=this.manager.resolveURL(t);const s=Ia.get(t);if(s!==void 0)return this.manager.itemStart(t),setTimeout(()=>{e&&e(s),this.manager.itemEnd(t)},0),s;if(Nn[t]!==void 0){Nn[t].push({onLoad:e,onProgress:i,onError:r});return}Nn[t]=[],Nn[t].push({onLoad:e,onProgress:i,onError:r});const a=new Request(t,{headers:new Headers(this.requestHeader),credentials:this.withCredentials?"include":"same-origin"}),o=this.mimeType,l=this.responseType;fetch(a).then(c=>{if(c.status===200||c.status===0){if(c.status===0&&console.warn("THREE.FileLoader: HTTP Status 0 received."),typeof ReadableStream>"u"||c.body===void 0||c.body.getReader===void 0)return c;const h=Nn[t],f=c.body.getReader(),u=c.headers.get("X-File-Size")||c.headers.get("Content-Length"),d=u?parseInt(u):0,g=d!==0;let _=0;const m=new ReadableStream({start(p){b();function b(){f.read().then(({done:E,value:S})=>{if(E)p.close();else{_+=S.byteLength;const D=new ProgressEvent("progress",{lengthComputable:g,loaded:_,total:d});for(let C=0,A=h.length;C<A;C++){const w=h[C];w.onProgress&&w.onProgress(D)}p.enqueue(S),b()}},E=>{p.error(E)})}}});return new Response(m)}else throw new dm(`fetch for "${c.url}" responded with ${c.status}: ${c.statusText}`,c)}).then(c=>{switch(l){case"arraybuffer":return c.arrayBuffer();case"blob":return c.blob();case"document":return c.text().then(h=>new DOMParser().parseFromString(h,o));case"json":return c.json();default:if(o===void 0)return c.text();{const f=/charset="?([^;"\s]*)"?/i.exec(o),u=f&&f[1]?f[1].toLowerCase():void 0,d=new TextDecoder(u);return c.arrayBuffer().then(g=>d.decode(g))}}}).then(c=>{Ia.add(t,c);const h=Nn[t];delete Nn[t];for(let f=0,u=h.length;f<u;f++){const d=h[f];d.onLoad&&d.onLoad(c)}}).catch(c=>{const h=Nn[t];if(h===void 0)throw this.manager.itemError(t),c;delete Nn[t];for(let f=0,u=h.length;f<u;f++){const d=h[f];d.onError&&d.onError(c)}this.manager.itemError(t)}).finally(()=>{this.manager.itemEnd(t)}),this.manager.itemStart(t)}setResponseType(t){return this.responseType=t,this}setMimeType(t){return this.mimeType=t,this}}class pm extends Ga{constructor(t){super(t)}load(t,e,i,r){this.path!==void 0&&(t=this.path+t),t=this.manager.resolveURL(t);const s=this,a=Ia.get(t);if(a!==void 0)return s.manager.itemStart(t),setTimeout(function(){e&&e(a),s.manager.itemEnd(t)},0),a;const o=ms("img");function l(){h(),Ia.add(t,this),e&&e(this),s.manager.itemEnd(t)}function c(f){h(),r&&r(f),s.manager.itemError(t),s.manager.itemEnd(t)}function h(){o.removeEventListener("load",l,!1),o.removeEventListener("error",c,!1)}return o.addEventListener("load",l,!1),o.addEventListener("error",c,!1),t.slice(0,5)!=="data:"&&this.crossOrigin!==void 0&&(o.crossOrigin=this.crossOrigin),s.manager.itemStart(t),o.src=t,o}}class Cy extends Ga{constructor(t){super(t)}load(t,e,i,r){const s=new Te,a=new pm(this.manager);return a.setCrossOrigin(this.crossOrigin),a.setPath(this.path),a.load(t,function(o){s.image=o,s.needsUpdate=!0,e!==void 0&&e(s)},i,r),s}}class mm extends Dh{constructor(t=-1,e=1,i=1,r=-1,s=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=t,this.right=e,this.top=i,this.bottom=r,this.near=s,this.far=a,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.left=t.left,this.right=t.right,this.top=t.top,this.bottom=t.bottom,this.near=t.near,this.far=t.far,this.zoom=t.zoom,this.view=t.view===null?null:Object.assign({},t.view),this}setViewOffset(t,e,i,r,s,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=i,this.view.offsetY=r,this.view.width=s,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const t=(this.right-this.left)/(2*this.zoom),e=(this.top-this.bottom)/(2*this.zoom),i=(this.right+this.left)/2,r=(this.top+this.bottom)/2;let s=i-t,a=i+t,o=r+e,l=r-e;if(this.view!==null&&this.view.enabled){const c=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;s+=c*this.view.offsetX,a=s+c*this.view.width,o-=h*this.view.offsetY,l=o-h*this.view.height}this.projectionMatrix.makeOrthographic(s,a,o,l,this.near,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){const e=super.toJSON(t);return e.object.zoom=this.zoom,e.object.left=this.left,e.object.right=this.right,e.object.top=this.top,e.object.bottom=this.bottom,e.object.near=this.near,e.object.far=this.far,this.view!==null&&(e.object.view=Object.assign({},this.view)),e}}class Ry extends je{constructor(){super(),this.isInstancedBufferGeometry=!0,this.type="InstancedBufferGeometry",this.instanceCount=1/0}copy(t){return super.copy(t),this.instanceCount=t.instanceCount,this}toJSON(){const t=super.toJSON();return t.instanceCount=this.instanceCount,t.isInstancedBufferGeometry=!0,t}}class gm extends dn{constructor(t=[]){super(),this.isArrayCamera=!0,this.cameras=t}}class Dy extends Lh{constructor(t,e,i=1){super(t,e),this.isInstancedInterleavedBuffer=!0,this.meshPerAttribute=i}copy(t){return super.copy(t),this.meshPerAttribute=t.meshPerAttribute,this}clone(t){const e=super.clone(t);return e.meshPerAttribute=this.meshPerAttribute,e}toJSON(t){const e=super.toJSON(t);return e.isInstancedInterleavedBuffer=!0,e.meshPerAttribute=this.meshPerAttribute,e}}const hu=new ce;class Py{constructor(t,e,i=0,r=1/0){this.ray=new ka(t,e),this.near=i,this.far=r,this.camera=null,this.layers=new Kl,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(t,e){this.ray.set(t,e)}setFromCamera(t,e){e.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(t.x,t.y,.5).unproject(e).sub(this.ray.origin).normalize(),this.camera=e):e.isOrthographicCamera?(this.ray.origin.set(t.x,t.y,(e.near+e.far)/(e.near-e.far)).unproject(e),this.ray.direction.set(0,0,-1).transformDirection(e.matrixWorld),this.camera=e):console.error("THREE.Raycaster: Unsupported camera type: "+e.type)}setFromXRController(t){return hu.identity().extractRotation(t.matrixWorld),this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(0,0,-1).applyMatrix4(hu),this}intersectObject(t,e=!0,i=[]){return wl(t,this,i,e),i.sort(fu),i}intersectObjects(t,e=!0,i=[]){for(let r=0,s=t.length;r<s;r++)wl(t[r],this,i,e);return i.sort(fu),i}}function fu(n,t){return n.distance-t.distance}function wl(n,t,e,i){let r=!0;if(n.layers.test(t.layers)&&n.raycast(t,e)===!1&&(r=!1),r===!0&&i===!0){const s=n.children;for(let a=0,o=s.length;a<o;a++)wl(s[a],t,e,!0)}}class Ly{constructor(t=1,e=0,i=0){return this.radius=t,this.phi=e,this.theta=i,this}set(t,e,i){return this.radius=t,this.phi=e,this.theta=i,this}copy(t){return this.radius=t.radius,this.phi=t.phi,this.theta=t.theta,this}makeSafe(){return this.phi=zt(this.phi,1e-6,Math.PI-1e-6),this}setFromVector3(t){return this.setFromCartesianCoords(t.x,t.y,t.z)}setFromCartesianCoords(t,e,i){return this.radius=Math.sqrt(t*t+e*e+i*i),this.radius===0?(this.theta=0,this.phi=0):(this.theta=Math.atan2(t,i),this.phi=Math.acos(zt(e/this.radius,-1,1))),this}clone(){return new this.constructor().copy(this)}}const du=new Mt;class Fy{constructor(t=new Mt(1/0,1/0),e=new Mt(-1/0,-1/0)){this.isBox2=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromPoints(t){this.makeEmpty();for(let e=0,i=t.length;e<i;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){const i=du.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(i),this.max.copy(t).add(i),this}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=1/0,this.max.x=this.max.y=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y}getCenter(t){return this.isEmpty()?t.set(0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,du).distanceTo(t)}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}}const pu=new U,ca=new U;class Iy{constructor(t=new U,e=new U){this.start=t,this.end=e}set(t,e){return this.start.copy(t),this.end.copy(e),this}copy(t){return this.start.copy(t.start),this.end.copy(t.end),this}getCenter(t){return t.addVectors(this.start,this.end).multiplyScalar(.5)}delta(t){return t.subVectors(this.end,this.start)}distanceSq(){return this.start.distanceToSquared(this.end)}distance(){return this.start.distanceTo(this.end)}at(t,e){return this.delta(e).multiplyScalar(t).add(this.start)}closestPointToPointParameter(t,e){pu.subVectors(t,this.start),ca.subVectors(this.end,this.start);const i=ca.dot(ca);let s=ca.dot(pu)/i;return e&&(s=zt(s,0,1)),s}closestPointToPoint(t,e,i){const r=this.closestPointToPointParameter(t,e);return this.delta(i).multiplyScalar(r).add(this.start)}applyMatrix4(t){return this.start.applyMatrix4(t),this.end.applyMatrix4(t),this}equals(t){return t.start.equals(this.start)&&t.end.equals(this.end)}clone(){return new this.constructor().copy(this)}}class Uy{constructor(){this.type="ShapePath",this.color=new ee,this.subPaths=[],this.currentPath=null}moveTo(t,e){return this.currentPath=new Al,this.subPaths.push(this.currentPath),this.currentPath.moveTo(t,e),this}lineTo(t,e){return this.currentPath.lineTo(t,e),this}quadraticCurveTo(t,e,i,r){return this.currentPath.quadraticCurveTo(t,e,i,r),this}bezierCurveTo(t,e,i,r,s,a){return this.currentPath.bezierCurveTo(t,e,i,r,s,a),this}splineThru(t){return this.currentPath.splineThru(t),this}toShapes(t){function e(p){const b=[];for(let E=0,S=p.length;E<S;E++){const D=p[E],C=new Ea;C.curves=D.curves,b.push(C)}return b}function i(p,b){const E=b.length;let S=!1;for(let D=E-1,C=0;C<E;D=C++){let A=b[D],w=b[C],y=w.x-A.x,v=w.y-A.y;if(Math.abs(v)>Number.EPSILON){if(v<0&&(A=b[C],y=-y,w=b[D],v=-v),p.y<A.y||p.y>w.y)continue;if(p.y===A.y){if(p.x===A.x)return!0}else{const R=v*(p.x-A.x)-y*(p.y-A.y);if(R===0)return!0;if(R<0)continue;S=!S}}else{if(p.y!==A.y)continue;if(w.x<=p.x&&p.x<=A.x||A.x<=p.x&&p.x<=w.x)return!0}}return S}const r=Tr.isClockWise,s=this.subPaths;if(s.length===0)return[];let a,o,l;const c=[];if(s.length===1)return o=s[0],l=new Ea,l.curves=o.curves,c.push(l),c;let h=!r(s[0].getPoints());h=t?!h:h;const f=[],u=[];let d=[],g=0,_;u[g]=void 0,d[g]=[];for(let p=0,b=s.length;p<b;p++)o=s[p],_=o.getPoints(),a=r(_),a=t?!a:a,a?(!h&&u[g]&&g++,u[g]={s:new Ea,p:_},u[g].s.curves=o.curves,h&&g++,d[g]=[]):d[g].push({h:o,p:_[0]});if(!u[0])return e(s);if(u.length>1){let p=!1,b=0;for(let E=0,S=u.length;E<S;E++)f[E]=[];for(let E=0,S=u.length;E<S;E++){const D=d[E];for(let C=0;C<D.length;C++){const A=D[C];let w=!0;for(let y=0;y<u.length;y++)i(A.p,u[y].p)&&(E!==y&&b++,w?(w=!1,f[y].push(A)):p=!0);w&&f[E].push(A)}}b>0&&p===!1&&(d=f)}let m;for(let p=0,b=u.length;p<b;p++){l=u[p].s,c.push(l),m=d[p];for(let E=0,S=m.length;E<S;E++)l.holes.push(m[E].h)}return c}}class Ny extends $i{constructor(t,e=null){super(),this.object=t,this.domElement=e,this.enabled=!0,this.state=-1,this.keys={},this.mouseButtons={LEFT:null,MIDDLE:null,RIGHT:null},this.touches={ONE:null,TWO:null}}connect(){}disconnect(){}dispose(){}update(){}}function mu(n,t,e,i){const r=_m(i);switch(e){case ph:return n*t;case gh:return n*t;case _h:return n*t*2;case vh:return n*t/r.components*r.byteLength;case Yl:return n*t/r.components*r.byteLength;case xh:return n*t*2/r.components*r.byteLength;case $l:return n*t*2/r.components*r.byteLength;case mh:return n*t*3/r.components*r.byteLength;case gn:return n*t*4/r.components*r.byteLength;case Zl:return n*t*4/r.components*r.byteLength;case va:case xa:return Math.floor((n+3)/4)*Math.floor((t+3)/4)*8;case ya:case Ma:return Math.floor((n+3)/4)*Math.floor((t+3)/4)*16;case Ko:case Qo:return Math.max(n,16)*Math.max(t,8)/4;case Jo:case jo:return Math.max(n,8)*Math.max(t,8)/2;case tl:case el:return Math.floor((n+3)/4)*Math.floor((t+3)/4)*8;case nl:return Math.floor((n+3)/4)*Math.floor((t+3)/4)*16;case il:return Math.floor((n+3)/4)*Math.floor((t+3)/4)*16;case rl:return Math.floor((n+4)/5)*Math.floor((t+3)/4)*16;case sl:return Math.floor((n+4)/5)*Math.floor((t+4)/5)*16;case al:return Math.floor((n+5)/6)*Math.floor((t+4)/5)*16;case ol:return Math.floor((n+5)/6)*Math.floor((t+5)/6)*16;case ll:return Math.floor((n+7)/8)*Math.floor((t+4)/5)*16;case cl:return Math.floor((n+7)/8)*Math.floor((t+5)/6)*16;case ul:return Math.floor((n+7)/8)*Math.floor((t+7)/8)*16;case hl:return Math.floor((n+9)/10)*Math.floor((t+4)/5)*16;case fl:return Math.floor((n+9)/10)*Math.floor((t+5)/6)*16;case dl:return Math.floor((n+9)/10)*Math.floor((t+7)/8)*16;case pl:return Math.floor((n+9)/10)*Math.floor((t+9)/10)*16;case ml:return Math.floor((n+11)/12)*Math.floor((t+9)/10)*16;case gl:return Math.floor((n+11)/12)*Math.floor((t+11)/12)*16;case Sa:case _l:case vl:return Math.ceil(n/4)*Math.ceil(t/4)*16;case yh:case xl:return Math.ceil(n/4)*Math.ceil(t/4)*8;case yl:case Ml:return Math.ceil(n/4)*Math.ceil(t/4)*16}throw new Error(`Unable to determine texture byte length for ${e} format.`)}function _m(n){switch(n){case Yn:case hh:return{byteLength:1,components:1};case ds:case fh:case As:return{byteLength:2,components:1};case Xl:case ql:return{byteLength:2,components:4};case Vi:case Wl:case zn:return{byteLength:4,components:1};case dh:return{byteLength:4,components:3}}throw new Error(`Unknown texture type ${n}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:Gl}}));typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__=Gl);/**
 * @license
 * Copyright 2010-2024 Three.js Authors
 * SPDX-License-Identifier: MIT
 */function qh(){let n=null,t=!1,e=null,i=null;function r(s,a){e(s,a),i=n.requestAnimationFrame(r)}return{start:function(){t!==!0&&e!==null&&(i=n.requestAnimationFrame(r),t=!0)},stop:function(){n.cancelAnimationFrame(i),t=!1},setAnimationLoop:function(s){e=s},setContext:function(s){n=s}}}function vm(n){const t=new WeakMap;function e(o,l){const c=o.array,h=o.usage,f=c.byteLength,u=n.createBuffer();n.bindBuffer(l,u),n.bufferData(l,c,h),o.onUploadCallback();let d;if(c instanceof Float32Array)d=n.FLOAT;else if(c instanceof Uint16Array)o.isFloat16BufferAttribute?d=n.HALF_FLOAT:d=n.UNSIGNED_SHORT;else if(c instanceof Int16Array)d=n.SHORT;else if(c instanceof Uint32Array)d=n.UNSIGNED_INT;else if(c instanceof Int32Array)d=n.INT;else if(c instanceof Int8Array)d=n.BYTE;else if(c instanceof Uint8Array)d=n.UNSIGNED_BYTE;else if(c instanceof Uint8ClampedArray)d=n.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+c);return{buffer:u,type:d,bytesPerElement:c.BYTES_PER_ELEMENT,version:o.version,size:f}}function i(o,l,c){const h=l.array,f=l.updateRanges;if(n.bindBuffer(c,o),f.length===0)n.bufferSubData(c,0,h);else{f.sort((d,g)=>d.start-g.start);let u=0;for(let d=1;d<f.length;d++){const g=f[u],_=f[d];_.start<=g.start+g.count+1?g.count=Math.max(g.count,_.start+_.count-g.start):(++u,f[u]=_)}f.length=u+1;for(let d=0,g=f.length;d<g;d++){const _=f[d];n.bufferSubData(c,_.start*h.BYTES_PER_ELEMENT,h,_.start,_.count)}l.clearUpdateRanges()}l.onUploadCallback()}function r(o){return o.isInterleavedBufferAttribute&&(o=o.data),t.get(o)}function s(o){o.isInterleavedBufferAttribute&&(o=o.data);const l=t.get(o);l&&(n.deleteBuffer(l.buffer),t.delete(o))}function a(o,l){if(o.isInterleavedBufferAttribute&&(o=o.data),o.isGLBufferAttribute){const h=t.get(o);(!h||h.version<o.version)&&t.set(o,{buffer:o.buffer,type:o.type,bytesPerElement:o.elementSize,version:o.version});return}const c=t.get(o);if(c===void 0)t.set(o,e(o,l));else if(c.version<o.version){if(c.size!==o.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");i(c.buffer,o,l),c.version=o.version}}return{get:r,remove:s,update:a}}var xm=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,ym=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,Mm=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,Sm=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Em=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,Am=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,bm=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,Tm=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,wm=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec3 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 ).rgb;
	}
#endif`,Cm=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,Rm=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,Dm=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,Pm=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,Lm=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,Fm=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,Im=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,Um=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,Nm=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,Bm=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,Om=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,zm=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,km=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`,Hm=`#if defined( USE_COLOR_ALPHA )
	vColor = vec4( 1.0 );
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec3( 1.0 );
#endif
#ifdef USE_COLOR
	vColor *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.xyz *= instanceColor.xyz;
#endif
#ifdef USE_BATCHING_COLOR
	vec3 batchingColor = getBatchingColor( getIndirectIndex( gl_DrawID ) );
	vColor.xyz *= batchingColor.xyz;
#endif`,Vm=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
vec3 inverseTransformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( vec4( dir, 0.0 ) * matrix ).xyz );
}
mat3 transposeMat3( const in mat3 m ) {
	mat3 tmp;
	tmp[ 0 ] = vec3( m[ 0 ].x, m[ 1 ].x, m[ 2 ].x );
	tmp[ 1 ] = vec3( m[ 0 ].y, m[ 1 ].y, m[ 2 ].y );
	tmp[ 2 ] = vec3( m[ 0 ].z, m[ 1 ].z, m[ 2 ].z );
	return tmp;
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,Gm=`#ifdef ENVMAP_TYPE_CUBE_UV
	#define cubeUV_minMipLevel 4.0
	#define cubeUV_minTileSize 16.0
	float getFace( vec3 direction ) {
		vec3 absDirection = abs( direction );
		float face = - 1.0;
		if ( absDirection.x > absDirection.z ) {
			if ( absDirection.x > absDirection.y )
				face = direction.x > 0.0 ? 0.0 : 3.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		} else {
			if ( absDirection.z > absDirection.y )
				face = direction.z > 0.0 ? 2.0 : 5.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		}
		return face;
	}
	vec2 getUV( vec3 direction, float face ) {
		vec2 uv;
		if ( face == 0.0 ) {
			uv = vec2( direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 1.0 ) {
			uv = vec2( - direction.x, - direction.z ) / abs( direction.y );
		} else if ( face == 2.0 ) {
			uv = vec2( - direction.x, direction.y ) / abs( direction.z );
		} else if ( face == 3.0 ) {
			uv = vec2( - direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 4.0 ) {
			uv = vec2( - direction.x, direction.z ) / abs( direction.y );
		} else {
			uv = vec2( direction.x, direction.y ) / abs( direction.z );
		}
		return 0.5 * ( uv + 1.0 );
	}
	vec3 bilinearCubeUV( sampler2D envMap, vec3 direction, float mipInt ) {
		float face = getFace( direction );
		float filterInt = max( cubeUV_minMipLevel - mipInt, 0.0 );
		mipInt = max( mipInt, cubeUV_minMipLevel );
		float faceSize = exp2( mipInt );
		highp vec2 uv = getUV( direction, face ) * ( faceSize - 2.0 ) + 1.0;
		if ( face > 2.0 ) {
			uv.y += faceSize;
			face -= 3.0;
		}
		uv.x += face * faceSize;
		uv.x += filterInt * 3.0 * cubeUV_minTileSize;
		uv.y += 4.0 * ( exp2( CUBEUV_MAX_MIP ) - faceSize );
		uv.x *= CUBEUV_TEXEL_WIDTH;
		uv.y *= CUBEUV_TEXEL_HEIGHT;
		#ifdef texture2DGradEXT
			return texture2DGradEXT( envMap, uv, vec2( 0.0 ), vec2( 0.0 ) ).rgb;
		#else
			return texture2D( envMap, uv ).rgb;
		#endif
	}
	#define cubeUV_r0 1.0
	#define cubeUV_m0 - 2.0
	#define cubeUV_r1 0.8
	#define cubeUV_m1 - 1.0
	#define cubeUV_r4 0.4
	#define cubeUV_m4 2.0
	#define cubeUV_r5 0.305
	#define cubeUV_m5 3.0
	#define cubeUV_r6 0.21
	#define cubeUV_m6 4.0
	float roughnessToMip( float roughness ) {
		float mip = 0.0;
		if ( roughness >= cubeUV_r1 ) {
			mip = ( cubeUV_r0 - roughness ) * ( cubeUV_m1 - cubeUV_m0 ) / ( cubeUV_r0 - cubeUV_r1 ) + cubeUV_m0;
		} else if ( roughness >= cubeUV_r4 ) {
			mip = ( cubeUV_r1 - roughness ) * ( cubeUV_m4 - cubeUV_m1 ) / ( cubeUV_r1 - cubeUV_r4 ) + cubeUV_m1;
		} else if ( roughness >= cubeUV_r5 ) {
			mip = ( cubeUV_r4 - roughness ) * ( cubeUV_m5 - cubeUV_m4 ) / ( cubeUV_r4 - cubeUV_r5 ) + cubeUV_m4;
		} else if ( roughness >= cubeUV_r6 ) {
			mip = ( cubeUV_r5 - roughness ) * ( cubeUV_m6 - cubeUV_m5 ) / ( cubeUV_r5 - cubeUV_r6 ) + cubeUV_m5;
		} else {
			mip = - 2.0 * log2( 1.16 * roughness );		}
		return mip;
	}
	vec4 textureCubeUV( sampler2D envMap, vec3 sampleDir, float roughness ) {
		float mip = clamp( roughnessToMip( roughness ), cubeUV_m0, CUBEUV_MAX_MIP );
		float mipF = fract( mip );
		float mipInt = floor( mip );
		vec3 color0 = bilinearCubeUV( envMap, sampleDir, mipInt );
		if ( mipF == 0.0 ) {
			return vec4( color0, 1.0 );
		} else {
			vec3 color1 = bilinearCubeUV( envMap, sampleDir, mipInt + 1.0 );
			return vec4( mix( color0, color1, mipF ), 1.0 );
		}
	}
#endif`,Wm=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
	#ifdef FLIP_SIDED
		transformedTangent = - transformedTangent;
	#endif
#endif`,Xm=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,qm=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,Ym=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,$m=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,Zm="gl_FragColor = linearToOutputTexel( gl_FragColor );",Jm=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,Km=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * vec3( flipEnvMap * reflectVec.x, reflectVec.yz ) );
	#else
		vec4 envColor = vec4( 0.0 );
	#endif
	#ifdef ENVMAP_BLENDING_MULTIPLY
		outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_MIX )
		outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_ADD )
		outgoingLight += envColor.xyz * specularStrength * reflectivity;
	#endif
#endif`,jm=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,Qm=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,tg=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,eg=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,ng=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,ig=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,rg=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,sg=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,ag=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,og=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,lg=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,cg=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,ug=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif`,hg=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * worldNormal, 1.0 );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, roughness * roughness) );
			reflectVec = inverseTransformDirection( reflectVec, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_CUBE_UV
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
#endif`,fg=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,dg=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,pg=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,mg=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,gg=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb * ( 1.0 - metalnessFactor );
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.0525 );material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = mix( min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = mix( vec3( 0.04 ), diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.0525 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.07, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,_g=`struct PhysicalMaterial {
	vec3 diffuseColor;
	float roughness;
	vec3 specularColor;
	float specularF90;
	float dispersion;
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		float v = 0.5 / ( gv + gl );
		return saturate(v);
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = material.clearcoatRoughness;
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColor;
	float f90 = material.specularF90;
	float roughness = material.roughness;
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float V = V_GGX_SmithCorrelated_Anisotropic( material.alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( material.alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transposeMat3( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float a = roughness < 0.25 ? -339.2 * r2 + 161.4 * roughness - 25.9 : -8.48 * r2 + 14.3 * roughness - 9.95;
	float b = roughness < 0.25 ? 44.0 * r2 - 23.7 * roughness + 3.26 : 1.97 * r2 - 3.27 * roughness + 0.72;
	float DG = exp( a * dotNV + b ) + ( roughness < 0.25 ? 0.0 : 0.1 * ( roughness - 0.25 ) );
	return saturate( DG * RECIPROCAL_PI );
}
vec2 DFGApprox( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	const vec4 c0 = vec4( - 1, - 0.0275, - 0.572, 0.022 );
	const vec4 c1 = vec4( 1, 0.0425, 1.04, - 0.04 );
	vec4 r = roughness * c0 + c1;
	float a004 = min( r.x * r.x, exp2( - 9.28 * dotNV ) ) * r.x + r.y;
	vec2 fab = vec2( - 1.04, 1.04 ) * a004 + r.zw;
	return fab;
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColor * t2.x + ( vec3( 1.0 ) - material.specularColor ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseColor * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
	#endif
	reflectedLight.directSpecular += irradiance * BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
	#endif
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.iridescence, material.iridescenceFresnel, material.roughness, singleScattering, multiScattering );
	#else
		computeMultiscattering( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.roughness, singleScattering, multiScattering );
	#endif
	vec3 totalScattering = singleScattering + multiScattering;
	vec3 diffuse = material.diffuseColor * ( 1.0 - max( max( totalScattering.r, totalScattering.g ), totalScattering.b ) );
	reflectedLight.indirectSpecular += radiance * singleScattering;
	reflectedLight.indirectSpecular += multiScattering * cosineWeightedIrradiance;
	reflectedLight.indirectDiffuse += diffuse * cosineWeightedIrradiance;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,vg=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		material.iridescenceFresnel = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		material.iridescenceF0 = Schlick_to_F0( material.iridescenceFresnel, 1.0, dotNVi );
	}
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,xg=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD ) && defined( ENVMAP_TYPE_CUBE_UV )
		iblIrradiance += getIBLIrradiance( geometryNormal );
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		radiance += getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,yg=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,Mg=`#if defined( USE_LOGDEPTHBUF )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,Sg=`#if defined( USE_LOGDEPTHBUF )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Eg=`#ifdef USE_LOGDEPTHBUF
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Ag=`#ifdef USE_LOGDEPTHBUF
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,bg=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,Tg=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,wg=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,Cg=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Rg=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,Dg=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,Pg=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,Lg=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,Fg=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Ig=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,Ug=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Ng=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,Bg=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,Og=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,zg=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,kg=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,Hg=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,Vg=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,Gg=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,Wg=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,Xg=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,qg=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,Yg=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return depth * ( near - far ) - near;
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return ( near * far ) / ( ( far - near ) * depth - far );
}`,$g=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,Zg=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,Jg=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,Kg=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,jg=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,Qg=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,t0=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform sampler2D pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	float texture2DCompare( sampler2D depths, vec2 uv, float compare ) {
		return step( compare, unpackRGBAToDepth( texture2D( depths, uv ) ) );
	}
	vec2 texture2DDistribution( sampler2D shadow, vec2 uv ) {
		return unpackRGBATo2Half( texture2D( shadow, uv ) );
	}
	float VSMShadow (sampler2D shadow, vec2 uv, float compare ){
		float occlusion = 1.0;
		vec2 distribution = texture2DDistribution( shadow, uv );
		float hard_shadow = step( compare , distribution.x );
		if (hard_shadow != 1.0 ) {
			float distance = compare - distribution.x ;
			float variance = max( 0.00000, distribution.y * distribution.y );
			float softness_probability = variance / (variance + distance * distance );			softness_probability = clamp( ( softness_probability - 0.3 ) / ( 0.95 - 0.3 ), 0.0, 1.0 );			occlusion = clamp( max( hard_shadow, softness_probability ), 0.0, 1.0 );
		}
		return occlusion;
	}
	float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
		float shadow = 1.0;
		shadowCoord.xyz /= shadowCoord.w;
		shadowCoord.z += shadowBias;
		bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
		bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
		if ( frustumTest ) {
		#if defined( SHADOWMAP_TYPE_PCF )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx0 = - texelSize.x * shadowRadius;
			float dy0 = - texelSize.y * shadowRadius;
			float dx1 = + texelSize.x * shadowRadius;
			float dy1 = + texelSize.y * shadowRadius;
			float dx2 = dx0 / 2.0;
			float dy2 = dy0 / 2.0;
			float dx3 = dx1 / 2.0;
			float dy3 = dy1 / 2.0;
			shadow = (
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy1 ), shadowCoord.z )
			) * ( 1.0 / 17.0 );
		#elif defined( SHADOWMAP_TYPE_PCF_SOFT )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx = texelSize.x;
			float dy = texelSize.y;
			vec2 uv = shadowCoord.xy;
			vec2 f = fract( uv * shadowMapSize + 0.5 );
			uv -= f * texelSize;
			shadow = (
				texture2DCompare( shadowMap, uv, shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( dx, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( 0.0, dy ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + texelSize, shadowCoord.z ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, 0.0 ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 0.0 ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, dy ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( 0.0, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 0.0, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( texture2DCompare( shadowMap, uv + vec2( dx, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( dx, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( mix( texture2DCompare( shadowMap, uv + vec2( -dx, -dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, -dy ), shadowCoord.z ),
						  f.x ),
					 mix( texture2DCompare( shadowMap, uv + vec2( -dx, 2.0 * dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 2.0 * dy ), shadowCoord.z ),
						  f.x ),
					 f.y )
			) * ( 1.0 / 9.0 );
		#elif defined( SHADOWMAP_TYPE_VSM )
			shadow = VSMShadow( shadowMap, shadowCoord.xy, shadowCoord.z );
		#else
			shadow = texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z );
		#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	vec2 cubeToUV( vec3 v, float texelSizeY ) {
		vec3 absV = abs( v );
		float scaleToCube = 1.0 / max( absV.x, max( absV.y, absV.z ) );
		absV *= scaleToCube;
		v *= scaleToCube * ( 1.0 - 2.0 * texelSizeY );
		vec2 planar = v.xy;
		float almostATexel = 1.5 * texelSizeY;
		float almostOne = 1.0 - almostATexel;
		if ( absV.z >= almostOne ) {
			if ( v.z > 0.0 )
				planar.x = 4.0 - v.x;
		} else if ( absV.x >= almostOne ) {
			float signX = sign( v.x );
			planar.x = v.z * signX + 2.0 * signX;
		} else if ( absV.y >= almostOne ) {
			float signY = sign( v.y );
			planar.x = v.x + 2.0 * signY + 2.0;
			planar.y = v.z * signY - 2.0;
		}
		return vec2( 0.125, 0.25 ) * planar + vec2( 0.375, 0.75 );
	}
	float getPointShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		
		float lightToPositionLength = length( lightToPosition );
		if ( lightToPositionLength - shadowCameraFar <= 0.0 && lightToPositionLength - shadowCameraNear >= 0.0 ) {
			float dp = ( lightToPositionLength - shadowCameraNear ) / ( shadowCameraFar - shadowCameraNear );			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			vec2 texelSize = vec2( 1.0 ) / ( shadowMapSize * vec2( 4.0, 2.0 ) );
			#if defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_PCF_SOFT ) || defined( SHADOWMAP_TYPE_VSM )
				vec2 offset = vec2( - 1, 1 ) * shadowRadius * texelSize.y;
				shadow = (
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxx, texelSize.y ), dp )
				) * ( 1.0 / 9.0 );
			#else
				shadow = texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp );
			#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
#endif`,e0=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,n0=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	vec3 shadowWorldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,i0=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,r0=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,s0=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,a0=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,o0=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,l0=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,c0=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,u0=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,h0=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,f0=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = inverseTransformDirection( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseColor, material.specularColor, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,d0=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,p0=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,m0=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,g0=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,_0=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`;const v0=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,x0=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,y0=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,M0=`#ifdef ENVMAP_TYPE_CUBE
	uniform samplerCube envMap;
#elif defined( ENVMAP_TYPE_CUBE_UV )
	uniform sampler2D envMap;
#endif
uniform float flipEnvMap;
uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <cube_uv_reflection_fragment>
void main() {
	#ifdef ENVMAP_TYPE_CUBE
		vec4 texColor = textureCube( envMap, backgroundRotation * vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) );
	#elif defined( ENVMAP_TYPE_CUBE_UV )
		vec4 texColor = textureCubeUV( envMap, backgroundRotation * vWorldDirection, backgroundBlurriness );
	#else
		vec4 texColor = vec4( 0.0, 0.0, 0.0, 1.0 );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,S0=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,E0=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,A0=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,b0=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	float fragCoordZ = 0.5 * vHighPrecisionZW[0] / vHighPrecisionZW[1] + 0.5;
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,T0=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,w0=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main () {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = packDepthToRGBA( dist );
}`,C0=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,R0=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,D0=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,P0=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,L0=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,F0=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,I0=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,U0=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,N0=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,B0=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,O0=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,z0=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <packing>
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( packNormalToRGB( normal ), diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,k0=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,H0=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,V0=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,G0=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
		float sheenEnergyComp = 1.0 - 0.157 * max3( material.sheenColor );
		outgoingLight = outgoingLight * sheenEnergyComp + sheenSpecularDirect + sheenSpecularIndirect;
	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,W0=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,X0=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,q0=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,Y0=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,$0=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Z0=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <packing>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,J0=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,K0=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,Vt={alphahash_fragment:xm,alphahash_pars_fragment:ym,alphamap_fragment:Mm,alphamap_pars_fragment:Sm,alphatest_fragment:Em,alphatest_pars_fragment:Am,aomap_fragment:bm,aomap_pars_fragment:Tm,batching_pars_vertex:wm,batching_vertex:Cm,begin_vertex:Rm,beginnormal_vertex:Dm,bsdfs:Pm,iridescence_fragment:Lm,bumpmap_pars_fragment:Fm,clipping_planes_fragment:Im,clipping_planes_pars_fragment:Um,clipping_planes_pars_vertex:Nm,clipping_planes_vertex:Bm,color_fragment:Om,color_pars_fragment:zm,color_pars_vertex:km,color_vertex:Hm,common:Vm,cube_uv_reflection_fragment:Gm,defaultnormal_vertex:Wm,displacementmap_pars_vertex:Xm,displacementmap_vertex:qm,emissivemap_fragment:Ym,emissivemap_pars_fragment:$m,colorspace_fragment:Zm,colorspace_pars_fragment:Jm,envmap_fragment:Km,envmap_common_pars_fragment:jm,envmap_pars_fragment:Qm,envmap_pars_vertex:tg,envmap_physical_pars_fragment:hg,envmap_vertex:eg,fog_vertex:ng,fog_pars_vertex:ig,fog_fragment:rg,fog_pars_fragment:sg,gradientmap_pars_fragment:ag,lightmap_pars_fragment:og,lights_lambert_fragment:lg,lights_lambert_pars_fragment:cg,lights_pars_begin:ug,lights_toon_fragment:fg,lights_toon_pars_fragment:dg,lights_phong_fragment:pg,lights_phong_pars_fragment:mg,lights_physical_fragment:gg,lights_physical_pars_fragment:_g,lights_fragment_begin:vg,lights_fragment_maps:xg,lights_fragment_end:yg,logdepthbuf_fragment:Mg,logdepthbuf_pars_fragment:Sg,logdepthbuf_pars_vertex:Eg,logdepthbuf_vertex:Ag,map_fragment:bg,map_pars_fragment:Tg,map_particle_fragment:wg,map_particle_pars_fragment:Cg,metalnessmap_fragment:Rg,metalnessmap_pars_fragment:Dg,morphinstance_vertex:Pg,morphcolor_vertex:Lg,morphnormal_vertex:Fg,morphtarget_pars_vertex:Ig,morphtarget_vertex:Ug,normal_fragment_begin:Ng,normal_fragment_maps:Bg,normal_pars_fragment:Og,normal_pars_vertex:zg,normal_vertex:kg,normalmap_pars_fragment:Hg,clearcoat_normal_fragment_begin:Vg,clearcoat_normal_fragment_maps:Gg,clearcoat_pars_fragment:Wg,iridescence_pars_fragment:Xg,opaque_fragment:qg,packing:Yg,premultiplied_alpha_fragment:$g,project_vertex:Zg,dithering_fragment:Jg,dithering_pars_fragment:Kg,roughnessmap_fragment:jg,roughnessmap_pars_fragment:Qg,shadowmap_pars_fragment:t0,shadowmap_pars_vertex:e0,shadowmap_vertex:n0,shadowmask_pars_fragment:i0,skinbase_vertex:r0,skinning_pars_vertex:s0,skinning_vertex:a0,skinnormal_vertex:o0,specularmap_fragment:l0,specularmap_pars_fragment:c0,tonemapping_fragment:u0,tonemapping_pars_fragment:h0,transmission_fragment:f0,transmission_pars_fragment:d0,uv_pars_fragment:p0,uv_pars_vertex:m0,uv_vertex:g0,worldpos_vertex:_0,background_vert:v0,background_frag:x0,backgroundCube_vert:y0,backgroundCube_frag:M0,cube_vert:S0,cube_frag:E0,depth_vert:A0,depth_frag:b0,distanceRGBA_vert:T0,distanceRGBA_frag:w0,equirect_vert:C0,equirect_frag:R0,linedashed_vert:D0,linedashed_frag:P0,meshbasic_vert:L0,meshbasic_frag:F0,meshlambert_vert:I0,meshlambert_frag:U0,meshmatcap_vert:N0,meshmatcap_frag:B0,meshnormal_vert:O0,meshnormal_frag:z0,meshphong_vert:k0,meshphong_frag:H0,meshphysical_vert:V0,meshphysical_frag:G0,meshtoon_vert:W0,meshtoon_frag:X0,points_vert:q0,points_frag:Y0,shadow_vert:$0,shadow_frag:Z0,sprite_vert:J0,sprite_frag:K0},ct={common:{diffuse:{value:new ee(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Ot},alphaMap:{value:null},alphaMapTransform:{value:new Ot},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Ot}},envmap:{envMap:{value:null},envMapRotation:{value:new Ot},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Ot}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Ot}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Ot},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Ot},normalScale:{value:new Mt(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Ot},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Ot}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Ot}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Ot}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new ee(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new ee(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Ot},alphaTest:{value:0},uvTransform:{value:new Ot}},sprite:{diffuse:{value:new ee(16777215)},opacity:{value:1},center:{value:new Mt(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Ot},alphaMap:{value:null},alphaMapTransform:{value:new Ot},alphaTest:{value:0}}},En={basic:{uniforms:Oe([ct.common,ct.specularmap,ct.envmap,ct.aomap,ct.lightmap,ct.fog]),vertexShader:Vt.meshbasic_vert,fragmentShader:Vt.meshbasic_frag},lambert:{uniforms:Oe([ct.common,ct.specularmap,ct.envmap,ct.aomap,ct.lightmap,ct.emissivemap,ct.bumpmap,ct.normalmap,ct.displacementmap,ct.fog,ct.lights,{emissive:{value:new ee(0)}}]),vertexShader:Vt.meshlambert_vert,fragmentShader:Vt.meshlambert_frag},phong:{uniforms:Oe([ct.common,ct.specularmap,ct.envmap,ct.aomap,ct.lightmap,ct.emissivemap,ct.bumpmap,ct.normalmap,ct.displacementmap,ct.fog,ct.lights,{emissive:{value:new ee(0)},specular:{value:new ee(1118481)},shininess:{value:30}}]),vertexShader:Vt.meshphong_vert,fragmentShader:Vt.meshphong_frag},standard:{uniforms:Oe([ct.common,ct.envmap,ct.aomap,ct.lightmap,ct.emissivemap,ct.bumpmap,ct.normalmap,ct.displacementmap,ct.roughnessmap,ct.metalnessmap,ct.fog,ct.lights,{emissive:{value:new ee(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Vt.meshphysical_vert,fragmentShader:Vt.meshphysical_frag},toon:{uniforms:Oe([ct.common,ct.aomap,ct.lightmap,ct.emissivemap,ct.bumpmap,ct.normalmap,ct.displacementmap,ct.gradientmap,ct.fog,ct.lights,{emissive:{value:new ee(0)}}]),vertexShader:Vt.meshtoon_vert,fragmentShader:Vt.meshtoon_frag},matcap:{uniforms:Oe([ct.common,ct.bumpmap,ct.normalmap,ct.displacementmap,ct.fog,{matcap:{value:null}}]),vertexShader:Vt.meshmatcap_vert,fragmentShader:Vt.meshmatcap_frag},points:{uniforms:Oe([ct.points,ct.fog]),vertexShader:Vt.points_vert,fragmentShader:Vt.points_frag},dashed:{uniforms:Oe([ct.common,ct.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Vt.linedashed_vert,fragmentShader:Vt.linedashed_frag},depth:{uniforms:Oe([ct.common,ct.displacementmap]),vertexShader:Vt.depth_vert,fragmentShader:Vt.depth_frag},normal:{uniforms:Oe([ct.common,ct.bumpmap,ct.normalmap,ct.displacementmap,{opacity:{value:1}}]),vertexShader:Vt.meshnormal_vert,fragmentShader:Vt.meshnormal_frag},sprite:{uniforms:Oe([ct.sprite,ct.fog]),vertexShader:Vt.sprite_vert,fragmentShader:Vt.sprite_frag},background:{uniforms:{uvTransform:{value:new Ot},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Vt.background_vert,fragmentShader:Vt.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Ot}},vertexShader:Vt.backgroundCube_vert,fragmentShader:Vt.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Vt.cube_vert,fragmentShader:Vt.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Vt.equirect_vert,fragmentShader:Vt.equirect_frag},distanceRGBA:{uniforms:Oe([ct.common,ct.displacementmap,{referencePosition:{value:new U},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Vt.distanceRGBA_vert,fragmentShader:Vt.distanceRGBA_frag},shadow:{uniforms:Oe([ct.lights,ct.fog,{color:{value:new ee(0)},opacity:{value:1}}]),vertexShader:Vt.shadow_vert,fragmentShader:Vt.shadow_frag}};En.physical={uniforms:Oe([En.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Ot},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Ot},clearcoatNormalScale:{value:new Mt(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Ot},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Ot},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Ot},sheen:{value:0},sheenColor:{value:new ee(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Ot},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Ot},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Ot},transmissionSamplerSize:{value:new Mt},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Ot},attenuationDistance:{value:0},attenuationColor:{value:new ee(0)},specularColor:{value:new ee(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Ot},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Ot},anisotropyVector:{value:new Mt},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Ot}}]),vertexShader:Vt.meshphysical_vert,fragmentShader:Vt.meshphysical_frag};const ua={r:0,b:0,g:0},Ti=new $n,j0=new ce;function Q0(n,t,e,i,r,s,a){const o=new ee(0);let l=s===!0?0:1,c,h,f=null,u=0,d=null;function g(E){let S=E.isScene===!0?E.background:null;return S&&S.isTexture&&(S=(E.backgroundBlurriness>0?e:t).get(S)),S}function _(E){let S=!1;const D=g(E);D===null?p(o,l):D&&D.isColor&&(p(D,1),S=!0);const C=n.xr.getEnvironmentBlendMode();C==="additive"?i.buffers.color.setClear(0,0,0,1,a):C==="alpha-blend"&&i.buffers.color.setClear(0,0,0,0,a),(n.autoClear||S)&&(i.buffers.depth.setTest(!0),i.buffers.depth.setMask(!0),i.buffers.color.setMask(!0),n.clear(n.autoClearColor,n.autoClearDepth,n.autoClearStencil))}function m(E,S){const D=g(S);D&&(D.isCubeTexture||D.mapping===za)?(h===void 0&&(h=new Hn(new Cs(1,1,1),new pi({name:"BackgroundCubeMaterial",uniforms:Nr(En.backgroundCube.uniforms),vertexShader:En.backgroundCube.vertexShader,fragmentShader:En.backgroundCube.fragmentShader,side:He,depthTest:!1,depthWrite:!1,fog:!1})),h.geometry.deleteAttribute("normal"),h.geometry.deleteAttribute("uv"),h.onBeforeRender=function(C,A,w){this.matrixWorld.copyPosition(w.matrixWorld)},Object.defineProperty(h.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),r.update(h)),Ti.copy(S.backgroundRotation),Ti.x*=-1,Ti.y*=-1,Ti.z*=-1,D.isCubeTexture&&D.isRenderTargetTexture===!1&&(Ti.y*=-1,Ti.z*=-1),h.material.uniforms.envMap.value=D,h.material.uniforms.flipEnvMap.value=D.isCubeTexture&&D.isRenderTargetTexture===!1?-1:1,h.material.uniforms.backgroundBlurriness.value=S.backgroundBlurriness,h.material.uniforms.backgroundIntensity.value=S.backgroundIntensity,h.material.uniforms.backgroundRotation.value.setFromMatrix4(j0.makeRotationFromEuler(Ti)),h.material.toneMapped=Qt.getTransfer(D.colorSpace)!==le,(f!==D||u!==D.version||d!==n.toneMapping)&&(h.material.needsUpdate=!0,f=D,u=D.version,d=n.toneMapping),h.layers.enableAll(),E.unshift(h,h.geometry,h.material,0,0,null)):D&&D.isTexture&&(c===void 0&&(c=new Hn(new Va(2,2),new pi({name:"BackgroundMaterial",uniforms:Nr(En.background.uniforms),vertexShader:En.background.vertexShader,fragmentShader:En.background.fragmentShader,side:di,depthTest:!1,depthWrite:!1,fog:!1})),c.geometry.deleteAttribute("normal"),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),r.update(c)),c.material.uniforms.t2D.value=D,c.material.uniforms.backgroundIntensity.value=S.backgroundIntensity,c.material.toneMapped=Qt.getTransfer(D.colorSpace)!==le,D.matrixAutoUpdate===!0&&D.updateMatrix(),c.material.uniforms.uvTransform.value.copy(D.matrix),(f!==D||u!==D.version||d!==n.toneMapping)&&(c.material.needsUpdate=!0,f=D,u=D.version,d=n.toneMapping),c.layers.enableAll(),E.unshift(c,c.geometry,c.material,0,0,null))}function p(E,S){E.getRGB(ua,Rh(n)),i.buffers.color.setClear(ua.r,ua.g,ua.b,S,a)}function b(){h!==void 0&&(h.geometry.dispose(),h.material.dispose()),c!==void 0&&(c.geometry.dispose(),c.material.dispose())}return{getClearColor:function(){return o},setClearColor:function(E,S=1){o.set(E),l=S,p(o,l)},getClearAlpha:function(){return l},setClearAlpha:function(E){l=E,p(o,l)},render:_,addToRenderList:m,dispose:b}}function t_(n,t){const e=n.getParameter(n.MAX_VERTEX_ATTRIBS),i={},r=u(null);let s=r,a=!1;function o(v,R,F,N,G){let K=!1;const W=f(N,F,R);s!==W&&(s=W,c(s.object)),K=d(v,N,F,G),K&&g(v,N,F,G),G!==null&&t.update(G,n.ELEMENT_ARRAY_BUFFER),(K||a)&&(a=!1,S(v,R,F,N),G!==null&&n.bindBuffer(n.ELEMENT_ARRAY_BUFFER,t.get(G).buffer))}function l(){return n.createVertexArray()}function c(v){return n.bindVertexArray(v)}function h(v){return n.deleteVertexArray(v)}function f(v,R,F){const N=F.wireframe===!0;let G=i[v.id];G===void 0&&(G={},i[v.id]=G);let K=G[R.id];K===void 0&&(K={},G[R.id]=K);let W=K[N];return W===void 0&&(W=u(l()),K[N]=W),W}function u(v){const R=[],F=[],N=[];for(let G=0;G<e;G++)R[G]=0,F[G]=0,N[G]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:R,enabledAttributes:F,attributeDivisors:N,object:v,attributes:{},index:null}}function d(v,R,F,N){const G=s.attributes,K=R.attributes;let W=0;const Q=F.getAttributes();for(const k in Q)if(Q[k].location>=0){const at=G[k];let vt=K[k];if(vt===void 0&&(k==="instanceMatrix"&&v.instanceMatrix&&(vt=v.instanceMatrix),k==="instanceColor"&&v.instanceColor&&(vt=v.instanceColor)),at===void 0||at.attribute!==vt||vt&&at.data!==vt.data)return!0;W++}return s.attributesNum!==W||s.index!==N}function g(v,R,F,N){const G={},K=R.attributes;let W=0;const Q=F.getAttributes();for(const k in Q)if(Q[k].location>=0){let at=K[k];at===void 0&&(k==="instanceMatrix"&&v.instanceMatrix&&(at=v.instanceMatrix),k==="instanceColor"&&v.instanceColor&&(at=v.instanceColor));const vt={};vt.attribute=at,at&&at.data&&(vt.data=at.data),G[k]=vt,W++}s.attributes=G,s.attributesNum=W,s.index=N}function _(){const v=s.newAttributes;for(let R=0,F=v.length;R<F;R++)v[R]=0}function m(v){p(v,0)}function p(v,R){const F=s.newAttributes,N=s.enabledAttributes,G=s.attributeDivisors;F[v]=1,N[v]===0&&(n.enableVertexAttribArray(v),N[v]=1),G[v]!==R&&(n.vertexAttribDivisor(v,R),G[v]=R)}function b(){const v=s.newAttributes,R=s.enabledAttributes;for(let F=0,N=R.length;F<N;F++)R[F]!==v[F]&&(n.disableVertexAttribArray(F),R[F]=0)}function E(v,R,F,N,G,K,W){W===!0?n.vertexAttribIPointer(v,R,F,G,K):n.vertexAttribPointer(v,R,F,N,G,K)}function S(v,R,F,N){_();const G=N.attributes,K=F.getAttributes(),W=R.defaultAttributeValues;for(const Q in K){const k=K[Q];if(k.location>=0){let nt=G[Q];if(nt===void 0&&(Q==="instanceMatrix"&&v.instanceMatrix&&(nt=v.instanceMatrix),Q==="instanceColor"&&v.instanceColor&&(nt=v.instanceColor)),nt!==void 0){const at=nt.normalized,vt=nt.itemSize,Ct=t.get(nt);if(Ct===void 0)continue;const $t=Ct.buffer,J=Ct.type,it=Ct.bytesPerElement,dt=J===n.INT||J===n.UNSIGNED_INT||nt.gpuType===Wl;if(nt.isInterleavedBufferAttribute){const ot=nt.data,Et=ot.stride,At=nt.offset;if(ot.isInstancedInterleavedBuffer){for(let It=0;It<k.locationSize;It++)p(k.location+It,ot.meshPerAttribute);v.isInstancedMesh!==!0&&N._maxInstanceCount===void 0&&(N._maxInstanceCount=ot.meshPerAttribute*ot.count)}else for(let It=0;It<k.locationSize;It++)m(k.location+It);n.bindBuffer(n.ARRAY_BUFFER,$t);for(let It=0;It<k.locationSize;It++)E(k.location+It,vt/k.locationSize,J,at,Et*it,(At+vt/k.locationSize*It)*it,dt)}else{if(nt.isInstancedBufferAttribute){for(let ot=0;ot<k.locationSize;ot++)p(k.location+ot,nt.meshPerAttribute);v.isInstancedMesh!==!0&&N._maxInstanceCount===void 0&&(N._maxInstanceCount=nt.meshPerAttribute*nt.count)}else for(let ot=0;ot<k.locationSize;ot++)m(k.location+ot);n.bindBuffer(n.ARRAY_BUFFER,$t);for(let ot=0;ot<k.locationSize;ot++)E(k.location+ot,vt/k.locationSize,J,at,vt*it,vt/k.locationSize*ot*it,dt)}}else if(W!==void 0){const at=W[Q];if(at!==void 0)switch(at.length){case 2:n.vertexAttrib2fv(k.location,at);break;case 3:n.vertexAttrib3fv(k.location,at);break;case 4:n.vertexAttrib4fv(k.location,at);break;default:n.vertexAttrib1fv(k.location,at)}}}}b()}function D(){w();for(const v in i){const R=i[v];for(const F in R){const N=R[F];for(const G in N)h(N[G].object),delete N[G];delete R[F]}delete i[v]}}function C(v){if(i[v.id]===void 0)return;const R=i[v.id];for(const F in R){const N=R[F];for(const G in N)h(N[G].object),delete N[G];delete R[F]}delete i[v.id]}function A(v){for(const R in i){const F=i[R];if(F[v.id]===void 0)continue;const N=F[v.id];for(const G in N)h(N[G].object),delete N[G];delete F[v.id]}}function w(){y(),a=!0,s!==r&&(s=r,c(s.object))}function y(){r.geometry=null,r.program=null,r.wireframe=!1}return{setup:o,reset:w,resetDefaultState:y,dispose:D,releaseStatesOfGeometry:C,releaseStatesOfProgram:A,initAttributes:_,enableAttribute:m,disableUnusedAttributes:b}}function e_(n,t,e){let i;function r(c){i=c}function s(c,h){n.drawArrays(i,c,h),e.update(h,i,1)}function a(c,h,f){f!==0&&(n.drawArraysInstanced(i,c,h,f),e.update(h,i,f))}function o(c,h,f){if(f===0)return;t.get("WEBGL_multi_draw").multiDrawArraysWEBGL(i,c,0,h,0,f);let d=0;for(let g=0;g<f;g++)d+=h[g];e.update(d,i,1)}function l(c,h,f,u){if(f===0)return;const d=t.get("WEBGL_multi_draw");if(d===null)for(let g=0;g<c.length;g++)a(c[g],h[g],u[g]);else{d.multiDrawArraysInstancedWEBGL(i,c,0,h,0,u,0,f);let g=0;for(let _=0;_<f;_++)g+=h[_]*u[_];e.update(g,i,1)}}this.setMode=r,this.render=s,this.renderInstances=a,this.renderMultiDraw=o,this.renderMultiDrawInstances=l}function n_(n,t,e,i){let r;function s(){if(r!==void 0)return r;if(t.has("EXT_texture_filter_anisotropic")===!0){const A=t.get("EXT_texture_filter_anisotropic");r=n.getParameter(A.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else r=0;return r}function a(A){return!(A!==gn&&i.convert(A)!==n.getParameter(n.IMPLEMENTATION_COLOR_READ_FORMAT))}function o(A){const w=A===As&&(t.has("EXT_color_buffer_half_float")||t.has("EXT_color_buffer_float"));return!(A!==Yn&&i.convert(A)!==n.getParameter(n.IMPLEMENTATION_COLOR_READ_TYPE)&&A!==zn&&!w)}function l(A){if(A==="highp"){if(n.getShaderPrecisionFormat(n.VERTEX_SHADER,n.HIGH_FLOAT).precision>0&&n.getShaderPrecisionFormat(n.FRAGMENT_SHADER,n.HIGH_FLOAT).precision>0)return"highp";A="mediump"}return A==="mediump"&&n.getShaderPrecisionFormat(n.VERTEX_SHADER,n.MEDIUM_FLOAT).precision>0&&n.getShaderPrecisionFormat(n.FRAGMENT_SHADER,n.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=e.precision!==void 0?e.precision:"highp";const h=l(c);h!==c&&(console.warn("THREE.WebGLRenderer:",c,"not supported, using",h,"instead."),c=h);const f=e.logarithmicDepthBuffer===!0,u=e.reverseDepthBuffer===!0&&t.has("EXT_clip_control"),d=n.getParameter(n.MAX_TEXTURE_IMAGE_UNITS),g=n.getParameter(n.MAX_VERTEX_TEXTURE_IMAGE_UNITS),_=n.getParameter(n.MAX_TEXTURE_SIZE),m=n.getParameter(n.MAX_CUBE_MAP_TEXTURE_SIZE),p=n.getParameter(n.MAX_VERTEX_ATTRIBS),b=n.getParameter(n.MAX_VERTEX_UNIFORM_VECTORS),E=n.getParameter(n.MAX_VARYING_VECTORS),S=n.getParameter(n.MAX_FRAGMENT_UNIFORM_VECTORS),D=g>0,C=n.getParameter(n.MAX_SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:s,getMaxPrecision:l,textureFormatReadable:a,textureTypeReadable:o,precision:c,logarithmicDepthBuffer:f,reverseDepthBuffer:u,maxTextures:d,maxVertexTextures:g,maxTextureSize:_,maxCubemapSize:m,maxAttributes:p,maxVertexUniforms:b,maxVaryings:E,maxFragmentUniforms:S,vertexTextures:D,maxSamples:C}}function i_(n){const t=this;let e=null,i=0,r=!1,s=!1;const a=new Ci,o=new Ot,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(f,u){const d=f.length!==0||u||i!==0||r;return r=u,i=f.length,d},this.beginShadows=function(){s=!0,h(null)},this.endShadows=function(){s=!1},this.setGlobalState=function(f,u){e=h(f,u,0)},this.setState=function(f,u,d){const g=f.clippingPlanes,_=f.clipIntersection,m=f.clipShadows,p=n.get(f);if(!r||g===null||g.length===0||s&&!m)s?h(null):c();else{const b=s?0:i,E=b*4;let S=p.clippingState||null;l.value=S,S=h(g,u,E,d);for(let D=0;D!==E;++D)S[D]=e[D];p.clippingState=S,this.numIntersection=_?this.numPlanes:0,this.numPlanes+=b}};function c(){l.value!==e&&(l.value=e,l.needsUpdate=i>0),t.numPlanes=i,t.numIntersection=0}function h(f,u,d,g){const _=f!==null?f.length:0;let m=null;if(_!==0){if(m=l.value,g!==!0||m===null){const p=d+_*4,b=u.matrixWorldInverse;o.getNormalMatrix(b),(m===null||m.length<p)&&(m=new Float32Array(p));for(let E=0,S=d;E!==_;++E,S+=4)a.copy(f[E]).applyMatrix4(b,o),a.normal.toArray(m,S),m[S+3]=a.constant}l.value=m,l.needsUpdate=!0}return t.numPlanes=_,t.numIntersection=0,m}}function r_(n){let t=new WeakMap;function e(a,o){return o===qo?a.mapping=Pr:o===Yo&&(a.mapping=Lr),a}function i(a){if(a&&a.isTexture){const o=a.mapping;if(o===qo||o===Yo)if(t.has(a)){const l=t.get(a).texture;return e(l,a.mapping)}else{const l=a.image;if(l&&l.height>0){const c=new wp(l.height);return c.fromEquirectangularTexture(n,a),t.set(a,c),a.addEventListener("dispose",r),e(c.texture,a.mapping)}else return null}}return a}function r(a){const o=a.target;o.removeEventListener("dispose",r);const l=t.get(o);l!==void 0&&(t.delete(o),l.dispose())}function s(){t=new WeakMap}return{get:i,dispose:s}}const xr=4,gu=[.125,.215,.35,.446,.526,.582],Pi=20,bo=new mm,_u=new ee;let To=null,wo=0,Co=0,Ro=!1;const Ri=(1+Math.sqrt(5))/2,pr=1/Ri,vu=[new U(-Ri,pr,0),new U(Ri,pr,0),new U(-pr,0,Ri),new U(pr,0,Ri),new U(0,Ri,-pr),new U(0,Ri,pr),new U(-1,1,-1),new U(1,1,-1),new U(-1,1,1),new U(1,1,1)];class xu{constructor(t){this._renderer=t,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(t,e=0,i=.1,r=100){To=this._renderer.getRenderTarget(),wo=this._renderer.getActiveCubeFace(),Co=this._renderer.getActiveMipmapLevel(),Ro=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(256);const s=this._allocateTargets();return s.depthBuffer=!0,this._sceneToCubeUV(t,i,r,s),e>0&&this._blur(s,0,0,e),this._applyPMREM(s),this._cleanup(s),s}fromEquirectangular(t,e=null){return this._fromTexture(t,e)}fromCubemap(t,e=null){return this._fromTexture(t,e)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=Su(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Mu(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(t){this._lodMax=Math.floor(Math.log2(t)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let t=0;t<this._lodPlanes.length;t++)this._lodPlanes[t].dispose()}_cleanup(t){this._renderer.setRenderTarget(To,wo,Co),this._renderer.xr.enabled=Ro,t.scissorTest=!1,ha(t,0,0,t.width,t.height)}_fromTexture(t,e){t.mapping===Pr||t.mapping===Lr?this._setSize(t.image.length===0?16:t.image[0].width||t.image[0].image.width):this._setSize(t.image.width/4),To=this._renderer.getRenderTarget(),wo=this._renderer.getActiveCubeFace(),Co=this._renderer.getActiveMipmapLevel(),Ro=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;const i=e||this._allocateTargets();return this._textureToCubeUV(t,i),this._applyPMREM(i),this._cleanup(i),i}_allocateTargets(){const t=3*Math.max(this._cubeSize,112),e=4*this._cubeSize,i={magFilter:An,minFilter:An,generateMipmaps:!1,type:As,format:gn,colorSpace:Ur,depthBuffer:!1},r=yu(t,e,i);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==t||this._pingPongRenderTarget.height!==e){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=yu(t,e,i);const{_lodMax:s}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=s_(s)),this._blurMaterial=a_(s,t,e)}return r}_compileMaterial(t){const e=new Hn(this._lodPlanes[0],t);this._renderer.compile(e,bo)}_sceneToCubeUV(t,e,i,r){const o=new dn(90,1,e,i),l=[1,-1,1,1,1,1],c=[1,1,1,-1,-1,-1],h=this._renderer,f=h.autoClear,u=h.toneMapping;h.getClearColor(_u),h.toneMapping=ui,h.autoClear=!1;const d=new Th({name:"PMREM.Background",side:He,depthWrite:!1,depthTest:!1}),g=new Hn(new Cs,d);let _=!1;const m=t.background;m?m.isColor&&(d.color.copy(m),t.background=null,_=!0):(d.color.copy(_u),_=!0);for(let p=0;p<6;p++){const b=p%3;b===0?(o.up.set(0,l[p],0),o.lookAt(c[p],0,0)):b===1?(o.up.set(0,0,l[p]),o.lookAt(0,c[p],0)):(o.up.set(0,l[p],0),o.lookAt(0,0,c[p]));const E=this._cubeSize;ha(r,b*E,p>2?E:0,E,E),h.setRenderTarget(r),_&&h.render(g,o),h.render(t,o)}g.geometry.dispose(),g.material.dispose(),h.toneMapping=u,h.autoClear=f,t.background=m}_textureToCubeUV(t,e){const i=this._renderer,r=t.mapping===Pr||t.mapping===Lr;r?(this._cubemapMaterial===null&&(this._cubemapMaterial=Su()),this._cubemapMaterial.uniforms.flipEnvMap.value=t.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=Mu());const s=r?this._cubemapMaterial:this._equirectMaterial,a=new Hn(this._lodPlanes[0],s),o=s.uniforms;o.envMap.value=t;const l=this._cubeSize;ha(e,0,0,3*l,2*l),i.setRenderTarget(e),i.render(a,bo)}_applyPMREM(t){const e=this._renderer,i=e.autoClear;e.autoClear=!1;const r=this._lodPlanes.length;for(let s=1;s<r;s++){const a=Math.sqrt(this._sigmas[s]*this._sigmas[s]-this._sigmas[s-1]*this._sigmas[s-1]),o=vu[(r-s-1)%vu.length];this._blur(t,s-1,s,a,o)}e.autoClear=i}_blur(t,e,i,r,s){const a=this._pingPongRenderTarget;this._halfBlur(t,a,e,i,r,"latitudinal",s),this._halfBlur(a,t,i,i,r,"longitudinal",s)}_halfBlur(t,e,i,r,s,a,o){const l=this._renderer,c=this._blurMaterial;a!=="latitudinal"&&a!=="longitudinal"&&console.error("blur direction must be either latitudinal or longitudinal!");const h=3,f=new Hn(this._lodPlanes[r],c),u=c.uniforms,d=this._sizeLods[i]-1,g=isFinite(s)?Math.PI/(2*d):2*Math.PI/(2*Pi-1),_=s/g,m=isFinite(s)?1+Math.floor(h*_):Pi;m>Pi&&console.warn(`sigmaRadians, ${s}, is too large and will clip, as it requested ${m} samples when the maximum is set to ${Pi}`);const p=[];let b=0;for(let A=0;A<Pi;++A){const w=A/_,y=Math.exp(-w*w/2);p.push(y),A===0?b+=y:A<m&&(b+=2*y)}for(let A=0;A<p.length;A++)p[A]=p[A]/b;u.envMap.value=t.texture,u.samples.value=m,u.weights.value=p,u.latitudinal.value=a==="latitudinal",o&&(u.poleAxis.value=o);const{_lodMax:E}=this;u.dTheta.value=g,u.mipInt.value=E-i;const S=this._sizeLods[r],D=3*S*(r>E-xr?r-E+xr:0),C=4*(this._cubeSize-S);ha(e,D,C,3*S,2*S),l.setRenderTarget(e),l.render(f,bo)}}function s_(n){const t=[],e=[],i=[];let r=n;const s=n-xr+1+gu.length;for(let a=0;a<s;a++){const o=Math.pow(2,r);e.push(o);let l=1/o;a>n-xr?l=gu[a-n+xr-1]:a===0&&(l=0),i.push(l);const c=1/(o-2),h=-c,f=1+c,u=[h,h,f,h,f,f,h,h,f,f,h,f],d=6,g=6,_=3,m=2,p=1,b=new Float32Array(_*g*d),E=new Float32Array(m*g*d),S=new Float32Array(p*g*d);for(let C=0;C<d;C++){const A=C%3*2/3-1,w=C>2?0:-1,y=[A,w,0,A+2/3,w,0,A+2/3,w+1,0,A,w,0,A+2/3,w+1,0,A,w+1,0];b.set(y,_*g*C),E.set(u,m*g*C);const v=[C,C,C,C,C,C];S.set(v,p*g*C)}const D=new je;D.setAttribute("position",new vn(b,_)),D.setAttribute("uv",new vn(E,m)),D.setAttribute("faceIndex",new vn(S,p)),t.push(D),r>xr&&r--}return{lodPlanes:t,sizeLods:e,sigmas:i}}function yu(n,t,e){const i=new Gi(n,t,e);return i.texture.mapping=za,i.texture.name="PMREM.cubeUv",i.scissorTest=!0,i}function ha(n,t,e,i,r){n.viewport.set(t,e,i,r),n.scissor.set(t,e,i,r)}function a_(n,t,e){const i=new Float32Array(Pi),r=new U(0,1,0);return new pi({name:"SphericalGaussianBlur",defines:{n:Pi,CUBEUV_TEXEL_WIDTH:1/t,CUBEUV_TEXEL_HEIGHT:1/e,CUBEUV_MAX_MIP:`${n}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:i},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:r}},vertexShader:tc(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform int samples;
			uniform float weights[ n ];
			uniform bool latitudinal;
			uniform float dTheta;
			uniform float mipInt;
			uniform vec3 poleAxis;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			vec3 getSample( float theta, vec3 axis ) {

				float cosTheta = cos( theta );
				// Rodrigues' axis-angle rotation
				vec3 sampleDirection = vOutputDirection * cosTheta
					+ cross( axis, vOutputDirection ) * sin( theta )
					+ axis * dot( axis, vOutputDirection ) * ( 1.0 - cosTheta );

				return bilinearCubeUV( envMap, sampleDirection, mipInt );

			}

			void main() {

				vec3 axis = latitudinal ? poleAxis : cross( poleAxis, vOutputDirection );

				if ( all( equal( axis, vec3( 0.0 ) ) ) ) {

					axis = vec3( vOutputDirection.z, 0.0, - vOutputDirection.x );

				}

				axis = normalize( axis );

				gl_FragColor = vec4( 0.0, 0.0, 0.0, 1.0 );
				gl_FragColor.rgb += weights[ 0 ] * getSample( 0.0, axis );

				for ( int i = 1; i < n; i++ ) {

					if ( i >= samples ) {

						break;

					}

					float theta = dTheta * float( i );
					gl_FragColor.rgb += weights[ i ] * getSample( -1.0 * theta, axis );
					gl_FragColor.rgb += weights[ i ] * getSample( theta, axis );

				}

			}
		`,blending:ci,depthTest:!1,depthWrite:!1})}function Mu(){return new pi({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:tc(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;

			#include <common>

			void main() {

				vec3 outputDirection = normalize( vOutputDirection );
				vec2 uv = equirectUv( outputDirection );

				gl_FragColor = vec4( texture2D ( envMap, uv ).rgb, 1.0 );

			}
		`,blending:ci,depthTest:!1,depthWrite:!1})}function Su(){return new pi({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:tc(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:ci,depthTest:!1,depthWrite:!1})}function tc(){return`

		precision mediump float;
		precision mediump int;

		attribute float faceIndex;

		varying vec3 vOutputDirection;

		// RH coordinate system; PMREM face-indexing convention
		vec3 getDirection( vec2 uv, float face ) {

			uv = 2.0 * uv - 1.0;

			vec3 direction = vec3( uv, 1.0 );

			if ( face == 0.0 ) {

				direction = direction.zyx; // ( 1, v, u ) pos x

			} else if ( face == 1.0 ) {

				direction = direction.xzy;
				direction.xz *= -1.0; // ( -u, 1, -v ) pos y

			} else if ( face == 2.0 ) {

				direction.x *= -1.0; // ( -u, v, 1 ) pos z

			} else if ( face == 3.0 ) {

				direction = direction.zyx;
				direction.xz *= -1.0; // ( -1, v, -u ) neg x

			} else if ( face == 4.0 ) {

				direction = direction.xzy;
				direction.xy *= -1.0; // ( -u, -1, v ) neg y

			} else if ( face == 5.0 ) {

				direction.z *= -1.0; // ( u, v, -1 ) neg z

			}

			return direction;

		}

		void main() {

			vOutputDirection = getDirection( uv, faceIndex );
			gl_Position = vec4( position, 1.0 );

		}
	`}function o_(n){let t=new WeakMap,e=null;function i(o){if(o&&o.isTexture){const l=o.mapping,c=l===qo||l===Yo,h=l===Pr||l===Lr;if(c||h){let f=t.get(o);const u=f!==void 0?f.texture.pmremVersion:0;if(o.isRenderTargetTexture&&o.pmremVersion!==u)return e===null&&(e=new xu(n)),f=c?e.fromEquirectangular(o,f):e.fromCubemap(o,f),f.texture.pmremVersion=o.pmremVersion,t.set(o,f),f.texture;if(f!==void 0)return f.texture;{const d=o.image;return c&&d&&d.height>0||h&&d&&r(d)?(e===null&&(e=new xu(n)),f=c?e.fromEquirectangular(o):e.fromCubemap(o),f.texture.pmremVersion=o.pmremVersion,t.set(o,f),o.addEventListener("dispose",s),f.texture):null}}}return o}function r(o){let l=0;const c=6;for(let h=0;h<c;h++)o[h]!==void 0&&l++;return l===c}function s(o){const l=o.target;l.removeEventListener("dispose",s);const c=t.get(l);c!==void 0&&(t.delete(l),c.dispose())}function a(){t=new WeakMap,e!==null&&(e.dispose(),e=null)}return{get:i,dispose:a}}function l_(n){const t={};function e(i){if(t[i]!==void 0)return t[i];let r;switch(i){case"WEBGL_depth_texture":r=n.getExtension("WEBGL_depth_texture")||n.getExtension("MOZ_WEBGL_depth_texture")||n.getExtension("WEBKIT_WEBGL_depth_texture");break;case"EXT_texture_filter_anisotropic":r=n.getExtension("EXT_texture_filter_anisotropic")||n.getExtension("MOZ_EXT_texture_filter_anisotropic")||n.getExtension("WEBKIT_EXT_texture_filter_anisotropic");break;case"WEBGL_compressed_texture_s3tc":r=n.getExtension("WEBGL_compressed_texture_s3tc")||n.getExtension("MOZ_WEBGL_compressed_texture_s3tc")||n.getExtension("WEBKIT_WEBGL_compressed_texture_s3tc");break;case"WEBGL_compressed_texture_pvrtc":r=n.getExtension("WEBGL_compressed_texture_pvrtc")||n.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc");break;default:r=n.getExtension(i)}return t[i]=r,r}return{has:function(i){return e(i)!==null},init:function(){e("EXT_color_buffer_float"),e("WEBGL_clip_cull_distance"),e("OES_texture_float_linear"),e("EXT_color_buffer_half_float"),e("WEBGL_multisampled_render_to_texture"),e("WEBGL_render_shared_exponent")},get:function(i){const r=e(i);return r===null&&mr("THREE.WebGLRenderer: "+i+" extension not supported."),r}}}function c_(n,t,e,i){const r={},s=new WeakMap;function a(f){const u=f.target;u.index!==null&&t.remove(u.index);for(const g in u.attributes)t.remove(u.attributes[g]);u.removeEventListener("dispose",a),delete r[u.id];const d=s.get(u);d&&(t.remove(d),s.delete(u)),i.releaseStatesOfGeometry(u),u.isInstancedBufferGeometry===!0&&delete u._maxInstanceCount,e.memory.geometries--}function o(f,u){return r[u.id]===!0||(u.addEventListener("dispose",a),r[u.id]=!0,e.memory.geometries++),u}function l(f){const u=f.attributes;for(const d in u)t.update(u[d],n.ARRAY_BUFFER)}function c(f){const u=[],d=f.index,g=f.attributes.position;let _=0;if(d!==null){const b=d.array;_=d.version;for(let E=0,S=b.length;E<S;E+=3){const D=b[E+0],C=b[E+1],A=b[E+2];u.push(D,C,C,A,A,D)}}else if(g!==void 0){const b=g.array;_=g.version;for(let E=0,S=b.length/3-1;E<S;E+=3){const D=E+0,C=E+1,A=E+2;u.push(D,C,C,A,A,D)}}else return;const m=new(Sh(u)?Ch:wh)(u,1);m.version=_;const p=s.get(f);p&&t.remove(p),s.set(f,m)}function h(f){const u=s.get(f);if(u){const d=f.index;d!==null&&u.version<d.version&&c(f)}else c(f);return s.get(f)}return{get:o,update:l,getWireframeAttribute:h}}function u_(n,t,e){let i;function r(u){i=u}let s,a;function o(u){s=u.type,a=u.bytesPerElement}function l(u,d){n.drawElements(i,d,s,u*a),e.update(d,i,1)}function c(u,d,g){g!==0&&(n.drawElementsInstanced(i,d,s,u*a,g),e.update(d,i,g))}function h(u,d,g){if(g===0)return;t.get("WEBGL_multi_draw").multiDrawElementsWEBGL(i,d,0,s,u,0,g);let m=0;for(let p=0;p<g;p++)m+=d[p];e.update(m,i,1)}function f(u,d,g,_){if(g===0)return;const m=t.get("WEBGL_multi_draw");if(m===null)for(let p=0;p<u.length;p++)c(u[p]/a,d[p],_[p]);else{m.multiDrawElementsInstancedWEBGL(i,d,0,s,u,0,_,0,g);let p=0;for(let b=0;b<g;b++)p+=d[b]*_[b];e.update(p,i,1)}}this.setMode=r,this.setIndex=o,this.render=l,this.renderInstances=c,this.renderMultiDraw=h,this.renderMultiDrawInstances=f}function h_(n){const t={geometries:0,textures:0},e={frame:0,calls:0,triangles:0,points:0,lines:0};function i(s,a,o){switch(e.calls++,a){case n.TRIANGLES:e.triangles+=o*(s/3);break;case n.LINES:e.lines+=o*(s/2);break;case n.LINE_STRIP:e.lines+=o*(s-1);break;case n.LINE_LOOP:e.lines+=o*s;break;case n.POINTS:e.points+=o*s;break;default:console.error("THREE.WebGLInfo: Unknown draw mode:",a);break}}function r(){e.calls=0,e.triangles=0,e.points=0,e.lines=0}return{memory:t,render:e,programs:null,autoReset:!0,reset:r,update:i}}function f_(n,t,e){const i=new WeakMap,r=new he;function s(a,o,l){const c=a.morphTargetInfluences,h=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,f=h!==void 0?h.length:0;let u=i.get(o);if(u===void 0||u.count!==f){let y=function(){A.dispose(),i.delete(o),o.removeEventListener("dispose",y)};u!==void 0&&u.texture.dispose();const d=o.morphAttributes.position!==void 0,g=o.morphAttributes.normal!==void 0,_=o.morphAttributes.color!==void 0,m=o.morphAttributes.position||[],p=o.morphAttributes.normal||[],b=o.morphAttributes.color||[];let E=0;d===!0&&(E=1),g===!0&&(E=2),_===!0&&(E=3);let S=o.attributes.position.count*E,D=1;S>t.maxTextureSize&&(D=Math.ceil(S/t.maxTextureSize),S=t.maxTextureSize);const C=new Float32Array(S*D*4*f),A=new Ah(C,S,D,f);A.type=zn,A.needsUpdate=!0;const w=E*4;for(let v=0;v<f;v++){const R=m[v],F=p[v],N=b[v],G=S*D*4*v;for(let K=0;K<R.count;K++){const W=K*w;d===!0&&(r.fromBufferAttribute(R,K),C[G+W+0]=r.x,C[G+W+1]=r.y,C[G+W+2]=r.z,C[G+W+3]=0),g===!0&&(r.fromBufferAttribute(F,K),C[G+W+4]=r.x,C[G+W+5]=r.y,C[G+W+6]=r.z,C[G+W+7]=0),_===!0&&(r.fromBufferAttribute(N,K),C[G+W+8]=r.x,C[G+W+9]=r.y,C[G+W+10]=r.z,C[G+W+11]=N.itemSize===4?r.w:1)}}u={count:f,texture:A,size:new Mt(S,D)},i.set(o,u),o.addEventListener("dispose",y)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)l.getUniforms().setValue(n,"morphTexture",a.morphTexture,e);else{let d=0;for(let _=0;_<c.length;_++)d+=c[_];const g=o.morphTargetsRelative?1:1-d;l.getUniforms().setValue(n,"morphTargetBaseInfluence",g),l.getUniforms().setValue(n,"morphTargetInfluences",c)}l.getUniforms().setValue(n,"morphTargetsTexture",u.texture,e),l.getUniforms().setValue(n,"morphTargetsTextureSize",u.size)}return{update:s}}function d_(n,t,e,i){let r=new WeakMap;function s(l){const c=i.render.frame,h=l.geometry,f=t.get(l,h);if(r.get(f)!==c&&(t.update(f),r.set(f,c)),l.isInstancedMesh&&(l.hasEventListener("dispose",o)===!1&&l.addEventListener("dispose",o),r.get(l)!==c&&(e.update(l.instanceMatrix,n.ARRAY_BUFFER),l.instanceColor!==null&&e.update(l.instanceColor,n.ARRAY_BUFFER),r.set(l,c))),l.isSkinnedMesh){const u=l.skeleton;r.get(u)!==c&&(u.update(),r.set(u,c))}return f}function a(){r=new WeakMap}function o(l){const c=l.target;c.removeEventListener("dispose",o),e.remove(c.instanceMatrix),c.instanceColor!==null&&e.remove(c.instanceColor)}return{update:s,dispose:a}}const Yh=new Te,Eu=new Bh(1,1),$h=new Ah,Zh=new hp,Jh=new Ph,Au=[],bu=[],Tu=new Float32Array(16),wu=new Float32Array(9),Cu=new Float32Array(4);function Or(n,t,e){const i=n[0];if(i<=0||i>0)return n;const r=t*e;let s=Au[r];if(s===void 0&&(s=new Float32Array(r),Au[r]=s),t!==0){i.toArray(s,0);for(let a=1,o=0;a!==t;++a)o+=e,n[a].toArray(s,o)}return s}function Me(n,t){if(n.length!==t.length)return!1;for(let e=0,i=n.length;e<i;e++)if(n[e]!==t[e])return!1;return!0}function Se(n,t){for(let e=0,i=t.length;e<i;e++)n[e]=t[e]}function Wa(n,t){let e=bu[t];e===void 0&&(e=new Int32Array(t),bu[t]=e);for(let i=0;i!==t;++i)e[i]=n.allocateTextureUnit();return e}function p_(n,t){const e=this.cache;e[0]!==t&&(n.uniform1f(this.addr,t),e[0]=t)}function m_(n,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(n.uniform2f(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Me(e,t))return;n.uniform2fv(this.addr,t),Se(e,t)}}function g_(n,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(n.uniform3f(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else if(t.r!==void 0)(e[0]!==t.r||e[1]!==t.g||e[2]!==t.b)&&(n.uniform3f(this.addr,t.r,t.g,t.b),e[0]=t.r,e[1]=t.g,e[2]=t.b);else{if(Me(e,t))return;n.uniform3fv(this.addr,t),Se(e,t)}}function __(n,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(n.uniform4f(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Me(e,t))return;n.uniform4fv(this.addr,t),Se(e,t)}}function v_(n,t){const e=this.cache,i=t.elements;if(i===void 0){if(Me(e,t))return;n.uniformMatrix2fv(this.addr,!1,t),Se(e,t)}else{if(Me(e,i))return;Cu.set(i),n.uniformMatrix2fv(this.addr,!1,Cu),Se(e,i)}}function x_(n,t){const e=this.cache,i=t.elements;if(i===void 0){if(Me(e,t))return;n.uniformMatrix3fv(this.addr,!1,t),Se(e,t)}else{if(Me(e,i))return;wu.set(i),n.uniformMatrix3fv(this.addr,!1,wu),Se(e,i)}}function y_(n,t){const e=this.cache,i=t.elements;if(i===void 0){if(Me(e,t))return;n.uniformMatrix4fv(this.addr,!1,t),Se(e,t)}else{if(Me(e,i))return;Tu.set(i),n.uniformMatrix4fv(this.addr,!1,Tu),Se(e,i)}}function M_(n,t){const e=this.cache;e[0]!==t&&(n.uniform1i(this.addr,t),e[0]=t)}function S_(n,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(n.uniform2i(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Me(e,t))return;n.uniform2iv(this.addr,t),Se(e,t)}}function E_(n,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(n.uniform3i(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Me(e,t))return;n.uniform3iv(this.addr,t),Se(e,t)}}function A_(n,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(n.uniform4i(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Me(e,t))return;n.uniform4iv(this.addr,t),Se(e,t)}}function b_(n,t){const e=this.cache;e[0]!==t&&(n.uniform1ui(this.addr,t),e[0]=t)}function T_(n,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(n.uniform2ui(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Me(e,t))return;n.uniform2uiv(this.addr,t),Se(e,t)}}function w_(n,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(n.uniform3ui(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Me(e,t))return;n.uniform3uiv(this.addr,t),Se(e,t)}}function C_(n,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(n.uniform4ui(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Me(e,t))return;n.uniform4uiv(this.addr,t),Se(e,t)}}function R_(n,t,e){const i=this.cache,r=e.allocateTextureUnit();i[0]!==r&&(n.uniform1i(this.addr,r),i[0]=r);let s;this.type===n.SAMPLER_2D_SHADOW?(Eu.compareFunction=Mh,s=Eu):s=Yh,e.setTexture2D(t||s,r)}function D_(n,t,e){const i=this.cache,r=e.allocateTextureUnit();i[0]!==r&&(n.uniform1i(this.addr,r),i[0]=r),e.setTexture3D(t||Zh,r)}function P_(n,t,e){const i=this.cache,r=e.allocateTextureUnit();i[0]!==r&&(n.uniform1i(this.addr,r),i[0]=r),e.setTextureCube(t||Jh,r)}function L_(n,t,e){const i=this.cache,r=e.allocateTextureUnit();i[0]!==r&&(n.uniform1i(this.addr,r),i[0]=r),e.setTexture2DArray(t||$h,r)}function F_(n){switch(n){case 5126:return p_;case 35664:return m_;case 35665:return g_;case 35666:return __;case 35674:return v_;case 35675:return x_;case 35676:return y_;case 5124:case 35670:return M_;case 35667:case 35671:return S_;case 35668:case 35672:return E_;case 35669:case 35673:return A_;case 5125:return b_;case 36294:return T_;case 36295:return w_;case 36296:return C_;case 35678:case 36198:case 36298:case 36306:case 35682:return R_;case 35679:case 36299:case 36307:return D_;case 35680:case 36300:case 36308:case 36293:return P_;case 36289:case 36303:case 36311:case 36292:return L_}}function I_(n,t){n.uniform1fv(this.addr,t)}function U_(n,t){const e=Or(t,this.size,2);n.uniform2fv(this.addr,e)}function N_(n,t){const e=Or(t,this.size,3);n.uniform3fv(this.addr,e)}function B_(n,t){const e=Or(t,this.size,4);n.uniform4fv(this.addr,e)}function O_(n,t){const e=Or(t,this.size,4);n.uniformMatrix2fv(this.addr,!1,e)}function z_(n,t){const e=Or(t,this.size,9);n.uniformMatrix3fv(this.addr,!1,e)}function k_(n,t){const e=Or(t,this.size,16);n.uniformMatrix4fv(this.addr,!1,e)}function H_(n,t){n.uniform1iv(this.addr,t)}function V_(n,t){n.uniform2iv(this.addr,t)}function G_(n,t){n.uniform3iv(this.addr,t)}function W_(n,t){n.uniform4iv(this.addr,t)}function X_(n,t){n.uniform1uiv(this.addr,t)}function q_(n,t){n.uniform2uiv(this.addr,t)}function Y_(n,t){n.uniform3uiv(this.addr,t)}function $_(n,t){n.uniform4uiv(this.addr,t)}function Z_(n,t,e){const i=this.cache,r=t.length,s=Wa(e,r);Me(i,s)||(n.uniform1iv(this.addr,s),Se(i,s));for(let a=0;a!==r;++a)e.setTexture2D(t[a]||Yh,s[a])}function J_(n,t,e){const i=this.cache,r=t.length,s=Wa(e,r);Me(i,s)||(n.uniform1iv(this.addr,s),Se(i,s));for(let a=0;a!==r;++a)e.setTexture3D(t[a]||Zh,s[a])}function K_(n,t,e){const i=this.cache,r=t.length,s=Wa(e,r);Me(i,s)||(n.uniform1iv(this.addr,s),Se(i,s));for(let a=0;a!==r;++a)e.setTextureCube(t[a]||Jh,s[a])}function j_(n,t,e){const i=this.cache,r=t.length,s=Wa(e,r);Me(i,s)||(n.uniform1iv(this.addr,s),Se(i,s));for(let a=0;a!==r;++a)e.setTexture2DArray(t[a]||$h,s[a])}function Q_(n){switch(n){case 5126:return I_;case 35664:return U_;case 35665:return N_;case 35666:return B_;case 35674:return O_;case 35675:return z_;case 35676:return k_;case 5124:case 35670:return H_;case 35667:case 35671:return V_;case 35668:case 35672:return G_;case 35669:case 35673:return W_;case 5125:return X_;case 36294:return q_;case 36295:return Y_;case 36296:return $_;case 35678:case 36198:case 36298:case 36306:case 35682:return Z_;case 35679:case 36299:case 36307:return J_;case 35680:case 36300:case 36308:case 36293:return K_;case 36289:case 36303:case 36311:case 36292:return j_}}class tv{constructor(t,e,i){this.id=t,this.addr=i,this.cache=[],this.type=e.type,this.setValue=F_(e.type)}}class ev{constructor(t,e,i){this.id=t,this.addr=i,this.cache=[],this.type=e.type,this.size=e.size,this.setValue=Q_(e.type)}}class nv{constructor(t){this.id=t,this.seq=[],this.map={}}setValue(t,e,i){const r=this.seq;for(let s=0,a=r.length;s!==a;++s){const o=r[s];o.setValue(t,e[o.id],i)}}}const Do=/(\w+)(\])?(\[|\.)?/g;function Ru(n,t){n.seq.push(t),n.map[t.id]=t}function iv(n,t,e){const i=n.name,r=i.length;for(Do.lastIndex=0;;){const s=Do.exec(i),a=Do.lastIndex;let o=s[1];const l=s[2]==="]",c=s[3];if(l&&(o=o|0),c===void 0||c==="["&&a+2===r){Ru(e,c===void 0?new tv(o,n,t):new ev(o,n,t));break}else{let f=e.map[o];f===void 0&&(f=new nv(o),Ru(e,f)),e=f}}}class Aa{constructor(t,e){this.seq=[],this.map={};const i=t.getProgramParameter(e,t.ACTIVE_UNIFORMS);for(let r=0;r<i;++r){const s=t.getActiveUniform(e,r),a=t.getUniformLocation(e,s.name);iv(s,a,this)}}setValue(t,e,i,r){const s=this.map[e];s!==void 0&&s.setValue(t,i,r)}setOptional(t,e,i){const r=e[i];r!==void 0&&this.setValue(t,i,r)}static upload(t,e,i,r){for(let s=0,a=e.length;s!==a;++s){const o=e[s],l=i[o.id];l.needsUpdate!==!1&&o.setValue(t,l.value,r)}}static seqWithValue(t,e){const i=[];for(let r=0,s=t.length;r!==s;++r){const a=t[r];a.id in e&&i.push(a)}return i}}function Du(n,t,e){const i=n.createShader(t);return n.shaderSource(i,e),n.compileShader(i),i}const rv=37297;let sv=0;function av(n,t){const e=n.split(`
`),i=[],r=Math.max(t-6,0),s=Math.min(t+6,e.length);for(let a=r;a<s;a++){const o=a+1;i.push(`${o===t?">":" "} ${o}: ${e[a]}`)}return i.join(`
`)}const Pu=new Ot;function ov(n){Qt._getMatrix(Pu,Qt.workingColorSpace,n);const t=`mat3( ${Pu.elements.map(e=>e.toFixed(4))} )`;switch(Qt.getTransfer(n)){case Ra:return[t,"LinearTransferOETF"];case le:return[t,"sRGBTransferOETF"];default:return console.warn("THREE.WebGLProgram: Unsupported color space: ",n),[t,"LinearTransferOETF"]}}function Lu(n,t,e){const i=n.getShaderParameter(t,n.COMPILE_STATUS),r=n.getShaderInfoLog(t).trim();if(i&&r==="")return"";const s=/ERROR: 0:(\d+)/.exec(r);if(s){const a=parseInt(s[1]);return e.toUpperCase()+`

`+r+`

`+av(n.getShaderSource(t),a)}else return r}function lv(n,t){const e=ov(t);return[`vec4 ${n}( vec4 value ) {`,`	return ${e[1]}( vec4( value.rgb * ${e[0]}, value.a ) );`,"}"].join(`
`)}function cv(n,t){let e;switch(t){case Md:e="Linear";break;case Sd:e="Reinhard";break;case Ed:e="Cineon";break;case Ad:e="ACESFilmic";break;case Td:e="AgX";break;case wd:e="Neutral";break;case bd:e="Custom";break;default:console.warn("THREE.WebGLProgram: Unsupported toneMapping:",t),e="Linear"}return"vec3 "+n+"( vec3 color ) { return "+e+"ToneMapping( color ); }"}const fa=new U;function uv(){Qt.getLuminanceCoefficients(fa);const n=fa.x.toFixed(4),t=fa.y.toFixed(4),e=fa.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${n}, ${t}, ${e} );`,"	return dot( weights, rgb );","}"].join(`
`)}function hv(n){return[n.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",n.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(Kr).join(`
`)}function fv(n){const t=[];for(const e in n){const i=n[e];i!==!1&&t.push("#define "+e+" "+i)}return t.join(`
`)}function dv(n,t){const e={},i=n.getProgramParameter(t,n.ACTIVE_ATTRIBUTES);for(let r=0;r<i;r++){const s=n.getActiveAttrib(t,r),a=s.name;let o=1;s.type===n.FLOAT_MAT2&&(o=2),s.type===n.FLOAT_MAT3&&(o=3),s.type===n.FLOAT_MAT4&&(o=4),e[a]={type:s.type,location:n.getAttribLocation(t,a),locationSize:o}}return e}function Kr(n){return n!==""}function Fu(n,t){const e=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return n.replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,e).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows)}function Iu(n,t){return n.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}const pv=/^[ \t]*#include +<([\w\d./]+)>/gm;function Cl(n){return n.replace(pv,gv)}const mv=new Map;function gv(n,t){let e=Vt[t];if(e===void 0){const i=mv.get(t);if(i!==void 0)e=Vt[i],console.warn('THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',t,i);else throw new Error("Can not resolve #include <"+t+">")}return Cl(e)}const _v=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function Uu(n){return n.replace(_v,vv)}function vv(n,t,e,i){let r="";for(let s=parseInt(t);s<parseInt(e);s++)r+=i.replace(/\[\s*i\s*\]/g,"[ "+s+" ]").replace(/UNROLLED_LOOP_INDEX/g,s);return r}function Nu(n){let t=`precision ${n.precision} float;
	precision ${n.precision} int;
	precision ${n.precision} sampler2D;
	precision ${n.precision} samplerCube;
	precision ${n.precision} sampler3D;
	precision ${n.precision} sampler2DArray;
	precision ${n.precision} sampler2DShadow;
	precision ${n.precision} samplerCubeShadow;
	precision ${n.precision} sampler2DArrayShadow;
	precision ${n.precision} isampler2D;
	precision ${n.precision} isampler3D;
	precision ${n.precision} isamplerCube;
	precision ${n.precision} isampler2DArray;
	precision ${n.precision} usampler2D;
	precision ${n.precision} usampler3D;
	precision ${n.precision} usamplerCube;
	precision ${n.precision} usampler2DArray;
	`;return n.precision==="highp"?t+=`
#define HIGH_PRECISION`:n.precision==="mediump"?t+=`
#define MEDIUM_PRECISION`:n.precision==="lowp"&&(t+=`
#define LOW_PRECISION`),t}function xv(n){let t="SHADOWMAP_TYPE_BASIC";return n.shadowMapType===lh?t="SHADOWMAP_TYPE_PCF":n.shadowMapType===td?t="SHADOWMAP_TYPE_PCF_SOFT":n.shadowMapType===Bn&&(t="SHADOWMAP_TYPE_VSM"),t}function yv(n){let t="ENVMAP_TYPE_CUBE";if(n.envMap)switch(n.envMapMode){case Pr:case Lr:t="ENVMAP_TYPE_CUBE";break;case za:t="ENVMAP_TYPE_CUBE_UV";break}return t}function Mv(n){let t="ENVMAP_MODE_REFLECTION";if(n.envMap)switch(n.envMapMode){case Lr:t="ENVMAP_MODE_REFRACTION";break}return t}function Sv(n){let t="ENVMAP_BLENDING_NONE";if(n.envMap)switch(n.combine){case ch:t="ENVMAP_BLENDING_MULTIPLY";break;case xd:t="ENVMAP_BLENDING_MIX";break;case yd:t="ENVMAP_BLENDING_ADD";break}return t}function Ev(n){const t=n.envMapCubeUVHeight;if(t===null)return null;const e=Math.log2(t)-2,i=1/t;return{texelWidth:1/(3*Math.max(Math.pow(2,e),112)),texelHeight:i,maxMip:e}}function Av(n,t,e,i){const r=n.getContext(),s=e.defines;let a=e.vertexShader,o=e.fragmentShader;const l=xv(e),c=yv(e),h=Mv(e),f=Sv(e),u=Ev(e),d=hv(e),g=fv(s),_=r.createProgram();let m,p,b=e.glslVersion?"#version "+e.glslVersion+`
`:"";e.isRawShaderMaterial?(m=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g].filter(Kr).join(`
`),m.length>0&&(m+=`
`),p=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g].filter(Kr).join(`
`),p.length>0&&(p+=`
`)):(m=[Nu(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g,e.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",e.batching?"#define USE_BATCHING":"",e.batchingColor?"#define USE_BATCHING_COLOR":"",e.instancing?"#define USE_INSTANCING":"",e.instancingColor?"#define USE_INSTANCING_COLOR":"",e.instancingMorph?"#define USE_INSTANCING_MORPH":"",e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+h:"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.displacementMap?"#define USE_DISPLACEMENTMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.mapUv?"#define MAP_UV "+e.mapUv:"",e.alphaMapUv?"#define ALPHAMAP_UV "+e.alphaMapUv:"",e.lightMapUv?"#define LIGHTMAP_UV "+e.lightMapUv:"",e.aoMapUv?"#define AOMAP_UV "+e.aoMapUv:"",e.emissiveMapUv?"#define EMISSIVEMAP_UV "+e.emissiveMapUv:"",e.bumpMapUv?"#define BUMPMAP_UV "+e.bumpMapUv:"",e.normalMapUv?"#define NORMALMAP_UV "+e.normalMapUv:"",e.displacementMapUv?"#define DISPLACEMENTMAP_UV "+e.displacementMapUv:"",e.metalnessMapUv?"#define METALNESSMAP_UV "+e.metalnessMapUv:"",e.roughnessMapUv?"#define ROUGHNESSMAP_UV "+e.roughnessMapUv:"",e.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+e.anisotropyMapUv:"",e.clearcoatMapUv?"#define CLEARCOATMAP_UV "+e.clearcoatMapUv:"",e.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+e.clearcoatNormalMapUv:"",e.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+e.clearcoatRoughnessMapUv:"",e.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+e.iridescenceMapUv:"",e.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+e.iridescenceThicknessMapUv:"",e.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+e.sheenColorMapUv:"",e.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+e.sheenRoughnessMapUv:"",e.specularMapUv?"#define SPECULARMAP_UV "+e.specularMapUv:"",e.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+e.specularColorMapUv:"",e.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+e.specularIntensityMapUv:"",e.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+e.transmissionMapUv:"",e.thicknessMapUv?"#define THICKNESSMAP_UV "+e.thicknessMapUv:"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.flatShading?"#define FLAT_SHADED":"",e.skinning?"#define USE_SKINNING":"",e.morphTargets?"#define USE_MORPHTARGETS":"",e.morphNormals&&e.flatShading===!1?"#define USE_MORPHNORMALS":"",e.morphColors?"#define USE_MORPHCOLORS":"",e.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+e.morphTextureStride:"",e.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+e.morphTargetsCount:"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.sizeAttenuation?"#define USE_SIZEATTENUATION":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",e.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(Kr).join(`
`),p=[Nu(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g,e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",e.map?"#define USE_MAP":"",e.matcap?"#define USE_MATCAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+c:"",e.envMap?"#define "+h:"",e.envMap?"#define "+f:"",u?"#define CUBEUV_TEXEL_WIDTH "+u.texelWidth:"",u?"#define CUBEUV_TEXEL_HEIGHT "+u.texelHeight:"",u?"#define CUBEUV_MAX_MIP "+u.maxMip+".0":"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoat?"#define USE_CLEARCOAT":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.dispersion?"#define USE_DISPERSION":"",e.iridescence?"#define USE_IRIDESCENCE":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaTest?"#define USE_ALPHATEST":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.sheen?"#define USE_SHEEN":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors||e.instancingColor||e.batchingColor?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.gradientMap?"#define USE_GRADIENTMAP":"",e.flatShading?"#define FLAT_SHADED":"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",e.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",e.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",e.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",e.toneMapping!==ui?"#define TONE_MAPPING":"",e.toneMapping!==ui?Vt.tonemapping_pars_fragment:"",e.toneMapping!==ui?cv("toneMapping",e.toneMapping):"",e.dithering?"#define DITHERING":"",e.opaque?"#define OPAQUE":"",Vt.colorspace_pars_fragment,lv("linearToOutputTexel",e.outputColorSpace),uv(),e.useDepthPacking?"#define DEPTH_PACKING "+e.depthPacking:"",`
`].filter(Kr).join(`
`)),a=Cl(a),a=Fu(a,e),a=Iu(a,e),o=Cl(o),o=Fu(o,e),o=Iu(o,e),a=Uu(a),o=Uu(o),e.isRawShaderMaterial!==!0&&(b=`#version 300 es
`,m=[d,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+m,p=["#define varying in",e.glslVersion===Lc?"":"layout(location = 0) out highp vec4 pc_fragColor;",e.glslVersion===Lc?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+p);const E=b+m+a,S=b+p+o,D=Du(r,r.VERTEX_SHADER,E),C=Du(r,r.FRAGMENT_SHADER,S);r.attachShader(_,D),r.attachShader(_,C),e.index0AttributeName!==void 0?r.bindAttribLocation(_,0,e.index0AttributeName):e.morphTargets===!0&&r.bindAttribLocation(_,0,"position"),r.linkProgram(_);function A(R){if(n.debug.checkShaderErrors){const F=r.getProgramInfoLog(_).trim(),N=r.getShaderInfoLog(D).trim(),G=r.getShaderInfoLog(C).trim();let K=!0,W=!0;if(r.getProgramParameter(_,r.LINK_STATUS)===!1)if(K=!1,typeof n.debug.onShaderError=="function")n.debug.onShaderError(r,_,D,C);else{const Q=Lu(r,D,"vertex"),k=Lu(r,C,"fragment");console.error("THREE.WebGLProgram: Shader Error "+r.getError()+" - VALIDATE_STATUS "+r.getProgramParameter(_,r.VALIDATE_STATUS)+`

Material Name: `+R.name+`
Material Type: `+R.type+`

Program Info Log: `+F+`
`+Q+`
`+k)}else F!==""?console.warn("THREE.WebGLProgram: Program Info Log:",F):(N===""||G==="")&&(W=!1);W&&(R.diagnostics={runnable:K,programLog:F,vertexShader:{log:N,prefix:m},fragmentShader:{log:G,prefix:p}})}r.deleteShader(D),r.deleteShader(C),w=new Aa(r,_),y=dv(r,_)}let w;this.getUniforms=function(){return w===void 0&&A(this),w};let y;this.getAttributes=function(){return y===void 0&&A(this),y};let v=e.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return v===!1&&(v=r.getProgramParameter(_,rv)),v},this.destroy=function(){i.releaseStatesOfProgram(this),r.deleteProgram(_),this.program=void 0},this.type=e.shaderType,this.name=e.shaderName,this.id=sv++,this.cacheKey=t,this.usedTimes=1,this.program=_,this.vertexShader=D,this.fragmentShader=C,this}let bv=0;class Tv{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(t){const e=t.vertexShader,i=t.fragmentShader,r=this._getShaderStage(e),s=this._getShaderStage(i),a=this._getShaderCacheForMaterial(t);return a.has(r)===!1&&(a.add(r),r.usedTimes++),a.has(s)===!1&&(a.add(s),s.usedTimes++),this}remove(t){const e=this.materialCache.get(t);for(const i of e)i.usedTimes--,i.usedTimes===0&&this.shaderCache.delete(i.code);return this.materialCache.delete(t),this}getVertexShaderID(t){return this._getShaderStage(t.vertexShader).id}getFragmentShaderID(t){return this._getShaderStage(t.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(t){const e=this.materialCache;let i=e.get(t);return i===void 0&&(i=new Set,e.set(t,i)),i}_getShaderStage(t){const e=this.shaderCache;let i=e.get(t);return i===void 0&&(i=new wv(t),e.set(t,i)),i}}class wv{constructor(t){this.id=bv++,this.code=t,this.usedTimes=0}}function Cv(n,t,e,i,r,s,a){const o=new Kl,l=new Tv,c=new Set,h=[],f=r.logarithmicDepthBuffer,u=r.vertexTextures;let d=r.precision;const g={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distanceRGBA",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function _(y){return c.add(y),y===0?"uv":`uv${y}`}function m(y,v,R,F,N){const G=F.fog,K=N.geometry,W=y.isMeshStandardMaterial?F.environment:null,Q=(y.isMeshStandardMaterial?e:t).get(y.envMap||W),k=Q&&Q.mapping===za?Q.image.height:null,nt=g[y.type];y.precision!==null&&(d=r.getMaxPrecision(y.precision),d!==y.precision&&console.warn("THREE.WebGLProgram.getParameters:",y.precision,"not supported, using",d,"instead."));const at=K.morphAttributes.position||K.morphAttributes.normal||K.morphAttributes.color,vt=at!==void 0?at.length:0;let Ct=0;K.morphAttributes.position!==void 0&&(Ct=1),K.morphAttributes.normal!==void 0&&(Ct=2),K.morphAttributes.color!==void 0&&(Ct=3);let $t,J,it,dt;if(nt){const re=En[nt];$t=re.vertexShader,J=re.fragmentShader}else $t=y.vertexShader,J=y.fragmentShader,l.update(y),it=l.getVertexShaderID(y),dt=l.getFragmentShaderID(y);const ot=n.getRenderTarget(),Et=n.state.buffers.depth.getReversed(),At=N.isInstancedMesh===!0,It=N.isBatchedMesh===!0,Zt=!!y.map,Nt=!!y.matcap,ae=!!Q,P=!!y.aoMap,Ae=!!y.lightMap,kt=!!y.bumpMap,Gt=!!y.normalMap,bt=!!y.displacementMap,$=!!y.emissiveMap,Y=!!y.metalnessMap,M=!!y.roughnessMap,x=y.anisotropy>0,L=y.clearcoat>0,z=y.dispersion>0,q=y.iridescence>0,V=y.sheen>0,gt=y.transmission>0,rt=x&&!!y.anisotropyMap,lt=L&&!!y.clearcoatMap,Ht=L&&!!y.clearcoatNormalMap,et=L&&!!y.clearcoatRoughnessMap,xt=q&&!!y.iridescenceMap,Tt=q&&!!y.iridescenceThicknessMap,Pt=V&&!!y.sheenColorMap,_t=V&&!!y.sheenRoughnessMap,qt=!!y.specularMap,Ut=!!y.specularColorMap,oe=!!y.specularIntensityMap,I=gt&&!!y.transmissionMap,ut=gt&&!!y.thicknessMap,Z=!!y.gradientMap,tt=!!y.alphaMap,mt=y.alphaTest>0,pt=!!y.alphaHash,Bt=!!y.extensions;let de=ui;y.toneMapped&&(ot===null||ot.isXRRenderTarget===!0)&&(de=n.toneMapping);const we={shaderID:nt,shaderType:y.type,shaderName:y.name,vertexShader:$t,fragmentShader:J,defines:y.defines,customVertexShaderID:it,customFragmentShaderID:dt,isRawShaderMaterial:y.isRawShaderMaterial===!0,glslVersion:y.glslVersion,precision:d,batching:It,batchingColor:It&&N._colorsTexture!==null,instancing:At,instancingColor:At&&N.instanceColor!==null,instancingMorph:At&&N.morphTexture!==null,supportsVertexTextures:u,outputColorSpace:ot===null?n.outputColorSpace:ot.isXRRenderTarget===!0?ot.texture.colorSpace:Ur,alphaToCoverage:!!y.alphaToCoverage,map:Zt,matcap:Nt,envMap:ae,envMapMode:ae&&Q.mapping,envMapCubeUVHeight:k,aoMap:P,lightMap:Ae,bumpMap:kt,normalMap:Gt,displacementMap:u&&bt,emissiveMap:$,normalMapObjectSpace:Gt&&y.normalMapType===Ld,normalMapTangentSpace:Gt&&y.normalMapType===Pd,metalnessMap:Y,roughnessMap:M,anisotropy:x,anisotropyMap:rt,clearcoat:L,clearcoatMap:lt,clearcoatNormalMap:Ht,clearcoatRoughnessMap:et,dispersion:z,iridescence:q,iridescenceMap:xt,iridescenceThicknessMap:Tt,sheen:V,sheenColorMap:Pt,sheenRoughnessMap:_t,specularMap:qt,specularColorMap:Ut,specularIntensityMap:oe,transmission:gt,transmissionMap:I,thicknessMap:ut,gradientMap:Z,opaque:y.transparent===!1&&y.blending===Er&&y.alphaToCoverage===!1,alphaMap:tt,alphaTest:mt,alphaHash:pt,combine:y.combine,mapUv:Zt&&_(y.map.channel),aoMapUv:P&&_(y.aoMap.channel),lightMapUv:Ae&&_(y.lightMap.channel),bumpMapUv:kt&&_(y.bumpMap.channel),normalMapUv:Gt&&_(y.normalMap.channel),displacementMapUv:bt&&_(y.displacementMap.channel),emissiveMapUv:$&&_(y.emissiveMap.channel),metalnessMapUv:Y&&_(y.metalnessMap.channel),roughnessMapUv:M&&_(y.roughnessMap.channel),anisotropyMapUv:rt&&_(y.anisotropyMap.channel),clearcoatMapUv:lt&&_(y.clearcoatMap.channel),clearcoatNormalMapUv:Ht&&_(y.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:et&&_(y.clearcoatRoughnessMap.channel),iridescenceMapUv:xt&&_(y.iridescenceMap.channel),iridescenceThicknessMapUv:Tt&&_(y.iridescenceThicknessMap.channel),sheenColorMapUv:Pt&&_(y.sheenColorMap.channel),sheenRoughnessMapUv:_t&&_(y.sheenRoughnessMap.channel),specularMapUv:qt&&_(y.specularMap.channel),specularColorMapUv:Ut&&_(y.specularColorMap.channel),specularIntensityMapUv:oe&&_(y.specularIntensityMap.channel),transmissionMapUv:I&&_(y.transmissionMap.channel),thicknessMapUv:ut&&_(y.thicknessMap.channel),alphaMapUv:tt&&_(y.alphaMap.channel),vertexTangents:!!K.attributes.tangent&&(Gt||x),vertexColors:y.vertexColors,vertexAlphas:y.vertexColors===!0&&!!K.attributes.color&&K.attributes.color.itemSize===4,pointsUvs:N.isPoints===!0&&!!K.attributes.uv&&(Zt||tt),fog:!!G,useFog:y.fog===!0,fogExp2:!!G&&G.isFogExp2,flatShading:y.flatShading===!0,sizeAttenuation:y.sizeAttenuation===!0,logarithmicDepthBuffer:f,reverseDepthBuffer:Et,skinning:N.isSkinnedMesh===!0,morphTargets:K.morphAttributes.position!==void 0,morphNormals:K.morphAttributes.normal!==void 0,morphColors:K.morphAttributes.color!==void 0,morphTargetsCount:vt,morphTextureStride:Ct,numDirLights:v.directional.length,numPointLights:v.point.length,numSpotLights:v.spot.length,numSpotLightMaps:v.spotLightMap.length,numRectAreaLights:v.rectArea.length,numHemiLights:v.hemi.length,numDirLightShadows:v.directionalShadowMap.length,numPointLightShadows:v.pointShadowMap.length,numSpotLightShadows:v.spotShadowMap.length,numSpotLightShadowsWithMaps:v.numSpotLightShadowsWithMaps,numLightProbes:v.numLightProbes,numClippingPlanes:a.numPlanes,numClipIntersection:a.numIntersection,dithering:y.dithering,shadowMapEnabled:n.shadowMap.enabled&&R.length>0,shadowMapType:n.shadowMap.type,toneMapping:de,decodeVideoTexture:Zt&&y.map.isVideoTexture===!0&&Qt.getTransfer(y.map.colorSpace)===le,decodeVideoTextureEmissive:$&&y.emissiveMap.isVideoTexture===!0&&Qt.getTransfer(y.emissiveMap.colorSpace)===le,premultipliedAlpha:y.premultipliedAlpha,doubleSided:y.side===On,flipSided:y.side===He,useDepthPacking:y.depthPacking>=0,depthPacking:y.depthPacking||0,index0AttributeName:y.index0AttributeName,extensionClipCullDistance:Bt&&y.extensions.clipCullDistance===!0&&i.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(Bt&&y.extensions.multiDraw===!0||It)&&i.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:i.has("KHR_parallel_shader_compile"),customProgramCacheKey:y.customProgramCacheKey()};return we.vertexUv1s=c.has(1),we.vertexUv2s=c.has(2),we.vertexUv3s=c.has(3),c.clear(),we}function p(y){const v=[];if(y.shaderID?v.push(y.shaderID):(v.push(y.customVertexShaderID),v.push(y.customFragmentShaderID)),y.defines!==void 0)for(const R in y.defines)v.push(R),v.push(y.defines[R]);return y.isRawShaderMaterial===!1&&(b(v,y),E(v,y),v.push(n.outputColorSpace)),v.push(y.customProgramCacheKey),v.join()}function b(y,v){y.push(v.precision),y.push(v.outputColorSpace),y.push(v.envMapMode),y.push(v.envMapCubeUVHeight),y.push(v.mapUv),y.push(v.alphaMapUv),y.push(v.lightMapUv),y.push(v.aoMapUv),y.push(v.bumpMapUv),y.push(v.normalMapUv),y.push(v.displacementMapUv),y.push(v.emissiveMapUv),y.push(v.metalnessMapUv),y.push(v.roughnessMapUv),y.push(v.anisotropyMapUv),y.push(v.clearcoatMapUv),y.push(v.clearcoatNormalMapUv),y.push(v.clearcoatRoughnessMapUv),y.push(v.iridescenceMapUv),y.push(v.iridescenceThicknessMapUv),y.push(v.sheenColorMapUv),y.push(v.sheenRoughnessMapUv),y.push(v.specularMapUv),y.push(v.specularColorMapUv),y.push(v.specularIntensityMapUv),y.push(v.transmissionMapUv),y.push(v.thicknessMapUv),y.push(v.combine),y.push(v.fogExp2),y.push(v.sizeAttenuation),y.push(v.morphTargetsCount),y.push(v.morphAttributeCount),y.push(v.numDirLights),y.push(v.numPointLights),y.push(v.numSpotLights),y.push(v.numSpotLightMaps),y.push(v.numHemiLights),y.push(v.numRectAreaLights),y.push(v.numDirLightShadows),y.push(v.numPointLightShadows),y.push(v.numSpotLightShadows),y.push(v.numSpotLightShadowsWithMaps),y.push(v.numLightProbes),y.push(v.shadowMapType),y.push(v.toneMapping),y.push(v.numClippingPlanes),y.push(v.numClipIntersection),y.push(v.depthPacking)}function E(y,v){o.disableAll(),v.supportsVertexTextures&&o.enable(0),v.instancing&&o.enable(1),v.instancingColor&&o.enable(2),v.instancingMorph&&o.enable(3),v.matcap&&o.enable(4),v.envMap&&o.enable(5),v.normalMapObjectSpace&&o.enable(6),v.normalMapTangentSpace&&o.enable(7),v.clearcoat&&o.enable(8),v.iridescence&&o.enable(9),v.alphaTest&&o.enable(10),v.vertexColors&&o.enable(11),v.vertexAlphas&&o.enable(12),v.vertexUv1s&&o.enable(13),v.vertexUv2s&&o.enable(14),v.vertexUv3s&&o.enable(15),v.vertexTangents&&o.enable(16),v.anisotropy&&o.enable(17),v.alphaHash&&o.enable(18),v.batching&&o.enable(19),v.dispersion&&o.enable(20),v.batchingColor&&o.enable(21),y.push(o.mask),o.disableAll(),v.fog&&o.enable(0),v.useFog&&o.enable(1),v.flatShading&&o.enable(2),v.logarithmicDepthBuffer&&o.enable(3),v.reverseDepthBuffer&&o.enable(4),v.skinning&&o.enable(5),v.morphTargets&&o.enable(6),v.morphNormals&&o.enable(7),v.morphColors&&o.enable(8),v.premultipliedAlpha&&o.enable(9),v.shadowMapEnabled&&o.enable(10),v.doubleSided&&o.enable(11),v.flipSided&&o.enable(12),v.useDepthPacking&&o.enable(13),v.dithering&&o.enable(14),v.transmission&&o.enable(15),v.sheen&&o.enable(16),v.opaque&&o.enable(17),v.pointsUvs&&o.enable(18),v.decodeVideoTexture&&o.enable(19),v.decodeVideoTextureEmissive&&o.enable(20),v.alphaToCoverage&&o.enable(21),y.push(o.mask)}function S(y){const v=g[y.type];let R;if(v){const F=En[v];R=Ep.clone(F.uniforms)}else R=y.uniforms;return R}function D(y,v){let R;for(let F=0,N=h.length;F<N;F++){const G=h[F];if(G.cacheKey===v){R=G,++R.usedTimes;break}}return R===void 0&&(R=new Av(n,v,y,s),h.push(R)),R}function C(y){if(--y.usedTimes===0){const v=h.indexOf(y);h[v]=h[h.length-1],h.pop(),y.destroy()}}function A(y){l.remove(y)}function w(){l.dispose()}return{getParameters:m,getProgramCacheKey:p,getUniforms:S,acquireProgram:D,releaseProgram:C,releaseShaderCache:A,programs:h,dispose:w}}function Rv(){let n=new WeakMap;function t(a){return n.has(a)}function e(a){let o=n.get(a);return o===void 0&&(o={},n.set(a,o)),o}function i(a){n.delete(a)}function r(a,o,l){n.get(a)[o]=l}function s(){n=new WeakMap}return{has:t,get:e,remove:i,update:r,dispose:s}}function Dv(n,t){return n.groupOrder!==t.groupOrder?n.groupOrder-t.groupOrder:n.renderOrder!==t.renderOrder?n.renderOrder-t.renderOrder:n.material.id!==t.material.id?n.material.id-t.material.id:n.z!==t.z?n.z-t.z:n.id-t.id}function Bu(n,t){return n.groupOrder!==t.groupOrder?n.groupOrder-t.groupOrder:n.renderOrder!==t.renderOrder?n.renderOrder-t.renderOrder:n.z!==t.z?t.z-n.z:n.id-t.id}function Ou(){const n=[];let t=0;const e=[],i=[],r=[];function s(){t=0,e.length=0,i.length=0,r.length=0}function a(f,u,d,g,_,m){let p=n[t];return p===void 0?(p={id:f.id,object:f,geometry:u,material:d,groupOrder:g,renderOrder:f.renderOrder,z:_,group:m},n[t]=p):(p.id=f.id,p.object=f,p.geometry=u,p.material=d,p.groupOrder=g,p.renderOrder=f.renderOrder,p.z=_,p.group=m),t++,p}function o(f,u,d,g,_,m){const p=a(f,u,d,g,_,m);d.transmission>0?i.push(p):d.transparent===!0?r.push(p):e.push(p)}function l(f,u,d,g,_,m){const p=a(f,u,d,g,_,m);d.transmission>0?i.unshift(p):d.transparent===!0?r.unshift(p):e.unshift(p)}function c(f,u){e.length>1&&e.sort(f||Dv),i.length>1&&i.sort(u||Bu),r.length>1&&r.sort(u||Bu)}function h(){for(let f=t,u=n.length;f<u;f++){const d=n[f];if(d.id===null)break;d.id=null,d.object=null,d.geometry=null,d.material=null,d.group=null}}return{opaque:e,transmissive:i,transparent:r,init:s,push:o,unshift:l,finish:h,sort:c}}function Pv(){let n=new WeakMap;function t(i,r){const s=n.get(i);let a;return s===void 0?(a=new Ou,n.set(i,[a])):r>=s.length?(a=new Ou,s.push(a)):a=s[r],a}function e(){n=new WeakMap}return{get:t,dispose:e}}function Lv(){const n={};return{get:function(t){if(n[t.id]!==void 0)return n[t.id];let e;switch(t.type){case"DirectionalLight":e={direction:new U,color:new ee};break;case"SpotLight":e={position:new U,direction:new U,color:new ee,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":e={position:new U,color:new ee,distance:0,decay:0};break;case"HemisphereLight":e={direction:new U,skyColor:new ee,groundColor:new ee};break;case"RectAreaLight":e={color:new ee,position:new U,halfWidth:new U,halfHeight:new U};break}return n[t.id]=e,e}}}function Fv(){const n={};return{get:function(t){if(n[t.id]!==void 0)return n[t.id];let e;switch(t.type){case"DirectionalLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Mt};break;case"SpotLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Mt};break;case"PointLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Mt,shadowCameraNear:1,shadowCameraFar:1e3};break}return n[t.id]=e,e}}}let Iv=0;function Uv(n,t){return(t.castShadow?2:0)-(n.castShadow?2:0)+(t.map?1:0)-(n.map?1:0)}function Nv(n){const t=new Lv,e=Fv(),i={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let c=0;c<9;c++)i.probe.push(new U);const r=new U,s=new ce,a=new ce;function o(c){let h=0,f=0,u=0;for(let y=0;y<9;y++)i.probe[y].set(0,0,0);let d=0,g=0,_=0,m=0,p=0,b=0,E=0,S=0,D=0,C=0,A=0;c.sort(Uv);for(let y=0,v=c.length;y<v;y++){const R=c[y],F=R.color,N=R.intensity,G=R.distance,K=R.shadow&&R.shadow.map?R.shadow.map.texture:null;if(R.isAmbientLight)h+=F.r*N,f+=F.g*N,u+=F.b*N;else if(R.isLightProbe){for(let W=0;W<9;W++)i.probe[W].addScaledVector(R.sh.coefficients[W],N);A++}else if(R.isDirectionalLight){const W=t.get(R);if(W.color.copy(R.color).multiplyScalar(R.intensity),R.castShadow){const Q=R.shadow,k=e.get(R);k.shadowIntensity=Q.intensity,k.shadowBias=Q.bias,k.shadowNormalBias=Q.normalBias,k.shadowRadius=Q.radius,k.shadowMapSize=Q.mapSize,i.directionalShadow[d]=k,i.directionalShadowMap[d]=K,i.directionalShadowMatrix[d]=R.shadow.matrix,b++}i.directional[d]=W,d++}else if(R.isSpotLight){const W=t.get(R);W.position.setFromMatrixPosition(R.matrixWorld),W.color.copy(F).multiplyScalar(N),W.distance=G,W.coneCos=Math.cos(R.angle),W.penumbraCos=Math.cos(R.angle*(1-R.penumbra)),W.decay=R.decay,i.spot[_]=W;const Q=R.shadow;if(R.map&&(i.spotLightMap[D]=R.map,D++,Q.updateMatrices(R),R.castShadow&&C++),i.spotLightMatrix[_]=Q.matrix,R.castShadow){const k=e.get(R);k.shadowIntensity=Q.intensity,k.shadowBias=Q.bias,k.shadowNormalBias=Q.normalBias,k.shadowRadius=Q.radius,k.shadowMapSize=Q.mapSize,i.spotShadow[_]=k,i.spotShadowMap[_]=K,S++}_++}else if(R.isRectAreaLight){const W=t.get(R);W.color.copy(F).multiplyScalar(N),W.halfWidth.set(R.width*.5,0,0),W.halfHeight.set(0,R.height*.5,0),i.rectArea[m]=W,m++}else if(R.isPointLight){const W=t.get(R);if(W.color.copy(R.color).multiplyScalar(R.intensity),W.distance=R.distance,W.decay=R.decay,R.castShadow){const Q=R.shadow,k=e.get(R);k.shadowIntensity=Q.intensity,k.shadowBias=Q.bias,k.shadowNormalBias=Q.normalBias,k.shadowRadius=Q.radius,k.shadowMapSize=Q.mapSize,k.shadowCameraNear=Q.camera.near,k.shadowCameraFar=Q.camera.far,i.pointShadow[g]=k,i.pointShadowMap[g]=K,i.pointShadowMatrix[g]=R.shadow.matrix,E++}i.point[g]=W,g++}else if(R.isHemisphereLight){const W=t.get(R);W.skyColor.copy(R.color).multiplyScalar(N),W.groundColor.copy(R.groundColor).multiplyScalar(N),i.hemi[p]=W,p++}}m>0&&(n.has("OES_texture_float_linear")===!0?(i.rectAreaLTC1=ct.LTC_FLOAT_1,i.rectAreaLTC2=ct.LTC_FLOAT_2):(i.rectAreaLTC1=ct.LTC_HALF_1,i.rectAreaLTC2=ct.LTC_HALF_2)),i.ambient[0]=h,i.ambient[1]=f,i.ambient[2]=u;const w=i.hash;(w.directionalLength!==d||w.pointLength!==g||w.spotLength!==_||w.rectAreaLength!==m||w.hemiLength!==p||w.numDirectionalShadows!==b||w.numPointShadows!==E||w.numSpotShadows!==S||w.numSpotMaps!==D||w.numLightProbes!==A)&&(i.directional.length=d,i.spot.length=_,i.rectArea.length=m,i.point.length=g,i.hemi.length=p,i.directionalShadow.length=b,i.directionalShadowMap.length=b,i.pointShadow.length=E,i.pointShadowMap.length=E,i.spotShadow.length=S,i.spotShadowMap.length=S,i.directionalShadowMatrix.length=b,i.pointShadowMatrix.length=E,i.spotLightMatrix.length=S+D-C,i.spotLightMap.length=D,i.numSpotLightShadowsWithMaps=C,i.numLightProbes=A,w.directionalLength=d,w.pointLength=g,w.spotLength=_,w.rectAreaLength=m,w.hemiLength=p,w.numDirectionalShadows=b,w.numPointShadows=E,w.numSpotShadows=S,w.numSpotMaps=D,w.numLightProbes=A,i.version=Iv++)}function l(c,h){let f=0,u=0,d=0,g=0,_=0;const m=h.matrixWorldInverse;for(let p=0,b=c.length;p<b;p++){const E=c[p];if(E.isDirectionalLight){const S=i.directional[f];S.direction.setFromMatrixPosition(E.matrixWorld),r.setFromMatrixPosition(E.target.matrixWorld),S.direction.sub(r),S.direction.transformDirection(m),f++}else if(E.isSpotLight){const S=i.spot[d];S.position.setFromMatrixPosition(E.matrixWorld),S.position.applyMatrix4(m),S.direction.setFromMatrixPosition(E.matrixWorld),r.setFromMatrixPosition(E.target.matrixWorld),S.direction.sub(r),S.direction.transformDirection(m),d++}else if(E.isRectAreaLight){const S=i.rectArea[g];S.position.setFromMatrixPosition(E.matrixWorld),S.position.applyMatrix4(m),a.identity(),s.copy(E.matrixWorld),s.premultiply(m),a.extractRotation(s),S.halfWidth.set(E.width*.5,0,0),S.halfHeight.set(0,E.height*.5,0),S.halfWidth.applyMatrix4(a),S.halfHeight.applyMatrix4(a),g++}else if(E.isPointLight){const S=i.point[u];S.position.setFromMatrixPosition(E.matrixWorld),S.position.applyMatrix4(m),u++}else if(E.isHemisphereLight){const S=i.hemi[_];S.direction.setFromMatrixPosition(E.matrixWorld),S.direction.transformDirection(m),_++}}}return{setup:o,setupView:l,state:i}}function zu(n){const t=new Nv(n),e=[],i=[];function r(h){c.camera=h,e.length=0,i.length=0}function s(h){e.push(h)}function a(h){i.push(h)}function o(){t.setup(e)}function l(h){t.setupView(e,h)}const c={lightsArray:e,shadowsArray:i,camera:null,lights:t,transmissionRenderTarget:{}};return{init:r,state:c,setupLights:o,setupLightsView:l,pushLight:s,pushShadow:a}}function Bv(n){let t=new WeakMap;function e(r,s=0){const a=t.get(r);let o;return a===void 0?(o=new zu(n),t.set(r,[o])):s>=a.length?(o=new zu(n),a.push(o)):o=a[s],o}function i(){t=new WeakMap}return{get:e,dispose:i}}const Ov=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,zv=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
#include <packing>
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = unpackRGBATo2Half( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ) );
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = unpackRGBAToDepth( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ) );
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( squared_mean - mean * mean );
	gl_FragColor = pack2HalfToRGBA( vec2( mean, std_dev ) );
}`;function kv(n,t,e){let i=new Ih;const r=new Mt,s=new Mt,a=new he,o=new cm({depthPacking:Dd}),l=new um,c={},h=e.maxTextureSize,f={[di]:He,[He]:di,[On]:On},u=new pi({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new Mt},radius:{value:4}},vertexShader:Ov,fragmentShader:zv}),d=u.clone();d.defines.HORIZONTAL_PASS=1;const g=new je;g.setAttribute("position",new vn(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));const _=new Hn(g,u),m=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=lh;let p=this.type;this.render=function(C,A,w){if(m.enabled===!1||m.autoUpdate===!1&&m.needsUpdate===!1||C.length===0)return;const y=n.getRenderTarget(),v=n.getActiveCubeFace(),R=n.getActiveMipmapLevel(),F=n.state;F.setBlending(ci),F.buffers.color.setClear(1,1,1,1),F.buffers.depth.setTest(!0),F.setScissorTest(!1);const N=p!==Bn&&this.type===Bn,G=p===Bn&&this.type!==Bn;for(let K=0,W=C.length;K<W;K++){const Q=C[K],k=Q.shadow;if(k===void 0){console.warn("THREE.WebGLShadowMap:",Q,"has no shadow.");continue}if(k.autoUpdate===!1&&k.needsUpdate===!1)continue;r.copy(k.mapSize);const nt=k.getFrameExtents();if(r.multiply(nt),s.copy(k.mapSize),(r.x>h||r.y>h)&&(r.x>h&&(s.x=Math.floor(h/nt.x),r.x=s.x*nt.x,k.mapSize.x=s.x),r.y>h&&(s.y=Math.floor(h/nt.y),r.y=s.y*nt.y,k.mapSize.y=s.y)),k.map===null||N===!0||G===!0){const vt=this.type!==Bn?{minFilter:Ze,magFilter:Ze}:{};k.map!==null&&k.map.dispose(),k.map=new Gi(r.x,r.y,vt),k.map.texture.name=Q.name+".shadowMap",k.camera.updateProjectionMatrix()}n.setRenderTarget(k.map),n.clear();const at=k.getViewportCount();for(let vt=0;vt<at;vt++){const Ct=k.getViewport(vt);a.set(s.x*Ct.x,s.y*Ct.y,s.x*Ct.z,s.y*Ct.w),F.viewport(a),k.updateMatrices(Q,vt),i=k.getFrustum(),S(A,w,k.camera,Q,this.type)}k.isPointLightShadow!==!0&&this.type===Bn&&b(k,w),k.needsUpdate=!1}p=this.type,m.needsUpdate=!1,n.setRenderTarget(y,v,R)};function b(C,A){const w=t.update(_);u.defines.VSM_SAMPLES!==C.blurSamples&&(u.defines.VSM_SAMPLES=C.blurSamples,d.defines.VSM_SAMPLES=C.blurSamples,u.needsUpdate=!0,d.needsUpdate=!0),C.mapPass===null&&(C.mapPass=new Gi(r.x,r.y)),u.uniforms.shadow_pass.value=C.map.texture,u.uniforms.resolution.value=C.mapSize,u.uniforms.radius.value=C.radius,n.setRenderTarget(C.mapPass),n.clear(),n.renderBufferDirect(A,null,w,u,_,null),d.uniforms.shadow_pass.value=C.mapPass.texture,d.uniforms.resolution.value=C.mapSize,d.uniforms.radius.value=C.radius,n.setRenderTarget(C.map),n.clear(),n.renderBufferDirect(A,null,w,d,_,null)}function E(C,A,w,y){let v=null;const R=w.isPointLight===!0?C.customDistanceMaterial:C.customDepthMaterial;if(R!==void 0)v=R;else if(v=w.isPointLight===!0?l:o,n.localClippingEnabled&&A.clipShadows===!0&&Array.isArray(A.clippingPlanes)&&A.clippingPlanes.length!==0||A.displacementMap&&A.displacementScale!==0||A.alphaMap&&A.alphaTest>0||A.map&&A.alphaTest>0){const F=v.uuid,N=A.uuid;let G=c[F];G===void 0&&(G={},c[F]=G);let K=G[N];K===void 0&&(K=v.clone(),G[N]=K,A.addEventListener("dispose",D)),v=K}if(v.visible=A.visible,v.wireframe=A.wireframe,y===Bn?v.side=A.shadowSide!==null?A.shadowSide:A.side:v.side=A.shadowSide!==null?A.shadowSide:f[A.side],v.alphaMap=A.alphaMap,v.alphaTest=A.alphaTest,v.map=A.map,v.clipShadows=A.clipShadows,v.clippingPlanes=A.clippingPlanes,v.clipIntersection=A.clipIntersection,v.displacementMap=A.displacementMap,v.displacementScale=A.displacementScale,v.displacementBias=A.displacementBias,v.wireframeLinewidth=A.wireframeLinewidth,v.linewidth=A.linewidth,w.isPointLight===!0&&v.isMeshDistanceMaterial===!0){const F=n.properties.get(v);F.light=w}return v}function S(C,A,w,y,v){if(C.visible===!1)return;if(C.layers.test(A.layers)&&(C.isMesh||C.isLine||C.isPoints)&&(C.castShadow||C.receiveShadow&&v===Bn)&&(!C.frustumCulled||i.intersectsObject(C))){C.modelViewMatrix.multiplyMatrices(w.matrixWorldInverse,C.matrixWorld);const N=t.update(C),G=C.material;if(Array.isArray(G)){const K=N.groups;for(let W=0,Q=K.length;W<Q;W++){const k=K[W],nt=G[k.materialIndex];if(nt&&nt.visible){const at=E(C,nt,y,v);C.onBeforeShadow(n,C,A,w,N,at,k),n.renderBufferDirect(w,null,N,at,C,k),C.onAfterShadow(n,C,A,w,N,at,k)}}}else if(G.visible){const K=E(C,G,y,v);C.onBeforeShadow(n,C,A,w,N,K,null),n.renderBufferDirect(w,null,N,K,C,null),C.onAfterShadow(n,C,A,w,N,K,null)}}const F=C.children;for(let N=0,G=F.length;N<G;N++)S(F[N],A,w,y,v)}function D(C){C.target.removeEventListener("dispose",D);for(const w in c){const y=c[w],v=C.target.uuid;v in y&&(y[v].dispose(),delete y[v])}}}const Hv={[zo]:ko,[Ho]:Wo,[Vo]:Xo,[Dr]:Go,[ko]:zo,[Wo]:Ho,[Xo]:Vo,[Go]:Dr};function Vv(n,t){function e(){let I=!1;const ut=new he;let Z=null;const tt=new he(0,0,0,0);return{setMask:function(mt){Z!==mt&&!I&&(n.colorMask(mt,mt,mt,mt),Z=mt)},setLocked:function(mt){I=mt},setClear:function(mt,pt,Bt,de,we){we===!0&&(mt*=de,pt*=de,Bt*=de),ut.set(mt,pt,Bt,de),tt.equals(ut)===!1&&(n.clearColor(mt,pt,Bt,de),tt.copy(ut))},reset:function(){I=!1,Z=null,tt.set(-1,0,0,0)}}}function i(){let I=!1,ut=!1,Z=null,tt=null,mt=null;return{setReversed:function(pt){if(ut!==pt){const Bt=t.get("EXT_clip_control");ut?Bt.clipControlEXT(Bt.LOWER_LEFT_EXT,Bt.ZERO_TO_ONE_EXT):Bt.clipControlEXT(Bt.LOWER_LEFT_EXT,Bt.NEGATIVE_ONE_TO_ONE_EXT);const de=mt;mt=null,this.setClear(de)}ut=pt},getReversed:function(){return ut},setTest:function(pt){pt?ot(n.DEPTH_TEST):Et(n.DEPTH_TEST)},setMask:function(pt){Z!==pt&&!I&&(n.depthMask(pt),Z=pt)},setFunc:function(pt){if(ut&&(pt=Hv[pt]),tt!==pt){switch(pt){case zo:n.depthFunc(n.NEVER);break;case ko:n.depthFunc(n.ALWAYS);break;case Ho:n.depthFunc(n.LESS);break;case Dr:n.depthFunc(n.LEQUAL);break;case Vo:n.depthFunc(n.EQUAL);break;case Go:n.depthFunc(n.GEQUAL);break;case Wo:n.depthFunc(n.GREATER);break;case Xo:n.depthFunc(n.NOTEQUAL);break;default:n.depthFunc(n.LEQUAL)}tt=pt}},setLocked:function(pt){I=pt},setClear:function(pt){mt!==pt&&(ut&&(pt=1-pt),n.clearDepth(pt),mt=pt)},reset:function(){I=!1,Z=null,tt=null,mt=null,ut=!1}}}function r(){let I=!1,ut=null,Z=null,tt=null,mt=null,pt=null,Bt=null,de=null,we=null;return{setTest:function(re){I||(re?ot(n.STENCIL_TEST):Et(n.STENCIL_TEST))},setMask:function(re){ut!==re&&!I&&(n.stencilMask(re),ut=re)},setFunc:function(re,an,Dn){(Z!==re||tt!==an||mt!==Dn)&&(n.stencilFunc(re,an,Dn),Z=re,tt=an,mt=Dn)},setOp:function(re,an,Dn){(pt!==re||Bt!==an||de!==Dn)&&(n.stencilOp(re,an,Dn),pt=re,Bt=an,de=Dn)},setLocked:function(re){I=re},setClear:function(re){we!==re&&(n.clearStencil(re),we=re)},reset:function(){I=!1,ut=null,Z=null,tt=null,mt=null,pt=null,Bt=null,de=null,we=null}}}const s=new e,a=new i,o=new r,l=new WeakMap,c=new WeakMap;let h={},f={},u=new WeakMap,d=[],g=null,_=!1,m=null,p=null,b=null,E=null,S=null,D=null,C=null,A=new ee(0,0,0),w=0,y=!1,v=null,R=null,F=null,N=null,G=null;const K=n.getParameter(n.MAX_COMBINED_TEXTURE_IMAGE_UNITS);let W=!1,Q=0;const k=n.getParameter(n.VERSION);k.indexOf("WebGL")!==-1?(Q=parseFloat(/^WebGL (\d)/.exec(k)[1]),W=Q>=1):k.indexOf("OpenGL ES")!==-1&&(Q=parseFloat(/^OpenGL ES (\d)/.exec(k)[1]),W=Q>=2);let nt=null,at={};const vt=n.getParameter(n.SCISSOR_BOX),Ct=n.getParameter(n.VIEWPORT),$t=new he().fromArray(vt),J=new he().fromArray(Ct);function it(I,ut,Z,tt){const mt=new Uint8Array(4),pt=n.createTexture();n.bindTexture(I,pt),n.texParameteri(I,n.TEXTURE_MIN_FILTER,n.NEAREST),n.texParameteri(I,n.TEXTURE_MAG_FILTER,n.NEAREST);for(let Bt=0;Bt<Z;Bt++)I===n.TEXTURE_3D||I===n.TEXTURE_2D_ARRAY?n.texImage3D(ut,0,n.RGBA,1,1,tt,0,n.RGBA,n.UNSIGNED_BYTE,mt):n.texImage2D(ut+Bt,0,n.RGBA,1,1,0,n.RGBA,n.UNSIGNED_BYTE,mt);return pt}const dt={};dt[n.TEXTURE_2D]=it(n.TEXTURE_2D,n.TEXTURE_2D,1),dt[n.TEXTURE_CUBE_MAP]=it(n.TEXTURE_CUBE_MAP,n.TEXTURE_CUBE_MAP_POSITIVE_X,6),dt[n.TEXTURE_2D_ARRAY]=it(n.TEXTURE_2D_ARRAY,n.TEXTURE_2D_ARRAY,1,1),dt[n.TEXTURE_3D]=it(n.TEXTURE_3D,n.TEXTURE_3D,1,1),s.setClear(0,0,0,1),a.setClear(1),o.setClear(0),ot(n.DEPTH_TEST),a.setFunc(Dr),kt(!1),Gt(wc),ot(n.CULL_FACE),P(ci);function ot(I){h[I]!==!0&&(n.enable(I),h[I]=!0)}function Et(I){h[I]!==!1&&(n.disable(I),h[I]=!1)}function At(I,ut){return f[I]!==ut?(n.bindFramebuffer(I,ut),f[I]=ut,I===n.DRAW_FRAMEBUFFER&&(f[n.FRAMEBUFFER]=ut),I===n.FRAMEBUFFER&&(f[n.DRAW_FRAMEBUFFER]=ut),!0):!1}function It(I,ut){let Z=d,tt=!1;if(I){Z=u.get(ut),Z===void 0&&(Z=[],u.set(ut,Z));const mt=I.textures;if(Z.length!==mt.length||Z[0]!==n.COLOR_ATTACHMENT0){for(let pt=0,Bt=mt.length;pt<Bt;pt++)Z[pt]=n.COLOR_ATTACHMENT0+pt;Z.length=mt.length,tt=!0}}else Z[0]!==n.BACK&&(Z[0]=n.BACK,tt=!0);tt&&n.drawBuffers(Z)}function Zt(I){return g!==I?(n.useProgram(I),g=I,!0):!1}const Nt={[Di]:n.FUNC_ADD,[nd]:n.FUNC_SUBTRACT,[id]:n.FUNC_REVERSE_SUBTRACT};Nt[rd]=n.MIN,Nt[sd]=n.MAX;const ae={[ad]:n.ZERO,[od]:n.ONE,[ld]:n.SRC_COLOR,[Bo]:n.SRC_ALPHA,[pd]:n.SRC_ALPHA_SATURATE,[fd]:n.DST_COLOR,[ud]:n.DST_ALPHA,[cd]:n.ONE_MINUS_SRC_COLOR,[Oo]:n.ONE_MINUS_SRC_ALPHA,[dd]:n.ONE_MINUS_DST_COLOR,[hd]:n.ONE_MINUS_DST_ALPHA,[md]:n.CONSTANT_COLOR,[gd]:n.ONE_MINUS_CONSTANT_COLOR,[_d]:n.CONSTANT_ALPHA,[vd]:n.ONE_MINUS_CONSTANT_ALPHA};function P(I,ut,Z,tt,mt,pt,Bt,de,we,re){if(I===ci){_===!0&&(Et(n.BLEND),_=!1);return}if(_===!1&&(ot(n.BLEND),_=!0),I!==ed){if(I!==m||re!==y){if((p!==Di||S!==Di)&&(n.blendEquation(n.FUNC_ADD),p=Di,S=Di),re)switch(I){case Er:n.blendFuncSeparate(n.ONE,n.ONE_MINUS_SRC_ALPHA,n.ONE,n.ONE_MINUS_SRC_ALPHA);break;case Cc:n.blendFunc(n.ONE,n.ONE);break;case Rc:n.blendFuncSeparate(n.ZERO,n.ONE_MINUS_SRC_COLOR,n.ZERO,n.ONE);break;case Dc:n.blendFuncSeparate(n.ZERO,n.SRC_COLOR,n.ZERO,n.SRC_ALPHA);break;default:console.error("THREE.WebGLState: Invalid blending: ",I);break}else switch(I){case Er:n.blendFuncSeparate(n.SRC_ALPHA,n.ONE_MINUS_SRC_ALPHA,n.ONE,n.ONE_MINUS_SRC_ALPHA);break;case Cc:n.blendFunc(n.SRC_ALPHA,n.ONE);break;case Rc:n.blendFuncSeparate(n.ZERO,n.ONE_MINUS_SRC_COLOR,n.ZERO,n.ONE);break;case Dc:n.blendFunc(n.ZERO,n.SRC_COLOR);break;default:console.error("THREE.WebGLState: Invalid blending: ",I);break}b=null,E=null,D=null,C=null,A.set(0,0,0),w=0,m=I,y=re}return}mt=mt||ut,pt=pt||Z,Bt=Bt||tt,(ut!==p||mt!==S)&&(n.blendEquationSeparate(Nt[ut],Nt[mt]),p=ut,S=mt),(Z!==b||tt!==E||pt!==D||Bt!==C)&&(n.blendFuncSeparate(ae[Z],ae[tt],ae[pt],ae[Bt]),b=Z,E=tt,D=pt,C=Bt),(de.equals(A)===!1||we!==w)&&(n.blendColor(de.r,de.g,de.b,we),A.copy(de),w=we),m=I,y=!1}function Ae(I,ut){I.side===On?Et(n.CULL_FACE):ot(n.CULL_FACE);let Z=I.side===He;ut&&(Z=!Z),kt(Z),I.blending===Er&&I.transparent===!1?P(ci):P(I.blending,I.blendEquation,I.blendSrc,I.blendDst,I.blendEquationAlpha,I.blendSrcAlpha,I.blendDstAlpha,I.blendColor,I.blendAlpha,I.premultipliedAlpha),a.setFunc(I.depthFunc),a.setTest(I.depthTest),a.setMask(I.depthWrite),s.setMask(I.colorWrite);const tt=I.stencilWrite;o.setTest(tt),tt&&(o.setMask(I.stencilWriteMask),o.setFunc(I.stencilFunc,I.stencilRef,I.stencilFuncMask),o.setOp(I.stencilFail,I.stencilZFail,I.stencilZPass)),$(I.polygonOffset,I.polygonOffsetFactor,I.polygonOffsetUnits),I.alphaToCoverage===!0?ot(n.SAMPLE_ALPHA_TO_COVERAGE):Et(n.SAMPLE_ALPHA_TO_COVERAGE)}function kt(I){v!==I&&(I?n.frontFace(n.CW):n.frontFace(n.CCW),v=I)}function Gt(I){I!==jf?(ot(n.CULL_FACE),I!==R&&(I===wc?n.cullFace(n.BACK):I===Qf?n.cullFace(n.FRONT):n.cullFace(n.FRONT_AND_BACK))):Et(n.CULL_FACE),R=I}function bt(I){I!==F&&(W&&n.lineWidth(I),F=I)}function $(I,ut,Z){I?(ot(n.POLYGON_OFFSET_FILL),(N!==ut||G!==Z)&&(n.polygonOffset(ut,Z),N=ut,G=Z)):Et(n.POLYGON_OFFSET_FILL)}function Y(I){I?ot(n.SCISSOR_TEST):Et(n.SCISSOR_TEST)}function M(I){I===void 0&&(I=n.TEXTURE0+K-1),nt!==I&&(n.activeTexture(I),nt=I)}function x(I,ut,Z){Z===void 0&&(nt===null?Z=n.TEXTURE0+K-1:Z=nt);let tt=at[Z];tt===void 0&&(tt={type:void 0,texture:void 0},at[Z]=tt),(tt.type!==I||tt.texture!==ut)&&(nt!==Z&&(n.activeTexture(Z),nt=Z),n.bindTexture(I,ut||dt[I]),tt.type=I,tt.texture=ut)}function L(){const I=at[nt];I!==void 0&&I.type!==void 0&&(n.bindTexture(I.type,null),I.type=void 0,I.texture=void 0)}function z(){try{n.compressedTexImage2D.apply(n,arguments)}catch(I){console.error("THREE.WebGLState:",I)}}function q(){try{n.compressedTexImage3D.apply(n,arguments)}catch(I){console.error("THREE.WebGLState:",I)}}function V(){try{n.texSubImage2D.apply(n,arguments)}catch(I){console.error("THREE.WebGLState:",I)}}function gt(){try{n.texSubImage3D.apply(n,arguments)}catch(I){console.error("THREE.WebGLState:",I)}}function rt(){try{n.compressedTexSubImage2D.apply(n,arguments)}catch(I){console.error("THREE.WebGLState:",I)}}function lt(){try{n.compressedTexSubImage3D.apply(n,arguments)}catch(I){console.error("THREE.WebGLState:",I)}}function Ht(){try{n.texStorage2D.apply(n,arguments)}catch(I){console.error("THREE.WebGLState:",I)}}function et(){try{n.texStorage3D.apply(n,arguments)}catch(I){console.error("THREE.WebGLState:",I)}}function xt(){try{n.texImage2D.apply(n,arguments)}catch(I){console.error("THREE.WebGLState:",I)}}function Tt(){try{n.texImage3D.apply(n,arguments)}catch(I){console.error("THREE.WebGLState:",I)}}function Pt(I){$t.equals(I)===!1&&(n.scissor(I.x,I.y,I.z,I.w),$t.copy(I))}function _t(I){J.equals(I)===!1&&(n.viewport(I.x,I.y,I.z,I.w),J.copy(I))}function qt(I,ut){let Z=c.get(ut);Z===void 0&&(Z=new WeakMap,c.set(ut,Z));let tt=Z.get(I);tt===void 0&&(tt=n.getUniformBlockIndex(ut,I.name),Z.set(I,tt))}function Ut(I,ut){const tt=c.get(ut).get(I);l.get(ut)!==tt&&(n.uniformBlockBinding(ut,tt,I.__bindingPointIndex),l.set(ut,tt))}function oe(){n.disable(n.BLEND),n.disable(n.CULL_FACE),n.disable(n.DEPTH_TEST),n.disable(n.POLYGON_OFFSET_FILL),n.disable(n.SCISSOR_TEST),n.disable(n.STENCIL_TEST),n.disable(n.SAMPLE_ALPHA_TO_COVERAGE),n.blendEquation(n.FUNC_ADD),n.blendFunc(n.ONE,n.ZERO),n.blendFuncSeparate(n.ONE,n.ZERO,n.ONE,n.ZERO),n.blendColor(0,0,0,0),n.colorMask(!0,!0,!0,!0),n.clearColor(0,0,0,0),n.depthMask(!0),n.depthFunc(n.LESS),a.setReversed(!1),n.clearDepth(1),n.stencilMask(4294967295),n.stencilFunc(n.ALWAYS,0,4294967295),n.stencilOp(n.KEEP,n.KEEP,n.KEEP),n.clearStencil(0),n.cullFace(n.BACK),n.frontFace(n.CCW),n.polygonOffset(0,0),n.activeTexture(n.TEXTURE0),n.bindFramebuffer(n.FRAMEBUFFER,null),n.bindFramebuffer(n.DRAW_FRAMEBUFFER,null),n.bindFramebuffer(n.READ_FRAMEBUFFER,null),n.useProgram(null),n.lineWidth(1),n.scissor(0,0,n.canvas.width,n.canvas.height),n.viewport(0,0,n.canvas.width,n.canvas.height),h={},nt=null,at={},f={},u=new WeakMap,d=[],g=null,_=!1,m=null,p=null,b=null,E=null,S=null,D=null,C=null,A=new ee(0,0,0),w=0,y=!1,v=null,R=null,F=null,N=null,G=null,$t.set(0,0,n.canvas.width,n.canvas.height),J.set(0,0,n.canvas.width,n.canvas.height),s.reset(),a.reset(),o.reset()}return{buffers:{color:s,depth:a,stencil:o},enable:ot,disable:Et,bindFramebuffer:At,drawBuffers:It,useProgram:Zt,setBlending:P,setMaterial:Ae,setFlipSided:kt,setCullFace:Gt,setLineWidth:bt,setPolygonOffset:$,setScissorTest:Y,activeTexture:M,bindTexture:x,unbindTexture:L,compressedTexImage2D:z,compressedTexImage3D:q,texImage2D:xt,texImage3D:Tt,updateUBOMapping:qt,uniformBlockBinding:Ut,texStorage2D:Ht,texStorage3D:et,texSubImage2D:V,texSubImage3D:gt,compressedTexSubImage2D:rt,compressedTexSubImage3D:lt,scissor:Pt,viewport:_t,reset:oe}}function Gv(n,t,e,i,r,s,a){const o=t.has("WEBGL_multisampled_render_to_texture")?t.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new Mt,h=new WeakMap;let f;const u=new WeakMap;let d=!1;try{d=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function g(M,x){return d?new OffscreenCanvas(M,x):ms("canvas")}function _(M,x,L){let z=1;const q=Y(M);if((q.width>L||q.height>L)&&(z=L/Math.max(q.width,q.height)),z<1)if(typeof HTMLImageElement<"u"&&M instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&M instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&M instanceof ImageBitmap||typeof VideoFrame<"u"&&M instanceof VideoFrame){const V=Math.floor(z*q.width),gt=Math.floor(z*q.height);f===void 0&&(f=g(V,gt));const rt=x?g(V,gt):f;return rt.width=V,rt.height=gt,rt.getContext("2d").drawImage(M,0,0,V,gt),console.warn("THREE.WebGLRenderer: Texture has been resized from ("+q.width+"x"+q.height+") to ("+V+"x"+gt+")."),rt}else return"data"in M&&console.warn("THREE.WebGLRenderer: Image in DataTexture is too big ("+q.width+"x"+q.height+")."),M;return M}function m(M){return M.generateMipmaps}function p(M){n.generateMipmap(M)}function b(M){return M.isWebGLCubeRenderTarget?n.TEXTURE_CUBE_MAP:M.isWebGL3DRenderTarget?n.TEXTURE_3D:M.isWebGLArrayRenderTarget||M.isCompressedArrayTexture?n.TEXTURE_2D_ARRAY:n.TEXTURE_2D}function E(M,x,L,z,q=!1){if(M!==null){if(n[M]!==void 0)return n[M];console.warn("THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '"+M+"'")}let V=x;if(x===n.RED&&(L===n.FLOAT&&(V=n.R32F),L===n.HALF_FLOAT&&(V=n.R16F),L===n.UNSIGNED_BYTE&&(V=n.R8)),x===n.RED_INTEGER&&(L===n.UNSIGNED_BYTE&&(V=n.R8UI),L===n.UNSIGNED_SHORT&&(V=n.R16UI),L===n.UNSIGNED_INT&&(V=n.R32UI),L===n.BYTE&&(V=n.R8I),L===n.SHORT&&(V=n.R16I),L===n.INT&&(V=n.R32I)),x===n.RG&&(L===n.FLOAT&&(V=n.RG32F),L===n.HALF_FLOAT&&(V=n.RG16F),L===n.UNSIGNED_BYTE&&(V=n.RG8)),x===n.RG_INTEGER&&(L===n.UNSIGNED_BYTE&&(V=n.RG8UI),L===n.UNSIGNED_SHORT&&(V=n.RG16UI),L===n.UNSIGNED_INT&&(V=n.RG32UI),L===n.BYTE&&(V=n.RG8I),L===n.SHORT&&(V=n.RG16I),L===n.INT&&(V=n.RG32I)),x===n.RGB_INTEGER&&(L===n.UNSIGNED_BYTE&&(V=n.RGB8UI),L===n.UNSIGNED_SHORT&&(V=n.RGB16UI),L===n.UNSIGNED_INT&&(V=n.RGB32UI),L===n.BYTE&&(V=n.RGB8I),L===n.SHORT&&(V=n.RGB16I),L===n.INT&&(V=n.RGB32I)),x===n.RGBA_INTEGER&&(L===n.UNSIGNED_BYTE&&(V=n.RGBA8UI),L===n.UNSIGNED_SHORT&&(V=n.RGBA16UI),L===n.UNSIGNED_INT&&(V=n.RGBA32UI),L===n.BYTE&&(V=n.RGBA8I),L===n.SHORT&&(V=n.RGBA16I),L===n.INT&&(V=n.RGBA32I)),x===n.RGB&&L===n.UNSIGNED_INT_5_9_9_9_REV&&(V=n.RGB9_E5),x===n.RGBA){const gt=q?Ra:Qt.getTransfer(z);L===n.FLOAT&&(V=n.RGBA32F),L===n.HALF_FLOAT&&(V=n.RGBA16F),L===n.UNSIGNED_BYTE&&(V=gt===le?n.SRGB8_ALPHA8:n.RGBA8),L===n.UNSIGNED_SHORT_4_4_4_4&&(V=n.RGBA4),L===n.UNSIGNED_SHORT_5_5_5_1&&(V=n.RGB5_A1)}return(V===n.R16F||V===n.R32F||V===n.RG16F||V===n.RG32F||V===n.RGBA16F||V===n.RGBA32F)&&t.get("EXT_color_buffer_float"),V}function S(M,x){let L;return M?x===null||x===Vi||x===Fr?L=n.DEPTH24_STENCIL8:x===zn?L=n.DEPTH32F_STENCIL8:x===ds&&(L=n.DEPTH24_STENCIL8,console.warn("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):x===null||x===Vi||x===Fr?L=n.DEPTH_COMPONENT24:x===zn?L=n.DEPTH_COMPONENT32F:x===ds&&(L=n.DEPTH_COMPONENT16),L}function D(M,x){return m(M)===!0||M.isFramebufferTexture&&M.minFilter!==Ze&&M.minFilter!==An?Math.log2(Math.max(x.width,x.height))+1:M.mipmaps!==void 0&&M.mipmaps.length>0?M.mipmaps.length:M.isCompressedTexture&&Array.isArray(M.image)?x.mipmaps.length:1}function C(M){const x=M.target;x.removeEventListener("dispose",C),w(x),x.isVideoTexture&&h.delete(x)}function A(M){const x=M.target;x.removeEventListener("dispose",A),v(x)}function w(M){const x=i.get(M);if(x.__webglInit===void 0)return;const L=M.source,z=u.get(L);if(z){const q=z[x.__cacheKey];q.usedTimes--,q.usedTimes===0&&y(M),Object.keys(z).length===0&&u.delete(L)}i.remove(M)}function y(M){const x=i.get(M);n.deleteTexture(x.__webglTexture);const L=M.source,z=u.get(L);delete z[x.__cacheKey],a.memory.textures--}function v(M){const x=i.get(M);if(M.depthTexture&&(M.depthTexture.dispose(),i.remove(M.depthTexture)),M.isWebGLCubeRenderTarget)for(let z=0;z<6;z++){if(Array.isArray(x.__webglFramebuffer[z]))for(let q=0;q<x.__webglFramebuffer[z].length;q++)n.deleteFramebuffer(x.__webglFramebuffer[z][q]);else n.deleteFramebuffer(x.__webglFramebuffer[z]);x.__webglDepthbuffer&&n.deleteRenderbuffer(x.__webglDepthbuffer[z])}else{if(Array.isArray(x.__webglFramebuffer))for(let z=0;z<x.__webglFramebuffer.length;z++)n.deleteFramebuffer(x.__webglFramebuffer[z]);else n.deleteFramebuffer(x.__webglFramebuffer);if(x.__webglDepthbuffer&&n.deleteRenderbuffer(x.__webglDepthbuffer),x.__webglMultisampledFramebuffer&&n.deleteFramebuffer(x.__webglMultisampledFramebuffer),x.__webglColorRenderbuffer)for(let z=0;z<x.__webglColorRenderbuffer.length;z++)x.__webglColorRenderbuffer[z]&&n.deleteRenderbuffer(x.__webglColorRenderbuffer[z]);x.__webglDepthRenderbuffer&&n.deleteRenderbuffer(x.__webglDepthRenderbuffer)}const L=M.textures;for(let z=0,q=L.length;z<q;z++){const V=i.get(L[z]);V.__webglTexture&&(n.deleteTexture(V.__webglTexture),a.memory.textures--),i.remove(L[z])}i.remove(M)}let R=0;function F(){R=0}function N(){const M=R;return M>=r.maxTextures&&console.warn("THREE.WebGLTextures: Trying to use "+M+" texture units while this GPU supports only "+r.maxTextures),R+=1,M}function G(M){const x=[];return x.push(M.wrapS),x.push(M.wrapT),x.push(M.wrapR||0),x.push(M.magFilter),x.push(M.minFilter),x.push(M.anisotropy),x.push(M.internalFormat),x.push(M.format),x.push(M.type),x.push(M.generateMipmaps),x.push(M.premultiplyAlpha),x.push(M.flipY),x.push(M.unpackAlignment),x.push(M.colorSpace),x.join()}function K(M,x){const L=i.get(M);if(M.isVideoTexture&&bt(M),M.isRenderTargetTexture===!1&&M.version>0&&L.__version!==M.version){const z=M.image;if(z===null)console.warn("THREE.WebGLRenderer: Texture marked for update but no image data found.");else if(z.complete===!1)console.warn("THREE.WebGLRenderer: Texture marked for update but image is incomplete");else{J(L,M,x);return}}e.bindTexture(n.TEXTURE_2D,L.__webglTexture,n.TEXTURE0+x)}function W(M,x){const L=i.get(M);if(M.version>0&&L.__version!==M.version){J(L,M,x);return}e.bindTexture(n.TEXTURE_2D_ARRAY,L.__webglTexture,n.TEXTURE0+x)}function Q(M,x){const L=i.get(M);if(M.version>0&&L.__version!==M.version){J(L,M,x);return}e.bindTexture(n.TEXTURE_3D,L.__webglTexture,n.TEXTURE0+x)}function k(M,x){const L=i.get(M);if(M.version>0&&L.__version!==M.version){it(L,M,x);return}e.bindTexture(n.TEXTURE_CUBE_MAP,L.__webglTexture,n.TEXTURE0+x)}const nt={[$o]:n.REPEAT,[Fi]:n.CLAMP_TO_EDGE,[Zo]:n.MIRRORED_REPEAT},at={[Ze]:n.NEAREST,[Cd]:n.NEAREST_MIPMAP_NEAREST,[Is]:n.NEAREST_MIPMAP_LINEAR,[An]:n.LINEAR,[ja]:n.LINEAR_MIPMAP_NEAREST,[Ii]:n.LINEAR_MIPMAP_LINEAR},vt={[Fd]:n.NEVER,[zd]:n.ALWAYS,[Id]:n.LESS,[Mh]:n.LEQUAL,[Ud]:n.EQUAL,[Od]:n.GEQUAL,[Nd]:n.GREATER,[Bd]:n.NOTEQUAL};function Ct(M,x){if(x.type===zn&&t.has("OES_texture_float_linear")===!1&&(x.magFilter===An||x.magFilter===ja||x.magFilter===Is||x.magFilter===Ii||x.minFilter===An||x.minFilter===ja||x.minFilter===Is||x.minFilter===Ii)&&console.warn("THREE.WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),n.texParameteri(M,n.TEXTURE_WRAP_S,nt[x.wrapS]),n.texParameteri(M,n.TEXTURE_WRAP_T,nt[x.wrapT]),(M===n.TEXTURE_3D||M===n.TEXTURE_2D_ARRAY)&&n.texParameteri(M,n.TEXTURE_WRAP_R,nt[x.wrapR]),n.texParameteri(M,n.TEXTURE_MAG_FILTER,at[x.magFilter]),n.texParameteri(M,n.TEXTURE_MIN_FILTER,at[x.minFilter]),x.compareFunction&&(n.texParameteri(M,n.TEXTURE_COMPARE_MODE,n.COMPARE_REF_TO_TEXTURE),n.texParameteri(M,n.TEXTURE_COMPARE_FUNC,vt[x.compareFunction])),t.has("EXT_texture_filter_anisotropic")===!0){if(x.magFilter===Ze||x.minFilter!==Is&&x.minFilter!==Ii||x.type===zn&&t.has("OES_texture_float_linear")===!1)return;if(x.anisotropy>1||i.get(x).__currentAnisotropy){const L=t.get("EXT_texture_filter_anisotropic");n.texParameterf(M,L.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(x.anisotropy,r.getMaxAnisotropy())),i.get(x).__currentAnisotropy=x.anisotropy}}}function $t(M,x){let L=!1;M.__webglInit===void 0&&(M.__webglInit=!0,x.addEventListener("dispose",C));const z=x.source;let q=u.get(z);q===void 0&&(q={},u.set(z,q));const V=G(x);if(V!==M.__cacheKey){q[V]===void 0&&(q[V]={texture:n.createTexture(),usedTimes:0},a.memory.textures++,L=!0),q[V].usedTimes++;const gt=q[M.__cacheKey];gt!==void 0&&(q[M.__cacheKey].usedTimes--,gt.usedTimes===0&&y(x)),M.__cacheKey=V,M.__webglTexture=q[V].texture}return L}function J(M,x,L){let z=n.TEXTURE_2D;(x.isDataArrayTexture||x.isCompressedArrayTexture)&&(z=n.TEXTURE_2D_ARRAY),x.isData3DTexture&&(z=n.TEXTURE_3D);const q=$t(M,x),V=x.source;e.bindTexture(z,M.__webglTexture,n.TEXTURE0+L);const gt=i.get(V);if(V.version!==gt.__version||q===!0){e.activeTexture(n.TEXTURE0+L);const rt=Qt.getPrimaries(Qt.workingColorSpace),lt=x.colorSpace===ri?null:Qt.getPrimaries(x.colorSpace),Ht=x.colorSpace===ri||rt===lt?n.NONE:n.BROWSER_DEFAULT_WEBGL;n.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,x.flipY),n.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,x.premultiplyAlpha),n.pixelStorei(n.UNPACK_ALIGNMENT,x.unpackAlignment),n.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,Ht);let et=_(x.image,!1,r.maxTextureSize);et=$(x,et);const xt=s.convert(x.format,x.colorSpace),Tt=s.convert(x.type);let Pt=E(x.internalFormat,xt,Tt,x.colorSpace,x.isVideoTexture);Ct(z,x);let _t;const qt=x.mipmaps,Ut=x.isVideoTexture!==!0,oe=gt.__version===void 0||q===!0,I=V.dataReady,ut=D(x,et);if(x.isDepthTexture)Pt=S(x.format===Ir,x.type),oe&&(Ut?e.texStorage2D(n.TEXTURE_2D,1,Pt,et.width,et.height):e.texImage2D(n.TEXTURE_2D,0,Pt,et.width,et.height,0,xt,Tt,null));else if(x.isDataTexture)if(qt.length>0){Ut&&oe&&e.texStorage2D(n.TEXTURE_2D,ut,Pt,qt[0].width,qt[0].height);for(let Z=0,tt=qt.length;Z<tt;Z++)_t=qt[Z],Ut?I&&e.texSubImage2D(n.TEXTURE_2D,Z,0,0,_t.width,_t.height,xt,Tt,_t.data):e.texImage2D(n.TEXTURE_2D,Z,Pt,_t.width,_t.height,0,xt,Tt,_t.data);x.generateMipmaps=!1}else Ut?(oe&&e.texStorage2D(n.TEXTURE_2D,ut,Pt,et.width,et.height),I&&e.texSubImage2D(n.TEXTURE_2D,0,0,0,et.width,et.height,xt,Tt,et.data)):e.texImage2D(n.TEXTURE_2D,0,Pt,et.width,et.height,0,xt,Tt,et.data);else if(x.isCompressedTexture)if(x.isCompressedArrayTexture){Ut&&oe&&e.texStorage3D(n.TEXTURE_2D_ARRAY,ut,Pt,qt[0].width,qt[0].height,et.depth);for(let Z=0,tt=qt.length;Z<tt;Z++)if(_t=qt[Z],x.format!==gn)if(xt!==null)if(Ut){if(I)if(x.layerUpdates.size>0){const mt=mu(_t.width,_t.height,x.format,x.type);for(const pt of x.layerUpdates){const Bt=_t.data.subarray(pt*mt/_t.data.BYTES_PER_ELEMENT,(pt+1)*mt/_t.data.BYTES_PER_ELEMENT);e.compressedTexSubImage3D(n.TEXTURE_2D_ARRAY,Z,0,0,pt,_t.width,_t.height,1,xt,Bt)}x.clearLayerUpdates()}else e.compressedTexSubImage3D(n.TEXTURE_2D_ARRAY,Z,0,0,0,_t.width,_t.height,et.depth,xt,_t.data)}else e.compressedTexImage3D(n.TEXTURE_2D_ARRAY,Z,Pt,_t.width,_t.height,et.depth,0,_t.data,0,0);else console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else Ut?I&&e.texSubImage3D(n.TEXTURE_2D_ARRAY,Z,0,0,0,_t.width,_t.height,et.depth,xt,Tt,_t.data):e.texImage3D(n.TEXTURE_2D_ARRAY,Z,Pt,_t.width,_t.height,et.depth,0,xt,Tt,_t.data)}else{Ut&&oe&&e.texStorage2D(n.TEXTURE_2D,ut,Pt,qt[0].width,qt[0].height);for(let Z=0,tt=qt.length;Z<tt;Z++)_t=qt[Z],x.format!==gn?xt!==null?Ut?I&&e.compressedTexSubImage2D(n.TEXTURE_2D,Z,0,0,_t.width,_t.height,xt,_t.data):e.compressedTexImage2D(n.TEXTURE_2D,Z,Pt,_t.width,_t.height,0,_t.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):Ut?I&&e.texSubImage2D(n.TEXTURE_2D,Z,0,0,_t.width,_t.height,xt,Tt,_t.data):e.texImage2D(n.TEXTURE_2D,Z,Pt,_t.width,_t.height,0,xt,Tt,_t.data)}else if(x.isDataArrayTexture)if(Ut){if(oe&&e.texStorage3D(n.TEXTURE_2D_ARRAY,ut,Pt,et.width,et.height,et.depth),I)if(x.layerUpdates.size>0){const Z=mu(et.width,et.height,x.format,x.type);for(const tt of x.layerUpdates){const mt=et.data.subarray(tt*Z/et.data.BYTES_PER_ELEMENT,(tt+1)*Z/et.data.BYTES_PER_ELEMENT);e.texSubImage3D(n.TEXTURE_2D_ARRAY,0,0,0,tt,et.width,et.height,1,xt,Tt,mt)}x.clearLayerUpdates()}else e.texSubImage3D(n.TEXTURE_2D_ARRAY,0,0,0,0,et.width,et.height,et.depth,xt,Tt,et.data)}else e.texImage3D(n.TEXTURE_2D_ARRAY,0,Pt,et.width,et.height,et.depth,0,xt,Tt,et.data);else if(x.isData3DTexture)Ut?(oe&&e.texStorage3D(n.TEXTURE_3D,ut,Pt,et.width,et.height,et.depth),I&&e.texSubImage3D(n.TEXTURE_3D,0,0,0,0,et.width,et.height,et.depth,xt,Tt,et.data)):e.texImage3D(n.TEXTURE_3D,0,Pt,et.width,et.height,et.depth,0,xt,Tt,et.data);else if(x.isFramebufferTexture){if(oe)if(Ut)e.texStorage2D(n.TEXTURE_2D,ut,Pt,et.width,et.height);else{let Z=et.width,tt=et.height;for(let mt=0;mt<ut;mt++)e.texImage2D(n.TEXTURE_2D,mt,Pt,Z,tt,0,xt,Tt,null),Z>>=1,tt>>=1}}else if(qt.length>0){if(Ut&&oe){const Z=Y(qt[0]);e.texStorage2D(n.TEXTURE_2D,ut,Pt,Z.width,Z.height)}for(let Z=0,tt=qt.length;Z<tt;Z++)_t=qt[Z],Ut?I&&e.texSubImage2D(n.TEXTURE_2D,Z,0,0,xt,Tt,_t):e.texImage2D(n.TEXTURE_2D,Z,Pt,xt,Tt,_t);x.generateMipmaps=!1}else if(Ut){if(oe){const Z=Y(et);e.texStorage2D(n.TEXTURE_2D,ut,Pt,Z.width,Z.height)}I&&e.texSubImage2D(n.TEXTURE_2D,0,0,0,xt,Tt,et)}else e.texImage2D(n.TEXTURE_2D,0,Pt,xt,Tt,et);m(x)&&p(z),gt.__version=V.version,x.onUpdate&&x.onUpdate(x)}M.__version=x.version}function it(M,x,L){if(x.image.length!==6)return;const z=$t(M,x),q=x.source;e.bindTexture(n.TEXTURE_CUBE_MAP,M.__webglTexture,n.TEXTURE0+L);const V=i.get(q);if(q.version!==V.__version||z===!0){e.activeTexture(n.TEXTURE0+L);const gt=Qt.getPrimaries(Qt.workingColorSpace),rt=x.colorSpace===ri?null:Qt.getPrimaries(x.colorSpace),lt=x.colorSpace===ri||gt===rt?n.NONE:n.BROWSER_DEFAULT_WEBGL;n.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,x.flipY),n.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,x.premultiplyAlpha),n.pixelStorei(n.UNPACK_ALIGNMENT,x.unpackAlignment),n.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,lt);const Ht=x.isCompressedTexture||x.image[0].isCompressedTexture,et=x.image[0]&&x.image[0].isDataTexture,xt=[];for(let tt=0;tt<6;tt++)!Ht&&!et?xt[tt]=_(x.image[tt],!0,r.maxCubemapSize):xt[tt]=et?x.image[tt].image:x.image[tt],xt[tt]=$(x,xt[tt]);const Tt=xt[0],Pt=s.convert(x.format,x.colorSpace),_t=s.convert(x.type),qt=E(x.internalFormat,Pt,_t,x.colorSpace),Ut=x.isVideoTexture!==!0,oe=V.__version===void 0||z===!0,I=q.dataReady;let ut=D(x,Tt);Ct(n.TEXTURE_CUBE_MAP,x);let Z;if(Ht){Ut&&oe&&e.texStorage2D(n.TEXTURE_CUBE_MAP,ut,qt,Tt.width,Tt.height);for(let tt=0;tt<6;tt++){Z=xt[tt].mipmaps;for(let mt=0;mt<Z.length;mt++){const pt=Z[mt];x.format!==gn?Pt!==null?Ut?I&&e.compressedTexSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+tt,mt,0,0,pt.width,pt.height,Pt,pt.data):e.compressedTexImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+tt,mt,qt,pt.width,pt.height,0,pt.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):Ut?I&&e.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+tt,mt,0,0,pt.width,pt.height,Pt,_t,pt.data):e.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+tt,mt,qt,pt.width,pt.height,0,Pt,_t,pt.data)}}}else{if(Z=x.mipmaps,Ut&&oe){Z.length>0&&ut++;const tt=Y(xt[0]);e.texStorage2D(n.TEXTURE_CUBE_MAP,ut,qt,tt.width,tt.height)}for(let tt=0;tt<6;tt++)if(et){Ut?I&&e.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+tt,0,0,0,xt[tt].width,xt[tt].height,Pt,_t,xt[tt].data):e.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+tt,0,qt,xt[tt].width,xt[tt].height,0,Pt,_t,xt[tt].data);for(let mt=0;mt<Z.length;mt++){const Bt=Z[mt].image[tt].image;Ut?I&&e.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+tt,mt+1,0,0,Bt.width,Bt.height,Pt,_t,Bt.data):e.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+tt,mt+1,qt,Bt.width,Bt.height,0,Pt,_t,Bt.data)}}else{Ut?I&&e.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+tt,0,0,0,Pt,_t,xt[tt]):e.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+tt,0,qt,Pt,_t,xt[tt]);for(let mt=0;mt<Z.length;mt++){const pt=Z[mt];Ut?I&&e.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+tt,mt+1,0,0,Pt,_t,pt.image[tt]):e.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+tt,mt+1,qt,Pt,_t,pt.image[tt])}}}m(x)&&p(n.TEXTURE_CUBE_MAP),V.__version=q.version,x.onUpdate&&x.onUpdate(x)}M.__version=x.version}function dt(M,x,L,z,q,V){const gt=s.convert(L.format,L.colorSpace),rt=s.convert(L.type),lt=E(L.internalFormat,gt,rt,L.colorSpace),Ht=i.get(x),et=i.get(L);if(et.__renderTarget=x,!Ht.__hasExternalTextures){const xt=Math.max(1,x.width>>V),Tt=Math.max(1,x.height>>V);q===n.TEXTURE_3D||q===n.TEXTURE_2D_ARRAY?e.texImage3D(q,V,lt,xt,Tt,x.depth,0,gt,rt,null):e.texImage2D(q,V,lt,xt,Tt,0,gt,rt,null)}e.bindFramebuffer(n.FRAMEBUFFER,M),Gt(x)?o.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,z,q,et.__webglTexture,0,kt(x)):(q===n.TEXTURE_2D||q>=n.TEXTURE_CUBE_MAP_POSITIVE_X&&q<=n.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&n.framebufferTexture2D(n.FRAMEBUFFER,z,q,et.__webglTexture,V),e.bindFramebuffer(n.FRAMEBUFFER,null)}function ot(M,x,L){if(n.bindRenderbuffer(n.RENDERBUFFER,M),x.depthBuffer){const z=x.depthTexture,q=z&&z.isDepthTexture?z.type:null,V=S(x.stencilBuffer,q),gt=x.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,rt=kt(x);Gt(x)?o.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,rt,V,x.width,x.height):L?n.renderbufferStorageMultisample(n.RENDERBUFFER,rt,V,x.width,x.height):n.renderbufferStorage(n.RENDERBUFFER,V,x.width,x.height),n.framebufferRenderbuffer(n.FRAMEBUFFER,gt,n.RENDERBUFFER,M)}else{const z=x.textures;for(let q=0;q<z.length;q++){const V=z[q],gt=s.convert(V.format,V.colorSpace),rt=s.convert(V.type),lt=E(V.internalFormat,gt,rt,V.colorSpace),Ht=kt(x);L&&Gt(x)===!1?n.renderbufferStorageMultisample(n.RENDERBUFFER,Ht,lt,x.width,x.height):Gt(x)?o.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,Ht,lt,x.width,x.height):n.renderbufferStorage(n.RENDERBUFFER,lt,x.width,x.height)}}n.bindRenderbuffer(n.RENDERBUFFER,null)}function Et(M,x){if(x&&x.isWebGLCubeRenderTarget)throw new Error("Depth Texture with cube render targets is not supported");if(e.bindFramebuffer(n.FRAMEBUFFER,M),!(x.depthTexture&&x.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");const z=i.get(x.depthTexture);z.__renderTarget=x,(!z.__webglTexture||x.depthTexture.image.width!==x.width||x.depthTexture.image.height!==x.height)&&(x.depthTexture.image.width=x.width,x.depthTexture.image.height=x.height,x.depthTexture.needsUpdate=!0),K(x.depthTexture,0);const q=z.__webglTexture,V=kt(x);if(x.depthTexture.format===Ar)Gt(x)?o.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,n.DEPTH_ATTACHMENT,n.TEXTURE_2D,q,0,V):n.framebufferTexture2D(n.FRAMEBUFFER,n.DEPTH_ATTACHMENT,n.TEXTURE_2D,q,0);else if(x.depthTexture.format===Ir)Gt(x)?o.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,n.DEPTH_STENCIL_ATTACHMENT,n.TEXTURE_2D,q,0,V):n.framebufferTexture2D(n.FRAMEBUFFER,n.DEPTH_STENCIL_ATTACHMENT,n.TEXTURE_2D,q,0);else throw new Error("Unknown depthTexture format")}function At(M){const x=i.get(M),L=M.isWebGLCubeRenderTarget===!0;if(x.__boundDepthTexture!==M.depthTexture){const z=M.depthTexture;if(x.__depthDisposeCallback&&x.__depthDisposeCallback(),z){const q=()=>{delete x.__boundDepthTexture,delete x.__depthDisposeCallback,z.removeEventListener("dispose",q)};z.addEventListener("dispose",q),x.__depthDisposeCallback=q}x.__boundDepthTexture=z}if(M.depthTexture&&!x.__autoAllocateDepthBuffer){if(L)throw new Error("target.depthTexture not supported in Cube render targets");Et(x.__webglFramebuffer,M)}else if(L){x.__webglDepthbuffer=[];for(let z=0;z<6;z++)if(e.bindFramebuffer(n.FRAMEBUFFER,x.__webglFramebuffer[z]),x.__webglDepthbuffer[z]===void 0)x.__webglDepthbuffer[z]=n.createRenderbuffer(),ot(x.__webglDepthbuffer[z],M,!1);else{const q=M.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,V=x.__webglDepthbuffer[z];n.bindRenderbuffer(n.RENDERBUFFER,V),n.framebufferRenderbuffer(n.FRAMEBUFFER,q,n.RENDERBUFFER,V)}}else if(e.bindFramebuffer(n.FRAMEBUFFER,x.__webglFramebuffer),x.__webglDepthbuffer===void 0)x.__webglDepthbuffer=n.createRenderbuffer(),ot(x.__webglDepthbuffer,M,!1);else{const z=M.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,q=x.__webglDepthbuffer;n.bindRenderbuffer(n.RENDERBUFFER,q),n.framebufferRenderbuffer(n.FRAMEBUFFER,z,n.RENDERBUFFER,q)}e.bindFramebuffer(n.FRAMEBUFFER,null)}function It(M,x,L){const z=i.get(M);x!==void 0&&dt(z.__webglFramebuffer,M,M.texture,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,0),L!==void 0&&At(M)}function Zt(M){const x=M.texture,L=i.get(M),z=i.get(x);M.addEventListener("dispose",A);const q=M.textures,V=M.isWebGLCubeRenderTarget===!0,gt=q.length>1;if(gt||(z.__webglTexture===void 0&&(z.__webglTexture=n.createTexture()),z.__version=x.version,a.memory.textures++),V){L.__webglFramebuffer=[];for(let rt=0;rt<6;rt++)if(x.mipmaps&&x.mipmaps.length>0){L.__webglFramebuffer[rt]=[];for(let lt=0;lt<x.mipmaps.length;lt++)L.__webglFramebuffer[rt][lt]=n.createFramebuffer()}else L.__webglFramebuffer[rt]=n.createFramebuffer()}else{if(x.mipmaps&&x.mipmaps.length>0){L.__webglFramebuffer=[];for(let rt=0;rt<x.mipmaps.length;rt++)L.__webglFramebuffer[rt]=n.createFramebuffer()}else L.__webglFramebuffer=n.createFramebuffer();if(gt)for(let rt=0,lt=q.length;rt<lt;rt++){const Ht=i.get(q[rt]);Ht.__webglTexture===void 0&&(Ht.__webglTexture=n.createTexture(),a.memory.textures++)}if(M.samples>0&&Gt(M)===!1){L.__webglMultisampledFramebuffer=n.createFramebuffer(),L.__webglColorRenderbuffer=[],e.bindFramebuffer(n.FRAMEBUFFER,L.__webglMultisampledFramebuffer);for(let rt=0;rt<q.length;rt++){const lt=q[rt];L.__webglColorRenderbuffer[rt]=n.createRenderbuffer(),n.bindRenderbuffer(n.RENDERBUFFER,L.__webglColorRenderbuffer[rt]);const Ht=s.convert(lt.format,lt.colorSpace),et=s.convert(lt.type),xt=E(lt.internalFormat,Ht,et,lt.colorSpace,M.isXRRenderTarget===!0),Tt=kt(M);n.renderbufferStorageMultisample(n.RENDERBUFFER,Tt,xt,M.width,M.height),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+rt,n.RENDERBUFFER,L.__webglColorRenderbuffer[rt])}n.bindRenderbuffer(n.RENDERBUFFER,null),M.depthBuffer&&(L.__webglDepthRenderbuffer=n.createRenderbuffer(),ot(L.__webglDepthRenderbuffer,M,!0)),e.bindFramebuffer(n.FRAMEBUFFER,null)}}if(V){e.bindTexture(n.TEXTURE_CUBE_MAP,z.__webglTexture),Ct(n.TEXTURE_CUBE_MAP,x);for(let rt=0;rt<6;rt++)if(x.mipmaps&&x.mipmaps.length>0)for(let lt=0;lt<x.mipmaps.length;lt++)dt(L.__webglFramebuffer[rt][lt],M,x,n.COLOR_ATTACHMENT0,n.TEXTURE_CUBE_MAP_POSITIVE_X+rt,lt);else dt(L.__webglFramebuffer[rt],M,x,n.COLOR_ATTACHMENT0,n.TEXTURE_CUBE_MAP_POSITIVE_X+rt,0);m(x)&&p(n.TEXTURE_CUBE_MAP),e.unbindTexture()}else if(gt){for(let rt=0,lt=q.length;rt<lt;rt++){const Ht=q[rt],et=i.get(Ht);e.bindTexture(n.TEXTURE_2D,et.__webglTexture),Ct(n.TEXTURE_2D,Ht),dt(L.__webglFramebuffer,M,Ht,n.COLOR_ATTACHMENT0+rt,n.TEXTURE_2D,0),m(Ht)&&p(n.TEXTURE_2D)}e.unbindTexture()}else{let rt=n.TEXTURE_2D;if((M.isWebGL3DRenderTarget||M.isWebGLArrayRenderTarget)&&(rt=M.isWebGL3DRenderTarget?n.TEXTURE_3D:n.TEXTURE_2D_ARRAY),e.bindTexture(rt,z.__webglTexture),Ct(rt,x),x.mipmaps&&x.mipmaps.length>0)for(let lt=0;lt<x.mipmaps.length;lt++)dt(L.__webglFramebuffer[lt],M,x,n.COLOR_ATTACHMENT0,rt,lt);else dt(L.__webglFramebuffer,M,x,n.COLOR_ATTACHMENT0,rt,0);m(x)&&p(rt),e.unbindTexture()}M.depthBuffer&&At(M)}function Nt(M){const x=M.textures;for(let L=0,z=x.length;L<z;L++){const q=x[L];if(m(q)){const V=b(M),gt=i.get(q).__webglTexture;e.bindTexture(V,gt),p(V),e.unbindTexture()}}}const ae=[],P=[];function Ae(M){if(M.samples>0){if(Gt(M)===!1){const x=M.textures,L=M.width,z=M.height;let q=n.COLOR_BUFFER_BIT;const V=M.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,gt=i.get(M),rt=x.length>1;if(rt)for(let lt=0;lt<x.length;lt++)e.bindFramebuffer(n.FRAMEBUFFER,gt.__webglMultisampledFramebuffer),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+lt,n.RENDERBUFFER,null),e.bindFramebuffer(n.FRAMEBUFFER,gt.__webglFramebuffer),n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0+lt,n.TEXTURE_2D,null,0);e.bindFramebuffer(n.READ_FRAMEBUFFER,gt.__webglMultisampledFramebuffer),e.bindFramebuffer(n.DRAW_FRAMEBUFFER,gt.__webglFramebuffer);for(let lt=0;lt<x.length;lt++){if(M.resolveDepthBuffer&&(M.depthBuffer&&(q|=n.DEPTH_BUFFER_BIT),M.stencilBuffer&&M.resolveStencilBuffer&&(q|=n.STENCIL_BUFFER_BIT)),rt){n.framebufferRenderbuffer(n.READ_FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.RENDERBUFFER,gt.__webglColorRenderbuffer[lt]);const Ht=i.get(x[lt]).__webglTexture;n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,Ht,0)}n.blitFramebuffer(0,0,L,z,0,0,L,z,q,n.NEAREST),l===!0&&(ae.length=0,P.length=0,ae.push(n.COLOR_ATTACHMENT0+lt),M.depthBuffer&&M.resolveDepthBuffer===!1&&(ae.push(V),P.push(V),n.invalidateFramebuffer(n.DRAW_FRAMEBUFFER,P)),n.invalidateFramebuffer(n.READ_FRAMEBUFFER,ae))}if(e.bindFramebuffer(n.READ_FRAMEBUFFER,null),e.bindFramebuffer(n.DRAW_FRAMEBUFFER,null),rt)for(let lt=0;lt<x.length;lt++){e.bindFramebuffer(n.FRAMEBUFFER,gt.__webglMultisampledFramebuffer),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+lt,n.RENDERBUFFER,gt.__webglColorRenderbuffer[lt]);const Ht=i.get(x[lt]).__webglTexture;e.bindFramebuffer(n.FRAMEBUFFER,gt.__webglFramebuffer),n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0+lt,n.TEXTURE_2D,Ht,0)}e.bindFramebuffer(n.DRAW_FRAMEBUFFER,gt.__webglMultisampledFramebuffer)}else if(M.depthBuffer&&M.resolveDepthBuffer===!1&&l){const x=M.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT;n.invalidateFramebuffer(n.DRAW_FRAMEBUFFER,[x])}}}function kt(M){return Math.min(r.maxSamples,M.samples)}function Gt(M){const x=i.get(M);return M.samples>0&&t.has("WEBGL_multisampled_render_to_texture")===!0&&x.__useRenderToTexture!==!1}function bt(M){const x=a.render.frame;h.get(M)!==x&&(h.set(M,x),M.update())}function $(M,x){const L=M.colorSpace,z=M.format,q=M.type;return M.isCompressedTexture===!0||M.isVideoTexture===!0||L!==Ur&&L!==ri&&(Qt.getTransfer(L)===le?(z!==gn||q!==Yn)&&console.warn("THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):console.error("THREE.WebGLTextures: Unsupported texture color space:",L)),x}function Y(M){return typeof HTMLImageElement<"u"&&M instanceof HTMLImageElement?(c.width=M.naturalWidth||M.width,c.height=M.naturalHeight||M.height):typeof VideoFrame<"u"&&M instanceof VideoFrame?(c.width=M.displayWidth,c.height=M.displayHeight):(c.width=M.width,c.height=M.height),c}this.allocateTextureUnit=N,this.resetTextureUnits=F,this.setTexture2D=K,this.setTexture2DArray=W,this.setTexture3D=Q,this.setTextureCube=k,this.rebindTextures=It,this.setupRenderTarget=Zt,this.updateRenderTargetMipmap=Nt,this.updateMultisampleRenderTarget=Ae,this.setupDepthRenderbuffer=At,this.setupFrameBufferTexture=dt,this.useMultisampledRTT=Gt}function Wv(n,t){function e(i,r=ri){let s;const a=Qt.getTransfer(r);if(i===Yn)return n.UNSIGNED_BYTE;if(i===Xl)return n.UNSIGNED_SHORT_4_4_4_4;if(i===ql)return n.UNSIGNED_SHORT_5_5_5_1;if(i===dh)return n.UNSIGNED_INT_5_9_9_9_REV;if(i===hh)return n.BYTE;if(i===fh)return n.SHORT;if(i===ds)return n.UNSIGNED_SHORT;if(i===Wl)return n.INT;if(i===Vi)return n.UNSIGNED_INT;if(i===zn)return n.FLOAT;if(i===As)return n.HALF_FLOAT;if(i===ph)return n.ALPHA;if(i===mh)return n.RGB;if(i===gn)return n.RGBA;if(i===gh)return n.LUMINANCE;if(i===_h)return n.LUMINANCE_ALPHA;if(i===Ar)return n.DEPTH_COMPONENT;if(i===Ir)return n.DEPTH_STENCIL;if(i===vh)return n.RED;if(i===Yl)return n.RED_INTEGER;if(i===xh)return n.RG;if(i===$l)return n.RG_INTEGER;if(i===Zl)return n.RGBA_INTEGER;if(i===va||i===xa||i===ya||i===Ma)if(a===le)if(s=t.get("WEBGL_compressed_texture_s3tc_srgb"),s!==null){if(i===va)return s.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(i===xa)return s.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(i===ya)return s.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(i===Ma)return s.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(s=t.get("WEBGL_compressed_texture_s3tc"),s!==null){if(i===va)return s.COMPRESSED_RGB_S3TC_DXT1_EXT;if(i===xa)return s.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(i===ya)return s.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(i===Ma)return s.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(i===Jo||i===Ko||i===jo||i===Qo)if(s=t.get("WEBGL_compressed_texture_pvrtc"),s!==null){if(i===Jo)return s.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(i===Ko)return s.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(i===jo)return s.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(i===Qo)return s.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(i===tl||i===el||i===nl)if(s=t.get("WEBGL_compressed_texture_etc"),s!==null){if(i===tl||i===el)return a===le?s.COMPRESSED_SRGB8_ETC2:s.COMPRESSED_RGB8_ETC2;if(i===nl)return a===le?s.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:s.COMPRESSED_RGBA8_ETC2_EAC}else return null;if(i===il||i===rl||i===sl||i===al||i===ol||i===ll||i===cl||i===ul||i===hl||i===fl||i===dl||i===pl||i===ml||i===gl)if(s=t.get("WEBGL_compressed_texture_astc"),s!==null){if(i===il)return a===le?s.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:s.COMPRESSED_RGBA_ASTC_4x4_KHR;if(i===rl)return a===le?s.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:s.COMPRESSED_RGBA_ASTC_5x4_KHR;if(i===sl)return a===le?s.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:s.COMPRESSED_RGBA_ASTC_5x5_KHR;if(i===al)return a===le?s.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:s.COMPRESSED_RGBA_ASTC_6x5_KHR;if(i===ol)return a===le?s.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:s.COMPRESSED_RGBA_ASTC_6x6_KHR;if(i===ll)return a===le?s.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:s.COMPRESSED_RGBA_ASTC_8x5_KHR;if(i===cl)return a===le?s.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:s.COMPRESSED_RGBA_ASTC_8x6_KHR;if(i===ul)return a===le?s.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:s.COMPRESSED_RGBA_ASTC_8x8_KHR;if(i===hl)return a===le?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:s.COMPRESSED_RGBA_ASTC_10x5_KHR;if(i===fl)return a===le?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:s.COMPRESSED_RGBA_ASTC_10x6_KHR;if(i===dl)return a===le?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:s.COMPRESSED_RGBA_ASTC_10x8_KHR;if(i===pl)return a===le?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:s.COMPRESSED_RGBA_ASTC_10x10_KHR;if(i===ml)return a===le?s.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:s.COMPRESSED_RGBA_ASTC_12x10_KHR;if(i===gl)return a===le?s.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:s.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(i===Sa||i===_l||i===vl)if(s=t.get("EXT_texture_compression_bptc"),s!==null){if(i===Sa)return a===le?s.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:s.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(i===_l)return s.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(i===vl)return s.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(i===yh||i===xl||i===yl||i===Ml)if(s=t.get("EXT_texture_compression_rgtc"),s!==null){if(i===Sa)return s.COMPRESSED_RED_RGTC1_EXT;if(i===xl)return s.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(i===yl)return s.COMPRESSED_RED_GREEN_RGTC2_EXT;if(i===Ml)return s.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return i===Fr?n.UNSIGNED_INT_24_8:n[i]!==void 0?n[i]:null}return{convert:e}}const Xv={type:"move"};class Po{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new sa,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new sa,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new U,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new U),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new sa,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new U,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new U),this._grip}dispatchEvent(t){return this._targetRay!==null&&this._targetRay.dispatchEvent(t),this._grip!==null&&this._grip.dispatchEvent(t),this._hand!==null&&this._hand.dispatchEvent(t),this}connect(t){if(t&&t.hand){const e=this._hand;if(e)for(const i of t.hand.values())this._getHandJoint(e,i)}return this.dispatchEvent({type:"connected",data:t}),this}disconnect(t){return this.dispatchEvent({type:"disconnected",data:t}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(t,e,i){let r=null,s=null,a=null;const o=this._targetRay,l=this._grip,c=this._hand;if(t&&e.session.visibilityState!=="visible-blurred"){if(c&&t.hand){a=!0;for(const _ of t.hand.values()){const m=e.getJointPose(_,i),p=this._getHandJoint(c,_);m!==null&&(p.matrix.fromArray(m.transform.matrix),p.matrix.decompose(p.position,p.rotation,p.scale),p.matrixWorldNeedsUpdate=!0,p.jointRadius=m.radius),p.visible=m!==null}const h=c.joints["index-finger-tip"],f=c.joints["thumb-tip"],u=h.position.distanceTo(f.position),d=.02,g=.005;c.inputState.pinching&&u>d+g?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:t.handedness,target:this})):!c.inputState.pinching&&u<=d-g&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:t.handedness,target:this}))}else l!==null&&t.gripSpace&&(s=e.getPose(t.gripSpace,i),s!==null&&(l.matrix.fromArray(s.transform.matrix),l.matrix.decompose(l.position,l.rotation,l.scale),l.matrixWorldNeedsUpdate=!0,s.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(s.linearVelocity)):l.hasLinearVelocity=!1,s.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(s.angularVelocity)):l.hasAngularVelocity=!1));o!==null&&(r=e.getPose(t.targetRaySpace,i),r===null&&s!==null&&(r=s),r!==null&&(o.matrix.fromArray(r.transform.matrix),o.matrix.decompose(o.position,o.rotation,o.scale),o.matrixWorldNeedsUpdate=!0,r.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(r.linearVelocity)):o.hasLinearVelocity=!1,r.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(r.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(Xv)))}return o!==null&&(o.visible=r!==null),l!==null&&(l.visible=s!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(t,e){if(t.joints[e.jointName]===void 0){const i=new sa;i.matrixAutoUpdate=!1,i.visible=!1,t.joints[e.jointName]=i,t.add(i)}return t.joints[e.jointName]}}const qv=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,Yv=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`;class $v{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(t,e,i){if(this.texture===null){const r=new Te,s=t.properties.get(r);s.__webglTexture=e.texture,(e.depthNear!==i.depthNear||e.depthFar!==i.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=r}}getMesh(t){if(this.texture!==null&&this.mesh===null){const e=t.cameras[0].viewport,i=new pi({vertexShader:qv,fragmentShader:Yv,uniforms:{depthColor:{value:this.texture},depthWidth:{value:e.z},depthHeight:{value:e.w}}});this.mesh=new Hn(new Va(20,20),i)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}}class Zv extends $i{constructor(t,e){super();const i=this;let r=null,s=1,a=null,o="local-floor",l=1,c=null,h=null,f=null,u=null,d=null,g=null;const _=new $v,m=e.getContextAttributes();let p=null,b=null;const E=[],S=[],D=new Mt;let C=null;const A=new dn;A.viewport=new he;const w=new dn;w.viewport=new he;const y=[A,w],v=new gm;let R=null,F=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(J){let it=E[J];return it===void 0&&(it=new Po,E[J]=it),it.getTargetRaySpace()},this.getControllerGrip=function(J){let it=E[J];return it===void 0&&(it=new Po,E[J]=it),it.getGripSpace()},this.getHand=function(J){let it=E[J];return it===void 0&&(it=new Po,E[J]=it),it.getHandSpace()};function N(J){const it=S.indexOf(J.inputSource);if(it===-1)return;const dt=E[it];dt!==void 0&&(dt.update(J.inputSource,J.frame,c||a),dt.dispatchEvent({type:J.type,data:J.inputSource}))}function G(){r.removeEventListener("select",N),r.removeEventListener("selectstart",N),r.removeEventListener("selectend",N),r.removeEventListener("squeeze",N),r.removeEventListener("squeezestart",N),r.removeEventListener("squeezeend",N),r.removeEventListener("end",G),r.removeEventListener("inputsourceschange",K);for(let J=0;J<E.length;J++){const it=S[J];it!==null&&(S[J]=null,E[J].disconnect(it))}R=null,F=null,_.reset(),t.setRenderTarget(p),d=null,u=null,f=null,r=null,b=null,$t.stop(),i.isPresenting=!1,t.setPixelRatio(C),t.setSize(D.width,D.height,!1),i.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(J){s=J,i.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(J){o=J,i.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(J){c=J},this.getBaseLayer=function(){return u!==null?u:d},this.getBinding=function(){return f},this.getFrame=function(){return g},this.getSession=function(){return r},this.setSession=async function(J){if(r=J,r!==null){if(p=t.getRenderTarget(),r.addEventListener("select",N),r.addEventListener("selectstart",N),r.addEventListener("selectend",N),r.addEventListener("squeeze",N),r.addEventListener("squeezestart",N),r.addEventListener("squeezeend",N),r.addEventListener("end",G),r.addEventListener("inputsourceschange",K),m.xrCompatible!==!0&&await e.makeXRCompatible(),C=t.getPixelRatio(),t.getSize(D),r.enabledFeatures!==void 0&&r.enabledFeatures.includes("layers")){let dt=null,ot=null,Et=null;m.depth&&(Et=m.stencil?e.DEPTH24_STENCIL8:e.DEPTH_COMPONENT24,dt=m.stencil?Ir:Ar,ot=m.stencil?Fr:Vi);const At={colorFormat:e.RGBA8,depthFormat:Et,scaleFactor:s};f=new XRWebGLBinding(r,e),u=f.createProjectionLayer(At),r.updateRenderState({layers:[u]}),t.setPixelRatio(1),t.setSize(u.textureWidth,u.textureHeight,!1),b=new Gi(u.textureWidth,u.textureHeight,{format:gn,type:Yn,depthTexture:new Bh(u.textureWidth,u.textureHeight,ot,void 0,void 0,void 0,void 0,void 0,void 0,dt),stencilBuffer:m.stencil,colorSpace:t.outputColorSpace,samples:m.antialias?4:0,resolveDepthBuffer:u.ignoreDepthValues===!1})}else{const dt={antialias:m.antialias,alpha:!0,depth:m.depth,stencil:m.stencil,framebufferScaleFactor:s};d=new XRWebGLLayer(r,e,dt),r.updateRenderState({baseLayer:d}),t.setPixelRatio(1),t.setSize(d.framebufferWidth,d.framebufferHeight,!1),b=new Gi(d.framebufferWidth,d.framebufferHeight,{format:gn,type:Yn,colorSpace:t.outputColorSpace,stencilBuffer:m.stencil})}b.isXRRenderTarget=!0,this.setFoveation(l),c=null,a=await r.requestReferenceSpace(o),$t.setContext(r),$t.start(),i.isPresenting=!0,i.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(r!==null)return r.environmentBlendMode},this.getDepthTexture=function(){return _.getDepthTexture()};function K(J){for(let it=0;it<J.removed.length;it++){const dt=J.removed[it],ot=S.indexOf(dt);ot>=0&&(S[ot]=null,E[ot].disconnect(dt))}for(let it=0;it<J.added.length;it++){const dt=J.added[it];let ot=S.indexOf(dt);if(ot===-1){for(let At=0;At<E.length;At++)if(At>=S.length){S.push(dt),ot=At;break}else if(S[At]===null){S[At]=dt,ot=At;break}if(ot===-1)break}const Et=E[ot];Et&&Et.connect(dt)}}const W=new U,Q=new U;function k(J,it,dt){W.setFromMatrixPosition(it.matrixWorld),Q.setFromMatrixPosition(dt.matrixWorld);const ot=W.distanceTo(Q),Et=it.projectionMatrix.elements,At=dt.projectionMatrix.elements,It=Et[14]/(Et[10]-1),Zt=Et[14]/(Et[10]+1),Nt=(Et[9]+1)/Et[5],ae=(Et[9]-1)/Et[5],P=(Et[8]-1)/Et[0],Ae=(At[8]+1)/At[0],kt=It*P,Gt=It*Ae,bt=ot/(-P+Ae),$=bt*-P;if(it.matrixWorld.decompose(J.position,J.quaternion,J.scale),J.translateX($),J.translateZ(bt),J.matrixWorld.compose(J.position,J.quaternion,J.scale),J.matrixWorldInverse.copy(J.matrixWorld).invert(),Et[10]===-1)J.projectionMatrix.copy(it.projectionMatrix),J.projectionMatrixInverse.copy(it.projectionMatrixInverse);else{const Y=It+bt,M=Zt+bt,x=kt-$,L=Gt+(ot-$),z=Nt*Zt/M*Y,q=ae*Zt/M*Y;J.projectionMatrix.makePerspective(x,L,z,q,Y,M),J.projectionMatrixInverse.copy(J.projectionMatrix).invert()}}function nt(J,it){it===null?J.matrixWorld.copy(J.matrix):J.matrixWorld.multiplyMatrices(it.matrixWorld,J.matrix),J.matrixWorldInverse.copy(J.matrixWorld).invert()}this.updateCamera=function(J){if(r===null)return;let it=J.near,dt=J.far;_.texture!==null&&(_.depthNear>0&&(it=_.depthNear),_.depthFar>0&&(dt=_.depthFar)),v.near=w.near=A.near=it,v.far=w.far=A.far=dt,(R!==v.near||F!==v.far)&&(r.updateRenderState({depthNear:v.near,depthFar:v.far}),R=v.near,F=v.far),A.layers.mask=J.layers.mask|2,w.layers.mask=J.layers.mask|4,v.layers.mask=A.layers.mask|w.layers.mask;const ot=J.parent,Et=v.cameras;nt(v,ot);for(let At=0;At<Et.length;At++)nt(Et[At],ot);Et.length===2?k(v,A,w):v.projectionMatrix.copy(A.projectionMatrix),at(J,v,ot)};function at(J,it,dt){dt===null?J.matrix.copy(it.matrixWorld):(J.matrix.copy(dt.matrixWorld),J.matrix.invert(),J.matrix.multiply(it.matrixWorld)),J.matrix.decompose(J.position,J.quaternion,J.scale),J.updateMatrixWorld(!0),J.projectionMatrix.copy(it.projectionMatrix),J.projectionMatrixInverse.copy(it.projectionMatrixInverse),J.isPerspectiveCamera&&(J.fov=ps*2*Math.atan(1/J.projectionMatrix.elements[5]),J.zoom=1)}this.getCamera=function(){return v},this.getFoveation=function(){if(!(u===null&&d===null))return l},this.setFoveation=function(J){l=J,u!==null&&(u.fixedFoveation=J),d!==null&&d.fixedFoveation!==void 0&&(d.fixedFoveation=J)},this.hasDepthSensing=function(){return _.texture!==null},this.getDepthSensingMesh=function(){return _.getMesh(v)};let vt=null;function Ct(J,it){if(h=it.getViewerPose(c||a),g=it,h!==null){const dt=h.views;d!==null&&(t.setRenderTargetFramebuffer(b,d.framebuffer),t.setRenderTarget(b));let ot=!1;dt.length!==v.cameras.length&&(v.cameras.length=0,ot=!0);for(let At=0;At<dt.length;At++){const It=dt[At];let Zt=null;if(d!==null)Zt=d.getViewport(It);else{const ae=f.getViewSubImage(u,It);Zt=ae.viewport,At===0&&(t.setRenderTargetTextures(b,ae.colorTexture,u.ignoreDepthValues?void 0:ae.depthStencilTexture),t.setRenderTarget(b))}let Nt=y[At];Nt===void 0&&(Nt=new dn,Nt.layers.enable(At),Nt.viewport=new he,y[At]=Nt),Nt.matrix.fromArray(It.transform.matrix),Nt.matrix.decompose(Nt.position,Nt.quaternion,Nt.scale),Nt.projectionMatrix.fromArray(It.projectionMatrix),Nt.projectionMatrixInverse.copy(Nt.projectionMatrix).invert(),Nt.viewport.set(Zt.x,Zt.y,Zt.width,Zt.height),At===0&&(v.matrix.copy(Nt.matrix),v.matrix.decompose(v.position,v.quaternion,v.scale)),ot===!0&&v.cameras.push(Nt)}const Et=r.enabledFeatures;if(Et&&Et.includes("depth-sensing")){const At=f.getDepthInformation(dt[0]);At&&At.isValid&&At.texture&&_.init(t,At,r.renderState)}}for(let dt=0;dt<E.length;dt++){const ot=S[dt],Et=E[dt];ot!==null&&Et!==void 0&&Et.update(ot,it,c||a)}vt&&vt(J,it),it.detectedPlanes&&i.dispatchEvent({type:"planesdetected",data:it}),g=null}const $t=new qh;$t.setAnimationLoop(Ct),this.setAnimationLoop=function(J){vt=J},this.dispose=function(){}}}const wi=new $n,Jv=new ce;function Kv(n,t){function e(m,p){m.matrixAutoUpdate===!0&&m.updateMatrix(),p.value.copy(m.matrix)}function i(m,p){p.color.getRGB(m.fogColor.value,Rh(n)),p.isFog?(m.fogNear.value=p.near,m.fogFar.value=p.far):p.isFogExp2&&(m.fogDensity.value=p.density)}function r(m,p,b,E,S){p.isMeshBasicMaterial||p.isMeshLambertMaterial?s(m,p):p.isMeshToonMaterial?(s(m,p),f(m,p)):p.isMeshPhongMaterial?(s(m,p),h(m,p)):p.isMeshStandardMaterial?(s(m,p),u(m,p),p.isMeshPhysicalMaterial&&d(m,p,S)):p.isMeshMatcapMaterial?(s(m,p),g(m,p)):p.isMeshDepthMaterial?s(m,p):p.isMeshDistanceMaterial?(s(m,p),_(m,p)):p.isMeshNormalMaterial?s(m,p):p.isLineBasicMaterial?(a(m,p),p.isLineDashedMaterial&&o(m,p)):p.isPointsMaterial?l(m,p,b,E):p.isSpriteMaterial?c(m,p):p.isShadowMaterial?(m.color.value.copy(p.color),m.opacity.value=p.opacity):p.isShaderMaterial&&(p.uniformsNeedUpdate=!1)}function s(m,p){m.opacity.value=p.opacity,p.color&&m.diffuse.value.copy(p.color),p.emissive&&m.emissive.value.copy(p.emissive).multiplyScalar(p.emissiveIntensity),p.map&&(m.map.value=p.map,e(p.map,m.mapTransform)),p.alphaMap&&(m.alphaMap.value=p.alphaMap,e(p.alphaMap,m.alphaMapTransform)),p.bumpMap&&(m.bumpMap.value=p.bumpMap,e(p.bumpMap,m.bumpMapTransform),m.bumpScale.value=p.bumpScale,p.side===He&&(m.bumpScale.value*=-1)),p.normalMap&&(m.normalMap.value=p.normalMap,e(p.normalMap,m.normalMapTransform),m.normalScale.value.copy(p.normalScale),p.side===He&&m.normalScale.value.negate()),p.displacementMap&&(m.displacementMap.value=p.displacementMap,e(p.displacementMap,m.displacementMapTransform),m.displacementScale.value=p.displacementScale,m.displacementBias.value=p.displacementBias),p.emissiveMap&&(m.emissiveMap.value=p.emissiveMap,e(p.emissiveMap,m.emissiveMapTransform)),p.specularMap&&(m.specularMap.value=p.specularMap,e(p.specularMap,m.specularMapTransform)),p.alphaTest>0&&(m.alphaTest.value=p.alphaTest);const b=t.get(p),E=b.envMap,S=b.envMapRotation;E&&(m.envMap.value=E,wi.copy(S),wi.x*=-1,wi.y*=-1,wi.z*=-1,E.isCubeTexture&&E.isRenderTargetTexture===!1&&(wi.y*=-1,wi.z*=-1),m.envMapRotation.value.setFromMatrix4(Jv.makeRotationFromEuler(wi)),m.flipEnvMap.value=E.isCubeTexture&&E.isRenderTargetTexture===!1?-1:1,m.reflectivity.value=p.reflectivity,m.ior.value=p.ior,m.refractionRatio.value=p.refractionRatio),p.lightMap&&(m.lightMap.value=p.lightMap,m.lightMapIntensity.value=p.lightMapIntensity,e(p.lightMap,m.lightMapTransform)),p.aoMap&&(m.aoMap.value=p.aoMap,m.aoMapIntensity.value=p.aoMapIntensity,e(p.aoMap,m.aoMapTransform))}function a(m,p){m.diffuse.value.copy(p.color),m.opacity.value=p.opacity,p.map&&(m.map.value=p.map,e(p.map,m.mapTransform))}function o(m,p){m.dashSize.value=p.dashSize,m.totalSize.value=p.dashSize+p.gapSize,m.scale.value=p.scale}function l(m,p,b,E){m.diffuse.value.copy(p.color),m.opacity.value=p.opacity,m.size.value=p.size*b,m.scale.value=E*.5,p.map&&(m.map.value=p.map,e(p.map,m.uvTransform)),p.alphaMap&&(m.alphaMap.value=p.alphaMap,e(p.alphaMap,m.alphaMapTransform)),p.alphaTest>0&&(m.alphaTest.value=p.alphaTest)}function c(m,p){m.diffuse.value.copy(p.color),m.opacity.value=p.opacity,m.rotation.value=p.rotation,p.map&&(m.map.value=p.map,e(p.map,m.mapTransform)),p.alphaMap&&(m.alphaMap.value=p.alphaMap,e(p.alphaMap,m.alphaMapTransform)),p.alphaTest>0&&(m.alphaTest.value=p.alphaTest)}function h(m,p){m.specular.value.copy(p.specular),m.shininess.value=Math.max(p.shininess,1e-4)}function f(m,p){p.gradientMap&&(m.gradientMap.value=p.gradientMap)}function u(m,p){m.metalness.value=p.metalness,p.metalnessMap&&(m.metalnessMap.value=p.metalnessMap,e(p.metalnessMap,m.metalnessMapTransform)),m.roughness.value=p.roughness,p.roughnessMap&&(m.roughnessMap.value=p.roughnessMap,e(p.roughnessMap,m.roughnessMapTransform)),p.envMap&&(m.envMapIntensity.value=p.envMapIntensity)}function d(m,p,b){m.ior.value=p.ior,p.sheen>0&&(m.sheenColor.value.copy(p.sheenColor).multiplyScalar(p.sheen),m.sheenRoughness.value=p.sheenRoughness,p.sheenColorMap&&(m.sheenColorMap.value=p.sheenColorMap,e(p.sheenColorMap,m.sheenColorMapTransform)),p.sheenRoughnessMap&&(m.sheenRoughnessMap.value=p.sheenRoughnessMap,e(p.sheenRoughnessMap,m.sheenRoughnessMapTransform))),p.clearcoat>0&&(m.clearcoat.value=p.clearcoat,m.clearcoatRoughness.value=p.clearcoatRoughness,p.clearcoatMap&&(m.clearcoatMap.value=p.clearcoatMap,e(p.clearcoatMap,m.clearcoatMapTransform)),p.clearcoatRoughnessMap&&(m.clearcoatRoughnessMap.value=p.clearcoatRoughnessMap,e(p.clearcoatRoughnessMap,m.clearcoatRoughnessMapTransform)),p.clearcoatNormalMap&&(m.clearcoatNormalMap.value=p.clearcoatNormalMap,e(p.clearcoatNormalMap,m.clearcoatNormalMapTransform),m.clearcoatNormalScale.value.copy(p.clearcoatNormalScale),p.side===He&&m.clearcoatNormalScale.value.negate())),p.dispersion>0&&(m.dispersion.value=p.dispersion),p.iridescence>0&&(m.iridescence.value=p.iridescence,m.iridescenceIOR.value=p.iridescenceIOR,m.iridescenceThicknessMinimum.value=p.iridescenceThicknessRange[0],m.iridescenceThicknessMaximum.value=p.iridescenceThicknessRange[1],p.iridescenceMap&&(m.iridescenceMap.value=p.iridescenceMap,e(p.iridescenceMap,m.iridescenceMapTransform)),p.iridescenceThicknessMap&&(m.iridescenceThicknessMap.value=p.iridescenceThicknessMap,e(p.iridescenceThicknessMap,m.iridescenceThicknessMapTransform))),p.transmission>0&&(m.transmission.value=p.transmission,m.transmissionSamplerMap.value=b.texture,m.transmissionSamplerSize.value.set(b.width,b.height),p.transmissionMap&&(m.transmissionMap.value=p.transmissionMap,e(p.transmissionMap,m.transmissionMapTransform)),m.thickness.value=p.thickness,p.thicknessMap&&(m.thicknessMap.value=p.thicknessMap,e(p.thicknessMap,m.thicknessMapTransform)),m.attenuationDistance.value=p.attenuationDistance,m.attenuationColor.value.copy(p.attenuationColor)),p.anisotropy>0&&(m.anisotropyVector.value.set(p.anisotropy*Math.cos(p.anisotropyRotation),p.anisotropy*Math.sin(p.anisotropyRotation)),p.anisotropyMap&&(m.anisotropyMap.value=p.anisotropyMap,e(p.anisotropyMap,m.anisotropyMapTransform))),m.specularIntensity.value=p.specularIntensity,m.specularColor.value.copy(p.specularColor),p.specularColorMap&&(m.specularColorMap.value=p.specularColorMap,e(p.specularColorMap,m.specularColorMapTransform)),p.specularIntensityMap&&(m.specularIntensityMap.value=p.specularIntensityMap,e(p.specularIntensityMap,m.specularIntensityMapTransform))}function g(m,p){p.matcap&&(m.matcap.value=p.matcap)}function _(m,p){const b=t.get(p).light;m.referencePosition.value.setFromMatrixPosition(b.matrixWorld),m.nearDistance.value=b.shadow.camera.near,m.farDistance.value=b.shadow.camera.far}return{refreshFogUniforms:i,refreshMaterialUniforms:r}}function jv(n,t,e,i){let r={},s={},a=[];const o=n.getParameter(n.MAX_UNIFORM_BUFFER_BINDINGS);function l(b,E){const S=E.program;i.uniformBlockBinding(b,S)}function c(b,E){let S=r[b.id];S===void 0&&(g(b),S=h(b),r[b.id]=S,b.addEventListener("dispose",m));const D=E.program;i.updateUBOMapping(b,D);const C=t.render.frame;s[b.id]!==C&&(u(b),s[b.id]=C)}function h(b){const E=f();b.__bindingPointIndex=E;const S=n.createBuffer(),D=b.__size,C=b.usage;return n.bindBuffer(n.UNIFORM_BUFFER,S),n.bufferData(n.UNIFORM_BUFFER,D,C),n.bindBuffer(n.UNIFORM_BUFFER,null),n.bindBufferBase(n.UNIFORM_BUFFER,E,S),S}function f(){for(let b=0;b<o;b++)if(a.indexOf(b)===-1)return a.push(b),b;return console.error("THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function u(b){const E=r[b.id],S=b.uniforms,D=b.__cache;n.bindBuffer(n.UNIFORM_BUFFER,E);for(let C=0,A=S.length;C<A;C++){const w=Array.isArray(S[C])?S[C]:[S[C]];for(let y=0,v=w.length;y<v;y++){const R=w[y];if(d(R,C,y,D)===!0){const F=R.__offset,N=Array.isArray(R.value)?R.value:[R.value];let G=0;for(let K=0;K<N.length;K++){const W=N[K],Q=_(W);typeof W=="number"||typeof W=="boolean"?(R.__data[0]=W,n.bufferSubData(n.UNIFORM_BUFFER,F+G,R.__data)):W.isMatrix3?(R.__data[0]=W.elements[0],R.__data[1]=W.elements[1],R.__data[2]=W.elements[2],R.__data[3]=0,R.__data[4]=W.elements[3],R.__data[5]=W.elements[4],R.__data[6]=W.elements[5],R.__data[7]=0,R.__data[8]=W.elements[6],R.__data[9]=W.elements[7],R.__data[10]=W.elements[8],R.__data[11]=0):(W.toArray(R.__data,G),G+=Q.storage/Float32Array.BYTES_PER_ELEMENT)}n.bufferSubData(n.UNIFORM_BUFFER,F,R.__data)}}}n.bindBuffer(n.UNIFORM_BUFFER,null)}function d(b,E,S,D){const C=b.value,A=E+"_"+S;if(D[A]===void 0)return typeof C=="number"||typeof C=="boolean"?D[A]=C:D[A]=C.clone(),!0;{const w=D[A];if(typeof C=="number"||typeof C=="boolean"){if(w!==C)return D[A]=C,!0}else if(w.equals(C)===!1)return w.copy(C),!0}return!1}function g(b){const E=b.uniforms;let S=0;const D=16;for(let A=0,w=E.length;A<w;A++){const y=Array.isArray(E[A])?E[A]:[E[A]];for(let v=0,R=y.length;v<R;v++){const F=y[v],N=Array.isArray(F.value)?F.value:[F.value];for(let G=0,K=N.length;G<K;G++){const W=N[G],Q=_(W),k=S%D,nt=k%Q.boundary,at=k+nt;S+=nt,at!==0&&D-at<Q.storage&&(S+=D-at),F.__data=new Float32Array(Q.storage/Float32Array.BYTES_PER_ELEMENT),F.__offset=S,S+=Q.storage}}}const C=S%D;return C>0&&(S+=D-C),b.__size=S,b.__cache={},this}function _(b){const E={boundary:0,storage:0};return typeof b=="number"||typeof b=="boolean"?(E.boundary=4,E.storage=4):b.isVector2?(E.boundary=8,E.storage=8):b.isVector3||b.isColor?(E.boundary=16,E.storage=12):b.isVector4?(E.boundary=16,E.storage=16):b.isMatrix3?(E.boundary=48,E.storage=48):b.isMatrix4?(E.boundary=64,E.storage=64):b.isTexture?console.warn("THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group."):console.warn("THREE.WebGLRenderer: Unsupported uniform value type.",b),E}function m(b){const E=b.target;E.removeEventListener("dispose",m);const S=a.indexOf(E.__bindingPointIndex);a.splice(S,1),n.deleteBuffer(r[E.id]),delete r[E.id],delete s[E.id]}function p(){for(const b in r)n.deleteBuffer(r[b]);a=[],r={},s={}}return{bind:l,update:c,dispose:p}}class By{constructor(t={}){const{canvas:e=np(),context:i=null,depth:r=!0,stencil:s=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:f=!1,reverseDepthBuffer:u=!1}=t;this.isWebGLRenderer=!0;let d;if(i!==null){if(typeof WebGLRenderingContext<"u"&&i instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");d=i.getContextAttributes().alpha}else d=a;const g=new Uint32Array(4),_=new Int32Array(4);let m=null,p=null;const b=[],E=[];this.domElement=e,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this._outputColorSpace=rn,this.toneMapping=ui,this.toneMappingExposure=1;const S=this;let D=!1,C=0,A=0,w=null,y=-1,v=null;const R=new he,F=new he;let N=null;const G=new ee(0);let K=0,W=e.width,Q=e.height,k=1,nt=null,at=null;const vt=new he(0,0,W,Q),Ct=new he(0,0,W,Q);let $t=!1;const J=new Ih;let it=!1,dt=!1;this.transmissionResolutionScale=1;const ot=new ce,Et=new ce,At=new U,It=new he,Zt={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0};let Nt=!1;function ae(){return w===null?k:1}let P=i;function Ae(T,B){return e.getContext(T,B)}try{const T={alpha:!0,depth:r,stencil:s,antialias:o,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:h,failIfMajorPerformanceCaveat:f};if("setAttribute"in e&&e.setAttribute("data-engine",`three.js r${Gl}`),e.addEventListener("webglcontextlost",tt,!1),e.addEventListener("webglcontextrestored",mt,!1),e.addEventListener("webglcontextcreationerror",pt,!1),P===null){const B="webgl2";if(P=Ae(B,T),P===null)throw Ae(B)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}}catch(T){throw console.error("THREE.WebGLRenderer: "+T.message),T}let kt,Gt,bt,$,Y,M,x,L,z,q,V,gt,rt,lt,Ht,et,xt,Tt,Pt,_t,qt,Ut,oe,I;function ut(){kt=new l_(P),kt.init(),Ut=new Wv(P,kt),Gt=new n_(P,kt,t,Ut),bt=new Vv(P,kt),Gt.reverseDepthBuffer&&u&&bt.buffers.depth.setReversed(!0),$=new h_(P),Y=new Rv,M=new Gv(P,kt,bt,Y,Gt,Ut,$),x=new r_(S),L=new o_(S),z=new vm(P),oe=new t_(P,z),q=new c_(P,z,$,oe),V=new d_(P,q,z,$),Pt=new f_(P,Gt,M),et=new i_(Y),gt=new Cv(S,x,L,kt,Gt,oe,et),rt=new Kv(S,Y),lt=new Pv,Ht=new Bv(kt),Tt=new Q0(S,x,L,bt,V,d,l),xt=new kv(S,V,Gt),I=new jv(P,$,Gt,bt),_t=new e_(P,kt,$),qt=new u_(P,kt,$),$.programs=gt.programs,S.capabilities=Gt,S.extensions=kt,S.properties=Y,S.renderLists=lt,S.shadowMap=xt,S.state=bt,S.info=$}ut();const Z=new Zv(S,P);this.xr=Z,this.getContext=function(){return P},this.getContextAttributes=function(){return P.getContextAttributes()},this.forceContextLoss=function(){const T=kt.get("WEBGL_lose_context");T&&T.loseContext()},this.forceContextRestore=function(){const T=kt.get("WEBGL_lose_context");T&&T.restoreContext()},this.getPixelRatio=function(){return k},this.setPixelRatio=function(T){T!==void 0&&(k=T,this.setSize(W,Q,!1))},this.getSize=function(T){return T.set(W,Q)},this.setSize=function(T,B,H=!0){if(Z.isPresenting){console.warn("THREE.WebGLRenderer: Can't change size while VR device is presenting.");return}W=T,Q=B,e.width=Math.floor(T*k),e.height=Math.floor(B*k),H===!0&&(e.style.width=T+"px",e.style.height=B+"px"),this.setViewport(0,0,T,B)},this.getDrawingBufferSize=function(T){return T.set(W*k,Q*k).floor()},this.setDrawingBufferSize=function(T,B,H){W=T,Q=B,k=H,e.width=Math.floor(T*H),e.height=Math.floor(B*H),this.setViewport(0,0,T,B)},this.getCurrentViewport=function(T){return T.copy(R)},this.getViewport=function(T){return T.copy(vt)},this.setViewport=function(T,B,H,X){T.isVector4?vt.set(T.x,T.y,T.z,T.w):vt.set(T,B,H,X),bt.viewport(R.copy(vt).multiplyScalar(k).round())},this.getScissor=function(T){return T.copy(Ct)},this.setScissor=function(T,B,H,X){T.isVector4?Ct.set(T.x,T.y,T.z,T.w):Ct.set(T,B,H,X),bt.scissor(F.copy(Ct).multiplyScalar(k).round())},this.getScissorTest=function(){return $t},this.setScissorTest=function(T){bt.setScissorTest($t=T)},this.setOpaqueSort=function(T){nt=T},this.setTransparentSort=function(T){at=T},this.getClearColor=function(T){return T.copy(Tt.getClearColor())},this.setClearColor=function(){Tt.setClearColor.apply(Tt,arguments)},this.getClearAlpha=function(){return Tt.getClearAlpha()},this.setClearAlpha=function(){Tt.setClearAlpha.apply(Tt,arguments)},this.clear=function(T=!0,B=!0,H=!0){let X=0;if(T){let O=!1;if(w!==null){const st=w.texture.format;O=st===Zl||st===$l||st===Yl}if(O){const st=w.texture.type,ht=st===Yn||st===Vi||st===ds||st===Fr||st===Xl||st===ql,yt=Tt.getClearColor(),St=Tt.getClearAlpha(),Lt=yt.r,Ft=yt.g,Rt=yt.b;ht?(g[0]=Lt,g[1]=Ft,g[2]=Rt,g[3]=St,P.clearBufferuiv(P.COLOR,0,g)):(_[0]=Lt,_[1]=Ft,_[2]=Rt,_[3]=St,P.clearBufferiv(P.COLOR,0,_))}else X|=P.COLOR_BUFFER_BIT}B&&(X|=P.DEPTH_BUFFER_BIT),H&&(X|=P.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),P.clear(X)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){e.removeEventListener("webglcontextlost",tt,!1),e.removeEventListener("webglcontextrestored",mt,!1),e.removeEventListener("webglcontextcreationerror",pt,!1),Tt.dispose(),lt.dispose(),Ht.dispose(),Y.dispose(),x.dispose(),L.dispose(),V.dispose(),oe.dispose(),I.dispose(),gt.dispose(),Z.dispose(),Z.removeEventListener("sessionstart",pc),Z.removeEventListener("sessionend",mc),yi.stop()};function tt(T){T.preventDefault(),console.log("THREE.WebGLRenderer: Context Lost."),D=!0}function mt(){console.log("THREE.WebGLRenderer: Context Restored."),D=!1;const T=$.autoReset,B=xt.enabled,H=xt.autoUpdate,X=xt.needsUpdate,O=xt.type;ut(),$.autoReset=T,xt.enabled=B,xt.autoUpdate=H,xt.needsUpdate=X,xt.type=O}function pt(T){console.error("THREE.WebGLRenderer: A WebGL context could not be created. Reason: ",T.statusMessage)}function Bt(T){const B=T.target;B.removeEventListener("dispose",Bt),de(B)}function de(T){we(T),Y.remove(T)}function we(T){const B=Y.get(T).programs;B!==void 0&&(B.forEach(function(H){gt.releaseProgram(H)}),T.isShaderMaterial&&gt.releaseShaderCache(T))}this.renderBufferDirect=function(T,B,H,X,O,st){B===null&&(B=Zt);const ht=O.isMesh&&O.matrixWorld.determinant()<0,yt=bf(T,B,H,X,O);bt.setMaterial(X,ht);let St=H.index,Lt=1;if(X.wireframe===!0){if(St=q.getWireframeAttribute(H),St===void 0)return;Lt=2}const Ft=H.drawRange,Rt=H.attributes.position;let Jt=Ft.start*Lt,ne=(Ft.start+Ft.count)*Lt;st!==null&&(Jt=Math.max(Jt,st.start*Lt),ne=Math.min(ne,(st.start+st.count)*Lt)),St!==null?(Jt=Math.max(Jt,0),ne=Math.min(ne,St.count)):Rt!=null&&(Jt=Math.max(Jt,0),ne=Math.min(ne,Rt.count));const ve=ne-Jt;if(ve<0||ve===1/0)return;oe.setup(O,X,yt,H,St);let pe,jt=_t;if(St!==null&&(pe=z.get(St),jt=qt,jt.setIndex(pe)),O.isMesh)X.wireframe===!0?(bt.setLineWidth(X.wireframeLinewidth*ae()),jt.setMode(P.LINES)):jt.setMode(P.TRIANGLES);else if(O.isLine){let Dt=X.linewidth;Dt===void 0&&(Dt=1),bt.setLineWidth(Dt*ae()),O.isLineSegments?jt.setMode(P.LINES):O.isLineLoop?jt.setMode(P.LINE_LOOP):jt.setMode(P.LINE_STRIP)}else O.isPoints?jt.setMode(P.POINTS):O.isSprite&&jt.setMode(P.TRIANGLES);if(O.isBatchedMesh)if(O._multiDrawInstances!==null)jt.renderMultiDrawInstances(O._multiDrawStarts,O._multiDrawCounts,O._multiDrawCount,O._multiDrawInstances);else if(kt.get("WEBGL_multi_draw"))jt.renderMultiDraw(O._multiDrawStarts,O._multiDrawCounts,O._multiDrawCount);else{const Dt=O._multiDrawStarts,be=O._multiDrawCounts,ie=O._multiDrawCount,on=St?z.get(St).bytesPerElement:1,Ji=Y.get(X).currentProgram.getUniforms();for(let Ge=0;Ge<ie;Ge++)Ji.setValue(P,"_gl_DrawID",Ge),jt.render(Dt[Ge]/on,be[Ge])}else if(O.isInstancedMesh)jt.renderInstances(Jt,ve,O.count);else if(H.isInstancedBufferGeometry){const Dt=H._maxInstanceCount!==void 0?H._maxInstanceCount:1/0,be=Math.min(H.instanceCount,Dt);jt.renderInstances(Jt,ve,be)}else jt.render(Jt,ve)};function re(T,B,H){T.transparent===!0&&T.side===On&&T.forceSinglePass===!1?(T.side=He,T.needsUpdate=!0,Ps(T,B,H),T.side=di,T.needsUpdate=!0,Ps(T,B,H),T.side=On):Ps(T,B,H)}this.compile=function(T,B,H=null){H===null&&(H=T),p=Ht.get(H),p.init(B),E.push(p),H.traverseVisible(function(O){O.isLight&&O.layers.test(B.layers)&&(p.pushLight(O),O.castShadow&&p.pushShadow(O))}),T!==H&&T.traverseVisible(function(O){O.isLight&&O.layers.test(B.layers)&&(p.pushLight(O),O.castShadow&&p.pushShadow(O))}),p.setupLights();const X=new Set;return T.traverse(function(O){if(!(O.isMesh||O.isPoints||O.isLine||O.isSprite))return;const st=O.material;if(st)if(Array.isArray(st))for(let ht=0;ht<st.length;ht++){const yt=st[ht];re(yt,H,O),X.add(yt)}else re(st,H,O),X.add(st)}),E.pop(),p=null,X},this.compileAsync=function(T,B,H=null){const X=this.compile(T,B,H);return new Promise(O=>{function st(){if(X.forEach(function(ht){Y.get(ht).currentProgram.isReady()&&X.delete(ht)}),X.size===0){O(T);return}setTimeout(st,10)}kt.get("KHR_parallel_shader_compile")!==null?st():setTimeout(st,10)})};let an=null;function Dn(T){an&&an(T)}function pc(){yi.stop()}function mc(){yi.start()}const yi=new qh;yi.setAnimationLoop(Dn),typeof self<"u"&&yi.setContext(self),this.setAnimationLoop=function(T){an=T,Z.setAnimationLoop(T),T===null?yi.stop():yi.start()},Z.addEventListener("sessionstart",pc),Z.addEventListener("sessionend",mc),this.render=function(T,B){if(B!==void 0&&B.isCamera!==!0){console.error("THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(D===!0)return;if(T.matrixWorldAutoUpdate===!0&&T.updateMatrixWorld(),B.parent===null&&B.matrixWorldAutoUpdate===!0&&B.updateMatrixWorld(),Z.enabled===!0&&Z.isPresenting===!0&&(Z.cameraAutoUpdate===!0&&Z.updateCamera(B),B=Z.getCamera()),T.isScene===!0&&T.onBeforeRender(S,T,B,w),p=Ht.get(T,E.length),p.init(B),E.push(p),Et.multiplyMatrices(B.projectionMatrix,B.matrixWorldInverse),J.setFromProjectionMatrix(Et),dt=this.localClippingEnabled,it=et.init(this.clippingPlanes,dt),m=lt.get(T,b.length),m.init(),b.push(m),Z.enabled===!0&&Z.isPresenting===!0){const st=S.xr.getDepthSensingMesh();st!==null&&Za(st,B,-1/0,S.sortObjects)}Za(T,B,0,S.sortObjects),m.finish(),S.sortObjects===!0&&m.sort(nt,at),Nt=Z.enabled===!1||Z.isPresenting===!1||Z.hasDepthSensing()===!1,Nt&&Tt.addToRenderList(m,T),this.info.render.frame++,it===!0&&et.beginShadows();const H=p.state.shadowsArray;xt.render(H,T,B),it===!0&&et.endShadows(),this.info.autoReset===!0&&this.info.reset();const X=m.opaque,O=m.transmissive;if(p.setupLights(),B.isArrayCamera){const st=B.cameras;if(O.length>0)for(let ht=0,yt=st.length;ht<yt;ht++){const St=st[ht];_c(X,O,T,St)}Nt&&Tt.render(T);for(let ht=0,yt=st.length;ht<yt;ht++){const St=st[ht];gc(m,T,St,St.viewport)}}else O.length>0&&_c(X,O,T,B),Nt&&Tt.render(T),gc(m,T,B);w!==null&&A===0&&(M.updateMultisampleRenderTarget(w),M.updateRenderTargetMipmap(w)),T.isScene===!0&&T.onAfterRender(S,T,B),oe.resetDefaultState(),y=-1,v=null,E.pop(),E.length>0?(p=E[E.length-1],it===!0&&et.setGlobalState(S.clippingPlanes,p.state.camera)):p=null,b.pop(),b.length>0?m=b[b.length-1]:m=null};function Za(T,B,H,X){if(T.visible===!1)return;if(T.layers.test(B.layers)){if(T.isGroup)H=T.renderOrder;else if(T.isLOD)T.autoUpdate===!0&&T.update(B);else if(T.isLight)p.pushLight(T),T.castShadow&&p.pushShadow(T);else if(T.isSprite){if(!T.frustumCulled||J.intersectsSprite(T)){X&&It.setFromMatrixPosition(T.matrixWorld).applyMatrix4(Et);const ht=V.update(T),yt=T.material;yt.visible&&m.push(T,ht,yt,H,It.z,null)}}else if((T.isMesh||T.isLine||T.isPoints)&&(!T.frustumCulled||J.intersectsObject(T))){const ht=V.update(T),yt=T.material;if(X&&(T.boundingSphere!==void 0?(T.boundingSphere===null&&T.computeBoundingSphere(),It.copy(T.boundingSphere.center)):(ht.boundingSphere===null&&ht.computeBoundingSphere(),It.copy(ht.boundingSphere.center)),It.applyMatrix4(T.matrixWorld).applyMatrix4(Et)),Array.isArray(yt)){const St=ht.groups;for(let Lt=0,Ft=St.length;Lt<Ft;Lt++){const Rt=St[Lt],Jt=yt[Rt.materialIndex];Jt&&Jt.visible&&m.push(T,ht,Jt,H,It.z,Rt)}}else yt.visible&&m.push(T,ht,yt,H,It.z,null)}}const st=T.children;for(let ht=0,yt=st.length;ht<yt;ht++)Za(st[ht],B,H,X)}function gc(T,B,H,X){const O=T.opaque,st=T.transmissive,ht=T.transparent;p.setupLightsView(H),it===!0&&et.setGlobalState(S.clippingPlanes,H),X&&bt.viewport(R.copy(X)),O.length>0&&Ds(O,B,H),st.length>0&&Ds(st,B,H),ht.length>0&&Ds(ht,B,H),bt.buffers.depth.setTest(!0),bt.buffers.depth.setMask(!0),bt.buffers.color.setMask(!0),bt.setPolygonOffset(!1)}function _c(T,B,H,X){if((H.isScene===!0?H.overrideMaterial:null)!==null)return;p.state.transmissionRenderTarget[X.id]===void 0&&(p.state.transmissionRenderTarget[X.id]=new Gi(1,1,{generateMipmaps:!0,type:kt.has("EXT_color_buffer_half_float")||kt.has("EXT_color_buffer_float")?As:Yn,minFilter:Ii,samples:4,stencilBuffer:s,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:Qt.workingColorSpace}));const st=p.state.transmissionRenderTarget[X.id],ht=X.viewport||R;st.setSize(ht.z*S.transmissionResolutionScale,ht.w*S.transmissionResolutionScale);const yt=S.getRenderTarget();S.setRenderTarget(st),S.getClearColor(G),K=S.getClearAlpha(),K<1&&S.setClearColor(16777215,.5),S.clear(),Nt&&Tt.render(H);const St=S.toneMapping;S.toneMapping=ui;const Lt=X.viewport;if(X.viewport!==void 0&&(X.viewport=void 0),p.setupLightsView(X),it===!0&&et.setGlobalState(S.clippingPlanes,X),Ds(T,H,X),M.updateMultisampleRenderTarget(st),M.updateRenderTargetMipmap(st),kt.has("WEBGL_multisampled_render_to_texture")===!1){let Ft=!1;for(let Rt=0,Jt=B.length;Rt<Jt;Rt++){const ne=B[Rt],ve=ne.object,pe=ne.geometry,jt=ne.material,Dt=ne.group;if(jt.side===On&&ve.layers.test(X.layers)){const be=jt.side;jt.side=He,jt.needsUpdate=!0,vc(ve,H,X,pe,jt,Dt),jt.side=be,jt.needsUpdate=!0,Ft=!0}}Ft===!0&&(M.updateMultisampleRenderTarget(st),M.updateRenderTargetMipmap(st))}S.setRenderTarget(yt),S.setClearColor(G,K),Lt!==void 0&&(X.viewport=Lt),S.toneMapping=St}function Ds(T,B,H){const X=B.isScene===!0?B.overrideMaterial:null;for(let O=0,st=T.length;O<st;O++){const ht=T[O],yt=ht.object,St=ht.geometry,Lt=X===null?ht.material:X,Ft=ht.group;yt.layers.test(H.layers)&&vc(yt,B,H,St,Lt,Ft)}}function vc(T,B,H,X,O,st){T.onBeforeRender(S,B,H,X,O,st),T.modelViewMatrix.multiplyMatrices(H.matrixWorldInverse,T.matrixWorld),T.normalMatrix.getNormalMatrix(T.modelViewMatrix),O.onBeforeRender(S,B,H,X,T,st),O.transparent===!0&&O.side===On&&O.forceSinglePass===!1?(O.side=He,O.needsUpdate=!0,S.renderBufferDirect(H,B,X,O,T,st),O.side=di,O.needsUpdate=!0,S.renderBufferDirect(H,B,X,O,T,st),O.side=On):S.renderBufferDirect(H,B,X,O,T,st),T.onAfterRender(S,B,H,X,O,st)}function Ps(T,B,H){B.isScene!==!0&&(B=Zt);const X=Y.get(T),O=p.state.lights,st=p.state.shadowsArray,ht=O.state.version,yt=gt.getParameters(T,O.state,st,B,H),St=gt.getProgramCacheKey(yt);let Lt=X.programs;X.environment=T.isMeshStandardMaterial?B.environment:null,X.fog=B.fog,X.envMap=(T.isMeshStandardMaterial?L:x).get(T.envMap||X.environment),X.envMapRotation=X.environment!==null&&T.envMap===null?B.environmentRotation:T.envMapRotation,Lt===void 0&&(T.addEventListener("dispose",Bt),Lt=new Map,X.programs=Lt);let Ft=Lt.get(St);if(Ft!==void 0){if(X.currentProgram===Ft&&X.lightsStateVersion===ht)return yc(T,yt),Ft}else yt.uniforms=gt.getUniforms(T),T.onBeforeCompile(yt,S),Ft=gt.acquireProgram(yt,St),Lt.set(St,Ft),X.uniforms=yt.uniforms;const Rt=X.uniforms;return(!T.isShaderMaterial&&!T.isRawShaderMaterial||T.clipping===!0)&&(Rt.clippingPlanes=et.uniform),yc(T,yt),X.needsLights=wf(T),X.lightsStateVersion=ht,X.needsLights&&(Rt.ambientLightColor.value=O.state.ambient,Rt.lightProbe.value=O.state.probe,Rt.directionalLights.value=O.state.directional,Rt.directionalLightShadows.value=O.state.directionalShadow,Rt.spotLights.value=O.state.spot,Rt.spotLightShadows.value=O.state.spotShadow,Rt.rectAreaLights.value=O.state.rectArea,Rt.ltc_1.value=O.state.rectAreaLTC1,Rt.ltc_2.value=O.state.rectAreaLTC2,Rt.pointLights.value=O.state.point,Rt.pointLightShadows.value=O.state.pointShadow,Rt.hemisphereLights.value=O.state.hemi,Rt.directionalShadowMap.value=O.state.directionalShadowMap,Rt.directionalShadowMatrix.value=O.state.directionalShadowMatrix,Rt.spotShadowMap.value=O.state.spotShadowMap,Rt.spotLightMatrix.value=O.state.spotLightMatrix,Rt.spotLightMap.value=O.state.spotLightMap,Rt.pointShadowMap.value=O.state.pointShadowMap,Rt.pointShadowMatrix.value=O.state.pointShadowMatrix),X.currentProgram=Ft,X.uniformsList=null,Ft}function xc(T){if(T.uniformsList===null){const B=T.currentProgram.getUniforms();T.uniformsList=Aa.seqWithValue(B.seq,T.uniforms)}return T.uniformsList}function yc(T,B){const H=Y.get(T);H.outputColorSpace=B.outputColorSpace,H.batching=B.batching,H.batchingColor=B.batchingColor,H.instancing=B.instancing,H.instancingColor=B.instancingColor,H.instancingMorph=B.instancingMorph,H.skinning=B.skinning,H.morphTargets=B.morphTargets,H.morphNormals=B.morphNormals,H.morphColors=B.morphColors,H.morphTargetsCount=B.morphTargetsCount,H.numClippingPlanes=B.numClippingPlanes,H.numIntersection=B.numClipIntersection,H.vertexAlphas=B.vertexAlphas,H.vertexTangents=B.vertexTangents,H.toneMapping=B.toneMapping}function bf(T,B,H,X,O){B.isScene!==!0&&(B=Zt),M.resetTextureUnits();const st=B.fog,ht=X.isMeshStandardMaterial?B.environment:null,yt=w===null?S.outputColorSpace:w.isXRRenderTarget===!0?w.texture.colorSpace:Ur,St=(X.isMeshStandardMaterial?L:x).get(X.envMap||ht),Lt=X.vertexColors===!0&&!!H.attributes.color&&H.attributes.color.itemSize===4,Ft=!!H.attributes.tangent&&(!!X.normalMap||X.anisotropy>0),Rt=!!H.morphAttributes.position,Jt=!!H.morphAttributes.normal,ne=!!H.morphAttributes.color;let ve=ui;X.toneMapped&&(w===null||w.isXRRenderTarget===!0)&&(ve=S.toneMapping);const pe=H.morphAttributes.position||H.morphAttributes.normal||H.morphAttributes.color,jt=pe!==void 0?pe.length:0,Dt=Y.get(X),be=p.state.lights;if(it===!0&&(dt===!0||T!==v)){const Ne=T===v&&X.id===y;et.setState(X,T,Ne)}let ie=!1;X.version===Dt.__version?(Dt.needsLights&&Dt.lightsStateVersion!==be.state.version||Dt.outputColorSpace!==yt||O.isBatchedMesh&&Dt.batching===!1||!O.isBatchedMesh&&Dt.batching===!0||O.isBatchedMesh&&Dt.batchingColor===!0&&O.colorTexture===null||O.isBatchedMesh&&Dt.batchingColor===!1&&O.colorTexture!==null||O.isInstancedMesh&&Dt.instancing===!1||!O.isInstancedMesh&&Dt.instancing===!0||O.isSkinnedMesh&&Dt.skinning===!1||!O.isSkinnedMesh&&Dt.skinning===!0||O.isInstancedMesh&&Dt.instancingColor===!0&&O.instanceColor===null||O.isInstancedMesh&&Dt.instancingColor===!1&&O.instanceColor!==null||O.isInstancedMesh&&Dt.instancingMorph===!0&&O.morphTexture===null||O.isInstancedMesh&&Dt.instancingMorph===!1&&O.morphTexture!==null||Dt.envMap!==St||X.fog===!0&&Dt.fog!==st||Dt.numClippingPlanes!==void 0&&(Dt.numClippingPlanes!==et.numPlanes||Dt.numIntersection!==et.numIntersection)||Dt.vertexAlphas!==Lt||Dt.vertexTangents!==Ft||Dt.morphTargets!==Rt||Dt.morphNormals!==Jt||Dt.morphColors!==ne||Dt.toneMapping!==ve||Dt.morphTargetsCount!==jt)&&(ie=!0):(ie=!0,Dt.__version=X.version);let on=Dt.currentProgram;ie===!0&&(on=Ps(X,B,O));let Ji=!1,Ge=!1,kr=!1;const ue=on.getUniforms(),Qe=Dt.uniforms;if(bt.useProgram(on.program)&&(Ji=!0,Ge=!0,kr=!0),X.id!==y&&(y=X.id,Ge=!0),Ji||v!==T){bt.buffers.depth.getReversed()?(ot.copy(T.projectionMatrix),rp(ot),sp(ot),ue.setValue(P,"projectionMatrix",ot)):ue.setValue(P,"projectionMatrix",T.projectionMatrix),ue.setValue(P,"viewMatrix",T.matrixWorldInverse);const ze=ue.map.cameraPosition;ze!==void 0&&ze.setValue(P,At.setFromMatrixPosition(T.matrixWorld)),Gt.logarithmicDepthBuffer&&ue.setValue(P,"logDepthBufFC",2/(Math.log(T.far+1)/Math.LN2)),(X.isMeshPhongMaterial||X.isMeshToonMaterial||X.isMeshLambertMaterial||X.isMeshBasicMaterial||X.isMeshStandardMaterial||X.isShaderMaterial)&&ue.setValue(P,"isOrthographic",T.isOrthographicCamera===!0),v!==T&&(v=T,Ge=!0,kr=!0)}if(O.isSkinnedMesh){ue.setOptional(P,O,"bindMatrix"),ue.setOptional(P,O,"bindMatrixInverse");const Ne=O.skeleton;Ne&&(Ne.boneTexture===null&&Ne.computeBoneTexture(),ue.setValue(P,"boneTexture",Ne.boneTexture,M))}O.isBatchedMesh&&(ue.setOptional(P,O,"batchingTexture"),ue.setValue(P,"batchingTexture",O._matricesTexture,M),ue.setOptional(P,O,"batchingIdTexture"),ue.setValue(P,"batchingIdTexture",O._indirectTexture,M),ue.setOptional(P,O,"batchingColorTexture"),O._colorsTexture!==null&&ue.setValue(P,"batchingColorTexture",O._colorsTexture,M));const tn=H.morphAttributes;if((tn.position!==void 0||tn.normal!==void 0||tn.color!==void 0)&&Pt.update(O,H,on),(Ge||Dt.receiveShadow!==O.receiveShadow)&&(Dt.receiveShadow=O.receiveShadow,ue.setValue(P,"receiveShadow",O.receiveShadow)),X.isMeshGouraudMaterial&&X.envMap!==null&&(Qe.envMap.value=St,Qe.flipEnvMap.value=St.isCubeTexture&&St.isRenderTargetTexture===!1?-1:1),X.isMeshStandardMaterial&&X.envMap===null&&B.environment!==null&&(Qe.envMapIntensity.value=B.environmentIntensity),Ge&&(ue.setValue(P,"toneMappingExposure",S.toneMappingExposure),Dt.needsLights&&Tf(Qe,kr),st&&X.fog===!0&&rt.refreshFogUniforms(Qe,st),rt.refreshMaterialUniforms(Qe,X,k,Q,p.state.transmissionRenderTarget[T.id]),Aa.upload(P,xc(Dt),Qe,M)),X.isShaderMaterial&&X.uniformsNeedUpdate===!0&&(Aa.upload(P,xc(Dt),Qe,M),X.uniformsNeedUpdate=!1),X.isSpriteMaterial&&ue.setValue(P,"center",O.center),ue.setValue(P,"modelViewMatrix",O.modelViewMatrix),ue.setValue(P,"normalMatrix",O.normalMatrix),ue.setValue(P,"modelMatrix",O.matrixWorld),X.isShaderMaterial||X.isRawShaderMaterial){const Ne=X.uniformsGroups;for(let ze=0,Ja=Ne.length;ze<Ja;ze++){const Mi=Ne[ze];I.update(Mi,on),I.bind(Mi,on)}}return on}function Tf(T,B){T.ambientLightColor.needsUpdate=B,T.lightProbe.needsUpdate=B,T.directionalLights.needsUpdate=B,T.directionalLightShadows.needsUpdate=B,T.pointLights.needsUpdate=B,T.pointLightShadows.needsUpdate=B,T.spotLights.needsUpdate=B,T.spotLightShadows.needsUpdate=B,T.rectAreaLights.needsUpdate=B,T.hemisphereLights.needsUpdate=B}function wf(T){return T.isMeshLambertMaterial||T.isMeshToonMaterial||T.isMeshPhongMaterial||T.isMeshStandardMaterial||T.isShadowMaterial||T.isShaderMaterial&&T.lights===!0}this.getActiveCubeFace=function(){return C},this.getActiveMipmapLevel=function(){return A},this.getRenderTarget=function(){return w},this.setRenderTargetTextures=function(T,B,H){Y.get(T.texture).__webglTexture=B,Y.get(T.depthTexture).__webglTexture=H;const X=Y.get(T);X.__hasExternalTextures=!0,X.__autoAllocateDepthBuffer=H===void 0,X.__autoAllocateDepthBuffer||kt.has("WEBGL_multisampled_render_to_texture")===!0&&(console.warn("THREE.WebGLRenderer: Render-to-texture extension was disabled because an external texture was provided"),X.__useRenderToTexture=!1)},this.setRenderTargetFramebuffer=function(T,B){const H=Y.get(T);H.__webglFramebuffer=B,H.__useDefaultFramebuffer=B===void 0};const Cf=P.createFramebuffer();this.setRenderTarget=function(T,B=0,H=0){w=T,C=B,A=H;let X=!0,O=null,st=!1,ht=!1;if(T){const St=Y.get(T);if(St.__useDefaultFramebuffer!==void 0)bt.bindFramebuffer(P.FRAMEBUFFER,null),X=!1;else if(St.__webglFramebuffer===void 0)M.setupRenderTarget(T);else if(St.__hasExternalTextures)M.rebindTextures(T,Y.get(T.texture).__webglTexture,Y.get(T.depthTexture).__webglTexture);else if(T.depthBuffer){const Rt=T.depthTexture;if(St.__boundDepthTexture!==Rt){if(Rt!==null&&Y.has(Rt)&&(T.width!==Rt.image.width||T.height!==Rt.image.height))throw new Error("WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.");M.setupDepthRenderbuffer(T)}}const Lt=T.texture;(Lt.isData3DTexture||Lt.isDataArrayTexture||Lt.isCompressedArrayTexture)&&(ht=!0);const Ft=Y.get(T).__webglFramebuffer;T.isWebGLCubeRenderTarget?(Array.isArray(Ft[B])?O=Ft[B][H]:O=Ft[B],st=!0):T.samples>0&&M.useMultisampledRTT(T)===!1?O=Y.get(T).__webglMultisampledFramebuffer:Array.isArray(Ft)?O=Ft[H]:O=Ft,R.copy(T.viewport),F.copy(T.scissor),N=T.scissorTest}else R.copy(vt).multiplyScalar(k).floor(),F.copy(Ct).multiplyScalar(k).floor(),N=$t;if(H!==0&&(O=Cf),bt.bindFramebuffer(P.FRAMEBUFFER,O)&&X&&bt.drawBuffers(T,O),bt.viewport(R),bt.scissor(F),bt.setScissorTest(N),st){const St=Y.get(T.texture);P.framebufferTexture2D(P.FRAMEBUFFER,P.COLOR_ATTACHMENT0,P.TEXTURE_CUBE_MAP_POSITIVE_X+B,St.__webglTexture,H)}else if(ht){const St=Y.get(T.texture),Lt=B;P.framebufferTextureLayer(P.FRAMEBUFFER,P.COLOR_ATTACHMENT0,St.__webglTexture,H,Lt)}else if(T!==null&&H!==0){const St=Y.get(T.texture);P.framebufferTexture2D(P.FRAMEBUFFER,P.COLOR_ATTACHMENT0,P.TEXTURE_2D,St.__webglTexture,H)}y=-1},this.readRenderTargetPixels=function(T,B,H,X,O,st,ht){if(!(T&&T.isWebGLRenderTarget)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let yt=Y.get(T).__webglFramebuffer;if(T.isWebGLCubeRenderTarget&&ht!==void 0&&(yt=yt[ht]),yt){bt.bindFramebuffer(P.FRAMEBUFFER,yt);try{const St=T.texture,Lt=St.format,Ft=St.type;if(!Gt.textureFormatReadable(Lt)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(!Gt.textureTypeReadable(Ft)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}B>=0&&B<=T.width-X&&H>=0&&H<=T.height-O&&P.readPixels(B,H,X,O,Ut.convert(Lt),Ut.convert(Ft),st)}finally{const St=w!==null?Y.get(w).__webglFramebuffer:null;bt.bindFramebuffer(P.FRAMEBUFFER,St)}}},this.readRenderTargetPixelsAsync=async function(T,B,H,X,O,st,ht){if(!(T&&T.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let yt=Y.get(T).__webglFramebuffer;if(T.isWebGLCubeRenderTarget&&ht!==void 0&&(yt=yt[ht]),yt){const St=T.texture,Lt=St.format,Ft=St.type;if(!Gt.textureFormatReadable(Lt))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(!Gt.textureTypeReadable(Ft))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");if(B>=0&&B<=T.width-X&&H>=0&&H<=T.height-O){bt.bindFramebuffer(P.FRAMEBUFFER,yt);const Rt=P.createBuffer();P.bindBuffer(P.PIXEL_PACK_BUFFER,Rt),P.bufferData(P.PIXEL_PACK_BUFFER,st.byteLength,P.STREAM_READ),P.readPixels(B,H,X,O,Ut.convert(Lt),Ut.convert(Ft),0);const Jt=w!==null?Y.get(w).__webglFramebuffer:null;bt.bindFramebuffer(P.FRAMEBUFFER,Jt);const ne=P.fenceSync(P.SYNC_GPU_COMMANDS_COMPLETE,0);return P.flush(),await ip(P,ne,4),P.bindBuffer(P.PIXEL_PACK_BUFFER,Rt),P.getBufferSubData(P.PIXEL_PACK_BUFFER,0,st),P.deleteBuffer(Rt),P.deleteSync(ne),st}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")}},this.copyFramebufferToTexture=function(T,B=null,H=0){T.isTexture!==!0&&(mr("WebGLRenderer: copyFramebufferToTexture function signature has changed."),B=arguments[0]||null,T=arguments[1]);const X=Math.pow(2,-H),O=Math.floor(T.image.width*X),st=Math.floor(T.image.height*X),ht=B!==null?B.x:0,yt=B!==null?B.y:0;M.setTexture2D(T,0),P.copyTexSubImage2D(P.TEXTURE_2D,H,0,0,ht,yt,O,st),bt.unbindTexture()};const Rf=P.createFramebuffer(),Df=P.createFramebuffer();this.copyTextureToTexture=function(T,B,H=null,X=null,O=0,st=null){T.isTexture!==!0&&(mr("WebGLRenderer: copyTextureToTexture function signature has changed."),X=arguments[0]||null,T=arguments[1],B=arguments[2],st=arguments[3]||0,H=null),st===null&&(O!==0?(mr("WebGLRenderer: copyTextureToTexture function signature has changed to support src and dst mipmap levels."),st=O,O=0):st=0);let ht,yt,St,Lt,Ft,Rt,Jt,ne,ve;const pe=T.isCompressedTexture?T.mipmaps[st]:T.image;if(H!==null)ht=H.max.x-H.min.x,yt=H.max.y-H.min.y,St=H.isBox3?H.max.z-H.min.z:1,Lt=H.min.x,Ft=H.min.y,Rt=H.isBox3?H.min.z:0;else{const tn=Math.pow(2,-O);ht=Math.floor(pe.width*tn),yt=Math.floor(pe.height*tn),T.isDataArrayTexture?St=pe.depth:T.isData3DTexture?St=Math.floor(pe.depth*tn):St=1,Lt=0,Ft=0,Rt=0}X!==null?(Jt=X.x,ne=X.y,ve=X.z):(Jt=0,ne=0,ve=0);const jt=Ut.convert(B.format),Dt=Ut.convert(B.type);let be;B.isData3DTexture?(M.setTexture3D(B,0),be=P.TEXTURE_3D):B.isDataArrayTexture||B.isCompressedArrayTexture?(M.setTexture2DArray(B,0),be=P.TEXTURE_2D_ARRAY):(M.setTexture2D(B,0),be=P.TEXTURE_2D),P.pixelStorei(P.UNPACK_FLIP_Y_WEBGL,B.flipY),P.pixelStorei(P.UNPACK_PREMULTIPLY_ALPHA_WEBGL,B.premultiplyAlpha),P.pixelStorei(P.UNPACK_ALIGNMENT,B.unpackAlignment);const ie=P.getParameter(P.UNPACK_ROW_LENGTH),on=P.getParameter(P.UNPACK_IMAGE_HEIGHT),Ji=P.getParameter(P.UNPACK_SKIP_PIXELS),Ge=P.getParameter(P.UNPACK_SKIP_ROWS),kr=P.getParameter(P.UNPACK_SKIP_IMAGES);P.pixelStorei(P.UNPACK_ROW_LENGTH,pe.width),P.pixelStorei(P.UNPACK_IMAGE_HEIGHT,pe.height),P.pixelStorei(P.UNPACK_SKIP_PIXELS,Lt),P.pixelStorei(P.UNPACK_SKIP_ROWS,Ft),P.pixelStorei(P.UNPACK_SKIP_IMAGES,Rt);const ue=T.isDataArrayTexture||T.isData3DTexture,Qe=B.isDataArrayTexture||B.isData3DTexture;if(T.isDepthTexture){const tn=Y.get(T),Ne=Y.get(B),ze=Y.get(tn.__renderTarget),Ja=Y.get(Ne.__renderTarget);bt.bindFramebuffer(P.READ_FRAMEBUFFER,ze.__webglFramebuffer),bt.bindFramebuffer(P.DRAW_FRAMEBUFFER,Ja.__webglFramebuffer);for(let Mi=0;Mi<St;Mi++)ue&&(P.framebufferTextureLayer(P.READ_FRAMEBUFFER,P.COLOR_ATTACHMENT0,Y.get(T).__webglTexture,O,Rt+Mi),P.framebufferTextureLayer(P.DRAW_FRAMEBUFFER,P.COLOR_ATTACHMENT0,Y.get(B).__webglTexture,st,ve+Mi)),P.blitFramebuffer(Lt,Ft,ht,yt,Jt,ne,ht,yt,P.DEPTH_BUFFER_BIT,P.NEAREST);bt.bindFramebuffer(P.READ_FRAMEBUFFER,null),bt.bindFramebuffer(P.DRAW_FRAMEBUFFER,null)}else if(O!==0||T.isRenderTargetTexture||Y.has(T)){const tn=Y.get(T),Ne=Y.get(B);bt.bindFramebuffer(P.READ_FRAMEBUFFER,Rf),bt.bindFramebuffer(P.DRAW_FRAMEBUFFER,Df);for(let ze=0;ze<St;ze++)ue?P.framebufferTextureLayer(P.READ_FRAMEBUFFER,P.COLOR_ATTACHMENT0,tn.__webglTexture,O,Rt+ze):P.framebufferTexture2D(P.READ_FRAMEBUFFER,P.COLOR_ATTACHMENT0,P.TEXTURE_2D,tn.__webglTexture,O),Qe?P.framebufferTextureLayer(P.DRAW_FRAMEBUFFER,P.COLOR_ATTACHMENT0,Ne.__webglTexture,st,ve+ze):P.framebufferTexture2D(P.DRAW_FRAMEBUFFER,P.COLOR_ATTACHMENT0,P.TEXTURE_2D,Ne.__webglTexture,st),O!==0?P.blitFramebuffer(Lt,Ft,ht,yt,Jt,ne,ht,yt,P.COLOR_BUFFER_BIT,P.NEAREST):Qe?P.copyTexSubImage3D(be,st,Jt,ne,ve+ze,Lt,Ft,ht,yt):P.copyTexSubImage2D(be,st,Jt,ne,Lt,Ft,ht,yt);bt.bindFramebuffer(P.READ_FRAMEBUFFER,null),bt.bindFramebuffer(P.DRAW_FRAMEBUFFER,null)}else Qe?T.isDataTexture||T.isData3DTexture?P.texSubImage3D(be,st,Jt,ne,ve,ht,yt,St,jt,Dt,pe.data):B.isCompressedArrayTexture?P.compressedTexSubImage3D(be,st,Jt,ne,ve,ht,yt,St,jt,pe.data):P.texSubImage3D(be,st,Jt,ne,ve,ht,yt,St,jt,Dt,pe):T.isDataTexture?P.texSubImage2D(P.TEXTURE_2D,st,Jt,ne,ht,yt,jt,Dt,pe.data):T.isCompressedTexture?P.compressedTexSubImage2D(P.TEXTURE_2D,st,Jt,ne,pe.width,pe.height,jt,pe.data):P.texSubImage2D(P.TEXTURE_2D,st,Jt,ne,ht,yt,jt,Dt,pe);P.pixelStorei(P.UNPACK_ROW_LENGTH,ie),P.pixelStorei(P.UNPACK_IMAGE_HEIGHT,on),P.pixelStorei(P.UNPACK_SKIP_PIXELS,Ji),P.pixelStorei(P.UNPACK_SKIP_ROWS,Ge),P.pixelStorei(P.UNPACK_SKIP_IMAGES,kr),st===0&&B.generateMipmaps&&P.generateMipmap(be),bt.unbindTexture()},this.copyTextureToTexture3D=function(T,B,H=null,X=null,O=0){return T.isTexture!==!0&&(mr("WebGLRenderer: copyTextureToTexture3D function signature has changed."),H=arguments[0]||null,X=arguments[1]||null,T=arguments[2],B=arguments[3],O=arguments[4]||0),mr('WebGLRenderer: copyTextureToTexture3D function has been deprecated. Use "copyTextureToTexture" instead.'),this.copyTextureToTexture(T,B,H,X,O)},this.initRenderTarget=function(T){Y.get(T).__webglFramebuffer===void 0&&M.setupRenderTarget(T)},this.initTexture=function(T){T.isCubeTexture?M.setTextureCube(T,0):T.isData3DTexture?M.setTexture3D(T,0):T.isDataArrayTexture||T.isCompressedArrayTexture?M.setTexture2DArray(T,0):M.setTexture2D(T,0),bt.unbindTexture()},this.resetState=function(){C=0,A=0,w=null,bt.reset(),oe.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return kn}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(t){this._outputColorSpace=t;const e=this.getContext();e.drawingBufferColorspace=Qt._getDrawingBufferColorSpace(t),e.unpackColorSpace=Qt._getUnpackColorSpace()}}const si=n=>String(n??"").trim().toUpperCase();function Kh(n){if(!(n!=null&&n.clipBoundaryVisible))return null;const t=Array.from(n.invertBlockMatrix??[]);if(t.length!==12||!t.every(Number.isFinite))return null;const e=n.vertices.map(({x:i,y:r})=>new U(t[0]*i+t[1]*r+t[3],t[4]*i+t[5]*r+t[7],t[8]*i+t[9]*r+t[11]));if(e.length===2){const[i,r]=n.vertices;return Kh({...n,vertices:[i,{x:r.x,y:i.y},r,{x:i.x,y:r.y}]})}return e.length>=3&&e.length<=256&&e.every(i=>i.toArray().every(Number.isFinite))?e:null}function jh(n,t){var s;const e=new Map(n==null?void 0:n.map(a=>[si(a.handle),a.entries])),i=new Map(t==null?void 0:t.map(a=>[si(a.handle),Kh(a)])),r=new Map;for(const[a,o]of e){const l=(s=e.get(si(o==null?void 0:o.ACAD_FILTER)))==null?void 0:s.SPATIAL;l&&i.get(si(l))&&r.set(a,i.get(si(l)))}return r}function Qv(n){const t=new TextDecoder().decode(n);if(!t.includes("SPATIAL_FILTER"))return new Map;const e=[],i=[],r=[],s=/[^\r\n]*(?:\r\n|\n|\r|$)/g,a=()=>{var u;return(u=s.exec(t))==null?void 0:u[0].trim()};let o,l,c;const h=()=>{o==="DICTIONARY"&&(l.entries.ACAD_FILTER||l.entries.SPATIAL)&&e.push(l),o==="SPATIAL_FILTER"&&(l.invertBlockMatrix=l.values.slice(-24,-12),i.push(l)),o==="INSERT"&&l.dictionary&&r.push(l)};for(;s.lastIndex<t.length;){const u=Number(a()),d=a();u===0&&(h(),o=d,c=null,l=o==="DICTIONARY"?{entries:{}}:o==="SPATIAL_FILTER"?{vertices:[],values:[]}:o==="INSERT"?{}:null),l&&(u===5&&(l.handle=d),o==="DICTIONARY"?(u===3&&(c=d),c&&(u===350||u===360)&&(l.entries[c]=d,c=null)):o==="INSERT"?(u===102&&(l.inDictionary=d==="{ACAD_XDICTIONARY"),u===360&&l.inDictionary&&(l.dictionary=d)):(u===71&&(l.clipBoundaryVisible=d==="1"),u===10&&l.vertices.push({x:Number(d),y:NaN}),u===20&&l.vertices.length&&(l.vertices.at(-1).y=Number(d)),u===40&&l.values.push(Number(d))))}h();const f=jh(e,i);return new Map(r.filter(u=>f.has(si(u.dictionary))).map(u=>[si(u.handle),f.get(si(u.dictionary))]))}function tx(n,t){if(!t)return;const e=t.map(()=>new Mt),i=new Map,r=new he,s=new U,a=new ce,o=new ce,l=new ce,c=new he;let h=!1;function f(g,_){g.getCurrentViewport(r),!(h&&a.equals(_.projectionMatrix)&&l.equals(_.matrixWorldInverse)&&c.equals(r))&&(h=!0,a.copy(_.projectionMatrix),l.copy(_.matrixWorldInverse),c.copy(r),o.multiplyMatrices(a,l).multiply(n.matrixWorld),t.forEach((m,p)=>{s.copy(m).applyMatrix4(o),e[p].set(r.x+(s.x+1)*r.z/2,r.y+(s.y+1)*r.w/2)}))}function u(g){if(i.has(g))return i.get(g);const _=g.clone();return g.uniforms&&(_.uniforms={...g.uniforms}),_.onBeforeCompile=function(m,p){g.onBeforeCompile.call(g,m,p),m.uniforms.cadClip={value:e};const b=t.length;m.fragmentShader=m.fragmentShader.replace(/void\s+main\s*\(\s*(?:void)?\s*\)\s*\{/,`
uniform vec2 cadClip[${b}];
void main() {
 vec2 pixel = gl_FragCoord.xy;
 bool inside = false;
 for(int i=0;i<${b};i++){
   vec2 a=cadClip[i], b=cadClip[(i+${b}-1)%${b}];
   if((a.y>pixel.y)!=(b.y>pixel.y)){
     if(pixel.x<(b.x-a.x)*(pixel.y-a.y)/(b.y-a.y)+a.x)inside=!inside;
   }
 }
 if(!inside)discard;`)},_.customProgramCacheKey=()=>g.customProgramCacheKey()+"|cad-clip:"+t.length,i.set(g,_),_}const d=[];return n.traverse(g=>{if(!g.geometry||!g.material)return;const _=g.material,m=g.onBeforeRender;g.material=Array.isArray(_)?_.map(u):u(_),g.onBeforeRender=function(p,b,E,...S){m.call(this,p,b,E,...S),f(p,E)},d.push({node:g,previousMaterial:_,previousRender:m})}),()=>{for(const{node:g,previousMaterial:_,previousRender:m}of d)g.material=_,g.onBeforeRender=m;for(const g of i.values())g.dispose()}}function ex(n,t,e){let i=Math.atan2(t.y-n.y,t.x-n.x);i>Math.PI/2&&(i-=Math.PI),i<=-Math.PI/2&&(i+=Math.PI);const r=e*.42;return{x:(n.x+t.x)/2-Math.sin(i)*r,y:(n.y+t.y)/2+Math.cos(i)*r,height:e,angle:i,align:"center",text:String(+Math.hypot(t.x-n.x,t.y-n.y).toFixed(3))}}function Xa(n,t){const e=n.angle||0,i=n.align==="center"?t/2:0,r=Math.cos(e),s=Math.sin(e);return[{x:n.x-r*i,y:n.y-s*i},{x:n.x+r*(t-i),y:n.y+s*(t-i)}]}const qe={colors:[["#B0333A","#C24142","#DF514C","#FD7775","#FDA5A1","#FEBBB2","#4D3734"],["#893643","#B13A49","#DA4B57","#FD9695","#FCCDBF"],["#B13944","#FC7A8C","#D36F7B"],["#7A3A3D","#C66E89","#975969"],["#713A38","#CA6079","#E690A9","#F2B7C6"],["#DD4C33","#F6582C","#FC7F31","#FC9362","#FCB18A","#FCC09C","#FDDFC5","#FDEDDD"],["#D15736","#FC7A2B","#FD8935","#FC833C","#FC974B"],["#CB582F","#E57F2B","#EA903B","#FBBC68","#FDD4A2"],["#FDC674","#FBEDD1","#B7AC9E"],["#F75C2B","#FB925E","#FCB996"],["#FCCB91","#967A66"],["#8D413B","#B65043","#AE4A43","#C37F81","#FBB091","#FDCCB1","#FCD9BE","#FCE8D3","#FCEFDE"],["#91453D","#713F3B","#9F5749","#C06B4F","#E0916D","#FAB891"],["#61413B","#744D41","#97604E","#B87455","#FDC492"],["#904D37","#90543C","#B9764A","#D18B5F","#D78F63","#EBBB87","#FCDAB4"],["#433A36","#6A4E43","#8D7352","#C6A680","#E5C49C","#F5DCBA","#F0E1CB","#4A433B"],["#63473D","#8E5B44","#CB9861","#EFBD8A","#FCDBB1","#FDEACD"],["#5C4A46","#705752","#92746D","#B1928A","#CFB6AB"],["#4C3D2F","#67533E","#A09171","#E7D5AA"],["#9E5436","#E8844E","#FDAA80","#FCB29A"],["#FCC113","#FDE908","#FDEC32","#FDE957","#F7FC8E","#F4FBAF","#F4FCC9","#595949"],["#FBA924","#FDB00E","#FDAC26","#FDC526","#FCE854","#FDF270","#464332"],["#B89364","#E59F45","#FBC877","#FCCB71"],["#FA982D","#FCB53C","#FBCC80"],["#3BA43C","#6CC039","#81CF3F","#9FD23D","#BCCE41","#E3EB45","#F7F170","#F9F6BD"],["#769648","#A2CA44","#D1EE97"],["#9AB039","#A7C235","#F1E667"],["#59985F","#A4E195","#8AA57B"],["#5A6F46","#88955E","#CED6A5"],["#544F3B","#6D6046","#947C45","#A59D5E","#C4B283"],["#068542","#498248","#3D9F4A","#49C065","#5CCB7B","#B5EECD","#D3F3DC","#E0F4E2"],["#10824D","#207B4D","#1B8459","#5EAF45","#A7D69B"],["#3B5446","#44604B","#89A165","#A6BD82","#EBF1B6"],["#4C8D67","#CFE09B","#E3E8B4"],["#768460","#9FB173","#808A68"],["#52513A","#77855D","#6E785D"],["#097881","#028491","#04ADBF","#42D1E2","#77E0E5","#D3F3EC","#E4F5EC","#484E4A"],["#387877","#14B297","#31C8AC","#B6ECD7","#CFEDDD"],["#70D5B7","#59988A"],["#56D19F","#70DABC","#72B2A5"],["#06867E","#35CBC6","#3B9F9F"],["#5BB1B1","#71CFCF","#71A5A7"],["#3F5D5D","#557979","#71A29E","#EAF3EC"],["#5C5F54","#5E6451","#91967D","#DDE2DC"],["#0476A9","#0091C6","#00ABD1","#3EC8E7","#7FE2E8","#AEEAEC","#CBF2EE","#E0F6EE"],["#27629B","#0F8AC1","#0092BF","#6DCEE9"],["#364BAF","#2251B4","#2D71AB","#2C9EDB","#5E9AD1","#98D2EC","#425058"],["#3C4364","#1F5072","#4F8DB1","#79CDF3"],["#5090B7","#ACD5E7","#AEC8D0"],["#85C2CA","#79A4AE"],["#383A95","#3A6AB8","#8EB7DF","#DBE6EB"],["#453A87","#332C4C"],["#3C4857","#3F6882","#5A98B7","#7EB4CA","#A7D0DF"],["#45455F","#4F699D","#92A4D2","#A1ACD5","#BCBAD6","#D2CFE1","#EAE8EA"],["#506083","#5C7AB8","#9895B8"],["#3E3A45","#606C80","#7E8CA0","#BDC2D2"],["#9499B4","#C9CFE2","#989EAA"],["#513F5C","#935E8A","#BD71A4","#B37CDE","#DDB7D9","#F9E2E9","#FBEAEA","#645E5D"],["#685F8E","#9975A7","#CB9FCB"],["#5D577C","#8680A1","#A6A2C5","#D9D4DF"],["#53454D","#AB8798","#CCAAB8","#E0C8CC"],["#C43B6A","#F351A7","#FC669D","#FDC5E9","#FCE3E9","#FDEDED","#FCF1ED"],["#A33F5E","#AB446D","#EB5677","#FC81A0","#F8B0B9","#FDDBE5","#433438"],["#BF3B4C","#EA5471","#FB8FAA","#FDB1C6"],["#D46E8F","#EF9EAA","#A9848D"],["#FC9891","#8E5C59"],["#DE76A9","#F5BFD4","#C4A9AD"],["#753E3F","#9B4F80","#E3A2CC"],["#554143","#AF7889","#D9A3B3","#F0CED4"],["#CD4739","#E74F3D","#FCA082","#FCCDB7","#FEDDCC","#FDE9DD","#FBEFE5","#544E4B"],["#DE4B47","#F35F5C","#FCB39C","#FECBB8"]],hue:["#050505","#0E0E0E","#060606","#0C0C0C","#050505","#080707","#060606","#0B0B0B","#000000","#39393A","#FCFCFC","#B0B0B0","#0E0D0E","#403B3D","#403A3D","#3F393B","#3E3839","#F5F5EC","#F5F4EE","#3C112C","#FB8DD7","#FB94BB","#FDA749","#FAAA41","#FBDC3C","#F5DC43","#F6FC6B","#EFFC6D","#63B53E","#5DB63F","#44CFDF","#41CFE0","#0090EC","#0F8EEB","#4E60D5","#4D5FD4","#0A090A","#090909","#0A0A0A","#0E0E0D","#0C0C0C","#0F1010","#0C0C0C","#0C0B0C","#0E0E0E","#070707","#0D0D0D","#0B0B0B","#0F0F0F","#111111","#090909","#151515","#090909","#070707","#050505","#090909","#050505","#0A0A0A","#070605","#090909","#0E0D0D","#0B0B0B","#0F0F0F","#080707","#0C0C0C","#0D0D0D","#0D0D0D","#151515","#0A090A","#0E0E0E","#070707","#090909"],gray:["#504844","#49433F","#413B39","#403B39","#3B3A39","#F3F3EC","#F3F3EB","#ECEEE7","#E2E6E2","#DFE5E2","#CBD2D5","#B1BDC1","#AFBBC1","#97A2AB","#798590","#79848E","#616B74","#545A62","#545961","#4A4B51","#46464B","#454549","#433B40","#0D0C0C","#E2E4DD","#DADCD6","#D5D7D2","#C0C4C4","#B0B4B6","#A0A6A8","#868B8F","#7D8186","#6A6E72","#55585D","#525357","#4F4D50","#464347","#454043","#433F40","#3F383B","#373335","#E7E5DE","#E6E4DD","#D8D6CE","#C5C3BD","#C4C2BD","#AAA7A1","#8C8A85","#8A8983","#716F6B","#605E5B","#5F5D5A","#4C4A48","#3A3537","#3A3537","#3B3639","#3D383A","#3C383B","#F2EFE3","#F4F0E3","#EFEBDE","#ECE7D8","#E4DDCE","#DAD3C2","#D0CAB6","#C3BCAA","#A8A08C","#9D9587","#8B8275","#766D62","#6C655C","#5B554E"]},me=88,ge=140,Xi="#FFB13B",ec=qe.colors.length,ss=360/ec,nc=100-3/4,li=(n,t)=>[me+n*Math.cos(t*Math.PI/180),ge+n*Math.sin(t*Math.PI/180)],ai=(n,t,e="none",i=0)=>'<path d="'+n+'" fill="'+t+'" stroke="'+e+'" stroke-width="'+i+'" stroke-linejoin="round"/>';function xs(n,t,e,i){let r=li(t,e),s=li(t,i),a=li(n,i),o=li(n,e);return"M"+r.join(" ")+"A"+t+" "+t+" 0 0 1 "+s.join(" ")+"L"+a.join(" ")+"A"+n+" "+n+" 0 0 0 "+o.join(" ")+"Z"}const yr=(n,t,e,i,r,s="")=>'<text x="'+n+'" y="'+t+'" font-size="'+i+'" fill="'+r+'" text-anchor="middle" dominant-baseline="central" '+s+">"+e+"</text>",ys=(n,t,e,i,r="none",s=0)=>'<circle cx="'+n+'" cy="'+t+'" r="'+e+'" fill="'+i+'" stroke="'+r+'" stroke-width="'+s+'"/>',nx=n=>[1,3,5].map(t=>parseInt(n.slice(t,t+2),16)),hi=n=>{let[t,e,i]=nx(n);return .299*t+.587*e+.114*i},Qh=n=>hi(n)<75?"#C4B8B0":"#241D1D";for(let n of qe.colors)for(;n.length>2&&hi(n.at(-2))-hi(n.at(-1))>52;)n.pop();qe.colors[5][3]=Xi;const Zr=[["펜","#ECECEC","1.6"],["형광펜","#368CC6","5.0"],["가는 펜","#61B779","0.5"],["지우개","#CFCFCF",""],["올가미","#C5C5C5",""],["지시선","#EFEFEF",""],["거리","#9C77B0",""],["구름선","#E6E6E6",""],["화살표","#CFCFCF",""]],Rl=['<path d="M5.1 15.1 15.7 4.5l3.8 3.8L8.9 18.9 4 20zM5.1 15.1l3.8 3.8M13.9 6.3l3.8 3.8M4 20l2.1-2.1"/><path d="M17.2 4l1.1-1.1 2.8 2.8L20 6.8" stroke-width="1.15"/>','<path d="M6.1 13.2 15.9 3.4l4.7 4.7-9.8 9.8-3.9-.6-2.4 2.4-2-2 2.4-2.4zM12.8 6.5l4.7 4.7M6.1 13.2l4.7 4.7"/><path d="M2.5 21h7.5" opacity=".65"/>','<path d="M5.6 16.5 17 5.1l2 2L7.6 18.5 4 20zM14.9 7.2l2 2M5.6 16.5l2 2M4 20l-1 1M17 5.1l1.7-1.7 2 2L19 7.1"/><path d="M9.4 13.8l4.3-4.3" opacity=".5"/>','<path d="M3.7 13.3 13.4 3.6a1.2 1.2 0 0 1 1.7 0l5.3 5.3a1.2 1.2 0 0 1 0 1.7l-8.8 8.8H8.1zM9.1 7.9l7.1 7.1M11.6 19.4H21"/>','<path d="M8 19.3C3.5 18.7 2.2 14.8 4 10.4 5.8 6 11.8 3.4 16.8 5.2 22.2 7 21.9 13 18.3 16.3L14 18.2" stroke-dasharray="2.2 1.6"/><rect x="8.5" y="17" width="4.2" height="4.2" rx=".15"/>','<path d="M4 19 11.5 10.5H17M13.4 6.6H21M13.4 3.6H19.5M4 19l1.1-4.8M4 19l4.7-1.3"/><path d="M7.4 14.9l-3.4 4.1 4.5-1.3z" fill="currentColor" stroke="none"/>','<path d="M5 4v16M19 4v16M3 12h18M3.5 13.5l3-3M17.5 13.5l3-3M9 7h6" />','<path d="M5 18a3.6 3.6 0 0 1-1-7.1 4.4 4.4 0 0 1 7.2-5.2 4.4 4.4 0 0 1 7.9 4.2 3.8 3.8 0 0 1-.9 7.4 4 4 0 0 1-6.5 1.2 3.8 3.8 0 0 1-6.7-.5Z"/>','<path d="M4 20 19.3 4.7M12.7 6.1l7.1-2-2 7.1"/><path d="M19.8 4.1l-4.5 4.5 2.5 2.6z" fill="currentColor" stroke="none"/>'],Dl=["#181818","#188EDA","#4CB66D",Xi,"#9972B3","#F4F4F0","#F05A58"];function ix(n){let s='<defs><clipPath id="quickClip"><rect x="11" y="254" width="'+22*Dl.length+'" height="19" rx="3"/></clipPath></defs><g clip-path="url(#quickClip)">';return Dl.forEach((a,o)=>{s+='<rect x="'+(11+o*22)+'" y="254" width="22" height="19" fill="'+a+'"/>',a===n&&(s+=ys(11+(o+.5)*22,254+19/2,2.1,hi(a)>120?"#232323":"#E5E5E5"))}),s+"</g>"}const as=["pen","highlight","fountain","erase","lasso","leader","dim","cloud","arrow"],Sn=[0,1,2,9,3,4,5,6,7,8],rx=n=>-126+n*36,sx='<path d="M6 6 18 18M18 6 6 18"/>';function ax(){return'<g id="collapsedToggle" role="button" tabindex="0" aria-label="마크업 시작" style="pointer-events:auto">'+ys(me,ge,26,"#242424","#a47c42",1.15)+'<g transform="translate('+(me-12)+" "+(ge-12)+')" color="'+Xi+'" fill="none" stroke="'+Xi+'" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">'+Rl[0]+"</g>"+ys(me,ge,29,"transparent")+"</g>"}function ox(n="#F4F4F0",t=0,e=2.5,i=()=>!0,r=!1){let s="";for(let a=0;a<Sn.length;a++){let o=Sn[a],l=rx(a),c=o===9,h=r&&o===t,f=c||r&&i(as[o]),[u,d]=li(!c&&Zr[o][2]?58.5:61,l);const g=c?r?"마크업 종료":"마크업 시작":Zr[o][0];s+='<g data-slot="'+a+'" data-action="'+(c?"exit":as[o])+'" role="button" tabindex="'+(f?"0":"-1")+'" aria-label="'+g+'" aria-disabled="'+!f+'" aria-pressed="'+(c?r:h)+'">',s+=ai(xs(45,h?80:78,l-17.4,l+17.4),h?"#F4F4F2":"#101010",h?"#D7D7D7":"#383838",h?.3:.55);let _=c?Xi:h?"#292929":f?"#D5D7DA":"#676767";if(s+='<g transform="translate('+(u-8.5)+" "+(d-8.5)+') scale(.71)" color="'+_+'" fill="none" stroke="'+_+'" stroke-width="1.38" stroke-linecap="round" stroke-linejoin="round">'+(c?r?sx:Rl[0]:Rl[o])+"</g>",!c&&Zr[o][2]){let[m,p]=li(72,l);s+=yr(m,p,Zr[o][2],6.6,h?"#292929":"#A5A5A5",'font-weight="500"')}(c||o===1||o===2||o===6)&&(s+=ai(xs(44,46,l-13,l+13),c?Xi:Zr[o][1])),s+="</g>"}return s+='<g id="hubCenter">',s+=ys(me,ge,44,"#2C2C2C","#505050",.55),s+=ai("M"+(me-24)+" "+(ge-27)+"h13","none","#EEEEEE",1.65),s+=yr(me+8,ge-27,t===3?"ERASE":e.toFixed(1)+" px",8.1,"#E1E1E1",'font-weight="500" data-wheel-weight="true"'),s+='<circle data-wheel-swatch cx="'+me+'" cy="'+ge+'" r="15" fill="'+n+'"/>',s+=ys(me-29,ge+7,4.7,"none","#DCDCDC",.85)+ai("M"+(me-29)+" "+(ge+2)+"a5.1 5.1 0 0 1 0 10.2Z","#DCDCDC"),s+=ai("M"+(me+23)+" "+(ge+6)+"c2 0 2 -4 4 -4s2 8 4 8 2 -4 4 -4","none","#D1D1D1",.85),s+=yr(me-22,ge+25,t===1?"40%":"100%",7.9,"#BDBDBD")+yr(me+21,ge+25,"INK",7.9,"#BDBDBD"),s+='<circle id="colorToggle" role="button" tabindex="0" aria-label="색상 팔레트" cx="'+me+'" cy="'+ge+'" r="44" fill="transparent"/></g>',s}function tf(n,t,e,i){let r="",s=n.length,a=360/s;for(let o=0;o<s;o++){const l=100-o*a,c=n[o],h=l-a/2;let f=c;if(i==="hue"&&hi(c)<25&&(f="none"),f!=="none"&&(r+=ai(xs(t,e,l-a+.05,l-.05),f,"none"),i==="gray"&&o%2===0&&hi(c)>46||i==="hue"&&hi(c)>100&&o%3===0)){let[u,d]=li((t+e)/2,h),g=h+90;g>90&&g<270&&(g+=180),r+=yr(u,d,i==="gray"?String(o%10):"•",7.1,Qh(c),'transform="rotate('+g+" "+u+" "+d+')"')}}return r}const lx=tf(qe.hue,210,232,"hue"),cx=tf(qe.gray,244,267,"gray");function ux(n){let t=nc-n*ss,e=t-ss/2,i="";return qe.colors[n].forEach((r,s)=>{const a=272+s*26.4,o=a+26.4;i+=ai(xs(a,o,t-ss+.025,t-.025),r,"none");let[l,c]=li((a+o)/2,e),h=e+90;for(;h>90;)h-=180;for(;h<-90;)h+=180;const f=String(n+1).padStart(2,"0")+"·"+(s+1);i+=yr(l,c,f,7.3,Qh(r),'font-weight="550" transform="rotate('+h+" "+l+" "+c+')"')}),i}const hx=n=>nc-(n+.5)*ss,Mr=n=>Math.max(0,Math.min(1,n)),ba=n=>1-Math.pow(1-Mr(n),3);function fx(n,t){let e=.09+t*37%71/71*.3;return{f:ba((n-e)/(.82-e)),op:Mr((n-e)*10)}}function dx(){let n='<g id="palette"><g id="rotation"><g id="categories">'+lx+'</g><g id="neutrals">'+cx+"</g>";for(let t=0;t<ec;t++)n+='<g class="spoke" id="spoke'+t+'">'+ux(t)+"</g>";return n+'</g></g><g id="hub" style="pointer-events:auto"></g><g data-wheel-indicator aria-hidden="true" style="pointer-events:none">'+ai(xs(78.5,80,-143.4,-108.6),Xi,"none")+'</g><g id="quick" style="pointer-events:auto"></g>'+ax()}let px=0;function ef({host:n=document.getElementById("wheelMount"),onTool:t,onColor:e,onToggle:i=()=>{},toolFor:r=()=>!0}){var bt;const s=++px;n.innerHTML='<svg data-wheel="'+s+'" xmlns="http://www.w3.org/2000/svg" aria-label="마크업 툴휠" role="group" font-family="system-ui,sans-serif"><g transform="translate(0 -52)">'+dx()+"</g></svg>";const a=n.firstElementChild,o=a.querySelector("#palette"),l=a.querySelector("#rotation"),c=a.querySelector("#categories"),h=a.querySelector("#neutrals"),f=a.querySelector("#hub"),u=a.querySelector("#quick"),d=a.querySelector("#collapsedToggle"),g=Array.from({length:ec},($,Y)=>a.querySelector("#spoke"+Y));let _=0,m=0,p=0,b="#ff6666",E=0,S=2.5,D=0,C=0,A=null,w=!1,y=!1,v=0,R=!1;const F=matchMedia("(prefers-reduced-motion: reduce)"),N=()=>F.matches,G=a.querySelector("[data-wheel-indicator]");let K=0,W=0,Q=null,k=null,nt=null;function at(){cancelAnimationFrame(W),W=0,K=Sn.indexOf(E)*36,G.setAttribute("transform","rotate("+K+" "+me+" "+ge+")")}function vt(){if(cancelAnimationFrame(W),W=0,!w||!y||N()){at();return}const $=K,Y=Sn.indexOf(E)*36,M=(Y-$+540)%360-180,x=performance.now();if(Math.abs(M)<.1){at();return}const L=z=>{const q=Mr((z-x)/250);K=$+M*ba(q),G.setAttribute("transform","rotate("+K+" "+me+" "+ge+")"),q<1?W=requestAnimationFrame(L):at()};W=requestAnimationFrame(L)}function Ct(){N()&&(at(),k==null||k.cancel(),nt==null||nt.cancel(),cancelAnimationFrame(D),cancelAnimationFrame(C),_=m,dt())}(bt=F.addEventListener)==null||bt.call(F,"change",Ct);function $t(){const $=n.clientWidth,Y=n.clientHeight;if(!$||!Y)return;let M=Math.min(1,$/610,Y/650);n.parentElement.style.setProperty("--wheel-scale",String(M)),a.setAttribute("viewBox","0 0 "+$/M+" "+Y/M),a.setAttribute("preserveAspectRatio","none")}const J=new ResizeObserver($t);J.observe(n);function it(){const $=y;f.style.visibility=$?"visible":"hidden",f.style.pointerEvents=$?"auto":"none",f.querySelectorAll("[data-slot]").forEach(M=>{M.style.opacity="1",M.setAttribute("tabindex",$&&M.getAttribute("aria-disabled")!=="true"?"0":"-1")});const Y=f.querySelector("#hubCenter");if(Y){Y.style.opacity=w?"1":".7";const M=Y.querySelector("#colorToggle");M==null||M.setAttribute("tabindex",$&&w?"0":"-1"),M==null||M.setAttribute("aria-disabled",String(!w))}d.style.visibility="hidden",d.style.pointerEvents="none",d.setAttribute("tabindex","-1"),u.style.visibility=$&&_<.199?"visible":"hidden",u.style.opacity=String((w?1:.55)*Mr(1-_*5)),u.style.pointerEvents=$&&w&&!m?"auto":"none",a.style.pointerEvents=y&&w&&m?"auto":"none",G.style.visibility=$&&w?"visible":"hidden",a.dataset.markup=String(w),a.dataset.expanded=$?"1.000":"0.000"}function dt(){o.style.visibility=y&&w&&_>.001?"visible":"hidden",o.style.opacity=Mr(_*10),n.parentElement.classList.toggle("wheel-open",!!(y&&w&&m));const $=Y=>"translate("+me+" "+ge+") scale("+Y+") translate("+-me+" "+-ge+")";c.setAttribute("transform",$(.26+.74*ba(_/.58))),h.setAttribute("transform",$(.26+.74*ba((_-.055)/.61))),g.forEach((Y,M)=>{let{f:x,op:L}=fx(_,M),z=hx(M)*Math.PI/180,q=-(1-x)*195;Y.setAttribute("transform","translate("+q*Math.cos(z)+" "+q*Math.sin(z)+")"),Y.style.opacity=L}),it()}function ot(){l.setAttribute("transform","rotate("+p+" "+me+" "+ge+")")}function Et(){const $=Q,Y={active:b,selected:E,weight:S,mode:w,available:y};if($&&Object.keys(Y).every(L=>Y[L]===$[L])){it();return}const M=f.querySelector("[data-wheel-swatch]"),x=M?getComputedStyle(M).fill:$==null?void 0:$.active;k==null||k.cancel(),nt==null||nt.cancel(),f.innerHTML=ox(b,E,S,r,w),u.innerHTML=ix(b).replaceAll("quickClip","quickClip"+s),Q=Y,w&&y&&($!=null&&$.mode)&&$.available?($.selected!==E&&vt(),$.active!==b&&(k=Hi(f.querySelector("[data-wheel-swatch]"),[{fill:x},{fill:b}],250)),($.weight!==S||$.selected===3!=(E===3))&&(nt=Hi(f.querySelector("[data-wheel-weight]"),[{opacity:.4},{opacity:1}],220))):at(),it()}function At($){if(!y||!w)return;m=$,cancelAnimationFrame(D),cancelAnimationFrame(C);const Y=_,M=performance.now(),x=N()?1:($?700:370)*Math.max(.18,Math.abs($-Y)),L=z=>{if(R||!w)return;let q=Mr((z-M)/x);_=Y+($-Y)*q,dt(),q<1&&(D=requestAnimationFrame(L))};D=requestAnimationFrame(L)}function It(){m=_=0,cancelAnimationFrame(D),cancelAnimationFrame(C),A=null,dt()}function Zt($,Y=!1){$=!!($&&y),!($===w&&!Y)&&(w=$,It(),cancelAnimationFrame(v),Et())}function Nt($){y=!!$,n.hidden=!y,y?($t(),Zt(!1,!0)):(Zt(!1,!0),n.parentElement.classList.remove("wheel-open"))}function ae($){let Y=a.createSVGPoint();return Y.x=$.clientX,Y.y=$.clientY,Y=Y.matrixTransform(a.getScreenCTM().inverse()),Y.y+=52,{x:Y.x,y:Y.y,r:Math.hypot(Y.x-me,Y.y-ge),a:Math.atan2(Y.y-ge,Y.x-me)*180/Math.PI}}const P=$=>($%360+360)%360;function Ae($){let Y=P(nc-($.a-p)),M=Math.floor(Y/ss),x=Math.floor(($.r-272)/26.4);if(x>=0&&qe.colors[M]&&x<qe.colors[M].length)return qe.colors[M][x];let L=Math.floor(P(100-($.a-p))/(360/qe.gray.length));return $.r>=244&&$.r<=267?qe.gray[L]:$.r>=210&&$.r<=232&&hi(qe.hue[L])>=25?qe.hue[L]:null}function kt($){b=$,e($),Et()}function Gt($){if($===9){i(!w);return}const Y=as[$];w&&r(Y)&&(E=$,t(Y),Et(),m&&At(0))}return a.addEventListener("pointerdown",$=>{if(!y)return;cancelAnimationFrame(C);let Y=ae($);if(w){if(!m&&Y.r>81&&!(Y.y>=254&&Y.y<=273&&Y.x>=11&&Y.x<165))return}else if(Y.r<45||Y.r>81||Sn[Math.round(P(Y.a+126)/36)%Sn.length]!==9)return;a.setPointerCapture($.pointerId),A={...Y,last:Y.a,time:performance.now(),velocity:0,moved:!1,pointerId:$.pointerId,mode:w},$.stopPropagation(),$.preventDefault()}),a.addEventListener("pointermove",$=>{if(!A||A.pointerId!==$.pointerId||!w||!m||A.r<190)return;let Y=ae($);if(Math.hypot(Y.x-A.x,Y.y-A.y)>5&&(A.moved=!0),!A.moved)return;let M=(Y.a-A.last+540)%360-180,x=performance.now();p+=M,A.velocity=.6*A.velocity+.4*M/Math.max(8,x-A.time),A.time=x,A.last=Y.a,ot(),$.stopPropagation()}),a.addEventListener("pointerup",$=>{if(!A||$.pointerId!==A.pointerId)return;let Y=A,M=ae($);if(A=null,$.stopPropagation(),!(!y||Y.mode!==w)){if(!w){M.r>=45&&M.r<=81&&Sn[Math.round(P(M.a+126)/36)%Sn.length]===9&&i(!0);return}if(Y.moved){if(N())return;let x=performance.now()-Y.time>90?0:Math.max(-1.3,Math.min(1.3,Y.velocity)),L=performance.now();const z=q=>{if(!w||!m)return;let V=Math.min(32,q-L);L=q,p+=x*V,x*=Math.exp(-V/135),ot(),Math.abs(x)>.009&&(C=requestAnimationFrame(z))};C=requestAnimationFrame(z);return}if(M.r<45){At(m?0:1);return}if(M.r<=81){let x=Math.round(P(M.a+126)/36)%Sn.length;Gt(Sn[x]);return}if(!m&&M.y>=254&&M.y<=273&&M.x>=11&&M.x<165){kt(Dl[Math.floor((M.x-11)/22)]);return}if(m){let x=Ae(M);x?(kt(x),At(0)):(M.r>510||M.r<180)&&At(0)}}}),a.addEventListener("pointercancel",()=>A=null),a.addEventListener("lostpointercapture",()=>A=null),a.addEventListener("wheel",$=>{w&&m&&($.preventDefault(),p+=$.deltaY*.22,ot())},{passive:!1}),a.addEventListener("keydown",$=>{var M,x;if($.key==="Escape"&&w){$.preventDefault(),m?At(0):i(!1);return}if(!["Enter"," "].includes($.key))return;const Y=(x=(M=$.target).closest)==null?void 0:x.call(M,"[data-action],#collapsedToggle,#colorToggle");Y&&($.preventDefault(),Y.id==="collapsedToggle"&&!w?i(!0):Y.id==="colorToggle"&&w?At(m?0:1):Y.dataset.action&&(w||Y.dataset.action==="exit")&&Gt(Y.dataset.action==="exit"?9:as.indexOf(Y.dataset.action)))}),Et(),dt(),ot(),Nt(!1),{show:Zt,setAvailable:Nt,setTool($){let Y=as.indexOf($);Y>=0&&(E=Y,Et())},setColor($){b=$,Et()},setWeight($){Number.isFinite($)&&(S=$,Et())},destroy(){var $;R=!0,Nt(!1),($=F.removeEventListener)==null||$.call(F,"change",Ct),cancelAnimationFrame(W),k==null||k.cancel(),nt==null||nt.cancel(),J.disconnect(),cancelAnimationFrame(v),cancelAnimationFrame(D),cancelAnimationFrame(C),n.parentElement.classList.remove("wheel-open"),n.replaceChildren()}}}const Sr=(n,t,e)=>({x:n.x+(t.x-n.x)*e,y:n.y+(t.y-n.y)*e,...n.w!=null?{w:n.w+(t.w-n.w)*e}:{}});function Pl(n,t,e,i){const r=e.x-t.x,s=e.y-t.y,a=Math.hypot(r,s),o=a?r/a:1,l=a?s/a:0,c=d=>({x:(d.x-t.x)*o+(d.y-t.y)*l,y:(d.y-t.y)*o-(d.x-t.x)*l}),h=[];let f,u=!1;for(let d=1;d<n.length;d++){const g=n[d-1],_=n[d],m=c(g),p=c(_),b=p.x-m.x,E=p.y-m.y,S=b*b+E*E;if(!S)continue;if(Math.min(m.x,p.x)>a+i||Math.max(m.x,p.x)<-i||Math.min(m.y,p.y)>i||Math.max(m.y,p.y)<-i){f||(f=[g],h.push(f)),f.push(_);continue}const D=[0,1],C=A=>{A>0&&A<1&&D.push(A)};E&&(C((i-m.y)/E),C((-i-m.y)/E));for(const A of[0,a]){const w=(A-m.x)*b-m.y*E,y=(A-m.x)*E+m.y*b,v=S*i*i-y*y;v>0&&(C((w-Math.sqrt(v))/S),C((w+Math.sqrt(v))/S))}D.sort((A,w)=>A-w);for(let A=1;A<D.length;A++){const w=D[A-1],y=D[A],v=(w+y)/2;if(y-w<1e-10)continue;const R=m.x+b*v;Math.hypot(R-Math.max(0,Math.min(a,R)),m.y+E*v)<i?(u=!0,f=null):(f||(f=[w?Sr(g,_,w):g],h.push(f)),f.push(y===1?_:Sr(g,_,y)))}}return u?h:[n]}function Ms(n,t){let e=!1;for(let i=0,r=t.length-1;i<t.length;r=i++){const s=t[i],a=t[r];s.y>n.y!=a.y>n.y&&n.x<(a.x-s.x)*(n.y-s.y)/(a.y-s.y)+s.x&&(e=!e)}return e}function mx(n){if(n.length<3)return n;const t=[n[0]];for(let e=1;e<n.length-1;e++){const i=t.at(-1),r=n[e],s=Sr(r,n[e+1],.5);t.push(Sr(Sr(i,r,.5),Sr(r,s,.5),.5),s)}return t.push(n.at(-1)),t}const gx=new Set([-3,-2,-1,0,5,9,13,15,18,20,25,30,35,40,50,53,60,70,80,90,100,106,120,140,158,200,211]),_x=new Set(["TEXT","MTEXT","ATTRIB","ATTDEF"]);function nf(){let n=0;const t=new Map,e=new Map,i=new Set,r=new Set,s={layers:new Map,styles:i,max:0n};let a="",o="",l="",c=0,h=0,f=0;const u=[];function d(D,C=h){f++,u.length<4&&u.push(C+"행 "+D)}let g=new Map,_=0,m=!1;function p(){var y;if(!l)return;const D=v=>g.get(v),C=D(2),A=Number(D(70));if(l==="TABLE"&&C==="LAYER"&&(s.layerTable=D(5)),l==="ENDTAB"&&o==="LAYER"&&(s.layerEnd=n),l==="ENDSEC"&&a==="ENTITIES"&&(s.entitiesEnd=n),l==="BLOCK_RECORD"&&(C==null?void 0:C.toUpperCase())==="*MODEL_SPACE"&&(s.model=D(5)),l==="LAYER"&&C&&s.layers.set(C.toUpperCase(),{name:C,plot:D(390),visible:!(A&5)&&Number(D(62))>0&&D(290)!=="0"}),l==="SECTION")(a||!C||r.has(C))&&d("SECTION"),r.add(C),a=C;else if(l==="ENDSEC")(!a||o)&&d("ENDSEC"),a="";else if(l==="TABLE")o=C;else if(l==="ENDTAB")o="";else if(l==="STYLE"){if(A&1)(C!==""||!((y=D(3))!=null&&y.trim()))&&d("셰이프 파일 이름");else{const v=C==null?void 0:C.trim().toUpperCase();(!v||i.has(v))&&d("문자 스타일 이름"),i.add(v)}Number(D(41))>0||d("문자 폭")}else l==="LTYPE"?(_!==Number(D(73))||m)&&d("선종류 패턴"):l==="LAYER"?((!C||!D(6)||!(Math.abs(Number(D(62)))>=1&&Math.abs(Number(D(62)))<=255))&&d("레이어 속성"),(!D(390)||D(390)==="0")&&d("플롯 스타일")):_x.has(l)&&D(7)!=null&&!i.has(D(7).toUpperCase())&&d("미정의 문자 스타일");if(l==="LWPOLYLINE"&&Number(D(90))!==_&&d("폴리선 정점 수"),l==="SECTION"||l==="ENDSEC"||l==="EOF")return;const w=D(l==="DIMSTYLE"?105:5);if(w){if((!/^[1-9A-F][0-9A-F]*$/i.test(w)||t.has(w))&&d("객체 번호 "+w),/^[0-9A-F]{1,16}$/i.test(w)){const v=BigInt("0x"+w);v>s.max&&(s.max=v)}t.set(w,l)}}let b="";function E(D,C,A,w){const y=Number(D);if(c+=2,!/^\d+$/.test(D)||y>1071)return d("그룹 코드",c-1),!1;if(y===0){p(),n=A,l=C,h=c,g.clear(),_=0,m=!1,b="";return}if(l==="TABLE"&&g.get(2)==="LAYER"&&y===70&&(s.layerCount=[w+1,w+1+C.length]),y===370&&!gx.has(Number(C))&&d("선 굵기",c),y===440&&![1,2].includes(Number(C)>>>24)&&d("투명도",c),y>=10&&y<=59&&(!C.trim()||!Number.isFinite(Number(C)))&&d("숫자 값",c),l==="SECTION"&&g.get(2)==="HEADER"){y===9?b=C:b==="$HANDSEED"&&y===5&&/^[A-F0-9]{1,16}$/i.test(C)?(s.seed=[w+1,w+1+C.length],s.next=BigInt("0x"+C)):(b==="$LWDISPLAY"||b==="$PSTYLEMODE")&&(y!==290||!["0","1"].includes(C))?d(b,c):b==="$ACADVER"&&!["AC1021","AC1024","AC1027","AC1032"].includes(C)&&d("버전",c);return}if(l==="LTYPE"&&(y===49&&(m&&d("선종류 코드 75",c),_++),y===74&&(m=!!(Number(C)&6)),y===75&&(m=!1)),l==="LWPOLYLINE"&&y===10&&_++,(y>=330&&y<=369||y===390)&&C!=="0"){const v=y===390?"ACDBPLACEHOLDER":l==="LTYPE"&&y===340?"STYLE":"";(!e.has(C)||v)&&e.set(C,{line:c,expected:v})}g.has(y)||g.set(y,C)}function S(){p(),(a||o||l!=="EOF"||!["HEADER","TABLES","BLOCKS","ENTITIES","OBJECTS"].every(D=>r.has(D)))&&d("DXF 구역");for(const[D,C]of e)(!t.has(D)||C.expected&&t.get(D)!==C.expected)&&d("객체 참조 "+D,C.line);if(f)throw Error("DXF 검사 "+f+"건 · "+u.join(" / "));return s}return{pairValue:E,finish:S}}function Ll(n){const t=nf();let e=0;for(;e<n.length;){const i=e,r=n.indexOf(`
`,e);if(r<0)throw Error("DXF 그룹 코드 누락");const s=n.indexOf(`
`,r+1),a=n.slice(r+1,s<0?n.length:s).replace(/\r$/,"");if(t.pairValue(n.slice(e,r).trim(),a,i,r)===!1)break;e=s<0?n.length:s+1}return t.finish()}function vx(n,t,e){var A;const i=new TextDecoder().decode(n.slice(0,4096));if(!/\$ACADVER\r?\n\s*1\r?\nAC10(21|24|27|32)\b/.test(i))return null;const r=new TextDecoder("utf-8",{fatal:!0}).decode(n),s=Ll(r);if(!t.length)return new Blob([n],{type:"application/dxf"});const{model:a,layerTable:o,layerEnd:l,entitiesEnd:c,seed:h,layerCount:f,layers:u}=s;if(!a||!o||!l||!c||!h||!f||!((A=u.get("0"))!=null&&A.plot)||!s.styles.has("STANDARD"))throw Error("DXF 기본 테이블 누락");let d=s.max>=s.next?s.max+1n:s.next;const g=()=>(d++).toString(16).toUpperCase(),_=r.includes(`\r
`)?`\r
`:`
`,m=[],p=[];let b="FIELD-MARKUP";for(let w=2;u.has(b)&&!u.get(b).visible;w++)b="FIELD-MARKUP-"+w;if(u.has(b))b=u.get(b).name;else{const w=[0,"LAYER",5,g(),330,o,100,"AcDbSymbolTableRecord",100,"AcDbLayerTableRecord",2,b,70,0,62,1,6,"Continuous",290,1,370,-3,390,u.get("0").plot];m.push([...f,String(u.size+1)],[l,l,w.join(_)+_])}function E(w,y,v){p.push(0,w,5,g(),330,a,100,"AcDbEntity",8,b,62,1),v.color&&p.push(420,parseInt(v.color.slice(1),16)),p.push(100,y)}for(const w of t){const{paths:y,label:v}=e(w);for(const R of y){E("LWPOLYLINE","AcDbPolyline",w),p.push(90,R.length,70,0);for(const F of R)p.push(10,F.x,20,F.y)}if(v){E("TEXT","AcDbText",w);const R=v.height||w.size,F=v.align==="center"?Xa(v,R*v.text.length*.63)[0]:v;p.push(10,F.x,20,F.y,30,0,40,R,1,v.text.replace(/[\r\n\0]/g," "),7,"Standard"),v.angle&&p.push(50,v.angle*180/Math.PI),v.align==="center"&&p.push(72,1,11,v.x,21,v.y,31,0),p.push(100,"AcDbText",73,0)}}m.push([...h,g()],[c,c,p.join(_)+_]);const S=[];let D=0;for(const[w,y,v]of m.sort((R,F)=>R[0]-F[0]))S.push(r.slice(D,w),v),D=y;const C=S.join("")+r.slice(D);return Ll(C),new Blob([C],{type:"application/dxf"})}function rf(n){const t=/^[ \t]*0[ \t]*\r?\nSECTION\r?\n[ \t]*2[ \t]*\r?\nHEADER\r?\n/m.exec(n);if(!t)return n;const e=t.index+t[0].length,i=n.slice(e).split(/^[ \t]*0[ \t]*\r?\nENDSEC\r?$/m,1)[0],r=new Set(["$CETRANSPARENCY","$CMLEADERSTYLE","$HPCOLOR","$HPLAYER","$HPTRANSPARENCY","$HPBACKGROUNDCOLOR"]),a=i.split(/(?=^9\r?\n\$)/m).filter(o=>!r.has(o.split(/\r?\n/,2)[1])).join("").replace(/^([ \t]*9[ \t]*\r?\n\$LWDISPLAY\r?\n)[ \t]*70[ \t]*(?=\r?\n[ \t]*[01][ \t]*\r?$)/m,(o,l)=>l+"290");return n.slice(0,e)+a+n.slice(e+i.length)}function xx(n=()=>{},t=512*1024){let e=[],i=[],r=0,s=0,a=0,o="",l=!0,c=!1,h=!1,f=nf();function u(m,p){const b=String(m),E=s;s+=b.length+p.length+2,f.pairValue(b,p,E,E+b.length)}function d(){i.length&&(e.push(new Blob([i.join("")],{type:"application/dxf"})),i=[],r=0)}function g(m,p){u(m,p);const b=m+`
`+p+`
`;i.push(b),r+=b.length,r>=t&&d()}function _(){o=rf(o);for(const m of o.matchAll(/([^\n]*)\n([^\n]*)\n/g))u(Number(m[1]),m[2]);c=!0}return{push(m,p){if(typeof p!="string"||/[\r\n]/.test(p))throw Error("DXF 그룹 값 줄바꿈 오류");if(l){if(m===0&&p==="SECTION"&&(h=!0),m===0&&p==="ENDSEC"&&h?(o+=m+`
`+p+`
`,l=!1,_()):o+=m+`
`+p+`
`,o.length>2*1024*1024)throw Error("DXF 헤더 범위 초과")}else g(m,p);++a%25e4===0&&n(a,e.length)},finish(m){if(!c)throw Error("DXF 헤더 누락");const p=f.finish();if(f=null,!/^[0-9A-F]+$/i.test(m)||BigInt("0x"+m)<=p.max)throw Error("DXF 최종 객체 번호 불일치");const b=o.replace(/(\$HANDSEED\r?\n5\r?\n)[0-9A-F]+/i,(S,D)=>D+m);if(!/\$HANDSEED\n5\n[0-9A-F]+\n/i.test(b))throw Error("DXF 객체 번호 헤더 누락");d();const E=new Blob([b,...e],{type:"application/dxf"});return e=[],i=[],o="",E}}}const yx=5*1024*1024,Mx=64*1024*1024,qa=n=>(n==null?void 0:n.size)>yx,Sx={AC1012:"R13",AC1014:"R14",AC1015:"2000",AC1018:"2004",AC1021:"2007",AC1024:"2010",AC1027:"2013",AC1032:"2018 이상"};async function sf(n,t=1){var r,s,a;const e=[];if(!n||!/\.dwg$/i.test(n.name))return{eligible:!1,reasons:["DWG 원본이 아닙니다."],version:null};if(n.size<=6)return{eligible:!1,reasons:["DWG 헤더가 손상되었거나 파일이 너무 작습니다."],version:null};let i=null;try{i=await n.slice(0,6).text()}catch{e.push("원본 DWG 버전을 읽을 수 없습니다.")}return i!==null&&i!=="AC1015"&&e.push(/^AC[0-9]{4}$/.test(i)?"원본: DWG "+(Sx[i]||"미지원 버전")+" ("+i+"). 현재는 원본 DWG 2000만 시험 저장할 수 있습니다.":"DWG 버전 헤더가 올바르지 않습니다."),n.size>Mx&&e.push("64MiB 용량 제한을 초과했습니다."),qa(n)&&(globalThis.isSecureContext||e.push("대용량 저장에 보안 연결(HTTPS)이 필요합니다."),(s=(r=globalThis.navigator)==null?void 0:r.storage)!=null&&s.getDirectory||e.push("브라우저에 대용량 저장용 임시 파일 기능(OPFS)이 없습니다."),(a=globalThis.navigator)!=null&&a.locks||e.push("브라우저에 동시 저장 보호 기능(Web Locks)이 없습니다.")),t||e.push("마크업이 아직 없습니다. 필기 후 다시 저장하세요."),{eligible:e.length===0,reasons:e,version:i}}async function Ex(n){return(await sf(n)).eligible}function Ax(n,t,e,i){return new Promise((r,s)=>{const a=qa(n);if(i!=null&&i.aborted)return s(Error("DWG 저장을 취소했습니다."));const o=a?new Worker(new URL(""+new URL("nativeDwgLargeSaveWorker-6-Y_NQJZ.js",import.meta.url).href,import.meta.url),{type:"module"}):new Worker(new URL(""+new URL("nativeDwgWorker-qVHd1DlP.js",import.meta.url).href,import.meta.url),{type:"module"});let l=!1;const c=()=>h(s,Error("DWG 저장을 취소했습니다. 원본과 마크업을 유지합니다.")),h=(u,d)=>{l||(l=!0,clearTimeout(f),i==null||i.removeEventListener("abort",c),o.terminate(),u(d))},f=setTimeout(()=>h(s,Error("DWG 검사 시간이 초과되었습니다. 원본과 임시저장은 그대로 있습니다.")),a?48e4:12e4);i==null||i.addEventListener("abort",c,{once:!0}),o.onerror=()=>h(s,Error("DWG 전용 저장 엔진 오류. DXF/PDF 저장을 사용하세요.")),o.onmessageerror=()=>h(s,Error("DWG 저장 결과를 읽을 수 없습니다.")),o.onmessage=({data:u})=>{var d;if(u.phase){e==null||e(u.phase);return}if(u.error)return h(s,Error(u.error));if(!(u.bytes instanceof ArrayBuffer)||u.bytes.byteLength<7||new TextDecoder().decode(new Uint8Array(u.bytes,0,6))!=="AC1015"||!Number.isSafeInteger((d=u.report)==null?void 0:d.records)||u.report.records<=0||u.report.added!==t.length+1)return h(s,Error("DWG 저장 결과 또는 필기 개수 검증이 일치하지 않습니다."));h(r,{blob:new Blob([u.bytes],{type:"application/acad"}),report:u.report})},o.postMessage({file:n,items:t})})}const ku={pen:[1,!1],cloud:[1,!1],arrow:[2,!1],leader:[3,!0],dim:[3,!0],label:[0,!0]},Li=n=>typeof n=="number"&&Number.isFinite(n)&&Math.abs(n)<1e12,hn=(n,t)=>{throw Error("DWG 필기 "+(n+1)+"번째 · "+t+" · 원본과 필기를 보존합니다.")},da=n=>n&&Li(n.x)&&Li(n.y),bx=n=>new TextEncoder().encode(n).length;function Tx(n,t,e){if(!Array.isArray(n)||!n.length)throw Error("저장할 마크업이 없습니다.");const i=[];let r=0;return n.forEach((s,a)=>{(!s||!Object.hasOwn(ku,s.kind)||!Array.isArray(s.points)||!s.points.length||!s.points.every(da)||!Li(s.size)||s.size<=0)&&hn(a,"필기 형상 오류");const[o,l]=ku[s.kind];l&&s.kind!=="dim"&&(typeof s.text!="string"||!s.text.trim())&&hn(a,"필기 문자 누락");const c=s.color??"#ff6666";/^#[0-9a-f]{6}$/i.test(c)||hn(a,"색상 오류");const h=parseInt(c.slice(1),16),{paths:f,label:u}=t(s);(!Array.isArray(f)||f.length!==o||!!u!==l)&&hn(a,"필기 구성 누락");const d=s.weight??2.5;(!Li(d)||d<=0)&&hn(a,"선 굵기 오류");for(const g of f){(!Array.isArray(g)||g.length<2||!g.every(da))&&hn(a,"선 또는 화살표 끝점 누락");for(let _=0;_<g.length-1;){const m=Math.min(g.length,_+8192),p=g.slice(_,m),b=p.map(E=>(E.w??d)*s.size/18);b.every(E=>Li(E)&&E>0)||hn(a,"선 굵기 오류"),i.push({kind:"path",xy:p.flatMap(E=>[E.x,E.y]),widths:b,rgb:h}),r+=p.length,_=m-1}}if(u){const g=u.text,_=u.height??s.size,m=u.angle??0;(typeof g!="string"||!g.trim()||g.includes("\0")||bx(g)>255)&&hn(a,"DWG 2000 문자 길이 또는 내용 제한 (DXF/PDF 사용)"),(!da(u)||!Li(_)||_<=0||!Li(m)||!["center",void 0].includes(u.align))&&hn(a,"문자 위치 오류");const p=u.align==="center",b=p?e(u,_*g.length*.63)[0]:u;da(b)||hn(a,"문자 기준점 오류"),i.push({kind:"text",x:b.x,y:b.y,h:_,angle:m,center:p,ax:u.x,ay:u.y,text:g,rgb:h})}(i.length>2499||r>1e5)&&hn(a,"DWG 시험 저장 안전 한도 초과 (DXF/PDF 사용)")}),i}const ft=n=>document.getElementById(n),wx={pen:"펜",fountain:"만년필",highlight:"형광펜",erase:"부분 지우개",lasso:"올가미",cloud:"구름선",arrow:"화살표",leader:"지시선",dim:"거리"},Vn=(n,t)=>Math.hypot(n.x-t.x,n.y-t.y),fi=n=>ft("status").textContent=n;let oi=null,Wn,Yt,Kt=[],Ke=[],Xt,Ue,ye="pan",yn=!1,Zn,te;const _e=ft("ink"),wt=_e.getContext("2d"),mn=n=>Yt.worldToScreen(n);function zi({kind:n,points:t,size:e,text:i}){const r=t[0],s=t.at(-1),a=[];let o;if(n==="label")return{paths:a,label:{...r,text:i}};if(n==="cloud"){const l=(s.x-r.x)/2,c=(s.y-r.y)/2,h=d=>({x:r.x+l*(1+Math.cos(d)),y:r.y+c*(1+Math.sin(d))}),f=Math.min(200,Math.max(8,Math.ceil(Math.PI*(Math.abs(l)+Math.abs(c))/e))),u=[];for(let d=0;d<=f*8;d++){const g=2*Math.PI*d/(f*8),_=h(g),m=Math.sin(Math.PI*(d%8)/8)*e*.25;u.push({x:_.x+Math.sign(l)*m*Math.cos(g),y:_.y+Math.sign(c)*m*Math.sin(g)})}a.push(u)}else{let l=function(c,h){const f=Math.atan2(h.y-c.y,h.x-c.x),u=Math.min(e*.85,Vn(c,h)*.35),d=g=>({x:c.x+u*Math.cos(g),y:c.y+u*Math.sin(g)});a.push([d(f-.42),c,d(f+.42)])};if(a.push(t),(n==="arrow"||n==="leader")&&l(r,s),n==="leader"&&i){const c=e*1.15,h=c*.5,f=s.x>=r.x?1:-1,u={x:s.x+f*c*2.25,y:s.y};wt.save(),wt.font="100px sans-serif";const d=wt.measureText(i).width*c/100;wt.restore(),a.push([s,u]),o={x:f>0?u.x+h:u.x-h-d,y:u.y+c*.28,text:i,height:c}}n==="dim"&&(l(r,s),l(s,r),o=ex(r,s,e))}return i&&!o&&(o={...s,text:i}),{paths:a,label:o}}function af(n,t){const e=mn(n),i=mn(t);wt.lineWidth=(n.w+t.w)/2,wt.beginPath(),wt.moveTo(e.x,e.y),wt.lineTo(i.x,i.y),wt.stroke()}function Hu(n){if(wt.strokeStyle=wt.fillStyle=n.color||"#ff6666",wt.lineWidth=n.weight||2.5,n.points[0].w!=null&&!n.highlight){for(let i=1;i<n.points.length;i++)af(n.points[i-1],n.points[i]);return}wt.globalAlpha=n.highlight?.4:1;const{paths:t,label:e}=zi(n);wt.beginPath();for(const i of t)i.forEach((r,s)=>{const{x:a,y:o}=mn(r);s?wt.lineTo(a,o):wt.moveTo(a,o)});if(wt.stroke(),wt.globalAlpha=1,e){const{x:i,y:r}=mn(e);if(wt.save(),wt.font=Vn(mn(e),mn({...e,y:e.y+(e.height||n.size)}))+"px sans-serif",e.align==="center"){const s=mn({x:e.x+Math.cos(e.angle||0)*(e.height||n.size),y:e.y+Math.sin(e.angle||0)*(e.height||n.size)});wt.translate(i,r),wt.rotate(Math.atan2(s.y-r,s.x-i)),wt.textAlign="center",wt.fillText(e.text,0,0)}else wt.fillText(e.text,i,r);wt.restore()}}let Lo="";function Le(n=!1){if(!Yt)return;const t=Wn.currentSpaceId===Wn.tables.blockTable.modelSpace.objectId;if(_e.hidden=!t,!t){Lo="";return}const e=Yt.canvas.getBoundingClientRect(),i=_e.parentElement.getBoundingClientRect(),r=Math.min(2,devicePixelRatio),s=[e.width,e.height,e.left,e.top,r,...[0,100].flatMap(l=>{const c=Yt.screenToWorld({x:l,y:l});return[c.x,c.y]})].join();if(!n&&Lo===s)return;Lo=s,Object.assign(_e.style,{left:e.left-i.left+"px",top:e.top-i.top+"px",width:e.width+"px",height:e.height+"px"});const a=Math.round(e.width*r),o=Math.round(e.height*r);(_e.width!==a||_e.height!==o)&&(_e.width=a,_e.height=o),wt.resetTransform(),wt.clearRect(0,0,a,o),wt.scale(_e.width/Yt.width,_e.height/Yt.height),wt.strokeStyle=wt.fillStyle="#ff4141",wt.lineWidth=2.5,wt.lineJoin=wt.lineCap="round",(Jn||Kt).forEach(Hu),Xt!=null&&Xt.color&&Hu(Xt),Ix()}function of(){Yt&&(Kt.length||ye!=="pan")&&Le(),requestAnimationFrame(of)}of();function zr(n){oi=null,xi(),Ya(),ye=n,ft("weight").hidden=n==="erase",ft("radius").hidden=n!=="erase",Xt=null,Ue=null,_e.style.pointerEvents=n==="pan"?"none":"auto";for(const t of ft("tools").children)t.setAttribute("aria-pressed",t.dataset.tool===n);wn==null||wn.setTool(n),Le(!0)}const Cx={pen:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20l4-1L21 6l-3-3L5 16zM15 6l3 3"/></svg>',fountain:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M3 21l3-11 7-3 4 4-3 7zM3 21l7-7M14 6l4-4 4 4-4 4z"/></svg>',highlight:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M3 17l6-6 5 5-6 4H3zM9 11l8-8 5 5-8 8"/></svg>',cloud:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M6 18a4 4 0 0 1-1-8 5 5 0 0 1 8-5 5 5 0 0 1 7 6 4 4 0 0 1-3 7 4 4 0 0 1-7 1 3 3 0 0 1-4-1Z"/></svg>',arrow:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20L20 4M8 4h12v12"/></svg>',leader:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M3 20l8-11h10M3 13v7h7"/></svg>',dim:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M3 5v14M21 5v14M3 12h18M7 8l-4 4 4 4M17 8l4 4-4 4"/></svg>',erase:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m7 21-4-4a2 2 0 0 1 0-3L13 3a2 2 0 0 1 3 0l5 5a2 2 0 0 1 0 3L11 21H7Zm1-12 8 8M11 21h10"/></svg>',lasso:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path stroke-dasharray="3 2" d="M5 15c-8-5 0-13 8-12 9 1 11 11 3 14-3 1-6 0-8-2"/><path d="M8 15c-5 1-5 6-2 6s3-4 2-6"/></svg>'};for(const[n,t]of Object.entries(wx)){const e=document.createElement("button");e.dataset.tool=n,e.textContent=t,e.title=t,e.setAttribute("aria-label",t),e.innerHTML=Cx[n],e.onclick=()=>zr(n),ft("tools").append(e)}let Mn=[],lf="#ff6666";function cf(n){lf=n;for(const t of ft("colors").children)t.setAttribute("aria-pressed",t.dataset.color.toLowerCase()===n.toLowerCase());(ye==="erase"||ye==="lasso")&&zr("pen"),wn==null||wn.setColor(n)}for(const n of ft("colors").children)n.onclick=()=>cf(n.dataset.color);let wn=ef({onTool:zr,onColor:cf,onToggle:oc});ft("weight").addEventListener("change",()=>wn.setWeight(Number(ft("weight").value)));function ic(){ft("redo").disabled=!Mn.length,yn=!0,ft("save").textContent="저장 •",ft("undo").disabled=!Ke.length,fi("현장 마크업 "+Kt.length+"개 · 원본 보호"),te==null||te.write({kind:"cad",marks:Kt}),Le(!0)}function os(n){Mn=[],Ke.push(Kt),Ke.length>80&&Ke.shift(),Kt=n,ic()}ft("undo").onclick=()=>{Ke.length&&!Xt&&(xi(),Mn.push(Kt),Kt=Ke.pop(),ic())};ft("redo").onclick=()=>{Mn.length&&!Xt&&(xi(),Ke.push(Kt),Kt=Mn.pop(),ic())};function ki(n,t=!1){var s,a;const e=_e.getBoundingClientRect(),{x:i,y:r}=Yt.screenToWorld({x:(n.clientX-e.left)*Yt.width/e.width,y:(n.clientY-e.top)*Yt.height/e.height});if(t&&ye==="dim")try{const o=(a=Yt.osnapResolver)==null?void 0:a.resolve({cursorWcs:{x:i,y:r},lastPoint:(s=Xt==null?void 0:Xt.points)!=null&&s[0]?{...Xt.points[0],z:0}:void 0,hitRadiusPx:12});if(oi=o&&Number.isFinite(o.x)&&Number.isFinite(o.y)?{x:o.x,y:o.y,type:o.type}:null,oi)return{x:oi.x,y:oi.y}}catch(o){oi=null,console.warn("객체 스냅 실패",o)}return{x:i,y:r}}const Rx=0,Dx=1;let Fe=null,Fl=-1/0;function wr(){ft("cadClearSelection").hidden=!(Fe!=null&&Fe.count)}function Rs(){Fe==null||Fe.clear(),wr()}ft("cadClearSelection").onclick=Rs;function uf(){Fe&&(Fe.events.selectionAdded.removeEventListener(wr),Fe.events.selectionRemoved.removeEventListener(wr),Fe=null),wr()}function Px(){uf(),Fe=Yt.selectionSet,Fe.events.selectionAdded.addEventListener(wr),Fe.events.selectionRemoved.addEventListener(wr),Rs(),Fl=-1/0}function Vu(n){try{Yt&&Yt.mode!==n&&(Yt.mode=n)}catch(t){console.warn("CAD 보기 모드 설정 실패",t)}}function hf(n){var e;if(!Yt||ye!=="pan"||!ft("cad").contains(n.target))return;if(n.type==="touchstart"||n.pointerType==="touch"||n.pointerType==="pen"||((e=n.sourceCapabilities)==null?void 0:e.firesTouchEvents)){Fl=performance.now(),Rs(),Vu(Dx);return}n.type==="pointerdown"&&n.pointerType==="mouse"&&performance.now()-Fl>600&&Vu(Rx)}window.addEventListener("pointerdown",hf,!0);window.addEventListener("touchstart",hf,{capture:!0,passive:!0});window.addEventListener("keydown",n=>{n.key==="Escape"&&Yt&&(Fe!=null&&Fe.count)&&Rs()},!0);const Lx=["pointerdown","pointermove","pointerup","pointercancel","lostpointercapture","gesturestart","gesturechange","gestureend","touchstart","touchmove","touchend","touchcancel","mousedown","mousemove","mouseup","click","dblclick","contextmenu","selectstart","dragstart","wheel"];for(const n of Lx)window.addEventListener(n,t=>{if(ye==="pan")return;const e=n.startsWith("gesture");if(!(t.target!==_e&&!(e&&$e.size>=2))){if(t.stopImmediatePropagation(),t.cancelable&&t.preventDefault(),e){if(Ue!=null)return;if(n==="gestureend"){jr=null;return}if(n==="gesturestart"){jr=1;return}if(!Number.isFinite(t.scale)||t.scale<=0||gr==="contacts")return;const i=t.scale/(jr||1);jr=t.scale,i!==1&&(gr="native",sc(i,ls()||rc()));return}if(n.startsWith("touch")){if(Ue!=null)return;const i=ls();$e.clear();for(const r of Array.from(t.touches||t.targetTouches))r.touchType!=="stylus"&&(!r.target||r.target===_e)&&$e.set(r.identifier,{clientX:r.clientX,clientY:r.clientY});if($e.size<2&&n!=="touchmove"&&ff(),n==="touchmove"){const r=ls();i!=null&&i.span&&(r!=null&&r.span)&&i.span!==r.span&&!gr&&(gr="contacts"),ac(i,r,gr==="native"?1:void 0)}return}if(t.pointerType==="touch"){if("ontouchstart"in window)return;Fx(t);return}if(n==="pointerdown"){if(t.pointerType!=="pen"&&t.pointerType!=="mouse")return;Ya(),Ux(t)}else n==="pointermove"?gf(t):n==="pointerup"?Nx(t):(n==="pointercancel"||n==="lostpointercapture")&&Ue===t.pointerId&&pf()}},{capture:!0,passive:!1});window.addEventListener("blur",()=>{Ya(),pf()});const $e=new Map;let jr=null,gr=null;function ff(){jr=null,gr=null}function Ya(){$e.clear(),ff()}function rc(){const n=_e.getBoundingClientRect();return{clientX:n.left+n.width/2,clientY:n.top+n.height/2,span:0}}function sc(n,t){Yt&&Ue==null&&ac(t,t,n)}ft("zoomIn").onclick=()=>sc(1.4,rc());ft("zoomOut").onclick=()=>sc(1/1.4,rc());function ls(){if(!$e.size||$e.size>2)return null;const[n,t]=$e.values();return t?{clientX:(n.clientX+t.clientX)/2,clientY:(n.clientY+t.clientY)/2,span:Math.hypot(n.clientX-t.clientX,n.clientY-t.clientY)}:{clientX:n.clientX,clientY:n.clientY,span:0}}function Fx(n){if(Ue!=null)return;const t=n.pointerId;if(n.type==="pointerdown"){if($e.size>=2||Math.max(n.width,n.height)>60)return;_e.setPointerCapture(t),$e.set(t,n);return}if(!$e.has(t))return;if(n.type!=="pointermove"){$e.delete(t);return}const e=ls();$e.set(t,n),ac(e,ls())}function ac(n,t,e){if(!n||!t||!!n.span!=!!t.span)return;const i=ki(n),r=ki(t),s=Yt.internalCamera,a=e??(n.span>4&&t.span>4?t.span/n.span:1),o=Math.max(1e-9,Math.min(1e10,s.zoom*a)),l=s.zoom/o,c=Yt.center;Yt.activeLayoutView.flyTo({x:i.x+(c.x-r.x)*l,y:i.y+(c.y-r.y)*l},o),s.updateMatrixWorld(!0),Yt.renderer.syncCameraZoom(o),Yt.isDirty=!0}let ke=new Set,Cn=[],Jn;function xi(){ke.clear(),Cn=[],Jn=null,ft("selection").hidden=!0}function Ix(){if(ye==="dim"&&oi){let t=mn(oi);wt.save(),wt.strokeStyle="#FFB13B",wt.lineWidth=1.4,wt.strokeRect(t.x-5,t.y-5,10,10),wt.restore()}const n=(Xt==null?void 0:Xt.kind)==="lasso"?Xt.points:Cn;if(wt.save(),wt.strokeStyle="#85baff",wt.fillStyle="#6299ff14",wt.lineWidth=1.5,n.length){wt.setLineDash([5,4]),wt.beginPath();for(const t of n){const e=mn(t);wt.lineTo(e.x,e.y)}wt.closePath(),wt.fill(),wt.stroke()}if((Xt==null?void 0:Xt.kind)==="erase"){const t=mn(Xt.last);wt.beginPath(),wt.arc(t.x,t.y,Number(ft("radius").value),0,2*Math.PI),wt.fill(),wt.stroke()}wt.restore()}ft("release").onclick=()=>{xi(),Le(!0),fi("선택 해제")};ft("duplicate").onclick=()=>{const n=Cn[0],t=mn(n),e=Yt.screenToWorld({x:t.x+20,y:t.y+20}),i=s=>({...s,x:s.x+e.x-n.x,y:s.y+e.y-n.y}),r=[...ke].map(s=>({...s,points:s.points.map(i)}));ke=new Set(r),Cn=Cn.map(i),os([...Kt,...r])};ft("remove").onclick=()=>{if(!ke.size)return;const n=Kt.filter(t=>!ke.has(t));xi(),os(n)};function df(n){const t=Xt.last,e=Xt.size*2/3;Xt.last=n,Jn=Jn.flatMap(i=>{const{paths:r,label:s}=zi(i),a=r.map(h=>Pl(h,t,n,e)),o=s&&Xa(s,(s.height||i.size)*s.text.length*.65),l=s&&Pl(o,t,n,e)[0]!==o;if(!l&&a.every((h,f)=>h[0]===r[f]))return[i];Xt.changed=!0;const c=a.flat().map(h=>({...i,kind:"pen",points:h,text:void 0}));return s&&!l&&c.push({...i,kind:"label",points:[s],text:s.text}),c})}function pf(){Ue!=null&&(Xt.kind==="move"&&(Cn=Xt.loop),Jn=null,Xt=null,Ue=null,Le(!0))}function Ux(n){if(Ue!=null||n.button!==0)return;const t=ki(n),e=ki(n,!0),i=Vn(t,ki({clientX:n.clientX+18,clientY:n.clientY}));Ue=n.pointerId,_e.setPointerCapture(Ue);const r=Number(ft("weight").value),s={color:lf,weight:r};if(ye==="erase")Xt={kind:ye,size:i*Number(ft("radius").value)/12,last:e},Jn=Kt,df(e);else if(ye==="lasso")ke.size&&Ms(e,Cn)?Xt={kind:"move",a:e,loop:Cn}:(xi(),Xt={kind:ye,points:[e],size:i});else if(["pen","fountain","highlight"].includes(ye)){const a=ye==="highlight";a&&(s.weight*=5),e.w=mf(n,s.weight),Xt={...s,highlight:a,kind:"pen",points:[e],size:i}}else Xt={...s,kind:ye,points:[e,e],size:i};Le(!0)}function mf(n,t){return ye==="fountain"&&n.pointerType==="pen"&&n.pressure?t*(.35+1.65*n.pressure):t}function gf(n){var e;if(n.pointerId!==Ue)return;let t=[];try{t=((e=n.getCoalescedEvents)==null?void 0:e.call(n))||[]}catch{}for(const i of[...t,n]){const r=ki(i,!0),s=Xt;if(s.kind==="erase")Vn(r,s.last)>s.size/40&&df(r);else if(s.kind==="move"){const a=o=>({...o,x:o.x+r.x-s.a.x,y:o.y+r.y-s.a.y});Cn=s.loop.map(a),Jn=Kt.map(o=>ke.has(o)?{...o,points:o.points.map(a)}:o)}else if(s.kind==="pen"){const a=s.points.at(-1),o=Vn(r,a),l=s.size/18;if(o<.2*l)continue;if(n.type==="pointerup"&&n.pointerType==="pen"){const f=s.points.at(-2);if(!f||o<.65*l)continue;const u=Vn(f,a);if(((r.x-a.x)*(a.x-f.x)+(r.y-a.y)*(a.y-f.y))/(o*u||1)<=.88||o>Math.min(4*l,Math.max(1.3*l,u*.8)))continue}const c=o<1.25*l?.78:1,h={x:a.x+(r.x-a.x)*c,y:a.y+(r.y-a.y)*c,w:n.type==="pointerup"?a.w:a.w*.45+mf(i,s.weight)*.55};s.points.push(h),s.highlight||af(a,h)}else s.kind==="lasso"?Vn(r,s.points.at(-1))>s.size/12&&s.points.push(r):s.points[1]=r}(Xt.kind!=="pen"||Xt.highlight)&&Le(!0)}function Nx(n){var i;if(n.pointerId!==Ue)return;gf(n);const t=Xt,e=Jn;if(Xt=null,Ue=null,Jn=null,t.kind==="erase")return t.changed?os(e):Le(!0);if(t.kind==="move")return ke=new Set(e.filter((r,s)=>ke.has(Kt[s]))),Vn(t.a,ki(n))?os(e):Le(!0);if(t.kind==="lasso")return ke=new Set(Kt.filter(r=>{const{paths:s,label:a}=zi(r);return(!a||Ms(a,t.points))&&s.every(o=>o.every(l=>Ms(l,t.points)))})),Cn=ke.size?t.points:[],ft("selection").hidden=!ke.size,fi(ke.size?ke.size+"개 선택 · 안쪽을 끌어 이동":"마크업 전체를 둘러싸 주세요"),Le(!0);if(t.kind==="leader"&&(t.text=(i=prompt("현장 메모"))==null?void 0:i.trim().slice(0,200),!t.text))return Le(!0);if(t.kind==="pen"&&(t.points=mx(t.points)),t.kind==="pen"&&t.points.length===1){const r=t.points[0];t.points.push({...r,x:r.x+t.size/100})}else if(t.kind!=="pen"&&t.points.every(r=>Vn(r,t.points[0])<t.size/12))return Le(!0);os([...Kt,t])}window.addEventListener("beforeunload",n=>{yn&&(n.preventDefault(),n.returnValue=!0)});function Bx(n="저장하지 않은 마크업이 있습니다. 다른 도면을 열까요?"){return!yn||confirm(n)}async function Ox(){return!te||await te.clear()}function Ss(){te==null||te.close(),te=null,uf(),Ya(),xi(),ye="pan",_e.style.pointerEvents="none",Zn=null,Yt=null,Wn=null,Kt=[],Ke=[],Mn=[],Xt=null,Ue=null,yn=!1,_e.hidden=!0,wn.setAvailable(!1),ft("bar").hidden=!0,ft("cadHistory").hidden=!0}function zx(n,t,e){var i;te==null||te.close(),te=e,th(te),_e.hidden=!1,Wn=n.curDocument.database,Zn=t,Yt=n.curView,Px(),Kt=((i=te==null?void 0:te.recovered)==null?void 0:i.marks)||[],Ke=[],Mn=[],ft("redo").disabled=!0,yn=Kt.length>0,ft("save").textContent=yn?"저장 •":"저장",ft("undo").disabled=!0,ft("field").hidden=ft("save").hidden=!1,ft("bar").hidden=!0,ft("cadHistory").hidden=!1,wn.setAvailable(!0),ft("field").setAttribute("aria-pressed","false"),zr("pan"),Le(!0)}function oc(n){if(!Wn)return;const t=typeof n=="boolean"?n:ft("bar").hidden;if(t!==!ft("bar").hidden){if(Wn.currentSpaceId!==Wn.tables.blockTable.modelSpace.objectId&&t){fi("모형 공간에서 마크업을 사용할 수 있습니다.");return}t&&Rs(),ft("bar").hidden=!t,wn.show(t),zr(t?"pen":"pan"),ft("field").setAttribute("aria-pressed",!ft("bar").hidden),fi(t?"펜슬로 작성 · 한 손가락으로 이동 · 두 손가락으로 확대/축소":"보기 모드 · 마크업 "+Kt.length+"개 유지")}}let Br,_n=null;function kx(n){Br=n}const Il="cad.exportStage.v1";function bn(n){try{n?localStorage.setItem(Il,JSON.stringify({phase:n,time:Date.now()})):localStorage.removeItem(Il)}catch{}}function Hx(){try{const n=JSON.parse(localStorage.getItem(Il));n&&Date.now()-n.time<24*36e5&&(fi("이전 CAD 저장 "+n.phase+" 중 중단 · 원본을 다시 열어 마크업 복구 가능"),bn(null))}catch{}}async function Vx(n){if(!(!n||!Yt||!Wn)){if(JSON.stringify(Kt)===JSON.stringify(n.marks)&&(Ke=n.history,Mn=n.future,yn=n.dirty,ft("undo").disabled=!Ke.length,ft("redo").disabled=!Mn.length,ft("save").textContent=yn?"저장 •":"저장"),n.bounds)try{const{AcGeBox2d:t,AcGePoint2d:e}=await Ye(async()=>{const{AcGeBox2d:s,AcGePoint2d:a}=await import("./lib-CttqJyEL.js");return{AcGeBox2d:s,AcGePoint2d:a}},[],import.meta.url),[i,r]=n.bounds;Yt.zoomTo(new t(new e(Math.min(i.x,r.x),Math.min(i.y,r.y)),new e(Math.max(i.x,r.x),Math.max(i.y,r.y))))}catch{}n.tool!=="pan"&&(oc(!0),zr(n.tool)),Le(!0)}}async function Gx(n){const t=Zn;if(!await Ex(t)||!Kt.length)throw Error("DWG 2000 · 64MiB 이하이며 지원 기기에서 마크업이 있는 도면만 시험 저장할 수 있습니다.");if(!Br)throw Error("DWG 저장 준비 실패");const e=Tx(Kt,zi,Xa);if(te==null||te.write({kind:"cad",marks:Kt}),!te||!await te.flush()||te.warning)throw Error("마크업 임시저장을 확인하지 못했습니다. PDF로 먼저 저장하세요.");const i=Yt.screenToWorld({x:0,y:0}),r=Yt.screenToWorld({x:Yt.width,y:Yt.height});return _n={marks:Kt,history:Ke,future:Mn,dirty:yn,tool:ye,bounds:[{x:i.x,y:i.y},{x:r.x,y:r.y}]},bn("DWG 화면 정리"),Pe.textContent="DWG 시험 저장 · 화면 메모리 정리 중…",await Br.suspend(),qa(t)&&await new Promise(a=>setTimeout(a,150)),(await Ax(t,e,a=>{bn("DWG "+a),Pe.textContent="DWG 시험 저장 · "+a+" 중…"},n)).blob}async function Wx(){var d;const n=Zn,t=/\.dwg$/i.test(n.name)&&n.size>=24*1024*1024;let e=Kt;if(t){if(Kt.length&&(te==null||te.write({kind:"cad",marks:Kt}),!te||!await te.flush()||te.warning))throw Error("마크업 임시저장을 확인하지 못했습니다. PDF로 먼저 저장하세요.");const g=Yt.screenToWorld({x:0,y:0}),_=Yt.screenToWorld({x:Yt.width,y:Yt.height}),m={marks:Kt,history:Ke,future:Mn,dirty:yn,tool:ye,bounds:[{x:g.x,y:g.y},{x:_.x,y:_.y}]};if(e=Kt.map(p=>({mark:p,result:zi(p)})),!Br)throw Error("대용량 저장 준비 실패");bn("화면 정리"),Pe.textContent="대용량 저장 · 화면 메모리 정리 중… (저장 후 원본 복귀)",_n=m,await Br.suspend(),await new Promise(p=>setTimeout(p,150))}const i=t?null:await n.arrayBuffer();if(/\.dxf$/i.test(n.name))try{const g=vx(i,Kt,zi);if(g)return g}catch(g){if(!confirm("원본 DXF 구조를 유지할 수 없습니다. "+g.message+`
재변환하면 일부 객체가 달라지거나 누락될 수 있습니다. 변환본으로 저장할까요?`))throw Error("변환 취소")}const{AcDbDatabase:r,AcDbFileType:s,AcDbLayerTableRecord:a,AcDbPolyline:o,AcDbText:l,AcDbTextHorizontalMode:c,AcGePoint2d:h,AcGePoint3d:f}=await Ye(async()=>{const{AcDbDatabase:g,AcDbFileType:_,AcDbLayerTableRecord:m,AcDbPolyline:p,AcDbText:b,AcDbTextHorizontalMode:E,AcGePoint2d:S,AcGePoint3d:D}=await import("./lib-CttqJyEL.js");return{AcDbDatabase:g,AcDbFileType:_,AcDbLayerTableRecord:m,AcDbPolyline:p,AcDbText:b,AcDbTextHorizontalMode:E,AcGePoint2d:S,AcGePoint3d:D}},[],import.meta.url);let u=new r;try{let b=function(C,A){C.layer=m,A.color?C.color.setRGBValue(parseInt(A.color.slice(1),16)):C.color.colorIndex=1,u.tables.blockTable.modelSpace.appendEntity(C)};if(t&&(bn("해석"),Pe.textContent="대용량 저장 · 원본 해석 중…",globalThis.archLargePhase=C=>{bn(C),Pe.textContent="대용량 저장 · "+C+" 중…"},globalThis.archLargeProgress=(C,A)=>{Pe.textContent="대용량 저장 · "+(A?"객체 변환 "+Math.min(100,Math.floor(C/A*100))+"%":"해석 "+C.toLocaleString("ko-KR")+"개")}),await u.read(t?{blob:n,byteLength:n.size}:i,{readOnly:!1,minimumChunkSize:t?250:10},/\.dwg$/i.test(n.name)?s.DWG:s.DXF),t&&!((d=u.archLargeRead)!=null&&d.complete))throw Error("대용량 DXF 변환에 필요한 원본 해석 미완료");const g=u.objects.mleaderStyle,_=new Set;for(const[C,A]of[...g.entries()].reverse())A.objectId&&(_.has(A.objectId)&&g.remove(C),_.add(A.objectId));const m="FIELD-MARKUP",p=u.tables.layerTable;p.getAt(m)||p.add(new a({name:m,lineWeight:-3,linetype:"Continuous"}));for(const C of e){const A=t?C.mark:C,{paths:w,label:y}=t?C.result:zi(A);for(const{x:v,y:R}of A.points)u.extents.expandByPoint(new f(v-A.size,R-A.size,0)),u.extents.expandByPoint(new f(v+A.size,R+A.size,0));for(const v of w){const R=new o;v.forEach(({x:F,y:N},G)=>R.addVertexAt(G,new h(F,N))),b(R,A)}if(y){const v=new l;if(v.textString=y.text,v.height=y.height||A.size,y.align==="center"){const R=Xa(y,v.height*y.text.length*.63)[0];v.position=new f(R.x,R.y,0),v.horizontalMode=c.CENTER,v.alignmentPoint=new f(y.x,y.y,0),v.rotation=y.angle||0}else v.position=new f(y.x,y.y,0),y.angle&&(v.rotation=y.angle);b(v,A)}}if(t)return bn("DXF 기록 및 검사"),Pe.textContent="대용량 저장 · DXF 기록 및 검사 중…",await new Promise(C=>setTimeout(C,32)),await u.dxfOut(void 0,12,"AC1027",{archSink:xx(C=>{Pe.textContent="대용량 저장 · "+C.toLocaleString("ko-KR")+"개 데이터 기록"})});const E=rf(u.dxfOut(void 0,12,"AC1027")),S=u.generateHandle(),D=E.replace(/(\$HANDSEED\r?\n5\r?\n)[0-9A-F]+/i,(C,A)=>A+S);return Ll(D),new Blob([D],{type:"application/dxf"})}finally{if(t){delete globalThis.archLargePhase,delete globalThis.archLargeProgress;try{u.clear()}catch{}u=null}}}async function Xx(){const{AcApPngConvertor:n}=await Ye(async()=>{const{AcApPngConvertor:d}=await import("./cad-simple-viewer-Dc17xKD4.js");return{AcApPngConvertor:d}},[],import.meta.url),t=new n;let e;if(t.createFileAndDownloadIt=d=>{e=d},t.convert(void 0,2400),!e)throw Error("화면 캡처 실패");Le(!0);const{width:i,height:r}=e;e.getContext("2d").drawImage(_e,0,0,i,r);const s=await new Promise(d=>e.toBlob(d,"image/jpeg",.96));if(e.width=e.height=1,!(s!=null&&s.size))throw Error("PDF 화면 이미지 생성 실패");const a=i/3,o=r/3,l=[`%PDF-1.4
`],c=[];function h(...d){c.push(new Blob(l).size),l.push(c.length+` 0 obj
`,...d,`
endobj
`)}h("<< /Type /Catalog /Pages 2 0 R >>"),h("<< /Type /Pages /Kids [3 0 R] /Count 1 >>"),h(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${a} ${o}] /Resources << /XObject << /Img 4 0 R >> >> /Contents 5 0 R >>`),h(`<< /Type /XObject /Subtype /Image /Width ${i} /Height ${r} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${s.size} >>
stream
`,s,`
endstream`);const f=`q ${a} 0 0 ${o} 0 0 cm /Img Do Q`;h(`<< /Length ${f.length} >>
stream
${f}
endstream`);const u=new Blob(l).size;return l.push(`xref
0 6
0000000000 65535 f 
`,...c.map(d=>String(d).padStart(10,"0")+` 00000 n 
`),`trailer
<< /Size 6 /Root 1 0 R >>
startxref
${u}
%%EOF`),new Blob(l,{type:"application/pdf"})}const De=ft("exports"),cs=ft("filename"),Pe=ft("saveInfo");let mi,Cr,Ta=0;ft("cancelNativeSave").onclick=()=>{Cr==null||Cr.abort(),ft("cancelNativeSave").disabled=!0};function lc(){Oi(De),Ta++,mi=null,Pe.textContent="",ft("dwgStatus").textContent="",ft("cancelNativeSave").hidden=!0,ft("shareFile").hidden=ft("downloadFile").hidden=!0,ft("formats").hidden=cs.disabled=!1}async function qx(){if(Ue!=null)return;xi(),Le(!0),lc();const n=new Date,t=[n.getFullYear(),n.getMonth()+1,n.getDate()].map((i,r)=>String(i).padStart(r===0?4:2,"0")).join("."),e=Zn.name.replace(/\.[^.]+$/,"");cs.value=`(iPad)${e}(${t})`,Vl(De,ft("save")),await _f()}async function _f(){const n=De.querySelector("[data-export=dwg]"),t=ft("dwgStatus"),e=Zn,i=Kt.length,r=++Ta;n.disabled=!0,t.textContent="DWG 저장 가능 여부 확인 중…";try{const s=await sf(e,i);if(r!==Ta||Zn!==e||!De.open)return;n.disabled=!s.eligible,t.textContent=s.eligible?"DWG 2000 · 마크업 "+i+"개 · 시험 저장 가능":s.reasons.join(" · ")}catch{r===Ta&&De.open&&(t.textContent="DWG 저장 가능 여부를 확인하지 못했습니다.")}}De.onclose=()=>{if(lc(),bn(null),_n){const n=_n;_n=null,Br.resume(n)}};function vf(n){te==null||te.exportRequested(),(mi.name.endsWith(".dxf")||mi.name.endsWith(".dwg"))&&(yn=!1,ft("save").textContent="저장",_n&&(_n.dirty=!1)),fi(n),qn(De)}ft("shareFile").onclick=async()=>{try{await navigator.share({files:[mi]}),vf("공유 창을 닫았습니다. 파일 앱에서 저장 여부를 확인하세요.")}catch(n){if(Oi(De),n.name==="AbortError"){Pe.textContent="공유를 취소했습니다.";return}Pe.textContent="공유가 지원되지 않습니다. 다운로드를 선택하세요.",ft("downloadFile").hidden=!1}};ft("downloadFile").onclick=()=>{const n=document.createElement("a");n.download=mi.name,n.href=URL.createObjectURL(mi),document.body.append(n),n.click(),n.remove(),setTimeout(()=>URL.revokeObjectURL(n.href),6e4),vf(n.download+" 다운로드 요청 · 저장 여부를 확인하세요.")};for(const n of document.querySelectorAll("[data-export]"))n.onclick=async()=>{var s;if(!Wn||n.disabled)return;const t=n.dataset.export;if(t==="dwg"&&!confirm("DWG 2000 시험 저장입니다. "+(qa(Zn)?"대용량 도면은 메모리와 기기 임시 저장공간을 많이 사용하며 iPad 실기기 검증이 필요합니다. 저장이 중단되면 원본을 다시 열어 필기를 복구하세요. ":"")+"원본을 덮어쓰지 않고 검사 통과한 복사본만 제공합니다. DWG 2000 색상은 ACI 유사색이며 형광펜 투명도와 화면용 필압 표현은 PDF와 다를 수 있습니다. AutoCAD에서 복사본을 열어 AUDIT 및 표시 상태를 확인하세요. 계속할까요?"))return;const e=cs.value.trim().replace(/\.(pdf|dxf|dwg)$/i,"").trim(),i=e+"."+t;if(!e||/[\\/:*?"<>|]/.test(e)||Gu(i)===Gu(Zn.name)){Pe.textContent="원본과 다른 올바른 파일명을 입력하세요.";return}const r=De.querySelectorAll("button");r.forEach(a=>a.disabled=!0),cs.disabled=!0,De.oncancel=a=>a.preventDefault(),ah(De,n),Pe.textContent="파일 준비 중…",t==="dwg"&&(Cr=new AbortController,ft("cancelNativeSave").hidden=!1,ft("cancelNativeSave").disabled=!1);try{const a=t==="pdf"?await Xx():t==="dwg"?await Gx(Cr.signal):await Wx();mi=new File([a],i,{type:a.type}),_n&&bn("파일 공유 준비"),ft("formats").hidden=!0,navigator.share&&((s=navigator.canShare)!=null&&s.call(navigator,{files:[mi]}))?(ft("shareFile").hidden=!1,No(De,ft("shareFile")),Pe.textContent="복사본 준비 완료 · "+i+" · 공유 창에서 ‘파일에 저장’을 선택한 뒤 폴더를 지정하세요."):(Pe.textContent="복사본 준비 완료 · 파일 공유를 지원하지 않는 브라우저입니다. 다운로드를 선택하세요.",ft("downloadFile").hidden=!1,No(De,ft("downloadFile")))}catch(a){lc(),Pe.textContent="저장 실패 · "+a.message+(_n?" · 닫기를 누르면 원본 작업공간으로 돌아갑니다.":""),bn(null)}finally{Cr=null,ft("cancelNativeSave").hidden=!0,r.forEach(a=>a.disabled=!1),De.querySelector("[data-export=dwg]").disabled=!0,!_n&&De.open&&await _f(),_n&&(ft("formats").hidden=!0,cs.disabled=!0),De.oncancel=null}};function Gu(n){return n.normalize("NFC").toLowerCase()}const Yx=32,$x=226,Zx=599e4,Wu=4096;function us(n,t,e=2.5){if(!Number.isFinite(n)||!Number.isFinite(t)||n<=0||t<=0)throw Error("문서 크기를 확인할 수 없습니다.");return Math.min(e,Wu/n,Wu/t,Math.sqrt(Zx/(n*t)))}function Jx(n){for(let t=0;t<n.length;t+=4){if(!n[t+3])continue;const e=n[t],i=n[t+1],r=n[t+2],s=Math.max(e,i,r),a=Math.min(e,i,r),o=Math.round((a*Yx+(255-s)*$x)/255);n[t]=o+e-a,n[t+1]=o+i-a,n[t+2]=o+r-a}return n}function Kx(n,t,e,i=[]){t.width=n.width,t.height=n.height;const r=t.getContext("2d",{willReadFrequently:!0});if(r.drawImage(n,0,0),!e)return;const s=Math.max(1,Math.floor(262144/t.width));for(let o=0;o<t.height;o+=s){const l=r.getImageData(0,o,t.width,Math.min(s,t.height-o));Jx(l.data),r.putImageData(l,0,o)}if(!i.length)return;r.save(),r.beginPath();let a=!1;for(const o of i)if(Array.isArray(o)){if(o.length===4&&o.every(Number.isFinite)){const[l,c,h,f]=o,u=Math.max(0,Math.floor(l)),d=Math.max(0,Math.floor(c)),g=Math.min(t.width,Math.ceil(l+h)),_=Math.min(t.height,Math.ceil(c+f));g>u&&_>d&&(r.rect(u,d,g-u,_-d),a=!0)}else if(o.length===8&&o.every(Number.isFinite)){let l=[];for(let u=0;u<8;u+=2)l.push([o[u],o[u+1]]);const c=l.reduce((u,d,g)=>{const _=l[(g+1)%4];return u+d[0]*_[1]-_[0]*d[1]},0);if(c===0)continue;c<0&&l.reverse();const h=l.map(u=>u[0]),f=l.map(u=>u[1]);if(l.every(u=>u[0]===Math.min(...h)||u[0]===Math.max(...h))&&l.every(u=>u[1]===Math.min(...f)||u[1]===Math.max(...f))){const u=Math.floor(Math.min(...h)),d=Math.floor(Math.min(...f)),g=Math.ceil(Math.max(...h)),_=Math.ceil(Math.max(...f));g>u&&_>d&&(r.rect(u,d,g-u,_-d),a=!0)}else l.forEach((u,d)=>d?r.lineTo(...u):r.moveTo(...u)),r.closePath(),a=!0}}a&&(r.clip(),r.drawImage(n,0,0)),r.restore()}const Qr=(n,t)=>[...(n==null?void 0:n.getElementsByTagNameNS("*",t))||[]],Xu=(n,t)=>[...(n==null?void 0:n.children)||[]].find(e=>e.localName===t),Ul=n=>typeof n=="string"&&/^(?:[0-9a-f]{6}|[0-9a-f]{8})$/i.test(n)?"#"+n.slice(-6):void 0,Nl="000000 FFFFFF FF0000 00FF00 0000FF FFFF00 FF00FF 00FFFF 000000 FFFFFF FF0000 00FF00 0000FF FFFF00 FF00FF 00FFFF 800000 008000 000080 808000 800080 008080 C0C0C0 808080 9999FF 993366 FFFFCC CCFFFF 660066 FF8080 0066CC CCCCFF 000080 FF00FF FFFF00 00FFFF 800080 800000 008080 0000FF 00CCFF CCFFFF CCFFCC FFFF99 99CCFF FF99CC CC99FF FFCC99 3366FF 33CCCC 99CC00 FFCC00 FF9900 FF6600 666699 969696 003366 339966 003300 333300 993300 993366 333399 333333".split(" ");function Fo(n,t){var m;if(!n)return;const e=Ul(n.rgb);if(e)return e;const i=n.indexed??n.index;if(i!=null)return Ul(Nl[Number(i)]);const r=(m=t==null?void 0:t[Number(n.theme)])==null?void 0:m.rgb;if(!r)return;const s=Math.max(-1,Math.min(1,Number(n.tint)||0)),a=[0,2,4].map(p=>parseInt(r.slice(p,p+2),16)/255),o=Math.max(...a),l=Math.min(...a),c=(o+l)/2;let h=0,f=0;if(o!==l){const p=o-l;f=c>.5?p/(2-o-l):p/(o+l),h=(o===a[0]?(a[1]-a[2])/p+(a[1]<a[2]?6:0):o===a[1]?(a[2]-a[0])/p+2:(a[0]-a[1])/p+4)/6}const u=s<0?c*(1+s):c+(1-c)*s,d=u<.5?u*(1+f):u+f-u*f,g=2*u-d,_=p=>(p<0&&p++,p>1&&p--,p<1/6?g+(d-g)*6*p:p<.5?d:p<2/3?g+(d-g)*(2/3-p)*6:g);return"#"+(f?[_(h+1/3),_(h),_(h-1/3)]:[u,u,u]).map(p=>Math.round(p*255).toString(16).padStart(2,"0")).join("")}function Io(n,t){var s,a;const e=(a=(s=n.files)==null?void 0:s[t.replace(/^\//,"")])==null?void 0:a.content;if(!e)return null;const i=typeof e=="string"?e:new TextDecoder().decode(e),r=new DOMParser().parseFromString(i,"application/xml");return Qr(r,"parsererror").length?null:r}function jx(n,t){if(!t)return null;const e=new URL(t,"https://local.invalid/"+n.replace(/^\//,""));return e.origin==="https://local.invalid"?decodeURIComponent(e.pathname.slice(1)):null}function xf(n){var u,d,g,_,m,p;const t=(d=(u=n.Themes)==null?void 0:u.themeElements)==null?void 0:d.clrScheme,e=n.Styles||{},i=e.Fonts||[],r=e.CellXf||[],s=Io(n,((g=n.Directory)==null?void 0:g.style)||"xl/styles.xml"),a=Qr(Qr(s,"borders")[0],"border").map(b=>{const E={};for(const S of["left","right","top","bottom"]){const D=Xu(b,S),C=D==null?void 0:D.getAttribute("style");if(!C||C==="none")continue;const A=Xu(D,"color"),w={};if(A)for(const y of A.attributes)w[y.name]=y.value;E[S]={kind:C,color:Fo(w,t)||"#222"}}return E}),o=(((m=(_=n.Directory)==null?void 0:_.workbooks)==null?void 0:m[0])||"xl/workbook.xml").replace(/^\//,""),l=o.lastIndexOf("/"),c=Io(n,o.slice(0,l+1)+"_rels/"+o.slice(l+1)+".rels"),h=new Map(Qr(c,"Relationship").map(b=>[b.getAttribute("Id"),b])),f=new Map;for(const b of((p=n.Workbook)==null?void 0:p.Sheets)||[]){const E=h.get(b.id);if(!E||E.getAttribute("TargetMode")==="External")continue;const S=jx(o,E.getAttribute("Target"));if(!S)continue;const D=Io(n,S),C=new Map;if(D){for(const A of Qr(D,"c")){const w=A.getAttribute("r"),y=Number(A.getAttribute("s")||0);w&&Number.isInteger(y)&&y>=0&&C.set(w,y)}f.set(b.name,C)}}return(b,E,S)=>{var v,R;const D=((v=f.get(b))==null?void 0:v.get(E))??0,C=r[D]||{},A=i[C.fontId]||{},w=C.alignment||{},y=(S==null?void 0:S.s)||((R=e.Fills)==null?void 0:R[C.fillId])||{};return{fill:y.patternType==="solid"?Fo(y.fgColor,t):null,font:{size:Math.max(5,Math.min(72,Number(A.sz)||9))*4/3,family:A.name||"sans-serif",bold:!!A.bold,italic:!!A.italic,underline:!!A.underline,strike:!!A.strike,color:Fo(A.color,t)||"#222"},align:w,borders:a[C.borderId]||{}}}}function Qx(n){const t=String(n.family).replace(/["'\\]/g,"").slice(0,100);return(n.italic?"italic ":"")+(n.bold?"700 ":"")+n.size+'px "'+t+'", sans-serif'}function ty(n,t,e,i,r,s,a){const{font:o,align:l}=e,c=(t==null?void 0:t.w)??(t==null?void 0:t.v)??"";if(c==="")return;n.save(),n.beginPath(),n.rect(i+1,r+1,Math.max(0,s-2),Math.max(0,a-2)),n.clip(),n.font=Qx(o),n.fillStyle=o.color,n.textBaseline="middle";const h=l.horizontal==="center"||l.horizontal==="centerContinuous"?"center":l.horizontal==="right"?"right":l.horizontal==="left"?"left":(t==null?void 0:t.t)==="n"?"right":(t==null?void 0:t.t)==="b"?"center":"left",f=4+(Number(l.indent)||0)*o.size*.6,u=h==="center"?i+s/2:h==="right"?i+s-f:i+f,d=Math.max(0,s-f-4);n.textAlign=h;let g=[];for(const b of String(c).split(/\r?\n/)){if(!l.wrapText||!d){g.push(b);continue}let E="";for(const S of b)E&&n.measureText(E+S).width>d?(g.push(E),E=S):E+=S;g.push(E)}const _=o.size*1.2,m=l.vertical==="top"?r+_/2+2:l.vertical==="center"?r+a/2-_*(g.length-1)/2:r+a-_*(g.length-.5)-2,p=Math.min(g.length,Math.max(1,Math.ceil(a/_)+1));for(let b=0;b<p;b++){const E=g[b],S=m+b*_;if(n.fillText(E,u,S),o.underline||o.strike){const D=n.measureText(E).width,C=h==="center"?u-D/2:h==="right"?u-D:u;n.strokeStyle=o.color,n.lineWidth=Math.max(.6,o.size*.06),n.beginPath();for(const A of[o.underline?o.size*.35:null,o.strike?0:null])A!==null&&(n.moveTo(C,S+A),n.lineTo(C+D,S+A));n.stroke()}}n.restore()}function pa(n,t,e,i,r,s,a){const o=t==null?void 0:t[e];if(!o)return;const l=o.kind==="thick"?3:o.kind.startsWith("medium")?2:(o.kind==="double",1);if(n.save(),n.lineWidth=l,n.strokeStyle=o.color,/dash/i.test(o.kind)?n.setLineDash(/dot/i.test(o.kind)?[5,2,1,2]:[5,3]):o.kind==="dotted"&&n.setLineDash([1,2]),n.beginPath(),n.moveTo(i,r),n.lineTo(s,a),o.kind==="double"){const c=i===s?2:0,h=r===a?2:0;n.moveTo(i+c,r+h),n.lineTo(s+c,a+h)}n.stroke(),n.restore()}function ey(n,t){var E,S,D,C;const e=(D=(S=(E=n.cfb)==null?void 0:E.FileIndex)==null?void 0:S.find(A=>/^(Workbook|Book)$/i.test(A.name)&&A.content))==null?void 0:D.content;if(!e)return null;const i=e instanceof Uint8Array?e:Uint8Array.from(e),r=new DataView(i.buffer,i.byteOffset,i.byteLength),s=A=>r.getUint16(A,!0),a=A=>r.getUint32(A,!0);if(i.length<8||s(0)!==2057||s(4)!==1536)return null;const o=[],l=[],c=[],h=[],f=new Map,u=A=>{if(A+4>i.length)return null;const w=s(A),y=s(A+2),v=A+4,R=v+y;return R<=i.length?{id:w,length:y,start:v,end:R}:null},d=(A,w)=>{if(A+2>w)return"";const y=i[A],v=i[A+1]&1,R=v?2:1;let F="";for(let N=0;N<y&&A+2+(N+1)*R<=w;N++)F+=String.fromCharCode(v?s(A+2+N*2):i[A+2+N]);return F};let g=0;for(;g+4<=i.length;){const A=u(g);if(!A)return null;const{id:w,start:y,end:v,length:R}=A;if(g=v,w===10)break;if(w===47)return null;if(w===49&&R>=16){const F=s(y+2);o.push({name:d(y+14,v),sz:s(y)/20,italic:!!(F&2),strike:!!(F&8),bold:s(y+6)>=700,underline:!!i[y+10],colorIndex:s(y+4)})}else if(w===224&&R>=20)l.push({fontId:s(y),a:a(y+6),b:a(y+10),c:a(y+14),d:s(y+18)});else if(w===133&&R>=8)c.push({offset:a(y),name:d(y+6,v)});else if(w===146&&R>=2)for(let F=0;F<s(y)&&y+2+(F+1)*4<=v;F++){const N=y+2+F*4;h.push([...i.slice(N,N+3)].map(G=>G.toString(16).padStart(2,"0")).join(""))}}const _=A=>Ul(A>=8&&A<64&&h[A-8]||Nl[A]),m=new Set([6,513,515,516,517,638,253,214]);for(const A of c){if(!((C=n.Sheets)!=null&&C[A.name])||A.offset>=i.length)continue;const w=new Map;let y=0,v=A.offset;for(;v+4<=i.length;){const R=u(v);if(!R)break;const{id:F,start:N,end:G,length:K}=R;if(v=G,F===2057){y++;continue}if(F===10){if(--y<=0)break;continue}if(y===1){if(m.has(F)&&K>=6)w.set(t.encode_cell({r:s(N),c:s(N+2)}),s(N+4));else if((F===189||F===190)&&K>=6){const W=F===189?6:2,Q=s(N),k=s(N+2),nt=s(G-2);if(nt-k<256&&(nt-k+1)*W===K-6)for(let at=0;at<=nt-k;at++)w.set(t.encode_cell({r:Q,c:k+at}),s(N+4+at*W))}}}f.set(A.name,w)}const p=["none","thin","medium","dashed","dotted","thick","double","hair","mediumDashed","dashDot","mediumDashDot","dashDotDot","mediumDashDotDot","slantDashDot"],b=l.map(A=>{const w=o[A.fontId>4?A.fontId-1:A.fontId===4?0:A.fontId]||{},y=A.a,v=A.b,R=A.c,F=A.d,N=(G,K)=>G&&p[G]?{kind:p[G],color:_(K)||"#222"}:void 0;return{font:{family:w.name||"sans-serif",size:Math.max(5,Math.min(72,Number(w.sz)||9))*4/3,bold:!!w.bold,italic:!!w.italic,underline:!!w.underline,strike:!!w.strike,color:_(w.colorIndex)||"#222"},fill:R>>>26===1?_(F&127):null,align:{horizontal:["general","left","center","right","fill","justify","centerContinuous","distributed"][y&7],vertical:["top","center","bottom","justify","distributed"][y>>>4&7],wrapText:!!(y&8),indent:y>>>16&15},borders:{left:N(v&15,v>>>16&127),right:N(v>>>4&15,v>>>23&127),top:N(v>>>8&15,R&127),bottom:N(v>>>12&15,R>>>7&127)}}});return(A,w)=>{var y;return b[(y=f.get(A))==null?void 0:y.get(w)]}}function ny(n,t){const e=xf(n),i=ey(n,t);return(r,s,a)=>(i==null?void 0:i(r,s))||e(r,s,a)}const nn=n=>document.getElementById(n),Jr=n=>nn("status").textContent=n,iy=n=>n.name.split(".").at(-1).toLowerCase(),Ua=(n,t)=>Object.assign(document.createElement(n),{className:t||""}),hs=(n,t)=>Object.assign(Ua("canvas"),{width:Math.max(1,Math.ceil(n)),height:Math.max(1,Math.ceil(t))}),qu=(n,t="image/png")=>new Promise((e,i)=>n.toBlob(r=>r?e(r):i(Error("이미지 변환 실패")),t,.96));function ry(n){const t=new Date,e=[t.getFullYear(),t.getMonth()+1,t.getDate()].map((i,r)=>String(i).padStart(r?2:4,"0")).join(".");return"(iPad)"+n.name.replace(/\.[^.]+$/,"")+"("+e+")"}const yf=()=>new Promise(n=>requestAnimationFrame(()=>requestAnimationFrame(n)));async function Yu(n,t=2.5){const{default:e}=await Ye(async()=>{const{default:s}=await import("./html2canvas.esm-QH1iLAAe.js");return{default:s}},[],import.meta.url);await Promise.allSettled([document.fonts.ready,...[...n.querySelectorAll("img")].map(s=>{var a;return(a=s.decode)==null?void 0:a.call(s)})]),await yf();const i=n.getBoundingClientRect(),r=us(i.width,i.height,t);return e(n,{scale:r,backgroundColor:"#fff",useCORS:!1,allowTaint:!1,logging:!1,removeContainer:!0})}function $u(){const n=Ua("div","doc-staging");return document.body.append(n),n}let ma;async function Mf(n){ma||(ma=(async()=>{const{default:i}=await Ye(async()=>{const{default:s}=await import("./jszip.min-DQ_t846A.js").then(a=>a.j);return{default:s}},[],import.meta.url),r=await fetch(new URL("./assets/pdf-resources.zip",document.baseURI));if(!r.ok)throw Error("PDF 글꼴 자료 로드 실패");return i.loadAsync(await r.arrayBuffer())})().catch(i=>{throw ma=null,i}));const t=await ma,e=t.file(n);if(!e)throw Error("PDF 글꼴 자료 없음: "+n);return e.async("uint8array")}class sy{async fetch({name:t}){return{cMapData:await Mf("cmaps/"+t+".bcmap"),isCompressed:!0}}}class ay{async fetch({filename:t}){return Mf("standard_fonts/"+t)}}async function oy(n){const t=await n.arrayBuffer(),e=iy(n);if(e==="pdf"){const i=await Ye(()=>import("./pdf-VJcNm7C7.js"),[],import.meta.url),{default:r}=await Ye(async()=>{const{default:a}=await import("./pdf.worker.min-7WEkucD6.js");return{default:a}},[],import.meta.url);i.GlobalWorkerOptions.workerSrc=r;const s=await i.getDocument({data:new Uint8Array(t),CMapReaderFactory:sy,StandardFontDataFactory:ay,useWorkerFetch:!1,cMapPacked:!0,isEvalSupported:!1,disableAutoFetch:!0,disableStream:!0}).promise;return{count:s.numPages,native:n,kind:"pdf",label:a=>"PAGE "+(a+1),async render(a,o=2.5){const l=await s.getPage(a+1),c=l.getViewport({scale:1}),h=Math.min(2,1700/Math.max(c.width,c.height))/1.5,f=c.width*h,u=c.height*h,d=us(f,u,o)*h,g=l.getViewport({scale:d}),_=hs(g.width,g.height);try{await l.render({canvasContext:_.getContext("2d"),viewport:g,background:"#fff"}).promise;const m=[];try{const p=await l.getOperatorList(),b=[];let E=[1,0,0,1,0,0];const S=i.OPS,D=(A,w)=>[A[0]*w[0]+A[2]*w[1],A[1]*w[0]+A[3]*w[1],A[0]*w[2]+A[2]*w[3],A[1]*w[2]+A[3]*w[3],A[0]*w[4]+A[2]*w[5]+A[4],A[1]*w[4]+A[3]*w[5]+A[5]],C=A=>{const w=D(g.transform,A);m.push([[0,0],[1,0],[1,1],[0,1]].flatMap(([y,v])=>[w[0]*y+w[2]*v+w[4],w[1]*y+w[3]*v+w[5]]))};for(let A=0;A<p.fnArray.length;A++){const w=p.fnArray[A],y=p.argsArray[A];if(w===S.save||w===S.paintFormXObjectBegin)b.push(E.slice()),w===S.paintFormXObjectBegin&&(y!=null&&y[0])&&(E=D(E,y[0]));else if(w===S.restore||w===S.paintFormXObjectEnd)E=b.pop()||E;else if(w===S.transform)E=D(E,y);else if(w===S.paintImageXObject||w===S.paintInlineImageXObject)C(E);else if(w===S.paintImageXObjectRepeat){const[,v,R,F]=y;for(let N=0;N<F.length;N+=2)C(D(E,[v,0,0,R,F[N],F[N+1]]))}else if(w===S.paintInlineImageXObjectGroup)for(const v of y[1])C(D(E,v.transform))}}catch(p){console.warn("이미지 영역 분석",p)}return{canvas:_,width:c.width,height:c.height,displayWidth:f,displayHeight:u,viewport:c,images:m,annotationWidth:Math.ceil(f*us(f,u,2.5))}}catch(m){throw _.width=_.height=0,m}finally{l.cleanup()}},async destroy(){await s.destroy()}}}if(e==="xls"||e==="xlsx"){const i=await Ye(()=>import("./xlsx-D9UGuzH6.js"),[],import.meta.url),r=i.read(t,{type:"array",cellStyles:!0,cellText:!0,cellNF:!0,bookVBA:!1,cellHTML:!1,bookFiles:!0});let s;try{s=ny(r,i.utils)}catch(o){console.warn("표 서식 분석",o),s=xf({})}delete r.files,delete r.cfb;const a=[];for(const o of r.SheetNames){const l=r.Sheets[o];if(!l["!ref"])continue;const c=i.utils.decode_range(l["!ref"]);let h=c.s.r,f=c.s.c;for(const u of Object.keys(l)){if(u.startsWith("!"))continue;const d=i.utils.decode_cell(u);(l[u].v!=null||l[u].f)&&(h=Math.max(h,d.r),f=Math.max(f,d.c))}for(const u of l["!merges"]||[])h=Math.max(h,u.e.r),f=Math.max(f,u.e.c);if(h-c.s.r>1e4||f-c.s.c>300)throw Error("표시 범위가 너무 큽니다. 필요한 범위만 복사하거나 PDF로 저장해 주세요.");for(let u=c.s.r;u<=h;u+=36)for(let d=c.s.c;d<=f;d+=14)a.push({name:o,sheet:l,r:u,c:d,lastRow:Math.min(h,u+35),lastCol:Math.min(f,d+13)})}if(!a.length)throw Error("표시할 셀이 없습니다.");return{kind:"sheet",count:a.length,label:o=>a[o].name+" · "+(o+1),async render(o,l=2.5){var D,C,A,w,y;const c=a[o],h=[],f=[];let u=46,d=29;for(let v=c.c;v<=c.lastCol;v++){const R=(D=c.sheet["!cols"])==null?void 0:D[v];h.push(Math.max(8,Math.min(2e3,(R==null?void 0:R.wpx)??((R==null?void 0:R.wch)!=null?R.wch*8:96)))),u+=h.at(-1)}for(let v=c.r;v<=c.lastRow;v++)f.push(Math.max(6,Math.min(600,((A=(C=c.sheet["!rows"])==null?void 0:C[v])==null?void 0:A.hpx)??(((y=(w=c.sheet["!rows"])==null?void 0:w[v])==null?void 0:y.hpt)!=null?c.sheet["!rows"][v].hpt*4/3:24)))),d+=f.at(-1);const g=us(u,d,l),_=hs(u*g,d*g),m=_.getContext("2d");m.scale(_.width/u,_.height/d),m.fillStyle="#fff",m.fillRect(0,0,u,d),m.font="12px sans-serif",m.textBaseline="middle",m.fillStyle="#e6e8eb",m.fillRect(0,0,u,29),m.fillRect(0,0,46,d),m.strokeStyle="#c8c8c8",m.lineWidth=.7;const p=[46],b=[29];h.forEach(v=>p.push(p.at(-1)+v)),f.forEach(v=>b.push(b.at(-1)+v)),m.fillStyle="#555",h.forEach((v,R)=>{m.textAlign="center",m.fillText(i.utils.encode_col(c.c+R),p[R]+v/2,14)}),f.forEach((v,R)=>m.fillText(String(c.r+R+1),23,b[R]+v/2));const E=new Map;for(const v of c.sheet["!merges"]||[])if(!(v.e.r<c.r||v.s.r>c.lastRow||v.e.c<c.c||v.s.c>c.lastCol))for(let R=Math.max(c.r,v.s.r);R<=Math.min(c.lastRow,v.e.r);R++)for(let F=Math.max(c.c,v.s.c);F<=Math.min(c.lastCol,v.e.c);F++)E.set(R+":"+F,v);m.textAlign="left";const S=[];for(let v=c.r;v<=c.lastRow;v++)for(let R=c.c;R<=c.lastCol;R++){const F=E.get(v+":"+R),N=v-c.r,G=R-c.c;if(F&&(v!==Math.max(c.r,F.s.r)||R!==Math.max(c.c,F.s.c)))continue;const K=i.utils.encode_cell(F?F.s:{r:v,c:R}),W=c.sheet[K],Q=p[G],k=b[N],nt=F?p[Math.min(c.lastCol,F.e.c)-c.c+1]-Q:h[G],at=F?b[Math.min(c.lastRow,F.e.r)-c.r+1]-k:f[N],vt=s(c.name,K,W);vt.fill&&(m.fillStyle=vt.fill,m.fillRect(Q,k,nt,at)),m.strokeStyle="#c4c4c4",m.strokeRect(Q,k,nt,at);const Ct=!F||v===F.s.r&&R===F.s.c;S.push({x:Q,y:k,w:nt,h:at,style:vt,cell:W,showText:Ct})}for(const{x:v,y:R,w:F,h:N,style:G,cell:K,showText:W}of S)pa(m,G.borders,"left",v,R,v,R+N),pa(m,G.borders,"right",v+F,R,v+F,R+N),pa(m,G.borders,"top",v,R,v+F,R),pa(m,G.borders,"bottom",v,R+N,v+F,R+N),W&&ty(m,K,G,v,R,F,N);return{canvas:_,width:u*.75,height:d*.75,displayWidth:u,displayHeight:d}}}}if(e==="hwp"){const i=$u();i.classList.add("hwp-staging");try{const{Viewer:r}=await Ye(async()=>{const{Viewer:o}=await import("./esm-6ABHyMdR.js");return{Viewer:o}},[],import.meta.url),s=new r(i,new Uint8Array(t),{type:"array"}),a=[...i.querySelectorAll("div[data-page-number]")].filter(o=>!o.classList.contains("hwpjs-observer")&&o.style.width);if(!a.length)throw Error("지원되지 않는 HWP 문서입니다. PDF로 변환해 주세요.");return{kind:"hwp",count:a.length,label:o=>"PAGE "+(o+1),async render(o,l=2.5){const c=a[o],h=await Yu(c,l),f=c.getBoundingClientRect(),u=h.width/f.width,d=h.height/f.height,g=[...c.querySelectorAll('img,canvas,svg image,[style*="background-image"]')].filter(_=>_.matches("img,canvas,svg image")||/url\(/i.test(getComputedStyle(_).backgroundImage)).map(_=>{let m=_.getBoundingClientRect();return[(m.left-f.left)*u,(m.top-f.top)*d,m.width*u,m.height*d]});return{canvas:h,width:f.width*.75,height:f.height*.75,displayWidth:f.width,displayHeight:f.height,images:g}},destroy(){s.distory(),i.remove()}}}catch(r){throw i.remove(),r}}if(e==="pptx"){const i=$u();try{const{init:r}=await Ye(async()=>{const{init:o}=await import("./pptx-preview.es-Cv2JFAhS.js");return{init:o}},[],import.meta.url),s=r(i,{width:960,height:540,mode:"slide"});if(await s.preview(t),!s.slideCount)throw Error("슬라이드를 찾을 수 없습니다.");const a=s.pptx.width/s.pptx.height||16/9;return{kind:"pptx",count:s.slideCount,label:o=>"SLIDE "+(o+1),async render(o,l=2.5){s.renderSingleSlide(o),await yf();const c=[...i.querySelectorAll("div,svg,canvas")].filter(g=>{let _=g.getBoundingClientRect();return _.width>=400&&_.height>=240&&Math.abs(_.width/_.height-a)<.09}),h=i.querySelector(".pptx-preview-slide-wrapper-"+o),f=h&&c.includes(h)?h:c.sort((g,_)=>g.childElementCount-_.childElementCount).find(g=>g.childElementCount>0)||i.querySelector("canvas");if(!f)throw Error("슬라이드 렌더링을 확인할 수 없습니다. PDF로 변환해 주세요.");const u=f.tagName==="CANVAS"?f:await Yu(f,l),d=f.tagName==="CANVAS"?hs(u.width,u.height):u;return d!==u&&d.getContext("2d").drawImage(u,0,0),{canvas:d,width:720,height:720/a,displayWidth:960,displayHeight:960/a}},destroy(){s.destroy(),i.remove()}}}catch(r){throw i.remove(),r}}throw Error("이 형식은 직접 열 수 없습니다. PPT는 PPTX, HWPX는 PDF 또는 HWP로 저장해 주세요.")}function Uo(n,t,e,i=!0,r=n.width){var c;const s=n.getContext("2d"),a=n.width,o=n.height,l=a/Math.max(1,r);i&&s.clearRect(0,0,a,o),s.lineJoin=s.lineCap="round";for(const h of[...t,...e?[e]:[]]){if(!((c=h.points)!=null&&c.length))continue;s.save(),s.strokeStyle=s.fillStyle=h.color,s.lineWidth=h.width*a,s.globalAlpha=h.kind==="highlight"?.38:1;const f=h.points[0],u=h.points.at(-1),d=g=>{s.beginPath(),g.forEach((_,m)=>m?s.lineTo(_.x*a,_.y*o):s.moveTo(_.x*a,_.y*o)),s.stroke()};if(h.kind==="cloud"){s.beginPath();const g=(f.x+u.x)*a/2,_=(f.y+u.y)*o/2,m=Math.abs(f.x-u.x)*a/2,p=Math.abs(f.y-u.y)*o/2;for(let b=0;b<=96;b++){let E=b/96*Math.PI*2,S=Math.sin(b/96*Math.PI*32)*2*l,D=g+(m+S)*Math.cos(E),C=_+(p+S)*Math.sin(E);b?s.lineTo(D,C):s.moveTo(D,C)}s.stroke()}else if(h.kind==="leader"||h.kind==="arrow"){let g=(u.x-f.x)*a,_=(u.y-f.y)*o,m=Math.atan2(_,g),p=12*l;if(d([f,u]),d([{x:f.x+p*Math.cos(m-.42)/a,y:f.y+p*Math.sin(m-.42)/o},f,{x:f.x+p*Math.cos(m+.42)/a,y:f.y+p*Math.sin(m+.42)/o}]),h.kind==="leader"&&h.text){let b=g>=0?1:-1,E=u.x*a+b*23*l;s.beginPath(),s.moveTo(u.x*a,u.y*o),s.lineTo(E,u.y*o),s.stroke(),s.font=15*l+"px sans-serif",s.textAlign=b>0?"left":"right",s.fillText(h.text,E+b*6*l,u.y*o-4*l)}}else d(h.points),h.points.length===1&&(s.beginPath(),s.arc(f.x*a,f.y*o,s.lineWidth/2,0,Math.PI*2),s.fill());s.restore()}}async function ly(n,t){var s,a;const e=await oy(n);let i;const r=Math.max(0,Math.min(e.count-1,((s=t==null?void 0:t.recovered)==null?void 0:s.current)||0));try{i=await e.render(r)}catch(o){throw await((a=e.destroy)==null?void 0:a.call(e)),o}return{file:n,source:e,rendered:i,recovery:t,current:r}}let Ve=null;function cy(n="저장하지 않은 문서 마크업이 있습니다. 다른 파일을 열까요?"){return!(Ve!=null&&Ve.dirty)||confirm(n)}async function uy(){return!Ve||await Ve.discardDraft()}async function Na(){if(!Ve)return;const n=Ve;Ve=null,nn("documents").hidden=!0;try{await n.destroy()}catch(t){console.warn("문서 리소스 정리",t)}}function hy(n){var Y;const{file:t,source:e,recovery:i}=n;th(i);const r=nn("documents");r.hidden=!1,r.style.background="#161616",nn("themeDoc").textContent="☼",r.innerHTML='<div class="docnav"><button data-command="prev" aria-label="이전 페이지">‹</button><span data-page></span><button data-command="next" aria-label="다음 페이지">›</button><span class="docnav-gap"></span><button data-command="minus" aria-label="축소">−</button><button data-command="plus" aria-label="확대">+</button></div><div class="docscroll"><div class="docpage"><canvas class="document-image"></canvas><canvas class="document-ink"></canvas></div></div><div class="doc-wheel" hidden></div><div class="markup-history doc-history" role="group" aria-label="마크업 실행 취소·다시 실행"><button data-command="undo" aria-label="실행 취소"><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6 3 12l6 6M3 12h11a6 6 0 0 1 6 6"/></svg></button><button data-command="redo" aria-label="다시 실행"><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="m15 6 6 6-6 6M21 12H10a6 6 0 0 0-6 6"/></svg></button></div><div class="doc-controls" hidden><select aria-label="펜 굵기"><option value="1.6">얇게</option><option value="2.5" selected>보통</option><option value="4.5">굵게</option></select></div>';const s=r.querySelector(".docscroll"),a=r.querySelector(".docpage"),o=r.querySelector(".document-image"),l=r.querySelector(".document-ink"),c=r.querySelector(".doc-controls"),h=r.querySelector(".doc-wheel");let f=0,u=!1,d=n.current||0,g=n.rendered,_=1,m=!0,p=!1,b="pen",E="#ff6666",S=null,D=null,C=!1,A=!1,w=[],y=new Set,v=null,R=null;const F=new Map((((Y=i==null?void 0:i.recovered)==null?void 0:Y.pages)||[]).filter(([M])=>M<e.count)),N=[],G=[];C=[...F.values()].some(M=>M.length);const K=()=>i==null?void 0:i.write({kind:"document",current:d,pages:[...F]}),W=()=>F.get(d)||[],Q=()=>{f&&(cancelAnimationFrame(f),f=0),Uo(l,(v==null?void 0:v.preview)||R||W(),(S==null?void 0:S.kind)==="lasso"?null:S,!0,g.annotationWidth||l.width);const M=(S==null?void 0:S.kind)==="lasso"?S.points:w;if(M.length){const x=l.getContext("2d");x.save(),x.lineWidth=1.5,x.strokeStyle="#ffb13b",x.setLineDash([5,4]),x.beginPath(),M.forEach((L,z)=>z?x.lineTo(L.x*l.width,L.y*l.height):x.moveTo(L.x*l.width,L.y*l.height)),x.closePath(),x.stroke(),x.restore()}r.querySelector("[data-page]").textContent=e.label(d)+" / "+e.count,r.querySelector("[data-command=prev]").disabled=A||d===0,r.querySelector("[data-command=next]").disabled=A||d+1===e.count,r.querySelector("[data-command=undo]").disabled=!N.length,r.querySelector("[data-command=redo]").disabled=!G.length},k=()=>{f||(f=requestAnimationFrame(()=>{f=0,u||Q()}))},nt=()=>{let M=Math.min(s.clientWidth-24,g.displayWidth??g.canvas.width/1.5)*_;a.style.width=Math.max(100,M)+"px",a.style.aspectRatio=g.width+"/"+g.height},at=()=>{Kx(g.canvas,o,m&&e.kind!=="pptx",g.images),l.width=o.width,l.height=o.height,nt(),Q()},vt=ef({host:h,onTool:M=>{b=M,S=null,R=null,w=[],y.clear(),Q()},onColor:M=>{E=M,b==="erase"&&(b="pen",vt.setTool(b))},toolFor:M=>M!=="dim",onToggle:M=>kt(M)});c.querySelector("select").addEventListener("change",()=>vt.setWeight(Number(c.querySelector("select").value)));const Ct=M=>{M&&(M.width=0,M.height=0)};let $t={top:0,left:0},J=0,it=null,dt=0;function ot(){clearTimeout(J),dt++}function Et(){if(e.kind!=="pdf"||u||A)return;ot();const M=dt;J=setTimeout(async()=>{if(u||A||M!==dt)return;if(D!=null){Et();return}if(it&&(await it,u||A||M!==dt))return;const x=Math.max(2.5,_*2),L=Math.ceil(g.displayWidth*us(g.displayWidth,g.displayHeight,x));if(!(Math.abs(L-g.canvas.width)<2)){it=(async()=>{try{const z=await e.render(d,x);if(u||A||M!==dt||D!=null){Ct(z.canvas);return}const q=g.canvas;g=z,at(),Ct(q)}catch(z){u||console.warn("확대 표시 최적화 실패",z)}})();try{await it}finally{it=null}}},180)}const At=()=>{Yi(r),oh(a)};for(const M of["pointerdown","wheel","touchstart"])r.addEventListener(M,At,{capture:!0,passive:!0});s.addEventListener("scroll",()=>{(s.scrollTop!==$t.top||s.scrollLeft!==$t.left)&&At()},{passive:!0});const It=async M=>{if(u||A||M<0||M>=e.count||M===d)return;if(At(),ot(),D!=null){const L=D;D=null,S=null,R=null,v&&(w=v.old,v=null);try{l.releasePointerCapture(L)}catch{}}A=!0,Q();let x=null;try{it&&await it;const L=await e.render(M,e.kind==="pdf"?Math.max(2.5,_*2):2.5);if(!(L!=null&&L.canvas))throw Error("문서를 표시할 수 없습니다.");if(u){Ct(L.canvas);return}x=Yf(r,s,o,l);const z=g.canvas;d=M,g=L,C&&K(),w=[],y.clear(),s.scrollTop=0,at(),$t={top:s.scrollTop,left:s.scrollLeft},$f(r,x),x=null,Kf(a,r.querySelector("[data-page]")),z!==L.canvas&&Ct(z)}catch(L){u||Jr("페이지 열기 실패 · "+L.message)}finally{x&&(x.width=x.height=0,x.remove()),A=!1,u||Q()}},Zt=M=>r.querySelector("[data-command="+M+"]");Zt("prev").onclick=()=>It(d-1),Zt("next").onclick=()=>It(d+1),Zt("minus").onclick=()=>{At(),_=Math.max(.6,_/1.25),nt(),Et()},Zt("plus").onclick=()=>{At(),_=Math.min(4,_*1.25),nt(),Et()};const Nt=M=>{N.push({i:d,before:W(),after:M}),F.set(d,M),G.length=0,N.length>80&&N.shift(),C=!0,K(),nn("save").textContent="저장 •",Jr("문서 마크업 · 원본 변경 없음"),Q()};Zt("undo").onclick=()=>{if(!N.length)return;const M=N.pop();G.push(M),F.set(M.i,M.before),C=!0,K(),nn("save").textContent="저장 •",Q()},Zt("redo").onclick=()=>{if(!G.length)return;const M=G.pop();N.push(M),F.set(M.i,M.after),C=!0,K(),nn("save").textContent="저장 •",Q()};function ae(M){const x=l.getBoundingClientRect();return{x:Math.max(0,Math.min(1,(M.clientX-x.left)/x.width)),y:Math.max(0,Math.min(1,(M.clientY-x.top)/x.height))}}function P(M){const x=12/l.clientWidth;let L=[];for(const z of R||W())if(z.kind==="pen"||z.kind==="fountain"||z.kind==="highlight"){if(z.points.length===1){Math.hypot(z.points[0].x-M.x,z.points[0].y-M.y)>=x&&L.push(z);continue}const q=Pl(z.points,M,M,x);L.push(...q.map(V=>({...z,points:V})))}else z.points.some(q=>Math.hypot(M.x-q.x,M.y-q.y)<x)||L.push(z);R=L,k()}l.addEventListener("pointerdown",M=>{if(!p||A||D!=null||M.pointerType==="touch"||M.button!==0)return;const x=ae(M);if(D=M.pointerId,l.setPointerCapture(D),M.preventDefault(),b==="erase"){R=W(),P(x);return}if(b==="lasso"&&y.size&&w.length&&Ms(x,w)){v={start:x,old:w.slice(),preview:W()};return}b==="lasso"&&(y.clear(),w=[]),S={kind:b,points:[x],color:E,width:Number(c.querySelector("select").value)/l.clientWidth*(b==="highlight"?5:1)},Q()}),l.addEventListener("pointermove",M=>{if(M.pointerId!==D)return;const x=ae(M);if(b==="erase"){P(x);return}if(v){let L=x.x-v.start.x,z=x.y-v.start.y,q=V=>({...V,x:V.x+L,y:V.y+z});w=v.old.map(q),v.preview=W().map(V=>y.has(V)?{...V,points:V.points.map(q)}:V),k();return}S&&(["arrow","leader","cloud"].includes(b)?S.points=[S.points[0],x]:S.points.push(x),k())}),l.addEventListener("pointerup",M=>{var L;if(M.pointerId!==D)return;if(D=null,R){const z=R;R=null,JSON.stringify(z)!==JSON.stringify(W())?Nt(z):Q();return}if(v){let z=W(),q=v.preview;y=new Set(q.filter((V,gt)=>y.has(z[gt]))),v=null,Nt(q);return}if(!S)return;let x=S;if(S=null,x.kind==="lasso"){y=new Set(W().filter(z=>z.points.every(q=>Ms(q,x.points)))),w=y.size?x.points:[],Q();return}if(x.kind==="leader"&&(x.text=(L=prompt("현장 메모"))==null?void 0:L.trim().slice(0,200),!x.text)){Q();return}Nt([...W(),x])}),l.addEventListener("pointercancel",()=>{D=null,S=null,R=null,v&&(w=v.old,v=null),Q()});const Ae=new ResizeObserver(nt);Ae.observe(s);const kt=M=>{const x=typeof M=="boolean"?M:!p;p!==x&&(p=x,p||(D=null,S=null,v=null,R=null,y.clear(),w=[],Q()),l.style.pointerEvents=p?"auto":"none",vt.show(p),c.hidden=!p,nn("field").setAttribute("aria-pressed",String(p)),Jr(p?"펜슬로 문서 필기 · 손가락으로 이동":"보기 모드 · 문서 마크업 유지"))},Gt=()=>{At(),m=!m,r.style.background=m?"#161616":"#dedede",at(),nn("themeDoc").textContent=m?"☼":"☾"};async function bt(){ot(),it&&await it;const{PDFDocument:M,degrees:x}=await Ye(async()=>{const{PDFDocument:z,degrees:q}=await import("./es-CQg09qKU.js");return{PDFDocument:z,degrees:q}},[],import.meta.url),L=e.native?await M.load(await e.native.arrayBuffer()):await M.create();for(let z=0;z<e.count;z++){const q=F.get(z)||[];if(e.native&&!q.length)continue;if(u)throw Error("문서가 닫혔습니다.");const V=z===d?g:await e.render(z),gt=V.canvas;try{if(e.native){const rt=hs(gt.width,gt.height);Uo(rt,q,null,!0,V.annotationWidth||rt.width);let lt;try{lt=await(await qu(rt)).arrayBuffer()}finally{Ct(rt)}const Ht=await L.embedPng(lt),et=V.viewport,xt=L.getPage(z),Tt=et.convertToPdfPoint(0,et.height),Pt=et.convertToPdfPoint(et.width,et.height),_t=et.convertToPdfPoint(0,0),qt=Math.hypot(Pt[0]-Tt[0],Pt[1]-Tt[1]),Ut=Math.hypot(_t[0]-Tt[0],_t[1]-Tt[1]),oe=Math.atan2(Pt[1]-Tt[1],Pt[0]-Tt[0])*180/Math.PI;xt.drawImage(Ht,{x:Tt[0],y:Tt[1],width:qt,height:Ut,rotate:x(oe)})}else{const rt=hs(gt.width,gt.height);rt.getContext("2d").drawImage(gt,0,0),Uo(rt,q,null,!1);let lt;try{lt=await(await qu(rt)).arrayBuffer()}finally{Ct(rt)}const Ht=await L.embedPng(lt);L.addPage([V.width,V.height]).drawImage(Ht,{x:0,y:0,width:V.width,height:V.height})}}finally{V!==g&&Ct(gt)}}return new Blob([await L.save()],{type:"application/pdf"})}function $(){let M=document.getElementById("docExport");M||(M=Ua("dialog"),M.id="docExport",document.body.append(M)),M.innerHTML='<div class="dialog-heading"><span>EXPORT</span><h3>복사본 저장</h3></div><label class="name-label">파일명 <input autocomplete="off"></label><p>PDF · 전체 페이지 및 마크업 · 원본 변경 없음</p><p role="status"></p><button data-prepare>저장 위치 선택</button> <button data-download hidden>다운로드</button><form method="dialog"><button>닫기</button></form>';const x=M.querySelector("input"),L=M.querySelector("[role=status]"),z=M.querySelector("[data-prepare]"),q=M.querySelector("[data-download]");x.value=ry(t);let V=null;function gt(){const rt=Ua("a");rt.href=URL.createObjectURL(V),rt.download=V.name,document.body.append(rt),rt.click(),rt.remove(),setTimeout(()=>URL.revokeObjectURL(rt.href),6e4),C=!1,i==null||i.exportRequested(),nn("save").textContent="저장",qn(M),Jr("다운로드 요청 · 파일 앱에서 저장 확인")}q.onclick=gt,z.onclick=async()=>{var rt;if(!V){const lt=x.value.trim().replace(/\.pdf$/i,"");if(!lt||/[\\/:*?"<>|]/.test(lt)||(lt+".pdf").toLowerCase()===t.name.toLowerCase()){L.textContent="원본과 다른 파일명을 입력하세요.";return}const Ht=M.querySelector("form button");z.disabled=!0,x.disabled=!0,Ht.disabled=!0,ah(M,z),L.textContent="전체 페이지 PDF 준비 중…";try{V=new File([await bt()],lt+".pdf",{type:"application/pdf"}),z.textContent="공유 창 열기",q.hidden=!1,L.textContent="복사본 준비 완료",(rt=navigator.canShare)!=null&&rt.call(navigator,{files:[V]})||(z.hidden=!0,q.hidden=!1),No(M,z.hidden?q:z)}catch(et){Oi(M),L.textContent="저장 실패 · "+et.message,x.disabled=!1}finally{z.disabled=!1,Ht.disabled=!1}return}try{await navigator.share({files:[V]}),C=!1,i==null||i.exportRequested(),nn("save").textContent="저장",qn(M)}catch(lt){Oi(M),L.textContent=lt.name==="AbortError"?"공유 취소":"다운로드를 선택하세요."}},M.onclose=()=>Oi(M),Vl(M,nn("save"))}return Ve={get dirty(){return C},toggle:kt,theme:Gt,exportDialog:$,discardDraft:()=>(i==null?void 0:i.clear())??!0,async destroy(){var M;u=!0,ot(),f&&cancelAnimationFrame(f),i==null||i.close(),At(),Ae.disconnect(),vt.destroy(),Ct(g.canvas),Ct(o),Ct(l),r.replaceChildren(),await((M=e.destroy)==null?void 0:M.call(e))}},vt.setAvailable(!0),at(),Ve}const gi=()=>Ve;window.addEventListener("beforeunload",n=>{Ve!=null&&Ve.dirty&&(n.preventDefault(),n.returnValue=!0)});const j=n=>document.getElementById(n);async function fy(){const n=[...document.querySelectorAll(".project-grid img")];let t;await Promise.race([Promise.allSettled(n.map(e=>e.decode?e.decode():Promise.resolve())),new Promise(e=>{t=setTimeout(e,850)})]),clearTimeout(t),document.documentElement.classList.remove("startup-pending"),document.documentElement.classList.add("startup-ready")}fy();Gf();Hx();let Wt=null,_i=!1;async function dy(){const{AcApDocManager:n,AcApFontUtil:t,AcApSettingManager:e}=await Ye(async()=>{const{AcApDocManager:i,AcApFontUtil:r,AcApSettingManager:s}=await import("./cad-simple-viewer-Dc17xKD4.js");return{AcApDocManager:i,AcApFontUtil:r,AcApSettingManager:s}},[],import.meta.url);if(Wt||(n.createInstance({container:j("cad"),autoResize:!0,simpleUi:!1,builtinOpenFileDialog:!1,baseUrl:new URL("./",document.baseURI).href,notLoadDefaultFonts:!0,webworkerFileUrls:{mtextRender:new URL("./assets/mtext-renderer-worker.js",document.baseURI).href,dwgParser:new URL("./assets/dwg-primary-worker.js?v=0.4.9",document.baseURI).href}}),Wt=n.instance,e.instance.osnapModes=535),!_i)try{await Wt.loadDefaultFonts(),_i=t.isFontLoaded("NotoSansKR-CAD-v2")}catch(i){console.warn("도면 글꼴을 불러오지 못했습니다.",i)}}let xn,Ui=[],$a=!1,fn=[];const Sf=n=>n.split(/[\\/]/).pop().trim(),Es=n=>Sf(n).normalize("NFC").toLowerCase();function cc(n,t=[]){j("title").textContent=n?"메인 도면 선택":"외부참조 연결 상태",j("list").replaceChildren();for(const e of n?t:fn){const i=document.createElement(n?"button":"p");i.textContent=n?e.name:e,n&&(i.onclick=()=>{Ba()&&(Ui=t,xn=e,qn(j("panel")),dc(j("skipRefs").checked))}),j("list").append(i)}j("add").hidden=n,j("retry").textContent=fn.some(e=>e.includes("대용량"))?"대용량 연결 시도":"외부참조 다시 연결",j("retry").hidden=n||!fn.some(e=>!e.endsWith(" · 연결됨")),j("onlyMain").hidden=!n,j("skipRefs").checked=!1,Vl(j("panel"),j(n?"open":"refs")),Jf(j("list"))}j("close").onclick=()=>qn(j("panel"));j("refs").onclick=()=>cc(!1);j("add").onclick=()=>{$a=!0,j("file").click()};function Ba(n="저장하지 않은 마크업이 있습니다. 이 기기에 임시저장한 뒤 다른 파일을 열까요?"){return gi()?cy(n):Bx(n)}j("open").onclick=j("welcomeOpen").onclick=()=>{$a=!1,j("file").click()};j("field").onclick=()=>gi()?gi().toggle():oc();j("save").onclick=()=>gi()?gi().exportDialog():qx();j("themeDoc").onclick=()=>{var n;return(n=gi())==null?void 0:n.theme()};const Zu=n=>/\.(dwg|dxf)$/i.test(n.name),Ju=n=>/\.(pdf|hwp|hwpx|xls|xlsx|ppt|pptx)$/i.test(n.name);j("file").onchange=async()=>{const n=Array.from(j("file").files);if(j("file").value="",!!n.length){if($a){const t=n.filter(Zu);if(!t.length){j("status").textContent="외부참조는 DWG 또는 DXF만 가능합니다.";return}qn(j("panel"));const e=new Set(t.map(i=>Es(i.name)));Ui=Ui.filter(i=>i===xn||!e.has(Es(i.name))).concat(t),fc();return}if(n.some(t=>!Zu(t)&&!Ju(t))){j("status").textContent="지원되는 파일 형식을 선택하세요.";return}if(n.some(Ju)){if(n.length!==1){j("status").textContent="문서는 한 번에 한 파일을 선택하세요.";return}if(!Ba())return;await py(n[0]);return}if(n.length===1){if(!Ba())return;Ui=n,xn=Ui[0],dc()}else cc(!0,n)}};function Kn(n){j("cancelWorkspace").disabled=j("field").disabled=j("save").disabled=n,j("open").disabled=j("refs").disabled=j("welcomeOpen").disabled=n}function qi(n,t="파일을 불러오는 중…"){const e=j("loading");n&&Yi(e),e.hidden=!n,j("loadLabel").textContent=t}function uc(n=700){const t=j("loading");qf(t,n),t.hidden=!0}for(const n of["pointerdown","wheel","touchstart"])window.addEventListener(n,()=>Yi(j("loading")),{capture:!0,passive:!0});async function py(n){var e,i,r;Kn(!0),qi(!0,n.name);let t;try{if(!await eh())throw Error("임시저장을 완료하지 못했습니다. 먼저 현재 마크업을 직접 저장하세요.");const s=await nh(n,"document");if(t=await ly(n,s),await Na(),Ss(),globalThis.archLargeRenderMode=!1,Wt){try{Wt.clearOverlays(),await Wt.destroy()}catch(a){console.warn("CAD 리소스 정리",a)}Wt=null,_i=!1,Xn.clear()}hy(t),j("cancelWorkspace").hidden=!1,j("welcome").style.display="none",j("name").textContent=n.name,j("open").hidden=j("field").hidden=j("save").hidden=j("themeDoc").hidden=!1,j("refs").hidden=!0,j("field").setAttribute("aria-pressed","false"),j("save").textContent=(e=gi())!=null&&e.dirty?"저장 •":"저장",j("status").textContent="문서 열기 완료 · "+(n.size/1048576).toFixed(1)+" MB · 원본 변경 없음"+(/\.pdf$/i.test(n.name)?"":" · 변환 미리보기: 복잡한 서식은 원본과 대조"),uc()}catch(s){await((r=(i=t==null?void 0:t.source)==null?void 0:i.destroy)==null?void 0:r.call(i)),j("status").textContent="열기 실패: "+s.message,console.error(s)}finally{qi(!1),Kn(!1)}}j("cancelWorkspace").onclick=async()=>{var n;if(!(j("cancelWorkspace").disabled||j("cancelWorkspace").hidden)&&Ba("저장하지 않은 마크업이 있습니다. 저장하지 않고 초기 화면으로 돌아갈까요?")){Kn(!0),qi(!0,"작업공간 닫는 중…");try{if(!await(gi()?uy():Ox())){j("status").textContent="임시저장 삭제를 확인할 수 없습니다. 직접 저장 후 다시 시도하세요.";return}if(await Na(),(n=j("docExport"))==null||n.remove(),Ss(),globalThis.archLargeRenderMode=!1,Wt){try{Wt.clearOverlays(),await Wt.destroy()}catch(t){console.warn("CAD 리소스 정리",t)}Wt=null}_i=!1,Xn.clear(),Rr=null,xn&&(ts(null),Ol(null)),xn=null,Ui=[],fn=[],$a=!1,j("cad").replaceChildren(),j("file").value="",j("name").textContent="파일 미선택",j("open").hidden=j("field").hidden=j("save").hidden=j("refs").hidden=j("themeDoc").hidden=j("cancelWorkspace").hidden=!0,j("field").setAttribute("aria-pressed","false"),j("save").textContent="저장",j("welcome").classList.add("returning"),j("welcome").style.display="",j("status").textContent="파일을 선택하세요.",uc(370)}finally{qi(!1),Kn(!1)}}};const Bl="cad.pendingXref",Xn=new Map;let Rr;const Ef=n=>JSON.stringify([Es(n.name),n.size]);function Af(){try{return sessionStorage.getItem(Bl)}catch{return null}}function Ol(n){try{n?sessionStorage.setItem(Bl,n):sessionStorage.removeItem(Bl)}catch{}}const zl="cad.xrefStage",kl="cad.largeStage.v1";function _r(n){try{n?localStorage.setItem(kl,JSON.stringify({phase:n,time:Date.now()})):localStorage.removeItem(kl)}catch{}}try{const n=JSON.parse(localStorage.getItem(kl));n&&Date.now()-n.time<24*36e5&&(j("status").textContent="이전 대용량 DWG "+n.phase+" 중 처리 중단 · 다시 열기 전 다른 작업창을 닫아 주세요.",_r(null))}catch{}const Hl=n=>n.size+"-"+n.lastModified;function hc(){try{const n=JSON.parse(localStorage.getItem(zl));if(n&&Date.now()-n.time<36e5&&["파일 해석","도형 변환","화면 표시"].includes(n.phase))return n}catch{}}function ts(n,t){var e;try{n?localStorage.setItem(zl,JSON.stringify({id:Hl(xn),time:Date.now(),phase:n})):((e=hc())==null?void 0:e.id)===Hl(xn)&&localStorage.removeItem(zl)}catch{}n&&(j("status").textContent="외부참조 "+n+" 중… "+t)}const ga=hc();(Af()||ga)&&(j("status").textContent="외부참조 "+((ga==null?void 0:ga.phase)||"연결")+" 중 중단됨 · 같은 도면을 다시 선택하면 주 도면만 엽니다.");j("retry").onclick=()=>{qn(j("panel")),fc(!1,!0)};async function fc(n=!1,t=!1){var a;Kn(!0),fn=[];let e=0,i=0,r=!1,s=!1;try{const o=new Map;for(const l of Wt.curDocument.database.tables.blockTable.modelSpace.newIterator()){if(l.dxfTypeName!=="INSERT"||!l.visibility)continue;const c=l.blockTableRecord;if(!(c!=null&&c.isXref)&&!(c!=null&&c.isOverlayReference))continue;const h=Sf(c.pathName||c.name),f=/\.(dwg|dxf)$/i.test(h)?h:h+".dwg",u=Es(f);o.has(u)||o.set(u,{target:f,matrices:[],clips:[]}),o.get(u).matrices.push(Array.from(l.blockTransform.elements));const d=(Rr==null?void 0:Rr.get(l.objectId.toUpperCase()))??((a=Wt.curDocument.database.cadReferenceClips)==null?void 0:a.get(l.objectId.toUpperCase()));o.get(u).clips.push(d),i++}j("refs").hidden=!i;for(const[l,{target:c,matrices:h,clips:f}]of o){const u=h.length,d=c+(u>1?" ("+u+"곳)":""),g=Ui.filter(E=>E!==xn&&Es(E.name)===l),_=g.length===1&&g[0].size>=32*1024*1024;if(n&&!_){fn.push(d+" · 연결 보류");continue}const m=Xn.get(l);if(m&&g.length===1&&g[0]===m.file){e+=u,fn.push(d+" · 연결됨");continue}if(_&&!t){s=!0,fn.push(d+" · 대용량 "+(g[0].size/1048576).toFixed(1)+" MB · 연결 보류. 연결 시 탭이 종료될 수 있습니다. 미저장 필기는 먼저 저장해 주세요.");continue}if(m&&(Wt.removeOverlay(m.id),Xn.delete(l)),g.length!==1){fn.push(d+(g.length?" · 이름 중복":" · 파일 필요")),r=!0;continue}const p=g[0];ts("파일 해석",d);let b;Ol(Ef(xn));try{if(await new Promise(S=>setTimeout(S,20)),!p.size||/\.dwg$/i.test(p.name)&&!/^AC10\d\d/.test(await p.slice(0,6).text()))throw Error("외부참조 형식 오류");const E=/\.dwg$/i.test(p.name)?{blob:p,byteLength:p.size}:await p.arrayBuffer();b=await Wt.loadOverlay(p.name,E,{minimumChunkSize:500,drawNoPlotLayers:!0,onDrawing:()=>ts("도형 변환",d)}),ts("화면 표시",d),Wt.placeReference(b,h,(S,D)=>tx(S,f[D])),Xn.set(l,{id:b,file:p}),fn.push(d+" · 연결됨"),e+=u,await new Promise(S=>{const D=setTimeout(S,1500);requestAnimationFrame(()=>requestAnimationFrame(()=>{clearTimeout(D),S()}))})}catch(E){b&&Wt.removeOverlay(b),console.error(E),fn.push(d+" · 읽기 실패"),r=!0}finally{Ol(null),ts(null)}}j("status").textContent=n&&i?"주 도면만 열었습니다 · 외부참조에서 다시 연결 가능":"열기 완료 · "+(xn.size/1048576).toFixed(1)+" MB · 원본 변경 없음"+(i?" · 외부참조 "+e+"/"+i:"")+(_i?"":" · 글꼴 로드 실패로 문자가 누락될 수 있습니다."),s&&(j("status").textContent="주 도면 열림 · 대용량 외부참조 보류 · 외부참조에서 연결 가능"),(r||s)&&cc(!1)}catch(o){j("status").textContent="주 도면 열림 · 외부참조 확인 실패 · "+o.message}finally{qi(!1),Kn(!1)}}kx({async suspend(){if(Kn(!0),Ss(),j("ink").width=j("ink").height=1,Wt){const n=Wt,t=n.curDocument.database;try{n.clearOverlays(),n.curView.clear();const{AcDbRenderingCache:e}=await Ye(async()=>{const{AcDbRenderingCache:i}=await import("./lib-CttqJyEL.js");return{AcDbRenderingCache:i}},[],import.meta.url);e.instance.clear(),await n.destroy()}finally{try{t.clear()}catch{}Wt=null,_i=!1}}Xn.clear(),Rr=null,j("cad").replaceChildren(),globalThis.archLargeRenderMode=!1},async resume(n){await dc(!1,n)}});async function dc(n=!1,t=null){var a,o;const e=xn,i=/\.dwg$/i.test(e.name)&&e.size>=24*1024*1024;if(!t&&e.size>50*1024*1024&&!confirm("50MB 권장 용량을 초과합니다. 대용량 처리 모드로 열지만 기기 메모리에 따라 중단될 수 있습니다. 계속할까요?"))return;j("refs").hidden=!0;const r=j("welcome"),s=r.style.display;r.style.display="none",Kn(!0),qi(!0,e.name),j("status").textContent="CAD 엔진 준비 중…";try{if(/\.dwg$/i.test(e.name)&&!/^AC10\d\d/.test(await e.slice(0,6).text()))throw Error("DWG 헤더를 확인할 수 없습니다.");if(!await eh())throw Error("임시저장을 완료하지 못했습니다. 먼저 현재 마크업을 직접 저장하세요.");const l=await nh(e,"cad");if((i||globalThis.archLargeRenderMode)&&(await Na(),Ss(),Wt)){try{Wt.clearOverlays(),await Wt.destroy()}catch(u){console.warn("CAD 리소스 정리",u)}Wt=null,_i=!1,Xn.clear(),j("cad").replaceChildren()}globalThis.archLargeRenderMode=i,i&&(_r("해석"),j("status").textContent="대용량 전용 해석 엔진 준비 중…"),await dy(),Wt.clearOverlays(),Xn.clear(),j("status").textContent="도면 해석 중…";let c=/\.dwg$/i.test(e.name)?{blob:e,byteLength:e.size}:await e.arrayBuffer();Rr=/\.dxf$/i.test(e.name)?Qv(c):null;let h;i&&(globalThis.archLargeActiveView=()=>Wt==null?void 0:Wt.curView,globalThis.archLargePhase=u=>{_r(u),j("status").textContent="대용량 DWG "+u+" 중…",j("loadLabel").textContent="대용량 DWG · "+u+" 중…"},globalThis.archLargeProgress=(u,d)=>{j("loadLabel").textContent=d?"도면 객체 변환 · "+Math.min(100,Math.floor(u/Math.max(1,d)*100))+"%":"도면 해석 · "+u.toLocaleString("ko-KR")+"개 객체"});try{h=await Wt.openDocument(e.name,c,{minimumChunkSize:i?250:1e3,readOnly:!0,drawNoPlotLayers:!0,progressiveRendering:!1})}finally{delete globalThis.archLargeActiveView,delete globalThis.archLargePhase,delete globalThis.archLargeProgress}if(i){if(h===!1||!((a=Wt.curDocument.database.archLargeRead)!=null&&a.complete))throw Error("대용량 DWG 객체 변환이 완료되지 않았습니다.");for(_r("화면 표시"),j("status").textContent="도형 화면 변환 중…",j("loadLabel").textContent="도형 화면 변환 중…";Wt.curView.isProcessingEntities;)await new Promise(u=>setTimeout(u,32));_r(null)}if(c=null,h===!1)throw Error("엔진에서 도면 열기에 실패했습니다.");const f=Wt.curDocument.database;if(f.cadSpatialData){const{dictionaries:u,filters:d,owners:g}=f.cadSpatialData,_=jh(u,d);f.cadReferenceClips=new Map(g.map(([m,p])=>[m.toUpperCase(),_.get(p.toUpperCase())])),delete f.cadSpatialData}Wt.curView.backgroundColor=1579032,await Na(),j("themeDoc").hidden=!0,j("open").hidden=!1,j("name").textContent=e.name,zx(Wt,e,l),t&&await Vx(t),j("cancelWorkspace").hidden=!1,uc(),await fc(n||Af()===Ef(e)||((o=hc())==null?void 0:o.id)===Hl(e))}catch(l){if(_r(null),i){if(globalThis.archLargeRenderMode=!1,Ss(),Wt){try{Wt.clearOverlays(),await Wt.destroy()}catch{}Wt=null,_i=!1}Xn.clear(),j("cad").replaceChildren(),j("open").hidden=j("field").hidden=j("save").hidden=j("refs").hidden=j("themeDoc").hidden=j("cancelWorkspace").hidden=!0,j("name").textContent="파일 미선택",r.style.display=""}else r.style.display=s;j("status").textContent="열기 실패: "+((l==null?void 0:l.message)||String(l)),console.error(l)}finally{qi(!1),Kn(!1)}}export{Py as $,Ch as A,Ts as B,Ny as C,wh as D,Ea as E,Je as F,sa as G,Al as H,Ry as I,Cy as J,rn as K,Iy as L,Hn as M,Th as N,Ie as O,Ci as P,bs as Q,ka as R,ws as S,gy as T,Ep as U,U as V,by as W,On as X,Xh as Y,mm as Z,Ye as _,Dy as a,Uh as a0,Sy as a1,$n as a2,Ty as a3,Ay as a4,Va as a5,Cp as a6,xy as a7,Pp as a8,He as a9,di as aa,Te as ab,Uy as ac,Tr as ad,yy as ae,Ze as af,zh as ag,kh as ah,Oh as ai,jl as aj,Pa as b,pi as c,En as d,Mt as e,ct as f,he as g,ce as h,_y as i,je as j,vn as k,my as l,Ly as m,My as n,Ey as o,Nh as p,wy as q,By as r,Fy as s,ee as t,vy as u,Zi as v,Gi as w,Yn as x,gn as y,An as z};
