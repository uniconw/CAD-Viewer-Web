const hf=(function(){const t=typeof document<"u"&&document.createElement("link").relList;return t&&t.supports&&t.supports("modulepreload")?"modulepreload":"preload"})(),ff=function(n,t){return new URL(n,t).href},cc={},qe=function(t,e,i){let r=Promise.resolve();if(e&&e.length>0){let a=function(u){return Promise.all(u.map(f=>Promise.resolve(f).then(h=>({status:"fulfilled",value:h}),h=>({status:"rejected",reason:h}))))};const o=document.getElementsByTagName("link"),l=document.querySelector("meta[property=csp-nonce]"),c=(l==null?void 0:l.nonce)||(l==null?void 0:l.getAttribute("nonce"));r=a(e.map(u=>{if(u=ff(u,i),u in cc)return;cc[u]=!0;const f=u.endsWith(".css"),h=f?'[rel="stylesheet"]':"";if(!!i)for(let _=o.length-1;_>=0;_--){const m=o[_];if(m.href===u&&(!f||m.rel==="stylesheet"))return}else if(document.querySelector(`link[href="${u}"]${h}`))return;const g=document.createElement("link");if(g.rel=f?"stylesheet":hf,f||(g.as="script"),g.crossOrigin="",g.href=u,c&&g.setAttribute("nonce",c),document.head.appendChild(g),f)return new Promise((_,m)=>{g.addEventListener("load",_),g.addEventListener("error",()=>m(new Error(`Unable to preload CSS for ${u}`)))})}))}function s(a){const o=new Event("vite:preloadError",{cancelable:!0});if(o.payload=a,window.dispatchEvent(o),!o.defaultPrevented)throw a}return r.then(a=>{for(const o of a||[])o.status==="rejected"&&s(o.reason);return t().catch(s)})},Bu="arch.note.draft.v1:",df="arch-note-drafts",as="drafts",As=1024*1024,pf=n=>Array.from(new Uint8Array(n),t=>t.toString(16).padStart(2,"0")).join("");async function mf(n){var i;if(!((i=globalThis.crypto)!=null&&i.subtle))throw Error("안전한 파일 식별 기능을 사용할 수 없습니다.");const t=Math.ceil(n.size/As),e=new Uint8Array(t*32+8);new DataView(e.buffer).setBigUint64(0,BigInt(n.size),!1);for(let r=0,s=0;r<n.size;r+=As,s++){const a=await n.slice(r,r+As).arrayBuffer();if(a.byteLength!==Math.min(As,n.size-r))throw Error("원본 파일을 모두 읽지 못했습니다.");e.set(new Uint8Array(await crypto.subtle.digest("SHA-256",a)),8+s*32)}return"sha256-tree-1m-v1:"+pf(await crypto.subtle.digest("SHA-256",e))}const gf=n=>n.name.split(".").at(-1).toLowerCase(),_f=new Set(["pen","fountain","highlight","cloud","leader","arrow","dim","label"]),uc=n=>n&&_f.has(n.kind)&&Array.isArray(n.points)&&n.points.length>0&&n.points.every(t=>t&&Number.isFinite(t.x)&&Number.isFinite(t.y))&&typeof n.color=="string"&&/^#[0-9a-f]{6}$/i.test(n.color)&&["size","weight","width"].every(t=>n[t]==null||Number.isFinite(n[t])&&n[t]>0)&&(n.text==null||typeof n.text=="string");function Ou(n,t){return(n==null?void 0:n.kind)!==t?!1:t==="cad"?Array.isArray(n.marks)&&n.marks.every(uc):Array.isArray(n.pages)&&n.pages.every(e=>Array.isArray(e)&&Number.isSafeInteger(e[0])&&e[0]>=0&&Array.isArray(e[1])&&e[1].every(uc))&&Number.isSafeInteger(n.current)&&n.current>=0}let Ts;function zu(){return Ts||(Ts=new Promise((n,t)=>{try{const e=indexedDB.open(df,1);e.onupgradeneeded=()=>e.result.createObjectStore(as),e.onsuccess=()=>n(e.result),e.onerror=()=>t(e.error||Error("임시저장 DB 열기 실패")),e.onblocked=()=>t(Error("임시저장 DB 사용 중"))}catch(e){t(e)}}).catch(n=>{throw Ts=null,n})),Ts}async function vf(n){const t=await zu();return new Promise((e,i)=>{const r=t.transaction(as).objectStore(as).get(n);r.onsuccess=()=>e(r.result),r.onerror=()=>i(r.error)})}async function xf(n,t){const e=await zu();return new Promise((i,r)=>{const s=e.transaction(as,"readwrite"),a=s.objectStore(as),o=a.get(n);let l=!1;o.onsuccess=()=>{if(o.result&&o.result.rev>t.rev){l=!0;return}a.put(t,n)},s.oncomplete=()=>i(l?"conflict":!0),s.onabort=s.onerror=()=>r(s.error||Error("임시저장 실패"))})}function ma(n){try{return JSON.parse(localStorage.getItem(n))}catch{return null}}function hc(n,t){try{const e=JSON.stringify(t);return e.length>75e4?!1:(localStorage.setItem(n,e),!0)}catch{return!1}}const yf=(n,t)=>n?t?n.rev>=t.rev?n:t:n:t,Mf=(n,t)=>n&&n.schema===1&&Number.isSafeInteger(n.rev)&&(n.deleted===!0||Ou(n.payload,t)),fc=n=>Math.max(Date.now()*1e3,n+1),dc=n=>globalThis.structuredClone?structuredClone(n):JSON.parse(JSON.stringify(n));function ba(n="",t=!1){const e=document.getElementById("draftStatus");e&&(e.hidden=!n,e.textContent=n,e.dataset.warning=String(t),e.title=t?n:"이 기기에만 임시저장됩니다. 원본 파일을 다시 열면 복구할 수 있습니다.")}let Li=null;function ku(n){Li=n||null,ba((n==null?void 0:n.notice)||"",!!(n!=null&&n.warning))}async function Hu(){return await(Li==null?void 0:Li.flush())??!0}function Sf(n){Li===n&&(Li=null,ba())}async function Vu(n,t){let e;try{e=Bu+gf(n)+":"+await mf(n)}catch{return Oa(null,t,null,"임시저장 불가 · 직접 저장 필요",!0)}const i=ma(e);let r=null,s=!1;try{r=await vf(e)}catch{s=!0}const a=yf(i,r);if(a&&!Mf(a,t))return Oa(null,t,null,"복구본 형식 확인 필요 · 기존 복구본 보존",!0);const o=a&&!a.deleted;return Oa(e,t,a,o?"임시 마크업 복구됨":s?"임시저장: 브라우저 저장소 제한":"",s&&!o)}function Oa(n,t,e,i,r=!1){let s=(e==null?void 0:e.rev)||0,a=Promise.resolve(),o=!1,l=e,c=!1,u=!!e,f=!1;const h={notice:i,warning:r,recovered:e&&!e.deleted?dc(e.payload):null,write(_){var d;if(o||!Ou(_,t))return;if(f=!1,!n){p("임시저장 불가 · 직접 저장 필요",!0),a=Promise.resolve(!1);return}if((((d=ma(n))==null?void 0:d.rev)||0)>s){p("다른 창에서 변경됨 · 직접 저장 필요",!0);return}const m={schema:1,rev:fc(s),payload:dc(_)};s=m.rev,l=m,c=hc(n,m),u||(u=c),p(c?"기기 임시저장 완료":"기기 임시저장 중…"),g(m,c)},async clear(){var d;if(!n||!l||(await a,!u))return!0;if((((d=ma(n))==null?void 0:d.rev)||0)>s)return p("다른 창의 복구본은 삭제하지 않았습니다.",!0),!1;const _={schema:1,rev:fc(s),deleted:!0};s=_.rev,l=_,c=hc(n,_);const m=await g(_,c);return m||p("임시저장 삭제 실패 · 현재 작업 유지",!0),m},close(){o=!0,Sf(h)},exportRequested(){f=!0},flush(){return f?Promise.resolve(!0):a}};function p(_,m=!1){h.notice=_,h.warning=m,Li===h&&ba(_,m)}function g(_,m){return a=a.catch(()=>!1).then(async()=>{let d=!1;try{d=await xf(n,_)}catch{}return d===!0&&(u=!0),d==="conflict"?(p("다른 창에서 변경됨 · 직접 저장 필요",!0),!1):_.rev!==s?d||m:!d&&!m?(p("임시저장 실패 · 저장공간 확인 후 직접 저장",!0),!1):(_.deleted?p(""):p(d||m?"기기 임시저장 완료":"임시저장 실패",!(d||m)),!0)}),a}return h}function Ef(){var n;try{for(let t=0;t<localStorage.length;t++){const e=localStorage.key(t);if(e!=null&&e.startsWith(Bu)&&!((n=ma(e))!=null&&n.deleted)){ba("같은 원본을 열면 임시 마크업 복구");return}}}catch{}}const Af="cubic-bezier(.22,.61,.36,1)",Rl=()=>{var n;return(n=window.matchMedia)==null?void 0:n.call(window,"(prefers-reduced-motion: reduce)").matches},Fi=new WeakMap;function ki(n){const t=Fi.get(n);t&&t()}function Gu(n,t,e){if(ki(n),Rl()||typeof t.animate!="function"){t.remove();return}const i=t.animate([{opacity:1},{opacity:0}],{duration:e,easing:Af,fill:"both"}),r=()=>{Fi.get(n)===r&&Fi.delete(n),i.cancel(),t.remove(),t instanceof HTMLCanvasElement&&(t.width=t.height=0)};Fi.set(n,r),i.onfinish=r,i.oncancel=()=>{t.isConnected&&r()}}function Tf(n,t){var h,p;ki(n);const e=(h=window.matchMedia)==null?void 0:h.call(window,"(prefers-reduced-motion: reduce)");if(e!=null&&e.matches||typeof t.animate!="function"){t.remove();return}let i=null,r=0,s=0,a=!1;t.classList.add("opening-veil"),t.dataset.openingPhase="waiting";const o=()=>{var g;a||(a=!0,Fi.get(n)===o&&Fi.delete(n),cancelAnimationFrame(r),cancelAnimationFrame(s),document.removeEventListener("visibilitychange",u),(g=e==null?void 0:e.removeEventListener)==null||g.call(e,"change",f),i&&(i.onfinish=null,i.oncancel=null,i.cancel()),t.remove())},l=()=>{if(s=0,!(a||document.hidden)){if(e!=null&&e.matches){o();return}i=t.animate([{opacity:1,offset:0},{opacity:.82,offset:.3},{opacity:.37,offset:.7},{opacity:0,offset:1}],{duration:700,easing:"cubic-bezier(.28,.12,.48,1)",fill:"both"}),t.dataset.openingPhase="playing",i.onfinish=o,i.oncancel=o}},c=()=>{a||document.hidden||i||r||s||(r=requestAnimationFrame(()=>{r=0,!a&&!document.hidden&&(s=requestAnimationFrame(l))}))};function u(){a||(document.hidden?(cancelAnimationFrame(r),cancelAnimationFrame(s),r=s=0,i&&i.playState==="running"&&i.pause()):i?i.playState==="paused"&&i.play():c())}function f(){e!=null&&e.matches&&o()}Fi.set(n,o),document.addEventListener("visibilitychange",u),(p=e==null?void 0:e.addEventListener)==null||p.call(e,"change",f),c()}function bf(n,t){if(ki(n),Rl()||n.hidden)return;const e=n.cloneNode(!0);e.removeAttribute("id"),e.removeAttribute("role"),e.setAttribute("aria-hidden","true"),e.setAttribute("inert",""),e.classList.add("workspace-veil"),e.hidden=!1;for(const i of e.querySelectorAll("[id]"))i.removeAttribute("id");n.parentElement.append(e),t===700?Tf(n,e):Gu(n,e,t)}function wf(n,t,e,i){if(ki(n),Rl()||!e.width||!e.height)return null;const r=e.getBoundingClientRect(),s=t.getBoundingClientRect(),a=n.getBoundingClientRect(),o=Math.max(r.left,s.left),l=Math.max(r.top,s.top),c=Math.min(r.right,s.right),u=Math.min(r.bottom,s.bottom),f=c-o,h=u-l;if(f<1||h<1||r.width<=0||r.height<=0)return null;const p=Math.min(1,Math.sqrt(15e5/(f*h))),g=document.createElement("canvas");g.width=Math.max(1,Math.round(f*p)),g.height=Math.max(1,Math.round(h*p)),g.className="page-veil",g.setAttribute("aria-hidden","true"),g.setAttribute("inert",""),Object.assign(g.style,{left:o-a.left+"px",top:l-a.top+"px",width:f+"px",height:h+"px"});const _=g.getContext("2d");if(!_)return null;try{for(const m of[e,i])m.width&&m.height&&_.drawImage(m,(o-r.left)/r.width*m.width,(l-r.top)/r.height*m.height,f/r.width*m.width,h/r.height*m.height,0,0,g.width,g.height)}catch{return g.width=g.height=0,null}return g}function Cf(n,t){t&&(n.append(t),Gu(n,t,370))}/**
 * @license
 * Copyright 2010-2024 Three.js Authors
 * SPDX-License-Identifier: MIT
 */const Dl="172",Hx={ROTATE:0,DOLLY:1,PAN:2},Vx={ROTATE:0,PAN:1,DOLLY_PAN:2,DOLLY_ROTATE:3},Rf=0,pc=1,Df=2,Wu=1,Pf=2,In=3,ci=0,ke=1,Un=2,si=0,mr=1,mc=2,gc=3,_c=4,Lf=5,bi=100,Ff=101,If=102,Uf=103,Nf=104,Bf=200,Of=201,zf=202,kf=203,Eo=204,Ao=205,Hf=206,Vf=207,Gf=208,Wf=209,Xf=210,qf=211,Yf=212,$f=213,Zf=214,To=0,bo=1,wo=2,Sr=3,Co=4,Ro=5,Do=6,Po=7,Xu=0,Jf=1,Kf=2,ai=0,jf=1,Qf=2,td=3,ed=4,nd=5,id=6,rd=7,qu=300,Er=301,Ar=302,Lo=303,Fo=304,wa=306,Io=1e3,Ri=1001,Uo=1002,$e=1003,sd=1004,bs=1005,Mn=1006,za=1007,Di=1008,Gn=1009,Yu=1010,$u=1011,os=1012,Pl=1013,Ni=1014,Nn=1015,gs=1016,Ll=1017,Fl=1018,Tr=1020,Zu=35902,Ju=1021,Ku=1022,pn=1023,ju=1024,Qu=1025,gr=1026,br=1027,th=1028,Il=1029,eh=1030,Ul=1031,Nl=1033,la=33776,ca=33777,ua=33778,ha=33779,No=35840,Bo=35841,Oo=35842,zo=35843,ko=36196,Ho=37492,Vo=37496,Go=37808,Wo=37809,Xo=37810,qo=37811,Yo=37812,$o=37813,Zo=37814,Jo=37815,Ko=37816,jo=37817,Qo=37818,tl=37819,el=37820,nl=37821,fa=36492,il=36494,rl=36495,nh=36283,sl=36284,al=36285,ol=36286,ad=3200,od=3201,ld=0,cd=1,ti="",en="srgb",wr="srgb-linear",ga="linear",oe="srgb",Wi=7680,vc=519,ud=512,hd=513,fd=514,ih=515,dd=516,pd=517,md=518,gd=519,ll=35044,xc="300 es",Bn=2e3,_a=2001;class Hi{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});const i=this._listeners;i[t]===void 0&&(i[t]=[]),i[t].indexOf(e)===-1&&i[t].push(e)}hasEventListener(t,e){if(this._listeners===void 0)return!1;const i=this._listeners;return i[t]!==void 0&&i[t].indexOf(e)!==-1}removeEventListener(t,e){if(this._listeners===void 0)return;const r=this._listeners[t];if(r!==void 0){const s=r.indexOf(e);s!==-1&&r.splice(s,1)}}dispatchEvent(t){if(this._listeners===void 0)return;const i=this._listeners[t.type];if(i!==void 0){t.target=this;const r=i.slice(0);for(let s=0,a=r.length;s<a;s++)r[s].call(this,t);t.target=null}}}const Ce=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];let yc=1234567;const $r=Math.PI/180,ls=180/Math.PI;function En(){const n=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,i=Math.random()*4294967295|0;return(Ce[n&255]+Ce[n>>8&255]+Ce[n>>16&255]+Ce[n>>24&255]+"-"+Ce[t&255]+Ce[t>>8&255]+"-"+Ce[t>>16&15|64]+Ce[t>>24&255]+"-"+Ce[e&63|128]+Ce[e>>8&255]+"-"+Ce[e>>16&255]+Ce[e>>24&255]+Ce[i&255]+Ce[i>>8&255]+Ce[i>>16&255]+Ce[i>>24&255]).toLowerCase()}function zt(n,t,e){return Math.max(t,Math.min(e,n))}function Bl(n,t){return(n%t+t)%t}function _d(n,t,e,i,r){return i+(n-t)*(r-i)/(e-t)}function vd(n,t,e){return n!==t?(e-n)/(t-n):0}function Zr(n,t,e){return(1-e)*n+e*t}function xd(n,t,e,i){return Zr(n,t,1-Math.exp(-e*i))}function yd(n,t=1){return t-Math.abs(Bl(n,t*2)-t)}function Md(n,t,e){return n<=t?0:n>=e?1:(n=(n-t)/(e-t),n*n*(3-2*n))}function Sd(n,t,e){return n<=t?0:n>=e?1:(n=(n-t)/(e-t),n*n*n*(n*(n*6-15)+10))}function Ed(n,t){return n+Math.floor(Math.random()*(t-n+1))}function Ad(n,t){return n+Math.random()*(t-n)}function Td(n){return n*(.5-Math.random())}function bd(n){n!==void 0&&(yc=n);let t=yc+=1831565813;return t=Math.imul(t^t>>>15,t|1),t^=t+Math.imul(t^t>>>7,t|61),((t^t>>>14)>>>0)/4294967296}function wd(n){return n*$r}function Cd(n){return n*ls}function Rd(n){return(n&n-1)===0&&n!==0}function Dd(n){return Math.pow(2,Math.ceil(Math.log(n)/Math.LN2))}function Pd(n){return Math.pow(2,Math.floor(Math.log(n)/Math.LN2))}function Ld(n,t,e,i,r){const s=Math.cos,a=Math.sin,o=s(e/2),l=a(e/2),c=s((t+i)/2),u=a((t+i)/2),f=s((t-i)/2),h=a((t-i)/2),p=s((i-t)/2),g=a((i-t)/2);switch(r){case"XYX":n.set(o*u,l*f,l*h,o*c);break;case"YZY":n.set(l*h,o*u,l*f,o*c);break;case"ZXZ":n.set(l*f,l*h,o*u,o*c);break;case"XZX":n.set(o*u,l*g,l*p,o*c);break;case"YXY":n.set(l*p,o*u,l*g,o*c);break;case"ZYZ":n.set(l*g,l*p,o*u,o*c);break;default:console.warn("THREE.MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+r)}}function fn(n,t){switch(t.constructor){case Float32Array:return n;case Uint32Array:return n/4294967295;case Uint16Array:return n/65535;case Uint8Array:return n/255;case Int32Array:return Math.max(n/2147483647,-1);case Int16Array:return Math.max(n/32767,-1);case Int8Array:return Math.max(n/127,-1);default:throw new Error("Invalid component type.")}}function se(n,t){switch(t.constructor){case Float32Array:return n;case Uint32Array:return Math.round(n*4294967295);case Uint16Array:return Math.round(n*65535);case Uint8Array:return Math.round(n*255);case Int32Array:return Math.round(n*2147483647);case Int16Array:return Math.round(n*32767);case Int8Array:return Math.round(n*127);default:throw new Error("Invalid component type.")}}const Gx={DEG2RAD:$r,RAD2DEG:ls,generateUUID:En,clamp:zt,euclideanModulo:Bl,mapLinear:_d,inverseLerp:vd,lerp:Zr,damp:xd,pingpong:yd,smoothstep:Md,smootherstep:Sd,randInt:Ed,randFloat:Ad,randFloatSpread:Td,seededRandom:bd,degToRad:wd,radToDeg:Cd,isPowerOfTwo:Rd,ceilPowerOfTwo:Dd,floorPowerOfTwo:Pd,setQuaternionFromProperEuler:Ld,normalize:se,denormalize:fn};class Mt{constructor(t=0,e=0){Mt.prototype.isVector2=!0,this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){const e=this.x,i=this.y,r=t.elements;return this.x=r[0]*e+r[3]*i+r[6],this.y=r[1]*e+r[4]*i+r[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=zt(this.x,t.x,e.x),this.y=zt(this.y,t.y,e.y),this}clampScalar(t,e){return this.x=zt(this.x,t,e),this.y=zt(this.y,t,e),this}clampLength(t,e){const i=this.length();return this.divideScalar(i||1).multiplyScalar(zt(i,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){const e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;const i=this.dot(t)/e;return Math.acos(zt(i,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){const e=this.x-t.x,i=this.y-t.y;return e*e+i*i}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,i){return this.x=t.x+(e.x-t.x)*i,this.y=t.y+(e.y-t.y)*i,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){const i=Math.cos(e),r=Math.sin(e),s=this.x-t.x,a=this.y-t.y;return this.x=s*i-a*r+t.x,this.y=s*r+a*i+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}}class Ot{constructor(t,e,i,r,s,a,o,l,c){Ot.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,i,r,s,a,o,l,c)}set(t,e,i,r,s,a,o,l,c){const u=this.elements;return u[0]=t,u[1]=r,u[2]=o,u[3]=e,u[4]=s,u[5]=l,u[6]=i,u[7]=a,u[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){const e=this.elements,i=t.elements;return e[0]=i[0],e[1]=i[1],e[2]=i[2],e[3]=i[3],e[4]=i[4],e[5]=i[5],e[6]=i[6],e[7]=i[7],e[8]=i[8],this}extractBasis(t,e,i){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),i.setFromMatrix3Column(this,2),this}setFromMatrix4(t){const e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){const i=t.elements,r=e.elements,s=this.elements,a=i[0],o=i[3],l=i[6],c=i[1],u=i[4],f=i[7],h=i[2],p=i[5],g=i[8],_=r[0],m=r[3],d=r[6],T=r[1],E=r[4],M=r[7],D=r[2],w=r[5],S=r[8];return s[0]=a*_+o*T+l*D,s[3]=a*m+o*E+l*w,s[6]=a*d+o*M+l*S,s[1]=c*_+u*T+f*D,s[4]=c*m+u*E+f*w,s[7]=c*d+u*M+f*S,s[2]=h*_+p*T+g*D,s[5]=h*m+p*E+g*w,s[8]=h*d+p*M+g*S,this}multiplyScalar(t){const e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){const t=this.elements,e=t[0],i=t[1],r=t[2],s=t[3],a=t[4],o=t[5],l=t[6],c=t[7],u=t[8];return e*a*u-e*o*c-i*s*u+i*o*l+r*s*c-r*a*l}invert(){const t=this.elements,e=t[0],i=t[1],r=t[2],s=t[3],a=t[4],o=t[5],l=t[6],c=t[7],u=t[8],f=u*a-o*c,h=o*l-u*s,p=c*s-a*l,g=e*f+i*h+r*p;if(g===0)return this.set(0,0,0,0,0,0,0,0,0);const _=1/g;return t[0]=f*_,t[1]=(r*c-u*i)*_,t[2]=(o*i-r*a)*_,t[3]=h*_,t[4]=(u*e-r*l)*_,t[5]=(r*s-o*e)*_,t[6]=p*_,t[7]=(i*l-c*e)*_,t[8]=(a*e-i*s)*_,this}transpose(){let t;const e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){const e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,i,r,s,a,o){const l=Math.cos(s),c=Math.sin(s);return this.set(i*l,i*c,-i*(l*a+c*o)+a+t,-r*c,r*l,-r*(-c*a+l*o)+o+e,0,0,1),this}scale(t,e){return this.premultiply(ka.makeScale(t,e)),this}rotate(t){return this.premultiply(ka.makeRotation(-t)),this}translate(t,e){return this.premultiply(ka.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){const e=Math.cos(t),i=Math.sin(t);return this.set(e,-i,0,i,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){const e=this.elements,i=t.elements;for(let r=0;r<9;r++)if(e[r]!==i[r])return!1;return!0}fromArray(t,e=0){for(let i=0;i<9;i++)this.elements[i]=t[i+e];return this}toArray(t=[],e=0){const i=this.elements;return t[e]=i[0],t[e+1]=i[1],t[e+2]=i[2],t[e+3]=i[3],t[e+4]=i[4],t[e+5]=i[5],t[e+6]=i[6],t[e+7]=i[7],t[e+8]=i[8],t}clone(){return new this.constructor().fromArray(this.elements)}}const ka=new Ot;function rh(n){for(let t=n.length-1;t>=0;--t)if(n[t]>=65535)return!0;return!1}function cs(n){return document.createElementNS("http://www.w3.org/1999/xhtml",n)}function Fd(){const n=cs("canvas");return n.style.display="block",n}const Mc={};function lr(n){n in Mc||(Mc[n]=!0,console.warn(n))}function Id(n,t,e){return new Promise(function(i,r){function s(){switch(n.clientWaitSync(t,n.SYNC_FLUSH_COMMANDS_BIT,0)){case n.WAIT_FAILED:r();break;case n.TIMEOUT_EXPIRED:setTimeout(s,e);break;default:i()}}setTimeout(s,e)})}function Ud(n){const t=n.elements;t[2]=.5*t[2]+.5*t[3],t[6]=.5*t[6]+.5*t[7],t[10]=.5*t[10]+.5*t[11],t[14]=.5*t[14]+.5*t[15]}function Nd(n){const t=n.elements;t[11]===-1?(t[10]=-t[10]-1,t[14]=-t[14]):(t[10]=-t[10],t[14]=-t[14]+1)}const Sc=new Ot().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),Ec=new Ot().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function Bd(){const n={enabled:!0,workingColorSpace:wr,spaces:{},convert:function(r,s,a){return this.enabled===!1||s===a||!s||!a||(this.spaces[s].transfer===oe&&(r.r=kn(r.r),r.g=kn(r.g),r.b=kn(r.b)),this.spaces[s].primaries!==this.spaces[a].primaries&&(r.applyMatrix3(this.spaces[s].toXYZ),r.applyMatrix3(this.spaces[a].fromXYZ)),this.spaces[a].transfer===oe&&(r.r=_r(r.r),r.g=_r(r.g),r.b=_r(r.b))),r},fromWorkingColorSpace:function(r,s){return this.convert(r,this.workingColorSpace,s)},toWorkingColorSpace:function(r,s){return this.convert(r,s,this.workingColorSpace)},getPrimaries:function(r){return this.spaces[r].primaries},getTransfer:function(r){return r===ti?ga:this.spaces[r].transfer},getLuminanceCoefficients:function(r,s=this.workingColorSpace){return r.fromArray(this.spaces[s].luminanceCoefficients)},define:function(r){Object.assign(this.spaces,r)},_getMatrix:function(r,s,a){return r.copy(this.spaces[s].toXYZ).multiply(this.spaces[a].fromXYZ)},_getDrawingBufferColorSpace:function(r){return this.spaces[r].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(r=this.workingColorSpace){return this.spaces[r].workingColorSpaceConfig.unpackColorSpace}},t=[.64,.33,.3,.6,.15,.06],e=[.2126,.7152,.0722],i=[.3127,.329];return n.define({[wr]:{primaries:t,whitePoint:i,transfer:ga,toXYZ:Sc,fromXYZ:Ec,luminanceCoefficients:e,workingColorSpaceConfig:{unpackColorSpace:en},outputColorSpaceConfig:{drawingBufferColorSpace:en}},[en]:{primaries:t,whitePoint:i,transfer:oe,toXYZ:Sc,fromXYZ:Ec,luminanceCoefficients:e,outputColorSpaceConfig:{drawingBufferColorSpace:en}}}),n}const Qt=Bd();function kn(n){return n<.04045?n*.0773993808:Math.pow(n*.9478672986+.0521327014,2.4)}function _r(n){return n<.0031308?n*12.92:1.055*Math.pow(n,.41666)-.055}let Xi;class Od{static getDataURL(t){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let e;if(t instanceof HTMLCanvasElement)e=t;else{Xi===void 0&&(Xi=cs("canvas")),Xi.width=t.width,Xi.height=t.height;const i=Xi.getContext("2d");t instanceof ImageData?i.putImageData(t,0,0):i.drawImage(t,0,0,t.width,t.height),e=Xi}return e.width>2048||e.height>2048?(console.warn("THREE.ImageUtils.getDataURL: Image converted to jpg for performance reasons",t),e.toDataURL("image/jpeg",.6)):e.toDataURL("image/png")}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){const e=cs("canvas");e.width=t.width,e.height=t.height;const i=e.getContext("2d");i.drawImage(t,0,0,t.width,t.height);const r=i.getImageData(0,0,t.width,t.height),s=r.data;for(let a=0;a<s.length;a++)s[a]=kn(s[a]/255)*255;return i.putImageData(r,0,0),e}else if(t.data){const e=t.data.slice(0);for(let i=0;i<e.length;i++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[i]=Math.floor(kn(e[i]/255)*255):e[i]=kn(e[i]);return{data:e,width:t.width,height:t.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}}let zd=0;class sh{constructor(t=null){this.isSource=!0,Object.defineProperty(this,"id",{value:zd++}),this.uuid=En(),this.data=t,this.dataReady=!0,this.version=0}set needsUpdate(t){t===!0&&this.version++}toJSON(t){const e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];const i={uuid:this.uuid,url:""},r=this.data;if(r!==null){let s;if(Array.isArray(r)){s=[];for(let a=0,o=r.length;a<o;a++)r[a].isDataTexture?s.push(Ha(r[a].image)):s.push(Ha(r[a]))}else s=Ha(r);i.url=s}return e||(t.images[this.uuid]=i),i}}function Ha(n){return typeof HTMLImageElement<"u"&&n instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&n instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&n instanceof ImageBitmap?Od.getDataURL(n):n.data?{data:Array.from(n.data),width:n.width,height:n.height,type:n.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}let kd=0;class be extends Hi{constructor(t=be.DEFAULT_IMAGE,e=be.DEFAULT_MAPPING,i=Ri,r=Ri,s=Mn,a=Di,o=pn,l=Gn,c=be.DEFAULT_ANISOTROPY,u=ti){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:kd++}),this.uuid=En(),this.name="",this.source=new sh(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=i,this.wrapT=r,this.magFilter=s,this.minFilter=a,this.anisotropy=c,this.format=o,this.internalFormat=null,this.type=l,this.offset=new Mt(0,0),this.repeat=new Mt(1,1),this.center=new Mt(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Ot,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=u,this.userData={},this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.pmremVersion=0}get image(){return this.source.data}set image(t=null){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.renderTarget=t.renderTarget,this.isRenderTargetTexture=t.isRenderTargetTexture,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}toJSON(t){const e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];const i={metadata:{version:4.6,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(i.userData=this.userData),e||(t.textures[this.uuid]=i),i}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==qu)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case Io:t.x=t.x-Math.floor(t.x);break;case Ri:t.x=t.x<0?0:1;break;case Uo:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case Io:t.y=t.y-Math.floor(t.y);break;case Ri:t.y=t.y<0?0:1;break;case Uo:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}}be.DEFAULT_IMAGE=null;be.DEFAULT_MAPPING=qu;be.DEFAULT_ANISOTROPY=1;class he{constructor(t=0,e=0,i=0,r=1){he.prototype.isVector4=!0,this.x=t,this.y=e,this.z=i,this.w=r}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,i,r){return this.x=t,this.y=e,this.z=i,this.w=r,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){const e=this.x,i=this.y,r=this.z,s=this.w,a=t.elements;return this.x=a[0]*e+a[4]*i+a[8]*r+a[12]*s,this.y=a[1]*e+a[5]*i+a[9]*r+a[13]*s,this.z=a[2]*e+a[6]*i+a[10]*r+a[14]*s,this.w=a[3]*e+a[7]*i+a[11]*r+a[15]*s,this}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this.w/=t.w,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){this.w=2*Math.acos(t.w);const e=Math.sqrt(1-t.w*t.w);return e<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/e,this.y=t.y/e,this.z=t.z/e),this}setAxisAngleFromRotationMatrix(t){let e,i,r,s;const l=t.elements,c=l[0],u=l[4],f=l[8],h=l[1],p=l[5],g=l[9],_=l[2],m=l[6],d=l[10];if(Math.abs(u-h)<.01&&Math.abs(f-_)<.01&&Math.abs(g-m)<.01){if(Math.abs(u+h)<.1&&Math.abs(f+_)<.1&&Math.abs(g+m)<.1&&Math.abs(c+p+d-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;const E=(c+1)/2,M=(p+1)/2,D=(d+1)/2,w=(u+h)/4,S=(f+_)/4,C=(g+m)/4;return E>M&&E>D?E<.01?(i=0,r=.707106781,s=.707106781):(i=Math.sqrt(E),r=w/i,s=S/i):M>D?M<.01?(i=.707106781,r=0,s=.707106781):(r=Math.sqrt(M),i=w/r,s=C/r):D<.01?(i=.707106781,r=.707106781,s=0):(s=Math.sqrt(D),i=S/s,r=C/s),this.set(i,r,s,e),this}let T=Math.sqrt((m-g)*(m-g)+(f-_)*(f-_)+(h-u)*(h-u));return Math.abs(T)<.001&&(T=1),this.x=(m-g)/T,this.y=(f-_)/T,this.z=(h-u)/T,this.w=Math.acos((c+p+d-1)/2),this}setFromMatrixPosition(t){const e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this.w=e[15],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=zt(this.x,t.x,e.x),this.y=zt(this.y,t.y,e.y),this.z=zt(this.z,t.z,e.z),this.w=zt(this.w,t.w,e.w),this}clampScalar(t,e){return this.x=zt(this.x,t,e),this.y=zt(this.y,t,e),this.z=zt(this.z,t,e),this.w=zt(this.w,t,e),this}clampLength(t,e){const i=this.length();return this.divideScalar(i||1).multiplyScalar(zt(i,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,i){return this.x=t.x+(e.x-t.x)*i,this.y=t.y+(e.y-t.y)*i,this.z=t.z+(e.z-t.z)*i,this.w=t.w+(e.w-t.w)*i,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}}class Hd extends Hi{constructor(t=1,e=1,i={}){super(),this.isRenderTarget=!0,this.width=t,this.height=e,this.depth=1,this.scissor=new he(0,0,t,e),this.scissorTest=!1,this.viewport=new he(0,0,t,e);const r={width:t,height:e,depth:1};i=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:Mn,depthBuffer:!0,stencilBuffer:!1,resolveDepthBuffer:!0,resolveStencilBuffer:!0,depthTexture:null,samples:0,count:1},i);const s=new be(r,i.mapping,i.wrapS,i.wrapT,i.magFilter,i.minFilter,i.format,i.type,i.anisotropy,i.colorSpace);s.flipY=!1,s.generateMipmaps=i.generateMipmaps,s.internalFormat=i.internalFormat,this.textures=[];const a=i.count;for(let o=0;o<a;o++)this.textures[o]=s.clone(),this.textures[o].isRenderTargetTexture=!0,this.textures[o].renderTarget=this;this.depthBuffer=i.depthBuffer,this.stencilBuffer=i.stencilBuffer,this.resolveDepthBuffer=i.resolveDepthBuffer,this.resolveStencilBuffer=i.resolveStencilBuffer,this._depthTexture=null,this.depthTexture=i.depthTexture,this.samples=i.samples}get texture(){return this.textures[0]}set texture(t){this.textures[0]=t}set depthTexture(t){this._depthTexture!==null&&(this._depthTexture.renderTarget=null),t!==null&&(t.renderTarget=this),this._depthTexture=t}get depthTexture(){return this._depthTexture}setSize(t,e,i=1){if(this.width!==t||this.height!==e||this.depth!==i){this.width=t,this.height=e,this.depth=i;for(let r=0,s=this.textures.length;r<s;r++)this.textures[r].image.width=t,this.textures[r].image.height=e,this.textures[r].image.depth=i;this.dispose()}this.viewport.set(0,0,t,e),this.scissor.set(0,0,t,e)}clone(){return new this.constructor().copy(this)}copy(t){this.width=t.width,this.height=t.height,this.depth=t.depth,this.scissor.copy(t.scissor),this.scissorTest=t.scissorTest,this.viewport.copy(t.viewport),this.textures.length=0;for(let i=0,r=t.textures.length;i<r;i++)this.textures[i]=t.textures[i].clone(),this.textures[i].isRenderTargetTexture=!0,this.textures[i].renderTarget=this;const e=Object.assign({},t.texture.image);return this.texture.source=new sh(e),this.depthBuffer=t.depthBuffer,this.stencilBuffer=t.stencilBuffer,this.resolveDepthBuffer=t.resolveDepthBuffer,this.resolveStencilBuffer=t.resolveStencilBuffer,t.depthTexture!==null&&(this.depthTexture=t.depthTexture.clone()),this.samples=t.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}}class Bi extends Hd{constructor(t=1,e=1,i={}){super(t,e,i),this.isWebGLRenderTarget=!0}}class ah extends be{constructor(t=null,e=1,i=1,r=1){super(null),this.isDataArrayTexture=!0,this.image={data:t,width:e,height:i,depth:r},this.magFilter=$e,this.minFilter=$e,this.wrapR=Ri,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}addLayerUpdate(t){this.layerUpdates.add(t)}clearLayerUpdates(){this.layerUpdates.clear()}}class Vd extends be{constructor(t=null,e=1,i=1,r=1){super(null),this.isData3DTexture=!0,this.image={data:t,width:e,height:i,depth:r},this.magFilter=$e,this.minFilter=$e,this.wrapR=Ri,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class _s{constructor(t=0,e=0,i=0,r=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=i,this._w=r}static slerpFlat(t,e,i,r,s,a,o){let l=i[r+0],c=i[r+1],u=i[r+2],f=i[r+3];const h=s[a+0],p=s[a+1],g=s[a+2],_=s[a+3];if(o===0){t[e+0]=l,t[e+1]=c,t[e+2]=u,t[e+3]=f;return}if(o===1){t[e+0]=h,t[e+1]=p,t[e+2]=g,t[e+3]=_;return}if(f!==_||l!==h||c!==p||u!==g){let m=1-o;const d=l*h+c*p+u*g+f*_,T=d>=0?1:-1,E=1-d*d;if(E>Number.EPSILON){const D=Math.sqrt(E),w=Math.atan2(D,d*T);m=Math.sin(m*w)/D,o=Math.sin(o*w)/D}const M=o*T;if(l=l*m+h*M,c=c*m+p*M,u=u*m+g*M,f=f*m+_*M,m===1-o){const D=1/Math.sqrt(l*l+c*c+u*u+f*f);l*=D,c*=D,u*=D,f*=D}}t[e]=l,t[e+1]=c,t[e+2]=u,t[e+3]=f}static multiplyQuaternionsFlat(t,e,i,r,s,a){const o=i[r],l=i[r+1],c=i[r+2],u=i[r+3],f=s[a],h=s[a+1],p=s[a+2],g=s[a+3];return t[e]=o*g+u*f+l*p-c*h,t[e+1]=l*g+u*h+c*f-o*p,t[e+2]=c*g+u*p+o*h-l*f,t[e+3]=u*g-o*f-l*h-c*p,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,i,r){return this._x=t,this._y=e,this._z=i,this._w=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){const i=t._x,r=t._y,s=t._z,a=t._order,o=Math.cos,l=Math.sin,c=o(i/2),u=o(r/2),f=o(s/2),h=l(i/2),p=l(r/2),g=l(s/2);switch(a){case"XYZ":this._x=h*u*f+c*p*g,this._y=c*p*f-h*u*g,this._z=c*u*g+h*p*f,this._w=c*u*f-h*p*g;break;case"YXZ":this._x=h*u*f+c*p*g,this._y=c*p*f-h*u*g,this._z=c*u*g-h*p*f,this._w=c*u*f+h*p*g;break;case"ZXY":this._x=h*u*f-c*p*g,this._y=c*p*f+h*u*g,this._z=c*u*g+h*p*f,this._w=c*u*f-h*p*g;break;case"ZYX":this._x=h*u*f-c*p*g,this._y=c*p*f+h*u*g,this._z=c*u*g-h*p*f,this._w=c*u*f+h*p*g;break;case"YZX":this._x=h*u*f+c*p*g,this._y=c*p*f+h*u*g,this._z=c*u*g-h*p*f,this._w=c*u*f-h*p*g;break;case"XZY":this._x=h*u*f-c*p*g,this._y=c*p*f-h*u*g,this._z=c*u*g+h*p*f,this._w=c*u*f+h*p*g;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+a)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){const i=e/2,r=Math.sin(i);return this._x=t.x*r,this._y=t.y*r,this._z=t.z*r,this._w=Math.cos(i),this._onChangeCallback(),this}setFromRotationMatrix(t){const e=t.elements,i=e[0],r=e[4],s=e[8],a=e[1],o=e[5],l=e[9],c=e[2],u=e[6],f=e[10],h=i+o+f;if(h>0){const p=.5/Math.sqrt(h+1);this._w=.25/p,this._x=(u-l)*p,this._y=(s-c)*p,this._z=(a-r)*p}else if(i>o&&i>f){const p=2*Math.sqrt(1+i-o-f);this._w=(u-l)/p,this._x=.25*p,this._y=(r+a)/p,this._z=(s+c)/p}else if(o>f){const p=2*Math.sqrt(1+o-i-f);this._w=(s-c)/p,this._x=(r+a)/p,this._y=.25*p,this._z=(l+u)/p}else{const p=2*Math.sqrt(1+f-i-o);this._w=(a-r)/p,this._x=(s+c)/p,this._y=(l+u)/p,this._z=.25*p}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let i=t.dot(e)+1;return i<Number.EPSILON?(i=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=i):(this._x=0,this._y=-t.z,this._z=t.y,this._w=i)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=i),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(zt(this.dot(t),-1,1)))}rotateTowards(t,e){const i=this.angleTo(t);if(i===0)return this;const r=Math.min(1,e/i);return this.slerp(t,r),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){const i=t._x,r=t._y,s=t._z,a=t._w,o=e._x,l=e._y,c=e._z,u=e._w;return this._x=i*u+a*o+r*c-s*l,this._y=r*u+a*l+s*o-i*c,this._z=s*u+a*c+i*l-r*o,this._w=a*u-i*o-r*l-s*c,this._onChangeCallback(),this}slerp(t,e){if(e===0)return this;if(e===1)return this.copy(t);const i=this._x,r=this._y,s=this._z,a=this._w;let o=a*t._w+i*t._x+r*t._y+s*t._z;if(o<0?(this._w=-t._w,this._x=-t._x,this._y=-t._y,this._z=-t._z,o=-o):this.copy(t),o>=1)return this._w=a,this._x=i,this._y=r,this._z=s,this;const l=1-o*o;if(l<=Number.EPSILON){const p=1-e;return this._w=p*a+e*this._w,this._x=p*i+e*this._x,this._y=p*r+e*this._y,this._z=p*s+e*this._z,this.normalize(),this}const c=Math.sqrt(l),u=Math.atan2(c,o),f=Math.sin((1-e)*u)/c,h=Math.sin(e*u)/c;return this._w=a*f+this._w*h,this._x=i*f+this._x*h,this._y=r*f+this._y*h,this._z=s*f+this._z*h,this._onChangeCallback(),this}slerpQuaternions(t,e,i){return this.copy(t).slerp(e,i)}random(){const t=2*Math.PI*Math.random(),e=2*Math.PI*Math.random(),i=Math.random(),r=Math.sqrt(1-i),s=Math.sqrt(i);return this.set(r*Math.sin(t),r*Math.cos(t),s*Math.sin(e),s*Math.cos(e))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}}class I{constructor(t=0,e=0,i=0){I.prototype.isVector3=!0,this.x=t,this.y=e,this.z=i}set(t,e,i){return i===void 0&&(i=this.z),this.x=t,this.y=e,this.z=i,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(Ac.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(Ac.setFromAxisAngle(t,e))}applyMatrix3(t){const e=this.x,i=this.y,r=this.z,s=t.elements;return this.x=s[0]*e+s[3]*i+s[6]*r,this.y=s[1]*e+s[4]*i+s[7]*r,this.z=s[2]*e+s[5]*i+s[8]*r,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){const e=this.x,i=this.y,r=this.z,s=t.elements,a=1/(s[3]*e+s[7]*i+s[11]*r+s[15]);return this.x=(s[0]*e+s[4]*i+s[8]*r+s[12])*a,this.y=(s[1]*e+s[5]*i+s[9]*r+s[13])*a,this.z=(s[2]*e+s[6]*i+s[10]*r+s[14])*a,this}applyQuaternion(t){const e=this.x,i=this.y,r=this.z,s=t.x,a=t.y,o=t.z,l=t.w,c=2*(a*r-o*i),u=2*(o*e-s*r),f=2*(s*i-a*e);return this.x=e+l*c+a*f-o*u,this.y=i+l*u+o*c-s*f,this.z=r+l*f+s*u-a*c,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){const e=this.x,i=this.y,r=this.z,s=t.elements;return this.x=s[0]*e+s[4]*i+s[8]*r,this.y=s[1]*e+s[5]*i+s[9]*r,this.z=s[2]*e+s[6]*i+s[10]*r,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=zt(this.x,t.x,e.x),this.y=zt(this.y,t.y,e.y),this.z=zt(this.z,t.z,e.z),this}clampScalar(t,e){return this.x=zt(this.x,t,e),this.y=zt(this.y,t,e),this.z=zt(this.z,t,e),this}clampLength(t,e){const i=this.length();return this.divideScalar(i||1).multiplyScalar(zt(i,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,i){return this.x=t.x+(e.x-t.x)*i,this.y=t.y+(e.y-t.y)*i,this.z=t.z+(e.z-t.z)*i,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){const i=t.x,r=t.y,s=t.z,a=e.x,o=e.y,l=e.z;return this.x=r*l-s*o,this.y=s*a-i*l,this.z=i*o-r*a,this}projectOnVector(t){const e=t.lengthSq();if(e===0)return this.set(0,0,0);const i=t.dot(this)/e;return this.copy(t).multiplyScalar(i)}projectOnPlane(t){return Va.copy(this).projectOnVector(t),this.sub(Va)}reflect(t){return this.sub(Va.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){const e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;const i=this.dot(t)/e;return Math.acos(zt(i,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){const e=this.x-t.x,i=this.y-t.y,r=this.z-t.z;return e*e+i*i+r*r}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,i){const r=Math.sin(e)*t;return this.x=r*Math.sin(i),this.y=Math.cos(e)*t,this.z=r*Math.cos(i),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,i){return this.x=t*Math.sin(e),this.y=i,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){const e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){const e=this.setFromMatrixColumn(t,0).length(),i=this.setFromMatrixColumn(t,1).length(),r=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=i,this.z=r,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){const t=Math.random()*Math.PI*2,e=Math.random()*2-1,i=Math.sqrt(1-e*e);return this.x=i*Math.cos(t),this.y=e,this.z=i*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}}const Va=new I,Ac=new _s;class vs{constructor(t=new I(1/0,1/0,1/0),e=new I(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,i=t.length;e<i;e+=3)this.expandByPoint(an.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,i=t.count;e<i;e++)this.expandByPoint(an.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,i=t.length;e<i;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){const i=an.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(i),this.max.copy(t).add(i),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);const i=t.geometry;if(i!==void 0){const s=i.getAttribute("position");if(e===!0&&s!==void 0&&t.isInstancedMesh!==!0)for(let a=0,o=s.count;a<o;a++)t.isMesh===!0?t.getVertexPosition(a,an):an.fromBufferAttribute(s,a),an.applyMatrix4(t.matrixWorld),this.expandByPoint(an);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),ws.copy(t.boundingBox)):(i.boundingBox===null&&i.computeBoundingBox(),ws.copy(i.boundingBox)),ws.applyMatrix4(t.matrixWorld),this.union(ws)}const r=t.children;for(let s=0,a=r.length;s<a;s++)this.expandByObject(r[s],e);return this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y&&t.z>=this.min.z&&t.z<=this.max.z}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y&&t.max.z>=this.min.z&&t.min.z<=this.max.z}intersectsSphere(t){return this.clampPoint(t.center,an),an.distanceToSquared(t.center)<=t.radius*t.radius}intersectsPlane(t){let e,i;return t.normal.x>0?(e=t.normal.x*this.min.x,i=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,i=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,i+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,i+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,i+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,i+=t.normal.z*this.min.z),e<=-t.constant&&i>=-t.constant}intersectsTriangle(t){if(this.isEmpty())return!1;this.getCenter(Ir),Cs.subVectors(this.max,Ir),qi.subVectors(t.a,Ir),Yi.subVectors(t.b,Ir),$i.subVectors(t.c,Ir),Yn.subVectors(Yi,qi),$n.subVectors($i,Yi),vi.subVectors(qi,$i);let e=[0,-Yn.z,Yn.y,0,-$n.z,$n.y,0,-vi.z,vi.y,Yn.z,0,-Yn.x,$n.z,0,-$n.x,vi.z,0,-vi.x,-Yn.y,Yn.x,0,-$n.y,$n.x,0,-vi.y,vi.x,0];return!Ga(e,qi,Yi,$i,Cs)||(e=[1,0,0,0,1,0,0,0,1],!Ga(e,qi,Yi,$i,Cs))?!1:(Rs.crossVectors(Yn,$n),e=[Rs.x,Rs.y,Rs.z],Ga(e,qi,Yi,$i,Cs))}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,an).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(an).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(Cn[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),Cn[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),Cn[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),Cn[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),Cn[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),Cn[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),Cn[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),Cn[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(Cn),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}}const Cn=[new I,new I,new I,new I,new I,new I,new I,new I],an=new I,ws=new vs,qi=new I,Yi=new I,$i=new I,Yn=new I,$n=new I,vi=new I,Ir=new I,Cs=new I,Rs=new I,xi=new I;function Ga(n,t,e,i,r){for(let s=0,a=n.length-3;s<=a;s+=3){xi.fromArray(n,s);const o=r.x*Math.abs(xi.x)+r.y*Math.abs(xi.y)+r.z*Math.abs(xi.z),l=t.dot(xi),c=e.dot(xi),u=i.dot(xi);if(Math.max(-Math.max(l,c,u),Math.min(l,c,u))>o)return!1}return!0}const Gd=new vs,Ur=new I,Wa=new I;class xs{constructor(t=new I,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){const i=this.center;e!==void 0?i.copy(e):Gd.setFromPoints(t).getCenter(i);let r=0;for(let s=0,a=t.length;s<a;s++)r=Math.max(r,i.distanceToSquared(t[s]));return this.radius=Math.sqrt(r),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){const e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){const i=this.center.distanceToSquared(t);return e.copy(t),i>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;Ur.subVectors(t,this.center);const e=Ur.lengthSq();if(e>this.radius*this.radius){const i=Math.sqrt(e),r=(i-this.radius)*.5;this.center.addScaledVector(Ur,r/i),this.radius+=r}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(Wa.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(Ur.copy(t.center).add(Wa)),this.expandByPoint(Ur.copy(t.center).sub(Wa))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}}const Rn=new I,Xa=new I,Ds=new I,Zn=new I,qa=new I,Ps=new I,Ya=new I;class Ca{constructor(t=new I,e=new I(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,Rn)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);const i=e.dot(this.direction);return i<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,i)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){const e=Rn.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):(Rn.copy(this.origin).addScaledVector(this.direction,e),Rn.distanceToSquared(t))}distanceSqToSegment(t,e,i,r){Xa.copy(t).add(e).multiplyScalar(.5),Ds.copy(e).sub(t).normalize(),Zn.copy(this.origin).sub(Xa);const s=t.distanceTo(e)*.5,a=-this.direction.dot(Ds),o=Zn.dot(this.direction),l=-Zn.dot(Ds),c=Zn.lengthSq(),u=Math.abs(1-a*a);let f,h,p,g;if(u>0)if(f=a*l-o,h=a*o-l,g=s*u,f>=0)if(h>=-g)if(h<=g){const _=1/u;f*=_,h*=_,p=f*(f+a*h+2*o)+h*(a*f+h+2*l)+c}else h=s,f=Math.max(0,-(a*h+o)),p=-f*f+h*(h+2*l)+c;else h=-s,f=Math.max(0,-(a*h+o)),p=-f*f+h*(h+2*l)+c;else h<=-g?(f=Math.max(0,-(-a*s+o)),h=f>0?-s:Math.min(Math.max(-s,-l),s),p=-f*f+h*(h+2*l)+c):h<=g?(f=0,h=Math.min(Math.max(-s,-l),s),p=h*(h+2*l)+c):(f=Math.max(0,-(a*s+o)),h=f>0?s:Math.min(Math.max(-s,-l),s),p=-f*f+h*(h+2*l)+c);else h=a>0?-s:s,f=Math.max(0,-(a*h+o)),p=-f*f+h*(h+2*l)+c;return i&&i.copy(this.origin).addScaledVector(this.direction,f),r&&r.copy(Xa).addScaledVector(Ds,h),p}intersectSphere(t,e){Rn.subVectors(t.center,this.origin);const i=Rn.dot(this.direction),r=Rn.dot(Rn)-i*i,s=t.radius*t.radius;if(r>s)return null;const a=Math.sqrt(s-r),o=i-a,l=i+a;return l<0?null:o<0?this.at(l,e):this.at(o,e)}intersectsSphere(t){return this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){const e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;const i=-(this.origin.dot(t.normal)+t.constant)/e;return i>=0?i:null}intersectPlane(t,e){const i=this.distanceToPlane(t);return i===null?null:this.at(i,e)}intersectsPlane(t){const e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let i,r,s,a,o,l;const c=1/this.direction.x,u=1/this.direction.y,f=1/this.direction.z,h=this.origin;return c>=0?(i=(t.min.x-h.x)*c,r=(t.max.x-h.x)*c):(i=(t.max.x-h.x)*c,r=(t.min.x-h.x)*c),u>=0?(s=(t.min.y-h.y)*u,a=(t.max.y-h.y)*u):(s=(t.max.y-h.y)*u,a=(t.min.y-h.y)*u),i>a||s>r||((s>i||isNaN(i))&&(i=s),(a<r||isNaN(r))&&(r=a),f>=0?(o=(t.min.z-h.z)*f,l=(t.max.z-h.z)*f):(o=(t.max.z-h.z)*f,l=(t.min.z-h.z)*f),i>l||o>r)||((o>i||i!==i)&&(i=o),(l<r||r!==r)&&(r=l),r<0)?null:this.at(i>=0?i:r,e)}intersectsBox(t){return this.intersectBox(t,Rn)!==null}intersectTriangle(t,e,i,r,s){qa.subVectors(e,t),Ps.subVectors(i,t),Ya.crossVectors(qa,Ps);let a=this.direction.dot(Ya),o;if(a>0){if(r)return null;o=1}else if(a<0)o=-1,a=-a;else return null;Zn.subVectors(this.origin,t);const l=o*this.direction.dot(Ps.crossVectors(Zn,Ps));if(l<0)return null;const c=o*this.direction.dot(qa.cross(Zn));if(c<0||l+c>a)return null;const u=-o*Zn.dot(Ya);return u<0?null:this.at(u/a,s)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}}class le{constructor(t,e,i,r,s,a,o,l,c,u,f,h,p,g,_,m){le.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,i,r,s,a,o,l,c,u,f,h,p,g,_,m)}set(t,e,i,r,s,a,o,l,c,u,f,h,p,g,_,m){const d=this.elements;return d[0]=t,d[4]=e,d[8]=i,d[12]=r,d[1]=s,d[5]=a,d[9]=o,d[13]=l,d[2]=c,d[6]=u,d[10]=f,d[14]=h,d[3]=p,d[7]=g,d[11]=_,d[15]=m,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new le().fromArray(this.elements)}copy(t){const e=this.elements,i=t.elements;return e[0]=i[0],e[1]=i[1],e[2]=i[2],e[3]=i[3],e[4]=i[4],e[5]=i[5],e[6]=i[6],e[7]=i[7],e[8]=i[8],e[9]=i[9],e[10]=i[10],e[11]=i[11],e[12]=i[12],e[13]=i[13],e[14]=i[14],e[15]=i[15],this}copyPosition(t){const e=this.elements,i=t.elements;return e[12]=i[12],e[13]=i[13],e[14]=i[14],this}setFromMatrix3(t){const e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,i){return t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),i.setFromMatrixColumn(this,2),this}makeBasis(t,e,i){return this.set(t.x,e.x,i.x,0,t.y,e.y,i.y,0,t.z,e.z,i.z,0,0,0,0,1),this}extractRotation(t){const e=this.elements,i=t.elements,r=1/Zi.setFromMatrixColumn(t,0).length(),s=1/Zi.setFromMatrixColumn(t,1).length(),a=1/Zi.setFromMatrixColumn(t,2).length();return e[0]=i[0]*r,e[1]=i[1]*r,e[2]=i[2]*r,e[3]=0,e[4]=i[4]*s,e[5]=i[5]*s,e[6]=i[6]*s,e[7]=0,e[8]=i[8]*a,e[9]=i[9]*a,e[10]=i[10]*a,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){const e=this.elements,i=t.x,r=t.y,s=t.z,a=Math.cos(i),o=Math.sin(i),l=Math.cos(r),c=Math.sin(r),u=Math.cos(s),f=Math.sin(s);if(t.order==="XYZ"){const h=a*u,p=a*f,g=o*u,_=o*f;e[0]=l*u,e[4]=-l*f,e[8]=c,e[1]=p+g*c,e[5]=h-_*c,e[9]=-o*l,e[2]=_-h*c,e[6]=g+p*c,e[10]=a*l}else if(t.order==="YXZ"){const h=l*u,p=l*f,g=c*u,_=c*f;e[0]=h+_*o,e[4]=g*o-p,e[8]=a*c,e[1]=a*f,e[5]=a*u,e[9]=-o,e[2]=p*o-g,e[6]=_+h*o,e[10]=a*l}else if(t.order==="ZXY"){const h=l*u,p=l*f,g=c*u,_=c*f;e[0]=h-_*o,e[4]=-a*f,e[8]=g+p*o,e[1]=p+g*o,e[5]=a*u,e[9]=_-h*o,e[2]=-a*c,e[6]=o,e[10]=a*l}else if(t.order==="ZYX"){const h=a*u,p=a*f,g=o*u,_=o*f;e[0]=l*u,e[4]=g*c-p,e[8]=h*c+_,e[1]=l*f,e[5]=_*c+h,e[9]=p*c-g,e[2]=-c,e[6]=o*l,e[10]=a*l}else if(t.order==="YZX"){const h=a*l,p=a*c,g=o*l,_=o*c;e[0]=l*u,e[4]=_-h*f,e[8]=g*f+p,e[1]=f,e[5]=a*u,e[9]=-o*u,e[2]=-c*u,e[6]=p*f+g,e[10]=h-_*f}else if(t.order==="XZY"){const h=a*l,p=a*c,g=o*l,_=o*c;e[0]=l*u,e[4]=-f,e[8]=c*u,e[1]=h*f+_,e[5]=a*u,e[9]=p*f-g,e[2]=g*f-p,e[6]=o*u,e[10]=_*f+h}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(Wd,t,Xd)}lookAt(t,e,i){const r=this.elements;return Ge.subVectors(t,e),Ge.lengthSq()===0&&(Ge.z=1),Ge.normalize(),Jn.crossVectors(i,Ge),Jn.lengthSq()===0&&(Math.abs(i.z)===1?Ge.x+=1e-4:Ge.z+=1e-4,Ge.normalize(),Jn.crossVectors(i,Ge)),Jn.normalize(),Ls.crossVectors(Ge,Jn),r[0]=Jn.x,r[4]=Ls.x,r[8]=Ge.x,r[1]=Jn.y,r[5]=Ls.y,r[9]=Ge.y,r[2]=Jn.z,r[6]=Ls.z,r[10]=Ge.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){const i=t.elements,r=e.elements,s=this.elements,a=i[0],o=i[4],l=i[8],c=i[12],u=i[1],f=i[5],h=i[9],p=i[13],g=i[2],_=i[6],m=i[10],d=i[14],T=i[3],E=i[7],M=i[11],D=i[15],w=r[0],S=r[4],C=r[8],x=r[12],v=r[1],R=r[5],U=r[9],N=r[13],G=r[2],K=r[6],X=r[10],j=r[14],k=r[3],nt=r[7],ot=r[11],gt=r[15];return s[0]=a*w+o*v+l*G+c*k,s[4]=a*S+o*R+l*K+c*nt,s[8]=a*C+o*U+l*X+c*ot,s[12]=a*x+o*N+l*j+c*gt,s[1]=u*w+f*v+h*G+p*k,s[5]=u*S+f*R+h*K+p*nt,s[9]=u*C+f*U+h*X+p*ot,s[13]=u*x+f*N+h*j+p*gt,s[2]=g*w+_*v+m*G+d*k,s[6]=g*S+_*R+m*K+d*nt,s[10]=g*C+_*U+m*X+d*ot,s[14]=g*x+_*N+m*j+d*gt,s[3]=T*w+E*v+M*G+D*k,s[7]=T*S+E*R+M*K+D*nt,s[11]=T*C+E*U+M*X+D*ot,s[15]=T*x+E*N+M*j+D*gt,this}multiplyScalar(t){const e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){const t=this.elements,e=t[0],i=t[4],r=t[8],s=t[12],a=t[1],o=t[5],l=t[9],c=t[13],u=t[2],f=t[6],h=t[10],p=t[14],g=t[3],_=t[7],m=t[11],d=t[15];return g*(+s*l*f-r*c*f-s*o*h+i*c*h+r*o*p-i*l*p)+_*(+e*l*p-e*c*h+s*a*h-r*a*p+r*c*u-s*l*u)+m*(+e*c*f-e*o*p-s*a*f+i*a*p+s*o*u-i*c*u)+d*(-r*o*u-e*l*f+e*o*h+r*a*f-i*a*h+i*l*u)}transpose(){const t=this.elements;let e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,i){const r=this.elements;return t.isVector3?(r[12]=t.x,r[13]=t.y,r[14]=t.z):(r[12]=t,r[13]=e,r[14]=i),this}invert(){const t=this.elements,e=t[0],i=t[1],r=t[2],s=t[3],a=t[4],o=t[5],l=t[6],c=t[7],u=t[8],f=t[9],h=t[10],p=t[11],g=t[12],_=t[13],m=t[14],d=t[15],T=f*m*c-_*h*c+_*l*p-o*m*p-f*l*d+o*h*d,E=g*h*c-u*m*c-g*l*p+a*m*p+u*l*d-a*h*d,M=u*_*c-g*f*c+g*o*p-a*_*p-u*o*d+a*f*d,D=g*f*l-u*_*l-g*o*h+a*_*h+u*o*m-a*f*m,w=e*T+i*E+r*M+s*D;if(w===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);const S=1/w;return t[0]=T*S,t[1]=(_*h*s-f*m*s-_*r*p+i*m*p+f*r*d-i*h*d)*S,t[2]=(o*m*s-_*l*s+_*r*c-i*m*c-o*r*d+i*l*d)*S,t[3]=(f*l*s-o*h*s-f*r*c+i*h*c+o*r*p-i*l*p)*S,t[4]=E*S,t[5]=(u*m*s-g*h*s+g*r*p-e*m*p-u*r*d+e*h*d)*S,t[6]=(g*l*s-a*m*s-g*r*c+e*m*c+a*r*d-e*l*d)*S,t[7]=(a*h*s-u*l*s+u*r*c-e*h*c-a*r*p+e*l*p)*S,t[8]=M*S,t[9]=(g*f*s-u*_*s-g*i*p+e*_*p+u*i*d-e*f*d)*S,t[10]=(a*_*s-g*o*s+g*i*c-e*_*c-a*i*d+e*o*d)*S,t[11]=(u*o*s-a*f*s-u*i*c+e*f*c+a*i*p-e*o*p)*S,t[12]=D*S,t[13]=(u*_*r-g*f*r+g*i*h-e*_*h-u*i*m+e*f*m)*S,t[14]=(g*o*r-a*_*r-g*i*l+e*_*l+a*i*m-e*o*m)*S,t[15]=(a*f*r-u*o*r+u*i*l-e*f*l-a*i*h+e*o*h)*S,this}scale(t){const e=this.elements,i=t.x,r=t.y,s=t.z;return e[0]*=i,e[4]*=r,e[8]*=s,e[1]*=i,e[5]*=r,e[9]*=s,e[2]*=i,e[6]*=r,e[10]*=s,e[3]*=i,e[7]*=r,e[11]*=s,this}getMaxScaleOnAxis(){const t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],i=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],r=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,i,r))}makeTranslation(t,e,i){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,i,0,0,0,1),this}makeRotationX(t){const e=Math.cos(t),i=Math.sin(t);return this.set(1,0,0,0,0,e,-i,0,0,i,e,0,0,0,0,1),this}makeRotationY(t){const e=Math.cos(t),i=Math.sin(t);return this.set(e,0,i,0,0,1,0,0,-i,0,e,0,0,0,0,1),this}makeRotationZ(t){const e=Math.cos(t),i=Math.sin(t);return this.set(e,-i,0,0,i,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){const i=Math.cos(e),r=Math.sin(e),s=1-i,a=t.x,o=t.y,l=t.z,c=s*a,u=s*o;return this.set(c*a+i,c*o-r*l,c*l+r*o,0,c*o+r*l,u*o+i,u*l-r*a,0,c*l-r*o,u*l+r*a,s*l*l+i,0,0,0,0,1),this}makeScale(t,e,i){return this.set(t,0,0,0,0,e,0,0,0,0,i,0,0,0,0,1),this}makeShear(t,e,i,r,s,a){return this.set(1,i,s,0,t,1,a,0,e,r,1,0,0,0,0,1),this}compose(t,e,i){const r=this.elements,s=e._x,a=e._y,o=e._z,l=e._w,c=s+s,u=a+a,f=o+o,h=s*c,p=s*u,g=s*f,_=a*u,m=a*f,d=o*f,T=l*c,E=l*u,M=l*f,D=i.x,w=i.y,S=i.z;return r[0]=(1-(_+d))*D,r[1]=(p+M)*D,r[2]=(g-E)*D,r[3]=0,r[4]=(p-M)*w,r[5]=(1-(h+d))*w,r[6]=(m+T)*w,r[7]=0,r[8]=(g+E)*S,r[9]=(m-T)*S,r[10]=(1-(h+_))*S,r[11]=0,r[12]=t.x,r[13]=t.y,r[14]=t.z,r[15]=1,this}decompose(t,e,i){const r=this.elements;let s=Zi.set(r[0],r[1],r[2]).length();const a=Zi.set(r[4],r[5],r[6]).length(),o=Zi.set(r[8],r[9],r[10]).length();this.determinant()<0&&(s=-s),t.x=r[12],t.y=r[13],t.z=r[14],on.copy(this);const c=1/s,u=1/a,f=1/o;return on.elements[0]*=c,on.elements[1]*=c,on.elements[2]*=c,on.elements[4]*=u,on.elements[5]*=u,on.elements[6]*=u,on.elements[8]*=f,on.elements[9]*=f,on.elements[10]*=f,e.setFromRotationMatrix(on),i.x=s,i.y=a,i.z=o,this}makePerspective(t,e,i,r,s,a,o=Bn){const l=this.elements,c=2*s/(e-t),u=2*s/(i-r),f=(e+t)/(e-t),h=(i+r)/(i-r);let p,g;if(o===Bn)p=-(a+s)/(a-s),g=-2*a*s/(a-s);else if(o===_a)p=-a/(a-s),g=-a*s/(a-s);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return l[0]=c,l[4]=0,l[8]=f,l[12]=0,l[1]=0,l[5]=u,l[9]=h,l[13]=0,l[2]=0,l[6]=0,l[10]=p,l[14]=g,l[3]=0,l[7]=0,l[11]=-1,l[15]=0,this}makeOrthographic(t,e,i,r,s,a,o=Bn){const l=this.elements,c=1/(e-t),u=1/(i-r),f=1/(a-s),h=(e+t)*c,p=(i+r)*u;let g,_;if(o===Bn)g=(a+s)*f,_=-2*f;else if(o===_a)g=s*f,_=-1*f;else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return l[0]=2*c,l[4]=0,l[8]=0,l[12]=-h,l[1]=0,l[5]=2*u,l[9]=0,l[13]=-p,l[2]=0,l[6]=0,l[10]=_,l[14]=-g,l[3]=0,l[7]=0,l[11]=0,l[15]=1,this}equals(t){const e=this.elements,i=t.elements;for(let r=0;r<16;r++)if(e[r]!==i[r])return!1;return!0}fromArray(t,e=0){for(let i=0;i<16;i++)this.elements[i]=t[i+e];return this}toArray(t=[],e=0){const i=this.elements;return t[e]=i[0],t[e+1]=i[1],t[e+2]=i[2],t[e+3]=i[3],t[e+4]=i[4],t[e+5]=i[5],t[e+6]=i[6],t[e+7]=i[7],t[e+8]=i[8],t[e+9]=i[9],t[e+10]=i[10],t[e+11]=i[11],t[e+12]=i[12],t[e+13]=i[13],t[e+14]=i[14],t[e+15]=i[15],t}}const Zi=new I,on=new le,Wd=new I(0,0,0),Xd=new I(1,1,1),Jn=new I,Ls=new I,Ge=new I,Tc=new le,bc=new _s;class Wn{constructor(t=0,e=0,i=0,r=Wn.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=i,this._order=r}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,i,r=this._order){return this._x=t,this._y=e,this._z=i,this._order=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,i=!0){const r=t.elements,s=r[0],a=r[4],o=r[8],l=r[1],c=r[5],u=r[9],f=r[2],h=r[6],p=r[10];switch(e){case"XYZ":this._y=Math.asin(zt(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-u,p),this._z=Math.atan2(-a,s)):(this._x=Math.atan2(h,c),this._z=0);break;case"YXZ":this._x=Math.asin(-zt(u,-1,1)),Math.abs(u)<.9999999?(this._y=Math.atan2(o,p),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-f,s),this._z=0);break;case"ZXY":this._x=Math.asin(zt(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(-f,p),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(l,s));break;case"ZYX":this._y=Math.asin(-zt(f,-1,1)),Math.abs(f)<.9999999?(this._x=Math.atan2(h,p),this._z=Math.atan2(l,s)):(this._x=0,this._z=Math.atan2(-a,c));break;case"YZX":this._z=Math.asin(zt(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-u,c),this._y=Math.atan2(-f,s)):(this._x=0,this._y=Math.atan2(o,p));break;case"XZY":this._z=Math.asin(-zt(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(h,c),this._y=Math.atan2(o,s)):(this._x=Math.atan2(-u,p),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,i===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,i){return Tc.makeRotationFromQuaternion(t),this.setFromRotationMatrix(Tc,e,i)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return bc.setFromEuler(this),this.setFromQuaternion(bc,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}}Wn.DEFAULT_ORDER="XYZ";class Ol{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}}let qd=0;const wc=new I,Ji=new _s,Dn=new le,Fs=new I,Nr=new I,Yd=new I,$d=new _s,Cc=new I(1,0,0),Rc=new I(0,1,0),Dc=new I(0,0,1),Pc={type:"added"},Zd={type:"removed"},Ki={type:"childadded",child:null},$a={type:"childremoved",child:null};class Fe extends Hi{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:qd++}),this.uuid=En(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=Fe.DEFAULT_UP.clone();const t=new I,e=new Wn,i=new _s,r=new I(1,1,1);function s(){i.setFromEuler(e,!1)}function a(){e.setFromQuaternion(i,void 0,!1)}e._onChange(s),i._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:i},scale:{configurable:!0,enumerable:!0,value:r},modelViewMatrix:{value:new le},normalMatrix:{value:new Ot}}),this.matrix=new le,this.matrixWorld=new le,this.matrixAutoUpdate=Fe.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=Fe.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new Ol,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return Ji.setFromAxisAngle(t,e),this.quaternion.multiply(Ji),this}rotateOnWorldAxis(t,e){return Ji.setFromAxisAngle(t,e),this.quaternion.premultiply(Ji),this}rotateX(t){return this.rotateOnAxis(Cc,t)}rotateY(t){return this.rotateOnAxis(Rc,t)}rotateZ(t){return this.rotateOnAxis(Dc,t)}translateOnAxis(t,e){return wc.copy(t).applyQuaternion(this.quaternion),this.position.add(wc.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(Cc,t)}translateY(t){return this.translateOnAxis(Rc,t)}translateZ(t){return this.translateOnAxis(Dc,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(Dn.copy(this.matrixWorld).invert())}lookAt(t,e,i){t.isVector3?Fs.copy(t):Fs.set(t,e,i);const r=this.parent;this.updateWorldMatrix(!0,!1),Nr.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Dn.lookAt(Nr,Fs,this.up):Dn.lookAt(Fs,Nr,this.up),this.quaternion.setFromRotationMatrix(Dn),r&&(Dn.extractRotation(r.matrixWorld),Ji.setFromRotationMatrix(Dn),this.quaternion.premultiply(Ji.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent(Pc),Ki.child=t,this.dispatchEvent(Ki),Ki.child=null):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let i=0;i<arguments.length;i++)this.remove(arguments[i]);return this}const e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(Zd),$a.child=t,this.dispatchEvent($a),$a.child=null),this}removeFromParent(){const t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),Dn.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),Dn.multiply(t.parent.matrixWorld)),t.applyMatrix4(Dn),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent(Pc),Ki.child=t,this.dispatchEvent(Ki),Ki.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let i=0,r=this.children.length;i<r;i++){const a=this.children[i].getObjectByProperty(t,e);if(a!==void 0)return a}}getObjectsByProperty(t,e,i=[]){this[t]===e&&i.push(this);const r=this.children;for(let s=0,a=r.length;s<a;s++)r[s].getObjectsByProperty(t,e,i);return i}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Nr,t,Yd),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Nr,$d,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);const e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}traverse(t){t(this);const e=this.children;for(let i=0,r=e.length;i<r;i++)e[i].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);const e=this.children;for(let i=0,r=e.length;i<r;i++)e[i].traverseVisible(t)}traverseAncestors(t){const e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);const e=this.children;for(let i=0,r=e.length;i<r;i++)e[i].updateMatrixWorld(t)}updateWorldMatrix(t,e){const i=this.parent;if(t===!0&&i!==null&&i.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),e===!0){const r=this.children;for(let s=0,a=r.length;s<a;s++)r[s].updateWorldMatrix(!1,!0)}}toJSON(t){const e=t===void 0||typeof t=="string",i={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},i.metadata={version:4.6,type:"Object",generator:"Object3D.toJSON"});const r={};r.uuid=this.uuid,r.type=this.type,this.name!==""&&(r.name=this.name),this.castShadow===!0&&(r.castShadow=!0),this.receiveShadow===!0&&(r.receiveShadow=!0),this.visible===!1&&(r.visible=!1),this.frustumCulled===!1&&(r.frustumCulled=!1),this.renderOrder!==0&&(r.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(r.userData=this.userData),r.layers=this.layers.mask,r.matrix=this.matrix.toArray(),r.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(r.matrixAutoUpdate=!1),this.isInstancedMesh&&(r.type="InstancedMesh",r.count=this.count,r.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(r.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(r.type="BatchedMesh",r.perObjectFrustumCulled=this.perObjectFrustumCulled,r.sortObjects=this.sortObjects,r.drawRanges=this._drawRanges,r.reservedRanges=this._reservedRanges,r.visibility=this._visibility,r.active=this._active,r.bounds=this._bounds.map(o=>({boxInitialized:o.boxInitialized,boxMin:o.box.min.toArray(),boxMax:o.box.max.toArray(),sphereInitialized:o.sphereInitialized,sphereRadius:o.sphere.radius,sphereCenter:o.sphere.center.toArray()})),r.maxInstanceCount=this._maxInstanceCount,r.maxVertexCount=this._maxVertexCount,r.maxIndexCount=this._maxIndexCount,r.geometryInitialized=this._geometryInitialized,r.geometryCount=this._geometryCount,r.matricesTexture=this._matricesTexture.toJSON(t),this._colorsTexture!==null&&(r.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(r.boundingSphere={center:r.boundingSphere.center.toArray(),radius:r.boundingSphere.radius}),this.boundingBox!==null&&(r.boundingBox={min:r.boundingBox.min.toArray(),max:r.boundingBox.max.toArray()}));function s(o,l){return o[l.uuid]===void 0&&(o[l.uuid]=l.toJSON(t)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?r.background=this.background.toJSON():this.background.isTexture&&(r.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(r.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){r.geometry=s(t.geometries,this.geometry);const o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){const l=o.shapes;if(Array.isArray(l))for(let c=0,u=l.length;c<u;c++){const f=l[c];s(t.shapes,f)}else s(t.shapes,l)}}if(this.isSkinnedMesh&&(r.bindMode=this.bindMode,r.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(s(t.skeletons,this.skeleton),r.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){const o=[];for(let l=0,c=this.material.length;l<c;l++)o.push(s(t.materials,this.material[l]));r.material=o}else r.material=s(t.materials,this.material);if(this.children.length>0){r.children=[];for(let o=0;o<this.children.length;o++)r.children.push(this.children[o].toJSON(t).object)}if(this.animations.length>0){r.animations=[];for(let o=0;o<this.animations.length;o++){const l=this.animations[o];r.animations.push(s(t.animations,l))}}if(e){const o=a(t.geometries),l=a(t.materials),c=a(t.textures),u=a(t.images),f=a(t.shapes),h=a(t.skeletons),p=a(t.animations),g=a(t.nodes);o.length>0&&(i.geometries=o),l.length>0&&(i.materials=l),c.length>0&&(i.textures=c),u.length>0&&(i.images=u),f.length>0&&(i.shapes=f),h.length>0&&(i.skeletons=h),p.length>0&&(i.animations=p),g.length>0&&(i.nodes=g)}return i.object=r,i;function a(o){const l=[];for(const c in o){const u=o[c];delete u.metadata,l.push(u)}return l}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let i=0;i<t.children.length;i++){const r=t.children[i];this.add(r.clone())}return this}}Fe.DEFAULT_UP=new I(0,1,0);Fe.DEFAULT_MATRIX_AUTO_UPDATE=!0;Fe.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;const ln=new I,Pn=new I,Za=new I,Ln=new I,ji=new I,Qi=new I,Lc=new I,Ja=new I,Ka=new I,ja=new I,Qa=new he,to=new he,eo=new he;class nn{constructor(t=new I,e=new I,i=new I){this.a=t,this.b=e,this.c=i}static getNormal(t,e,i,r){r.subVectors(i,e),ln.subVectors(t,e),r.cross(ln);const s=r.lengthSq();return s>0?r.multiplyScalar(1/Math.sqrt(s)):r.set(0,0,0)}static getBarycoord(t,e,i,r,s){ln.subVectors(r,e),Pn.subVectors(i,e),Za.subVectors(t,e);const a=ln.dot(ln),o=ln.dot(Pn),l=ln.dot(Za),c=Pn.dot(Pn),u=Pn.dot(Za),f=a*c-o*o;if(f===0)return s.set(0,0,0),null;const h=1/f,p=(c*l-o*u)*h,g=(a*u-o*l)*h;return s.set(1-p-g,g,p)}static containsPoint(t,e,i,r){return this.getBarycoord(t,e,i,r,Ln)===null?!1:Ln.x>=0&&Ln.y>=0&&Ln.x+Ln.y<=1}static getInterpolation(t,e,i,r,s,a,o,l){return this.getBarycoord(t,e,i,r,Ln)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(s,Ln.x),l.addScaledVector(a,Ln.y),l.addScaledVector(o,Ln.z),l)}static getInterpolatedAttribute(t,e,i,r,s,a){return Qa.setScalar(0),to.setScalar(0),eo.setScalar(0),Qa.fromBufferAttribute(t,e),to.fromBufferAttribute(t,i),eo.fromBufferAttribute(t,r),a.setScalar(0),a.addScaledVector(Qa,s.x),a.addScaledVector(to,s.y),a.addScaledVector(eo,s.z),a}static isFrontFacing(t,e,i,r){return ln.subVectors(i,e),Pn.subVectors(t,e),ln.cross(Pn).dot(r)<0}set(t,e,i){return this.a.copy(t),this.b.copy(e),this.c.copy(i),this}setFromPointsAndIndices(t,e,i,r){return this.a.copy(t[e]),this.b.copy(t[i]),this.c.copy(t[r]),this}setFromAttributeAndIndices(t,e,i,r){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,i),this.c.fromBufferAttribute(t,r),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return ln.subVectors(this.c,this.b),Pn.subVectors(this.a,this.b),ln.cross(Pn).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return nn.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return nn.getBarycoord(t,this.a,this.b,this.c,e)}getInterpolation(t,e,i,r,s){return nn.getInterpolation(t,this.a,this.b,this.c,e,i,r,s)}containsPoint(t){return nn.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return nn.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){const i=this.a,r=this.b,s=this.c;let a,o;ji.subVectors(r,i),Qi.subVectors(s,i),Ja.subVectors(t,i);const l=ji.dot(Ja),c=Qi.dot(Ja);if(l<=0&&c<=0)return e.copy(i);Ka.subVectors(t,r);const u=ji.dot(Ka),f=Qi.dot(Ka);if(u>=0&&f<=u)return e.copy(r);const h=l*f-u*c;if(h<=0&&l>=0&&u<=0)return a=l/(l-u),e.copy(i).addScaledVector(ji,a);ja.subVectors(t,s);const p=ji.dot(ja),g=Qi.dot(ja);if(g>=0&&p<=g)return e.copy(s);const _=p*c-l*g;if(_<=0&&c>=0&&g<=0)return o=c/(c-g),e.copy(i).addScaledVector(Qi,o);const m=u*g-p*f;if(m<=0&&f-u>=0&&p-g>=0)return Lc.subVectors(s,r),o=(f-u)/(f-u+(p-g)),e.copy(r).addScaledVector(Lc,o);const d=1/(m+_+h);return a=_*d,o=h*d,e.copy(i).addScaledVector(ji,a).addScaledVector(Qi,o)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}}const oh={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Kn={h:0,s:0,l:0},Is={h:0,s:0,l:0};function no(n,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?n+(t-n)*6*e:e<1/2?t:e<2/3?n+(t-n)*6*(2/3-e):n}class ee{constructor(t,e,i){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,i)}set(t,e,i){if(e===void 0&&i===void 0){const r=t;r&&r.isColor?this.copy(r):typeof r=="number"?this.setHex(r):typeof r=="string"&&this.setStyle(r)}else this.setRGB(t,e,i);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=en){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,Qt.toWorkingColorSpace(this,e),this}setRGB(t,e,i,r=Qt.workingColorSpace){return this.r=t,this.g=e,this.b=i,Qt.toWorkingColorSpace(this,r),this}setHSL(t,e,i,r=Qt.workingColorSpace){if(t=Bl(t,1),e=zt(e,0,1),i=zt(i,0,1),e===0)this.r=this.g=this.b=i;else{const s=i<=.5?i*(1+e):i+e-i*e,a=2*i-s;this.r=no(a,s,t+1/3),this.g=no(a,s,t),this.b=no(a,s,t-1/3)}return Qt.toWorkingColorSpace(this,r),this}setStyle(t,e=en){function i(s){s!==void 0&&parseFloat(s)<1&&console.warn("THREE.Color: Alpha component of "+t+" will be ignored.")}let r;if(r=/^(\w+)\(([^\)]*)\)/.exec(t)){let s;const a=r[1],o=r[2];switch(a){case"rgb":case"rgba":if(s=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return i(s[4]),this.setRGB(Math.min(255,parseInt(s[1],10))/255,Math.min(255,parseInt(s[2],10))/255,Math.min(255,parseInt(s[3],10))/255,e);if(s=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return i(s[4]),this.setRGB(Math.min(100,parseInt(s[1],10))/100,Math.min(100,parseInt(s[2],10))/100,Math.min(100,parseInt(s[3],10))/100,e);break;case"hsl":case"hsla":if(s=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return i(s[4]),this.setHSL(parseFloat(s[1])/360,parseFloat(s[2])/100,parseFloat(s[3])/100,e);break;default:console.warn("THREE.Color: Unknown color model "+t)}}else if(r=/^\#([A-Fa-f\d]+)$/.exec(t)){const s=r[1],a=s.length;if(a===3)return this.setRGB(parseInt(s.charAt(0),16)/15,parseInt(s.charAt(1),16)/15,parseInt(s.charAt(2),16)/15,e);if(a===6)return this.setHex(parseInt(s,16),e);console.warn("THREE.Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=en){const i=oh[t.toLowerCase()];return i!==void 0?this.setHex(i,e):console.warn("THREE.Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=kn(t.r),this.g=kn(t.g),this.b=kn(t.b),this}copyLinearToSRGB(t){return this.r=_r(t.r),this.g=_r(t.g),this.b=_r(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=en){return Qt.fromWorkingColorSpace(Re.copy(this),t),Math.round(zt(Re.r*255,0,255))*65536+Math.round(zt(Re.g*255,0,255))*256+Math.round(zt(Re.b*255,0,255))}getHexString(t=en){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=Qt.workingColorSpace){Qt.fromWorkingColorSpace(Re.copy(this),e);const i=Re.r,r=Re.g,s=Re.b,a=Math.max(i,r,s),o=Math.min(i,r,s);let l,c;const u=(o+a)/2;if(o===a)l=0,c=0;else{const f=a-o;switch(c=u<=.5?f/(a+o):f/(2-a-o),a){case i:l=(r-s)/f+(r<s?6:0);break;case r:l=(s-i)/f+2;break;case s:l=(i-r)/f+4;break}l/=6}return t.h=l,t.s=c,t.l=u,t}getRGB(t,e=Qt.workingColorSpace){return Qt.fromWorkingColorSpace(Re.copy(this),e),t.r=Re.r,t.g=Re.g,t.b=Re.b,t}getStyle(t=en){Qt.fromWorkingColorSpace(Re.copy(this),t);const e=Re.r,i=Re.g,r=Re.b;return t!==en?`color(${t} ${e.toFixed(3)} ${i.toFixed(3)} ${r.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(i*255)},${Math.round(r*255)})`}offsetHSL(t,e,i){return this.getHSL(Kn),this.setHSL(Kn.h+t,Kn.s+e,Kn.l+i)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,i){return this.r=t.r+(e.r-t.r)*i,this.g=t.g+(e.g-t.g)*i,this.b=t.b+(e.b-t.b)*i,this}lerpHSL(t,e){this.getHSL(Kn),t.getHSL(Is);const i=Zr(Kn.h,Is.h,e),r=Zr(Kn.s,Is.s,e),s=Zr(Kn.l,Is.l,e);return this.setHSL(i,r,s),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){const e=this.r,i=this.g,r=this.b,s=t.elements;return this.r=s[0]*e+s[3]*i+s[6]*r,this.g=s[1]*e+s[4]*i+s[7]*r,this.b=s[2]*e+s[5]*i+s[8]*r,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}}const Re=new ee;ee.NAMES=oh;let Jd=0;class Vi extends Hi{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:Jd++}),this.uuid=En(),this.name="",this.type="Material",this.blending=mr,this.side=ci,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=Eo,this.blendDst=Ao,this.blendEquation=bi,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new ee(0,0,0),this.blendAlpha=0,this.depthFunc=Sr,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=vc,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=Wi,this.stencilZFail=Wi,this.stencilZPass=Wi,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(const e in t){const i=t[e];if(i===void 0){console.warn(`THREE.Material: parameter '${e}' has value of undefined.`);continue}const r=this[e];if(r===void 0){console.warn(`THREE.Material: '${e}' is not a property of THREE.${this.type}.`);continue}r&&r.isColor?r.set(i):r&&r.isVector3&&i&&i.isVector3?r.copy(i):this[e]=i}}toJSON(t){const e=t===void 0||typeof t=="string";e&&(t={textures:{},images:{}});const i={metadata:{version:4.6,type:"Material",generator:"Material.toJSON"}};i.uuid=this.uuid,i.type=this.type,this.name!==""&&(i.name=this.name),this.color&&this.color.isColor&&(i.color=this.color.getHex()),this.roughness!==void 0&&(i.roughness=this.roughness),this.metalness!==void 0&&(i.metalness=this.metalness),this.sheen!==void 0&&(i.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(i.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(i.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(i.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(i.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(i.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(i.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(i.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(i.shininess=this.shininess),this.clearcoat!==void 0&&(i.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(i.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(i.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(i.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(i.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,i.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.dispersion!==void 0&&(i.dispersion=this.dispersion),this.iridescence!==void 0&&(i.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(i.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(i.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(i.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(i.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(i.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(i.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(i.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(i.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(i.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(i.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(i.lightMap=this.lightMap.toJSON(t).uuid,i.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(i.aoMap=this.aoMap.toJSON(t).uuid,i.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(i.bumpMap=this.bumpMap.toJSON(t).uuid,i.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(i.normalMap=this.normalMap.toJSON(t).uuid,i.normalMapType=this.normalMapType,i.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(i.displacementMap=this.displacementMap.toJSON(t).uuid,i.displacementScale=this.displacementScale,i.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(i.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(i.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(i.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(i.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(i.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(i.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(i.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(i.combine=this.combine)),this.envMapRotation!==void 0&&(i.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(i.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(i.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(i.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(i.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(i.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(i.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(i.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(i.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(i.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(i.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(i.size=this.size),this.shadowSide!==null&&(i.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(i.sizeAttenuation=this.sizeAttenuation),this.blending!==mr&&(i.blending=this.blending),this.side!==ci&&(i.side=this.side),this.vertexColors===!0&&(i.vertexColors=!0),this.opacity<1&&(i.opacity=this.opacity),this.transparent===!0&&(i.transparent=!0),this.blendSrc!==Eo&&(i.blendSrc=this.blendSrc),this.blendDst!==Ao&&(i.blendDst=this.blendDst),this.blendEquation!==bi&&(i.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(i.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(i.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(i.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(i.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(i.blendAlpha=this.blendAlpha),this.depthFunc!==Sr&&(i.depthFunc=this.depthFunc),this.depthTest===!1&&(i.depthTest=this.depthTest),this.depthWrite===!1&&(i.depthWrite=this.depthWrite),this.colorWrite===!1&&(i.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(i.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==vc&&(i.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(i.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(i.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==Wi&&(i.stencilFail=this.stencilFail),this.stencilZFail!==Wi&&(i.stencilZFail=this.stencilZFail),this.stencilZPass!==Wi&&(i.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(i.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(i.rotation=this.rotation),this.polygonOffset===!0&&(i.polygonOffset=!0),this.polygonOffsetFactor!==0&&(i.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(i.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(i.linewidth=this.linewidth),this.dashSize!==void 0&&(i.dashSize=this.dashSize),this.gapSize!==void 0&&(i.gapSize=this.gapSize),this.scale!==void 0&&(i.scale=this.scale),this.dithering===!0&&(i.dithering=!0),this.alphaTest>0&&(i.alphaTest=this.alphaTest),this.alphaHash===!0&&(i.alphaHash=!0),this.alphaToCoverage===!0&&(i.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(i.premultipliedAlpha=!0),this.forceSinglePass===!0&&(i.forceSinglePass=!0),this.wireframe===!0&&(i.wireframe=!0),this.wireframeLinewidth>1&&(i.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(i.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(i.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(i.flatShading=!0),this.visible===!1&&(i.visible=!1),this.toneMapped===!1&&(i.toneMapped=!1),this.fog===!1&&(i.fog=!1),Object.keys(this.userData).length>0&&(i.userData=this.userData);function r(s){const a=[];for(const o in s){const l=s[o];delete l.metadata,a.push(l)}return a}if(e){const s=r(t.textures),a=r(t.images);s.length>0&&(i.textures=s),a.length>0&&(i.images=a)}return i}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;const e=t.clippingPlanes;let i=null;if(e!==null){const r=e.length;i=new Array(r);for(let s=0;s!==r;++s)i[s]=e[s].clone()}return this.clippingPlanes=i,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}onBuild(){console.warn("Material: onBuild() has been removed.")}}class lh extends Vi{constructor(t){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new ee(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Wn,this.combine=Xu,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}}const _e=new I,Us=new Mt;class gn{constructor(t,e,i=!1){if(Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=i,this.usage=ll,this.updateRanges=[],this.gpuType=Nn,this.version=0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this}copyAt(t,e,i){t*=this.itemSize,i*=e.itemSize;for(let r=0,s=this.itemSize;r<s;r++)this.array[t+r]=e.array[i+r];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,i=this.count;e<i;e++)Us.fromBufferAttribute(this,e),Us.applyMatrix3(t),this.setXY(e,Us.x,Us.y);else if(this.itemSize===3)for(let e=0,i=this.count;e<i;e++)_e.fromBufferAttribute(this,e),_e.applyMatrix3(t),this.setXYZ(e,_e.x,_e.y,_e.z);return this}applyMatrix4(t){for(let e=0,i=this.count;e<i;e++)_e.fromBufferAttribute(this,e),_e.applyMatrix4(t),this.setXYZ(e,_e.x,_e.y,_e.z);return this}applyNormalMatrix(t){for(let e=0,i=this.count;e<i;e++)_e.fromBufferAttribute(this,e),_e.applyNormalMatrix(t),this.setXYZ(e,_e.x,_e.y,_e.z);return this}transformDirection(t){for(let e=0,i=this.count;e<i;e++)_e.fromBufferAttribute(this,e),_e.transformDirection(t),this.setXYZ(e,_e.x,_e.y,_e.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let i=this.array[t*this.itemSize+e];return this.normalized&&(i=fn(i,this.array)),i}setComponent(t,e,i){return this.normalized&&(i=se(i,this.array)),this.array[t*this.itemSize+e]=i,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=fn(e,this.array)),e}setX(t,e){return this.normalized&&(e=se(e,this.array)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=fn(e,this.array)),e}setY(t,e){return this.normalized&&(e=se(e,this.array)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=fn(e,this.array)),e}setZ(t,e){return this.normalized&&(e=se(e,this.array)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=fn(e,this.array)),e}setW(t,e){return this.normalized&&(e=se(e,this.array)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,i){return t*=this.itemSize,this.normalized&&(e=se(e,this.array),i=se(i,this.array)),this.array[t+0]=e,this.array[t+1]=i,this}setXYZ(t,e,i,r){return t*=this.itemSize,this.normalized&&(e=se(e,this.array),i=se(i,this.array),r=se(r,this.array)),this.array[t+0]=e,this.array[t+1]=i,this.array[t+2]=r,this}setXYZW(t,e,i,r,s){return t*=this.itemSize,this.normalized&&(e=se(e,this.array),i=se(i,this.array),r=se(r,this.array),s=se(s,this.array)),this.array[t+0]=e,this.array[t+1]=i,this.array[t+2]=r,this.array[t+3]=s,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){const t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(t.name=this.name),this.usage!==ll&&(t.usage=this.usage),t}}class ch extends gn{constructor(t,e,i){super(new Uint16Array(t),e,i)}}class uh extends gn{constructor(t,e,i){super(new Uint32Array(t),e,i)}}class Ze extends gn{constructor(t,e,i){super(new Float32Array(t),e,i)}}let Kd=0;const tn=new le,io=new Fe,tr=new I,We=new vs,Br=new vs,Ae=new I;class Ke extends Hi{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:Kd++}),this.uuid=En(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(rh(t)?uh:ch)(t,1):this.index=t,this}setIndirect(t){return this.indirect=t,this}getIndirect(){return this.indirect}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,i=0){this.groups.push({start:t,count:e,materialIndex:i})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){const e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);const i=this.attributes.normal;if(i!==void 0){const s=new Ot().getNormalMatrix(t);i.applyNormalMatrix(s),i.needsUpdate=!0}const r=this.attributes.tangent;return r!==void 0&&(r.transformDirection(t),r.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(t){return tn.makeRotationFromQuaternion(t),this.applyMatrix4(tn),this}rotateX(t){return tn.makeRotationX(t),this.applyMatrix4(tn),this}rotateY(t){return tn.makeRotationY(t),this.applyMatrix4(tn),this}rotateZ(t){return tn.makeRotationZ(t),this.applyMatrix4(tn),this}translate(t,e,i){return tn.makeTranslation(t,e,i),this.applyMatrix4(tn),this}scale(t,e,i){return tn.makeScale(t,e,i),this.applyMatrix4(tn),this}lookAt(t){return io.lookAt(t),io.updateMatrix(),this.applyMatrix4(io.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(tr).negate(),this.translate(tr.x,tr.y,tr.z),this}setFromPoints(t){const e=this.getAttribute("position");if(e===void 0){const i=[];for(let r=0,s=t.length;r<s;r++){const a=t[r];i.push(a.x,a.y,a.z||0)}this.setAttribute("position",new Ze(i,3))}else{const i=Math.min(t.length,e.count);for(let r=0;r<i;r++){const s=t[r];e.setXYZ(r,s.x,s.y,s.z||0)}t.length>e.count&&console.warn("THREE.BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),e.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new vs);const t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new I(-1/0,-1/0,-1/0),new I(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let i=0,r=e.length;i<r;i++){const s=e[i];We.setFromBufferAttribute(s),this.morphTargetsRelative?(Ae.addVectors(this.boundingBox.min,We.min),this.boundingBox.expandByPoint(Ae),Ae.addVectors(this.boundingBox.max,We.max),this.boundingBox.expandByPoint(Ae)):(this.boundingBox.expandByPoint(We.min),this.boundingBox.expandByPoint(We.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new xs);const t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new I,1/0);return}if(t){const i=this.boundingSphere.center;if(We.setFromBufferAttribute(t),e)for(let s=0,a=e.length;s<a;s++){const o=e[s];Br.setFromBufferAttribute(o),this.morphTargetsRelative?(Ae.addVectors(We.min,Br.min),We.expandByPoint(Ae),Ae.addVectors(We.max,Br.max),We.expandByPoint(Ae)):(We.expandByPoint(Br.min),We.expandByPoint(Br.max))}We.getCenter(i);let r=0;for(let s=0,a=t.count;s<a;s++)Ae.fromBufferAttribute(t,s),r=Math.max(r,i.distanceToSquared(Ae));if(e)for(let s=0,a=e.length;s<a;s++){const o=e[s],l=this.morphTargetsRelative;for(let c=0,u=o.count;c<u;c++)Ae.fromBufferAttribute(o,c),l&&(tr.fromBufferAttribute(t,c),Ae.add(tr)),r=Math.max(r,i.distanceToSquared(Ae))}this.boundingSphere.radius=Math.sqrt(r),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){const t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}const i=e.position,r=e.normal,s=e.uv;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new gn(new Float32Array(4*i.count),4));const a=this.getAttribute("tangent"),o=[],l=[];for(let C=0;C<i.count;C++)o[C]=new I,l[C]=new I;const c=new I,u=new I,f=new I,h=new Mt,p=new Mt,g=new Mt,_=new I,m=new I;function d(C,x,v){c.fromBufferAttribute(i,C),u.fromBufferAttribute(i,x),f.fromBufferAttribute(i,v),h.fromBufferAttribute(s,C),p.fromBufferAttribute(s,x),g.fromBufferAttribute(s,v),u.sub(c),f.sub(c),p.sub(h),g.sub(h);const R=1/(p.x*g.y-g.x*p.y);isFinite(R)&&(_.copy(u).multiplyScalar(g.y).addScaledVector(f,-p.y).multiplyScalar(R),m.copy(f).multiplyScalar(p.x).addScaledVector(u,-g.x).multiplyScalar(R),o[C].add(_),o[x].add(_),o[v].add(_),l[C].add(m),l[x].add(m),l[v].add(m))}let T=this.groups;T.length===0&&(T=[{start:0,count:t.count}]);for(let C=0,x=T.length;C<x;++C){const v=T[C],R=v.start,U=v.count;for(let N=R,G=R+U;N<G;N+=3)d(t.getX(N+0),t.getX(N+1),t.getX(N+2))}const E=new I,M=new I,D=new I,w=new I;function S(C){D.fromBufferAttribute(r,C),w.copy(D);const x=o[C];E.copy(x),E.sub(D.multiplyScalar(D.dot(x))).normalize(),M.crossVectors(w,x);const R=M.dot(l[C])<0?-1:1;a.setXYZW(C,E.x,E.y,E.z,R)}for(let C=0,x=T.length;C<x;++C){const v=T[C],R=v.start,U=v.count;for(let N=R,G=R+U;N<G;N+=3)S(t.getX(N+0)),S(t.getX(N+1)),S(t.getX(N+2))}}computeVertexNormals(){const t=this.index,e=this.getAttribute("position");if(e!==void 0){let i=this.getAttribute("normal");if(i===void 0)i=new gn(new Float32Array(e.count*3),3),this.setAttribute("normal",i);else for(let h=0,p=i.count;h<p;h++)i.setXYZ(h,0,0,0);const r=new I,s=new I,a=new I,o=new I,l=new I,c=new I,u=new I,f=new I;if(t)for(let h=0,p=t.count;h<p;h+=3){const g=t.getX(h+0),_=t.getX(h+1),m=t.getX(h+2);r.fromBufferAttribute(e,g),s.fromBufferAttribute(e,_),a.fromBufferAttribute(e,m),u.subVectors(a,s),f.subVectors(r,s),u.cross(f),o.fromBufferAttribute(i,g),l.fromBufferAttribute(i,_),c.fromBufferAttribute(i,m),o.add(u),l.add(u),c.add(u),i.setXYZ(g,o.x,o.y,o.z),i.setXYZ(_,l.x,l.y,l.z),i.setXYZ(m,c.x,c.y,c.z)}else for(let h=0,p=e.count;h<p;h+=3)r.fromBufferAttribute(e,h+0),s.fromBufferAttribute(e,h+1),a.fromBufferAttribute(e,h+2),u.subVectors(a,s),f.subVectors(r,s),u.cross(f),i.setXYZ(h+0,u.x,u.y,u.z),i.setXYZ(h+1,u.x,u.y,u.z),i.setXYZ(h+2,u.x,u.y,u.z);this.normalizeNormals(),i.needsUpdate=!0}}normalizeNormals(){const t=this.attributes.normal;for(let e=0,i=t.count;e<i;e++)Ae.fromBufferAttribute(t,e),Ae.normalize(),t.setXYZ(e,Ae.x,Ae.y,Ae.z)}toNonIndexed(){function t(o,l){const c=o.array,u=o.itemSize,f=o.normalized,h=new c.constructor(l.length*u);let p=0,g=0;for(let _=0,m=l.length;_<m;_++){o.isInterleavedBufferAttribute?p=l[_]*o.data.stride+o.offset:p=l[_]*u;for(let d=0;d<u;d++)h[g++]=c[p++]}return new gn(h,u,f)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;const e=new Ke,i=this.index.array,r=this.attributes;for(const o in r){const l=r[o],c=t(l,i);e.setAttribute(o,c)}const s=this.morphAttributes;for(const o in s){const l=[],c=s[o];for(let u=0,f=c.length;u<f;u++){const h=c[u],p=t(h,i);l.push(p)}e.morphAttributes[o]=l}e.morphTargetsRelative=this.morphTargetsRelative;const a=this.groups;for(let o=0,l=a.length;o<l;o++){const c=a[o];e.addGroup(c.start,c.count,c.materialIndex)}return e}toJSON(){const t={metadata:{version:4.6,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.type,this.name!==""&&(t.name=this.name),Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0){const l=this.parameters;for(const c in l)l[c]!==void 0&&(t[c]=l[c]);return t}t.data={attributes:{}};const e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});const i=this.attributes;for(const l in i){const c=i[l];t.data.attributes[l]=c.toJSON(t.data)}const r={};let s=!1;for(const l in this.morphAttributes){const c=this.morphAttributes[l],u=[];for(let f=0,h=c.length;f<h;f++){const p=c[f];u.push(p.toJSON(t.data))}u.length>0&&(r[l]=u,s=!0)}s&&(t.data.morphAttributes=r,t.data.morphTargetsRelative=this.morphTargetsRelative);const a=this.groups;a.length>0&&(t.data.groups=JSON.parse(JSON.stringify(a)));const o=this.boundingSphere;return o!==null&&(t.data.boundingSphere={center:o.center.toArray(),radius:o.radius}),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;const e={};this.name=t.name;const i=t.index;i!==null&&this.setIndex(i.clone(e));const r=t.attributes;for(const c in r){const u=r[c];this.setAttribute(c,u.clone(e))}const s=t.morphAttributes;for(const c in s){const u=[],f=s[c];for(let h=0,p=f.length;h<p;h++)u.push(f[h].clone(e));this.morphAttributes[c]=u}this.morphTargetsRelative=t.morphTargetsRelative;const a=t.groups;for(let c=0,u=a.length;c<u;c++){const f=a[c];this.addGroup(f.start,f.count,f.materialIndex)}const o=t.boundingBox;o!==null&&(this.boundingBox=o.clone());const l=t.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}}const Fc=new le,yi=new Ca,Ns=new xs,Ic=new I,Bs=new I,Os=new I,zs=new I,ro=new I,ks=new I,Uc=new I,Hs=new I;class On extends Fe{constructor(t=new Ke,e=new lh){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=t.morphTargetInfluences.slice()),t.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary)),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}updateMorphTargets(){const e=this.geometry.morphAttributes,i=Object.keys(e);if(i.length>0){const r=e[i[0]];if(r!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let s=0,a=r.length;s<a;s++){const o=r[s].name||String(s);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=s}}}}getVertexPosition(t,e){const i=this.geometry,r=i.attributes.position,s=i.morphAttributes.position,a=i.morphTargetsRelative;e.fromBufferAttribute(r,t);const o=this.morphTargetInfluences;if(s&&o){ks.set(0,0,0);for(let l=0,c=s.length;l<c;l++){const u=o[l],f=s[l];u!==0&&(ro.fromBufferAttribute(f,t),a?ks.addScaledVector(ro,u):ks.addScaledVector(ro.sub(e),u))}e.add(ks)}return e}raycast(t,e){const i=this.geometry,r=this.material,s=this.matrixWorld;r!==void 0&&(i.boundingSphere===null&&i.computeBoundingSphere(),Ns.copy(i.boundingSphere),Ns.applyMatrix4(s),yi.copy(t.ray).recast(t.near),!(Ns.containsPoint(yi.origin)===!1&&(yi.intersectSphere(Ns,Ic)===null||yi.origin.distanceToSquared(Ic)>(t.far-t.near)**2))&&(Fc.copy(s).invert(),yi.copy(t.ray).applyMatrix4(Fc),!(i.boundingBox!==null&&yi.intersectsBox(i.boundingBox)===!1)&&this._computeIntersections(t,e,yi)))}_computeIntersections(t,e,i){let r;const s=this.geometry,a=this.material,o=s.index,l=s.attributes.position,c=s.attributes.uv,u=s.attributes.uv1,f=s.attributes.normal,h=s.groups,p=s.drawRange;if(o!==null)if(Array.isArray(a))for(let g=0,_=h.length;g<_;g++){const m=h[g],d=a[m.materialIndex],T=Math.max(m.start,p.start),E=Math.min(o.count,Math.min(m.start+m.count,p.start+p.count));for(let M=T,D=E;M<D;M+=3){const w=o.getX(M),S=o.getX(M+1),C=o.getX(M+2);r=Vs(this,d,t,i,c,u,f,w,S,C),r&&(r.faceIndex=Math.floor(M/3),r.face.materialIndex=m.materialIndex,e.push(r))}}else{const g=Math.max(0,p.start),_=Math.min(o.count,p.start+p.count);for(let m=g,d=_;m<d;m+=3){const T=o.getX(m),E=o.getX(m+1),M=o.getX(m+2);r=Vs(this,a,t,i,c,u,f,T,E,M),r&&(r.faceIndex=Math.floor(m/3),e.push(r))}}else if(l!==void 0)if(Array.isArray(a))for(let g=0,_=h.length;g<_;g++){const m=h[g],d=a[m.materialIndex],T=Math.max(m.start,p.start),E=Math.min(l.count,Math.min(m.start+m.count,p.start+p.count));for(let M=T,D=E;M<D;M+=3){const w=M,S=M+1,C=M+2;r=Vs(this,d,t,i,c,u,f,w,S,C),r&&(r.faceIndex=Math.floor(M/3),r.face.materialIndex=m.materialIndex,e.push(r))}}else{const g=Math.max(0,p.start),_=Math.min(l.count,p.start+p.count);for(let m=g,d=_;m<d;m+=3){const T=m,E=m+1,M=m+2;r=Vs(this,a,t,i,c,u,f,T,E,M),r&&(r.faceIndex=Math.floor(m/3),e.push(r))}}}}function jd(n,t,e,i,r,s,a,o){let l;if(t.side===ke?l=i.intersectTriangle(a,s,r,!0,o):l=i.intersectTriangle(r,s,a,t.side===ci,o),l===null)return null;Hs.copy(o),Hs.applyMatrix4(n.matrixWorld);const c=e.ray.origin.distanceTo(Hs);return c<e.near||c>e.far?null:{distance:c,point:Hs.clone(),object:n}}function Vs(n,t,e,i,r,s,a,o,l,c){n.getVertexPosition(o,Bs),n.getVertexPosition(l,Os),n.getVertexPosition(c,zs);const u=jd(n,t,e,i,Bs,Os,zs,Uc);if(u){const f=new I;nn.getBarycoord(Uc,Bs,Os,zs,f),r&&(u.uv=nn.getInterpolatedAttribute(r,o,l,c,f,new Mt)),s&&(u.uv1=nn.getInterpolatedAttribute(s,o,l,c,f,new Mt)),a&&(u.normal=nn.getInterpolatedAttribute(a,o,l,c,f,new I),u.normal.dot(i.direction)>0&&u.normal.multiplyScalar(-1));const h={a:o,b:l,c,normal:new I,materialIndex:0};nn.getNormal(Bs,Os,zs,h.normal),u.face=h,u.barycoord=f}return u}class ys extends Ke{constructor(t=1,e=1,i=1,r=1,s=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:t,height:e,depth:i,widthSegments:r,heightSegments:s,depthSegments:a};const o=this;r=Math.floor(r),s=Math.floor(s),a=Math.floor(a);const l=[],c=[],u=[],f=[];let h=0,p=0;g("z","y","x",-1,-1,i,e,t,a,s,0),g("z","y","x",1,-1,i,e,-t,a,s,1),g("x","z","y",1,1,t,i,e,r,a,2),g("x","z","y",1,-1,t,i,-e,r,a,3),g("x","y","z",1,-1,t,e,i,r,s,4),g("x","y","z",-1,-1,t,e,-i,r,s,5),this.setIndex(l),this.setAttribute("position",new Ze(c,3)),this.setAttribute("normal",new Ze(u,3)),this.setAttribute("uv",new Ze(f,2));function g(_,m,d,T,E,M,D,w,S,C,x){const v=M/S,R=D/C,U=M/2,N=D/2,G=w/2,K=S+1,X=C+1;let j=0,k=0;const nt=new I;for(let ot=0;ot<X;ot++){const gt=ot*R-N;for(let wt=0;wt<K;wt++){const $t=wt*v-U;nt[_]=$t*T,nt[m]=gt*E,nt[d]=G,c.push(nt.x,nt.y,nt.z),nt[_]=0,nt[m]=0,nt[d]=w>0?1:-1,u.push(nt.x,nt.y,nt.z),f.push(wt/S),f.push(1-ot/C),j+=1}}for(let ot=0;ot<C;ot++)for(let gt=0;gt<S;gt++){const wt=h+gt+K*ot,$t=h+gt+K*(ot+1),J=h+(gt+1)+K*(ot+1),it=h+(gt+1)+K*ot;l.push(wt,$t,it),l.push($t,J,it),k+=6}o.addGroup(p,k,x),p+=k,h+=j}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new ys(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}}function Cr(n){const t={};for(const e in n){t[e]={};for(const i in n[e]){const r=n[e][i];r&&(r.isColor||r.isMatrix3||r.isMatrix4||r.isVector2||r.isVector3||r.isVector4||r.isTexture||r.isQuaternion)?r.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][i]=null):t[e][i]=r.clone():Array.isArray(r)?t[e][i]=r.slice():t[e][i]=r}}return t}function Be(n){const t={};for(let e=0;e<n.length;e++){const i=Cr(n[e]);for(const r in i)t[r]=i[r]}return t}function Qd(n){const t=[];for(let e=0;e<n.length;e++)t.push(n[e].clone());return t}function hh(n){const t=n.getRenderTarget();return t===null?n.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:Qt.workingColorSpace}const tp={clone:Cr,merge:Be};var ep=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,np=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`;class ui extends Vi{constructor(t){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=ep,this.fragmentShader=np,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,t!==void 0&&this.setValues(t)}copy(t){return super.copy(t),this.fragmentShader=t.fragmentShader,this.vertexShader=t.vertexShader,this.uniforms=Cr(t.uniforms),this.uniformsGroups=Qd(t.uniformsGroups),this.defines=Object.assign({},t.defines),this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.fog=t.fog,this.lights=t.lights,this.clipping=t.clipping,this.extensions=Object.assign({},t.extensions),this.glslVersion=t.glslVersion,this}toJSON(t){const e=super.toJSON(t);e.glslVersion=this.glslVersion,e.uniforms={};for(const r in this.uniforms){const a=this.uniforms[r].value;a&&a.isTexture?e.uniforms[r]={type:"t",value:a.toJSON(t).uuid}:a&&a.isColor?e.uniforms[r]={type:"c",value:a.getHex()}:a&&a.isVector2?e.uniforms[r]={type:"v2",value:a.toArray()}:a&&a.isVector3?e.uniforms[r]={type:"v3",value:a.toArray()}:a&&a.isVector4?e.uniforms[r]={type:"v4",value:a.toArray()}:a&&a.isMatrix3?e.uniforms[r]={type:"m3",value:a.toArray()}:a&&a.isMatrix4?e.uniforms[r]={type:"m4",value:a.toArray()}:e.uniforms[r]={value:a}}Object.keys(this.defines).length>0&&(e.defines=this.defines),e.vertexShader=this.vertexShader,e.fragmentShader=this.fragmentShader,e.lights=this.lights,e.clipping=this.clipping;const i={};for(const r in this.extensions)this.extensions[r]===!0&&(i[r]=!0);return Object.keys(i).length>0&&(e.extensions=i),e}}class fh extends Fe{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new le,this.projectionMatrix=new le,this.projectionMatrixInverse=new le,this.coordinateSystem=Bn}copy(t,e){return super.copy(t,e),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(t,e){super.updateWorldMatrix(t,e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}}const jn=new I,Nc=new Mt,Bc=new Mt;class hn extends fh{constructor(t=50,e=1,i=.1,r=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=t,this.zoom=1,this.near=i,this.far=r,this.focus=10,this.aspect=e,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.fov=t.fov,this.zoom=t.zoom,this.near=t.near,this.far=t.far,this.focus=t.focus,this.aspect=t.aspect,this.view=t.view===null?null:Object.assign({},t.view),this.filmGauge=t.filmGauge,this.filmOffset=t.filmOffset,this}setFocalLength(t){const e=.5*this.getFilmHeight()/t;this.fov=ls*2*Math.atan(e),this.updateProjectionMatrix()}getFocalLength(){const t=Math.tan($r*.5*this.fov);return .5*this.getFilmHeight()/t}getEffectiveFOV(){return ls*2*Math.atan(Math.tan($r*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(t,e,i){jn.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),e.set(jn.x,jn.y).multiplyScalar(-t/jn.z),jn.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),i.set(jn.x,jn.y).multiplyScalar(-t/jn.z)}getViewSize(t,e){return this.getViewBounds(t,Nc,Bc),e.subVectors(Bc,Nc)}setViewOffset(t,e,i,r,s,a){this.aspect=t/e,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=i,this.view.offsetY=r,this.view.width=s,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const t=this.near;let e=t*Math.tan($r*.5*this.fov)/this.zoom,i=2*e,r=this.aspect*i,s=-.5*r;const a=this.view;if(this.view!==null&&this.view.enabled){const l=a.fullWidth,c=a.fullHeight;s+=a.offsetX*r/l,e-=a.offsetY*i/c,r*=a.width/l,i*=a.height/c}const o=this.filmOffset;o!==0&&(s+=t*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(s,s+r,e,e-i,t,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){const e=super.toJSON(t);return e.object.fov=this.fov,e.object.zoom=this.zoom,e.object.near=this.near,e.object.far=this.far,e.object.focus=this.focus,e.object.aspect=this.aspect,this.view!==null&&(e.object.view=Object.assign({},this.view)),e.object.filmGauge=this.filmGauge,e.object.filmOffset=this.filmOffset,e}}const er=-90,nr=1;class ip extends Fe{constructor(t,e,i){super(),this.type="CubeCamera",this.renderTarget=i,this.coordinateSystem=null,this.activeMipmapLevel=0;const r=new hn(er,nr,t,e);r.layers=this.layers,this.add(r);const s=new hn(er,nr,t,e);s.layers=this.layers,this.add(s);const a=new hn(er,nr,t,e);a.layers=this.layers,this.add(a);const o=new hn(er,nr,t,e);o.layers=this.layers,this.add(o);const l=new hn(er,nr,t,e);l.layers=this.layers,this.add(l);const c=new hn(er,nr,t,e);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){const t=this.coordinateSystem,e=this.children.concat(),[i,r,s,a,o,l]=e;for(const c of e)this.remove(c);if(t===Bn)i.up.set(0,1,0),i.lookAt(1,0,0),r.up.set(0,1,0),r.lookAt(-1,0,0),s.up.set(0,0,-1),s.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(t===_a)i.up.set(0,-1,0),i.lookAt(-1,0,0),r.up.set(0,-1,0),r.lookAt(1,0,0),s.up.set(0,0,1),s.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+t);for(const c of e)this.add(c),c.updateMatrixWorld()}update(t,e){this.parent===null&&this.updateMatrixWorld();const{renderTarget:i,activeMipmapLevel:r}=this;this.coordinateSystem!==t.coordinateSystem&&(this.coordinateSystem=t.coordinateSystem,this.updateCoordinateSystem());const[s,a,o,l,c,u]=this.children,f=t.getRenderTarget(),h=t.getActiveCubeFace(),p=t.getActiveMipmapLevel(),g=t.xr.enabled;t.xr.enabled=!1;const _=i.texture.generateMipmaps;i.texture.generateMipmaps=!1,t.setRenderTarget(i,0,r),t.render(e,s),t.setRenderTarget(i,1,r),t.render(e,a),t.setRenderTarget(i,2,r),t.render(e,o),t.setRenderTarget(i,3,r),t.render(e,l),t.setRenderTarget(i,4,r),t.render(e,c),i.texture.generateMipmaps=_,t.setRenderTarget(i,5,r),t.render(e,u),t.setRenderTarget(f,h,p),t.xr.enabled=g,i.texture.needsPMREMUpdate=!0}}class dh extends be{constructor(t,e,i,r,s,a,o,l,c,u){t=t!==void 0?t:[],e=e!==void 0?e:Er,super(t,e,i,r,s,a,o,l,c,u),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(t){this.image=t}}class rp extends Bi{constructor(t=1,e={}){super(t,t,e),this.isWebGLCubeRenderTarget=!0;const i={width:t,height:t,depth:1},r=[i,i,i,i,i,i];this.texture=new dh(r,e.mapping,e.wrapS,e.wrapT,e.magFilter,e.minFilter,e.format,e.type,e.anisotropy,e.colorSpace),this.texture.isRenderTargetTexture=!0,this.texture.generateMipmaps=e.generateMipmaps!==void 0?e.generateMipmaps:!1,this.texture.minFilter=e.minFilter!==void 0?e.minFilter:Mn}fromEquirectangularTexture(t,e){this.texture.type=e.type,this.texture.colorSpace=e.colorSpace,this.texture.generateMipmaps=e.generateMipmaps,this.texture.minFilter=e.minFilter,this.texture.magFilter=e.magFilter;const i={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},r=new ys(5,5,5),s=new ui({name:"CubemapFromEquirect",uniforms:Cr(i.uniforms),vertexShader:i.vertexShader,fragmentShader:i.fragmentShader,side:ke,blending:si});s.uniforms.tEquirect.value=e;const a=new On(r,s),o=e.minFilter;return e.minFilter===Di&&(e.minFilter=Mn),new ip(1,10,this).update(t,a),e.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(t,e,i,r){const s=t.getRenderTarget();for(let a=0;a<6;a++)t.setRenderTarget(this,a),t.clear(e,i,r);t.setRenderTarget(s)}}class Wx extends Fe{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new Wn,this.environmentIntensity=1,this.environmentRotation=new Wn,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(t,e){return super.copy(t,e),t.background!==null&&(this.background=t.background.clone()),t.environment!==null&&(this.environment=t.environment.clone()),t.fog!==null&&(this.fog=t.fog.clone()),this.backgroundBlurriness=t.backgroundBlurriness,this.backgroundIntensity=t.backgroundIntensity,this.backgroundRotation.copy(t.backgroundRotation),this.environmentIntensity=t.environmentIntensity,this.environmentRotation.copy(t.environmentRotation),t.overrideMaterial!==null&&(this.overrideMaterial=t.overrideMaterial.clone()),this.matrixAutoUpdate=t.matrixAutoUpdate,this}toJSON(t){const e=super.toJSON(t);return this.fog!==null&&(e.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(e.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(e.object.backgroundIntensity=this.backgroundIntensity),e.object.backgroundRotation=this.backgroundRotation.toArray(),this.environmentIntensity!==1&&(e.object.environmentIntensity=this.environmentIntensity),e.object.environmentRotation=this.environmentRotation.toArray(),e}}class ph{constructor(t,e){this.isInterleavedBuffer=!0,this.array=t,this.stride=e,this.count=t!==void 0?t.length/e:0,this.usage=ll,this.updateRanges=[],this.version=0,this.uuid=En()}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.array=new t.array.constructor(t.array),this.count=t.count,this.stride=t.stride,this.usage=t.usage,this}copyAt(t,e,i){t*=this.stride,i*=e.stride;for(let r=0,s=this.stride;r<s;r++)this.array[t+r]=e.array[i+r];return this}set(t,e=0){return this.array.set(t,e),this}clone(t){t.arrayBuffers===void 0&&(t.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=En()),t.arrayBuffers[this.array.buffer._uuid]===void 0&&(t.arrayBuffers[this.array.buffer._uuid]=this.array.slice(0).buffer);const e=new this.array.constructor(t.arrayBuffers[this.array.buffer._uuid]),i=new this.constructor(e,this.stride);return i.setUsage(this.usage),i}onUpload(t){return this.onUploadCallback=t,this}toJSON(t){return t.arrayBuffers===void 0&&(t.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=En()),t.arrayBuffers[this.array.buffer._uuid]===void 0&&(t.arrayBuffers[this.array.buffer._uuid]=Array.from(new Uint32Array(this.array.buffer))),{uuid:this.uuid,buffer:this.array.buffer._uuid,type:this.array.constructor.name,stride:this.stride}}}const Ne=new I;class va{constructor(t,e,i,r=!1){this.isInterleavedBufferAttribute=!0,this.name="",this.data=t,this.itemSize=e,this.offset=i,this.normalized=r}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(t){this.data.needsUpdate=t}applyMatrix4(t){for(let e=0,i=this.data.count;e<i;e++)Ne.fromBufferAttribute(this,e),Ne.applyMatrix4(t),this.setXYZ(e,Ne.x,Ne.y,Ne.z);return this}applyNormalMatrix(t){for(let e=0,i=this.count;e<i;e++)Ne.fromBufferAttribute(this,e),Ne.applyNormalMatrix(t),this.setXYZ(e,Ne.x,Ne.y,Ne.z);return this}transformDirection(t){for(let e=0,i=this.count;e<i;e++)Ne.fromBufferAttribute(this,e),Ne.transformDirection(t),this.setXYZ(e,Ne.x,Ne.y,Ne.z);return this}getComponent(t,e){let i=this.array[t*this.data.stride+this.offset+e];return this.normalized&&(i=fn(i,this.array)),i}setComponent(t,e,i){return this.normalized&&(i=se(i,this.array)),this.data.array[t*this.data.stride+this.offset+e]=i,this}setX(t,e){return this.normalized&&(e=se(e,this.array)),this.data.array[t*this.data.stride+this.offset]=e,this}setY(t,e){return this.normalized&&(e=se(e,this.array)),this.data.array[t*this.data.stride+this.offset+1]=e,this}setZ(t,e){return this.normalized&&(e=se(e,this.array)),this.data.array[t*this.data.stride+this.offset+2]=e,this}setW(t,e){return this.normalized&&(e=se(e,this.array)),this.data.array[t*this.data.stride+this.offset+3]=e,this}getX(t){let e=this.data.array[t*this.data.stride+this.offset];return this.normalized&&(e=fn(e,this.array)),e}getY(t){let e=this.data.array[t*this.data.stride+this.offset+1];return this.normalized&&(e=fn(e,this.array)),e}getZ(t){let e=this.data.array[t*this.data.stride+this.offset+2];return this.normalized&&(e=fn(e,this.array)),e}getW(t){let e=this.data.array[t*this.data.stride+this.offset+3];return this.normalized&&(e=fn(e,this.array)),e}setXY(t,e,i){return t=t*this.data.stride+this.offset,this.normalized&&(e=se(e,this.array),i=se(i,this.array)),this.data.array[t+0]=e,this.data.array[t+1]=i,this}setXYZ(t,e,i,r){return t=t*this.data.stride+this.offset,this.normalized&&(e=se(e,this.array),i=se(i,this.array),r=se(r,this.array)),this.data.array[t+0]=e,this.data.array[t+1]=i,this.data.array[t+2]=r,this}setXYZW(t,e,i,r,s){return t=t*this.data.stride+this.offset,this.normalized&&(e=se(e,this.array),i=se(i,this.array),r=se(r,this.array),s=se(s,this.array)),this.data.array[t+0]=e,this.data.array[t+1]=i,this.data.array[t+2]=r,this.data.array[t+3]=s,this}clone(t){if(t===void 0){console.log("THREE.InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");const e=[];for(let i=0;i<this.count;i++){const r=i*this.data.stride+this.offset;for(let s=0;s<this.itemSize;s++)e.push(this.data.array[r+s])}return new gn(new this.array.constructor(e),this.itemSize,this.normalized)}else return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.clone(t)),new va(t.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(t){if(t===void 0){console.log("THREE.InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");const e=[];for(let i=0;i<this.count;i++){const r=i*this.data.stride+this.offset;for(let s=0;s<this.itemSize;s++)e.push(this.data.array[r+s])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:e,normalized:this.normalized}}else return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.toJSON(t)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}}class sp extends Vi{constructor(t){super(),this.isSpriteMaterial=!0,this.type="SpriteMaterial",this.color=new ee(16777215),this.map=null,this.alphaMap=null,this.rotation=0,this.sizeAttenuation=!0,this.transparent=!0,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.alphaMap=t.alphaMap,this.rotation=t.rotation,this.sizeAttenuation=t.sizeAttenuation,this.fog=t.fog,this}}let ir;const Or=new I,rr=new I,sr=new I,ar=new Mt,zr=new Mt,mh=new le,Gs=new I,kr=new I,Ws=new I,Oc=new Mt,so=new Mt,zc=new Mt;class Xx extends Fe{constructor(t=new sp){if(super(),this.isSprite=!0,this.type="Sprite",ir===void 0){ir=new Ke;const e=new Float32Array([-.5,-.5,0,0,0,.5,-.5,0,1,0,.5,.5,0,1,1,-.5,.5,0,0,1]),i=new ph(e,5);ir.setIndex([0,1,2,0,2,3]),ir.setAttribute("position",new va(i,3,0,!1)),ir.setAttribute("uv",new va(i,2,3,!1))}this.geometry=ir,this.material=t,this.center=new Mt(.5,.5)}raycast(t,e){t.camera===null&&console.error('THREE.Sprite: "Raycaster.camera" needs to be set in order to raycast against sprites.'),rr.setFromMatrixScale(this.matrixWorld),mh.copy(t.camera.matrixWorld),this.modelViewMatrix.multiplyMatrices(t.camera.matrixWorldInverse,this.matrixWorld),sr.setFromMatrixPosition(this.modelViewMatrix),t.camera.isPerspectiveCamera&&this.material.sizeAttenuation===!1&&rr.multiplyScalar(-sr.z);const i=this.material.rotation;let r,s;i!==0&&(s=Math.cos(i),r=Math.sin(i));const a=this.center;Xs(Gs.set(-.5,-.5,0),sr,a,rr,r,s),Xs(kr.set(.5,-.5,0),sr,a,rr,r,s),Xs(Ws.set(.5,.5,0),sr,a,rr,r,s),Oc.set(0,0),so.set(1,0),zc.set(1,1);let o=t.ray.intersectTriangle(Gs,kr,Ws,!1,Or);if(o===null&&(Xs(kr.set(-.5,.5,0),sr,a,rr,r,s),so.set(0,1),o=t.ray.intersectTriangle(Gs,Ws,kr,!1,Or),o===null))return;const l=t.ray.origin.distanceTo(Or);l<t.near||l>t.far||e.push({distance:l,point:Or.clone(),uv:nn.getInterpolation(Or,Gs,kr,Ws,Oc,so,zc,new Mt),face:null,object:this})}copy(t,e){return super.copy(t,e),t.center!==void 0&&this.center.copy(t.center),this.material=t.material,this}}function Xs(n,t,e,i,r,s){ar.subVectors(n,e).addScalar(.5).multiply(i),r!==void 0?(zr.x=s*ar.x-r*ar.y,zr.y=r*ar.x+s*ar.y):zr.copy(ar),n.copy(t),n.x+=zr.x,n.y+=zr.y,n.applyMatrix4(mh)}class qx extends be{constructor(t=null,e=1,i=1,r,s,a,o,l,c=$e,u=$e,f,h){super(null,a,o,l,c,u,r,s,f,h),this.isDataTexture=!0,this.image={data:t,width:e,height:i},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}const ao=new I,ap=new I,op=new Ot;class Ai{constructor(t=new I(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,i,r){return this.normal.set(t,e,i),this.constant=r,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,i){const r=ao.subVectors(i,e).cross(ap.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(r,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){const t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e){const i=t.delta(ao),r=this.normal.dot(i);if(r===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;const s=-(t.start.dot(this.normal)+this.constant)/r;return s<0||s>1?null:e.copy(t.start).addScaledVector(i,s)}intersectsLine(t){const e=this.distanceToPoint(t.start),i=this.distanceToPoint(t.end);return e<0&&i>0||i<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){const i=e||op.getNormalMatrix(t),r=this.coplanarPoint(ao).applyMatrix4(t),s=this.normal.applyMatrix3(i).normalize();return this.constant=-r.dot(s),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}}const Mi=new xs,qs=new I;class gh{constructor(t=new Ai,e=new Ai,i=new Ai,r=new Ai,s=new Ai,a=new Ai){this.planes=[t,e,i,r,s,a]}set(t,e,i,r,s,a){const o=this.planes;return o[0].copy(t),o[1].copy(e),o[2].copy(i),o[3].copy(r),o[4].copy(s),o[5].copy(a),this}copy(t){const e=this.planes;for(let i=0;i<6;i++)e[i].copy(t.planes[i]);return this}setFromProjectionMatrix(t,e=Bn){const i=this.planes,r=t.elements,s=r[0],a=r[1],o=r[2],l=r[3],c=r[4],u=r[5],f=r[6],h=r[7],p=r[8],g=r[9],_=r[10],m=r[11],d=r[12],T=r[13],E=r[14],M=r[15];if(i[0].setComponents(l-s,h-c,m-p,M-d).normalize(),i[1].setComponents(l+s,h+c,m+p,M+d).normalize(),i[2].setComponents(l+a,h+u,m+g,M+T).normalize(),i[3].setComponents(l-a,h-u,m-g,M-T).normalize(),i[4].setComponents(l-o,h-f,m-_,M-E).normalize(),e===Bn)i[5].setComponents(l+o,h+f,m+_,M+E).normalize();else if(e===_a)i[5].setComponents(o,f,_,E).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+e);return this}intersectsObject(t){if(t.boundingSphere!==void 0)t.boundingSphere===null&&t.computeBoundingSphere(),Mi.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);else{const e=t.geometry;e.boundingSphere===null&&e.computeBoundingSphere(),Mi.copy(e.boundingSphere).applyMatrix4(t.matrixWorld)}return this.intersectsSphere(Mi)}intersectsSprite(t){return Mi.center.set(0,0,0),Mi.radius=.7071067811865476,Mi.applyMatrix4(t.matrixWorld),this.intersectsSphere(Mi)}intersectsSphere(t){const e=this.planes,i=t.center,r=-t.radius;for(let s=0;s<6;s++)if(e[s].distanceToPoint(i)<r)return!1;return!0}intersectsBox(t){const e=this.planes;for(let i=0;i<6;i++){const r=e[i];if(qs.x=r.normal.x>0?t.max.x:t.min.x,qs.y=r.normal.y>0?t.max.y:t.min.y,qs.z=r.normal.z>0?t.max.z:t.min.z,r.distanceToPoint(qs)<0)return!1}return!0}containsPoint(t){const e=this.planes;for(let i=0;i<6;i++)if(e[i].distanceToPoint(t)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}}class _h extends Vi{constructor(t){super(),this.isLineBasicMaterial=!0,this.type="LineBasicMaterial",this.color=new ee(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.linewidth=t.linewidth,this.linecap=t.linecap,this.linejoin=t.linejoin,this.fog=t.fog,this}}const xa=new I,ya=new I,kc=new le,Hr=new Ca,Ys=new xs,oo=new I,Hc=new I;class vh extends Fe{constructor(t=new Ke,e=new _h){super(),this.isLine=!0,this.type="Line",this.geometry=t,this.material=e,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}computeLineDistances(){const t=this.geometry;if(t.index===null){const e=t.attributes.position,i=[0];for(let r=1,s=e.count;r<s;r++)xa.fromBufferAttribute(e,r-1),ya.fromBufferAttribute(e,r),i[r]=i[r-1],i[r]+=xa.distanceTo(ya);t.setAttribute("lineDistance",new Ze(i,1))}else console.warn("THREE.Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}raycast(t,e){const i=this.geometry,r=this.matrixWorld,s=t.params.Line.threshold,a=i.drawRange;if(i.boundingSphere===null&&i.computeBoundingSphere(),Ys.copy(i.boundingSphere),Ys.applyMatrix4(r),Ys.radius+=s,t.ray.intersectsSphere(Ys)===!1)return;kc.copy(r).invert(),Hr.copy(t.ray).applyMatrix4(kc);const o=s/((this.scale.x+this.scale.y+this.scale.z)/3),l=o*o,c=this.isLineSegments?2:1,u=i.index,h=i.attributes.position;if(u!==null){const p=Math.max(0,a.start),g=Math.min(u.count,a.start+a.count);for(let _=p,m=g-1;_<m;_+=c){const d=u.getX(_),T=u.getX(_+1),E=$s(this,t,Hr,l,d,T);E&&e.push(E)}if(this.isLineLoop){const _=u.getX(g-1),m=u.getX(p),d=$s(this,t,Hr,l,_,m);d&&e.push(d)}}else{const p=Math.max(0,a.start),g=Math.min(h.count,a.start+a.count);for(let _=p,m=g-1;_<m;_+=c){const d=$s(this,t,Hr,l,_,_+1);d&&e.push(d)}if(this.isLineLoop){const _=$s(this,t,Hr,l,g-1,p);_&&e.push(_)}}}updateMorphTargets(){const e=this.geometry.morphAttributes,i=Object.keys(e);if(i.length>0){const r=e[i[0]];if(r!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let s=0,a=r.length;s<a;s++){const o=r[s].name||String(s);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=s}}}}}function $s(n,t,e,i,r,s){const a=n.geometry.attributes.position;if(xa.fromBufferAttribute(a,r),ya.fromBufferAttribute(a,s),e.distanceSqToSegment(xa,ya,oo,Hc)>i)return;oo.applyMatrix4(n.matrixWorld);const l=t.ray.origin.distanceTo(oo);if(!(l<t.near||l>t.far))return{distance:l,point:Hc.clone().applyMatrix4(n.matrixWorld),index:r,face:null,faceIndex:null,barycoord:null,object:n}}const Vc=new I,Gc=new I;class Yx extends vh{constructor(t,e){super(t,e),this.isLineSegments=!0,this.type="LineSegments"}computeLineDistances(){const t=this.geometry;if(t.index===null){const e=t.attributes.position,i=[];for(let r=0,s=e.count;r<s;r+=2)Vc.fromBufferAttribute(e,r),Gc.fromBufferAttribute(e,r+1),i[r]=r===0?0:i[r-1],i[r+1]=i[r]+Vc.distanceTo(Gc);t.setAttribute("lineDistance",new Ze(i,1))}else console.warn("THREE.LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}}class $x extends vh{constructor(t,e){super(t,e),this.isLineLoop=!0,this.type="LineLoop"}}class lp extends Vi{constructor(t){super(),this.isPointsMaterial=!0,this.type="PointsMaterial",this.color=new ee(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.alphaMap=t.alphaMap,this.size=t.size,this.sizeAttenuation=t.sizeAttenuation,this.fog=t.fog,this}}const Wc=new le,cl=new Ca,Zs=new xs,Js=new I;class Zx extends Fe{constructor(t=new Ke,e=new lp){super(),this.isPoints=!0,this.type="Points",this.geometry=t,this.material=e,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}raycast(t,e){const i=this.geometry,r=this.matrixWorld,s=t.params.Points.threshold,a=i.drawRange;if(i.boundingSphere===null&&i.computeBoundingSphere(),Zs.copy(i.boundingSphere),Zs.applyMatrix4(r),Zs.radius+=s,t.ray.intersectsSphere(Zs)===!1)return;Wc.copy(r).invert(),cl.copy(t.ray).applyMatrix4(Wc);const o=s/((this.scale.x+this.scale.y+this.scale.z)/3),l=o*o,c=i.index,f=i.attributes.position;if(c!==null){const h=Math.max(0,a.start),p=Math.min(c.count,a.start+a.count);for(let g=h,_=p;g<_;g++){const m=c.getX(g);Js.fromBufferAttribute(f,m),Xc(Js,m,l,r,t,e,this)}}else{const h=Math.max(0,a.start),p=Math.min(f.count,a.start+a.count);for(let g=h,_=p;g<_;g++)Js.fromBufferAttribute(f,g),Xc(Js,g,l,r,t,e,this)}}updateMorphTargets(){const e=this.geometry.morphAttributes,i=Object.keys(e);if(i.length>0){const r=e[i[0]];if(r!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let s=0,a=r.length;s<a;s++){const o=r[s].name||String(s);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=s}}}}}function Xc(n,t,e,i,r,s,a){const o=cl.distanceSqToPoint(n);if(o<e){const l=new I;cl.closestPointToPoint(n,l),l.applyMatrix4(i);const c=r.ray.origin.distanceTo(l);if(c<r.near||c>r.far)return;s.push({distance:c,distanceToRay:Math.sqrt(o),point:l,index:t,face:null,faceIndex:null,barycoord:null,object:a})}}class Ks extends Fe{constructor(){super(),this.isGroup=!0,this.type="Group"}}class Jx extends be{constructor(t,e,i,r,s,a,o,l,c){super(t,e,i,r,s,a,o,l,c),this.isCanvasTexture=!0,this.needsUpdate=!0}}class xh extends be{constructor(t,e,i,r,s,a,o,l,c,u=gr){if(u!==gr&&u!==br)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");i===void 0&&u===gr&&(i=Ni),i===void 0&&u===br&&(i=Tr),super(null,r,s,a,o,l,u,i,c),this.isDepthTexture=!0,this.image={width:t,height:e},this.magFilter=o!==void 0?o:$e,this.minFilter=l!==void 0?l:$e,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(t){return super.copy(t),this.compareFunction=t.compareFunction,this}toJSON(t){const e=super.toJSON(t);return this.compareFunction!==null&&(e.compareFunction=this.compareFunction),e}}class bn{constructor(){this.type="Curve",this.arcLengthDivisions=200}getPoint(){return console.warn("THREE.Curve: .getPoint() not implemented."),null}getPointAt(t,e){const i=this.getUtoTmapping(t);return this.getPoint(i,e)}getPoints(t=5){const e=[];for(let i=0;i<=t;i++)e.push(this.getPoint(i/t));return e}getSpacedPoints(t=5){const e=[];for(let i=0;i<=t;i++)e.push(this.getPointAt(i/t));return e}getLength(){const t=this.getLengths();return t[t.length-1]}getLengths(t=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===t+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;const e=[];let i,r=this.getPoint(0),s=0;e.push(0);for(let a=1;a<=t;a++)i=this.getPoint(a/t),s+=i.distanceTo(r),e.push(s),r=i;return this.cacheArcLengths=e,e}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(t,e){const i=this.getLengths();let r=0;const s=i.length;let a;e?a=e:a=t*i[s-1];let o=0,l=s-1,c;for(;o<=l;)if(r=Math.floor(o+(l-o)/2),c=i[r]-a,c<0)o=r+1;else if(c>0)l=r-1;else{l=r;break}if(r=l,i[r]===a)return r/(s-1);const u=i[r],h=i[r+1]-u,p=(a-u)/h;return(r+p)/(s-1)}getTangent(t,e){let r=t-1e-4,s=t+1e-4;r<0&&(r=0),s>1&&(s=1);const a=this.getPoint(r),o=this.getPoint(s),l=e||(a.isVector2?new Mt:new I);return l.copy(o).sub(a).normalize(),l}getTangentAt(t,e){const i=this.getUtoTmapping(t);return this.getTangent(i,e)}computeFrenetFrames(t,e){const i=new I,r=[],s=[],a=[],o=new I,l=new le;for(let p=0;p<=t;p++){const g=p/t;r[p]=this.getTangentAt(g,new I)}s[0]=new I,a[0]=new I;let c=Number.MAX_VALUE;const u=Math.abs(r[0].x),f=Math.abs(r[0].y),h=Math.abs(r[0].z);u<=c&&(c=u,i.set(1,0,0)),f<=c&&(c=f,i.set(0,1,0)),h<=c&&i.set(0,0,1),o.crossVectors(r[0],i).normalize(),s[0].crossVectors(r[0],o),a[0].crossVectors(r[0],s[0]);for(let p=1;p<=t;p++){if(s[p]=s[p-1].clone(),a[p]=a[p-1].clone(),o.crossVectors(r[p-1],r[p]),o.length()>Number.EPSILON){o.normalize();const g=Math.acos(zt(r[p-1].dot(r[p]),-1,1));s[p].applyMatrix4(l.makeRotationAxis(o,g))}a[p].crossVectors(r[p],s[p])}if(e===!0){let p=Math.acos(zt(s[0].dot(s[t]),-1,1));p/=t,r[0].dot(o.crossVectors(s[0],s[t]))>0&&(p=-p);for(let g=1;g<=t;g++)s[g].applyMatrix4(l.makeRotationAxis(r[g],p*g)),a[g].crossVectors(r[g],s[g])}return{tangents:r,normals:s,binormals:a}}clone(){return new this.constructor().copy(this)}copy(t){return this.arcLengthDivisions=t.arcLengthDivisions,this}toJSON(){const t={metadata:{version:4.6,type:"Curve",generator:"Curve.toJSON"}};return t.arcLengthDivisions=this.arcLengthDivisions,t.type=this.type,t}fromJSON(t){return this.arcLengthDivisions=t.arcLengthDivisions,this}}class zl extends bn{constructor(t=0,e=0,i=1,r=1,s=0,a=Math.PI*2,o=!1,l=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=t,this.aY=e,this.xRadius=i,this.yRadius=r,this.aStartAngle=s,this.aEndAngle=a,this.aClockwise=o,this.aRotation=l}getPoint(t,e=new Mt){const i=e,r=Math.PI*2;let s=this.aEndAngle-this.aStartAngle;const a=Math.abs(s)<Number.EPSILON;for(;s<0;)s+=r;for(;s>r;)s-=r;s<Number.EPSILON&&(a?s=0:s=r),this.aClockwise===!0&&!a&&(s===r?s=-r:s=s-r);const o=this.aStartAngle+t*s;let l=this.aX+this.xRadius*Math.cos(o),c=this.aY+this.yRadius*Math.sin(o);if(this.aRotation!==0){const u=Math.cos(this.aRotation),f=Math.sin(this.aRotation),h=l-this.aX,p=c-this.aY;l=h*u-p*f+this.aX,c=h*f+p*u+this.aY}return i.set(l,c)}copy(t){return super.copy(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}toJSON(){const t=super.toJSON();return t.aX=this.aX,t.aY=this.aY,t.xRadius=this.xRadius,t.yRadius=this.yRadius,t.aStartAngle=this.aStartAngle,t.aEndAngle=this.aEndAngle,t.aClockwise=this.aClockwise,t.aRotation=this.aRotation,t}fromJSON(t){return super.fromJSON(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}}class cp extends zl{constructor(t,e,i,r,s,a){super(t,e,i,i,r,s,a),this.isArcCurve=!0,this.type="ArcCurve"}}function kl(){let n=0,t=0,e=0,i=0;function r(s,a,o,l){n=s,t=o,e=-3*s+3*a-2*o-l,i=2*s-2*a+o+l}return{initCatmullRom:function(s,a,o,l,c){r(a,o,c*(o-s),c*(l-a))},initNonuniformCatmullRom:function(s,a,o,l,c,u,f){let h=(a-s)/c-(o-s)/(c+u)+(o-a)/u,p=(o-a)/u-(l-a)/(u+f)+(l-o)/f;h*=u,p*=u,r(a,o,h,p)},calc:function(s){const a=s*s,o=a*s;return n+t*s+e*a+i*o}}}const js=new I,lo=new kl,co=new kl,uo=new kl;class up extends bn{constructor(t=[],e=!1,i="centripetal",r=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=t,this.closed=e,this.curveType=i,this.tension=r}getPoint(t,e=new I){const i=e,r=this.points,s=r.length,a=(s-(this.closed?0:1))*t;let o=Math.floor(a),l=a-o;this.closed?o+=o>0?0:(Math.floor(Math.abs(o)/s)+1)*s:l===0&&o===s-1&&(o=s-2,l=1);let c,u;this.closed||o>0?c=r[(o-1)%s]:(js.subVectors(r[0],r[1]).add(r[0]),c=js);const f=r[o%s],h=r[(o+1)%s];if(this.closed||o+2<s?u=r[(o+2)%s]:(js.subVectors(r[s-1],r[s-2]).add(r[s-1]),u=js),this.curveType==="centripetal"||this.curveType==="chordal"){const p=this.curveType==="chordal"?.5:.25;let g=Math.pow(c.distanceToSquared(f),p),_=Math.pow(f.distanceToSquared(h),p),m=Math.pow(h.distanceToSquared(u),p);_<1e-4&&(_=1),g<1e-4&&(g=_),m<1e-4&&(m=_),lo.initNonuniformCatmullRom(c.x,f.x,h.x,u.x,g,_,m),co.initNonuniformCatmullRom(c.y,f.y,h.y,u.y,g,_,m),uo.initNonuniformCatmullRom(c.z,f.z,h.z,u.z,g,_,m)}else this.curveType==="catmullrom"&&(lo.initCatmullRom(c.x,f.x,h.x,u.x,this.tension),co.initCatmullRom(c.y,f.y,h.y,u.y,this.tension),uo.initCatmullRom(c.z,f.z,h.z,u.z,this.tension));return i.set(lo.calc(l),co.calc(l),uo.calc(l)),i}copy(t){super.copy(t),this.points=[];for(let e=0,i=t.points.length;e<i;e++){const r=t.points[e];this.points.push(r.clone())}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}toJSON(){const t=super.toJSON();t.points=[];for(let e=0,i=this.points.length;e<i;e++){const r=this.points[e];t.points.push(r.toArray())}return t.closed=this.closed,t.curveType=this.curveType,t.tension=this.tension,t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,i=t.points.length;e<i;e++){const r=t.points[e];this.points.push(new I().fromArray(r))}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}}function qc(n,t,e,i,r){const s=(i-t)*.5,a=(r-e)*.5,o=n*n,l=n*o;return(2*e-2*i+s+a)*l+(-3*e+3*i-2*s-a)*o+s*n+e}function hp(n,t){const e=1-n;return e*e*t}function fp(n,t){return 2*(1-n)*n*t}function dp(n,t){return n*n*t}function Jr(n,t,e,i){return hp(n,t)+fp(n,e)+dp(n,i)}function pp(n,t){const e=1-n;return e*e*e*t}function mp(n,t){const e=1-n;return 3*e*e*n*t}function gp(n,t){return 3*(1-n)*n*n*t}function _p(n,t){return n*n*n*t}function Kr(n,t,e,i,r){return pp(n,t)+mp(n,e)+gp(n,i)+_p(n,r)}class yh extends bn{constructor(t=new Mt,e=new Mt,i=new Mt,r=new Mt){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=t,this.v1=e,this.v2=i,this.v3=r}getPoint(t,e=new Mt){const i=e,r=this.v0,s=this.v1,a=this.v2,o=this.v3;return i.set(Kr(t,r.x,s.x,a.x,o.x),Kr(t,r.y,s.y,a.y,o.y)),i}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){const t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}}class vp extends bn{constructor(t=new I,e=new I,i=new I,r=new I){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=t,this.v1=e,this.v2=i,this.v3=r}getPoint(t,e=new I){const i=e,r=this.v0,s=this.v1,a=this.v2,o=this.v3;return i.set(Kr(t,r.x,s.x,a.x,o.x),Kr(t,r.y,s.y,a.y,o.y),Kr(t,r.z,s.z,a.z,o.z)),i}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){const t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}}class Mh extends bn{constructor(t=new Mt,e=new Mt){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=t,this.v2=e}getPoint(t,e=new Mt){const i=e;return t===1?i.copy(this.v2):(i.copy(this.v2).sub(this.v1),i.multiplyScalar(t).add(this.v1)),i}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new Mt){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){const t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}}class xp extends bn{constructor(t=new I,e=new I){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=t,this.v2=e}getPoint(t,e=new I){const i=e;return t===1?i.copy(this.v2):(i.copy(this.v2).sub(this.v1),i.multiplyScalar(t).add(this.v1)),i}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new I){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){const t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}}class Sh extends bn{constructor(t=new Mt,e=new Mt,i=new Mt){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=t,this.v1=e,this.v2=i}getPoint(t,e=new Mt){const i=e,r=this.v0,s=this.v1,a=this.v2;return i.set(Jr(t,r.x,s.x,a.x),Jr(t,r.y,s.y,a.y)),i}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){const t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}}class yp extends bn{constructor(t=new I,e=new I,i=new I){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=t,this.v1=e,this.v2=i}getPoint(t,e=new I){const i=e,r=this.v0,s=this.v1,a=this.v2;return i.set(Jr(t,r.x,s.x,a.x),Jr(t,r.y,s.y,a.y),Jr(t,r.z,s.z,a.z)),i}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){const t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}}class Eh extends bn{constructor(t=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=t}getPoint(t,e=new Mt){const i=e,r=this.points,s=(r.length-1)*t,a=Math.floor(s),o=s-a,l=r[a===0?a:a-1],c=r[a],u=r[a>r.length-2?r.length-1:a+1],f=r[a>r.length-3?r.length-1:a+2];return i.set(qc(o,l.x,c.x,u.x,f.x),qc(o,l.y,c.y,u.y,f.y)),i}copy(t){super.copy(t),this.points=[];for(let e=0,i=t.points.length;e<i;e++){const r=t.points[e];this.points.push(r.clone())}return this}toJSON(){const t=super.toJSON();t.points=[];for(let e=0,i=this.points.length;e<i;e++){const r=this.points[e];t.points.push(r.toArray())}return t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,i=t.points.length;e<i;e++){const r=t.points[e];this.points.push(new Mt().fromArray(r))}return this}}var Yc=Object.freeze({__proto__:null,ArcCurve:cp,CatmullRomCurve3:up,CubicBezierCurve:yh,CubicBezierCurve3:vp,EllipseCurve:zl,LineCurve:Mh,LineCurve3:xp,QuadraticBezierCurve:Sh,QuadraticBezierCurve3:yp,SplineCurve:Eh});class Mp extends bn{constructor(){super(),this.type="CurvePath",this.curves=[],this.autoClose=!1}add(t){this.curves.push(t)}closePath(){const t=this.curves[0].getPoint(0),e=this.curves[this.curves.length-1].getPoint(1);if(!t.equals(e)){const i=t.isVector2===!0?"LineCurve":"LineCurve3";this.curves.push(new Yc[i](e,t))}return this}getPoint(t,e){const i=t*this.getLength(),r=this.getCurveLengths();let s=0;for(;s<r.length;){if(r[s]>=i){const a=r[s]-i,o=this.curves[s],l=o.getLength(),c=l===0?0:1-a/l;return o.getPointAt(c,e)}s++}return null}getLength(){const t=this.getCurveLengths();return t[t.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;const t=[];let e=0;for(let i=0,r=this.curves.length;i<r;i++)e+=this.curves[i].getLength(),t.push(e);return this.cacheLengths=t,t}getSpacedPoints(t=40){const e=[];for(let i=0;i<=t;i++)e.push(this.getPoint(i/t));return this.autoClose&&e.push(e[0]),e}getPoints(t=12){const e=[];let i;for(let r=0,s=this.curves;r<s.length;r++){const a=s[r],o=a.isEllipseCurve?t*2:a.isLineCurve||a.isLineCurve3?1:a.isSplineCurve?t*a.points.length:t,l=a.getPoints(o);for(let c=0;c<l.length;c++){const u=l[c];i&&i.equals(u)||(e.push(u),i=u)}}return this.autoClose&&e.length>1&&!e[e.length-1].equals(e[0])&&e.push(e[0]),e}copy(t){super.copy(t),this.curves=[];for(let e=0,i=t.curves.length;e<i;e++){const r=t.curves[e];this.curves.push(r.clone())}return this.autoClose=t.autoClose,this}toJSON(){const t=super.toJSON();t.autoClose=this.autoClose,t.curves=[];for(let e=0,i=this.curves.length;e<i;e++){const r=this.curves[e];t.curves.push(r.toJSON())}return t}fromJSON(t){super.fromJSON(t),this.autoClose=t.autoClose,this.curves=[];for(let e=0,i=t.curves.length;e<i;e++){const r=t.curves[e];this.curves.push(new Yc[r.type]().fromJSON(r))}return this}}class ul extends Mp{constructor(t){super(),this.type="Path",this.currentPoint=new Mt,t&&this.setFromPoints(t)}setFromPoints(t){this.moveTo(t[0].x,t[0].y);for(let e=1,i=t.length;e<i;e++)this.lineTo(t[e].x,t[e].y);return this}moveTo(t,e){return this.currentPoint.set(t,e),this}lineTo(t,e){const i=new Mh(this.currentPoint.clone(),new Mt(t,e));return this.curves.push(i),this.currentPoint.set(t,e),this}quadraticCurveTo(t,e,i,r){const s=new Sh(this.currentPoint.clone(),new Mt(t,e),new Mt(i,r));return this.curves.push(s),this.currentPoint.set(i,r),this}bezierCurveTo(t,e,i,r,s,a){const o=new yh(this.currentPoint.clone(),new Mt(t,e),new Mt(i,r),new Mt(s,a));return this.curves.push(o),this.currentPoint.set(s,a),this}splineThru(t){const e=[this.currentPoint.clone()].concat(t),i=new Eh(e);return this.curves.push(i),this.currentPoint.copy(t[t.length-1]),this}arc(t,e,i,r,s,a){const o=this.currentPoint.x,l=this.currentPoint.y;return this.absarc(t+o,e+l,i,r,s,a),this}absarc(t,e,i,r,s,a){return this.absellipse(t,e,i,i,r,s,a),this}ellipse(t,e,i,r,s,a,o,l){const c=this.currentPoint.x,u=this.currentPoint.y;return this.absellipse(t+c,e+u,i,r,s,a,o,l),this}absellipse(t,e,i,r,s,a,o,l){const c=new zl(t,e,i,r,s,a,o,l);if(this.curves.length>0){const f=c.getPoint(0);f.equals(this.currentPoint)||this.lineTo(f.x,f.y)}this.curves.push(c);const u=c.getPoint(1);return this.currentPoint.copy(u),this}copy(t){return super.copy(t),this.currentPoint.copy(t.currentPoint),this}toJSON(){const t=super.toJSON();return t.currentPoint=this.currentPoint.toArray(),t}fromJSON(t){return super.fromJSON(t),this.currentPoint.fromArray(t.currentPoint),this}}class da extends ul{constructor(t){super(t),this.uuid=En(),this.type="Shape",this.holes=[]}getPointsHoles(t){const e=[];for(let i=0,r=this.holes.length;i<r;i++)e[i]=this.holes[i].getPoints(t);return e}extractPoints(t){return{shape:this.getPoints(t),holes:this.getPointsHoles(t)}}copy(t){super.copy(t),this.holes=[];for(let e=0,i=t.holes.length;e<i;e++){const r=t.holes[e];this.holes.push(r.clone())}return this}toJSON(){const t=super.toJSON();t.uuid=this.uuid,t.holes=[];for(let e=0,i=this.holes.length;e<i;e++){const r=this.holes[e];t.holes.push(r.toJSON())}return t}fromJSON(t){super.fromJSON(t),this.uuid=t.uuid,this.holes=[];for(let e=0,i=t.holes.length;e<i;e++){const r=t.holes[e];this.holes.push(new ul().fromJSON(r))}return this}}const Sp={triangulate:function(n,t,e=2){const i=t&&t.length,r=i?t[0]*e:n.length;let s=Ah(n,0,r,e,!0);const a=[];if(!s||s.next===s.prev)return a;let o,l,c,u,f,h,p;if(i&&(s=wp(n,t,s,e)),n.length>80*e){o=c=n[0],l=u=n[1];for(let g=e;g<r;g+=e)f=n[g],h=n[g+1],f<o&&(o=f),h<l&&(l=h),f>c&&(c=f),h>u&&(u=h);p=Math.max(c-o,u-l),p=p!==0?32767/p:0}return us(s,a,e,o,l,p,0),a}};function Ah(n,t,e,i,r){let s,a;if(r===Op(n,t,e,i)>0)for(s=t;s<e;s+=i)a=$c(s,n[s],n[s+1],a);else for(s=e-i;s>=t;s-=i)a=$c(s,n[s],n[s+1],a);return a&&Ra(a,a.next)&&(fs(a),a=a.next),a}function Oi(n,t){if(!n)return n;t||(t=n);let e=n,i;do if(i=!1,!e.steiner&&(Ra(e,e.next)||fe(e.prev,e,e.next)===0)){if(fs(e),e=t=e.prev,e===e.next)break;i=!0}else e=e.next;while(i||e!==t);return t}function us(n,t,e,i,r,s,a){if(!n)return;!a&&s&&Lp(n,i,r,s);let o=n,l,c;for(;n.prev!==n.next;){if(l=n.prev,c=n.next,s?Ap(n,i,r,s):Ep(n)){t.push(l.i/e|0),t.push(n.i/e|0),t.push(c.i/e|0),fs(n),n=c.next,o=c.next;continue}if(n=c,n===o){a?a===1?(n=Tp(Oi(n),t,e),us(n,t,e,i,r,s,2)):a===2&&bp(n,t,e,i,r,s):us(Oi(n),t,e,i,r,s,1);break}}}function Ep(n){const t=n.prev,e=n,i=n.next;if(fe(t,e,i)>=0)return!1;const r=t.x,s=e.x,a=i.x,o=t.y,l=e.y,c=i.y,u=r<s?r<a?r:a:s<a?s:a,f=o<l?o<c?o:c:l<c?l:c,h=r>s?r>a?r:a:s>a?s:a,p=o>l?o>c?o:c:l>c?l:c;let g=i.next;for(;g!==t;){if(g.x>=u&&g.x<=h&&g.y>=f&&g.y<=p&&hr(r,o,s,l,a,c,g.x,g.y)&&fe(g.prev,g,g.next)>=0)return!1;g=g.next}return!0}function Ap(n,t,e,i){const r=n.prev,s=n,a=n.next;if(fe(r,s,a)>=0)return!1;const o=r.x,l=s.x,c=a.x,u=r.y,f=s.y,h=a.y,p=o<l?o<c?o:c:l<c?l:c,g=u<f?u<h?u:h:f<h?f:h,_=o>l?o>c?o:c:l>c?l:c,m=u>f?u>h?u:h:f>h?f:h,d=hl(p,g,t,e,i),T=hl(_,m,t,e,i);let E=n.prevZ,M=n.nextZ;for(;E&&E.z>=d&&M&&M.z<=T;){if(E.x>=p&&E.x<=_&&E.y>=g&&E.y<=m&&E!==r&&E!==a&&hr(o,u,l,f,c,h,E.x,E.y)&&fe(E.prev,E,E.next)>=0||(E=E.prevZ,M.x>=p&&M.x<=_&&M.y>=g&&M.y<=m&&M!==r&&M!==a&&hr(o,u,l,f,c,h,M.x,M.y)&&fe(M.prev,M,M.next)>=0))return!1;M=M.nextZ}for(;E&&E.z>=d;){if(E.x>=p&&E.x<=_&&E.y>=g&&E.y<=m&&E!==r&&E!==a&&hr(o,u,l,f,c,h,E.x,E.y)&&fe(E.prev,E,E.next)>=0)return!1;E=E.prevZ}for(;M&&M.z<=T;){if(M.x>=p&&M.x<=_&&M.y>=g&&M.y<=m&&M!==r&&M!==a&&hr(o,u,l,f,c,h,M.x,M.y)&&fe(M.prev,M,M.next)>=0)return!1;M=M.nextZ}return!0}function Tp(n,t,e){let i=n;do{const r=i.prev,s=i.next.next;!Ra(r,s)&&Th(r,i,i.next,s)&&hs(r,s)&&hs(s,r)&&(t.push(r.i/e|0),t.push(i.i/e|0),t.push(s.i/e|0),fs(i),fs(i.next),i=n=s),i=i.next}while(i!==n);return Oi(i)}function bp(n,t,e,i,r,s){let a=n;do{let o=a.next.next;for(;o!==a.prev;){if(a.i!==o.i&&Up(a,o)){let l=bh(a,o);a=Oi(a,a.next),l=Oi(l,l.next),us(a,t,e,i,r,s,0),us(l,t,e,i,r,s,0);return}o=o.next}a=a.next}while(a!==n)}function wp(n,t,e,i){const r=[];let s,a,o,l,c;for(s=0,a=t.length;s<a;s++)o=t[s]*i,l=s<a-1?t[s+1]*i:n.length,c=Ah(n,o,l,i,!1),c===c.next&&(c.steiner=!0),r.push(Ip(c));for(r.sort(Cp),s=0;s<r.length;s++)e=Rp(r[s],e);return e}function Cp(n,t){return n.x-t.x}function Rp(n,t){const e=Dp(n,t);if(!e)return t;const i=bh(e,n);return Oi(i,i.next),Oi(e,e.next)}function Dp(n,t){let e=t,i=-1/0,r;const s=n.x,a=n.y;do{if(a<=e.y&&a>=e.next.y&&e.next.y!==e.y){const h=e.x+(a-e.y)*(e.next.x-e.x)/(e.next.y-e.y);if(h<=s&&h>i&&(i=h,r=e.x<e.next.x?e:e.next,h===s))return r}e=e.next}while(e!==t);if(!r)return null;const o=r,l=r.x,c=r.y;let u=1/0,f;e=r;do s>=e.x&&e.x>=l&&s!==e.x&&hr(a<c?s:i,a,l,c,a<c?i:s,a,e.x,e.y)&&(f=Math.abs(a-e.y)/(s-e.x),hs(e,n)&&(f<u||f===u&&(e.x>r.x||e.x===r.x&&Pp(r,e)))&&(r=e,u=f)),e=e.next;while(e!==o);return r}function Pp(n,t){return fe(n.prev,n,t.prev)<0&&fe(t.next,n,n.next)<0}function Lp(n,t,e,i){let r=n;do r.z===0&&(r.z=hl(r.x,r.y,t,e,i)),r.prevZ=r.prev,r.nextZ=r.next,r=r.next;while(r!==n);r.prevZ.nextZ=null,r.prevZ=null,Fp(r)}function Fp(n){let t,e,i,r,s,a,o,l,c=1;do{for(e=n,n=null,s=null,a=0;e;){for(a++,i=e,o=0,t=0;t<c&&(o++,i=i.nextZ,!!i);t++);for(l=c;o>0||l>0&&i;)o!==0&&(l===0||!i||e.z<=i.z)?(r=e,e=e.nextZ,o--):(r=i,i=i.nextZ,l--),s?s.nextZ=r:n=r,r.prevZ=s,s=r;e=i}s.nextZ=null,c*=2}while(a>1);return n}function hl(n,t,e,i,r){return n=(n-e)*r|0,t=(t-i)*r|0,n=(n|n<<8)&16711935,n=(n|n<<4)&252645135,n=(n|n<<2)&858993459,n=(n|n<<1)&1431655765,t=(t|t<<8)&16711935,t=(t|t<<4)&252645135,t=(t|t<<2)&858993459,t=(t|t<<1)&1431655765,n|t<<1}function Ip(n){let t=n,e=n;do(t.x<e.x||t.x===e.x&&t.y<e.y)&&(e=t),t=t.next;while(t!==n);return e}function hr(n,t,e,i,r,s,a,o){return(r-a)*(t-o)>=(n-a)*(s-o)&&(n-a)*(i-o)>=(e-a)*(t-o)&&(e-a)*(s-o)>=(r-a)*(i-o)}function Up(n,t){return n.next.i!==t.i&&n.prev.i!==t.i&&!Np(n,t)&&(hs(n,t)&&hs(t,n)&&Bp(n,t)&&(fe(n.prev,n,t.prev)||fe(n,t.prev,t))||Ra(n,t)&&fe(n.prev,n,n.next)>0&&fe(t.prev,t,t.next)>0)}function fe(n,t,e){return(t.y-n.y)*(e.x-t.x)-(t.x-n.x)*(e.y-t.y)}function Ra(n,t){return n.x===t.x&&n.y===t.y}function Th(n,t,e,i){const r=ta(fe(n,t,e)),s=ta(fe(n,t,i)),a=ta(fe(e,i,n)),o=ta(fe(e,i,t));return!!(r!==s&&a!==o||r===0&&Qs(n,e,t)||s===0&&Qs(n,i,t)||a===0&&Qs(e,n,i)||o===0&&Qs(e,t,i))}function Qs(n,t,e){return t.x<=Math.max(n.x,e.x)&&t.x>=Math.min(n.x,e.x)&&t.y<=Math.max(n.y,e.y)&&t.y>=Math.min(n.y,e.y)}function ta(n){return n>0?1:n<0?-1:0}function Np(n,t){let e=n;do{if(e.i!==n.i&&e.next.i!==n.i&&e.i!==t.i&&e.next.i!==t.i&&Th(e,e.next,n,t))return!0;e=e.next}while(e!==n);return!1}function hs(n,t){return fe(n.prev,n,n.next)<0?fe(n,t,n.next)>=0&&fe(n,n.prev,t)>=0:fe(n,t,n.prev)<0||fe(n,n.next,t)<0}function Bp(n,t){let e=n,i=!1;const r=(n.x+t.x)/2,s=(n.y+t.y)/2;do e.y>s!=e.next.y>s&&e.next.y!==e.y&&r<(e.next.x-e.x)*(s-e.y)/(e.next.y-e.y)+e.x&&(i=!i),e=e.next;while(e!==n);return i}function bh(n,t){const e=new fl(n.i,n.x,n.y),i=new fl(t.i,t.x,t.y),r=n.next,s=t.prev;return n.next=t,t.prev=n,e.next=r,r.prev=e,i.next=e,e.prev=i,s.next=i,i.prev=s,i}function $c(n,t,e,i){const r=new fl(n,t,e);return i?(r.next=i.next,r.prev=i,i.next.prev=r,i.next=r):(r.prev=r,r.next=r),r}function fs(n){n.next.prev=n.prev,n.prev.next=n.next,n.prevZ&&(n.prevZ.nextZ=n.nextZ),n.nextZ&&(n.nextZ.prevZ=n.prevZ)}function fl(n,t,e){this.i=n,this.x=t,this.y=e,this.prev=null,this.next=null,this.z=0,this.prevZ=null,this.nextZ=null,this.steiner=!1}function Op(n,t,e,i){let r=0;for(let s=t,a=e-i;s<e;s+=i)r+=(n[a]-n[s])*(n[s+1]+n[a+1]),a=s;return r}class vr{static area(t){const e=t.length;let i=0;for(let r=e-1,s=0;s<e;r=s++)i+=t[r].x*t[s].y-t[s].x*t[r].y;return i*.5}static isClockWise(t){return vr.area(t)<0}static triangulateShape(t,e){const i=[],r=[],s=[];Zc(t),Jc(i,t);let a=t.length;e.forEach(Zc);for(let l=0;l<e.length;l++)r.push(a),a+=e[l].length,Jc(i,e[l]);const o=Sp.triangulate(i,r);for(let l=0;l<o.length;l+=3)s.push(o.slice(l,l+3));return s}}function Zc(n){const t=n.length;t>2&&n[t-1].equals(n[0])&&n.pop()}function Jc(n,t){for(let e=0;e<t.length;e++)n.push(t[e].x),n.push(t[e].y)}class Da extends Ke{constructor(t=1,e=1,i=1,r=1){super(),this.type="PlaneGeometry",this.parameters={width:t,height:e,widthSegments:i,heightSegments:r};const s=t/2,a=e/2,o=Math.floor(i),l=Math.floor(r),c=o+1,u=l+1,f=t/o,h=e/l,p=[],g=[],_=[],m=[];for(let d=0;d<u;d++){const T=d*h-a;for(let E=0;E<c;E++){const M=E*f-s;g.push(M,-T,0),_.push(0,0,1),m.push(E/o),m.push(1-d/l)}}for(let d=0;d<l;d++)for(let T=0;T<o;T++){const E=T+c*d,M=T+c*(d+1),D=T+1+c*(d+1),w=T+1+c*d;p.push(E,M,w),p.push(M,D,w)}this.setIndex(p),this.setAttribute("position",new Ze(g,3)),this.setAttribute("normal",new Ze(_,3)),this.setAttribute("uv",new Ze(m,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Da(t.width,t.height,t.widthSegments,t.heightSegments)}}class wh extends Ke{constructor(t=new da([new Mt(0,.5),new Mt(-.5,-.5),new Mt(.5,-.5)]),e=12){super(),this.type="ShapeGeometry",this.parameters={shapes:t,curveSegments:e};const i=[],r=[],s=[],a=[];let o=0,l=0;if(Array.isArray(t)===!1)c(t);else for(let u=0;u<t.length;u++)c(t[u]),this.addGroup(o,l,u),o+=l,l=0;this.setIndex(i),this.setAttribute("position",new Ze(r,3)),this.setAttribute("normal",new Ze(s,3)),this.setAttribute("uv",new Ze(a,2));function c(u){const f=r.length/3,h=u.extractPoints(e);let p=h.shape;const g=h.holes;vr.isClockWise(p)===!1&&(p=p.reverse());for(let m=0,d=g.length;m<d;m++){const T=g[m];vr.isClockWise(T)===!0&&(g[m]=T.reverse())}const _=vr.triangulateShape(p,g);for(let m=0,d=g.length;m<d;m++){const T=g[m];p=p.concat(T)}for(let m=0,d=p.length;m<d;m++){const T=p[m];r.push(T.x,T.y,0),s.push(0,0,1),a.push(T.x,T.y)}for(let m=0,d=_.length;m<d;m++){const T=_[m],E=T[0]+f,M=T[1]+f,D=T[2]+f;i.push(E,M,D),l+=3}}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}toJSON(){const t=super.toJSON(),e=this.parameters.shapes;return zp(e,t)}static fromJSON(t,e){const i=[];for(let r=0,s=t.shapes.length;r<s;r++){const a=e[t.shapes[r]];i.push(a)}return new wh(i,t.curveSegments)}}function zp(n,t){if(t.shapes=[],Array.isArray(n))for(let e=0,i=n.length;e<i;e++){const r=n[e];t.shapes.push(r.uuid)}else t.shapes.push(n.uuid);return t}class Kx extends Ke{constructor(t=null){if(super(),this.type="WireframeGeometry",this.parameters={geometry:t},t!==null){const e=[],i=new Set,r=new I,s=new I;if(t.index!==null){const a=t.attributes.position,o=t.index;let l=t.groups;l.length===0&&(l=[{start:0,count:o.count,materialIndex:0}]);for(let c=0,u=l.length;c<u;++c){const f=l[c],h=f.start,p=f.count;for(let g=h,_=h+p;g<_;g+=3)for(let m=0;m<3;m++){const d=o.getX(g+m),T=o.getX(g+(m+1)%3);r.fromBufferAttribute(a,d),s.fromBufferAttribute(a,T),Kc(r,s,i)===!0&&(e.push(r.x,r.y,r.z),e.push(s.x,s.y,s.z))}}}else{const a=t.attributes.position;for(let o=0,l=a.count/3;o<l;o++)for(let c=0;c<3;c++){const u=3*o+c,f=3*o+(c+1)%3;r.fromBufferAttribute(a,u),s.fromBufferAttribute(a,f),Kc(r,s,i)===!0&&(e.push(r.x,r.y,r.z),e.push(s.x,s.y,s.z))}}this.setAttribute("position",new Ze(e,3))}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}}function Kc(n,t,e){const i=`${n.x},${n.y},${n.z}-${t.x},${t.y},${t.z}`,r=`${t.x},${t.y},${t.z}-${n.x},${n.y},${n.z}`;return e.has(i)===!0||e.has(r)===!0?!1:(e.add(i),e.add(r),!0)}class kp extends Vi{constructor(t){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=ad,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(t)}copy(t){return super.copy(t),this.depthPacking=t.depthPacking,this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this}}class Hp extends Vi{constructor(t){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(t)}copy(t){return super.copy(t),this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this}}class jx extends _h{constructor(t){super(),this.isLineDashedMaterial=!0,this.type="LineDashedMaterial",this.scale=1,this.dashSize=3,this.gapSize=1,this.setValues(t)}copy(t){return super.copy(t),this.scale=t.scale,this.dashSize=t.dashSize,this.gapSize=t.gapSize,this}}const Ma={enabled:!1,files:{},add:function(n,t){this.enabled!==!1&&(this.files[n]=t)},get:function(n){if(this.enabled!==!1)return this.files[n]},remove:function(n){delete this.files[n]},clear:function(){this.files={}}};class Vp{constructor(t,e,i){const r=this;let s=!1,a=0,o=0,l;const c=[];this.onStart=void 0,this.onLoad=t,this.onProgress=e,this.onError=i,this.itemStart=function(u){o++,s===!1&&r.onStart!==void 0&&r.onStart(u,a,o),s=!0},this.itemEnd=function(u){a++,r.onProgress!==void 0&&r.onProgress(u,a,o),a===o&&(s=!1,r.onLoad!==void 0&&r.onLoad())},this.itemError=function(u){r.onError!==void 0&&r.onError(u)},this.resolveURL=function(u){return l?l(u):u},this.setURLModifier=function(u){return l=u,this},this.addHandler=function(u,f){return c.push(u,f),this},this.removeHandler=function(u){const f=c.indexOf(u);return f!==-1&&c.splice(f,2),this},this.getHandler=function(u){for(let f=0,h=c.length;f<h;f+=2){const p=c[f],g=c[f+1];if(p.global&&(p.lastIndex=0),p.test(u))return g}return null}}}const Gp=new Vp;class Pa{constructor(t){this.manager=t!==void 0?t:Gp,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={}}load(){}loadAsync(t,e){const i=this;return new Promise(function(r,s){i.load(t,r,e,s)})}parse(){}setCrossOrigin(t){return this.crossOrigin=t,this}setWithCredentials(t){return this.withCredentials=t,this}setPath(t){return this.path=t,this}setResourcePath(t){return this.resourcePath=t,this}setRequestHeader(t){return this.requestHeader=t,this}}Pa.DEFAULT_MATERIAL_NAME="__DEFAULT";const Fn={};class Wp extends Error{constructor(t,e){super(t),this.response=e}}class Qx extends Pa{constructor(t){super(t)}load(t,e,i,r){t===void 0&&(t=""),this.path!==void 0&&(t=this.path+t),t=this.manager.resolveURL(t);const s=Ma.get(t);if(s!==void 0)return this.manager.itemStart(t),setTimeout(()=>{e&&e(s),this.manager.itemEnd(t)},0),s;if(Fn[t]!==void 0){Fn[t].push({onLoad:e,onProgress:i,onError:r});return}Fn[t]=[],Fn[t].push({onLoad:e,onProgress:i,onError:r});const a=new Request(t,{headers:new Headers(this.requestHeader),credentials:this.withCredentials?"include":"same-origin"}),o=this.mimeType,l=this.responseType;fetch(a).then(c=>{if(c.status===200||c.status===0){if(c.status===0&&console.warn("THREE.FileLoader: HTTP Status 0 received."),typeof ReadableStream>"u"||c.body===void 0||c.body.getReader===void 0)return c;const u=Fn[t],f=c.body.getReader(),h=c.headers.get("X-File-Size")||c.headers.get("Content-Length"),p=h?parseInt(h):0,g=p!==0;let _=0;const m=new ReadableStream({start(d){T();function T(){f.read().then(({done:E,value:M})=>{if(E)d.close();else{_+=M.byteLength;const D=new ProgressEvent("progress",{lengthComputable:g,loaded:_,total:p});for(let w=0,S=u.length;w<S;w++){const C=u[w];C.onProgress&&C.onProgress(D)}d.enqueue(M),T()}},E=>{d.error(E)})}}});return new Response(m)}else throw new Wp(`fetch for "${c.url}" responded with ${c.status}: ${c.statusText}`,c)}).then(c=>{switch(l){case"arraybuffer":return c.arrayBuffer();case"blob":return c.blob();case"document":return c.text().then(u=>new DOMParser().parseFromString(u,o));case"json":return c.json();default:if(o===void 0)return c.text();{const f=/charset="?([^;"\s]*)"?/i.exec(o),h=f&&f[1]?f[1].toLowerCase():void 0,p=new TextDecoder(h);return c.arrayBuffer().then(g=>p.decode(g))}}}).then(c=>{Ma.add(t,c);const u=Fn[t];delete Fn[t];for(let f=0,h=u.length;f<h;f++){const p=u[f];p.onLoad&&p.onLoad(c)}}).catch(c=>{const u=Fn[t];if(u===void 0)throw this.manager.itemError(t),c;delete Fn[t];for(let f=0,h=u.length;f<h;f++){const p=u[f];p.onError&&p.onError(c)}this.manager.itemError(t)}).finally(()=>{this.manager.itemEnd(t)}),this.manager.itemStart(t)}setResponseType(t){return this.responseType=t,this}setMimeType(t){return this.mimeType=t,this}}class Xp extends Pa{constructor(t){super(t)}load(t,e,i,r){this.path!==void 0&&(t=this.path+t),t=this.manager.resolveURL(t);const s=this,a=Ma.get(t);if(a!==void 0)return s.manager.itemStart(t),setTimeout(function(){e&&e(a),s.manager.itemEnd(t)},0),a;const o=cs("img");function l(){u(),Ma.add(t,this),e&&e(this),s.manager.itemEnd(t)}function c(f){u(),r&&r(f),s.manager.itemError(t),s.manager.itemEnd(t)}function u(){o.removeEventListener("load",l,!1),o.removeEventListener("error",c,!1)}return o.addEventListener("load",l,!1),o.addEventListener("error",c,!1),t.slice(0,5)!=="data:"&&this.crossOrigin!==void 0&&(o.crossOrigin=this.crossOrigin),s.manager.itemStart(t),o.src=t,o}}class ty extends Pa{constructor(t){super(t)}load(t,e,i,r){const s=new be,a=new Xp(this.manager);return a.setCrossOrigin(this.crossOrigin),a.setPath(this.path),a.load(t,function(o){s.image=o,s.needsUpdate=!0,e!==void 0&&e(s)},i,r),s}}class qp extends fh{constructor(t=-1,e=1,i=1,r=-1,s=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=t,this.right=e,this.top=i,this.bottom=r,this.near=s,this.far=a,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.left=t.left,this.right=t.right,this.top=t.top,this.bottom=t.bottom,this.near=t.near,this.far=t.far,this.zoom=t.zoom,this.view=t.view===null?null:Object.assign({},t.view),this}setViewOffset(t,e,i,r,s,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=i,this.view.offsetY=r,this.view.width=s,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const t=(this.right-this.left)/(2*this.zoom),e=(this.top-this.bottom)/(2*this.zoom),i=(this.right+this.left)/2,r=(this.top+this.bottom)/2;let s=i-t,a=i+t,o=r+e,l=r-e;if(this.view!==null&&this.view.enabled){const c=(this.right-this.left)/this.view.fullWidth/this.zoom,u=(this.top-this.bottom)/this.view.fullHeight/this.zoom;s+=c*this.view.offsetX,a=s+c*this.view.width,o-=u*this.view.offsetY,l=o-u*this.view.height}this.projectionMatrix.makeOrthographic(s,a,o,l,this.near,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){const e=super.toJSON(t);return e.object.zoom=this.zoom,e.object.left=this.left,e.object.right=this.right,e.object.top=this.top,e.object.bottom=this.bottom,e.object.near=this.near,e.object.far=this.far,this.view!==null&&(e.object.view=Object.assign({},this.view)),e}}class ey extends Ke{constructor(){super(),this.isInstancedBufferGeometry=!0,this.type="InstancedBufferGeometry",this.instanceCount=1/0}copy(t){return super.copy(t),this.instanceCount=t.instanceCount,this}toJSON(){const t=super.toJSON();return t.instanceCount=this.instanceCount,t.isInstancedBufferGeometry=!0,t}}class Yp extends hn{constructor(t=[]){super(),this.isArrayCamera=!0,this.cameras=t}}class ny extends ph{constructor(t,e,i=1){super(t,e),this.isInstancedInterleavedBuffer=!0,this.meshPerAttribute=i}copy(t){return super.copy(t),this.meshPerAttribute=t.meshPerAttribute,this}clone(t){const e=super.clone(t);return e.meshPerAttribute=this.meshPerAttribute,e}toJSON(t){const e=super.toJSON(t);return e.isInstancedInterleavedBuffer=!0,e.meshPerAttribute=this.meshPerAttribute,e}}const jc=new le;class iy{constructor(t,e,i=0,r=1/0){this.ray=new Ca(t,e),this.near=i,this.far=r,this.camera=null,this.layers=new Ol,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(t,e){this.ray.set(t,e)}setFromCamera(t,e){e.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(t.x,t.y,.5).unproject(e).sub(this.ray.origin).normalize(),this.camera=e):e.isOrthographicCamera?(this.ray.origin.set(t.x,t.y,(e.near+e.far)/(e.near-e.far)).unproject(e),this.ray.direction.set(0,0,-1).transformDirection(e.matrixWorld),this.camera=e):console.error("THREE.Raycaster: Unsupported camera type: "+e.type)}setFromXRController(t){return jc.identity().extractRotation(t.matrixWorld),this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(0,0,-1).applyMatrix4(jc),this}intersectObject(t,e=!0,i=[]){return dl(t,this,i,e),i.sort(Qc),i}intersectObjects(t,e=!0,i=[]){for(let r=0,s=t.length;r<s;r++)dl(t[r],this,i,e);return i.sort(Qc),i}}function Qc(n,t){return n.distance-t.distance}function dl(n,t,e,i){let r=!0;if(n.layers.test(t.layers)&&n.raycast(t,e)===!1&&(r=!1),r===!0&&i===!0){const s=n.children;for(let a=0,o=s.length;a<o;a++)dl(s[a],t,e,!0)}}class ry{constructor(t=1,e=0,i=0){return this.radius=t,this.phi=e,this.theta=i,this}set(t,e,i){return this.radius=t,this.phi=e,this.theta=i,this}copy(t){return this.radius=t.radius,this.phi=t.phi,this.theta=t.theta,this}makeSafe(){return this.phi=zt(this.phi,1e-6,Math.PI-1e-6),this}setFromVector3(t){return this.setFromCartesianCoords(t.x,t.y,t.z)}setFromCartesianCoords(t,e,i){return this.radius=Math.sqrt(t*t+e*e+i*i),this.radius===0?(this.theta=0,this.phi=0):(this.theta=Math.atan2(t,i),this.phi=Math.acos(zt(e/this.radius,-1,1))),this}clone(){return new this.constructor().copy(this)}}const tu=new Mt;class sy{constructor(t=new Mt(1/0,1/0),e=new Mt(-1/0,-1/0)){this.isBox2=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromPoints(t){this.makeEmpty();for(let e=0,i=t.length;e<i;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){const i=tu.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(i),this.max.copy(t).add(i),this}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=1/0,this.max.x=this.max.y=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y}getCenter(t){return this.isEmpty()?t.set(0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,tu).distanceTo(t)}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}}const eu=new I,ea=new I;class ay{constructor(t=new I,e=new I){this.start=t,this.end=e}set(t,e){return this.start.copy(t),this.end.copy(e),this}copy(t){return this.start.copy(t.start),this.end.copy(t.end),this}getCenter(t){return t.addVectors(this.start,this.end).multiplyScalar(.5)}delta(t){return t.subVectors(this.end,this.start)}distanceSq(){return this.start.distanceToSquared(this.end)}distance(){return this.start.distanceTo(this.end)}at(t,e){return this.delta(e).multiplyScalar(t).add(this.start)}closestPointToPointParameter(t,e){eu.subVectors(t,this.start),ea.subVectors(this.end,this.start);const i=ea.dot(ea);let s=ea.dot(eu)/i;return e&&(s=zt(s,0,1)),s}closestPointToPoint(t,e,i){const r=this.closestPointToPointParameter(t,e);return this.delta(i).multiplyScalar(r).add(this.start)}applyMatrix4(t){return this.start.applyMatrix4(t),this.end.applyMatrix4(t),this}equals(t){return t.start.equals(this.start)&&t.end.equals(this.end)}clone(){return new this.constructor().copy(this)}}class oy{constructor(){this.type="ShapePath",this.color=new ee,this.subPaths=[],this.currentPath=null}moveTo(t,e){return this.currentPath=new ul,this.subPaths.push(this.currentPath),this.currentPath.moveTo(t,e),this}lineTo(t,e){return this.currentPath.lineTo(t,e),this}quadraticCurveTo(t,e,i,r){return this.currentPath.quadraticCurveTo(t,e,i,r),this}bezierCurveTo(t,e,i,r,s,a){return this.currentPath.bezierCurveTo(t,e,i,r,s,a),this}splineThru(t){return this.currentPath.splineThru(t),this}toShapes(t){function e(d){const T=[];for(let E=0,M=d.length;E<M;E++){const D=d[E],w=new da;w.curves=D.curves,T.push(w)}return T}function i(d,T){const E=T.length;let M=!1;for(let D=E-1,w=0;w<E;D=w++){let S=T[D],C=T[w],x=C.x-S.x,v=C.y-S.y;if(Math.abs(v)>Number.EPSILON){if(v<0&&(S=T[w],x=-x,C=T[D],v=-v),d.y<S.y||d.y>C.y)continue;if(d.y===S.y){if(d.x===S.x)return!0}else{const R=v*(d.x-S.x)-x*(d.y-S.y);if(R===0)return!0;if(R<0)continue;M=!M}}else{if(d.y!==S.y)continue;if(C.x<=d.x&&d.x<=S.x||S.x<=d.x&&d.x<=C.x)return!0}}return M}const r=vr.isClockWise,s=this.subPaths;if(s.length===0)return[];let a,o,l;const c=[];if(s.length===1)return o=s[0],l=new da,l.curves=o.curves,c.push(l),c;let u=!r(s[0].getPoints());u=t?!u:u;const f=[],h=[];let p=[],g=0,_;h[g]=void 0,p[g]=[];for(let d=0,T=s.length;d<T;d++)o=s[d],_=o.getPoints(),a=r(_),a=t?!a:a,a?(!u&&h[g]&&g++,h[g]={s:new da,p:_},h[g].s.curves=o.curves,u&&g++,p[g]=[]):p[g].push({h:o,p:_[0]});if(!h[0])return e(s);if(h.length>1){let d=!1,T=0;for(let E=0,M=h.length;E<M;E++)f[E]=[];for(let E=0,M=h.length;E<M;E++){const D=p[E];for(let w=0;w<D.length;w++){const S=D[w];let C=!0;for(let x=0;x<h.length;x++)i(S.p,h[x].p)&&(E!==x&&T++,C?(C=!1,f[x].push(S)):d=!0);C&&f[E].push(S)}}T>0&&d===!1&&(p=f)}let m;for(let d=0,T=h.length;d<T;d++){l=h[d].s,c.push(l),m=p[d];for(let E=0,M=m.length;E<M;E++)l.holes.push(m[E].h)}return c}}class ly extends Hi{constructor(t,e=null){super(),this.object=t,this.domElement=e,this.enabled=!0,this.state=-1,this.keys={},this.mouseButtons={LEFT:null,MIDDLE:null,RIGHT:null},this.touches={ONE:null,TWO:null}}connect(){}disconnect(){}dispose(){}update(){}}function nu(n,t,e,i){const r=$p(i);switch(e){case Ju:return n*t;case ju:return n*t;case Qu:return n*t*2;case th:return n*t/r.components*r.byteLength;case Il:return n*t/r.components*r.byteLength;case eh:return n*t*2/r.components*r.byteLength;case Ul:return n*t*2/r.components*r.byteLength;case Ku:return n*t*3/r.components*r.byteLength;case pn:return n*t*4/r.components*r.byteLength;case Nl:return n*t*4/r.components*r.byteLength;case la:case ca:return Math.floor((n+3)/4)*Math.floor((t+3)/4)*8;case ua:case ha:return Math.floor((n+3)/4)*Math.floor((t+3)/4)*16;case Bo:case zo:return Math.max(n,16)*Math.max(t,8)/4;case No:case Oo:return Math.max(n,8)*Math.max(t,8)/2;case ko:case Ho:return Math.floor((n+3)/4)*Math.floor((t+3)/4)*8;case Vo:return Math.floor((n+3)/4)*Math.floor((t+3)/4)*16;case Go:return Math.floor((n+3)/4)*Math.floor((t+3)/4)*16;case Wo:return Math.floor((n+4)/5)*Math.floor((t+3)/4)*16;case Xo:return Math.floor((n+4)/5)*Math.floor((t+4)/5)*16;case qo:return Math.floor((n+5)/6)*Math.floor((t+4)/5)*16;case Yo:return Math.floor((n+5)/6)*Math.floor((t+5)/6)*16;case $o:return Math.floor((n+7)/8)*Math.floor((t+4)/5)*16;case Zo:return Math.floor((n+7)/8)*Math.floor((t+5)/6)*16;case Jo:return Math.floor((n+7)/8)*Math.floor((t+7)/8)*16;case Ko:return Math.floor((n+9)/10)*Math.floor((t+4)/5)*16;case jo:return Math.floor((n+9)/10)*Math.floor((t+5)/6)*16;case Qo:return Math.floor((n+9)/10)*Math.floor((t+7)/8)*16;case tl:return Math.floor((n+9)/10)*Math.floor((t+9)/10)*16;case el:return Math.floor((n+11)/12)*Math.floor((t+9)/10)*16;case nl:return Math.floor((n+11)/12)*Math.floor((t+11)/12)*16;case fa:case il:case rl:return Math.ceil(n/4)*Math.ceil(t/4)*16;case nh:case sl:return Math.ceil(n/4)*Math.ceil(t/4)*8;case al:case ol:return Math.ceil(n/4)*Math.ceil(t/4)*16}throw new Error(`Unable to determine texture byte length for ${e} format.`)}function $p(n){switch(n){case Gn:case Yu:return{byteLength:1,components:1};case os:case $u:case gs:return{byteLength:2,components:1};case Ll:case Fl:return{byteLength:2,components:4};case Ni:case Pl:case Nn:return{byteLength:4,components:1};case Zu:return{byteLength:4,components:3}}throw new Error(`Unknown texture type ${n}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:Dl}}));typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__=Dl);/**
 * @license
 * Copyright 2010-2024 Three.js Authors
 * SPDX-License-Identifier: MIT
 */function Ch(){let n=null,t=!1,e=null,i=null;function r(s,a){e(s,a),i=n.requestAnimationFrame(r)}return{start:function(){t!==!0&&e!==null&&(i=n.requestAnimationFrame(r),t=!0)},stop:function(){n.cancelAnimationFrame(i),t=!1},setAnimationLoop:function(s){e=s},setContext:function(s){n=s}}}function Zp(n){const t=new WeakMap;function e(o,l){const c=o.array,u=o.usage,f=c.byteLength,h=n.createBuffer();n.bindBuffer(l,h),n.bufferData(l,c,u),o.onUploadCallback();let p;if(c instanceof Float32Array)p=n.FLOAT;else if(c instanceof Uint16Array)o.isFloat16BufferAttribute?p=n.HALF_FLOAT:p=n.UNSIGNED_SHORT;else if(c instanceof Int16Array)p=n.SHORT;else if(c instanceof Uint32Array)p=n.UNSIGNED_INT;else if(c instanceof Int32Array)p=n.INT;else if(c instanceof Int8Array)p=n.BYTE;else if(c instanceof Uint8Array)p=n.UNSIGNED_BYTE;else if(c instanceof Uint8ClampedArray)p=n.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+c);return{buffer:h,type:p,bytesPerElement:c.BYTES_PER_ELEMENT,version:o.version,size:f}}function i(o,l,c){const u=l.array,f=l.updateRanges;if(n.bindBuffer(c,o),f.length===0)n.bufferSubData(c,0,u);else{f.sort((p,g)=>p.start-g.start);let h=0;for(let p=1;p<f.length;p++){const g=f[h],_=f[p];_.start<=g.start+g.count+1?g.count=Math.max(g.count,_.start+_.count-g.start):(++h,f[h]=_)}f.length=h+1;for(let p=0,g=f.length;p<g;p++){const _=f[p];n.bufferSubData(c,_.start*u.BYTES_PER_ELEMENT,u,_.start,_.count)}l.clearUpdateRanges()}l.onUploadCallback()}function r(o){return o.isInterleavedBufferAttribute&&(o=o.data),t.get(o)}function s(o){o.isInterleavedBufferAttribute&&(o=o.data);const l=t.get(o);l&&(n.deleteBuffer(l.buffer),t.delete(o))}function a(o,l){if(o.isInterleavedBufferAttribute&&(o=o.data),o.isGLBufferAttribute){const u=t.get(o);(!u||u.version<o.version)&&t.set(o,{buffer:o.buffer,type:o.type,bytesPerElement:o.elementSize,version:o.version});return}const c=t.get(o);if(c===void 0)t.set(o,e(o,l));else if(c.version<o.version){if(c.size!==o.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");i(c.buffer,o,l),c.version=o.version}}return{get:r,remove:s,update:a}}var Jp=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,Kp=`#ifdef USE_ALPHAHASH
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
#endif`,jp=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,Qp=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,tm=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,em=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,nm=`#ifdef USE_AOMAP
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
#endif`,im=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,rm=`#ifdef USE_BATCHING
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
#endif`,sm=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,am=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,om=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,lm=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,cm=`#ifdef USE_IRIDESCENCE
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
#endif`,um=`#ifdef USE_BUMPMAP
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
#endif`,hm=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,fm=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,dm=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,pm=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,mm=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,gm=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,_m=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`,vm=`#if defined( USE_COLOR_ALPHA )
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
#endif`,xm=`#define PI 3.141592653589793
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
} // validated`,ym=`#ifdef ENVMAP_TYPE_CUBE_UV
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
#endif`,Mm=`vec3 transformedNormal = objectNormal;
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
#endif`,Sm=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,Em=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,Am=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,Tm=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,bm="gl_FragColor = linearToOutputTexel( gl_FragColor );",wm=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,Cm=`#ifdef USE_ENVMAP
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
#endif`,Rm=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,Dm=`#ifdef USE_ENVMAP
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
#endif`,Pm=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,Lm=`#ifdef USE_ENVMAP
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
#endif`,Fm=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,Im=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,Um=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,Nm=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,Bm=`#ifdef USE_GRADIENTMAP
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
}`,Om=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,zm=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,km=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,Hm=`uniform bool receiveShadow;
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
#endif`,Vm=`#ifdef USE_ENVMAP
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
#endif`,Gm=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,Wm=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,Xm=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,qm=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,Ym=`PhysicalMaterial material;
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
#endif`,$m=`struct PhysicalMaterial {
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
}`,Zm=`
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
#endif`,Jm=`#if defined( RE_IndirectDiffuse )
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
#endif`,Km=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,jm=`#if defined( USE_LOGDEPTHBUF )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,Qm=`#if defined( USE_LOGDEPTHBUF )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,tg=`#ifdef USE_LOGDEPTHBUF
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,eg=`#ifdef USE_LOGDEPTHBUF
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,ng=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,ig=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,rg=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,sg=`#if defined( USE_POINTS_UV )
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
#endif`,ag=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,og=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,lg=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,cg=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,ug=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,hg=`#ifdef USE_MORPHTARGETS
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
#endif`,fg=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,dg=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
vec3 nonPerturbedNormal = normal;`,pg=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
#endif`,mg=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,gg=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,_g=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,vg=`#ifdef USE_NORMALMAP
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
#endif`,xg=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,yg=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,Mg=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,Sg=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,Eg=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,Ag=`vec3 packNormalToRGB( const in vec3 normal ) {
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
}`,Tg=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,bg=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,wg=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,Cg=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,Rg=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,Dg=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,Pg=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,Lg=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,Fg=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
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
#endif`,Ig=`float getShadowMask() {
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
}`,Ug=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,Ng=`#ifdef USE_SKINNING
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
#endif`,Bg=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,Og=`#ifdef USE_SKINNING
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
#endif`,zg=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,kg=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,Hg=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,Vg=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,Gg=`#ifdef USE_TRANSMISSION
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
#endif`,Wg=`#ifdef USE_TRANSMISSION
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
#endif`,Xg=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,qg=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,Yg=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,$g=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`;const Zg=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,Jg=`uniform sampler2D t2D;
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
}`,Kg=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,jg=`#ifdef ENVMAP_TYPE_CUBE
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
}`,Qg=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,t0=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,e0=`#include <common>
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
}`,n0=`#if DEPTH_PACKING == 3200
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
}`,i0=`#define DISTANCE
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
}`,r0=`#define DISTANCE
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
}`,s0=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,a0=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,o0=`uniform float scale;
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
}`,l0=`uniform vec3 diffuse;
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
}`,c0=`#include <common>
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
}`,u0=`uniform vec3 diffuse;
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
}`,h0=`#define LAMBERT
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
}`,f0=`#define LAMBERT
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
}`,d0=`#define MATCAP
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
}`,p0=`#define MATCAP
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
}`,m0=`#define NORMAL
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
}`,g0=`#define NORMAL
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
}`,_0=`#define PHONG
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
}`,v0=`#define PHONG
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
}`,x0=`#define STANDARD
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
}`,y0=`#define STANDARD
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
}`,M0=`#define TOON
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
}`,S0=`#define TOON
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
}`,E0=`uniform float size;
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
}`,A0=`uniform vec3 diffuse;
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
}`,T0=`#include <common>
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
}`,b0=`uniform vec3 color;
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
}`,w0=`uniform float rotation;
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
}`,C0=`uniform vec3 diffuse;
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
}`,kt={alphahash_fragment:Jp,alphahash_pars_fragment:Kp,alphamap_fragment:jp,alphamap_pars_fragment:Qp,alphatest_fragment:tm,alphatest_pars_fragment:em,aomap_fragment:nm,aomap_pars_fragment:im,batching_pars_vertex:rm,batching_vertex:sm,begin_vertex:am,beginnormal_vertex:om,bsdfs:lm,iridescence_fragment:cm,bumpmap_pars_fragment:um,clipping_planes_fragment:hm,clipping_planes_pars_fragment:fm,clipping_planes_pars_vertex:dm,clipping_planes_vertex:pm,color_fragment:mm,color_pars_fragment:gm,color_pars_vertex:_m,color_vertex:vm,common:xm,cube_uv_reflection_fragment:ym,defaultnormal_vertex:Mm,displacementmap_pars_vertex:Sm,displacementmap_vertex:Em,emissivemap_fragment:Am,emissivemap_pars_fragment:Tm,colorspace_fragment:bm,colorspace_pars_fragment:wm,envmap_fragment:Cm,envmap_common_pars_fragment:Rm,envmap_pars_fragment:Dm,envmap_pars_vertex:Pm,envmap_physical_pars_fragment:Vm,envmap_vertex:Lm,fog_vertex:Fm,fog_pars_vertex:Im,fog_fragment:Um,fog_pars_fragment:Nm,gradientmap_pars_fragment:Bm,lightmap_pars_fragment:Om,lights_lambert_fragment:zm,lights_lambert_pars_fragment:km,lights_pars_begin:Hm,lights_toon_fragment:Gm,lights_toon_pars_fragment:Wm,lights_phong_fragment:Xm,lights_phong_pars_fragment:qm,lights_physical_fragment:Ym,lights_physical_pars_fragment:$m,lights_fragment_begin:Zm,lights_fragment_maps:Jm,lights_fragment_end:Km,logdepthbuf_fragment:jm,logdepthbuf_pars_fragment:Qm,logdepthbuf_pars_vertex:tg,logdepthbuf_vertex:eg,map_fragment:ng,map_pars_fragment:ig,map_particle_fragment:rg,map_particle_pars_fragment:sg,metalnessmap_fragment:ag,metalnessmap_pars_fragment:og,morphinstance_vertex:lg,morphcolor_vertex:cg,morphnormal_vertex:ug,morphtarget_pars_vertex:hg,morphtarget_vertex:fg,normal_fragment_begin:dg,normal_fragment_maps:pg,normal_pars_fragment:mg,normal_pars_vertex:gg,normal_vertex:_g,normalmap_pars_fragment:vg,clearcoat_normal_fragment_begin:xg,clearcoat_normal_fragment_maps:yg,clearcoat_pars_fragment:Mg,iridescence_pars_fragment:Sg,opaque_fragment:Eg,packing:Ag,premultiplied_alpha_fragment:Tg,project_vertex:bg,dithering_fragment:wg,dithering_pars_fragment:Cg,roughnessmap_fragment:Rg,roughnessmap_pars_fragment:Dg,shadowmap_pars_fragment:Pg,shadowmap_pars_vertex:Lg,shadowmap_vertex:Fg,shadowmask_pars_fragment:Ig,skinbase_vertex:Ug,skinning_pars_vertex:Ng,skinning_vertex:Bg,skinnormal_vertex:Og,specularmap_fragment:zg,specularmap_pars_fragment:kg,tonemapping_fragment:Hg,tonemapping_pars_fragment:Vg,transmission_fragment:Gg,transmission_pars_fragment:Wg,uv_pars_fragment:Xg,uv_pars_vertex:qg,uv_vertex:Yg,worldpos_vertex:$g,background_vert:Zg,background_frag:Jg,backgroundCube_vert:Kg,backgroundCube_frag:jg,cube_vert:Qg,cube_frag:t0,depth_vert:e0,depth_frag:n0,distanceRGBA_vert:i0,distanceRGBA_frag:r0,equirect_vert:s0,equirect_frag:a0,linedashed_vert:o0,linedashed_frag:l0,meshbasic_vert:c0,meshbasic_frag:u0,meshlambert_vert:h0,meshlambert_frag:f0,meshmatcap_vert:d0,meshmatcap_frag:p0,meshnormal_vert:m0,meshnormal_frag:g0,meshphong_vert:_0,meshphong_frag:v0,meshphysical_vert:x0,meshphysical_frag:y0,meshtoon_vert:M0,meshtoon_frag:S0,points_vert:E0,points_frag:A0,shadow_vert:T0,shadow_frag:b0,sprite_vert:w0,sprite_frag:C0},ut={common:{diffuse:{value:new ee(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Ot},alphaMap:{value:null},alphaMapTransform:{value:new Ot},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Ot}},envmap:{envMap:{value:null},envMapRotation:{value:new Ot},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Ot}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Ot}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Ot},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Ot},normalScale:{value:new Mt(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Ot},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Ot}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Ot}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Ot}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new ee(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new ee(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Ot},alphaTest:{value:0},uvTransform:{value:new Ot}},sprite:{diffuse:{value:new ee(16777215)},opacity:{value:1},center:{value:new Mt(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Ot},alphaMap:{value:null},alphaMapTransform:{value:new Ot},alphaTest:{value:0}}},yn={basic:{uniforms:Be([ut.common,ut.specularmap,ut.envmap,ut.aomap,ut.lightmap,ut.fog]),vertexShader:kt.meshbasic_vert,fragmentShader:kt.meshbasic_frag},lambert:{uniforms:Be([ut.common,ut.specularmap,ut.envmap,ut.aomap,ut.lightmap,ut.emissivemap,ut.bumpmap,ut.normalmap,ut.displacementmap,ut.fog,ut.lights,{emissive:{value:new ee(0)}}]),vertexShader:kt.meshlambert_vert,fragmentShader:kt.meshlambert_frag},phong:{uniforms:Be([ut.common,ut.specularmap,ut.envmap,ut.aomap,ut.lightmap,ut.emissivemap,ut.bumpmap,ut.normalmap,ut.displacementmap,ut.fog,ut.lights,{emissive:{value:new ee(0)},specular:{value:new ee(1118481)},shininess:{value:30}}]),vertexShader:kt.meshphong_vert,fragmentShader:kt.meshphong_frag},standard:{uniforms:Be([ut.common,ut.envmap,ut.aomap,ut.lightmap,ut.emissivemap,ut.bumpmap,ut.normalmap,ut.displacementmap,ut.roughnessmap,ut.metalnessmap,ut.fog,ut.lights,{emissive:{value:new ee(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:kt.meshphysical_vert,fragmentShader:kt.meshphysical_frag},toon:{uniforms:Be([ut.common,ut.aomap,ut.lightmap,ut.emissivemap,ut.bumpmap,ut.normalmap,ut.displacementmap,ut.gradientmap,ut.fog,ut.lights,{emissive:{value:new ee(0)}}]),vertexShader:kt.meshtoon_vert,fragmentShader:kt.meshtoon_frag},matcap:{uniforms:Be([ut.common,ut.bumpmap,ut.normalmap,ut.displacementmap,ut.fog,{matcap:{value:null}}]),vertexShader:kt.meshmatcap_vert,fragmentShader:kt.meshmatcap_frag},points:{uniforms:Be([ut.points,ut.fog]),vertexShader:kt.points_vert,fragmentShader:kt.points_frag},dashed:{uniforms:Be([ut.common,ut.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:kt.linedashed_vert,fragmentShader:kt.linedashed_frag},depth:{uniforms:Be([ut.common,ut.displacementmap]),vertexShader:kt.depth_vert,fragmentShader:kt.depth_frag},normal:{uniforms:Be([ut.common,ut.bumpmap,ut.normalmap,ut.displacementmap,{opacity:{value:1}}]),vertexShader:kt.meshnormal_vert,fragmentShader:kt.meshnormal_frag},sprite:{uniforms:Be([ut.sprite,ut.fog]),vertexShader:kt.sprite_vert,fragmentShader:kt.sprite_frag},background:{uniforms:{uvTransform:{value:new Ot},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:kt.background_vert,fragmentShader:kt.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Ot}},vertexShader:kt.backgroundCube_vert,fragmentShader:kt.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:kt.cube_vert,fragmentShader:kt.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:kt.equirect_vert,fragmentShader:kt.equirect_frag},distanceRGBA:{uniforms:Be([ut.common,ut.displacementmap,{referencePosition:{value:new I},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:kt.distanceRGBA_vert,fragmentShader:kt.distanceRGBA_frag},shadow:{uniforms:Be([ut.lights,ut.fog,{color:{value:new ee(0)},opacity:{value:1}}]),vertexShader:kt.shadow_vert,fragmentShader:kt.shadow_frag}};yn.physical={uniforms:Be([yn.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Ot},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Ot},clearcoatNormalScale:{value:new Mt(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Ot},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Ot},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Ot},sheen:{value:0},sheenColor:{value:new ee(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Ot},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Ot},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Ot},transmissionSamplerSize:{value:new Mt},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Ot},attenuationDistance:{value:0},attenuationColor:{value:new ee(0)},specularColor:{value:new ee(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Ot},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Ot},anisotropyVector:{value:new Mt},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Ot}}]),vertexShader:kt.meshphysical_vert,fragmentShader:kt.meshphysical_frag};const na={r:0,b:0,g:0},Si=new Wn,R0=new le;function D0(n,t,e,i,r,s,a){const o=new ee(0);let l=s===!0?0:1,c,u,f=null,h=0,p=null;function g(E){let M=E.isScene===!0?E.background:null;return M&&M.isTexture&&(M=(E.backgroundBlurriness>0?e:t).get(M)),M}function _(E){let M=!1;const D=g(E);D===null?d(o,l):D&&D.isColor&&(d(D,1),M=!0);const w=n.xr.getEnvironmentBlendMode();w==="additive"?i.buffers.color.setClear(0,0,0,1,a):w==="alpha-blend"&&i.buffers.color.setClear(0,0,0,0,a),(n.autoClear||M)&&(i.buffers.depth.setTest(!0),i.buffers.depth.setMask(!0),i.buffers.color.setMask(!0),n.clear(n.autoClearColor,n.autoClearDepth,n.autoClearStencil))}function m(E,M){const D=g(M);D&&(D.isCubeTexture||D.mapping===wa)?(u===void 0&&(u=new On(new ys(1,1,1),new ui({name:"BackgroundCubeMaterial",uniforms:Cr(yn.backgroundCube.uniforms),vertexShader:yn.backgroundCube.vertexShader,fragmentShader:yn.backgroundCube.fragmentShader,side:ke,depthTest:!1,depthWrite:!1,fog:!1})),u.geometry.deleteAttribute("normal"),u.geometry.deleteAttribute("uv"),u.onBeforeRender=function(w,S,C){this.matrixWorld.copyPosition(C.matrixWorld)},Object.defineProperty(u.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),r.update(u)),Si.copy(M.backgroundRotation),Si.x*=-1,Si.y*=-1,Si.z*=-1,D.isCubeTexture&&D.isRenderTargetTexture===!1&&(Si.y*=-1,Si.z*=-1),u.material.uniforms.envMap.value=D,u.material.uniforms.flipEnvMap.value=D.isCubeTexture&&D.isRenderTargetTexture===!1?-1:1,u.material.uniforms.backgroundBlurriness.value=M.backgroundBlurriness,u.material.uniforms.backgroundIntensity.value=M.backgroundIntensity,u.material.uniforms.backgroundRotation.value.setFromMatrix4(R0.makeRotationFromEuler(Si)),u.material.toneMapped=Qt.getTransfer(D.colorSpace)!==oe,(f!==D||h!==D.version||p!==n.toneMapping)&&(u.material.needsUpdate=!0,f=D,h=D.version,p=n.toneMapping),u.layers.enableAll(),E.unshift(u,u.geometry,u.material,0,0,null)):D&&D.isTexture&&(c===void 0&&(c=new On(new Da(2,2),new ui({name:"BackgroundMaterial",uniforms:Cr(yn.background.uniforms),vertexShader:yn.background.vertexShader,fragmentShader:yn.background.fragmentShader,side:ci,depthTest:!1,depthWrite:!1,fog:!1})),c.geometry.deleteAttribute("normal"),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),r.update(c)),c.material.uniforms.t2D.value=D,c.material.uniforms.backgroundIntensity.value=M.backgroundIntensity,c.material.toneMapped=Qt.getTransfer(D.colorSpace)!==oe,D.matrixAutoUpdate===!0&&D.updateMatrix(),c.material.uniforms.uvTransform.value.copy(D.matrix),(f!==D||h!==D.version||p!==n.toneMapping)&&(c.material.needsUpdate=!0,f=D,h=D.version,p=n.toneMapping),c.layers.enableAll(),E.unshift(c,c.geometry,c.material,0,0,null))}function d(E,M){E.getRGB(na,hh(n)),i.buffers.color.setClear(na.r,na.g,na.b,M,a)}function T(){u!==void 0&&(u.geometry.dispose(),u.material.dispose()),c!==void 0&&(c.geometry.dispose(),c.material.dispose())}return{getClearColor:function(){return o},setClearColor:function(E,M=1){o.set(E),l=M,d(o,l)},getClearAlpha:function(){return l},setClearAlpha:function(E){l=E,d(o,l)},render:_,addToRenderList:m,dispose:T}}function P0(n,t){const e=n.getParameter(n.MAX_VERTEX_ATTRIBS),i={},r=h(null);let s=r,a=!1;function o(v,R,U,N,G){let K=!1;const X=f(N,U,R);s!==X&&(s=X,c(s.object)),K=p(v,N,U,G),K&&g(v,N,U,G),G!==null&&t.update(G,n.ELEMENT_ARRAY_BUFFER),(K||a)&&(a=!1,M(v,R,U,N),G!==null&&n.bindBuffer(n.ELEMENT_ARRAY_BUFFER,t.get(G).buffer))}function l(){return n.createVertexArray()}function c(v){return n.bindVertexArray(v)}function u(v){return n.deleteVertexArray(v)}function f(v,R,U){const N=U.wireframe===!0;let G=i[v.id];G===void 0&&(G={},i[v.id]=G);let K=G[R.id];K===void 0&&(K={},G[R.id]=K);let X=K[N];return X===void 0&&(X=h(l()),K[N]=X),X}function h(v){const R=[],U=[],N=[];for(let G=0;G<e;G++)R[G]=0,U[G]=0,N[G]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:R,enabledAttributes:U,attributeDivisors:N,object:v,attributes:{},index:null}}function p(v,R,U,N){const G=s.attributes,K=R.attributes;let X=0;const j=U.getAttributes();for(const k in j)if(j[k].location>=0){const ot=G[k];let gt=K[k];if(gt===void 0&&(k==="instanceMatrix"&&v.instanceMatrix&&(gt=v.instanceMatrix),k==="instanceColor"&&v.instanceColor&&(gt=v.instanceColor)),ot===void 0||ot.attribute!==gt||gt&&ot.data!==gt.data)return!0;X++}return s.attributesNum!==X||s.index!==N}function g(v,R,U,N){const G={},K=R.attributes;let X=0;const j=U.getAttributes();for(const k in j)if(j[k].location>=0){let ot=K[k];ot===void 0&&(k==="instanceMatrix"&&v.instanceMatrix&&(ot=v.instanceMatrix),k==="instanceColor"&&v.instanceColor&&(ot=v.instanceColor));const gt={};gt.attribute=ot,ot&&ot.data&&(gt.data=ot.data),G[k]=gt,X++}s.attributes=G,s.attributesNum=X,s.index=N}function _(){const v=s.newAttributes;for(let R=0,U=v.length;R<U;R++)v[R]=0}function m(v){d(v,0)}function d(v,R){const U=s.newAttributes,N=s.enabledAttributes,G=s.attributeDivisors;U[v]=1,N[v]===0&&(n.enableVertexAttribArray(v),N[v]=1),G[v]!==R&&(n.vertexAttribDivisor(v,R),G[v]=R)}function T(){const v=s.newAttributes,R=s.enabledAttributes;for(let U=0,N=R.length;U<N;U++)R[U]!==v[U]&&(n.disableVertexAttribArray(U),R[U]=0)}function E(v,R,U,N,G,K,X){X===!0?n.vertexAttribIPointer(v,R,U,G,K):n.vertexAttribPointer(v,R,U,N,G,K)}function M(v,R,U,N){_();const G=N.attributes,K=U.getAttributes(),X=R.defaultAttributeValues;for(const j in K){const k=K[j];if(k.location>=0){let nt=G[j];if(nt===void 0&&(j==="instanceMatrix"&&v.instanceMatrix&&(nt=v.instanceMatrix),j==="instanceColor"&&v.instanceColor&&(nt=v.instanceColor)),nt!==void 0){const ot=nt.normalized,gt=nt.itemSize,wt=t.get(nt);if(wt===void 0)continue;const $t=wt.buffer,J=wt.type,it=wt.bytesPerElement,mt=J===n.INT||J===n.UNSIGNED_INT||nt.gpuType===Pl;if(nt.isInterleavedBufferAttribute){const lt=nt.data,q=lt.stride,Z=nt.offset;if(lt.isInstancedInterleavedBuffer){for(let at=0;at<k.locationSize;at++)d(k.location+at,lt.meshPerAttribute);v.isInstancedMesh!==!0&&N._maxInstanceCount===void 0&&(N._maxInstanceCount=lt.meshPerAttribute*lt.count)}else for(let at=0;at<k.locationSize;at++)m(k.location+at);n.bindBuffer(n.ARRAY_BUFFER,$t);for(let at=0;at<k.locationSize;at++)E(k.location+at,gt/k.locationSize,J,ot,q*it,(Z+gt/k.locationSize*at)*it,mt)}else{if(nt.isInstancedBufferAttribute){for(let lt=0;lt<k.locationSize;lt++)d(k.location+lt,nt.meshPerAttribute);v.isInstancedMesh!==!0&&N._maxInstanceCount===void 0&&(N._maxInstanceCount=nt.meshPerAttribute*nt.count)}else for(let lt=0;lt<k.locationSize;lt++)m(k.location+lt);n.bindBuffer(n.ARRAY_BUFFER,$t);for(let lt=0;lt<k.locationSize;lt++)E(k.location+lt,gt/k.locationSize,J,ot,gt*it,gt/k.locationSize*lt*it,mt)}}else if(X!==void 0){const ot=X[j];if(ot!==void 0)switch(ot.length){case 2:n.vertexAttrib2fv(k.location,ot);break;case 3:n.vertexAttrib3fv(k.location,ot);break;case 4:n.vertexAttrib4fv(k.location,ot);break;default:n.vertexAttrib1fv(k.location,ot)}}}}T()}function D(){C();for(const v in i){const R=i[v];for(const U in R){const N=R[U];for(const G in N)u(N[G].object),delete N[G];delete R[U]}delete i[v]}}function w(v){if(i[v.id]===void 0)return;const R=i[v.id];for(const U in R){const N=R[U];for(const G in N)u(N[G].object),delete N[G];delete R[U]}delete i[v.id]}function S(v){for(const R in i){const U=i[R];if(U[v.id]===void 0)continue;const N=U[v.id];for(const G in N)u(N[G].object),delete N[G];delete U[v.id]}}function C(){x(),a=!0,s!==r&&(s=r,c(s.object))}function x(){r.geometry=null,r.program=null,r.wireframe=!1}return{setup:o,reset:C,resetDefaultState:x,dispose:D,releaseStatesOfGeometry:w,releaseStatesOfProgram:S,initAttributes:_,enableAttribute:m,disableUnusedAttributes:T}}function L0(n,t,e){let i;function r(c){i=c}function s(c,u){n.drawArrays(i,c,u),e.update(u,i,1)}function a(c,u,f){f!==0&&(n.drawArraysInstanced(i,c,u,f),e.update(u,i,f))}function o(c,u,f){if(f===0)return;t.get("WEBGL_multi_draw").multiDrawArraysWEBGL(i,c,0,u,0,f);let p=0;for(let g=0;g<f;g++)p+=u[g];e.update(p,i,1)}function l(c,u,f,h){if(f===0)return;const p=t.get("WEBGL_multi_draw");if(p===null)for(let g=0;g<c.length;g++)a(c[g],u[g],h[g]);else{p.multiDrawArraysInstancedWEBGL(i,c,0,u,0,h,0,f);let g=0;for(let _=0;_<f;_++)g+=u[_]*h[_];e.update(g,i,1)}}this.setMode=r,this.render=s,this.renderInstances=a,this.renderMultiDraw=o,this.renderMultiDrawInstances=l}function F0(n,t,e,i){let r;function s(){if(r!==void 0)return r;if(t.has("EXT_texture_filter_anisotropic")===!0){const S=t.get("EXT_texture_filter_anisotropic");r=n.getParameter(S.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else r=0;return r}function a(S){return!(S!==pn&&i.convert(S)!==n.getParameter(n.IMPLEMENTATION_COLOR_READ_FORMAT))}function o(S){const C=S===gs&&(t.has("EXT_color_buffer_half_float")||t.has("EXT_color_buffer_float"));return!(S!==Gn&&i.convert(S)!==n.getParameter(n.IMPLEMENTATION_COLOR_READ_TYPE)&&S!==Nn&&!C)}function l(S){if(S==="highp"){if(n.getShaderPrecisionFormat(n.VERTEX_SHADER,n.HIGH_FLOAT).precision>0&&n.getShaderPrecisionFormat(n.FRAGMENT_SHADER,n.HIGH_FLOAT).precision>0)return"highp";S="mediump"}return S==="mediump"&&n.getShaderPrecisionFormat(n.VERTEX_SHADER,n.MEDIUM_FLOAT).precision>0&&n.getShaderPrecisionFormat(n.FRAGMENT_SHADER,n.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=e.precision!==void 0?e.precision:"highp";const u=l(c);u!==c&&(console.warn("THREE.WebGLRenderer:",c,"not supported, using",u,"instead."),c=u);const f=e.logarithmicDepthBuffer===!0,h=e.reverseDepthBuffer===!0&&t.has("EXT_clip_control"),p=n.getParameter(n.MAX_TEXTURE_IMAGE_UNITS),g=n.getParameter(n.MAX_VERTEX_TEXTURE_IMAGE_UNITS),_=n.getParameter(n.MAX_TEXTURE_SIZE),m=n.getParameter(n.MAX_CUBE_MAP_TEXTURE_SIZE),d=n.getParameter(n.MAX_VERTEX_ATTRIBS),T=n.getParameter(n.MAX_VERTEX_UNIFORM_VECTORS),E=n.getParameter(n.MAX_VARYING_VECTORS),M=n.getParameter(n.MAX_FRAGMENT_UNIFORM_VECTORS),D=g>0,w=n.getParameter(n.MAX_SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:s,getMaxPrecision:l,textureFormatReadable:a,textureTypeReadable:o,precision:c,logarithmicDepthBuffer:f,reverseDepthBuffer:h,maxTextures:p,maxVertexTextures:g,maxTextureSize:_,maxCubemapSize:m,maxAttributes:d,maxVertexUniforms:T,maxVaryings:E,maxFragmentUniforms:M,vertexTextures:D,maxSamples:w}}function I0(n){const t=this;let e=null,i=0,r=!1,s=!1;const a=new Ai,o=new Ot,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(f,h){const p=f.length!==0||h||i!==0||r;return r=h,i=f.length,p},this.beginShadows=function(){s=!0,u(null)},this.endShadows=function(){s=!1},this.setGlobalState=function(f,h){e=u(f,h,0)},this.setState=function(f,h,p){const g=f.clippingPlanes,_=f.clipIntersection,m=f.clipShadows,d=n.get(f);if(!r||g===null||g.length===0||s&&!m)s?u(null):c();else{const T=s?0:i,E=T*4;let M=d.clippingState||null;l.value=M,M=u(g,h,E,p);for(let D=0;D!==E;++D)M[D]=e[D];d.clippingState=M,this.numIntersection=_?this.numPlanes:0,this.numPlanes+=T}};function c(){l.value!==e&&(l.value=e,l.needsUpdate=i>0),t.numPlanes=i,t.numIntersection=0}function u(f,h,p,g){const _=f!==null?f.length:0;let m=null;if(_!==0){if(m=l.value,g!==!0||m===null){const d=p+_*4,T=h.matrixWorldInverse;o.getNormalMatrix(T),(m===null||m.length<d)&&(m=new Float32Array(d));for(let E=0,M=p;E!==_;++E,M+=4)a.copy(f[E]).applyMatrix4(T,o),a.normal.toArray(m,M),m[M+3]=a.constant}l.value=m,l.needsUpdate=!0}return t.numPlanes=_,t.numIntersection=0,m}}function U0(n){let t=new WeakMap;function e(a,o){return o===Lo?a.mapping=Er:o===Fo&&(a.mapping=Ar),a}function i(a){if(a&&a.isTexture){const o=a.mapping;if(o===Lo||o===Fo)if(t.has(a)){const l=t.get(a).texture;return e(l,a.mapping)}else{const l=a.image;if(l&&l.height>0){const c=new rp(l.height);return c.fromEquirectangularTexture(n,a),t.set(a,c),a.addEventListener("dispose",r),e(c.texture,a.mapping)}else return null}}return a}function r(a){const o=a.target;o.removeEventListener("dispose",r);const l=t.get(o);l!==void 0&&(t.delete(o),l.dispose())}function s(){t=new WeakMap}return{get:i,dispose:s}}const fr=4,iu=[.125,.215,.35,.446,.526,.582],wi=20,ho=new qp,ru=new ee;let fo=null,po=0,mo=0,go=!1;const Ti=(1+Math.sqrt(5))/2,or=1/Ti,su=[new I(-Ti,or,0),new I(Ti,or,0),new I(-or,0,Ti),new I(or,0,Ti),new I(0,Ti,-or),new I(0,Ti,or),new I(-1,1,-1),new I(1,1,-1),new I(-1,1,1),new I(1,1,1)];class au{constructor(t){this._renderer=t,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(t,e=0,i=.1,r=100){fo=this._renderer.getRenderTarget(),po=this._renderer.getActiveCubeFace(),mo=this._renderer.getActiveMipmapLevel(),go=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(256);const s=this._allocateTargets();return s.depthBuffer=!0,this._sceneToCubeUV(t,i,r,s),e>0&&this._blur(s,0,0,e),this._applyPMREM(s),this._cleanup(s),s}fromEquirectangular(t,e=null){return this._fromTexture(t,e)}fromCubemap(t,e=null){return this._fromTexture(t,e)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=cu(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=lu(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(t){this._lodMax=Math.floor(Math.log2(t)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let t=0;t<this._lodPlanes.length;t++)this._lodPlanes[t].dispose()}_cleanup(t){this._renderer.setRenderTarget(fo,po,mo),this._renderer.xr.enabled=go,t.scissorTest=!1,ia(t,0,0,t.width,t.height)}_fromTexture(t,e){t.mapping===Er||t.mapping===Ar?this._setSize(t.image.length===0?16:t.image[0].width||t.image[0].image.width):this._setSize(t.image.width/4),fo=this._renderer.getRenderTarget(),po=this._renderer.getActiveCubeFace(),mo=this._renderer.getActiveMipmapLevel(),go=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;const i=e||this._allocateTargets();return this._textureToCubeUV(t,i),this._applyPMREM(i),this._cleanup(i),i}_allocateTargets(){const t=3*Math.max(this._cubeSize,112),e=4*this._cubeSize,i={magFilter:Mn,minFilter:Mn,generateMipmaps:!1,type:gs,format:pn,colorSpace:wr,depthBuffer:!1},r=ou(t,e,i);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==t||this._pingPongRenderTarget.height!==e){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=ou(t,e,i);const{_lodMax:s}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=N0(s)),this._blurMaterial=B0(s,t,e)}return r}_compileMaterial(t){const e=new On(this._lodPlanes[0],t);this._renderer.compile(e,ho)}_sceneToCubeUV(t,e,i,r){const o=new hn(90,1,e,i),l=[1,-1,1,1,1,1],c=[1,1,1,-1,-1,-1],u=this._renderer,f=u.autoClear,h=u.toneMapping;u.getClearColor(ru),u.toneMapping=ai,u.autoClear=!1;const p=new lh({name:"PMREM.Background",side:ke,depthWrite:!1,depthTest:!1}),g=new On(new ys,p);let _=!1;const m=t.background;m?m.isColor&&(p.color.copy(m),t.background=null,_=!0):(p.color.copy(ru),_=!0);for(let d=0;d<6;d++){const T=d%3;T===0?(o.up.set(0,l[d],0),o.lookAt(c[d],0,0)):T===1?(o.up.set(0,0,l[d]),o.lookAt(0,c[d],0)):(o.up.set(0,l[d],0),o.lookAt(0,0,c[d]));const E=this._cubeSize;ia(r,T*E,d>2?E:0,E,E),u.setRenderTarget(r),_&&u.render(g,o),u.render(t,o)}g.geometry.dispose(),g.material.dispose(),u.toneMapping=h,u.autoClear=f,t.background=m}_textureToCubeUV(t,e){const i=this._renderer,r=t.mapping===Er||t.mapping===Ar;r?(this._cubemapMaterial===null&&(this._cubemapMaterial=cu()),this._cubemapMaterial.uniforms.flipEnvMap.value=t.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=lu());const s=r?this._cubemapMaterial:this._equirectMaterial,a=new On(this._lodPlanes[0],s),o=s.uniforms;o.envMap.value=t;const l=this._cubeSize;ia(e,0,0,3*l,2*l),i.setRenderTarget(e),i.render(a,ho)}_applyPMREM(t){const e=this._renderer,i=e.autoClear;e.autoClear=!1;const r=this._lodPlanes.length;for(let s=1;s<r;s++){const a=Math.sqrt(this._sigmas[s]*this._sigmas[s]-this._sigmas[s-1]*this._sigmas[s-1]),o=su[(r-s-1)%su.length];this._blur(t,s-1,s,a,o)}e.autoClear=i}_blur(t,e,i,r,s){const a=this._pingPongRenderTarget;this._halfBlur(t,a,e,i,r,"latitudinal",s),this._halfBlur(a,t,i,i,r,"longitudinal",s)}_halfBlur(t,e,i,r,s,a,o){const l=this._renderer,c=this._blurMaterial;a!=="latitudinal"&&a!=="longitudinal"&&console.error("blur direction must be either latitudinal or longitudinal!");const u=3,f=new On(this._lodPlanes[r],c),h=c.uniforms,p=this._sizeLods[i]-1,g=isFinite(s)?Math.PI/(2*p):2*Math.PI/(2*wi-1),_=s/g,m=isFinite(s)?1+Math.floor(u*_):wi;m>wi&&console.warn(`sigmaRadians, ${s}, is too large and will clip, as it requested ${m} samples when the maximum is set to ${wi}`);const d=[];let T=0;for(let S=0;S<wi;++S){const C=S/_,x=Math.exp(-C*C/2);d.push(x),S===0?T+=x:S<m&&(T+=2*x)}for(let S=0;S<d.length;S++)d[S]=d[S]/T;h.envMap.value=t.texture,h.samples.value=m,h.weights.value=d,h.latitudinal.value=a==="latitudinal",o&&(h.poleAxis.value=o);const{_lodMax:E}=this;h.dTheta.value=g,h.mipInt.value=E-i;const M=this._sizeLods[r],D=3*M*(r>E-fr?r-E+fr:0),w=4*(this._cubeSize-M);ia(e,D,w,3*M,2*M),l.setRenderTarget(e),l.render(f,ho)}}function N0(n){const t=[],e=[],i=[];let r=n;const s=n-fr+1+iu.length;for(let a=0;a<s;a++){const o=Math.pow(2,r);e.push(o);let l=1/o;a>n-fr?l=iu[a-n+fr-1]:a===0&&(l=0),i.push(l);const c=1/(o-2),u=-c,f=1+c,h=[u,u,f,u,f,f,u,u,f,f,u,f],p=6,g=6,_=3,m=2,d=1,T=new Float32Array(_*g*p),E=new Float32Array(m*g*p),M=new Float32Array(d*g*p);for(let w=0;w<p;w++){const S=w%3*2/3-1,C=w>2?0:-1,x=[S,C,0,S+2/3,C,0,S+2/3,C+1,0,S,C,0,S+2/3,C+1,0,S,C+1,0];T.set(x,_*g*w),E.set(h,m*g*w);const v=[w,w,w,w,w,w];M.set(v,d*g*w)}const D=new Ke;D.setAttribute("position",new gn(T,_)),D.setAttribute("uv",new gn(E,m)),D.setAttribute("faceIndex",new gn(M,d)),t.push(D),r>fr&&r--}return{lodPlanes:t,sizeLods:e,sigmas:i}}function ou(n,t,e){const i=new Bi(n,t,e);return i.texture.mapping=wa,i.texture.name="PMREM.cubeUv",i.scissorTest=!0,i}function ia(n,t,e,i,r){n.viewport.set(t,e,i,r),n.scissor.set(t,e,i,r)}function B0(n,t,e){const i=new Float32Array(wi),r=new I(0,1,0);return new ui({name:"SphericalGaussianBlur",defines:{n:wi,CUBEUV_TEXEL_WIDTH:1/t,CUBEUV_TEXEL_HEIGHT:1/e,CUBEUV_MAX_MIP:`${n}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:i},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:r}},vertexShader:Hl(),fragmentShader:`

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
		`,blending:si,depthTest:!1,depthWrite:!1})}function lu(){return new ui({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:Hl(),fragmentShader:`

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
		`,blending:si,depthTest:!1,depthWrite:!1})}function cu(){return new ui({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:Hl(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:si,depthTest:!1,depthWrite:!1})}function Hl(){return`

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
	`}function O0(n){let t=new WeakMap,e=null;function i(o){if(o&&o.isTexture){const l=o.mapping,c=l===Lo||l===Fo,u=l===Er||l===Ar;if(c||u){let f=t.get(o);const h=f!==void 0?f.texture.pmremVersion:0;if(o.isRenderTargetTexture&&o.pmremVersion!==h)return e===null&&(e=new au(n)),f=c?e.fromEquirectangular(o,f):e.fromCubemap(o,f),f.texture.pmremVersion=o.pmremVersion,t.set(o,f),f.texture;if(f!==void 0)return f.texture;{const p=o.image;return c&&p&&p.height>0||u&&p&&r(p)?(e===null&&(e=new au(n)),f=c?e.fromEquirectangular(o):e.fromCubemap(o),f.texture.pmremVersion=o.pmremVersion,t.set(o,f),o.addEventListener("dispose",s),f.texture):null}}}return o}function r(o){let l=0;const c=6;for(let u=0;u<c;u++)o[u]!==void 0&&l++;return l===c}function s(o){const l=o.target;l.removeEventListener("dispose",s);const c=t.get(l);c!==void 0&&(t.delete(l),c.dispose())}function a(){t=new WeakMap,e!==null&&(e.dispose(),e=null)}return{get:i,dispose:a}}function z0(n){const t={};function e(i){if(t[i]!==void 0)return t[i];let r;switch(i){case"WEBGL_depth_texture":r=n.getExtension("WEBGL_depth_texture")||n.getExtension("MOZ_WEBGL_depth_texture")||n.getExtension("WEBKIT_WEBGL_depth_texture");break;case"EXT_texture_filter_anisotropic":r=n.getExtension("EXT_texture_filter_anisotropic")||n.getExtension("MOZ_EXT_texture_filter_anisotropic")||n.getExtension("WEBKIT_EXT_texture_filter_anisotropic");break;case"WEBGL_compressed_texture_s3tc":r=n.getExtension("WEBGL_compressed_texture_s3tc")||n.getExtension("MOZ_WEBGL_compressed_texture_s3tc")||n.getExtension("WEBKIT_WEBGL_compressed_texture_s3tc");break;case"WEBGL_compressed_texture_pvrtc":r=n.getExtension("WEBGL_compressed_texture_pvrtc")||n.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc");break;default:r=n.getExtension(i)}return t[i]=r,r}return{has:function(i){return e(i)!==null},init:function(){e("EXT_color_buffer_float"),e("WEBGL_clip_cull_distance"),e("OES_texture_float_linear"),e("EXT_color_buffer_half_float"),e("WEBGL_multisampled_render_to_texture"),e("WEBGL_render_shared_exponent")},get:function(i){const r=e(i);return r===null&&lr("THREE.WebGLRenderer: "+i+" extension not supported."),r}}}function k0(n,t,e,i){const r={},s=new WeakMap;function a(f){const h=f.target;h.index!==null&&t.remove(h.index);for(const g in h.attributes)t.remove(h.attributes[g]);h.removeEventListener("dispose",a),delete r[h.id];const p=s.get(h);p&&(t.remove(p),s.delete(h)),i.releaseStatesOfGeometry(h),h.isInstancedBufferGeometry===!0&&delete h._maxInstanceCount,e.memory.geometries--}function o(f,h){return r[h.id]===!0||(h.addEventListener("dispose",a),r[h.id]=!0,e.memory.geometries++),h}function l(f){const h=f.attributes;for(const p in h)t.update(h[p],n.ARRAY_BUFFER)}function c(f){const h=[],p=f.index,g=f.attributes.position;let _=0;if(p!==null){const T=p.array;_=p.version;for(let E=0,M=T.length;E<M;E+=3){const D=T[E+0],w=T[E+1],S=T[E+2];h.push(D,w,w,S,S,D)}}else if(g!==void 0){const T=g.array;_=g.version;for(let E=0,M=T.length/3-1;E<M;E+=3){const D=E+0,w=E+1,S=E+2;h.push(D,w,w,S,S,D)}}else return;const m=new(rh(h)?uh:ch)(h,1);m.version=_;const d=s.get(f);d&&t.remove(d),s.set(f,m)}function u(f){const h=s.get(f);if(h){const p=f.index;p!==null&&h.version<p.version&&c(f)}else c(f);return s.get(f)}return{get:o,update:l,getWireframeAttribute:u}}function H0(n,t,e){let i;function r(h){i=h}let s,a;function o(h){s=h.type,a=h.bytesPerElement}function l(h,p){n.drawElements(i,p,s,h*a),e.update(p,i,1)}function c(h,p,g){g!==0&&(n.drawElementsInstanced(i,p,s,h*a,g),e.update(p,i,g))}function u(h,p,g){if(g===0)return;t.get("WEBGL_multi_draw").multiDrawElementsWEBGL(i,p,0,s,h,0,g);let m=0;for(let d=0;d<g;d++)m+=p[d];e.update(m,i,1)}function f(h,p,g,_){if(g===0)return;const m=t.get("WEBGL_multi_draw");if(m===null)for(let d=0;d<h.length;d++)c(h[d]/a,p[d],_[d]);else{m.multiDrawElementsInstancedWEBGL(i,p,0,s,h,0,_,0,g);let d=0;for(let T=0;T<g;T++)d+=p[T]*_[T];e.update(d,i,1)}}this.setMode=r,this.setIndex=o,this.render=l,this.renderInstances=c,this.renderMultiDraw=u,this.renderMultiDrawInstances=f}function V0(n){const t={geometries:0,textures:0},e={frame:0,calls:0,triangles:0,points:0,lines:0};function i(s,a,o){switch(e.calls++,a){case n.TRIANGLES:e.triangles+=o*(s/3);break;case n.LINES:e.lines+=o*(s/2);break;case n.LINE_STRIP:e.lines+=o*(s-1);break;case n.LINE_LOOP:e.lines+=o*s;break;case n.POINTS:e.points+=o*s;break;default:console.error("THREE.WebGLInfo: Unknown draw mode:",a);break}}function r(){e.calls=0,e.triangles=0,e.points=0,e.lines=0}return{memory:t,render:e,programs:null,autoReset:!0,reset:r,update:i}}function G0(n,t,e){const i=new WeakMap,r=new he;function s(a,o,l){const c=a.morphTargetInfluences,u=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,f=u!==void 0?u.length:0;let h=i.get(o);if(h===void 0||h.count!==f){let x=function(){S.dispose(),i.delete(o),o.removeEventListener("dispose",x)};h!==void 0&&h.texture.dispose();const p=o.morphAttributes.position!==void 0,g=o.morphAttributes.normal!==void 0,_=o.morphAttributes.color!==void 0,m=o.morphAttributes.position||[],d=o.morphAttributes.normal||[],T=o.morphAttributes.color||[];let E=0;p===!0&&(E=1),g===!0&&(E=2),_===!0&&(E=3);let M=o.attributes.position.count*E,D=1;M>t.maxTextureSize&&(D=Math.ceil(M/t.maxTextureSize),M=t.maxTextureSize);const w=new Float32Array(M*D*4*f),S=new ah(w,M,D,f);S.type=Nn,S.needsUpdate=!0;const C=E*4;for(let v=0;v<f;v++){const R=m[v],U=d[v],N=T[v],G=M*D*4*v;for(let K=0;K<R.count;K++){const X=K*C;p===!0&&(r.fromBufferAttribute(R,K),w[G+X+0]=r.x,w[G+X+1]=r.y,w[G+X+2]=r.z,w[G+X+3]=0),g===!0&&(r.fromBufferAttribute(U,K),w[G+X+4]=r.x,w[G+X+5]=r.y,w[G+X+6]=r.z,w[G+X+7]=0),_===!0&&(r.fromBufferAttribute(N,K),w[G+X+8]=r.x,w[G+X+9]=r.y,w[G+X+10]=r.z,w[G+X+11]=N.itemSize===4?r.w:1)}}h={count:f,texture:S,size:new Mt(M,D)},i.set(o,h),o.addEventListener("dispose",x)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)l.getUniforms().setValue(n,"morphTexture",a.morphTexture,e);else{let p=0;for(let _=0;_<c.length;_++)p+=c[_];const g=o.morphTargetsRelative?1:1-p;l.getUniforms().setValue(n,"morphTargetBaseInfluence",g),l.getUniforms().setValue(n,"morphTargetInfluences",c)}l.getUniforms().setValue(n,"morphTargetsTexture",h.texture,e),l.getUniforms().setValue(n,"morphTargetsTextureSize",h.size)}return{update:s}}function W0(n,t,e,i){let r=new WeakMap;function s(l){const c=i.render.frame,u=l.geometry,f=t.get(l,u);if(r.get(f)!==c&&(t.update(f),r.set(f,c)),l.isInstancedMesh&&(l.hasEventListener("dispose",o)===!1&&l.addEventListener("dispose",o),r.get(l)!==c&&(e.update(l.instanceMatrix,n.ARRAY_BUFFER),l.instanceColor!==null&&e.update(l.instanceColor,n.ARRAY_BUFFER),r.set(l,c))),l.isSkinnedMesh){const h=l.skeleton;r.get(h)!==c&&(h.update(),r.set(h,c))}return f}function a(){r=new WeakMap}function o(l){const c=l.target;c.removeEventListener("dispose",o),e.remove(c.instanceMatrix),c.instanceColor!==null&&e.remove(c.instanceColor)}return{update:s,dispose:a}}const Rh=new be,uu=new xh(1,1),Dh=new ah,Ph=new Vd,Lh=new dh,hu=[],fu=[],du=new Float32Array(16),pu=new Float32Array(9),mu=new Float32Array(4);function Pr(n,t,e){const i=n[0];if(i<=0||i>0)return n;const r=t*e;let s=hu[r];if(s===void 0&&(s=new Float32Array(r),hu[r]=s),t!==0){i.toArray(s,0);for(let a=1,o=0;a!==t;++a)o+=e,n[a].toArray(s,o)}return s}function Me(n,t){if(n.length!==t.length)return!1;for(let e=0,i=n.length;e<i;e++)if(n[e]!==t[e])return!1;return!0}function Se(n,t){for(let e=0,i=t.length;e<i;e++)n[e]=t[e]}function La(n,t){let e=fu[t];e===void 0&&(e=new Int32Array(t),fu[t]=e);for(let i=0;i!==t;++i)e[i]=n.allocateTextureUnit();return e}function X0(n,t){const e=this.cache;e[0]!==t&&(n.uniform1f(this.addr,t),e[0]=t)}function q0(n,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(n.uniform2f(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Me(e,t))return;n.uniform2fv(this.addr,t),Se(e,t)}}function Y0(n,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(n.uniform3f(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else if(t.r!==void 0)(e[0]!==t.r||e[1]!==t.g||e[2]!==t.b)&&(n.uniform3f(this.addr,t.r,t.g,t.b),e[0]=t.r,e[1]=t.g,e[2]=t.b);else{if(Me(e,t))return;n.uniform3fv(this.addr,t),Se(e,t)}}function $0(n,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(n.uniform4f(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Me(e,t))return;n.uniform4fv(this.addr,t),Se(e,t)}}function Z0(n,t){const e=this.cache,i=t.elements;if(i===void 0){if(Me(e,t))return;n.uniformMatrix2fv(this.addr,!1,t),Se(e,t)}else{if(Me(e,i))return;mu.set(i),n.uniformMatrix2fv(this.addr,!1,mu),Se(e,i)}}function J0(n,t){const e=this.cache,i=t.elements;if(i===void 0){if(Me(e,t))return;n.uniformMatrix3fv(this.addr,!1,t),Se(e,t)}else{if(Me(e,i))return;pu.set(i),n.uniformMatrix3fv(this.addr,!1,pu),Se(e,i)}}function K0(n,t){const e=this.cache,i=t.elements;if(i===void 0){if(Me(e,t))return;n.uniformMatrix4fv(this.addr,!1,t),Se(e,t)}else{if(Me(e,i))return;du.set(i),n.uniformMatrix4fv(this.addr,!1,du),Se(e,i)}}function j0(n,t){const e=this.cache;e[0]!==t&&(n.uniform1i(this.addr,t),e[0]=t)}function Q0(n,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(n.uniform2i(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Me(e,t))return;n.uniform2iv(this.addr,t),Se(e,t)}}function t_(n,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(n.uniform3i(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Me(e,t))return;n.uniform3iv(this.addr,t),Se(e,t)}}function e_(n,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(n.uniform4i(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Me(e,t))return;n.uniform4iv(this.addr,t),Se(e,t)}}function n_(n,t){const e=this.cache;e[0]!==t&&(n.uniform1ui(this.addr,t),e[0]=t)}function i_(n,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(n.uniform2ui(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Me(e,t))return;n.uniform2uiv(this.addr,t),Se(e,t)}}function r_(n,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(n.uniform3ui(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Me(e,t))return;n.uniform3uiv(this.addr,t),Se(e,t)}}function s_(n,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(n.uniform4ui(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Me(e,t))return;n.uniform4uiv(this.addr,t),Se(e,t)}}function a_(n,t,e){const i=this.cache,r=e.allocateTextureUnit();i[0]!==r&&(n.uniform1i(this.addr,r),i[0]=r);let s;this.type===n.SAMPLER_2D_SHADOW?(uu.compareFunction=ih,s=uu):s=Rh,e.setTexture2D(t||s,r)}function o_(n,t,e){const i=this.cache,r=e.allocateTextureUnit();i[0]!==r&&(n.uniform1i(this.addr,r),i[0]=r),e.setTexture3D(t||Ph,r)}function l_(n,t,e){const i=this.cache,r=e.allocateTextureUnit();i[0]!==r&&(n.uniform1i(this.addr,r),i[0]=r),e.setTextureCube(t||Lh,r)}function c_(n,t,e){const i=this.cache,r=e.allocateTextureUnit();i[0]!==r&&(n.uniform1i(this.addr,r),i[0]=r),e.setTexture2DArray(t||Dh,r)}function u_(n){switch(n){case 5126:return X0;case 35664:return q0;case 35665:return Y0;case 35666:return $0;case 35674:return Z0;case 35675:return J0;case 35676:return K0;case 5124:case 35670:return j0;case 35667:case 35671:return Q0;case 35668:case 35672:return t_;case 35669:case 35673:return e_;case 5125:return n_;case 36294:return i_;case 36295:return r_;case 36296:return s_;case 35678:case 36198:case 36298:case 36306:case 35682:return a_;case 35679:case 36299:case 36307:return o_;case 35680:case 36300:case 36308:case 36293:return l_;case 36289:case 36303:case 36311:case 36292:return c_}}function h_(n,t){n.uniform1fv(this.addr,t)}function f_(n,t){const e=Pr(t,this.size,2);n.uniform2fv(this.addr,e)}function d_(n,t){const e=Pr(t,this.size,3);n.uniform3fv(this.addr,e)}function p_(n,t){const e=Pr(t,this.size,4);n.uniform4fv(this.addr,e)}function m_(n,t){const e=Pr(t,this.size,4);n.uniformMatrix2fv(this.addr,!1,e)}function g_(n,t){const e=Pr(t,this.size,9);n.uniformMatrix3fv(this.addr,!1,e)}function __(n,t){const e=Pr(t,this.size,16);n.uniformMatrix4fv(this.addr,!1,e)}function v_(n,t){n.uniform1iv(this.addr,t)}function x_(n,t){n.uniform2iv(this.addr,t)}function y_(n,t){n.uniform3iv(this.addr,t)}function M_(n,t){n.uniform4iv(this.addr,t)}function S_(n,t){n.uniform1uiv(this.addr,t)}function E_(n,t){n.uniform2uiv(this.addr,t)}function A_(n,t){n.uniform3uiv(this.addr,t)}function T_(n,t){n.uniform4uiv(this.addr,t)}function b_(n,t,e){const i=this.cache,r=t.length,s=La(e,r);Me(i,s)||(n.uniform1iv(this.addr,s),Se(i,s));for(let a=0;a!==r;++a)e.setTexture2D(t[a]||Rh,s[a])}function w_(n,t,e){const i=this.cache,r=t.length,s=La(e,r);Me(i,s)||(n.uniform1iv(this.addr,s),Se(i,s));for(let a=0;a!==r;++a)e.setTexture3D(t[a]||Ph,s[a])}function C_(n,t,e){const i=this.cache,r=t.length,s=La(e,r);Me(i,s)||(n.uniform1iv(this.addr,s),Se(i,s));for(let a=0;a!==r;++a)e.setTextureCube(t[a]||Lh,s[a])}function R_(n,t,e){const i=this.cache,r=t.length,s=La(e,r);Me(i,s)||(n.uniform1iv(this.addr,s),Se(i,s));for(let a=0;a!==r;++a)e.setTexture2DArray(t[a]||Dh,s[a])}function D_(n){switch(n){case 5126:return h_;case 35664:return f_;case 35665:return d_;case 35666:return p_;case 35674:return m_;case 35675:return g_;case 35676:return __;case 5124:case 35670:return v_;case 35667:case 35671:return x_;case 35668:case 35672:return y_;case 35669:case 35673:return M_;case 5125:return S_;case 36294:return E_;case 36295:return A_;case 36296:return T_;case 35678:case 36198:case 36298:case 36306:case 35682:return b_;case 35679:case 36299:case 36307:return w_;case 35680:case 36300:case 36308:case 36293:return C_;case 36289:case 36303:case 36311:case 36292:return R_}}class P_{constructor(t,e,i){this.id=t,this.addr=i,this.cache=[],this.type=e.type,this.setValue=u_(e.type)}}class L_{constructor(t,e,i){this.id=t,this.addr=i,this.cache=[],this.type=e.type,this.size=e.size,this.setValue=D_(e.type)}}class F_{constructor(t){this.id=t,this.seq=[],this.map={}}setValue(t,e,i){const r=this.seq;for(let s=0,a=r.length;s!==a;++s){const o=r[s];o.setValue(t,e[o.id],i)}}}const _o=/(\w+)(\])?(\[|\.)?/g;function gu(n,t){n.seq.push(t),n.map[t.id]=t}function I_(n,t,e){const i=n.name,r=i.length;for(_o.lastIndex=0;;){const s=_o.exec(i),a=_o.lastIndex;let o=s[1];const l=s[2]==="]",c=s[3];if(l&&(o=o|0),c===void 0||c==="["&&a+2===r){gu(e,c===void 0?new P_(o,n,t):new L_(o,n,t));break}else{let f=e.map[o];f===void 0&&(f=new F_(o),gu(e,f)),e=f}}}class pa{constructor(t,e){this.seq=[],this.map={};const i=t.getProgramParameter(e,t.ACTIVE_UNIFORMS);for(let r=0;r<i;++r){const s=t.getActiveUniform(e,r),a=t.getUniformLocation(e,s.name);I_(s,a,this)}}setValue(t,e,i,r){const s=this.map[e];s!==void 0&&s.setValue(t,i,r)}setOptional(t,e,i){const r=e[i];r!==void 0&&this.setValue(t,i,r)}static upload(t,e,i,r){for(let s=0,a=e.length;s!==a;++s){const o=e[s],l=i[o.id];l.needsUpdate!==!1&&o.setValue(t,l.value,r)}}static seqWithValue(t,e){const i=[];for(let r=0,s=t.length;r!==s;++r){const a=t[r];a.id in e&&i.push(a)}return i}}function _u(n,t,e){const i=n.createShader(t);return n.shaderSource(i,e),n.compileShader(i),i}const U_=37297;let N_=0;function B_(n,t){const e=n.split(`
`),i=[],r=Math.max(t-6,0),s=Math.min(t+6,e.length);for(let a=r;a<s;a++){const o=a+1;i.push(`${o===t?">":" "} ${o}: ${e[a]}`)}return i.join(`
`)}const vu=new Ot;function O_(n){Qt._getMatrix(vu,Qt.workingColorSpace,n);const t=`mat3( ${vu.elements.map(e=>e.toFixed(4))} )`;switch(Qt.getTransfer(n)){case ga:return[t,"LinearTransferOETF"];case oe:return[t,"sRGBTransferOETF"];default:return console.warn("THREE.WebGLProgram: Unsupported color space: ",n),[t,"LinearTransferOETF"]}}function xu(n,t,e){const i=n.getShaderParameter(t,n.COMPILE_STATUS),r=n.getShaderInfoLog(t).trim();if(i&&r==="")return"";const s=/ERROR: 0:(\d+)/.exec(r);if(s){const a=parseInt(s[1]);return e.toUpperCase()+`

`+r+`

`+B_(n.getShaderSource(t),a)}else return r}function z_(n,t){const e=O_(t);return[`vec4 ${n}( vec4 value ) {`,`	return ${e[1]}( vec4( value.rgb * ${e[0]}, value.a ) );`,"}"].join(`
`)}function k_(n,t){let e;switch(t){case jf:e="Linear";break;case Qf:e="Reinhard";break;case td:e="Cineon";break;case ed:e="ACESFilmic";break;case id:e="AgX";break;case rd:e="Neutral";break;case nd:e="Custom";break;default:console.warn("THREE.WebGLProgram: Unsupported toneMapping:",t),e="Linear"}return"vec3 "+n+"( vec3 color ) { return "+e+"ToneMapping( color ); }"}const ra=new I;function H_(){Qt.getLuminanceCoefficients(ra);const n=ra.x.toFixed(4),t=ra.y.toFixed(4),e=ra.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${n}, ${t}, ${e} );`,"	return dot( weights, rgb );","}"].join(`
`)}function V_(n){return[n.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",n.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(Wr).join(`
`)}function G_(n){const t=[];for(const e in n){const i=n[e];i!==!1&&t.push("#define "+e+" "+i)}return t.join(`
`)}function W_(n,t){const e={},i=n.getProgramParameter(t,n.ACTIVE_ATTRIBUTES);for(let r=0;r<i;r++){const s=n.getActiveAttrib(t,r),a=s.name;let o=1;s.type===n.FLOAT_MAT2&&(o=2),s.type===n.FLOAT_MAT3&&(o=3),s.type===n.FLOAT_MAT4&&(o=4),e[a]={type:s.type,location:n.getAttribLocation(t,a),locationSize:o}}return e}function Wr(n){return n!==""}function yu(n,t){const e=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return n.replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,e).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows)}function Mu(n,t){return n.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}const X_=/^[ \t]*#include +<([\w\d./]+)>/gm;function pl(n){return n.replace(X_,Y_)}const q_=new Map;function Y_(n,t){let e=kt[t];if(e===void 0){const i=q_.get(t);if(i!==void 0)e=kt[i],console.warn('THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',t,i);else throw new Error("Can not resolve #include <"+t+">")}return pl(e)}const $_=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function Su(n){return n.replace($_,Z_)}function Z_(n,t,e,i){let r="";for(let s=parseInt(t);s<parseInt(e);s++)r+=i.replace(/\[\s*i\s*\]/g,"[ "+s+" ]").replace(/UNROLLED_LOOP_INDEX/g,s);return r}function Eu(n){let t=`precision ${n.precision} float;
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
#define LOW_PRECISION`),t}function J_(n){let t="SHADOWMAP_TYPE_BASIC";return n.shadowMapType===Wu?t="SHADOWMAP_TYPE_PCF":n.shadowMapType===Pf?t="SHADOWMAP_TYPE_PCF_SOFT":n.shadowMapType===In&&(t="SHADOWMAP_TYPE_VSM"),t}function K_(n){let t="ENVMAP_TYPE_CUBE";if(n.envMap)switch(n.envMapMode){case Er:case Ar:t="ENVMAP_TYPE_CUBE";break;case wa:t="ENVMAP_TYPE_CUBE_UV";break}return t}function j_(n){let t="ENVMAP_MODE_REFLECTION";if(n.envMap)switch(n.envMapMode){case Ar:t="ENVMAP_MODE_REFRACTION";break}return t}function Q_(n){let t="ENVMAP_BLENDING_NONE";if(n.envMap)switch(n.combine){case Xu:t="ENVMAP_BLENDING_MULTIPLY";break;case Jf:t="ENVMAP_BLENDING_MIX";break;case Kf:t="ENVMAP_BLENDING_ADD";break}return t}function tv(n){const t=n.envMapCubeUVHeight;if(t===null)return null;const e=Math.log2(t)-2,i=1/t;return{texelWidth:1/(3*Math.max(Math.pow(2,e),112)),texelHeight:i,maxMip:e}}function ev(n,t,e,i){const r=n.getContext(),s=e.defines;let a=e.vertexShader,o=e.fragmentShader;const l=J_(e),c=K_(e),u=j_(e),f=Q_(e),h=tv(e),p=V_(e),g=G_(s),_=r.createProgram();let m,d,T=e.glslVersion?"#version "+e.glslVersion+`
`:"";e.isRawShaderMaterial?(m=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g].filter(Wr).join(`
`),m.length>0&&(m+=`
`),d=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g].filter(Wr).join(`
`),d.length>0&&(d+=`
`)):(m=[Eu(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g,e.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",e.batching?"#define USE_BATCHING":"",e.batchingColor?"#define USE_BATCHING_COLOR":"",e.instancing?"#define USE_INSTANCING":"",e.instancingColor?"#define USE_INSTANCING_COLOR":"",e.instancingMorph?"#define USE_INSTANCING_MORPH":"",e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+u:"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.displacementMap?"#define USE_DISPLACEMENTMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.mapUv?"#define MAP_UV "+e.mapUv:"",e.alphaMapUv?"#define ALPHAMAP_UV "+e.alphaMapUv:"",e.lightMapUv?"#define LIGHTMAP_UV "+e.lightMapUv:"",e.aoMapUv?"#define AOMAP_UV "+e.aoMapUv:"",e.emissiveMapUv?"#define EMISSIVEMAP_UV "+e.emissiveMapUv:"",e.bumpMapUv?"#define BUMPMAP_UV "+e.bumpMapUv:"",e.normalMapUv?"#define NORMALMAP_UV "+e.normalMapUv:"",e.displacementMapUv?"#define DISPLACEMENTMAP_UV "+e.displacementMapUv:"",e.metalnessMapUv?"#define METALNESSMAP_UV "+e.metalnessMapUv:"",e.roughnessMapUv?"#define ROUGHNESSMAP_UV "+e.roughnessMapUv:"",e.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+e.anisotropyMapUv:"",e.clearcoatMapUv?"#define CLEARCOATMAP_UV "+e.clearcoatMapUv:"",e.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+e.clearcoatNormalMapUv:"",e.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+e.clearcoatRoughnessMapUv:"",e.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+e.iridescenceMapUv:"",e.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+e.iridescenceThicknessMapUv:"",e.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+e.sheenColorMapUv:"",e.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+e.sheenRoughnessMapUv:"",e.specularMapUv?"#define SPECULARMAP_UV "+e.specularMapUv:"",e.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+e.specularColorMapUv:"",e.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+e.specularIntensityMapUv:"",e.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+e.transmissionMapUv:"",e.thicknessMapUv?"#define THICKNESSMAP_UV "+e.thicknessMapUv:"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.flatShading?"#define FLAT_SHADED":"",e.skinning?"#define USE_SKINNING":"",e.morphTargets?"#define USE_MORPHTARGETS":"",e.morphNormals&&e.flatShading===!1?"#define USE_MORPHNORMALS":"",e.morphColors?"#define USE_MORPHCOLORS":"",e.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+e.morphTextureStride:"",e.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+e.morphTargetsCount:"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.sizeAttenuation?"#define USE_SIZEATTENUATION":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",e.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(Wr).join(`
`),d=[Eu(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g,e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",e.map?"#define USE_MAP":"",e.matcap?"#define USE_MATCAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+c:"",e.envMap?"#define "+u:"",e.envMap?"#define "+f:"",h?"#define CUBEUV_TEXEL_WIDTH "+h.texelWidth:"",h?"#define CUBEUV_TEXEL_HEIGHT "+h.texelHeight:"",h?"#define CUBEUV_MAX_MIP "+h.maxMip+".0":"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoat?"#define USE_CLEARCOAT":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.dispersion?"#define USE_DISPERSION":"",e.iridescence?"#define USE_IRIDESCENCE":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaTest?"#define USE_ALPHATEST":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.sheen?"#define USE_SHEEN":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors||e.instancingColor||e.batchingColor?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.gradientMap?"#define USE_GRADIENTMAP":"",e.flatShading?"#define FLAT_SHADED":"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",e.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",e.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",e.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",e.toneMapping!==ai?"#define TONE_MAPPING":"",e.toneMapping!==ai?kt.tonemapping_pars_fragment:"",e.toneMapping!==ai?k_("toneMapping",e.toneMapping):"",e.dithering?"#define DITHERING":"",e.opaque?"#define OPAQUE":"",kt.colorspace_pars_fragment,z_("linearToOutputTexel",e.outputColorSpace),H_(),e.useDepthPacking?"#define DEPTH_PACKING "+e.depthPacking:"",`
`].filter(Wr).join(`
`)),a=pl(a),a=yu(a,e),a=Mu(a,e),o=pl(o),o=yu(o,e),o=Mu(o,e),a=Su(a),o=Su(o),e.isRawShaderMaterial!==!0&&(T=`#version 300 es
`,m=[p,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+m,d=["#define varying in",e.glslVersion===xc?"":"layout(location = 0) out highp vec4 pc_fragColor;",e.glslVersion===xc?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+d);const E=T+m+a,M=T+d+o,D=_u(r,r.VERTEX_SHADER,E),w=_u(r,r.FRAGMENT_SHADER,M);r.attachShader(_,D),r.attachShader(_,w),e.index0AttributeName!==void 0?r.bindAttribLocation(_,0,e.index0AttributeName):e.morphTargets===!0&&r.bindAttribLocation(_,0,"position"),r.linkProgram(_);function S(R){if(n.debug.checkShaderErrors){const U=r.getProgramInfoLog(_).trim(),N=r.getShaderInfoLog(D).trim(),G=r.getShaderInfoLog(w).trim();let K=!0,X=!0;if(r.getProgramParameter(_,r.LINK_STATUS)===!1)if(K=!1,typeof n.debug.onShaderError=="function")n.debug.onShaderError(r,_,D,w);else{const j=xu(r,D,"vertex"),k=xu(r,w,"fragment");console.error("THREE.WebGLProgram: Shader Error "+r.getError()+" - VALIDATE_STATUS "+r.getProgramParameter(_,r.VALIDATE_STATUS)+`

Material Name: `+R.name+`
Material Type: `+R.type+`

Program Info Log: `+U+`
`+j+`
`+k)}else U!==""?console.warn("THREE.WebGLProgram: Program Info Log:",U):(N===""||G==="")&&(X=!1);X&&(R.diagnostics={runnable:K,programLog:U,vertexShader:{log:N,prefix:m},fragmentShader:{log:G,prefix:d}})}r.deleteShader(D),r.deleteShader(w),C=new pa(r,_),x=W_(r,_)}let C;this.getUniforms=function(){return C===void 0&&S(this),C};let x;this.getAttributes=function(){return x===void 0&&S(this),x};let v=e.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return v===!1&&(v=r.getProgramParameter(_,U_)),v},this.destroy=function(){i.releaseStatesOfProgram(this),r.deleteProgram(_),this.program=void 0},this.type=e.shaderType,this.name=e.shaderName,this.id=N_++,this.cacheKey=t,this.usedTimes=1,this.program=_,this.vertexShader=D,this.fragmentShader=w,this}let nv=0;class iv{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(t){const e=t.vertexShader,i=t.fragmentShader,r=this._getShaderStage(e),s=this._getShaderStage(i),a=this._getShaderCacheForMaterial(t);return a.has(r)===!1&&(a.add(r),r.usedTimes++),a.has(s)===!1&&(a.add(s),s.usedTimes++),this}remove(t){const e=this.materialCache.get(t);for(const i of e)i.usedTimes--,i.usedTimes===0&&this.shaderCache.delete(i.code);return this.materialCache.delete(t),this}getVertexShaderID(t){return this._getShaderStage(t.vertexShader).id}getFragmentShaderID(t){return this._getShaderStage(t.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(t){const e=this.materialCache;let i=e.get(t);return i===void 0&&(i=new Set,e.set(t,i)),i}_getShaderStage(t){const e=this.shaderCache;let i=e.get(t);return i===void 0&&(i=new rv(t),e.set(t,i)),i}}class rv{constructor(t){this.id=nv++,this.code=t,this.usedTimes=0}}function sv(n,t,e,i,r,s,a){const o=new Ol,l=new iv,c=new Set,u=[],f=r.logarithmicDepthBuffer,h=r.vertexTextures;let p=r.precision;const g={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distanceRGBA",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function _(x){return c.add(x),x===0?"uv":`uv${x}`}function m(x,v,R,U,N){const G=U.fog,K=N.geometry,X=x.isMeshStandardMaterial?U.environment:null,j=(x.isMeshStandardMaterial?e:t).get(x.envMap||X),k=j&&j.mapping===wa?j.image.height:null,nt=g[x.type];x.precision!==null&&(p=r.getMaxPrecision(x.precision),p!==x.precision&&console.warn("THREE.WebGLProgram.getParameters:",x.precision,"not supported, using",p,"instead."));const ot=K.morphAttributes.position||K.morphAttributes.normal||K.morphAttributes.color,gt=ot!==void 0?ot.length:0;let wt=0;K.morphAttributes.position!==void 0&&(wt=1),K.morphAttributes.normal!==void 0&&(wt=2),K.morphAttributes.color!==void 0&&(wt=3);let $t,J,it,mt;if(nt){const re=yn[nt];$t=re.vertexShader,J=re.fragmentShader}else $t=x.vertexShader,J=x.fragmentShader,l.update(x),it=l.getVertexShaderID(x),mt=l.getFragmentShaderID(x);const lt=n.getRenderTarget(),q=n.state.buffers.depth.getReversed(),Z=N.isInstancedMesh===!0,at=N.isBatchedMesh===!0,Rt=!!x.map,Ft=!!x.matcap,Kt=!!j,P=!!x.aoMap,Ee=!!x.lightMap,Gt=!!x.bumpMap,Xt=!!x.normalMap,bt=!!x.displacementMap,ce=!!x.emissiveMap,Tt=!!x.metalnessMap,A=!!x.roughnessMap,y=x.anisotropy>0,L=x.clearcoat>0,z=x.dispersion>0,$=x.iridescence>0,W=x.sheen>0,_t=x.transmission>0,rt=y&&!!x.anisotropyMap,ct=L&&!!x.clearcoatMap,Ht=L&&!!x.clearcoatNormalMap,et=L&&!!x.clearcoatRoughnessMap,xt=$&&!!x.iridescenceMap,At=$&&!!x.iridescenceThicknessMap,Lt=W&&!!x.sheenColorMap,vt=W&&!!x.sheenRoughnessMap,qt=!!x.specularMap,Nt=!!x.specularColorMap,ae=!!x.specularIntensityMap,F=_t&&!!x.transmissionMap,ht=_t&&!!x.thicknessMap,Y=!!x.gradientMap,tt=!!x.alphaMap,pt=x.alphaTest>0,dt=!!x.alphaHash,Bt=!!x.extensions;let de=ai;x.toneMapped&&(lt===null||lt.isXRRenderTarget===!0)&&(de=n.toneMapping);const we={shaderID:nt,shaderType:x.type,shaderName:x.name,vertexShader:$t,fragmentShader:J,defines:x.defines,customVertexShaderID:it,customFragmentShaderID:mt,isRawShaderMaterial:x.isRawShaderMaterial===!0,glslVersion:x.glslVersion,precision:p,batching:at,batchingColor:at&&N._colorsTexture!==null,instancing:Z,instancingColor:Z&&N.instanceColor!==null,instancingMorph:Z&&N.morphTexture!==null,supportsVertexTextures:h,outputColorSpace:lt===null?n.outputColorSpace:lt.isXRRenderTarget===!0?lt.texture.colorSpace:wr,alphaToCoverage:!!x.alphaToCoverage,map:Rt,matcap:Ft,envMap:Kt,envMapMode:Kt&&j.mapping,envMapCubeUVHeight:k,aoMap:P,lightMap:Ee,bumpMap:Gt,normalMap:Xt,displacementMap:h&&bt,emissiveMap:ce,normalMapObjectSpace:Xt&&x.normalMapType===cd,normalMapTangentSpace:Xt&&x.normalMapType===ld,metalnessMap:Tt,roughnessMap:A,anisotropy:y,anisotropyMap:rt,clearcoat:L,clearcoatMap:ct,clearcoatNormalMap:Ht,clearcoatRoughnessMap:et,dispersion:z,iridescence:$,iridescenceMap:xt,iridescenceThicknessMap:At,sheen:W,sheenColorMap:Lt,sheenRoughnessMap:vt,specularMap:qt,specularColorMap:Nt,specularIntensityMap:ae,transmission:_t,transmissionMap:F,thicknessMap:ht,gradientMap:Y,opaque:x.transparent===!1&&x.blending===mr&&x.alphaToCoverage===!1,alphaMap:tt,alphaTest:pt,alphaHash:dt,combine:x.combine,mapUv:Rt&&_(x.map.channel),aoMapUv:P&&_(x.aoMap.channel),lightMapUv:Ee&&_(x.lightMap.channel),bumpMapUv:Gt&&_(x.bumpMap.channel),normalMapUv:Xt&&_(x.normalMap.channel),displacementMapUv:bt&&_(x.displacementMap.channel),emissiveMapUv:ce&&_(x.emissiveMap.channel),metalnessMapUv:Tt&&_(x.metalnessMap.channel),roughnessMapUv:A&&_(x.roughnessMap.channel),anisotropyMapUv:rt&&_(x.anisotropyMap.channel),clearcoatMapUv:ct&&_(x.clearcoatMap.channel),clearcoatNormalMapUv:Ht&&_(x.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:et&&_(x.clearcoatRoughnessMap.channel),iridescenceMapUv:xt&&_(x.iridescenceMap.channel),iridescenceThicknessMapUv:At&&_(x.iridescenceThicknessMap.channel),sheenColorMapUv:Lt&&_(x.sheenColorMap.channel),sheenRoughnessMapUv:vt&&_(x.sheenRoughnessMap.channel),specularMapUv:qt&&_(x.specularMap.channel),specularColorMapUv:Nt&&_(x.specularColorMap.channel),specularIntensityMapUv:ae&&_(x.specularIntensityMap.channel),transmissionMapUv:F&&_(x.transmissionMap.channel),thicknessMapUv:ht&&_(x.thicknessMap.channel),alphaMapUv:tt&&_(x.alphaMap.channel),vertexTangents:!!K.attributes.tangent&&(Xt||y),vertexColors:x.vertexColors,vertexAlphas:x.vertexColors===!0&&!!K.attributes.color&&K.attributes.color.itemSize===4,pointsUvs:N.isPoints===!0&&!!K.attributes.uv&&(Rt||tt),fog:!!G,useFog:x.fog===!0,fogExp2:!!G&&G.isFogExp2,flatShading:x.flatShading===!0,sizeAttenuation:x.sizeAttenuation===!0,logarithmicDepthBuffer:f,reverseDepthBuffer:q,skinning:N.isSkinnedMesh===!0,morphTargets:K.morphAttributes.position!==void 0,morphNormals:K.morphAttributes.normal!==void 0,morphColors:K.morphAttributes.color!==void 0,morphTargetsCount:gt,morphTextureStride:wt,numDirLights:v.directional.length,numPointLights:v.point.length,numSpotLights:v.spot.length,numSpotLightMaps:v.spotLightMap.length,numRectAreaLights:v.rectArea.length,numHemiLights:v.hemi.length,numDirLightShadows:v.directionalShadowMap.length,numPointLightShadows:v.pointShadowMap.length,numSpotLightShadows:v.spotShadowMap.length,numSpotLightShadowsWithMaps:v.numSpotLightShadowsWithMaps,numLightProbes:v.numLightProbes,numClippingPlanes:a.numPlanes,numClipIntersection:a.numIntersection,dithering:x.dithering,shadowMapEnabled:n.shadowMap.enabled&&R.length>0,shadowMapType:n.shadowMap.type,toneMapping:de,decodeVideoTexture:Rt&&x.map.isVideoTexture===!0&&Qt.getTransfer(x.map.colorSpace)===oe,decodeVideoTextureEmissive:ce&&x.emissiveMap.isVideoTexture===!0&&Qt.getTransfer(x.emissiveMap.colorSpace)===oe,premultipliedAlpha:x.premultipliedAlpha,doubleSided:x.side===Un,flipSided:x.side===ke,useDepthPacking:x.depthPacking>=0,depthPacking:x.depthPacking||0,index0AttributeName:x.index0AttributeName,extensionClipCullDistance:Bt&&x.extensions.clipCullDistance===!0&&i.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(Bt&&x.extensions.multiDraw===!0||at)&&i.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:i.has("KHR_parallel_shader_compile"),customProgramCacheKey:x.customProgramCacheKey()};return we.vertexUv1s=c.has(1),we.vertexUv2s=c.has(2),we.vertexUv3s=c.has(3),c.clear(),we}function d(x){const v=[];if(x.shaderID?v.push(x.shaderID):(v.push(x.customVertexShaderID),v.push(x.customFragmentShaderID)),x.defines!==void 0)for(const R in x.defines)v.push(R),v.push(x.defines[R]);return x.isRawShaderMaterial===!1&&(T(v,x),E(v,x),v.push(n.outputColorSpace)),v.push(x.customProgramCacheKey),v.join()}function T(x,v){x.push(v.precision),x.push(v.outputColorSpace),x.push(v.envMapMode),x.push(v.envMapCubeUVHeight),x.push(v.mapUv),x.push(v.alphaMapUv),x.push(v.lightMapUv),x.push(v.aoMapUv),x.push(v.bumpMapUv),x.push(v.normalMapUv),x.push(v.displacementMapUv),x.push(v.emissiveMapUv),x.push(v.metalnessMapUv),x.push(v.roughnessMapUv),x.push(v.anisotropyMapUv),x.push(v.clearcoatMapUv),x.push(v.clearcoatNormalMapUv),x.push(v.clearcoatRoughnessMapUv),x.push(v.iridescenceMapUv),x.push(v.iridescenceThicknessMapUv),x.push(v.sheenColorMapUv),x.push(v.sheenRoughnessMapUv),x.push(v.specularMapUv),x.push(v.specularColorMapUv),x.push(v.specularIntensityMapUv),x.push(v.transmissionMapUv),x.push(v.thicknessMapUv),x.push(v.combine),x.push(v.fogExp2),x.push(v.sizeAttenuation),x.push(v.morphTargetsCount),x.push(v.morphAttributeCount),x.push(v.numDirLights),x.push(v.numPointLights),x.push(v.numSpotLights),x.push(v.numSpotLightMaps),x.push(v.numHemiLights),x.push(v.numRectAreaLights),x.push(v.numDirLightShadows),x.push(v.numPointLightShadows),x.push(v.numSpotLightShadows),x.push(v.numSpotLightShadowsWithMaps),x.push(v.numLightProbes),x.push(v.shadowMapType),x.push(v.toneMapping),x.push(v.numClippingPlanes),x.push(v.numClipIntersection),x.push(v.depthPacking)}function E(x,v){o.disableAll(),v.supportsVertexTextures&&o.enable(0),v.instancing&&o.enable(1),v.instancingColor&&o.enable(2),v.instancingMorph&&o.enable(3),v.matcap&&o.enable(4),v.envMap&&o.enable(5),v.normalMapObjectSpace&&o.enable(6),v.normalMapTangentSpace&&o.enable(7),v.clearcoat&&o.enable(8),v.iridescence&&o.enable(9),v.alphaTest&&o.enable(10),v.vertexColors&&o.enable(11),v.vertexAlphas&&o.enable(12),v.vertexUv1s&&o.enable(13),v.vertexUv2s&&o.enable(14),v.vertexUv3s&&o.enable(15),v.vertexTangents&&o.enable(16),v.anisotropy&&o.enable(17),v.alphaHash&&o.enable(18),v.batching&&o.enable(19),v.dispersion&&o.enable(20),v.batchingColor&&o.enable(21),x.push(o.mask),o.disableAll(),v.fog&&o.enable(0),v.useFog&&o.enable(1),v.flatShading&&o.enable(2),v.logarithmicDepthBuffer&&o.enable(3),v.reverseDepthBuffer&&o.enable(4),v.skinning&&o.enable(5),v.morphTargets&&o.enable(6),v.morphNormals&&o.enable(7),v.morphColors&&o.enable(8),v.premultipliedAlpha&&o.enable(9),v.shadowMapEnabled&&o.enable(10),v.doubleSided&&o.enable(11),v.flipSided&&o.enable(12),v.useDepthPacking&&o.enable(13),v.dithering&&o.enable(14),v.transmission&&o.enable(15),v.sheen&&o.enable(16),v.opaque&&o.enable(17),v.pointsUvs&&o.enable(18),v.decodeVideoTexture&&o.enable(19),v.decodeVideoTextureEmissive&&o.enable(20),v.alphaToCoverage&&o.enable(21),x.push(o.mask)}function M(x){const v=g[x.type];let R;if(v){const U=yn[v];R=tp.clone(U.uniforms)}else R=x.uniforms;return R}function D(x,v){let R;for(let U=0,N=u.length;U<N;U++){const G=u[U];if(G.cacheKey===v){R=G,++R.usedTimes;break}}return R===void 0&&(R=new ev(n,v,x,s),u.push(R)),R}function w(x){if(--x.usedTimes===0){const v=u.indexOf(x);u[v]=u[u.length-1],u.pop(),x.destroy()}}function S(x){l.remove(x)}function C(){l.dispose()}return{getParameters:m,getProgramCacheKey:d,getUniforms:M,acquireProgram:D,releaseProgram:w,releaseShaderCache:S,programs:u,dispose:C}}function av(){let n=new WeakMap;function t(a){return n.has(a)}function e(a){let o=n.get(a);return o===void 0&&(o={},n.set(a,o)),o}function i(a){n.delete(a)}function r(a,o,l){n.get(a)[o]=l}function s(){n=new WeakMap}return{has:t,get:e,remove:i,update:r,dispose:s}}function ov(n,t){return n.groupOrder!==t.groupOrder?n.groupOrder-t.groupOrder:n.renderOrder!==t.renderOrder?n.renderOrder-t.renderOrder:n.material.id!==t.material.id?n.material.id-t.material.id:n.z!==t.z?n.z-t.z:n.id-t.id}function Au(n,t){return n.groupOrder!==t.groupOrder?n.groupOrder-t.groupOrder:n.renderOrder!==t.renderOrder?n.renderOrder-t.renderOrder:n.z!==t.z?t.z-n.z:n.id-t.id}function Tu(){const n=[];let t=0;const e=[],i=[],r=[];function s(){t=0,e.length=0,i.length=0,r.length=0}function a(f,h,p,g,_,m){let d=n[t];return d===void 0?(d={id:f.id,object:f,geometry:h,material:p,groupOrder:g,renderOrder:f.renderOrder,z:_,group:m},n[t]=d):(d.id=f.id,d.object=f,d.geometry=h,d.material=p,d.groupOrder=g,d.renderOrder=f.renderOrder,d.z=_,d.group=m),t++,d}function o(f,h,p,g,_,m){const d=a(f,h,p,g,_,m);p.transmission>0?i.push(d):p.transparent===!0?r.push(d):e.push(d)}function l(f,h,p,g,_,m){const d=a(f,h,p,g,_,m);p.transmission>0?i.unshift(d):p.transparent===!0?r.unshift(d):e.unshift(d)}function c(f,h){e.length>1&&e.sort(f||ov),i.length>1&&i.sort(h||Au),r.length>1&&r.sort(h||Au)}function u(){for(let f=t,h=n.length;f<h;f++){const p=n[f];if(p.id===null)break;p.id=null,p.object=null,p.geometry=null,p.material=null,p.group=null}}return{opaque:e,transmissive:i,transparent:r,init:s,push:o,unshift:l,finish:u,sort:c}}function lv(){let n=new WeakMap;function t(i,r){const s=n.get(i);let a;return s===void 0?(a=new Tu,n.set(i,[a])):r>=s.length?(a=new Tu,s.push(a)):a=s[r],a}function e(){n=new WeakMap}return{get:t,dispose:e}}function cv(){const n={};return{get:function(t){if(n[t.id]!==void 0)return n[t.id];let e;switch(t.type){case"DirectionalLight":e={direction:new I,color:new ee};break;case"SpotLight":e={position:new I,direction:new I,color:new ee,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":e={position:new I,color:new ee,distance:0,decay:0};break;case"HemisphereLight":e={direction:new I,skyColor:new ee,groundColor:new ee};break;case"RectAreaLight":e={color:new ee,position:new I,halfWidth:new I,halfHeight:new I};break}return n[t.id]=e,e}}}function uv(){const n={};return{get:function(t){if(n[t.id]!==void 0)return n[t.id];let e;switch(t.type){case"DirectionalLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Mt};break;case"SpotLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Mt};break;case"PointLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Mt,shadowCameraNear:1,shadowCameraFar:1e3};break}return n[t.id]=e,e}}}let hv=0;function fv(n,t){return(t.castShadow?2:0)-(n.castShadow?2:0)+(t.map?1:0)-(n.map?1:0)}function dv(n){const t=new cv,e=uv(),i={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let c=0;c<9;c++)i.probe.push(new I);const r=new I,s=new le,a=new le;function o(c){let u=0,f=0,h=0;for(let x=0;x<9;x++)i.probe[x].set(0,0,0);let p=0,g=0,_=0,m=0,d=0,T=0,E=0,M=0,D=0,w=0,S=0;c.sort(fv);for(let x=0,v=c.length;x<v;x++){const R=c[x],U=R.color,N=R.intensity,G=R.distance,K=R.shadow&&R.shadow.map?R.shadow.map.texture:null;if(R.isAmbientLight)u+=U.r*N,f+=U.g*N,h+=U.b*N;else if(R.isLightProbe){for(let X=0;X<9;X++)i.probe[X].addScaledVector(R.sh.coefficients[X],N);S++}else if(R.isDirectionalLight){const X=t.get(R);if(X.color.copy(R.color).multiplyScalar(R.intensity),R.castShadow){const j=R.shadow,k=e.get(R);k.shadowIntensity=j.intensity,k.shadowBias=j.bias,k.shadowNormalBias=j.normalBias,k.shadowRadius=j.radius,k.shadowMapSize=j.mapSize,i.directionalShadow[p]=k,i.directionalShadowMap[p]=K,i.directionalShadowMatrix[p]=R.shadow.matrix,T++}i.directional[p]=X,p++}else if(R.isSpotLight){const X=t.get(R);X.position.setFromMatrixPosition(R.matrixWorld),X.color.copy(U).multiplyScalar(N),X.distance=G,X.coneCos=Math.cos(R.angle),X.penumbraCos=Math.cos(R.angle*(1-R.penumbra)),X.decay=R.decay,i.spot[_]=X;const j=R.shadow;if(R.map&&(i.spotLightMap[D]=R.map,D++,j.updateMatrices(R),R.castShadow&&w++),i.spotLightMatrix[_]=j.matrix,R.castShadow){const k=e.get(R);k.shadowIntensity=j.intensity,k.shadowBias=j.bias,k.shadowNormalBias=j.normalBias,k.shadowRadius=j.radius,k.shadowMapSize=j.mapSize,i.spotShadow[_]=k,i.spotShadowMap[_]=K,M++}_++}else if(R.isRectAreaLight){const X=t.get(R);X.color.copy(U).multiplyScalar(N),X.halfWidth.set(R.width*.5,0,0),X.halfHeight.set(0,R.height*.5,0),i.rectArea[m]=X,m++}else if(R.isPointLight){const X=t.get(R);if(X.color.copy(R.color).multiplyScalar(R.intensity),X.distance=R.distance,X.decay=R.decay,R.castShadow){const j=R.shadow,k=e.get(R);k.shadowIntensity=j.intensity,k.shadowBias=j.bias,k.shadowNormalBias=j.normalBias,k.shadowRadius=j.radius,k.shadowMapSize=j.mapSize,k.shadowCameraNear=j.camera.near,k.shadowCameraFar=j.camera.far,i.pointShadow[g]=k,i.pointShadowMap[g]=K,i.pointShadowMatrix[g]=R.shadow.matrix,E++}i.point[g]=X,g++}else if(R.isHemisphereLight){const X=t.get(R);X.skyColor.copy(R.color).multiplyScalar(N),X.groundColor.copy(R.groundColor).multiplyScalar(N),i.hemi[d]=X,d++}}m>0&&(n.has("OES_texture_float_linear")===!0?(i.rectAreaLTC1=ut.LTC_FLOAT_1,i.rectAreaLTC2=ut.LTC_FLOAT_2):(i.rectAreaLTC1=ut.LTC_HALF_1,i.rectAreaLTC2=ut.LTC_HALF_2)),i.ambient[0]=u,i.ambient[1]=f,i.ambient[2]=h;const C=i.hash;(C.directionalLength!==p||C.pointLength!==g||C.spotLength!==_||C.rectAreaLength!==m||C.hemiLength!==d||C.numDirectionalShadows!==T||C.numPointShadows!==E||C.numSpotShadows!==M||C.numSpotMaps!==D||C.numLightProbes!==S)&&(i.directional.length=p,i.spot.length=_,i.rectArea.length=m,i.point.length=g,i.hemi.length=d,i.directionalShadow.length=T,i.directionalShadowMap.length=T,i.pointShadow.length=E,i.pointShadowMap.length=E,i.spotShadow.length=M,i.spotShadowMap.length=M,i.directionalShadowMatrix.length=T,i.pointShadowMatrix.length=E,i.spotLightMatrix.length=M+D-w,i.spotLightMap.length=D,i.numSpotLightShadowsWithMaps=w,i.numLightProbes=S,C.directionalLength=p,C.pointLength=g,C.spotLength=_,C.rectAreaLength=m,C.hemiLength=d,C.numDirectionalShadows=T,C.numPointShadows=E,C.numSpotShadows=M,C.numSpotMaps=D,C.numLightProbes=S,i.version=hv++)}function l(c,u){let f=0,h=0,p=0,g=0,_=0;const m=u.matrixWorldInverse;for(let d=0,T=c.length;d<T;d++){const E=c[d];if(E.isDirectionalLight){const M=i.directional[f];M.direction.setFromMatrixPosition(E.matrixWorld),r.setFromMatrixPosition(E.target.matrixWorld),M.direction.sub(r),M.direction.transformDirection(m),f++}else if(E.isSpotLight){const M=i.spot[p];M.position.setFromMatrixPosition(E.matrixWorld),M.position.applyMatrix4(m),M.direction.setFromMatrixPosition(E.matrixWorld),r.setFromMatrixPosition(E.target.matrixWorld),M.direction.sub(r),M.direction.transformDirection(m),p++}else if(E.isRectAreaLight){const M=i.rectArea[g];M.position.setFromMatrixPosition(E.matrixWorld),M.position.applyMatrix4(m),a.identity(),s.copy(E.matrixWorld),s.premultiply(m),a.extractRotation(s),M.halfWidth.set(E.width*.5,0,0),M.halfHeight.set(0,E.height*.5,0),M.halfWidth.applyMatrix4(a),M.halfHeight.applyMatrix4(a),g++}else if(E.isPointLight){const M=i.point[h];M.position.setFromMatrixPosition(E.matrixWorld),M.position.applyMatrix4(m),h++}else if(E.isHemisphereLight){const M=i.hemi[_];M.direction.setFromMatrixPosition(E.matrixWorld),M.direction.transformDirection(m),_++}}}return{setup:o,setupView:l,state:i}}function bu(n){const t=new dv(n),e=[],i=[];function r(u){c.camera=u,e.length=0,i.length=0}function s(u){e.push(u)}function a(u){i.push(u)}function o(){t.setup(e)}function l(u){t.setupView(e,u)}const c={lightsArray:e,shadowsArray:i,camera:null,lights:t,transmissionRenderTarget:{}};return{init:r,state:c,setupLights:o,setupLightsView:l,pushLight:s,pushShadow:a}}function pv(n){let t=new WeakMap;function e(r,s=0){const a=t.get(r);let o;return a===void 0?(o=new bu(n),t.set(r,[o])):s>=a.length?(o=new bu(n),a.push(o)):o=a[s],o}function i(){t=new WeakMap}return{get:e,dispose:i}}const mv=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,gv=`uniform sampler2D shadow_pass;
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
}`;function _v(n,t,e){let i=new gh;const r=new Mt,s=new Mt,a=new he,o=new kp({depthPacking:od}),l=new Hp,c={},u=e.maxTextureSize,f={[ci]:ke,[ke]:ci,[Un]:Un},h=new ui({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new Mt},radius:{value:4}},vertexShader:mv,fragmentShader:gv}),p=h.clone();p.defines.HORIZONTAL_PASS=1;const g=new Ke;g.setAttribute("position",new gn(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));const _=new On(g,h),m=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=Wu;let d=this.type;this.render=function(w,S,C){if(m.enabled===!1||m.autoUpdate===!1&&m.needsUpdate===!1||w.length===0)return;const x=n.getRenderTarget(),v=n.getActiveCubeFace(),R=n.getActiveMipmapLevel(),U=n.state;U.setBlending(si),U.buffers.color.setClear(1,1,1,1),U.buffers.depth.setTest(!0),U.setScissorTest(!1);const N=d!==In&&this.type===In,G=d===In&&this.type!==In;for(let K=0,X=w.length;K<X;K++){const j=w[K],k=j.shadow;if(k===void 0){console.warn("THREE.WebGLShadowMap:",j,"has no shadow.");continue}if(k.autoUpdate===!1&&k.needsUpdate===!1)continue;r.copy(k.mapSize);const nt=k.getFrameExtents();if(r.multiply(nt),s.copy(k.mapSize),(r.x>u||r.y>u)&&(r.x>u&&(s.x=Math.floor(u/nt.x),r.x=s.x*nt.x,k.mapSize.x=s.x),r.y>u&&(s.y=Math.floor(u/nt.y),r.y=s.y*nt.y,k.mapSize.y=s.y)),k.map===null||N===!0||G===!0){const gt=this.type!==In?{minFilter:$e,magFilter:$e}:{};k.map!==null&&k.map.dispose(),k.map=new Bi(r.x,r.y,gt),k.map.texture.name=j.name+".shadowMap",k.camera.updateProjectionMatrix()}n.setRenderTarget(k.map),n.clear();const ot=k.getViewportCount();for(let gt=0;gt<ot;gt++){const wt=k.getViewport(gt);a.set(s.x*wt.x,s.y*wt.y,s.x*wt.z,s.y*wt.w),U.viewport(a),k.updateMatrices(j,gt),i=k.getFrustum(),M(S,C,k.camera,j,this.type)}k.isPointLightShadow!==!0&&this.type===In&&T(k,C),k.needsUpdate=!1}d=this.type,m.needsUpdate=!1,n.setRenderTarget(x,v,R)};function T(w,S){const C=t.update(_);h.defines.VSM_SAMPLES!==w.blurSamples&&(h.defines.VSM_SAMPLES=w.blurSamples,p.defines.VSM_SAMPLES=w.blurSamples,h.needsUpdate=!0,p.needsUpdate=!0),w.mapPass===null&&(w.mapPass=new Bi(r.x,r.y)),h.uniforms.shadow_pass.value=w.map.texture,h.uniforms.resolution.value=w.mapSize,h.uniforms.radius.value=w.radius,n.setRenderTarget(w.mapPass),n.clear(),n.renderBufferDirect(S,null,C,h,_,null),p.uniforms.shadow_pass.value=w.mapPass.texture,p.uniforms.resolution.value=w.mapSize,p.uniforms.radius.value=w.radius,n.setRenderTarget(w.map),n.clear(),n.renderBufferDirect(S,null,C,p,_,null)}function E(w,S,C,x){let v=null;const R=C.isPointLight===!0?w.customDistanceMaterial:w.customDepthMaterial;if(R!==void 0)v=R;else if(v=C.isPointLight===!0?l:o,n.localClippingEnabled&&S.clipShadows===!0&&Array.isArray(S.clippingPlanes)&&S.clippingPlanes.length!==0||S.displacementMap&&S.displacementScale!==0||S.alphaMap&&S.alphaTest>0||S.map&&S.alphaTest>0){const U=v.uuid,N=S.uuid;let G=c[U];G===void 0&&(G={},c[U]=G);let K=G[N];K===void 0&&(K=v.clone(),G[N]=K,S.addEventListener("dispose",D)),v=K}if(v.visible=S.visible,v.wireframe=S.wireframe,x===In?v.side=S.shadowSide!==null?S.shadowSide:S.side:v.side=S.shadowSide!==null?S.shadowSide:f[S.side],v.alphaMap=S.alphaMap,v.alphaTest=S.alphaTest,v.map=S.map,v.clipShadows=S.clipShadows,v.clippingPlanes=S.clippingPlanes,v.clipIntersection=S.clipIntersection,v.displacementMap=S.displacementMap,v.displacementScale=S.displacementScale,v.displacementBias=S.displacementBias,v.wireframeLinewidth=S.wireframeLinewidth,v.linewidth=S.linewidth,C.isPointLight===!0&&v.isMeshDistanceMaterial===!0){const U=n.properties.get(v);U.light=C}return v}function M(w,S,C,x,v){if(w.visible===!1)return;if(w.layers.test(S.layers)&&(w.isMesh||w.isLine||w.isPoints)&&(w.castShadow||w.receiveShadow&&v===In)&&(!w.frustumCulled||i.intersectsObject(w))){w.modelViewMatrix.multiplyMatrices(C.matrixWorldInverse,w.matrixWorld);const N=t.update(w),G=w.material;if(Array.isArray(G)){const K=N.groups;for(let X=0,j=K.length;X<j;X++){const k=K[X],nt=G[k.materialIndex];if(nt&&nt.visible){const ot=E(w,nt,x,v);w.onBeforeShadow(n,w,S,C,N,ot,k),n.renderBufferDirect(C,null,N,ot,w,k),w.onAfterShadow(n,w,S,C,N,ot,k)}}}else if(G.visible){const K=E(w,G,x,v);w.onBeforeShadow(n,w,S,C,N,K,null),n.renderBufferDirect(C,null,N,K,w,null),w.onAfterShadow(n,w,S,C,N,K,null)}}const U=w.children;for(let N=0,G=U.length;N<G;N++)M(U[N],S,C,x,v)}function D(w){w.target.removeEventListener("dispose",D);for(const C in c){const x=c[C],v=w.target.uuid;v in x&&(x[v].dispose(),delete x[v])}}}const vv={[To]:bo,[wo]:Do,[Co]:Po,[Sr]:Ro,[bo]:To,[Do]:wo,[Po]:Co,[Ro]:Sr};function xv(n,t){function e(){let F=!1;const ht=new he;let Y=null;const tt=new he(0,0,0,0);return{setMask:function(pt){Y!==pt&&!F&&(n.colorMask(pt,pt,pt,pt),Y=pt)},setLocked:function(pt){F=pt},setClear:function(pt,dt,Bt,de,we){we===!0&&(pt*=de,dt*=de,Bt*=de),ht.set(pt,dt,Bt,de),tt.equals(ht)===!1&&(n.clearColor(pt,dt,Bt,de),tt.copy(ht))},reset:function(){F=!1,Y=null,tt.set(-1,0,0,0)}}}function i(){let F=!1,ht=!1,Y=null,tt=null,pt=null;return{setReversed:function(dt){if(ht!==dt){const Bt=t.get("EXT_clip_control");ht?Bt.clipControlEXT(Bt.LOWER_LEFT_EXT,Bt.ZERO_TO_ONE_EXT):Bt.clipControlEXT(Bt.LOWER_LEFT_EXT,Bt.NEGATIVE_ONE_TO_ONE_EXT);const de=pt;pt=null,this.setClear(de)}ht=dt},getReversed:function(){return ht},setTest:function(dt){dt?lt(n.DEPTH_TEST):q(n.DEPTH_TEST)},setMask:function(dt){Y!==dt&&!F&&(n.depthMask(dt),Y=dt)},setFunc:function(dt){if(ht&&(dt=vv[dt]),tt!==dt){switch(dt){case To:n.depthFunc(n.NEVER);break;case bo:n.depthFunc(n.ALWAYS);break;case wo:n.depthFunc(n.LESS);break;case Sr:n.depthFunc(n.LEQUAL);break;case Co:n.depthFunc(n.EQUAL);break;case Ro:n.depthFunc(n.GEQUAL);break;case Do:n.depthFunc(n.GREATER);break;case Po:n.depthFunc(n.NOTEQUAL);break;default:n.depthFunc(n.LEQUAL)}tt=dt}},setLocked:function(dt){F=dt},setClear:function(dt){pt!==dt&&(ht&&(dt=1-dt),n.clearDepth(dt),pt=dt)},reset:function(){F=!1,Y=null,tt=null,pt=null,ht=!1}}}function r(){let F=!1,ht=null,Y=null,tt=null,pt=null,dt=null,Bt=null,de=null,we=null;return{setTest:function(re){F||(re?lt(n.STENCIL_TEST):q(n.STENCIL_TEST))},setMask:function(re){ht!==re&&!F&&(n.stencilMask(re),ht=re)},setFunc:function(re,rn,wn){(Y!==re||tt!==rn||pt!==wn)&&(n.stencilFunc(re,rn,wn),Y=re,tt=rn,pt=wn)},setOp:function(re,rn,wn){(dt!==re||Bt!==rn||de!==wn)&&(n.stencilOp(re,rn,wn),dt=re,Bt=rn,de=wn)},setLocked:function(re){F=re},setClear:function(re){we!==re&&(n.clearStencil(re),we=re)},reset:function(){F=!1,ht=null,Y=null,tt=null,pt=null,dt=null,Bt=null,de=null,we=null}}}const s=new e,a=new i,o=new r,l=new WeakMap,c=new WeakMap;let u={},f={},h=new WeakMap,p=[],g=null,_=!1,m=null,d=null,T=null,E=null,M=null,D=null,w=null,S=new ee(0,0,0),C=0,x=!1,v=null,R=null,U=null,N=null,G=null;const K=n.getParameter(n.MAX_COMBINED_TEXTURE_IMAGE_UNITS);let X=!1,j=0;const k=n.getParameter(n.VERSION);k.indexOf("WebGL")!==-1?(j=parseFloat(/^WebGL (\d)/.exec(k)[1]),X=j>=1):k.indexOf("OpenGL ES")!==-1&&(j=parseFloat(/^OpenGL ES (\d)/.exec(k)[1]),X=j>=2);let nt=null,ot={};const gt=n.getParameter(n.SCISSOR_BOX),wt=n.getParameter(n.VIEWPORT),$t=new he().fromArray(gt),J=new he().fromArray(wt);function it(F,ht,Y,tt){const pt=new Uint8Array(4),dt=n.createTexture();n.bindTexture(F,dt),n.texParameteri(F,n.TEXTURE_MIN_FILTER,n.NEAREST),n.texParameteri(F,n.TEXTURE_MAG_FILTER,n.NEAREST);for(let Bt=0;Bt<Y;Bt++)F===n.TEXTURE_3D||F===n.TEXTURE_2D_ARRAY?n.texImage3D(ht,0,n.RGBA,1,1,tt,0,n.RGBA,n.UNSIGNED_BYTE,pt):n.texImage2D(ht+Bt,0,n.RGBA,1,1,0,n.RGBA,n.UNSIGNED_BYTE,pt);return dt}const mt={};mt[n.TEXTURE_2D]=it(n.TEXTURE_2D,n.TEXTURE_2D,1),mt[n.TEXTURE_CUBE_MAP]=it(n.TEXTURE_CUBE_MAP,n.TEXTURE_CUBE_MAP_POSITIVE_X,6),mt[n.TEXTURE_2D_ARRAY]=it(n.TEXTURE_2D_ARRAY,n.TEXTURE_2D_ARRAY,1,1),mt[n.TEXTURE_3D]=it(n.TEXTURE_3D,n.TEXTURE_3D,1,1),s.setClear(0,0,0,1),a.setClear(1),o.setClear(0),lt(n.DEPTH_TEST),a.setFunc(Sr),Gt(!1),Xt(pc),lt(n.CULL_FACE),P(si);function lt(F){u[F]!==!0&&(n.enable(F),u[F]=!0)}function q(F){u[F]!==!1&&(n.disable(F),u[F]=!1)}function Z(F,ht){return f[F]!==ht?(n.bindFramebuffer(F,ht),f[F]=ht,F===n.DRAW_FRAMEBUFFER&&(f[n.FRAMEBUFFER]=ht),F===n.FRAMEBUFFER&&(f[n.DRAW_FRAMEBUFFER]=ht),!0):!1}function at(F,ht){let Y=p,tt=!1;if(F){Y=h.get(ht),Y===void 0&&(Y=[],h.set(ht,Y));const pt=F.textures;if(Y.length!==pt.length||Y[0]!==n.COLOR_ATTACHMENT0){for(let dt=0,Bt=pt.length;dt<Bt;dt++)Y[dt]=n.COLOR_ATTACHMENT0+dt;Y.length=pt.length,tt=!0}}else Y[0]!==n.BACK&&(Y[0]=n.BACK,tt=!0);tt&&n.drawBuffers(Y)}function Rt(F){return g!==F?(n.useProgram(F),g=F,!0):!1}const Ft={[bi]:n.FUNC_ADD,[Ff]:n.FUNC_SUBTRACT,[If]:n.FUNC_REVERSE_SUBTRACT};Ft[Uf]=n.MIN,Ft[Nf]=n.MAX;const Kt={[Bf]:n.ZERO,[Of]:n.ONE,[zf]:n.SRC_COLOR,[Eo]:n.SRC_ALPHA,[Xf]:n.SRC_ALPHA_SATURATE,[Gf]:n.DST_COLOR,[Hf]:n.DST_ALPHA,[kf]:n.ONE_MINUS_SRC_COLOR,[Ao]:n.ONE_MINUS_SRC_ALPHA,[Wf]:n.ONE_MINUS_DST_COLOR,[Vf]:n.ONE_MINUS_DST_ALPHA,[qf]:n.CONSTANT_COLOR,[Yf]:n.ONE_MINUS_CONSTANT_COLOR,[$f]:n.CONSTANT_ALPHA,[Zf]:n.ONE_MINUS_CONSTANT_ALPHA};function P(F,ht,Y,tt,pt,dt,Bt,de,we,re){if(F===si){_===!0&&(q(n.BLEND),_=!1);return}if(_===!1&&(lt(n.BLEND),_=!0),F!==Lf){if(F!==m||re!==x){if((d!==bi||M!==bi)&&(n.blendEquation(n.FUNC_ADD),d=bi,M=bi),re)switch(F){case mr:n.blendFuncSeparate(n.ONE,n.ONE_MINUS_SRC_ALPHA,n.ONE,n.ONE_MINUS_SRC_ALPHA);break;case mc:n.blendFunc(n.ONE,n.ONE);break;case gc:n.blendFuncSeparate(n.ZERO,n.ONE_MINUS_SRC_COLOR,n.ZERO,n.ONE);break;case _c:n.blendFuncSeparate(n.ZERO,n.SRC_COLOR,n.ZERO,n.SRC_ALPHA);break;default:console.error("THREE.WebGLState: Invalid blending: ",F);break}else switch(F){case mr:n.blendFuncSeparate(n.SRC_ALPHA,n.ONE_MINUS_SRC_ALPHA,n.ONE,n.ONE_MINUS_SRC_ALPHA);break;case mc:n.blendFunc(n.SRC_ALPHA,n.ONE);break;case gc:n.blendFuncSeparate(n.ZERO,n.ONE_MINUS_SRC_COLOR,n.ZERO,n.ONE);break;case _c:n.blendFunc(n.ZERO,n.SRC_COLOR);break;default:console.error("THREE.WebGLState: Invalid blending: ",F);break}T=null,E=null,D=null,w=null,S.set(0,0,0),C=0,m=F,x=re}return}pt=pt||ht,dt=dt||Y,Bt=Bt||tt,(ht!==d||pt!==M)&&(n.blendEquationSeparate(Ft[ht],Ft[pt]),d=ht,M=pt),(Y!==T||tt!==E||dt!==D||Bt!==w)&&(n.blendFuncSeparate(Kt[Y],Kt[tt],Kt[dt],Kt[Bt]),T=Y,E=tt,D=dt,w=Bt),(de.equals(S)===!1||we!==C)&&(n.blendColor(de.r,de.g,de.b,we),S.copy(de),C=we),m=F,x=!1}function Ee(F,ht){F.side===Un?q(n.CULL_FACE):lt(n.CULL_FACE);let Y=F.side===ke;ht&&(Y=!Y),Gt(Y),F.blending===mr&&F.transparent===!1?P(si):P(F.blending,F.blendEquation,F.blendSrc,F.blendDst,F.blendEquationAlpha,F.blendSrcAlpha,F.blendDstAlpha,F.blendColor,F.blendAlpha,F.premultipliedAlpha),a.setFunc(F.depthFunc),a.setTest(F.depthTest),a.setMask(F.depthWrite),s.setMask(F.colorWrite);const tt=F.stencilWrite;o.setTest(tt),tt&&(o.setMask(F.stencilWriteMask),o.setFunc(F.stencilFunc,F.stencilRef,F.stencilFuncMask),o.setOp(F.stencilFail,F.stencilZFail,F.stencilZPass)),ce(F.polygonOffset,F.polygonOffsetFactor,F.polygonOffsetUnits),F.alphaToCoverage===!0?lt(n.SAMPLE_ALPHA_TO_COVERAGE):q(n.SAMPLE_ALPHA_TO_COVERAGE)}function Gt(F){v!==F&&(F?n.frontFace(n.CW):n.frontFace(n.CCW),v=F)}function Xt(F){F!==Rf?(lt(n.CULL_FACE),F!==R&&(F===pc?n.cullFace(n.BACK):F===Df?n.cullFace(n.FRONT):n.cullFace(n.FRONT_AND_BACK))):q(n.CULL_FACE),R=F}function bt(F){F!==U&&(X&&n.lineWidth(F),U=F)}function ce(F,ht,Y){F?(lt(n.POLYGON_OFFSET_FILL),(N!==ht||G!==Y)&&(n.polygonOffset(ht,Y),N=ht,G=Y)):q(n.POLYGON_OFFSET_FILL)}function Tt(F){F?lt(n.SCISSOR_TEST):q(n.SCISSOR_TEST)}function A(F){F===void 0&&(F=n.TEXTURE0+K-1),nt!==F&&(n.activeTexture(F),nt=F)}function y(F,ht,Y){Y===void 0&&(nt===null?Y=n.TEXTURE0+K-1:Y=nt);let tt=ot[Y];tt===void 0&&(tt={type:void 0,texture:void 0},ot[Y]=tt),(tt.type!==F||tt.texture!==ht)&&(nt!==Y&&(n.activeTexture(Y),nt=Y),n.bindTexture(F,ht||mt[F]),tt.type=F,tt.texture=ht)}function L(){const F=ot[nt];F!==void 0&&F.type!==void 0&&(n.bindTexture(F.type,null),F.type=void 0,F.texture=void 0)}function z(){try{n.compressedTexImage2D.apply(n,arguments)}catch(F){console.error("THREE.WebGLState:",F)}}function $(){try{n.compressedTexImage3D.apply(n,arguments)}catch(F){console.error("THREE.WebGLState:",F)}}function W(){try{n.texSubImage2D.apply(n,arguments)}catch(F){console.error("THREE.WebGLState:",F)}}function _t(){try{n.texSubImage3D.apply(n,arguments)}catch(F){console.error("THREE.WebGLState:",F)}}function rt(){try{n.compressedTexSubImage2D.apply(n,arguments)}catch(F){console.error("THREE.WebGLState:",F)}}function ct(){try{n.compressedTexSubImage3D.apply(n,arguments)}catch(F){console.error("THREE.WebGLState:",F)}}function Ht(){try{n.texStorage2D.apply(n,arguments)}catch(F){console.error("THREE.WebGLState:",F)}}function et(){try{n.texStorage3D.apply(n,arguments)}catch(F){console.error("THREE.WebGLState:",F)}}function xt(){try{n.texImage2D.apply(n,arguments)}catch(F){console.error("THREE.WebGLState:",F)}}function At(){try{n.texImage3D.apply(n,arguments)}catch(F){console.error("THREE.WebGLState:",F)}}function Lt(F){$t.equals(F)===!1&&(n.scissor(F.x,F.y,F.z,F.w),$t.copy(F))}function vt(F){J.equals(F)===!1&&(n.viewport(F.x,F.y,F.z,F.w),J.copy(F))}function qt(F,ht){let Y=c.get(ht);Y===void 0&&(Y=new WeakMap,c.set(ht,Y));let tt=Y.get(F);tt===void 0&&(tt=n.getUniformBlockIndex(ht,F.name),Y.set(F,tt))}function Nt(F,ht){const tt=c.get(ht).get(F);l.get(ht)!==tt&&(n.uniformBlockBinding(ht,tt,F.__bindingPointIndex),l.set(ht,tt))}function ae(){n.disable(n.BLEND),n.disable(n.CULL_FACE),n.disable(n.DEPTH_TEST),n.disable(n.POLYGON_OFFSET_FILL),n.disable(n.SCISSOR_TEST),n.disable(n.STENCIL_TEST),n.disable(n.SAMPLE_ALPHA_TO_COVERAGE),n.blendEquation(n.FUNC_ADD),n.blendFunc(n.ONE,n.ZERO),n.blendFuncSeparate(n.ONE,n.ZERO,n.ONE,n.ZERO),n.blendColor(0,0,0,0),n.colorMask(!0,!0,!0,!0),n.clearColor(0,0,0,0),n.depthMask(!0),n.depthFunc(n.LESS),a.setReversed(!1),n.clearDepth(1),n.stencilMask(4294967295),n.stencilFunc(n.ALWAYS,0,4294967295),n.stencilOp(n.KEEP,n.KEEP,n.KEEP),n.clearStencil(0),n.cullFace(n.BACK),n.frontFace(n.CCW),n.polygonOffset(0,0),n.activeTexture(n.TEXTURE0),n.bindFramebuffer(n.FRAMEBUFFER,null),n.bindFramebuffer(n.DRAW_FRAMEBUFFER,null),n.bindFramebuffer(n.READ_FRAMEBUFFER,null),n.useProgram(null),n.lineWidth(1),n.scissor(0,0,n.canvas.width,n.canvas.height),n.viewport(0,0,n.canvas.width,n.canvas.height),u={},nt=null,ot={},f={},h=new WeakMap,p=[],g=null,_=!1,m=null,d=null,T=null,E=null,M=null,D=null,w=null,S=new ee(0,0,0),C=0,x=!1,v=null,R=null,U=null,N=null,G=null,$t.set(0,0,n.canvas.width,n.canvas.height),J.set(0,0,n.canvas.width,n.canvas.height),s.reset(),a.reset(),o.reset()}return{buffers:{color:s,depth:a,stencil:o},enable:lt,disable:q,bindFramebuffer:Z,drawBuffers:at,useProgram:Rt,setBlending:P,setMaterial:Ee,setFlipSided:Gt,setCullFace:Xt,setLineWidth:bt,setPolygonOffset:ce,setScissorTest:Tt,activeTexture:A,bindTexture:y,unbindTexture:L,compressedTexImage2D:z,compressedTexImage3D:$,texImage2D:xt,texImage3D:At,updateUBOMapping:qt,uniformBlockBinding:Nt,texStorage2D:Ht,texStorage3D:et,texSubImage2D:W,texSubImage3D:_t,compressedTexSubImage2D:rt,compressedTexSubImage3D:ct,scissor:Lt,viewport:vt,reset:ae}}function yv(n,t,e,i,r,s,a){const o=t.has("WEBGL_multisampled_render_to_texture")?t.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new Mt,u=new WeakMap;let f;const h=new WeakMap;let p=!1;try{p=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function g(A,y){return p?new OffscreenCanvas(A,y):cs("canvas")}function _(A,y,L){let z=1;const $=Tt(A);if(($.width>L||$.height>L)&&(z=L/Math.max($.width,$.height)),z<1)if(typeof HTMLImageElement<"u"&&A instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&A instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&A instanceof ImageBitmap||typeof VideoFrame<"u"&&A instanceof VideoFrame){const W=Math.floor(z*$.width),_t=Math.floor(z*$.height);f===void 0&&(f=g(W,_t));const rt=y?g(W,_t):f;return rt.width=W,rt.height=_t,rt.getContext("2d").drawImage(A,0,0,W,_t),console.warn("THREE.WebGLRenderer: Texture has been resized from ("+$.width+"x"+$.height+") to ("+W+"x"+_t+")."),rt}else return"data"in A&&console.warn("THREE.WebGLRenderer: Image in DataTexture is too big ("+$.width+"x"+$.height+")."),A;return A}function m(A){return A.generateMipmaps}function d(A){n.generateMipmap(A)}function T(A){return A.isWebGLCubeRenderTarget?n.TEXTURE_CUBE_MAP:A.isWebGL3DRenderTarget?n.TEXTURE_3D:A.isWebGLArrayRenderTarget||A.isCompressedArrayTexture?n.TEXTURE_2D_ARRAY:n.TEXTURE_2D}function E(A,y,L,z,$=!1){if(A!==null){if(n[A]!==void 0)return n[A];console.warn("THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '"+A+"'")}let W=y;if(y===n.RED&&(L===n.FLOAT&&(W=n.R32F),L===n.HALF_FLOAT&&(W=n.R16F),L===n.UNSIGNED_BYTE&&(W=n.R8)),y===n.RED_INTEGER&&(L===n.UNSIGNED_BYTE&&(W=n.R8UI),L===n.UNSIGNED_SHORT&&(W=n.R16UI),L===n.UNSIGNED_INT&&(W=n.R32UI),L===n.BYTE&&(W=n.R8I),L===n.SHORT&&(W=n.R16I),L===n.INT&&(W=n.R32I)),y===n.RG&&(L===n.FLOAT&&(W=n.RG32F),L===n.HALF_FLOAT&&(W=n.RG16F),L===n.UNSIGNED_BYTE&&(W=n.RG8)),y===n.RG_INTEGER&&(L===n.UNSIGNED_BYTE&&(W=n.RG8UI),L===n.UNSIGNED_SHORT&&(W=n.RG16UI),L===n.UNSIGNED_INT&&(W=n.RG32UI),L===n.BYTE&&(W=n.RG8I),L===n.SHORT&&(W=n.RG16I),L===n.INT&&(W=n.RG32I)),y===n.RGB_INTEGER&&(L===n.UNSIGNED_BYTE&&(W=n.RGB8UI),L===n.UNSIGNED_SHORT&&(W=n.RGB16UI),L===n.UNSIGNED_INT&&(W=n.RGB32UI),L===n.BYTE&&(W=n.RGB8I),L===n.SHORT&&(W=n.RGB16I),L===n.INT&&(W=n.RGB32I)),y===n.RGBA_INTEGER&&(L===n.UNSIGNED_BYTE&&(W=n.RGBA8UI),L===n.UNSIGNED_SHORT&&(W=n.RGBA16UI),L===n.UNSIGNED_INT&&(W=n.RGBA32UI),L===n.BYTE&&(W=n.RGBA8I),L===n.SHORT&&(W=n.RGBA16I),L===n.INT&&(W=n.RGBA32I)),y===n.RGB&&L===n.UNSIGNED_INT_5_9_9_9_REV&&(W=n.RGB9_E5),y===n.RGBA){const _t=$?ga:Qt.getTransfer(z);L===n.FLOAT&&(W=n.RGBA32F),L===n.HALF_FLOAT&&(W=n.RGBA16F),L===n.UNSIGNED_BYTE&&(W=_t===oe?n.SRGB8_ALPHA8:n.RGBA8),L===n.UNSIGNED_SHORT_4_4_4_4&&(W=n.RGBA4),L===n.UNSIGNED_SHORT_5_5_5_1&&(W=n.RGB5_A1)}return(W===n.R16F||W===n.R32F||W===n.RG16F||W===n.RG32F||W===n.RGBA16F||W===n.RGBA32F)&&t.get("EXT_color_buffer_float"),W}function M(A,y){let L;return A?y===null||y===Ni||y===Tr?L=n.DEPTH24_STENCIL8:y===Nn?L=n.DEPTH32F_STENCIL8:y===os&&(L=n.DEPTH24_STENCIL8,console.warn("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):y===null||y===Ni||y===Tr?L=n.DEPTH_COMPONENT24:y===Nn?L=n.DEPTH_COMPONENT32F:y===os&&(L=n.DEPTH_COMPONENT16),L}function D(A,y){return m(A)===!0||A.isFramebufferTexture&&A.minFilter!==$e&&A.minFilter!==Mn?Math.log2(Math.max(y.width,y.height))+1:A.mipmaps!==void 0&&A.mipmaps.length>0?A.mipmaps.length:A.isCompressedTexture&&Array.isArray(A.image)?y.mipmaps.length:1}function w(A){const y=A.target;y.removeEventListener("dispose",w),C(y),y.isVideoTexture&&u.delete(y)}function S(A){const y=A.target;y.removeEventListener("dispose",S),v(y)}function C(A){const y=i.get(A);if(y.__webglInit===void 0)return;const L=A.source,z=h.get(L);if(z){const $=z[y.__cacheKey];$.usedTimes--,$.usedTimes===0&&x(A),Object.keys(z).length===0&&h.delete(L)}i.remove(A)}function x(A){const y=i.get(A);n.deleteTexture(y.__webglTexture);const L=A.source,z=h.get(L);delete z[y.__cacheKey],a.memory.textures--}function v(A){const y=i.get(A);if(A.depthTexture&&(A.depthTexture.dispose(),i.remove(A.depthTexture)),A.isWebGLCubeRenderTarget)for(let z=0;z<6;z++){if(Array.isArray(y.__webglFramebuffer[z]))for(let $=0;$<y.__webglFramebuffer[z].length;$++)n.deleteFramebuffer(y.__webglFramebuffer[z][$]);else n.deleteFramebuffer(y.__webglFramebuffer[z]);y.__webglDepthbuffer&&n.deleteRenderbuffer(y.__webglDepthbuffer[z])}else{if(Array.isArray(y.__webglFramebuffer))for(let z=0;z<y.__webglFramebuffer.length;z++)n.deleteFramebuffer(y.__webglFramebuffer[z]);else n.deleteFramebuffer(y.__webglFramebuffer);if(y.__webglDepthbuffer&&n.deleteRenderbuffer(y.__webglDepthbuffer),y.__webglMultisampledFramebuffer&&n.deleteFramebuffer(y.__webglMultisampledFramebuffer),y.__webglColorRenderbuffer)for(let z=0;z<y.__webglColorRenderbuffer.length;z++)y.__webglColorRenderbuffer[z]&&n.deleteRenderbuffer(y.__webglColorRenderbuffer[z]);y.__webglDepthRenderbuffer&&n.deleteRenderbuffer(y.__webglDepthRenderbuffer)}const L=A.textures;for(let z=0,$=L.length;z<$;z++){const W=i.get(L[z]);W.__webglTexture&&(n.deleteTexture(W.__webglTexture),a.memory.textures--),i.remove(L[z])}i.remove(A)}let R=0;function U(){R=0}function N(){const A=R;return A>=r.maxTextures&&console.warn("THREE.WebGLTextures: Trying to use "+A+" texture units while this GPU supports only "+r.maxTextures),R+=1,A}function G(A){const y=[];return y.push(A.wrapS),y.push(A.wrapT),y.push(A.wrapR||0),y.push(A.magFilter),y.push(A.minFilter),y.push(A.anisotropy),y.push(A.internalFormat),y.push(A.format),y.push(A.type),y.push(A.generateMipmaps),y.push(A.premultiplyAlpha),y.push(A.flipY),y.push(A.unpackAlignment),y.push(A.colorSpace),y.join()}function K(A,y){const L=i.get(A);if(A.isVideoTexture&&bt(A),A.isRenderTargetTexture===!1&&A.version>0&&L.__version!==A.version){const z=A.image;if(z===null)console.warn("THREE.WebGLRenderer: Texture marked for update but no image data found.");else if(z.complete===!1)console.warn("THREE.WebGLRenderer: Texture marked for update but image is incomplete");else{J(L,A,y);return}}e.bindTexture(n.TEXTURE_2D,L.__webglTexture,n.TEXTURE0+y)}function X(A,y){const L=i.get(A);if(A.version>0&&L.__version!==A.version){J(L,A,y);return}e.bindTexture(n.TEXTURE_2D_ARRAY,L.__webglTexture,n.TEXTURE0+y)}function j(A,y){const L=i.get(A);if(A.version>0&&L.__version!==A.version){J(L,A,y);return}e.bindTexture(n.TEXTURE_3D,L.__webglTexture,n.TEXTURE0+y)}function k(A,y){const L=i.get(A);if(A.version>0&&L.__version!==A.version){it(L,A,y);return}e.bindTexture(n.TEXTURE_CUBE_MAP,L.__webglTexture,n.TEXTURE0+y)}const nt={[Io]:n.REPEAT,[Ri]:n.CLAMP_TO_EDGE,[Uo]:n.MIRRORED_REPEAT},ot={[$e]:n.NEAREST,[sd]:n.NEAREST_MIPMAP_NEAREST,[bs]:n.NEAREST_MIPMAP_LINEAR,[Mn]:n.LINEAR,[za]:n.LINEAR_MIPMAP_NEAREST,[Di]:n.LINEAR_MIPMAP_LINEAR},gt={[ud]:n.NEVER,[gd]:n.ALWAYS,[hd]:n.LESS,[ih]:n.LEQUAL,[fd]:n.EQUAL,[md]:n.GEQUAL,[dd]:n.GREATER,[pd]:n.NOTEQUAL};function wt(A,y){if(y.type===Nn&&t.has("OES_texture_float_linear")===!1&&(y.magFilter===Mn||y.magFilter===za||y.magFilter===bs||y.magFilter===Di||y.minFilter===Mn||y.minFilter===za||y.minFilter===bs||y.minFilter===Di)&&console.warn("THREE.WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),n.texParameteri(A,n.TEXTURE_WRAP_S,nt[y.wrapS]),n.texParameteri(A,n.TEXTURE_WRAP_T,nt[y.wrapT]),(A===n.TEXTURE_3D||A===n.TEXTURE_2D_ARRAY)&&n.texParameteri(A,n.TEXTURE_WRAP_R,nt[y.wrapR]),n.texParameteri(A,n.TEXTURE_MAG_FILTER,ot[y.magFilter]),n.texParameteri(A,n.TEXTURE_MIN_FILTER,ot[y.minFilter]),y.compareFunction&&(n.texParameteri(A,n.TEXTURE_COMPARE_MODE,n.COMPARE_REF_TO_TEXTURE),n.texParameteri(A,n.TEXTURE_COMPARE_FUNC,gt[y.compareFunction])),t.has("EXT_texture_filter_anisotropic")===!0){if(y.magFilter===$e||y.minFilter!==bs&&y.minFilter!==Di||y.type===Nn&&t.has("OES_texture_float_linear")===!1)return;if(y.anisotropy>1||i.get(y).__currentAnisotropy){const L=t.get("EXT_texture_filter_anisotropic");n.texParameterf(A,L.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(y.anisotropy,r.getMaxAnisotropy())),i.get(y).__currentAnisotropy=y.anisotropy}}}function $t(A,y){let L=!1;A.__webglInit===void 0&&(A.__webglInit=!0,y.addEventListener("dispose",w));const z=y.source;let $=h.get(z);$===void 0&&($={},h.set(z,$));const W=G(y);if(W!==A.__cacheKey){$[W]===void 0&&($[W]={texture:n.createTexture(),usedTimes:0},a.memory.textures++,L=!0),$[W].usedTimes++;const _t=$[A.__cacheKey];_t!==void 0&&($[A.__cacheKey].usedTimes--,_t.usedTimes===0&&x(y)),A.__cacheKey=W,A.__webglTexture=$[W].texture}return L}function J(A,y,L){let z=n.TEXTURE_2D;(y.isDataArrayTexture||y.isCompressedArrayTexture)&&(z=n.TEXTURE_2D_ARRAY),y.isData3DTexture&&(z=n.TEXTURE_3D);const $=$t(A,y),W=y.source;e.bindTexture(z,A.__webglTexture,n.TEXTURE0+L);const _t=i.get(W);if(W.version!==_t.__version||$===!0){e.activeTexture(n.TEXTURE0+L);const rt=Qt.getPrimaries(Qt.workingColorSpace),ct=y.colorSpace===ti?null:Qt.getPrimaries(y.colorSpace),Ht=y.colorSpace===ti||rt===ct?n.NONE:n.BROWSER_DEFAULT_WEBGL;n.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,y.flipY),n.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,y.premultiplyAlpha),n.pixelStorei(n.UNPACK_ALIGNMENT,y.unpackAlignment),n.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,Ht);let et=_(y.image,!1,r.maxTextureSize);et=ce(y,et);const xt=s.convert(y.format,y.colorSpace),At=s.convert(y.type);let Lt=E(y.internalFormat,xt,At,y.colorSpace,y.isVideoTexture);wt(z,y);let vt;const qt=y.mipmaps,Nt=y.isVideoTexture!==!0,ae=_t.__version===void 0||$===!0,F=W.dataReady,ht=D(y,et);if(y.isDepthTexture)Lt=M(y.format===br,y.type),ae&&(Nt?e.texStorage2D(n.TEXTURE_2D,1,Lt,et.width,et.height):e.texImage2D(n.TEXTURE_2D,0,Lt,et.width,et.height,0,xt,At,null));else if(y.isDataTexture)if(qt.length>0){Nt&&ae&&e.texStorage2D(n.TEXTURE_2D,ht,Lt,qt[0].width,qt[0].height);for(let Y=0,tt=qt.length;Y<tt;Y++)vt=qt[Y],Nt?F&&e.texSubImage2D(n.TEXTURE_2D,Y,0,0,vt.width,vt.height,xt,At,vt.data):e.texImage2D(n.TEXTURE_2D,Y,Lt,vt.width,vt.height,0,xt,At,vt.data);y.generateMipmaps=!1}else Nt?(ae&&e.texStorage2D(n.TEXTURE_2D,ht,Lt,et.width,et.height),F&&e.texSubImage2D(n.TEXTURE_2D,0,0,0,et.width,et.height,xt,At,et.data)):e.texImage2D(n.TEXTURE_2D,0,Lt,et.width,et.height,0,xt,At,et.data);else if(y.isCompressedTexture)if(y.isCompressedArrayTexture){Nt&&ae&&e.texStorage3D(n.TEXTURE_2D_ARRAY,ht,Lt,qt[0].width,qt[0].height,et.depth);for(let Y=0,tt=qt.length;Y<tt;Y++)if(vt=qt[Y],y.format!==pn)if(xt!==null)if(Nt){if(F)if(y.layerUpdates.size>0){const pt=nu(vt.width,vt.height,y.format,y.type);for(const dt of y.layerUpdates){const Bt=vt.data.subarray(dt*pt/vt.data.BYTES_PER_ELEMENT,(dt+1)*pt/vt.data.BYTES_PER_ELEMENT);e.compressedTexSubImage3D(n.TEXTURE_2D_ARRAY,Y,0,0,dt,vt.width,vt.height,1,xt,Bt)}y.clearLayerUpdates()}else e.compressedTexSubImage3D(n.TEXTURE_2D_ARRAY,Y,0,0,0,vt.width,vt.height,et.depth,xt,vt.data)}else e.compressedTexImage3D(n.TEXTURE_2D_ARRAY,Y,Lt,vt.width,vt.height,et.depth,0,vt.data,0,0);else console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else Nt?F&&e.texSubImage3D(n.TEXTURE_2D_ARRAY,Y,0,0,0,vt.width,vt.height,et.depth,xt,At,vt.data):e.texImage3D(n.TEXTURE_2D_ARRAY,Y,Lt,vt.width,vt.height,et.depth,0,xt,At,vt.data)}else{Nt&&ae&&e.texStorage2D(n.TEXTURE_2D,ht,Lt,qt[0].width,qt[0].height);for(let Y=0,tt=qt.length;Y<tt;Y++)vt=qt[Y],y.format!==pn?xt!==null?Nt?F&&e.compressedTexSubImage2D(n.TEXTURE_2D,Y,0,0,vt.width,vt.height,xt,vt.data):e.compressedTexImage2D(n.TEXTURE_2D,Y,Lt,vt.width,vt.height,0,vt.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):Nt?F&&e.texSubImage2D(n.TEXTURE_2D,Y,0,0,vt.width,vt.height,xt,At,vt.data):e.texImage2D(n.TEXTURE_2D,Y,Lt,vt.width,vt.height,0,xt,At,vt.data)}else if(y.isDataArrayTexture)if(Nt){if(ae&&e.texStorage3D(n.TEXTURE_2D_ARRAY,ht,Lt,et.width,et.height,et.depth),F)if(y.layerUpdates.size>0){const Y=nu(et.width,et.height,y.format,y.type);for(const tt of y.layerUpdates){const pt=et.data.subarray(tt*Y/et.data.BYTES_PER_ELEMENT,(tt+1)*Y/et.data.BYTES_PER_ELEMENT);e.texSubImage3D(n.TEXTURE_2D_ARRAY,0,0,0,tt,et.width,et.height,1,xt,At,pt)}y.clearLayerUpdates()}else e.texSubImage3D(n.TEXTURE_2D_ARRAY,0,0,0,0,et.width,et.height,et.depth,xt,At,et.data)}else e.texImage3D(n.TEXTURE_2D_ARRAY,0,Lt,et.width,et.height,et.depth,0,xt,At,et.data);else if(y.isData3DTexture)Nt?(ae&&e.texStorage3D(n.TEXTURE_3D,ht,Lt,et.width,et.height,et.depth),F&&e.texSubImage3D(n.TEXTURE_3D,0,0,0,0,et.width,et.height,et.depth,xt,At,et.data)):e.texImage3D(n.TEXTURE_3D,0,Lt,et.width,et.height,et.depth,0,xt,At,et.data);else if(y.isFramebufferTexture){if(ae)if(Nt)e.texStorage2D(n.TEXTURE_2D,ht,Lt,et.width,et.height);else{let Y=et.width,tt=et.height;for(let pt=0;pt<ht;pt++)e.texImage2D(n.TEXTURE_2D,pt,Lt,Y,tt,0,xt,At,null),Y>>=1,tt>>=1}}else if(qt.length>0){if(Nt&&ae){const Y=Tt(qt[0]);e.texStorage2D(n.TEXTURE_2D,ht,Lt,Y.width,Y.height)}for(let Y=0,tt=qt.length;Y<tt;Y++)vt=qt[Y],Nt?F&&e.texSubImage2D(n.TEXTURE_2D,Y,0,0,xt,At,vt):e.texImage2D(n.TEXTURE_2D,Y,Lt,xt,At,vt);y.generateMipmaps=!1}else if(Nt){if(ae){const Y=Tt(et);e.texStorage2D(n.TEXTURE_2D,ht,Lt,Y.width,Y.height)}F&&e.texSubImage2D(n.TEXTURE_2D,0,0,0,xt,At,et)}else e.texImage2D(n.TEXTURE_2D,0,Lt,xt,At,et);m(y)&&d(z),_t.__version=W.version,y.onUpdate&&y.onUpdate(y)}A.__version=y.version}function it(A,y,L){if(y.image.length!==6)return;const z=$t(A,y),$=y.source;e.bindTexture(n.TEXTURE_CUBE_MAP,A.__webglTexture,n.TEXTURE0+L);const W=i.get($);if($.version!==W.__version||z===!0){e.activeTexture(n.TEXTURE0+L);const _t=Qt.getPrimaries(Qt.workingColorSpace),rt=y.colorSpace===ti?null:Qt.getPrimaries(y.colorSpace),ct=y.colorSpace===ti||_t===rt?n.NONE:n.BROWSER_DEFAULT_WEBGL;n.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,y.flipY),n.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,y.premultiplyAlpha),n.pixelStorei(n.UNPACK_ALIGNMENT,y.unpackAlignment),n.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,ct);const Ht=y.isCompressedTexture||y.image[0].isCompressedTexture,et=y.image[0]&&y.image[0].isDataTexture,xt=[];for(let tt=0;tt<6;tt++)!Ht&&!et?xt[tt]=_(y.image[tt],!0,r.maxCubemapSize):xt[tt]=et?y.image[tt].image:y.image[tt],xt[tt]=ce(y,xt[tt]);const At=xt[0],Lt=s.convert(y.format,y.colorSpace),vt=s.convert(y.type),qt=E(y.internalFormat,Lt,vt,y.colorSpace),Nt=y.isVideoTexture!==!0,ae=W.__version===void 0||z===!0,F=$.dataReady;let ht=D(y,At);wt(n.TEXTURE_CUBE_MAP,y);let Y;if(Ht){Nt&&ae&&e.texStorage2D(n.TEXTURE_CUBE_MAP,ht,qt,At.width,At.height);for(let tt=0;tt<6;tt++){Y=xt[tt].mipmaps;for(let pt=0;pt<Y.length;pt++){const dt=Y[pt];y.format!==pn?Lt!==null?Nt?F&&e.compressedTexSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+tt,pt,0,0,dt.width,dt.height,Lt,dt.data):e.compressedTexImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+tt,pt,qt,dt.width,dt.height,0,dt.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):Nt?F&&e.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+tt,pt,0,0,dt.width,dt.height,Lt,vt,dt.data):e.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+tt,pt,qt,dt.width,dt.height,0,Lt,vt,dt.data)}}}else{if(Y=y.mipmaps,Nt&&ae){Y.length>0&&ht++;const tt=Tt(xt[0]);e.texStorage2D(n.TEXTURE_CUBE_MAP,ht,qt,tt.width,tt.height)}for(let tt=0;tt<6;tt++)if(et){Nt?F&&e.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+tt,0,0,0,xt[tt].width,xt[tt].height,Lt,vt,xt[tt].data):e.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+tt,0,qt,xt[tt].width,xt[tt].height,0,Lt,vt,xt[tt].data);for(let pt=0;pt<Y.length;pt++){const Bt=Y[pt].image[tt].image;Nt?F&&e.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+tt,pt+1,0,0,Bt.width,Bt.height,Lt,vt,Bt.data):e.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+tt,pt+1,qt,Bt.width,Bt.height,0,Lt,vt,Bt.data)}}else{Nt?F&&e.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+tt,0,0,0,Lt,vt,xt[tt]):e.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+tt,0,qt,Lt,vt,xt[tt]);for(let pt=0;pt<Y.length;pt++){const dt=Y[pt];Nt?F&&e.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+tt,pt+1,0,0,Lt,vt,dt.image[tt]):e.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+tt,pt+1,qt,Lt,vt,dt.image[tt])}}}m(y)&&d(n.TEXTURE_CUBE_MAP),W.__version=$.version,y.onUpdate&&y.onUpdate(y)}A.__version=y.version}function mt(A,y,L,z,$,W){const _t=s.convert(L.format,L.colorSpace),rt=s.convert(L.type),ct=E(L.internalFormat,_t,rt,L.colorSpace),Ht=i.get(y),et=i.get(L);if(et.__renderTarget=y,!Ht.__hasExternalTextures){const xt=Math.max(1,y.width>>W),At=Math.max(1,y.height>>W);$===n.TEXTURE_3D||$===n.TEXTURE_2D_ARRAY?e.texImage3D($,W,ct,xt,At,y.depth,0,_t,rt,null):e.texImage2D($,W,ct,xt,At,0,_t,rt,null)}e.bindFramebuffer(n.FRAMEBUFFER,A),Xt(y)?o.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,z,$,et.__webglTexture,0,Gt(y)):($===n.TEXTURE_2D||$>=n.TEXTURE_CUBE_MAP_POSITIVE_X&&$<=n.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&n.framebufferTexture2D(n.FRAMEBUFFER,z,$,et.__webglTexture,W),e.bindFramebuffer(n.FRAMEBUFFER,null)}function lt(A,y,L){if(n.bindRenderbuffer(n.RENDERBUFFER,A),y.depthBuffer){const z=y.depthTexture,$=z&&z.isDepthTexture?z.type:null,W=M(y.stencilBuffer,$),_t=y.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,rt=Gt(y);Xt(y)?o.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,rt,W,y.width,y.height):L?n.renderbufferStorageMultisample(n.RENDERBUFFER,rt,W,y.width,y.height):n.renderbufferStorage(n.RENDERBUFFER,W,y.width,y.height),n.framebufferRenderbuffer(n.FRAMEBUFFER,_t,n.RENDERBUFFER,A)}else{const z=y.textures;for(let $=0;$<z.length;$++){const W=z[$],_t=s.convert(W.format,W.colorSpace),rt=s.convert(W.type),ct=E(W.internalFormat,_t,rt,W.colorSpace),Ht=Gt(y);L&&Xt(y)===!1?n.renderbufferStorageMultisample(n.RENDERBUFFER,Ht,ct,y.width,y.height):Xt(y)?o.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,Ht,ct,y.width,y.height):n.renderbufferStorage(n.RENDERBUFFER,ct,y.width,y.height)}}n.bindRenderbuffer(n.RENDERBUFFER,null)}function q(A,y){if(y&&y.isWebGLCubeRenderTarget)throw new Error("Depth Texture with cube render targets is not supported");if(e.bindFramebuffer(n.FRAMEBUFFER,A),!(y.depthTexture&&y.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");const z=i.get(y.depthTexture);z.__renderTarget=y,(!z.__webglTexture||y.depthTexture.image.width!==y.width||y.depthTexture.image.height!==y.height)&&(y.depthTexture.image.width=y.width,y.depthTexture.image.height=y.height,y.depthTexture.needsUpdate=!0),K(y.depthTexture,0);const $=z.__webglTexture,W=Gt(y);if(y.depthTexture.format===gr)Xt(y)?o.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,n.DEPTH_ATTACHMENT,n.TEXTURE_2D,$,0,W):n.framebufferTexture2D(n.FRAMEBUFFER,n.DEPTH_ATTACHMENT,n.TEXTURE_2D,$,0);else if(y.depthTexture.format===br)Xt(y)?o.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,n.DEPTH_STENCIL_ATTACHMENT,n.TEXTURE_2D,$,0,W):n.framebufferTexture2D(n.FRAMEBUFFER,n.DEPTH_STENCIL_ATTACHMENT,n.TEXTURE_2D,$,0);else throw new Error("Unknown depthTexture format")}function Z(A){const y=i.get(A),L=A.isWebGLCubeRenderTarget===!0;if(y.__boundDepthTexture!==A.depthTexture){const z=A.depthTexture;if(y.__depthDisposeCallback&&y.__depthDisposeCallback(),z){const $=()=>{delete y.__boundDepthTexture,delete y.__depthDisposeCallback,z.removeEventListener("dispose",$)};z.addEventListener("dispose",$),y.__depthDisposeCallback=$}y.__boundDepthTexture=z}if(A.depthTexture&&!y.__autoAllocateDepthBuffer){if(L)throw new Error("target.depthTexture not supported in Cube render targets");q(y.__webglFramebuffer,A)}else if(L){y.__webglDepthbuffer=[];for(let z=0;z<6;z++)if(e.bindFramebuffer(n.FRAMEBUFFER,y.__webglFramebuffer[z]),y.__webglDepthbuffer[z]===void 0)y.__webglDepthbuffer[z]=n.createRenderbuffer(),lt(y.__webglDepthbuffer[z],A,!1);else{const $=A.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,W=y.__webglDepthbuffer[z];n.bindRenderbuffer(n.RENDERBUFFER,W),n.framebufferRenderbuffer(n.FRAMEBUFFER,$,n.RENDERBUFFER,W)}}else if(e.bindFramebuffer(n.FRAMEBUFFER,y.__webglFramebuffer),y.__webglDepthbuffer===void 0)y.__webglDepthbuffer=n.createRenderbuffer(),lt(y.__webglDepthbuffer,A,!1);else{const z=A.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,$=y.__webglDepthbuffer;n.bindRenderbuffer(n.RENDERBUFFER,$),n.framebufferRenderbuffer(n.FRAMEBUFFER,z,n.RENDERBUFFER,$)}e.bindFramebuffer(n.FRAMEBUFFER,null)}function at(A,y,L){const z=i.get(A);y!==void 0&&mt(z.__webglFramebuffer,A,A.texture,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,0),L!==void 0&&Z(A)}function Rt(A){const y=A.texture,L=i.get(A),z=i.get(y);A.addEventListener("dispose",S);const $=A.textures,W=A.isWebGLCubeRenderTarget===!0,_t=$.length>1;if(_t||(z.__webglTexture===void 0&&(z.__webglTexture=n.createTexture()),z.__version=y.version,a.memory.textures++),W){L.__webglFramebuffer=[];for(let rt=0;rt<6;rt++)if(y.mipmaps&&y.mipmaps.length>0){L.__webglFramebuffer[rt]=[];for(let ct=0;ct<y.mipmaps.length;ct++)L.__webglFramebuffer[rt][ct]=n.createFramebuffer()}else L.__webglFramebuffer[rt]=n.createFramebuffer()}else{if(y.mipmaps&&y.mipmaps.length>0){L.__webglFramebuffer=[];for(let rt=0;rt<y.mipmaps.length;rt++)L.__webglFramebuffer[rt]=n.createFramebuffer()}else L.__webglFramebuffer=n.createFramebuffer();if(_t)for(let rt=0,ct=$.length;rt<ct;rt++){const Ht=i.get($[rt]);Ht.__webglTexture===void 0&&(Ht.__webglTexture=n.createTexture(),a.memory.textures++)}if(A.samples>0&&Xt(A)===!1){L.__webglMultisampledFramebuffer=n.createFramebuffer(),L.__webglColorRenderbuffer=[],e.bindFramebuffer(n.FRAMEBUFFER,L.__webglMultisampledFramebuffer);for(let rt=0;rt<$.length;rt++){const ct=$[rt];L.__webglColorRenderbuffer[rt]=n.createRenderbuffer(),n.bindRenderbuffer(n.RENDERBUFFER,L.__webglColorRenderbuffer[rt]);const Ht=s.convert(ct.format,ct.colorSpace),et=s.convert(ct.type),xt=E(ct.internalFormat,Ht,et,ct.colorSpace,A.isXRRenderTarget===!0),At=Gt(A);n.renderbufferStorageMultisample(n.RENDERBUFFER,At,xt,A.width,A.height),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+rt,n.RENDERBUFFER,L.__webglColorRenderbuffer[rt])}n.bindRenderbuffer(n.RENDERBUFFER,null),A.depthBuffer&&(L.__webglDepthRenderbuffer=n.createRenderbuffer(),lt(L.__webglDepthRenderbuffer,A,!0)),e.bindFramebuffer(n.FRAMEBUFFER,null)}}if(W){e.bindTexture(n.TEXTURE_CUBE_MAP,z.__webglTexture),wt(n.TEXTURE_CUBE_MAP,y);for(let rt=0;rt<6;rt++)if(y.mipmaps&&y.mipmaps.length>0)for(let ct=0;ct<y.mipmaps.length;ct++)mt(L.__webglFramebuffer[rt][ct],A,y,n.COLOR_ATTACHMENT0,n.TEXTURE_CUBE_MAP_POSITIVE_X+rt,ct);else mt(L.__webglFramebuffer[rt],A,y,n.COLOR_ATTACHMENT0,n.TEXTURE_CUBE_MAP_POSITIVE_X+rt,0);m(y)&&d(n.TEXTURE_CUBE_MAP),e.unbindTexture()}else if(_t){for(let rt=0,ct=$.length;rt<ct;rt++){const Ht=$[rt],et=i.get(Ht);e.bindTexture(n.TEXTURE_2D,et.__webglTexture),wt(n.TEXTURE_2D,Ht),mt(L.__webglFramebuffer,A,Ht,n.COLOR_ATTACHMENT0+rt,n.TEXTURE_2D,0),m(Ht)&&d(n.TEXTURE_2D)}e.unbindTexture()}else{let rt=n.TEXTURE_2D;if((A.isWebGL3DRenderTarget||A.isWebGLArrayRenderTarget)&&(rt=A.isWebGL3DRenderTarget?n.TEXTURE_3D:n.TEXTURE_2D_ARRAY),e.bindTexture(rt,z.__webglTexture),wt(rt,y),y.mipmaps&&y.mipmaps.length>0)for(let ct=0;ct<y.mipmaps.length;ct++)mt(L.__webglFramebuffer[ct],A,y,n.COLOR_ATTACHMENT0,rt,ct);else mt(L.__webglFramebuffer,A,y,n.COLOR_ATTACHMENT0,rt,0);m(y)&&d(rt),e.unbindTexture()}A.depthBuffer&&Z(A)}function Ft(A){const y=A.textures;for(let L=0,z=y.length;L<z;L++){const $=y[L];if(m($)){const W=T(A),_t=i.get($).__webglTexture;e.bindTexture(W,_t),d(W),e.unbindTexture()}}}const Kt=[],P=[];function Ee(A){if(A.samples>0){if(Xt(A)===!1){const y=A.textures,L=A.width,z=A.height;let $=n.COLOR_BUFFER_BIT;const W=A.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,_t=i.get(A),rt=y.length>1;if(rt)for(let ct=0;ct<y.length;ct++)e.bindFramebuffer(n.FRAMEBUFFER,_t.__webglMultisampledFramebuffer),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+ct,n.RENDERBUFFER,null),e.bindFramebuffer(n.FRAMEBUFFER,_t.__webglFramebuffer),n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0+ct,n.TEXTURE_2D,null,0);e.bindFramebuffer(n.READ_FRAMEBUFFER,_t.__webglMultisampledFramebuffer),e.bindFramebuffer(n.DRAW_FRAMEBUFFER,_t.__webglFramebuffer);for(let ct=0;ct<y.length;ct++){if(A.resolveDepthBuffer&&(A.depthBuffer&&($|=n.DEPTH_BUFFER_BIT),A.stencilBuffer&&A.resolveStencilBuffer&&($|=n.STENCIL_BUFFER_BIT)),rt){n.framebufferRenderbuffer(n.READ_FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.RENDERBUFFER,_t.__webglColorRenderbuffer[ct]);const Ht=i.get(y[ct]).__webglTexture;n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,Ht,0)}n.blitFramebuffer(0,0,L,z,0,0,L,z,$,n.NEAREST),l===!0&&(Kt.length=0,P.length=0,Kt.push(n.COLOR_ATTACHMENT0+ct),A.depthBuffer&&A.resolveDepthBuffer===!1&&(Kt.push(W),P.push(W),n.invalidateFramebuffer(n.DRAW_FRAMEBUFFER,P)),n.invalidateFramebuffer(n.READ_FRAMEBUFFER,Kt))}if(e.bindFramebuffer(n.READ_FRAMEBUFFER,null),e.bindFramebuffer(n.DRAW_FRAMEBUFFER,null),rt)for(let ct=0;ct<y.length;ct++){e.bindFramebuffer(n.FRAMEBUFFER,_t.__webglMultisampledFramebuffer),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+ct,n.RENDERBUFFER,_t.__webglColorRenderbuffer[ct]);const Ht=i.get(y[ct]).__webglTexture;e.bindFramebuffer(n.FRAMEBUFFER,_t.__webglFramebuffer),n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0+ct,n.TEXTURE_2D,Ht,0)}e.bindFramebuffer(n.DRAW_FRAMEBUFFER,_t.__webglMultisampledFramebuffer)}else if(A.depthBuffer&&A.resolveDepthBuffer===!1&&l){const y=A.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT;n.invalidateFramebuffer(n.DRAW_FRAMEBUFFER,[y])}}}function Gt(A){return Math.min(r.maxSamples,A.samples)}function Xt(A){const y=i.get(A);return A.samples>0&&t.has("WEBGL_multisampled_render_to_texture")===!0&&y.__useRenderToTexture!==!1}function bt(A){const y=a.render.frame;u.get(A)!==y&&(u.set(A,y),A.update())}function ce(A,y){const L=A.colorSpace,z=A.format,$=A.type;return A.isCompressedTexture===!0||A.isVideoTexture===!0||L!==wr&&L!==ti&&(Qt.getTransfer(L)===oe?(z!==pn||$!==Gn)&&console.warn("THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):console.error("THREE.WebGLTextures: Unsupported texture color space:",L)),y}function Tt(A){return typeof HTMLImageElement<"u"&&A instanceof HTMLImageElement?(c.width=A.naturalWidth||A.width,c.height=A.naturalHeight||A.height):typeof VideoFrame<"u"&&A instanceof VideoFrame?(c.width=A.displayWidth,c.height=A.displayHeight):(c.width=A.width,c.height=A.height),c}this.allocateTextureUnit=N,this.resetTextureUnits=U,this.setTexture2D=K,this.setTexture2DArray=X,this.setTexture3D=j,this.setTextureCube=k,this.rebindTextures=at,this.setupRenderTarget=Rt,this.updateRenderTargetMipmap=Ft,this.updateMultisampleRenderTarget=Ee,this.setupDepthRenderbuffer=Z,this.setupFrameBufferTexture=mt,this.useMultisampledRTT=Xt}function Mv(n,t){function e(i,r=ti){let s;const a=Qt.getTransfer(r);if(i===Gn)return n.UNSIGNED_BYTE;if(i===Ll)return n.UNSIGNED_SHORT_4_4_4_4;if(i===Fl)return n.UNSIGNED_SHORT_5_5_5_1;if(i===Zu)return n.UNSIGNED_INT_5_9_9_9_REV;if(i===Yu)return n.BYTE;if(i===$u)return n.SHORT;if(i===os)return n.UNSIGNED_SHORT;if(i===Pl)return n.INT;if(i===Ni)return n.UNSIGNED_INT;if(i===Nn)return n.FLOAT;if(i===gs)return n.HALF_FLOAT;if(i===Ju)return n.ALPHA;if(i===Ku)return n.RGB;if(i===pn)return n.RGBA;if(i===ju)return n.LUMINANCE;if(i===Qu)return n.LUMINANCE_ALPHA;if(i===gr)return n.DEPTH_COMPONENT;if(i===br)return n.DEPTH_STENCIL;if(i===th)return n.RED;if(i===Il)return n.RED_INTEGER;if(i===eh)return n.RG;if(i===Ul)return n.RG_INTEGER;if(i===Nl)return n.RGBA_INTEGER;if(i===la||i===ca||i===ua||i===ha)if(a===oe)if(s=t.get("WEBGL_compressed_texture_s3tc_srgb"),s!==null){if(i===la)return s.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(i===ca)return s.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(i===ua)return s.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(i===ha)return s.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(s=t.get("WEBGL_compressed_texture_s3tc"),s!==null){if(i===la)return s.COMPRESSED_RGB_S3TC_DXT1_EXT;if(i===ca)return s.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(i===ua)return s.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(i===ha)return s.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(i===No||i===Bo||i===Oo||i===zo)if(s=t.get("WEBGL_compressed_texture_pvrtc"),s!==null){if(i===No)return s.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(i===Bo)return s.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(i===Oo)return s.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(i===zo)return s.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(i===ko||i===Ho||i===Vo)if(s=t.get("WEBGL_compressed_texture_etc"),s!==null){if(i===ko||i===Ho)return a===oe?s.COMPRESSED_SRGB8_ETC2:s.COMPRESSED_RGB8_ETC2;if(i===Vo)return a===oe?s.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:s.COMPRESSED_RGBA8_ETC2_EAC}else return null;if(i===Go||i===Wo||i===Xo||i===qo||i===Yo||i===$o||i===Zo||i===Jo||i===Ko||i===jo||i===Qo||i===tl||i===el||i===nl)if(s=t.get("WEBGL_compressed_texture_astc"),s!==null){if(i===Go)return a===oe?s.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:s.COMPRESSED_RGBA_ASTC_4x4_KHR;if(i===Wo)return a===oe?s.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:s.COMPRESSED_RGBA_ASTC_5x4_KHR;if(i===Xo)return a===oe?s.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:s.COMPRESSED_RGBA_ASTC_5x5_KHR;if(i===qo)return a===oe?s.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:s.COMPRESSED_RGBA_ASTC_6x5_KHR;if(i===Yo)return a===oe?s.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:s.COMPRESSED_RGBA_ASTC_6x6_KHR;if(i===$o)return a===oe?s.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:s.COMPRESSED_RGBA_ASTC_8x5_KHR;if(i===Zo)return a===oe?s.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:s.COMPRESSED_RGBA_ASTC_8x6_KHR;if(i===Jo)return a===oe?s.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:s.COMPRESSED_RGBA_ASTC_8x8_KHR;if(i===Ko)return a===oe?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:s.COMPRESSED_RGBA_ASTC_10x5_KHR;if(i===jo)return a===oe?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:s.COMPRESSED_RGBA_ASTC_10x6_KHR;if(i===Qo)return a===oe?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:s.COMPRESSED_RGBA_ASTC_10x8_KHR;if(i===tl)return a===oe?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:s.COMPRESSED_RGBA_ASTC_10x10_KHR;if(i===el)return a===oe?s.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:s.COMPRESSED_RGBA_ASTC_12x10_KHR;if(i===nl)return a===oe?s.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:s.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(i===fa||i===il||i===rl)if(s=t.get("EXT_texture_compression_bptc"),s!==null){if(i===fa)return a===oe?s.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:s.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(i===il)return s.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(i===rl)return s.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(i===nh||i===sl||i===al||i===ol)if(s=t.get("EXT_texture_compression_rgtc"),s!==null){if(i===fa)return s.COMPRESSED_RED_RGTC1_EXT;if(i===sl)return s.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(i===al)return s.COMPRESSED_RED_GREEN_RGTC2_EXT;if(i===ol)return s.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return i===Tr?n.UNSIGNED_INT_24_8:n[i]!==void 0?n[i]:null}return{convert:e}}const Sv={type:"move"};class vo{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new Ks,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new Ks,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new I,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new I),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new Ks,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new I,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new I),this._grip}dispatchEvent(t){return this._targetRay!==null&&this._targetRay.dispatchEvent(t),this._grip!==null&&this._grip.dispatchEvent(t),this._hand!==null&&this._hand.dispatchEvent(t),this}connect(t){if(t&&t.hand){const e=this._hand;if(e)for(const i of t.hand.values())this._getHandJoint(e,i)}return this.dispatchEvent({type:"connected",data:t}),this}disconnect(t){return this.dispatchEvent({type:"disconnected",data:t}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(t,e,i){let r=null,s=null,a=null;const o=this._targetRay,l=this._grip,c=this._hand;if(t&&e.session.visibilityState!=="visible-blurred"){if(c&&t.hand){a=!0;for(const _ of t.hand.values()){const m=e.getJointPose(_,i),d=this._getHandJoint(c,_);m!==null&&(d.matrix.fromArray(m.transform.matrix),d.matrix.decompose(d.position,d.rotation,d.scale),d.matrixWorldNeedsUpdate=!0,d.jointRadius=m.radius),d.visible=m!==null}const u=c.joints["index-finger-tip"],f=c.joints["thumb-tip"],h=u.position.distanceTo(f.position),p=.02,g=.005;c.inputState.pinching&&h>p+g?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:t.handedness,target:this})):!c.inputState.pinching&&h<=p-g&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:t.handedness,target:this}))}else l!==null&&t.gripSpace&&(s=e.getPose(t.gripSpace,i),s!==null&&(l.matrix.fromArray(s.transform.matrix),l.matrix.decompose(l.position,l.rotation,l.scale),l.matrixWorldNeedsUpdate=!0,s.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(s.linearVelocity)):l.hasLinearVelocity=!1,s.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(s.angularVelocity)):l.hasAngularVelocity=!1));o!==null&&(r=e.getPose(t.targetRaySpace,i),r===null&&s!==null&&(r=s),r!==null&&(o.matrix.fromArray(r.transform.matrix),o.matrix.decompose(o.position,o.rotation,o.scale),o.matrixWorldNeedsUpdate=!0,r.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(r.linearVelocity)):o.hasLinearVelocity=!1,r.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(r.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(Sv)))}return o!==null&&(o.visible=r!==null),l!==null&&(l.visible=s!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(t,e){if(t.joints[e.jointName]===void 0){const i=new Ks;i.matrixAutoUpdate=!1,i.visible=!1,t.joints[e.jointName]=i,t.add(i)}return t.joints[e.jointName]}}const Ev=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,Av=`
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

}`;class Tv{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(t,e,i){if(this.texture===null){const r=new be,s=t.properties.get(r);s.__webglTexture=e.texture,(e.depthNear!==i.depthNear||e.depthFar!==i.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=r}}getMesh(t){if(this.texture!==null&&this.mesh===null){const e=t.cameras[0].viewport,i=new ui({vertexShader:Ev,fragmentShader:Av,uniforms:{depthColor:{value:this.texture},depthWidth:{value:e.z},depthHeight:{value:e.w}}});this.mesh=new On(new Da(20,20),i)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}}class bv extends Hi{constructor(t,e){super();const i=this;let r=null,s=1,a=null,o="local-floor",l=1,c=null,u=null,f=null,h=null,p=null,g=null;const _=new Tv,m=e.getContextAttributes();let d=null,T=null;const E=[],M=[],D=new Mt;let w=null;const S=new hn;S.viewport=new he;const C=new hn;C.viewport=new he;const x=[S,C],v=new Yp;let R=null,U=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(J){let it=E[J];return it===void 0&&(it=new vo,E[J]=it),it.getTargetRaySpace()},this.getControllerGrip=function(J){let it=E[J];return it===void 0&&(it=new vo,E[J]=it),it.getGripSpace()},this.getHand=function(J){let it=E[J];return it===void 0&&(it=new vo,E[J]=it),it.getHandSpace()};function N(J){const it=M.indexOf(J.inputSource);if(it===-1)return;const mt=E[it];mt!==void 0&&(mt.update(J.inputSource,J.frame,c||a),mt.dispatchEvent({type:J.type,data:J.inputSource}))}function G(){r.removeEventListener("select",N),r.removeEventListener("selectstart",N),r.removeEventListener("selectend",N),r.removeEventListener("squeeze",N),r.removeEventListener("squeezestart",N),r.removeEventListener("squeezeend",N),r.removeEventListener("end",G),r.removeEventListener("inputsourceschange",K);for(let J=0;J<E.length;J++){const it=M[J];it!==null&&(M[J]=null,E[J].disconnect(it))}R=null,U=null,_.reset(),t.setRenderTarget(d),p=null,h=null,f=null,r=null,T=null,$t.stop(),i.isPresenting=!1,t.setPixelRatio(w),t.setSize(D.width,D.height,!1),i.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(J){s=J,i.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(J){o=J,i.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(J){c=J},this.getBaseLayer=function(){return h!==null?h:p},this.getBinding=function(){return f},this.getFrame=function(){return g},this.getSession=function(){return r},this.setSession=async function(J){if(r=J,r!==null){if(d=t.getRenderTarget(),r.addEventListener("select",N),r.addEventListener("selectstart",N),r.addEventListener("selectend",N),r.addEventListener("squeeze",N),r.addEventListener("squeezestart",N),r.addEventListener("squeezeend",N),r.addEventListener("end",G),r.addEventListener("inputsourceschange",K),m.xrCompatible!==!0&&await e.makeXRCompatible(),w=t.getPixelRatio(),t.getSize(D),r.enabledFeatures!==void 0&&r.enabledFeatures.includes("layers")){let mt=null,lt=null,q=null;m.depth&&(q=m.stencil?e.DEPTH24_STENCIL8:e.DEPTH_COMPONENT24,mt=m.stencil?br:gr,lt=m.stencil?Tr:Ni);const Z={colorFormat:e.RGBA8,depthFormat:q,scaleFactor:s};f=new XRWebGLBinding(r,e),h=f.createProjectionLayer(Z),r.updateRenderState({layers:[h]}),t.setPixelRatio(1),t.setSize(h.textureWidth,h.textureHeight,!1),T=new Bi(h.textureWidth,h.textureHeight,{format:pn,type:Gn,depthTexture:new xh(h.textureWidth,h.textureHeight,lt,void 0,void 0,void 0,void 0,void 0,void 0,mt),stencilBuffer:m.stencil,colorSpace:t.outputColorSpace,samples:m.antialias?4:0,resolveDepthBuffer:h.ignoreDepthValues===!1})}else{const mt={antialias:m.antialias,alpha:!0,depth:m.depth,stencil:m.stencil,framebufferScaleFactor:s};p=new XRWebGLLayer(r,e,mt),r.updateRenderState({baseLayer:p}),t.setPixelRatio(1),t.setSize(p.framebufferWidth,p.framebufferHeight,!1),T=new Bi(p.framebufferWidth,p.framebufferHeight,{format:pn,type:Gn,colorSpace:t.outputColorSpace,stencilBuffer:m.stencil})}T.isXRRenderTarget=!0,this.setFoveation(l),c=null,a=await r.requestReferenceSpace(o),$t.setContext(r),$t.start(),i.isPresenting=!0,i.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(r!==null)return r.environmentBlendMode},this.getDepthTexture=function(){return _.getDepthTexture()};function K(J){for(let it=0;it<J.removed.length;it++){const mt=J.removed[it],lt=M.indexOf(mt);lt>=0&&(M[lt]=null,E[lt].disconnect(mt))}for(let it=0;it<J.added.length;it++){const mt=J.added[it];let lt=M.indexOf(mt);if(lt===-1){for(let Z=0;Z<E.length;Z++)if(Z>=M.length){M.push(mt),lt=Z;break}else if(M[Z]===null){M[Z]=mt,lt=Z;break}if(lt===-1)break}const q=E[lt];q&&q.connect(mt)}}const X=new I,j=new I;function k(J,it,mt){X.setFromMatrixPosition(it.matrixWorld),j.setFromMatrixPosition(mt.matrixWorld);const lt=X.distanceTo(j),q=it.projectionMatrix.elements,Z=mt.projectionMatrix.elements,at=q[14]/(q[10]-1),Rt=q[14]/(q[10]+1),Ft=(q[9]+1)/q[5],Kt=(q[9]-1)/q[5],P=(q[8]-1)/q[0],Ee=(Z[8]+1)/Z[0],Gt=at*P,Xt=at*Ee,bt=lt/(-P+Ee),ce=bt*-P;if(it.matrixWorld.decompose(J.position,J.quaternion,J.scale),J.translateX(ce),J.translateZ(bt),J.matrixWorld.compose(J.position,J.quaternion,J.scale),J.matrixWorldInverse.copy(J.matrixWorld).invert(),q[10]===-1)J.projectionMatrix.copy(it.projectionMatrix),J.projectionMatrixInverse.copy(it.projectionMatrixInverse);else{const Tt=at+bt,A=Rt+bt,y=Gt-ce,L=Xt+(lt-ce),z=Ft*Rt/A*Tt,$=Kt*Rt/A*Tt;J.projectionMatrix.makePerspective(y,L,z,$,Tt,A),J.projectionMatrixInverse.copy(J.projectionMatrix).invert()}}function nt(J,it){it===null?J.matrixWorld.copy(J.matrix):J.matrixWorld.multiplyMatrices(it.matrixWorld,J.matrix),J.matrixWorldInverse.copy(J.matrixWorld).invert()}this.updateCamera=function(J){if(r===null)return;let it=J.near,mt=J.far;_.texture!==null&&(_.depthNear>0&&(it=_.depthNear),_.depthFar>0&&(mt=_.depthFar)),v.near=C.near=S.near=it,v.far=C.far=S.far=mt,(R!==v.near||U!==v.far)&&(r.updateRenderState({depthNear:v.near,depthFar:v.far}),R=v.near,U=v.far),S.layers.mask=J.layers.mask|2,C.layers.mask=J.layers.mask|4,v.layers.mask=S.layers.mask|C.layers.mask;const lt=J.parent,q=v.cameras;nt(v,lt);for(let Z=0;Z<q.length;Z++)nt(q[Z],lt);q.length===2?k(v,S,C):v.projectionMatrix.copy(S.projectionMatrix),ot(J,v,lt)};function ot(J,it,mt){mt===null?J.matrix.copy(it.matrixWorld):(J.matrix.copy(mt.matrixWorld),J.matrix.invert(),J.matrix.multiply(it.matrixWorld)),J.matrix.decompose(J.position,J.quaternion,J.scale),J.updateMatrixWorld(!0),J.projectionMatrix.copy(it.projectionMatrix),J.projectionMatrixInverse.copy(it.projectionMatrixInverse),J.isPerspectiveCamera&&(J.fov=ls*2*Math.atan(1/J.projectionMatrix.elements[5]),J.zoom=1)}this.getCamera=function(){return v},this.getFoveation=function(){if(!(h===null&&p===null))return l},this.setFoveation=function(J){l=J,h!==null&&(h.fixedFoveation=J),p!==null&&p.fixedFoveation!==void 0&&(p.fixedFoveation=J)},this.hasDepthSensing=function(){return _.texture!==null},this.getDepthSensingMesh=function(){return _.getMesh(v)};let gt=null;function wt(J,it){if(u=it.getViewerPose(c||a),g=it,u!==null){const mt=u.views;p!==null&&(t.setRenderTargetFramebuffer(T,p.framebuffer),t.setRenderTarget(T));let lt=!1;mt.length!==v.cameras.length&&(v.cameras.length=0,lt=!0);for(let Z=0;Z<mt.length;Z++){const at=mt[Z];let Rt=null;if(p!==null)Rt=p.getViewport(at);else{const Kt=f.getViewSubImage(h,at);Rt=Kt.viewport,Z===0&&(t.setRenderTargetTextures(T,Kt.colorTexture,h.ignoreDepthValues?void 0:Kt.depthStencilTexture),t.setRenderTarget(T))}let Ft=x[Z];Ft===void 0&&(Ft=new hn,Ft.layers.enable(Z),Ft.viewport=new he,x[Z]=Ft),Ft.matrix.fromArray(at.transform.matrix),Ft.matrix.decompose(Ft.position,Ft.quaternion,Ft.scale),Ft.projectionMatrix.fromArray(at.projectionMatrix),Ft.projectionMatrixInverse.copy(Ft.projectionMatrix).invert(),Ft.viewport.set(Rt.x,Rt.y,Rt.width,Rt.height),Z===0&&(v.matrix.copy(Ft.matrix),v.matrix.decompose(v.position,v.quaternion,v.scale)),lt===!0&&v.cameras.push(Ft)}const q=r.enabledFeatures;if(q&&q.includes("depth-sensing")){const Z=f.getDepthInformation(mt[0]);Z&&Z.isValid&&Z.texture&&_.init(t,Z,r.renderState)}}for(let mt=0;mt<E.length;mt++){const lt=M[mt],q=E[mt];lt!==null&&q!==void 0&&q.update(lt,it,c||a)}gt&&gt(J,it),it.detectedPlanes&&i.dispatchEvent({type:"planesdetected",data:it}),g=null}const $t=new Ch;$t.setAnimationLoop(wt),this.setAnimationLoop=function(J){gt=J},this.dispose=function(){}}}const Ei=new Wn,wv=new le;function Cv(n,t){function e(m,d){m.matrixAutoUpdate===!0&&m.updateMatrix(),d.value.copy(m.matrix)}function i(m,d){d.color.getRGB(m.fogColor.value,hh(n)),d.isFog?(m.fogNear.value=d.near,m.fogFar.value=d.far):d.isFogExp2&&(m.fogDensity.value=d.density)}function r(m,d,T,E,M){d.isMeshBasicMaterial||d.isMeshLambertMaterial?s(m,d):d.isMeshToonMaterial?(s(m,d),f(m,d)):d.isMeshPhongMaterial?(s(m,d),u(m,d)):d.isMeshStandardMaterial?(s(m,d),h(m,d),d.isMeshPhysicalMaterial&&p(m,d,M)):d.isMeshMatcapMaterial?(s(m,d),g(m,d)):d.isMeshDepthMaterial?s(m,d):d.isMeshDistanceMaterial?(s(m,d),_(m,d)):d.isMeshNormalMaterial?s(m,d):d.isLineBasicMaterial?(a(m,d),d.isLineDashedMaterial&&o(m,d)):d.isPointsMaterial?l(m,d,T,E):d.isSpriteMaterial?c(m,d):d.isShadowMaterial?(m.color.value.copy(d.color),m.opacity.value=d.opacity):d.isShaderMaterial&&(d.uniformsNeedUpdate=!1)}function s(m,d){m.opacity.value=d.opacity,d.color&&m.diffuse.value.copy(d.color),d.emissive&&m.emissive.value.copy(d.emissive).multiplyScalar(d.emissiveIntensity),d.map&&(m.map.value=d.map,e(d.map,m.mapTransform)),d.alphaMap&&(m.alphaMap.value=d.alphaMap,e(d.alphaMap,m.alphaMapTransform)),d.bumpMap&&(m.bumpMap.value=d.bumpMap,e(d.bumpMap,m.bumpMapTransform),m.bumpScale.value=d.bumpScale,d.side===ke&&(m.bumpScale.value*=-1)),d.normalMap&&(m.normalMap.value=d.normalMap,e(d.normalMap,m.normalMapTransform),m.normalScale.value.copy(d.normalScale),d.side===ke&&m.normalScale.value.negate()),d.displacementMap&&(m.displacementMap.value=d.displacementMap,e(d.displacementMap,m.displacementMapTransform),m.displacementScale.value=d.displacementScale,m.displacementBias.value=d.displacementBias),d.emissiveMap&&(m.emissiveMap.value=d.emissiveMap,e(d.emissiveMap,m.emissiveMapTransform)),d.specularMap&&(m.specularMap.value=d.specularMap,e(d.specularMap,m.specularMapTransform)),d.alphaTest>0&&(m.alphaTest.value=d.alphaTest);const T=t.get(d),E=T.envMap,M=T.envMapRotation;E&&(m.envMap.value=E,Ei.copy(M),Ei.x*=-1,Ei.y*=-1,Ei.z*=-1,E.isCubeTexture&&E.isRenderTargetTexture===!1&&(Ei.y*=-1,Ei.z*=-1),m.envMapRotation.value.setFromMatrix4(wv.makeRotationFromEuler(Ei)),m.flipEnvMap.value=E.isCubeTexture&&E.isRenderTargetTexture===!1?-1:1,m.reflectivity.value=d.reflectivity,m.ior.value=d.ior,m.refractionRatio.value=d.refractionRatio),d.lightMap&&(m.lightMap.value=d.lightMap,m.lightMapIntensity.value=d.lightMapIntensity,e(d.lightMap,m.lightMapTransform)),d.aoMap&&(m.aoMap.value=d.aoMap,m.aoMapIntensity.value=d.aoMapIntensity,e(d.aoMap,m.aoMapTransform))}function a(m,d){m.diffuse.value.copy(d.color),m.opacity.value=d.opacity,d.map&&(m.map.value=d.map,e(d.map,m.mapTransform))}function o(m,d){m.dashSize.value=d.dashSize,m.totalSize.value=d.dashSize+d.gapSize,m.scale.value=d.scale}function l(m,d,T,E){m.diffuse.value.copy(d.color),m.opacity.value=d.opacity,m.size.value=d.size*T,m.scale.value=E*.5,d.map&&(m.map.value=d.map,e(d.map,m.uvTransform)),d.alphaMap&&(m.alphaMap.value=d.alphaMap,e(d.alphaMap,m.alphaMapTransform)),d.alphaTest>0&&(m.alphaTest.value=d.alphaTest)}function c(m,d){m.diffuse.value.copy(d.color),m.opacity.value=d.opacity,m.rotation.value=d.rotation,d.map&&(m.map.value=d.map,e(d.map,m.mapTransform)),d.alphaMap&&(m.alphaMap.value=d.alphaMap,e(d.alphaMap,m.alphaMapTransform)),d.alphaTest>0&&(m.alphaTest.value=d.alphaTest)}function u(m,d){m.specular.value.copy(d.specular),m.shininess.value=Math.max(d.shininess,1e-4)}function f(m,d){d.gradientMap&&(m.gradientMap.value=d.gradientMap)}function h(m,d){m.metalness.value=d.metalness,d.metalnessMap&&(m.metalnessMap.value=d.metalnessMap,e(d.metalnessMap,m.metalnessMapTransform)),m.roughness.value=d.roughness,d.roughnessMap&&(m.roughnessMap.value=d.roughnessMap,e(d.roughnessMap,m.roughnessMapTransform)),d.envMap&&(m.envMapIntensity.value=d.envMapIntensity)}function p(m,d,T){m.ior.value=d.ior,d.sheen>0&&(m.sheenColor.value.copy(d.sheenColor).multiplyScalar(d.sheen),m.sheenRoughness.value=d.sheenRoughness,d.sheenColorMap&&(m.sheenColorMap.value=d.sheenColorMap,e(d.sheenColorMap,m.sheenColorMapTransform)),d.sheenRoughnessMap&&(m.sheenRoughnessMap.value=d.sheenRoughnessMap,e(d.sheenRoughnessMap,m.sheenRoughnessMapTransform))),d.clearcoat>0&&(m.clearcoat.value=d.clearcoat,m.clearcoatRoughness.value=d.clearcoatRoughness,d.clearcoatMap&&(m.clearcoatMap.value=d.clearcoatMap,e(d.clearcoatMap,m.clearcoatMapTransform)),d.clearcoatRoughnessMap&&(m.clearcoatRoughnessMap.value=d.clearcoatRoughnessMap,e(d.clearcoatRoughnessMap,m.clearcoatRoughnessMapTransform)),d.clearcoatNormalMap&&(m.clearcoatNormalMap.value=d.clearcoatNormalMap,e(d.clearcoatNormalMap,m.clearcoatNormalMapTransform),m.clearcoatNormalScale.value.copy(d.clearcoatNormalScale),d.side===ke&&m.clearcoatNormalScale.value.negate())),d.dispersion>0&&(m.dispersion.value=d.dispersion),d.iridescence>0&&(m.iridescence.value=d.iridescence,m.iridescenceIOR.value=d.iridescenceIOR,m.iridescenceThicknessMinimum.value=d.iridescenceThicknessRange[0],m.iridescenceThicknessMaximum.value=d.iridescenceThicknessRange[1],d.iridescenceMap&&(m.iridescenceMap.value=d.iridescenceMap,e(d.iridescenceMap,m.iridescenceMapTransform)),d.iridescenceThicknessMap&&(m.iridescenceThicknessMap.value=d.iridescenceThicknessMap,e(d.iridescenceThicknessMap,m.iridescenceThicknessMapTransform))),d.transmission>0&&(m.transmission.value=d.transmission,m.transmissionSamplerMap.value=T.texture,m.transmissionSamplerSize.value.set(T.width,T.height),d.transmissionMap&&(m.transmissionMap.value=d.transmissionMap,e(d.transmissionMap,m.transmissionMapTransform)),m.thickness.value=d.thickness,d.thicknessMap&&(m.thicknessMap.value=d.thicknessMap,e(d.thicknessMap,m.thicknessMapTransform)),m.attenuationDistance.value=d.attenuationDistance,m.attenuationColor.value.copy(d.attenuationColor)),d.anisotropy>0&&(m.anisotropyVector.value.set(d.anisotropy*Math.cos(d.anisotropyRotation),d.anisotropy*Math.sin(d.anisotropyRotation)),d.anisotropyMap&&(m.anisotropyMap.value=d.anisotropyMap,e(d.anisotropyMap,m.anisotropyMapTransform))),m.specularIntensity.value=d.specularIntensity,m.specularColor.value.copy(d.specularColor),d.specularColorMap&&(m.specularColorMap.value=d.specularColorMap,e(d.specularColorMap,m.specularColorMapTransform)),d.specularIntensityMap&&(m.specularIntensityMap.value=d.specularIntensityMap,e(d.specularIntensityMap,m.specularIntensityMapTransform))}function g(m,d){d.matcap&&(m.matcap.value=d.matcap)}function _(m,d){const T=t.get(d).light;m.referencePosition.value.setFromMatrixPosition(T.matrixWorld),m.nearDistance.value=T.shadow.camera.near,m.farDistance.value=T.shadow.camera.far}return{refreshFogUniforms:i,refreshMaterialUniforms:r}}function Rv(n,t,e,i){let r={},s={},a=[];const o=n.getParameter(n.MAX_UNIFORM_BUFFER_BINDINGS);function l(T,E){const M=E.program;i.uniformBlockBinding(T,M)}function c(T,E){let M=r[T.id];M===void 0&&(g(T),M=u(T),r[T.id]=M,T.addEventListener("dispose",m));const D=E.program;i.updateUBOMapping(T,D);const w=t.render.frame;s[T.id]!==w&&(h(T),s[T.id]=w)}function u(T){const E=f();T.__bindingPointIndex=E;const M=n.createBuffer(),D=T.__size,w=T.usage;return n.bindBuffer(n.UNIFORM_BUFFER,M),n.bufferData(n.UNIFORM_BUFFER,D,w),n.bindBuffer(n.UNIFORM_BUFFER,null),n.bindBufferBase(n.UNIFORM_BUFFER,E,M),M}function f(){for(let T=0;T<o;T++)if(a.indexOf(T)===-1)return a.push(T),T;return console.error("THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function h(T){const E=r[T.id],M=T.uniforms,D=T.__cache;n.bindBuffer(n.UNIFORM_BUFFER,E);for(let w=0,S=M.length;w<S;w++){const C=Array.isArray(M[w])?M[w]:[M[w]];for(let x=0,v=C.length;x<v;x++){const R=C[x];if(p(R,w,x,D)===!0){const U=R.__offset,N=Array.isArray(R.value)?R.value:[R.value];let G=0;for(let K=0;K<N.length;K++){const X=N[K],j=_(X);typeof X=="number"||typeof X=="boolean"?(R.__data[0]=X,n.bufferSubData(n.UNIFORM_BUFFER,U+G,R.__data)):X.isMatrix3?(R.__data[0]=X.elements[0],R.__data[1]=X.elements[1],R.__data[2]=X.elements[2],R.__data[3]=0,R.__data[4]=X.elements[3],R.__data[5]=X.elements[4],R.__data[6]=X.elements[5],R.__data[7]=0,R.__data[8]=X.elements[6],R.__data[9]=X.elements[7],R.__data[10]=X.elements[8],R.__data[11]=0):(X.toArray(R.__data,G),G+=j.storage/Float32Array.BYTES_PER_ELEMENT)}n.bufferSubData(n.UNIFORM_BUFFER,U,R.__data)}}}n.bindBuffer(n.UNIFORM_BUFFER,null)}function p(T,E,M,D){const w=T.value,S=E+"_"+M;if(D[S]===void 0)return typeof w=="number"||typeof w=="boolean"?D[S]=w:D[S]=w.clone(),!0;{const C=D[S];if(typeof w=="number"||typeof w=="boolean"){if(C!==w)return D[S]=w,!0}else if(C.equals(w)===!1)return C.copy(w),!0}return!1}function g(T){const E=T.uniforms;let M=0;const D=16;for(let S=0,C=E.length;S<C;S++){const x=Array.isArray(E[S])?E[S]:[E[S]];for(let v=0,R=x.length;v<R;v++){const U=x[v],N=Array.isArray(U.value)?U.value:[U.value];for(let G=0,K=N.length;G<K;G++){const X=N[G],j=_(X),k=M%D,nt=k%j.boundary,ot=k+nt;M+=nt,ot!==0&&D-ot<j.storage&&(M+=D-ot),U.__data=new Float32Array(j.storage/Float32Array.BYTES_PER_ELEMENT),U.__offset=M,M+=j.storage}}}const w=M%D;return w>0&&(M+=D-w),T.__size=M,T.__cache={},this}function _(T){const E={boundary:0,storage:0};return typeof T=="number"||typeof T=="boolean"?(E.boundary=4,E.storage=4):T.isVector2?(E.boundary=8,E.storage=8):T.isVector3||T.isColor?(E.boundary=16,E.storage=12):T.isVector4?(E.boundary=16,E.storage=16):T.isMatrix3?(E.boundary=48,E.storage=48):T.isMatrix4?(E.boundary=64,E.storage=64):T.isTexture?console.warn("THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group."):console.warn("THREE.WebGLRenderer: Unsupported uniform value type.",T),E}function m(T){const E=T.target;E.removeEventListener("dispose",m);const M=a.indexOf(E.__bindingPointIndex);a.splice(M,1),n.deleteBuffer(r[E.id]),delete r[E.id],delete s[E.id]}function d(){for(const T in r)n.deleteBuffer(r[T]);a=[],r={},s={}}return{bind:l,update:c,dispose:d}}class cy{constructor(t={}){const{canvas:e=Fd(),context:i=null,depth:r=!0,stencil:s=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:u="default",failIfMajorPerformanceCaveat:f=!1,reverseDepthBuffer:h=!1}=t;this.isWebGLRenderer=!0;let p;if(i!==null){if(typeof WebGLRenderingContext<"u"&&i instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");p=i.getContextAttributes().alpha}else p=a;const g=new Uint32Array(4),_=new Int32Array(4);let m=null,d=null;const T=[],E=[];this.domElement=e,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this._outputColorSpace=en,this.toneMapping=ai,this.toneMappingExposure=1;const M=this;let D=!1,w=0,S=0,C=null,x=-1,v=null;const R=new he,U=new he;let N=null;const G=new ee(0);let K=0,X=e.width,j=e.height,k=1,nt=null,ot=null;const gt=new he(0,0,X,j),wt=new he(0,0,X,j);let $t=!1;const J=new gh;let it=!1,mt=!1;this.transmissionResolutionScale=1;const lt=new le,q=new le,Z=new I,at=new he,Rt={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0};let Ft=!1;function Kt(){return C===null?k:1}let P=i;function Ee(b,B){return e.getContext(b,B)}try{const b={alpha:!0,depth:r,stencil:s,antialias:o,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:u,failIfMajorPerformanceCaveat:f};if("setAttribute"in e&&e.setAttribute("data-engine",`three.js r${Dl}`),e.addEventListener("webglcontextlost",tt,!1),e.addEventListener("webglcontextrestored",pt,!1),e.addEventListener("webglcontextcreationerror",dt,!1),P===null){const B="webgl2";if(P=Ee(B,b),P===null)throw Ee(B)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}}catch(b){throw console.error("THREE.WebGLRenderer: "+b.message),b}let Gt,Xt,bt,ce,Tt,A,y,L,z,$,W,_t,rt,ct,Ht,et,xt,At,Lt,vt,qt,Nt,ae,F;function ht(){Gt=new z0(P),Gt.init(),Nt=new Mv(P,Gt),Xt=new F0(P,Gt,t,Nt),bt=new xv(P,Gt),Xt.reverseDepthBuffer&&h&&bt.buffers.depth.setReversed(!0),ce=new V0(P),Tt=new av,A=new yv(P,Gt,bt,Tt,Xt,Nt,ce),y=new U0(M),L=new O0(M),z=new Zp(P),ae=new P0(P,z),$=new k0(P,z,ce,ae),W=new W0(P,$,z,ce),Lt=new G0(P,Xt,A),et=new I0(Tt),_t=new sv(M,y,L,Gt,Xt,ae,et),rt=new Cv(M,Tt),ct=new lv,Ht=new pv(Gt),At=new D0(M,y,L,bt,W,p,l),xt=new _v(M,W,Xt),F=new Rv(P,ce,Xt,bt),vt=new L0(P,Gt,ce),qt=new H0(P,Gt,ce),ce.programs=_t.programs,M.capabilities=Xt,M.extensions=Gt,M.properties=Tt,M.renderLists=ct,M.shadowMap=xt,M.state=bt,M.info=ce}ht();const Y=new bv(M,P);this.xr=Y,this.getContext=function(){return P},this.getContextAttributes=function(){return P.getContextAttributes()},this.forceContextLoss=function(){const b=Gt.get("WEBGL_lose_context");b&&b.loseContext()},this.forceContextRestore=function(){const b=Gt.get("WEBGL_lose_context");b&&b.restoreContext()},this.getPixelRatio=function(){return k},this.setPixelRatio=function(b){b!==void 0&&(k=b,this.setSize(X,j,!1))},this.getSize=function(b){return b.set(X,j)},this.setSize=function(b,B,H=!0){if(Y.isPresenting){console.warn("THREE.WebGLRenderer: Can't change size while VR device is presenting.");return}X=b,j=B,e.width=Math.floor(b*k),e.height=Math.floor(B*k),H===!0&&(e.style.width=b+"px",e.style.height=B+"px"),this.setViewport(0,0,b,B)},this.getDrawingBufferSize=function(b){return b.set(X*k,j*k).floor()},this.setDrawingBufferSize=function(b,B,H){X=b,j=B,k=H,e.width=Math.floor(b*H),e.height=Math.floor(B*H),this.setViewport(0,0,b,B)},this.getCurrentViewport=function(b){return b.copy(R)},this.getViewport=function(b){return b.copy(gt)},this.setViewport=function(b,B,H,V){b.isVector4?gt.set(b.x,b.y,b.z,b.w):gt.set(b,B,H,V),bt.viewport(R.copy(gt).multiplyScalar(k).round())},this.getScissor=function(b){return b.copy(wt)},this.setScissor=function(b,B,H,V){b.isVector4?wt.set(b.x,b.y,b.z,b.w):wt.set(b,B,H,V),bt.scissor(U.copy(wt).multiplyScalar(k).round())},this.getScissorTest=function(){return $t},this.setScissorTest=function(b){bt.setScissorTest($t=b)},this.setOpaqueSort=function(b){nt=b},this.setTransparentSort=function(b){ot=b},this.getClearColor=function(b){return b.copy(At.getClearColor())},this.setClearColor=function(){At.setClearColor.apply(At,arguments)},this.getClearAlpha=function(){return At.getClearAlpha()},this.setClearAlpha=function(){At.setClearAlpha.apply(At,arguments)},this.clear=function(b=!0,B=!0,H=!0){let V=0;if(b){let O=!1;if(C!==null){const st=C.texture.format;O=st===Nl||st===Ul||st===Il}if(O){const st=C.texture.type,ft=st===Gn||st===Ni||st===os||st===Tr||st===Ll||st===Fl,yt=At.getClearColor(),St=At.getClearAlpha(),It=yt.r,Ut=yt.g,Dt=yt.b;ft?(g[0]=It,g[1]=Ut,g[2]=Dt,g[3]=St,P.clearBufferuiv(P.COLOR,0,g)):(_[0]=It,_[1]=Ut,_[2]=Dt,_[3]=St,P.clearBufferiv(P.COLOR,0,_))}else V|=P.COLOR_BUFFER_BIT}B&&(V|=P.DEPTH_BUFFER_BIT),H&&(V|=P.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),P.clear(V)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){e.removeEventListener("webglcontextlost",tt,!1),e.removeEventListener("webglcontextrestored",pt,!1),e.removeEventListener("webglcontextcreationerror",dt,!1),At.dispose(),ct.dispose(),Ht.dispose(),Tt.dispose(),y.dispose(),L.dispose(),W.dispose(),ae.dispose(),F.dispose(),_t.dispose(),Y.dispose(),Y.removeEventListener("sessionstart",nc),Y.removeEventListener("sessionend",ic),gi.stop()};function tt(b){b.preventDefault(),console.log("THREE.WebGLRenderer: Context Lost."),D=!0}function pt(){console.log("THREE.WebGLRenderer: Context Restored."),D=!1;const b=ce.autoReset,B=xt.enabled,H=xt.autoUpdate,V=xt.needsUpdate,O=xt.type;ht(),ce.autoReset=b,xt.enabled=B,xt.autoUpdate=H,xt.needsUpdate=V,xt.type=O}function dt(b){console.error("THREE.WebGLRenderer: A WebGL context could not be created. Reason: ",b.statusMessage)}function Bt(b){const B=b.target;B.removeEventListener("dispose",Bt),de(B)}function de(b){we(b),Tt.remove(b)}function we(b){const B=Tt.get(b).programs;B!==void 0&&(B.forEach(function(H){_t.releaseProgram(H)}),b.isShaderMaterial&&_t.releaseShaderCache(b))}this.renderBufferDirect=function(b,B,H,V,O,st){B===null&&(B=Rt);const ft=O.isMesh&&O.matrixWorld.determinant()<0,yt=sf(b,B,H,V,O);bt.setMaterial(V,ft);let St=H.index,It=1;if(V.wireframe===!0){if(St=$.getWireframeAttribute(H),St===void 0)return;It=2}const Ut=H.drawRange,Dt=H.attributes.position;let Jt=Ut.start*It,ne=(Ut.start+Ut.count)*It;st!==null&&(Jt=Math.max(Jt,st.start*It),ne=Math.min(ne,(st.start+st.count)*It)),St!==null?(Jt=Math.max(Jt,0),ne=Math.min(ne,St.count)):Dt!=null&&(Jt=Math.max(Jt,0),ne=Math.min(ne,Dt.count));const ge=ne-Jt;if(ge<0||ge===1/0)return;ae.setup(O,V,yt,H,St);let pe,jt=vt;if(St!==null&&(pe=z.get(St),jt=qt,jt.setIndex(pe)),O.isMesh)V.wireframe===!0?(bt.setLineWidth(V.wireframeLinewidth*Kt()),jt.setMode(P.LINES)):jt.setMode(P.TRIANGLES);else if(O.isLine){let Pt=V.linewidth;Pt===void 0&&(Pt=1),bt.setLineWidth(Pt*Kt()),O.isLineSegments?jt.setMode(P.LINES):O.isLineLoop?jt.setMode(P.LINE_LOOP):jt.setMode(P.LINE_STRIP)}else O.isPoints?jt.setMode(P.POINTS):O.isSprite&&jt.setMode(P.TRIANGLES);if(O.isBatchedMesh)if(O._multiDrawInstances!==null)jt.renderMultiDrawInstances(O._multiDrawStarts,O._multiDrawCounts,O._multiDrawCount,O._multiDrawInstances);else if(Gt.get("WEBGL_multi_draw"))jt.renderMultiDraw(O._multiDrawStarts,O._multiDrawCounts,O._multiDrawCount);else{const Pt=O._multiDrawStarts,Te=O._multiDrawCounts,ie=O._multiDrawCount,sn=St?z.get(St).bytesPerElement:1,Gi=Tt.get(V).currentProgram.getUniforms();for(let Ve=0;Ve<ie;Ve++)Gi.setValue(P,"_gl_DrawID",Ve),jt.render(Pt[Ve]/sn,Te[Ve])}else if(O.isInstancedMesh)jt.renderInstances(Jt,ge,O.count);else if(H.isInstancedBufferGeometry){const Pt=H._maxInstanceCount!==void 0?H._maxInstanceCount:1/0,Te=Math.min(H.instanceCount,Pt);jt.renderInstances(Jt,ge,Te)}else jt.render(Jt,ge)};function re(b,B,H){b.transparent===!0&&b.side===Un&&b.forceSinglePass===!1?(b.side=ke,b.needsUpdate=!0,Es(b,B,H),b.side=ci,b.needsUpdate=!0,Es(b,B,H),b.side=Un):Es(b,B,H)}this.compile=function(b,B,H=null){H===null&&(H=b),d=Ht.get(H),d.init(B),E.push(d),H.traverseVisible(function(O){O.isLight&&O.layers.test(B.layers)&&(d.pushLight(O),O.castShadow&&d.pushShadow(O))}),b!==H&&b.traverseVisible(function(O){O.isLight&&O.layers.test(B.layers)&&(d.pushLight(O),O.castShadow&&d.pushShadow(O))}),d.setupLights();const V=new Set;return b.traverse(function(O){if(!(O.isMesh||O.isPoints||O.isLine||O.isSprite))return;const st=O.material;if(st)if(Array.isArray(st))for(let ft=0;ft<st.length;ft++){const yt=st[ft];re(yt,H,O),V.add(yt)}else re(st,H,O),V.add(st)}),E.pop(),d=null,V},this.compileAsync=function(b,B,H=null){const V=this.compile(b,B,H);return new Promise(O=>{function st(){if(V.forEach(function(ft){Tt.get(ft).currentProgram.isReady()&&V.delete(ft)}),V.size===0){O(b);return}setTimeout(st,10)}Gt.get("KHR_parallel_shader_compile")!==null?st():setTimeout(st,10)})};let rn=null;function wn(b){rn&&rn(b)}function nc(){gi.stop()}function ic(){gi.start()}const gi=new Ch;gi.setAnimationLoop(wn),typeof self<"u"&&gi.setContext(self),this.setAnimationLoop=function(b){rn=b,Y.setAnimationLoop(b),b===null?gi.stop():gi.start()},Y.addEventListener("sessionstart",nc),Y.addEventListener("sessionend",ic),this.render=function(b,B){if(B!==void 0&&B.isCamera!==!0){console.error("THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(D===!0)return;if(b.matrixWorldAutoUpdate===!0&&b.updateMatrixWorld(),B.parent===null&&B.matrixWorldAutoUpdate===!0&&B.updateMatrixWorld(),Y.enabled===!0&&Y.isPresenting===!0&&(Y.cameraAutoUpdate===!0&&Y.updateCamera(B),B=Y.getCamera()),b.isScene===!0&&b.onBeforeRender(M,b,B,C),d=Ht.get(b,E.length),d.init(B),E.push(d),q.multiplyMatrices(B.projectionMatrix,B.matrixWorldInverse),J.setFromProjectionMatrix(q),mt=this.localClippingEnabled,it=et.init(this.clippingPlanes,mt),m=ct.get(b,T.length),m.init(),T.push(m),Y.enabled===!0&&Y.isPresenting===!0){const st=M.xr.getDepthSensingMesh();st!==null&&Na(st,B,-1/0,M.sortObjects)}Na(b,B,0,M.sortObjects),m.finish(),M.sortObjects===!0&&m.sort(nt,ot),Ft=Y.enabled===!1||Y.isPresenting===!1||Y.hasDepthSensing()===!1,Ft&&At.addToRenderList(m,b),this.info.render.frame++,it===!0&&et.beginShadows();const H=d.state.shadowsArray;xt.render(H,b,B),it===!0&&et.endShadows(),this.info.autoReset===!0&&this.info.reset();const V=m.opaque,O=m.transmissive;if(d.setupLights(),B.isArrayCamera){const st=B.cameras;if(O.length>0)for(let ft=0,yt=st.length;ft<yt;ft++){const St=st[ft];sc(V,O,b,St)}Ft&&At.render(b);for(let ft=0,yt=st.length;ft<yt;ft++){const St=st[ft];rc(m,b,St,St.viewport)}}else O.length>0&&sc(V,O,b,B),Ft&&At.render(b),rc(m,b,B);C!==null&&S===0&&(A.updateMultisampleRenderTarget(C),A.updateRenderTargetMipmap(C)),b.isScene===!0&&b.onAfterRender(M,b,B),ae.resetDefaultState(),x=-1,v=null,E.pop(),E.length>0?(d=E[E.length-1],it===!0&&et.setGlobalState(M.clippingPlanes,d.state.camera)):d=null,T.pop(),T.length>0?m=T[T.length-1]:m=null};function Na(b,B,H,V){if(b.visible===!1)return;if(b.layers.test(B.layers)){if(b.isGroup)H=b.renderOrder;else if(b.isLOD)b.autoUpdate===!0&&b.update(B);else if(b.isLight)d.pushLight(b),b.castShadow&&d.pushShadow(b);else if(b.isSprite){if(!b.frustumCulled||J.intersectsSprite(b)){V&&at.setFromMatrixPosition(b.matrixWorld).applyMatrix4(q);const ft=W.update(b),yt=b.material;yt.visible&&m.push(b,ft,yt,H,at.z,null)}}else if((b.isMesh||b.isLine||b.isPoints)&&(!b.frustumCulled||J.intersectsObject(b))){const ft=W.update(b),yt=b.material;if(V&&(b.boundingSphere!==void 0?(b.boundingSphere===null&&b.computeBoundingSphere(),at.copy(b.boundingSphere.center)):(ft.boundingSphere===null&&ft.computeBoundingSphere(),at.copy(ft.boundingSphere.center)),at.applyMatrix4(b.matrixWorld).applyMatrix4(q)),Array.isArray(yt)){const St=ft.groups;for(let It=0,Ut=St.length;It<Ut;It++){const Dt=St[It],Jt=yt[Dt.materialIndex];Jt&&Jt.visible&&m.push(b,ft,Jt,H,at.z,Dt)}}else yt.visible&&m.push(b,ft,yt,H,at.z,null)}}const st=b.children;for(let ft=0,yt=st.length;ft<yt;ft++)Na(st[ft],B,H,V)}function rc(b,B,H,V){const O=b.opaque,st=b.transmissive,ft=b.transparent;d.setupLightsView(H),it===!0&&et.setGlobalState(M.clippingPlanes,H),V&&bt.viewport(R.copy(V)),O.length>0&&Ss(O,B,H),st.length>0&&Ss(st,B,H),ft.length>0&&Ss(ft,B,H),bt.buffers.depth.setTest(!0),bt.buffers.depth.setMask(!0),bt.buffers.color.setMask(!0),bt.setPolygonOffset(!1)}function sc(b,B,H,V){if((H.isScene===!0?H.overrideMaterial:null)!==null)return;d.state.transmissionRenderTarget[V.id]===void 0&&(d.state.transmissionRenderTarget[V.id]=new Bi(1,1,{generateMipmaps:!0,type:Gt.has("EXT_color_buffer_half_float")||Gt.has("EXT_color_buffer_float")?gs:Gn,minFilter:Di,samples:4,stencilBuffer:s,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:Qt.workingColorSpace}));const st=d.state.transmissionRenderTarget[V.id],ft=V.viewport||R;st.setSize(ft.z*M.transmissionResolutionScale,ft.w*M.transmissionResolutionScale);const yt=M.getRenderTarget();M.setRenderTarget(st),M.getClearColor(G),K=M.getClearAlpha(),K<1&&M.setClearColor(16777215,.5),M.clear(),Ft&&At.render(H);const St=M.toneMapping;M.toneMapping=ai;const It=V.viewport;if(V.viewport!==void 0&&(V.viewport=void 0),d.setupLightsView(V),it===!0&&et.setGlobalState(M.clippingPlanes,V),Ss(b,H,V),A.updateMultisampleRenderTarget(st),A.updateRenderTargetMipmap(st),Gt.has("WEBGL_multisampled_render_to_texture")===!1){let Ut=!1;for(let Dt=0,Jt=B.length;Dt<Jt;Dt++){const ne=B[Dt],ge=ne.object,pe=ne.geometry,jt=ne.material,Pt=ne.group;if(jt.side===Un&&ge.layers.test(V.layers)){const Te=jt.side;jt.side=ke,jt.needsUpdate=!0,ac(ge,H,V,pe,jt,Pt),jt.side=Te,jt.needsUpdate=!0,Ut=!0}}Ut===!0&&(A.updateMultisampleRenderTarget(st),A.updateRenderTargetMipmap(st))}M.setRenderTarget(yt),M.setClearColor(G,K),It!==void 0&&(V.viewport=It),M.toneMapping=St}function Ss(b,B,H){const V=B.isScene===!0?B.overrideMaterial:null;for(let O=0,st=b.length;O<st;O++){const ft=b[O],yt=ft.object,St=ft.geometry,It=V===null?ft.material:V,Ut=ft.group;yt.layers.test(H.layers)&&ac(yt,B,H,St,It,Ut)}}function ac(b,B,H,V,O,st){b.onBeforeRender(M,B,H,V,O,st),b.modelViewMatrix.multiplyMatrices(H.matrixWorldInverse,b.matrixWorld),b.normalMatrix.getNormalMatrix(b.modelViewMatrix),O.onBeforeRender(M,B,H,V,b,st),O.transparent===!0&&O.side===Un&&O.forceSinglePass===!1?(O.side=ke,O.needsUpdate=!0,M.renderBufferDirect(H,B,V,O,b,st),O.side=ci,O.needsUpdate=!0,M.renderBufferDirect(H,B,V,O,b,st),O.side=Un):M.renderBufferDirect(H,B,V,O,b,st),b.onAfterRender(M,B,H,V,O,st)}function Es(b,B,H){B.isScene!==!0&&(B=Rt);const V=Tt.get(b),O=d.state.lights,st=d.state.shadowsArray,ft=O.state.version,yt=_t.getParameters(b,O.state,st,B,H),St=_t.getProgramCacheKey(yt);let It=V.programs;V.environment=b.isMeshStandardMaterial?B.environment:null,V.fog=B.fog,V.envMap=(b.isMeshStandardMaterial?L:y).get(b.envMap||V.environment),V.envMapRotation=V.environment!==null&&b.envMap===null?B.environmentRotation:b.envMapRotation,It===void 0&&(b.addEventListener("dispose",Bt),It=new Map,V.programs=It);let Ut=It.get(St);if(Ut!==void 0){if(V.currentProgram===Ut&&V.lightsStateVersion===ft)return lc(b,yt),Ut}else yt.uniforms=_t.getUniforms(b),b.onBeforeCompile(yt,M),Ut=_t.acquireProgram(yt,St),It.set(St,Ut),V.uniforms=yt.uniforms;const Dt=V.uniforms;return(!b.isShaderMaterial&&!b.isRawShaderMaterial||b.clipping===!0)&&(Dt.clippingPlanes=et.uniform),lc(b,yt),V.needsLights=of(b),V.lightsStateVersion=ft,V.needsLights&&(Dt.ambientLightColor.value=O.state.ambient,Dt.lightProbe.value=O.state.probe,Dt.directionalLights.value=O.state.directional,Dt.directionalLightShadows.value=O.state.directionalShadow,Dt.spotLights.value=O.state.spot,Dt.spotLightShadows.value=O.state.spotShadow,Dt.rectAreaLights.value=O.state.rectArea,Dt.ltc_1.value=O.state.rectAreaLTC1,Dt.ltc_2.value=O.state.rectAreaLTC2,Dt.pointLights.value=O.state.point,Dt.pointLightShadows.value=O.state.pointShadow,Dt.hemisphereLights.value=O.state.hemi,Dt.directionalShadowMap.value=O.state.directionalShadowMap,Dt.directionalShadowMatrix.value=O.state.directionalShadowMatrix,Dt.spotShadowMap.value=O.state.spotShadowMap,Dt.spotLightMatrix.value=O.state.spotLightMatrix,Dt.spotLightMap.value=O.state.spotLightMap,Dt.pointShadowMap.value=O.state.pointShadowMap,Dt.pointShadowMatrix.value=O.state.pointShadowMatrix),V.currentProgram=Ut,V.uniformsList=null,Ut}function oc(b){if(b.uniformsList===null){const B=b.currentProgram.getUniforms();b.uniformsList=pa.seqWithValue(B.seq,b.uniforms)}return b.uniformsList}function lc(b,B){const H=Tt.get(b);H.outputColorSpace=B.outputColorSpace,H.batching=B.batching,H.batchingColor=B.batchingColor,H.instancing=B.instancing,H.instancingColor=B.instancingColor,H.instancingMorph=B.instancingMorph,H.skinning=B.skinning,H.morphTargets=B.morphTargets,H.morphNormals=B.morphNormals,H.morphColors=B.morphColors,H.morphTargetsCount=B.morphTargetsCount,H.numClippingPlanes=B.numClippingPlanes,H.numIntersection=B.numClipIntersection,H.vertexAlphas=B.vertexAlphas,H.vertexTangents=B.vertexTangents,H.toneMapping=B.toneMapping}function sf(b,B,H,V,O){B.isScene!==!0&&(B=Rt),A.resetTextureUnits();const st=B.fog,ft=V.isMeshStandardMaterial?B.environment:null,yt=C===null?M.outputColorSpace:C.isXRRenderTarget===!0?C.texture.colorSpace:wr,St=(V.isMeshStandardMaterial?L:y).get(V.envMap||ft),It=V.vertexColors===!0&&!!H.attributes.color&&H.attributes.color.itemSize===4,Ut=!!H.attributes.tangent&&(!!V.normalMap||V.anisotropy>0),Dt=!!H.morphAttributes.position,Jt=!!H.morphAttributes.normal,ne=!!H.morphAttributes.color;let ge=ai;V.toneMapped&&(C===null||C.isXRRenderTarget===!0)&&(ge=M.toneMapping);const pe=H.morphAttributes.position||H.morphAttributes.normal||H.morphAttributes.color,jt=pe!==void 0?pe.length:0,Pt=Tt.get(V),Te=d.state.lights;if(it===!0&&(mt===!0||b!==v)){const Ue=b===v&&V.id===x;et.setState(V,b,Ue)}let ie=!1;V.version===Pt.__version?(Pt.needsLights&&Pt.lightsStateVersion!==Te.state.version||Pt.outputColorSpace!==yt||O.isBatchedMesh&&Pt.batching===!1||!O.isBatchedMesh&&Pt.batching===!0||O.isBatchedMesh&&Pt.batchingColor===!0&&O.colorTexture===null||O.isBatchedMesh&&Pt.batchingColor===!1&&O.colorTexture!==null||O.isInstancedMesh&&Pt.instancing===!1||!O.isInstancedMesh&&Pt.instancing===!0||O.isSkinnedMesh&&Pt.skinning===!1||!O.isSkinnedMesh&&Pt.skinning===!0||O.isInstancedMesh&&Pt.instancingColor===!0&&O.instanceColor===null||O.isInstancedMesh&&Pt.instancingColor===!1&&O.instanceColor!==null||O.isInstancedMesh&&Pt.instancingMorph===!0&&O.morphTexture===null||O.isInstancedMesh&&Pt.instancingMorph===!1&&O.morphTexture!==null||Pt.envMap!==St||V.fog===!0&&Pt.fog!==st||Pt.numClippingPlanes!==void 0&&(Pt.numClippingPlanes!==et.numPlanes||Pt.numIntersection!==et.numIntersection)||Pt.vertexAlphas!==It||Pt.vertexTangents!==Ut||Pt.morphTargets!==Dt||Pt.morphNormals!==Jt||Pt.morphColors!==ne||Pt.toneMapping!==ge||Pt.morphTargetsCount!==jt)&&(ie=!0):(ie=!0,Pt.__version=V.version);let sn=Pt.currentProgram;ie===!0&&(sn=Es(V,B,O));let Gi=!1,Ve=!1,Fr=!1;const ue=sn.getUniforms(),je=Pt.uniforms;if(bt.useProgram(sn.program)&&(Gi=!0,Ve=!0,Fr=!0),V.id!==x&&(x=V.id,Ve=!0),Gi||v!==b){bt.buffers.depth.getReversed()?(lt.copy(b.projectionMatrix),Ud(lt),Nd(lt),ue.setValue(P,"projectionMatrix",lt)):ue.setValue(P,"projectionMatrix",b.projectionMatrix),ue.setValue(P,"viewMatrix",b.matrixWorldInverse);const Oe=ue.map.cameraPosition;Oe!==void 0&&Oe.setValue(P,Z.setFromMatrixPosition(b.matrixWorld)),Xt.logarithmicDepthBuffer&&ue.setValue(P,"logDepthBufFC",2/(Math.log(b.far+1)/Math.LN2)),(V.isMeshPhongMaterial||V.isMeshToonMaterial||V.isMeshLambertMaterial||V.isMeshBasicMaterial||V.isMeshStandardMaterial||V.isShaderMaterial)&&ue.setValue(P,"isOrthographic",b.isOrthographicCamera===!0),v!==b&&(v=b,Ve=!0,Fr=!0)}if(O.isSkinnedMesh){ue.setOptional(P,O,"bindMatrix"),ue.setOptional(P,O,"bindMatrixInverse");const Ue=O.skeleton;Ue&&(Ue.boneTexture===null&&Ue.computeBoneTexture(),ue.setValue(P,"boneTexture",Ue.boneTexture,A))}O.isBatchedMesh&&(ue.setOptional(P,O,"batchingTexture"),ue.setValue(P,"batchingTexture",O._matricesTexture,A),ue.setOptional(P,O,"batchingIdTexture"),ue.setValue(P,"batchingIdTexture",O._indirectTexture,A),ue.setOptional(P,O,"batchingColorTexture"),O._colorsTexture!==null&&ue.setValue(P,"batchingColorTexture",O._colorsTexture,A));const Qe=H.morphAttributes;if((Qe.position!==void 0||Qe.normal!==void 0||Qe.color!==void 0)&&Lt.update(O,H,sn),(Ve||Pt.receiveShadow!==O.receiveShadow)&&(Pt.receiveShadow=O.receiveShadow,ue.setValue(P,"receiveShadow",O.receiveShadow)),V.isMeshGouraudMaterial&&V.envMap!==null&&(je.envMap.value=St,je.flipEnvMap.value=St.isCubeTexture&&St.isRenderTargetTexture===!1?-1:1),V.isMeshStandardMaterial&&V.envMap===null&&B.environment!==null&&(je.envMapIntensity.value=B.environmentIntensity),Ve&&(ue.setValue(P,"toneMappingExposure",M.toneMappingExposure),Pt.needsLights&&af(je,Fr),st&&V.fog===!0&&rt.refreshFogUniforms(je,st),rt.refreshMaterialUniforms(je,V,k,j,d.state.transmissionRenderTarget[b.id]),pa.upload(P,oc(Pt),je,A)),V.isShaderMaterial&&V.uniformsNeedUpdate===!0&&(pa.upload(P,oc(Pt),je,A),V.uniformsNeedUpdate=!1),V.isSpriteMaterial&&ue.setValue(P,"center",O.center),ue.setValue(P,"modelViewMatrix",O.modelViewMatrix),ue.setValue(P,"normalMatrix",O.normalMatrix),ue.setValue(P,"modelMatrix",O.matrixWorld),V.isShaderMaterial||V.isRawShaderMaterial){const Ue=V.uniformsGroups;for(let Oe=0,Ba=Ue.length;Oe<Ba;Oe++){const _i=Ue[Oe];F.update(_i,sn),F.bind(_i,sn)}}return sn}function af(b,B){b.ambientLightColor.needsUpdate=B,b.lightProbe.needsUpdate=B,b.directionalLights.needsUpdate=B,b.directionalLightShadows.needsUpdate=B,b.pointLights.needsUpdate=B,b.pointLightShadows.needsUpdate=B,b.spotLights.needsUpdate=B,b.spotLightShadows.needsUpdate=B,b.rectAreaLights.needsUpdate=B,b.hemisphereLights.needsUpdate=B}function of(b){return b.isMeshLambertMaterial||b.isMeshToonMaterial||b.isMeshPhongMaterial||b.isMeshStandardMaterial||b.isShadowMaterial||b.isShaderMaterial&&b.lights===!0}this.getActiveCubeFace=function(){return w},this.getActiveMipmapLevel=function(){return S},this.getRenderTarget=function(){return C},this.setRenderTargetTextures=function(b,B,H){Tt.get(b.texture).__webglTexture=B,Tt.get(b.depthTexture).__webglTexture=H;const V=Tt.get(b);V.__hasExternalTextures=!0,V.__autoAllocateDepthBuffer=H===void 0,V.__autoAllocateDepthBuffer||Gt.has("WEBGL_multisampled_render_to_texture")===!0&&(console.warn("THREE.WebGLRenderer: Render-to-texture extension was disabled because an external texture was provided"),V.__useRenderToTexture=!1)},this.setRenderTargetFramebuffer=function(b,B){const H=Tt.get(b);H.__webglFramebuffer=B,H.__useDefaultFramebuffer=B===void 0};const lf=P.createFramebuffer();this.setRenderTarget=function(b,B=0,H=0){C=b,w=B,S=H;let V=!0,O=null,st=!1,ft=!1;if(b){const St=Tt.get(b);if(St.__useDefaultFramebuffer!==void 0)bt.bindFramebuffer(P.FRAMEBUFFER,null),V=!1;else if(St.__webglFramebuffer===void 0)A.setupRenderTarget(b);else if(St.__hasExternalTextures)A.rebindTextures(b,Tt.get(b.texture).__webglTexture,Tt.get(b.depthTexture).__webglTexture);else if(b.depthBuffer){const Dt=b.depthTexture;if(St.__boundDepthTexture!==Dt){if(Dt!==null&&Tt.has(Dt)&&(b.width!==Dt.image.width||b.height!==Dt.image.height))throw new Error("WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.");A.setupDepthRenderbuffer(b)}}const It=b.texture;(It.isData3DTexture||It.isDataArrayTexture||It.isCompressedArrayTexture)&&(ft=!0);const Ut=Tt.get(b).__webglFramebuffer;b.isWebGLCubeRenderTarget?(Array.isArray(Ut[B])?O=Ut[B][H]:O=Ut[B],st=!0):b.samples>0&&A.useMultisampledRTT(b)===!1?O=Tt.get(b).__webglMultisampledFramebuffer:Array.isArray(Ut)?O=Ut[H]:O=Ut,R.copy(b.viewport),U.copy(b.scissor),N=b.scissorTest}else R.copy(gt).multiplyScalar(k).floor(),U.copy(wt).multiplyScalar(k).floor(),N=$t;if(H!==0&&(O=lf),bt.bindFramebuffer(P.FRAMEBUFFER,O)&&V&&bt.drawBuffers(b,O),bt.viewport(R),bt.scissor(U),bt.setScissorTest(N),st){const St=Tt.get(b.texture);P.framebufferTexture2D(P.FRAMEBUFFER,P.COLOR_ATTACHMENT0,P.TEXTURE_CUBE_MAP_POSITIVE_X+B,St.__webglTexture,H)}else if(ft){const St=Tt.get(b.texture),It=B;P.framebufferTextureLayer(P.FRAMEBUFFER,P.COLOR_ATTACHMENT0,St.__webglTexture,H,It)}else if(b!==null&&H!==0){const St=Tt.get(b.texture);P.framebufferTexture2D(P.FRAMEBUFFER,P.COLOR_ATTACHMENT0,P.TEXTURE_2D,St.__webglTexture,H)}x=-1},this.readRenderTargetPixels=function(b,B,H,V,O,st,ft){if(!(b&&b.isWebGLRenderTarget)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let yt=Tt.get(b).__webglFramebuffer;if(b.isWebGLCubeRenderTarget&&ft!==void 0&&(yt=yt[ft]),yt){bt.bindFramebuffer(P.FRAMEBUFFER,yt);try{const St=b.texture,It=St.format,Ut=St.type;if(!Xt.textureFormatReadable(It)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(!Xt.textureTypeReadable(Ut)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}B>=0&&B<=b.width-V&&H>=0&&H<=b.height-O&&P.readPixels(B,H,V,O,Nt.convert(It),Nt.convert(Ut),st)}finally{const St=C!==null?Tt.get(C).__webglFramebuffer:null;bt.bindFramebuffer(P.FRAMEBUFFER,St)}}},this.readRenderTargetPixelsAsync=async function(b,B,H,V,O,st,ft){if(!(b&&b.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let yt=Tt.get(b).__webglFramebuffer;if(b.isWebGLCubeRenderTarget&&ft!==void 0&&(yt=yt[ft]),yt){const St=b.texture,It=St.format,Ut=St.type;if(!Xt.textureFormatReadable(It))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(!Xt.textureTypeReadable(Ut))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");if(B>=0&&B<=b.width-V&&H>=0&&H<=b.height-O){bt.bindFramebuffer(P.FRAMEBUFFER,yt);const Dt=P.createBuffer();P.bindBuffer(P.PIXEL_PACK_BUFFER,Dt),P.bufferData(P.PIXEL_PACK_BUFFER,st.byteLength,P.STREAM_READ),P.readPixels(B,H,V,O,Nt.convert(It),Nt.convert(Ut),0);const Jt=C!==null?Tt.get(C).__webglFramebuffer:null;bt.bindFramebuffer(P.FRAMEBUFFER,Jt);const ne=P.fenceSync(P.SYNC_GPU_COMMANDS_COMPLETE,0);return P.flush(),await Id(P,ne,4),P.bindBuffer(P.PIXEL_PACK_BUFFER,Dt),P.getBufferSubData(P.PIXEL_PACK_BUFFER,0,st),P.deleteBuffer(Dt),P.deleteSync(ne),st}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")}},this.copyFramebufferToTexture=function(b,B=null,H=0){b.isTexture!==!0&&(lr("WebGLRenderer: copyFramebufferToTexture function signature has changed."),B=arguments[0]||null,b=arguments[1]);const V=Math.pow(2,-H),O=Math.floor(b.image.width*V),st=Math.floor(b.image.height*V),ft=B!==null?B.x:0,yt=B!==null?B.y:0;A.setTexture2D(b,0),P.copyTexSubImage2D(P.TEXTURE_2D,H,0,0,ft,yt,O,st),bt.unbindTexture()};const cf=P.createFramebuffer(),uf=P.createFramebuffer();this.copyTextureToTexture=function(b,B,H=null,V=null,O=0,st=null){b.isTexture!==!0&&(lr("WebGLRenderer: copyTextureToTexture function signature has changed."),V=arguments[0]||null,b=arguments[1],B=arguments[2],st=arguments[3]||0,H=null),st===null&&(O!==0?(lr("WebGLRenderer: copyTextureToTexture function signature has changed to support src and dst mipmap levels."),st=O,O=0):st=0);let ft,yt,St,It,Ut,Dt,Jt,ne,ge;const pe=b.isCompressedTexture?b.mipmaps[st]:b.image;if(H!==null)ft=H.max.x-H.min.x,yt=H.max.y-H.min.y,St=H.isBox3?H.max.z-H.min.z:1,It=H.min.x,Ut=H.min.y,Dt=H.isBox3?H.min.z:0;else{const Qe=Math.pow(2,-O);ft=Math.floor(pe.width*Qe),yt=Math.floor(pe.height*Qe),b.isDataArrayTexture?St=pe.depth:b.isData3DTexture?St=Math.floor(pe.depth*Qe):St=1,It=0,Ut=0,Dt=0}V!==null?(Jt=V.x,ne=V.y,ge=V.z):(Jt=0,ne=0,ge=0);const jt=Nt.convert(B.format),Pt=Nt.convert(B.type);let Te;B.isData3DTexture?(A.setTexture3D(B,0),Te=P.TEXTURE_3D):B.isDataArrayTexture||B.isCompressedArrayTexture?(A.setTexture2DArray(B,0),Te=P.TEXTURE_2D_ARRAY):(A.setTexture2D(B,0),Te=P.TEXTURE_2D),P.pixelStorei(P.UNPACK_FLIP_Y_WEBGL,B.flipY),P.pixelStorei(P.UNPACK_PREMULTIPLY_ALPHA_WEBGL,B.premultiplyAlpha),P.pixelStorei(P.UNPACK_ALIGNMENT,B.unpackAlignment);const ie=P.getParameter(P.UNPACK_ROW_LENGTH),sn=P.getParameter(P.UNPACK_IMAGE_HEIGHT),Gi=P.getParameter(P.UNPACK_SKIP_PIXELS),Ve=P.getParameter(P.UNPACK_SKIP_ROWS),Fr=P.getParameter(P.UNPACK_SKIP_IMAGES);P.pixelStorei(P.UNPACK_ROW_LENGTH,pe.width),P.pixelStorei(P.UNPACK_IMAGE_HEIGHT,pe.height),P.pixelStorei(P.UNPACK_SKIP_PIXELS,It),P.pixelStorei(P.UNPACK_SKIP_ROWS,Ut),P.pixelStorei(P.UNPACK_SKIP_IMAGES,Dt);const ue=b.isDataArrayTexture||b.isData3DTexture,je=B.isDataArrayTexture||B.isData3DTexture;if(b.isDepthTexture){const Qe=Tt.get(b),Ue=Tt.get(B),Oe=Tt.get(Qe.__renderTarget),Ba=Tt.get(Ue.__renderTarget);bt.bindFramebuffer(P.READ_FRAMEBUFFER,Oe.__webglFramebuffer),bt.bindFramebuffer(P.DRAW_FRAMEBUFFER,Ba.__webglFramebuffer);for(let _i=0;_i<St;_i++)ue&&(P.framebufferTextureLayer(P.READ_FRAMEBUFFER,P.COLOR_ATTACHMENT0,Tt.get(b).__webglTexture,O,Dt+_i),P.framebufferTextureLayer(P.DRAW_FRAMEBUFFER,P.COLOR_ATTACHMENT0,Tt.get(B).__webglTexture,st,ge+_i)),P.blitFramebuffer(It,Ut,ft,yt,Jt,ne,ft,yt,P.DEPTH_BUFFER_BIT,P.NEAREST);bt.bindFramebuffer(P.READ_FRAMEBUFFER,null),bt.bindFramebuffer(P.DRAW_FRAMEBUFFER,null)}else if(O!==0||b.isRenderTargetTexture||Tt.has(b)){const Qe=Tt.get(b),Ue=Tt.get(B);bt.bindFramebuffer(P.READ_FRAMEBUFFER,cf),bt.bindFramebuffer(P.DRAW_FRAMEBUFFER,uf);for(let Oe=0;Oe<St;Oe++)ue?P.framebufferTextureLayer(P.READ_FRAMEBUFFER,P.COLOR_ATTACHMENT0,Qe.__webglTexture,O,Dt+Oe):P.framebufferTexture2D(P.READ_FRAMEBUFFER,P.COLOR_ATTACHMENT0,P.TEXTURE_2D,Qe.__webglTexture,O),je?P.framebufferTextureLayer(P.DRAW_FRAMEBUFFER,P.COLOR_ATTACHMENT0,Ue.__webglTexture,st,ge+Oe):P.framebufferTexture2D(P.DRAW_FRAMEBUFFER,P.COLOR_ATTACHMENT0,P.TEXTURE_2D,Ue.__webglTexture,st),O!==0?P.blitFramebuffer(It,Ut,ft,yt,Jt,ne,ft,yt,P.COLOR_BUFFER_BIT,P.NEAREST):je?P.copyTexSubImage3D(Te,st,Jt,ne,ge+Oe,It,Ut,ft,yt):P.copyTexSubImage2D(Te,st,Jt,ne,It,Ut,ft,yt);bt.bindFramebuffer(P.READ_FRAMEBUFFER,null),bt.bindFramebuffer(P.DRAW_FRAMEBUFFER,null)}else je?b.isDataTexture||b.isData3DTexture?P.texSubImage3D(Te,st,Jt,ne,ge,ft,yt,St,jt,Pt,pe.data):B.isCompressedArrayTexture?P.compressedTexSubImage3D(Te,st,Jt,ne,ge,ft,yt,St,jt,pe.data):P.texSubImage3D(Te,st,Jt,ne,ge,ft,yt,St,jt,Pt,pe):b.isDataTexture?P.texSubImage2D(P.TEXTURE_2D,st,Jt,ne,ft,yt,jt,Pt,pe.data):b.isCompressedTexture?P.compressedTexSubImage2D(P.TEXTURE_2D,st,Jt,ne,pe.width,pe.height,jt,pe.data):P.texSubImage2D(P.TEXTURE_2D,st,Jt,ne,ft,yt,jt,Pt,pe);P.pixelStorei(P.UNPACK_ROW_LENGTH,ie),P.pixelStorei(P.UNPACK_IMAGE_HEIGHT,sn),P.pixelStorei(P.UNPACK_SKIP_PIXELS,Gi),P.pixelStorei(P.UNPACK_SKIP_ROWS,Ve),P.pixelStorei(P.UNPACK_SKIP_IMAGES,Fr),st===0&&B.generateMipmaps&&P.generateMipmap(Te),bt.unbindTexture()},this.copyTextureToTexture3D=function(b,B,H=null,V=null,O=0){return b.isTexture!==!0&&(lr("WebGLRenderer: copyTextureToTexture3D function signature has changed."),H=arguments[0]||null,V=arguments[1]||null,b=arguments[2],B=arguments[3],O=arguments[4]||0),lr('WebGLRenderer: copyTextureToTexture3D function has been deprecated. Use "copyTextureToTexture" instead.'),this.copyTextureToTexture(b,B,H,V,O)},this.initRenderTarget=function(b){Tt.get(b).__webglFramebuffer===void 0&&A.setupRenderTarget(b)},this.initTexture=function(b){b.isCubeTexture?A.setTextureCube(b,0):b.isData3DTexture?A.setTexture3D(b,0):b.isDataArrayTexture||b.isCompressedArrayTexture?A.setTexture2DArray(b,0):A.setTexture2D(b,0),bt.unbindTexture()},this.resetState=function(){w=0,S=0,C=null,bt.reset(),ae.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return Bn}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(t){this._outputColorSpace=t;const e=this.getContext();e.drawingBufferColorspace=Qt._getDrawingBufferColorSpace(t),e.unpackColorSpace=Qt._getUnpackColorSpace()}}const ei=n=>String(n??"").trim().toUpperCase();function Fh(n){if(!(n!=null&&n.clipBoundaryVisible))return null;const t=Array.from(n.invertBlockMatrix??[]);if(t.length!==12||!t.every(Number.isFinite))return null;const e=n.vertices.map(({x:i,y:r})=>new I(t[0]*i+t[1]*r+t[3],t[4]*i+t[5]*r+t[7],t[8]*i+t[9]*r+t[11]));if(e.length===2){const[i,r]=n.vertices;return Fh({...n,vertices:[i,{x:r.x,y:i.y},r,{x:i.x,y:r.y}]})}return e.length>=3&&e.length<=256&&e.every(i=>i.toArray().every(Number.isFinite))?e:null}function Ih(n,t){var s;const e=new Map(n==null?void 0:n.map(a=>[ei(a.handle),a.entries])),i=new Map(t==null?void 0:t.map(a=>[ei(a.handle),Fh(a)])),r=new Map;for(const[a,o]of e){const l=(s=e.get(ei(o==null?void 0:o.ACAD_FILTER)))==null?void 0:s.SPATIAL;l&&i.get(ei(l))&&r.set(a,i.get(ei(l)))}return r}function Dv(n){const t=new TextDecoder().decode(n);if(!t.includes("SPATIAL_FILTER"))return new Map;const e=[],i=[],r=[],s=/[^\r\n]*(?:\r\n|\n|\r|$)/g,a=()=>{var h;return(h=s.exec(t))==null?void 0:h[0].trim()};let o,l,c;const u=()=>{o==="DICTIONARY"&&(l.entries.ACAD_FILTER||l.entries.SPATIAL)&&e.push(l),o==="SPATIAL_FILTER"&&(l.invertBlockMatrix=l.values.slice(-24,-12),i.push(l)),o==="INSERT"&&l.dictionary&&r.push(l)};for(;s.lastIndex<t.length;){const h=Number(a()),p=a();h===0&&(u(),o=p,c=null,l=o==="DICTIONARY"?{entries:{}}:o==="SPATIAL_FILTER"?{vertices:[],values:[]}:o==="INSERT"?{}:null),l&&(h===5&&(l.handle=p),o==="DICTIONARY"?(h===3&&(c=p),c&&(h===350||h===360)&&(l.entries[c]=p,c=null)):o==="INSERT"?(h===102&&(l.inDictionary=p==="{ACAD_XDICTIONARY"),h===360&&l.inDictionary&&(l.dictionary=p)):(h===71&&(l.clipBoundaryVisible=p==="1"),h===10&&l.vertices.push({x:Number(p),y:NaN}),h===20&&l.vertices.length&&(l.vertices.at(-1).y=Number(p)),h===40&&l.values.push(Number(p))))}u();const f=Ih(e,i);return new Map(r.filter(h=>f.has(ei(h.dictionary))).map(h=>[ei(h.handle),f.get(ei(h.dictionary))]))}function Pv(n,t){if(!t)return;const e=t.map(()=>new Mt),i=new Map,r=new he,s=new I,a=new le,o=new le,l=new le,c=new he;let u=!1;function f(g,_){g.getCurrentViewport(r),!(u&&a.equals(_.projectionMatrix)&&l.equals(_.matrixWorldInverse)&&c.equals(r))&&(u=!0,a.copy(_.projectionMatrix),l.copy(_.matrixWorldInverse),c.copy(r),o.multiplyMatrices(a,l).multiply(n.matrixWorld),t.forEach((m,d)=>{s.copy(m).applyMatrix4(o),e[d].set(r.x+(s.x+1)*r.z/2,r.y+(s.y+1)*r.w/2)}))}function h(g){if(i.has(g))return i.get(g);const _=g.clone();return g.uniforms&&(_.uniforms={...g.uniforms}),_.onBeforeCompile=function(m,d){g.onBeforeCompile.call(g,m,d),m.uniforms.cadClip={value:e};const T=t.length;m.fragmentShader=m.fragmentShader.replace(/void\s+main\s*\(\s*(?:void)?\s*\)\s*\{/,`
uniform vec2 cadClip[${T}];
void main() {
 vec2 pixel = gl_FragCoord.xy;
 bool inside = false;
 for(int i=0;i<${T};i++){
   vec2 a=cadClip[i], b=cadClip[(i+${T}-1)%${T}];
   if((a.y>pixel.y)!=(b.y>pixel.y)){
     if(pixel.x<(b.x-a.x)*(pixel.y-a.y)/(b.y-a.y)+a.x)inside=!inside;
   }
 }
 if(!inside)discard;`)},_.customProgramCacheKey=()=>g.customProgramCacheKey()+"|cad-clip:"+t.length,i.set(g,_),_}const p=[];return n.traverse(g=>{if(!g.geometry||!g.material)return;const _=g.material,m=g.onBeforeRender;g.material=Array.isArray(_)?_.map(h):h(_),g.onBeforeRender=function(d,T,E,...M){m.call(this,d,T,E,...M),f(d,E)},p.push({node:g,previousMaterial:_,previousRender:m})}),()=>{for(const{node:g,previousMaterial:_,previousRender:m}of p)g.material=_,g.onBeforeRender=m;for(const g of i.values())g.dispose()}}function Lv(n,t,e){let i=Math.atan2(t.y-n.y,t.x-n.x);i>Math.PI/2&&(i-=Math.PI),i<=-Math.PI/2&&(i+=Math.PI);const r=e*.42;return{x:(n.x+t.x)/2-Math.sin(i)*r,y:(n.y+t.y)/2+Math.cos(i)*r,height:e,angle:i,align:"center",text:String(+Math.hypot(t.x-n.x,t.y-n.y).toFixed(3))}}function Fa(n,t){const e=n.angle||0,i=n.align==="center"?t/2:0,r=Math.cos(e),s=Math.sin(e);return[{x:n.x-r*i,y:n.y-s*i},{x:n.x+r*(t-i),y:n.y+s*(t-i)}]}const Xe={colors:[["#B0333A","#C24142","#DF514C","#FD7775","#FDA5A1","#FEBBB2","#4D3734"],["#893643","#B13A49","#DA4B57","#FD9695","#FCCDBF"],["#B13944","#FC7A8C","#D36F7B"],["#7A3A3D","#C66E89","#975969"],["#713A38","#CA6079","#E690A9","#F2B7C6"],["#DD4C33","#F6582C","#FC7F31","#FC9362","#FCB18A","#FCC09C","#FDDFC5","#FDEDDD"],["#D15736","#FC7A2B","#FD8935","#FC833C","#FC974B"],["#CB582F","#E57F2B","#EA903B","#FBBC68","#FDD4A2"],["#FDC674","#FBEDD1","#B7AC9E"],["#F75C2B","#FB925E","#FCB996"],["#FCCB91","#967A66"],["#8D413B","#B65043","#AE4A43","#C37F81","#FBB091","#FDCCB1","#FCD9BE","#FCE8D3","#FCEFDE"],["#91453D","#713F3B","#9F5749","#C06B4F","#E0916D","#FAB891"],["#61413B","#744D41","#97604E","#B87455","#FDC492"],["#904D37","#90543C","#B9764A","#D18B5F","#D78F63","#EBBB87","#FCDAB4"],["#433A36","#6A4E43","#8D7352","#C6A680","#E5C49C","#F5DCBA","#F0E1CB","#4A433B"],["#63473D","#8E5B44","#CB9861","#EFBD8A","#FCDBB1","#FDEACD"],["#5C4A46","#705752","#92746D","#B1928A","#CFB6AB"],["#4C3D2F","#67533E","#A09171","#E7D5AA"],["#9E5436","#E8844E","#FDAA80","#FCB29A"],["#FCC113","#FDE908","#FDEC32","#FDE957","#F7FC8E","#F4FBAF","#F4FCC9","#595949"],["#FBA924","#FDB00E","#FDAC26","#FDC526","#FCE854","#FDF270","#464332"],["#B89364","#E59F45","#FBC877","#FCCB71"],["#FA982D","#FCB53C","#FBCC80"],["#3BA43C","#6CC039","#81CF3F","#9FD23D","#BCCE41","#E3EB45","#F7F170","#F9F6BD"],["#769648","#A2CA44","#D1EE97"],["#9AB039","#A7C235","#F1E667"],["#59985F","#A4E195","#8AA57B"],["#5A6F46","#88955E","#CED6A5"],["#544F3B","#6D6046","#947C45","#A59D5E","#C4B283"],["#068542","#498248","#3D9F4A","#49C065","#5CCB7B","#B5EECD","#D3F3DC","#E0F4E2"],["#10824D","#207B4D","#1B8459","#5EAF45","#A7D69B"],["#3B5446","#44604B","#89A165","#A6BD82","#EBF1B6"],["#4C8D67","#CFE09B","#E3E8B4"],["#768460","#9FB173","#808A68"],["#52513A","#77855D","#6E785D"],["#097881","#028491","#04ADBF","#42D1E2","#77E0E5","#D3F3EC","#E4F5EC","#484E4A"],["#387877","#14B297","#31C8AC","#B6ECD7","#CFEDDD"],["#70D5B7","#59988A"],["#56D19F","#70DABC","#72B2A5"],["#06867E","#35CBC6","#3B9F9F"],["#5BB1B1","#71CFCF","#71A5A7"],["#3F5D5D","#557979","#71A29E","#EAF3EC"],["#5C5F54","#5E6451","#91967D","#DDE2DC"],["#0476A9","#0091C6","#00ABD1","#3EC8E7","#7FE2E8","#AEEAEC","#CBF2EE","#E0F6EE"],["#27629B","#0F8AC1","#0092BF","#6DCEE9"],["#364BAF","#2251B4","#2D71AB","#2C9EDB","#5E9AD1","#98D2EC","#425058"],["#3C4364","#1F5072","#4F8DB1","#79CDF3"],["#5090B7","#ACD5E7","#AEC8D0"],["#85C2CA","#79A4AE"],["#383A95","#3A6AB8","#8EB7DF","#DBE6EB"],["#453A87","#332C4C"],["#3C4857","#3F6882","#5A98B7","#7EB4CA","#A7D0DF"],["#45455F","#4F699D","#92A4D2","#A1ACD5","#BCBAD6","#D2CFE1","#EAE8EA"],["#506083","#5C7AB8","#9895B8"],["#3E3A45","#606C80","#7E8CA0","#BDC2D2"],["#9499B4","#C9CFE2","#989EAA"],["#513F5C","#935E8A","#BD71A4","#B37CDE","#DDB7D9","#F9E2E9","#FBEAEA","#645E5D"],["#685F8E","#9975A7","#CB9FCB"],["#5D577C","#8680A1","#A6A2C5","#D9D4DF"],["#53454D","#AB8798","#CCAAB8","#E0C8CC"],["#C43B6A","#F351A7","#FC669D","#FDC5E9","#FCE3E9","#FDEDED","#FCF1ED"],["#A33F5E","#AB446D","#EB5677","#FC81A0","#F8B0B9","#FDDBE5","#433438"],["#BF3B4C","#EA5471","#FB8FAA","#FDB1C6"],["#D46E8F","#EF9EAA","#A9848D"],["#FC9891","#8E5C59"],["#DE76A9","#F5BFD4","#C4A9AD"],["#753E3F","#9B4F80","#E3A2CC"],["#554143","#AF7889","#D9A3B3","#F0CED4"],["#CD4739","#E74F3D","#FCA082","#FCCDB7","#FEDDCC","#FDE9DD","#FBEFE5","#544E4B"],["#DE4B47","#F35F5C","#FCB39C","#FECBB8"]],hue:["#050505","#0E0E0E","#060606","#0C0C0C","#050505","#080707","#060606","#0B0B0B","#000000","#39393A","#FCFCFC","#B0B0B0","#0E0D0E","#403B3D","#403A3D","#3F393B","#3E3839","#F5F5EC","#F5F4EE","#3C112C","#FB8DD7","#FB94BB","#FDA749","#FAAA41","#FBDC3C","#F5DC43","#F6FC6B","#EFFC6D","#63B53E","#5DB63F","#44CFDF","#41CFE0","#0090EC","#0F8EEB","#4E60D5","#4D5FD4","#0A090A","#090909","#0A0A0A","#0E0E0D","#0C0C0C","#0F1010","#0C0C0C","#0C0B0C","#0E0E0E","#070707","#0D0D0D","#0B0B0B","#0F0F0F","#111111","#090909","#151515","#090909","#070707","#050505","#090909","#050505","#0A0A0A","#070605","#090909","#0E0D0D","#0B0B0B","#0F0F0F","#080707","#0C0C0C","#0D0D0D","#0D0D0D","#151515","#0A090A","#0E0E0E","#070707","#090909"],gray:["#504844","#49433F","#413B39","#403B39","#3B3A39","#F3F3EC","#F3F3EB","#ECEEE7","#E2E6E2","#DFE5E2","#CBD2D5","#B1BDC1","#AFBBC1","#97A2AB","#798590","#79848E","#616B74","#545A62","#545961","#4A4B51","#46464B","#454549","#433B40","#0D0C0C","#E2E4DD","#DADCD6","#D5D7D2","#C0C4C4","#B0B4B6","#A0A6A8","#868B8F","#7D8186","#6A6E72","#55585D","#525357","#4F4D50","#464347","#454043","#433F40","#3F383B","#373335","#E7E5DE","#E6E4DD","#D8D6CE","#C5C3BD","#C4C2BD","#AAA7A1","#8C8A85","#8A8983","#716F6B","#605E5B","#5F5D5A","#4C4A48","#3A3537","#3A3537","#3B3639","#3D383A","#3C383B","#F2EFE3","#F4F0E3","#EFEBDE","#ECE7D8","#E4DDCE","#DAD3C2","#D0CAB6","#C3BCAA","#A8A08C","#9D9587","#8B8275","#766D62","#6C655C","#5B554E"]},ve=88,xe=140,Rr="#FFB13B",Vl=Xe.colors.length,jr=360/Vl,Gl=100-3/4,ii=(n,t)=>[ve+n*Math.cos(t*Math.PI/180),xe+n*Math.sin(t*Math.PI/180)],Ci=(n,t,e="none",i=0)=>'<path d="'+n+'" fill="'+t+'" stroke="'+e+'" stroke-width="'+i+'" stroke-linejoin="round"/>';function Sa(n,t,e,i){let r=ii(t,e),s=ii(t,i),a=ii(n,i),o=ii(n,e);return"M"+r.join(" ")+"A"+t+" "+t+" 0 0 1 "+s.join(" ")+"L"+a.join(" ")+"A"+n+" "+n+" 0 0 0 "+o.join(" ")+"Z"}const dr=(n,t,e,i,r,s="")=>'<text x="'+n+'" y="'+t+'" font-size="'+i+'" fill="'+r+'" text-anchor="middle" dominant-baseline="central" '+s+">"+e+"</text>",xr=(n,t,e,i,r="none",s=0)=>'<circle cx="'+n+'" cy="'+t+'" r="'+e+'" fill="'+i+'" stroke="'+r+'" stroke-width="'+s+'"/>',Fv=n=>[1,3,5].map(t=>parseInt(n.slice(t,t+2),16)),oi=n=>{let[t,e,i]=Fv(n);return .299*t+.587*e+.114*i},Uh=n=>oi(n)<75?"#C4B8B0":"#241D1D";for(let n of Xe.colors)for(;n.length>2&&oi(n.at(-2))-oi(n.at(-1))>52;)n.pop();Xe.colors[5][3]=Rr;const Vr=[["펜","#ECECEC","1.6"],["형광펜","#368CC6","5.0"],["가는 펜","#61B779","0.5"],["지우개","#CFCFCF",""],["올가미","#C5C5C5",""],["지시선","#EFEFEF",""],["거리","#9C77B0",""],["구름선","#E6E6E6",""],["화살표","#CFCFCF",""]],ml=['<path d="M5.1 15.1 15.7 4.5l3.8 3.8L8.9 18.9 4 20zM5.1 15.1l3.8 3.8M13.9 6.3l3.8 3.8M4 20l2.1-2.1"/><path d="M17.2 4l1.1-1.1 2.8 2.8L20 6.8" stroke-width="1.15"/>','<path d="M6.1 13.2 15.9 3.4l4.7 4.7-9.8 9.8-3.9-.6-2.4 2.4-2-2 2.4-2.4zM12.8 6.5l4.7 4.7M6.1 13.2l4.7 4.7"/><path d="M2.5 21h7.5" opacity=".65"/>','<path d="M5.6 16.5 17 5.1l2 2L7.6 18.5 4 20zM14.9 7.2l2 2M5.6 16.5l2 2M4 20l-1 1M17 5.1l1.7-1.7 2 2L19 7.1"/><path d="M9.4 13.8l4.3-4.3" opacity=".5"/>','<path d="M3.7 13.3 13.4 3.6a1.2 1.2 0 0 1 1.7 0l5.3 5.3a1.2 1.2 0 0 1 0 1.7l-8.8 8.8H8.1zM9.1 7.9l7.1 7.1M11.6 19.4H21"/>','<path d="M8 19.3C3.5 18.7 2.2 14.8 4 10.4 5.8 6 11.8 3.4 16.8 5.2 22.2 7 21.9 13 18.3 16.3L14 18.2" stroke-dasharray="2.2 1.6"/><rect x="8.5" y="17" width="4.2" height="4.2" rx=".15"/>','<path d="M4 19 11.5 10.5H17M13.4 6.6H21M13.4 3.6H19.5M4 19l1.1-4.8M4 19l4.7-1.3"/><path d="M7.4 14.9l-3.4 4.1 4.5-1.3z" fill="currentColor" stroke="none"/>','<path d="M5 4v16M19 4v16M3 12h18M3.5 13.5l3-3M17.5 13.5l3-3M9 7h6" />','<path d="M5 18a3.6 3.6 0 0 1-1-7.1 4.4 4.4 0 0 1 7.2-5.2 4.4 4.4 0 0 1 7.9 4.2 3.8 3.8 0 0 1-.9 7.4 4 4 0 0 1-6.5 1.2 3.8 3.8 0 0 1-6.7-.5Z"/>','<path d="M4 20 19.3 4.7M12.7 6.1l7.1-2-2 7.1"/><path d="M19.8 4.1l-4.5 4.5 2.5 2.6z" fill="currentColor" stroke="none"/>'],gl=["#181818","#188EDA","#4CB66D",Rr,"#9972B3","#F4F4F0","#F05A58"];function Iv(n){let s='<defs><clipPath id="quickClip"><rect x="11" y="254" width="'+22*gl.length+'" height="19" rx="3"/></clipPath></defs><g clip-path="url(#quickClip)">';return gl.forEach((a,o)=>{s+='<rect x="'+(11+o*22)+'" y="254" width="22" height="19" fill="'+a+'"/>',a===n&&(s+=xr(11+(o+.5)*22,254+19/2,2.1,oi(a)>120?"#232323":"#E5E5E5"))}),s+"</g>"}const Qr=["pen","highlight","fountain","erase","lasso","leader","dim","cloud","arrow"],Qn=[0,1,2,9,3,4,5,6,7,8],Uv=n=>-126+n*36,Nv='<path d="M6 6 18 18M18 6 6 18"/>';function Bv(){return'<g id="collapsedToggle" role="button" tabindex="0" aria-label="마크업 시작" style="pointer-events:auto">'+xr(ve,xe,26,"#242424","#a47c42",1.15)+'<g transform="translate('+(ve-12)+" "+(xe-12)+')" color="'+Rr+'" fill="none" stroke="'+Rr+'" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">'+ml[0]+"</g>"+xr(ve,xe,29,"transparent")+"</g>"}function Ov(n="#F4F4F0",t=0,e=2.5,i=()=>!0,r=!1){let s="";for(let a=0;a<Qn.length;a++){let o=Qn[a],l=Uv(a),c=o===9,u=r&&o===t,f=c||r&&i(Qr[o]),[h,p]=ii(!c&&Vr[o][2]?58.5:61,l);const g=c?r?"마크업 종료":"마크업 시작":Vr[o][0];s+='<g data-slot="'+a+'" data-action="'+(c?"exit":Qr[o])+'" role="button" tabindex="'+(f?"0":"-1")+'" aria-label="'+g+'" aria-disabled="'+!f+'" aria-pressed="'+(c?r:u)+'">',s+=Ci(Sa(45,u?80:78,l-17.4,l+17.4),u?"#F4F4F2":"#101010",u?"#D7D7D7":"#383838",u?.3:.55);let _=c?Rr:u?"#292929":f?"#D5D7DA":"#676767";if(s+='<g transform="translate('+(h-8.5)+" "+(p-8.5)+') scale(.71)" color="'+_+'" fill="none" stroke="'+_+'" stroke-width="1.38" stroke-linecap="round" stroke-linejoin="round">'+(c?r?Nv:ml[0]:ml[o])+"</g>",!c&&Vr[o][2]){let[m,d]=ii(72,l);s+=dr(m,d,Vr[o][2],6.6,u?"#292929":"#A5A5A5",'font-weight="500"')}(c||o===1||o===2||o===6)&&(s+=Ci(Sa(44,46,l-13,l+13),c?Rr:Vr[o][1])),s+="</g>"}return s+='<g id="hubCenter">',s+=xr(ve,xe,44,"#2C2C2C","#505050",.55),s+=Ci("M"+(ve-24)+" "+(xe-27)+"h13","none","#EEEEEE",1.65),s+=dr(ve+8,xe-27,t===3?"ERASE":e.toFixed(1)+" px",8.1,"#E1E1E1",'font-weight="500"'),s+=xr(ve,xe,15,n),s+=xr(ve-29,xe+7,4.7,"none","#DCDCDC",.85)+Ci("M"+(ve-29)+" "+(xe+2)+"a5.1 5.1 0 0 1 0 10.2Z","#DCDCDC"),s+=Ci("M"+(ve+23)+" "+(xe+6)+"c2 0 2 -4 4 -4s2 8 4 8 2 -4 4 -4","none","#D1D1D1",.85),s+=dr(ve-22,xe+25,t===1?"40%":"100%",7.9,"#BDBDBD")+dr(ve+21,xe+25,"INK",7.9,"#BDBDBD"),s+='<circle id="colorToggle" role="button" tabindex="0" aria-label="색상 팔레트" cx="'+ve+'" cy="'+xe+'" r="44" fill="transparent"/></g>',s}function Nh(n,t,e,i){let r="",s=n.length,a=360/s;for(let o=0;o<s;o++){const l=100-o*a,c=n[o],u=l-a/2;let f=c;if(i==="hue"&&oi(c)<25&&(f="none"),f!=="none"&&(r+=Ci(Sa(t,e,l-a+.05,l-.05),f,"none"),i==="gray"&&o%2===0&&oi(c)>46||i==="hue"&&oi(c)>100&&o%3===0)){let[h,p]=ii((t+e)/2,u),g=u+90;g>90&&g<270&&(g+=180),r+=dr(h,p,i==="gray"?String(o%10):"•",7.1,Uh(c),'transform="rotate('+g+" "+h+" "+p+')"')}}return r}const zv=Nh(Xe.hue,210,232,"hue"),kv=Nh(Xe.gray,244,267,"gray");function Hv(n){let t=Gl-n*jr,e=t-jr/2,i="";return Xe.colors[n].forEach((r,s)=>{const a=272+s*26.4,o=a+26.4;i+=Ci(Sa(a,o,t-jr+.025,t-.025),r,"none");let[l,c]=ii((a+o)/2,e),u=e+90;for(;u>90;)u-=180;for(;u<-90;)u+=180;const f=String(n+1).padStart(2,"0")+"·"+(s+1);i+=dr(l,c,f,7.3,Uh(r),'font-weight="550" transform="rotate('+u+" "+l+" "+c+')"')}),i}const Vv=n=>Gl-(n+.5)*jr,ts=n=>Math.max(0,Math.min(1,n)),_l=n=>1-Math.pow(1-ts(n),3);function Gv(n,t){let e=.09+t*37%71/71*.3;return{f:_l((n-e)/(.82-e)),op:ts((n-e)*10)}}function Wv(){let n='<g id="palette"><g id="rotation"><g id="categories">'+zv+'</g><g id="neutrals">'+kv+"</g>";for(let t=0;t<Vl;t++)n+='<g class="spoke" id="spoke'+t+'">'+Hv(t)+"</g>";return n+'</g></g><g id="hub" style="pointer-events:auto"></g><g id="quick" style="pointer-events:auto"></g>'+Bv()}let Xv=0;function Bh({host:n=document.getElementById("wheelMount"),onTool:t,onColor:e,onToggle:i=()=>{},toolFor:r=()=>!0}){const s=++Xv;n.innerHTML='<svg data-wheel="'+s+'" xmlns="http://www.w3.org/2000/svg" aria-label="마크업 툴휠" role="group" font-family="system-ui,sans-serif"><g transform="translate(0 -52)">'+Wv()+"</g></svg>";const a=n.firstElementChild,o=a.querySelector("#palette"),l=a.querySelector("#rotation"),c=a.querySelector("#categories"),u=a.querySelector("#neutrals"),f=a.querySelector("#hub"),h=a.querySelector("#quick"),p=a.querySelector("#collapsedToggle"),g=Array.from({length:Vl},(q,Z)=>a.querySelector("#spoke"+Z));let _=0,m=0,d=0,T="#ff6666",E=0,M=2.5,D=0,w=0,S=null,C=!1,x=!1,v=0,R=!1;const U=matchMedia("(prefers-reduced-motion: reduce)").matches;function N(){const q=n.clientWidth,Z=n.clientHeight;if(!q||!Z)return;let at=Math.min(1,q/610,Z/650);n.parentElement.style.setProperty("--wheel-scale",String(at)),a.setAttribute("viewBox","0 0 "+q/at+" "+Z/at),a.setAttribute("preserveAspectRatio","none")}const G=new ResizeObserver(N);G.observe(n);function K(){const q=x;f.style.visibility=q?"visible":"hidden",f.style.pointerEvents=q?"auto":"none",f.querySelectorAll("[data-slot]").forEach(at=>{at.style.opacity="1",at.setAttribute("tabindex",q&&at.getAttribute("aria-disabled")!=="true"?"0":"-1")});const Z=f.querySelector("#hubCenter");if(Z){Z.style.opacity=C?"1":".7";const at=Z.querySelector("#colorToggle");at==null||at.setAttribute("tabindex",q&&C?"0":"-1"),at==null||at.setAttribute("aria-disabled",String(!C))}p.style.visibility="hidden",p.style.pointerEvents="none",p.setAttribute("tabindex","-1"),h.style.visibility=q&&_<.199?"visible":"hidden",h.style.opacity=String((C?1:.55)*ts(1-_*5)),h.style.pointerEvents=q&&C&&!m?"auto":"none",a.style.pointerEvents=x&&C&&m?"auto":"none",a.dataset.markup=String(C),a.dataset.expanded=q?"1.000":"0.000"}function X(){o.style.visibility=x&&C&&_>.001?"visible":"hidden",o.style.opacity=ts(_*10),n.parentElement.classList.toggle("wheel-open",!!(x&&C&&m));const q=Z=>"translate("+ve+" "+xe+") scale("+Z+") translate("+-ve+" "+-xe+")";c.setAttribute("transform",q(.26+.74*_l(_/.58))),u.setAttribute("transform",q(.26+.74*_l((_-.055)/.61))),g.forEach((Z,at)=>{let{f:Rt,op:Ft}=Gv(_,at),Kt=Vv(at)*Math.PI/180,P=-(1-Rt)*195;Z.setAttribute("transform","translate("+P*Math.cos(Kt)+" "+P*Math.sin(Kt)+")"),Z.style.opacity=Ft}),K()}function j(){l.setAttribute("transform","rotate("+d+" "+ve+" "+xe+")")}function k(){f.innerHTML=Ov(T,E,M,r,C),h.innerHTML=Iv(T).replaceAll("quickClip","quickClip"+s),K()}function nt(q){if(!x||!C)return;m=q,cancelAnimationFrame(D),cancelAnimationFrame(w);const Z=_,at=performance.now(),Rt=U?1:(q?700:370)*Math.max(.18,Math.abs(q-Z)),Ft=Kt=>{if(R||!C)return;let P=ts((Kt-at)/Rt);_=Z+(q-Z)*P,X(),P<1&&(D=requestAnimationFrame(Ft))};D=requestAnimationFrame(Ft)}function ot(){m=_=0,cancelAnimationFrame(D),cancelAnimationFrame(w),S=null,X()}function gt(q,Z=!1){q=!!(q&&x),!(q===C&&!Z)&&(C=q,ot(),cancelAnimationFrame(v),k())}function wt(q){x=!!q,n.hidden=!x,x?(N(),gt(!1,!0)):(gt(!1,!0),n.parentElement.classList.remove("wheel-open"))}function $t(q){let Z=a.createSVGPoint();return Z.x=q.clientX,Z.y=q.clientY,Z=Z.matrixTransform(a.getScreenCTM().inverse()),Z.y+=52,{x:Z.x,y:Z.y,r:Math.hypot(Z.x-ve,Z.y-xe),a:Math.atan2(Z.y-xe,Z.x-ve)*180/Math.PI}}const J=q=>(q%360+360)%360;function it(q){let Z=J(Gl-(q.a-d)),at=Math.floor(Z/jr),Rt=Math.floor((q.r-272)/26.4);if(Rt>=0&&Xe.colors[at]&&Rt<Xe.colors[at].length)return Xe.colors[at][Rt];let Ft=Math.floor(J(100-(q.a-d))/(360/Xe.gray.length));return q.r>=244&&q.r<=267?Xe.gray[Ft]:q.r>=210&&q.r<=232&&oi(Xe.hue[Ft])>=25?Xe.hue[Ft]:null}function mt(q){T=q,e(q),k()}function lt(q){if(q===9){i(!C);return}const Z=Qr[q];C&&r(Z)&&(E=q,t(Z),k(),m&&nt(0))}return a.addEventListener("pointerdown",q=>{if(!x)return;cancelAnimationFrame(w);let Z=$t(q);if(C){if(!m&&Z.r>81&&!(Z.y>=254&&Z.y<=273&&Z.x>=11&&Z.x<165))return}else if(Z.r<45||Z.r>81||Qn[Math.round(J(Z.a+126)/36)%Qn.length]!==9)return;a.setPointerCapture(q.pointerId),S={...Z,last:Z.a,time:performance.now(),velocity:0,moved:!1,pointerId:q.pointerId,mode:C},q.stopPropagation(),q.preventDefault()}),a.addEventListener("pointermove",q=>{if(!S||S.pointerId!==q.pointerId||!C||!m||S.r<190)return;let Z=$t(q);if(Math.hypot(Z.x-S.x,Z.y-S.y)>5&&(S.moved=!0),!S.moved)return;let at=(Z.a-S.last+540)%360-180,Rt=performance.now();d+=at,S.velocity=.6*S.velocity+.4*at/Math.max(8,Rt-S.time),S.time=Rt,S.last=Z.a,j(),q.stopPropagation()}),a.addEventListener("pointerup",q=>{if(!S||q.pointerId!==S.pointerId)return;let Z=S,at=$t(q);if(S=null,q.stopPropagation(),!(!x||Z.mode!==C)){if(!C){at.r>=45&&at.r<=81&&Qn[Math.round(J(at.a+126)/36)%Qn.length]===9&&i(!0);return}if(Z.moved){if(U)return;let Rt=performance.now()-Z.time>90?0:Math.max(-1.3,Math.min(1.3,Z.velocity)),Ft=performance.now();const Kt=P=>{if(!C||!m)return;let Ee=Math.min(32,P-Ft);Ft=P,d+=Rt*Ee,Rt*=Math.exp(-Ee/135),j(),Math.abs(Rt)>.009&&(w=requestAnimationFrame(Kt))};w=requestAnimationFrame(Kt);return}if(at.r<45){nt(m?0:1);return}if(at.r<=81){let Rt=Math.round(J(at.a+126)/36)%Qn.length;lt(Qn[Rt]);return}if(!m&&at.y>=254&&at.y<=273&&at.x>=11&&at.x<165){mt(gl[Math.floor((at.x-11)/22)]);return}if(m){let Rt=it(at);Rt?(mt(Rt),nt(0)):(at.r>510||at.r<180)&&nt(0)}}}),a.addEventListener("pointercancel",()=>S=null),a.addEventListener("lostpointercapture",()=>S=null),a.addEventListener("wheel",q=>{C&&m&&(q.preventDefault(),d+=q.deltaY*.22,j())},{passive:!1}),a.addEventListener("keydown",q=>{var at,Rt;if(q.key==="Escape"&&C){q.preventDefault(),m?nt(0):i(!1);return}if(!["Enter"," "].includes(q.key))return;const Z=(Rt=(at=q.target).closest)==null?void 0:Rt.call(at,"[data-action],#collapsedToggle,#colorToggle");Z&&(q.preventDefault(),Z.id==="collapsedToggle"&&!C?i(!0):Z.id==="colorToggle"&&C?nt(m?0:1):Z.dataset.action&&(C||Z.dataset.action==="exit")&&lt(Z.dataset.action==="exit"?9:Qr.indexOf(Z.dataset.action)))}),k(),X(),j(),wt(!1),{show:gt,setAvailable:wt,setTool(q){let Z=Qr.indexOf(q);Z>=0&&(E=Z,k())},setColor(q){T=q,k()},setWeight(q){Number.isFinite(q)&&(M=q,k())},destroy(){R=!0,wt(!1),G.disconnect(),cancelAnimationFrame(v),cancelAnimationFrame(D),cancelAnimationFrame(w),n.parentElement.classList.remove("wheel-open"),n.replaceChildren()}}}const pr=(n,t,e)=>({x:n.x+(t.x-n.x)*e,y:n.y+(t.y-n.y)*e,...n.w!=null?{w:n.w+(t.w-n.w)*e}:{}});function vl(n,t,e,i){const r=e.x-t.x,s=e.y-t.y,a=Math.hypot(r,s),o=a?r/a:1,l=a?s/a:0,c=p=>({x:(p.x-t.x)*o+(p.y-t.y)*l,y:(p.y-t.y)*o-(p.x-t.x)*l}),u=[];let f,h=!1;for(let p=1;p<n.length;p++){const g=n[p-1],_=n[p],m=c(g),d=c(_),T=d.x-m.x,E=d.y-m.y,M=T*T+E*E;if(!M)continue;if(Math.min(m.x,d.x)>a+i||Math.max(m.x,d.x)<-i||Math.min(m.y,d.y)>i||Math.max(m.y,d.y)<-i){f||(f=[g],u.push(f)),f.push(_);continue}const D=[0,1],w=S=>{S>0&&S<1&&D.push(S)};E&&(w((i-m.y)/E),w((-i-m.y)/E));for(const S of[0,a]){const C=(S-m.x)*T-m.y*E,x=(S-m.x)*E+m.y*T,v=M*i*i-x*x;v>0&&(w((C-Math.sqrt(v))/M),w((C+Math.sqrt(v))/M))}D.sort((S,C)=>S-C);for(let S=1;S<D.length;S++){const C=D[S-1],x=D[S],v=(C+x)/2;if(x-C<1e-10)continue;const R=m.x+T*v;Math.hypot(R-Math.max(0,Math.min(a,R)),m.y+E*v)<i?(h=!0,f=null):(f||(f=[C?pr(g,_,C):g],u.push(f)),f.push(x===1?_:pr(g,_,x)))}}return h?u:[n]}function ds(n,t){let e=!1;for(let i=0,r=t.length-1;i<t.length;r=i++){const s=t[i],a=t[r];s.y>n.y!=a.y>n.y&&n.x<(a.x-s.x)*(n.y-s.y)/(a.y-s.y)+s.x&&(e=!e)}return e}function qv(n){if(n.length<3)return n;const t=[n[0]];for(let e=1;e<n.length-1;e++){const i=t.at(-1),r=n[e],s=pr(r,n[e+1],.5);t.push(pr(pr(i,r,.5),pr(r,s,.5),.5),s)}return t.push(n.at(-1)),t}const Yv=new Set([-3,-2,-1,0,5,9,13,15,18,20,25,30,35,40,50,53,60,70,80,90,100,106,120,140,158,200,211]),$v=new Set(["TEXT","MTEXT","ATTRIB","ATTDEF"]);function Oh(){let n=0;const t=new Map,e=new Map,i=new Set,r=new Set,s={layers:new Map,styles:i,max:0n};let a="",o="",l="",c=0,u=0,f=0;const h=[];function p(D,w=u){f++,h.length<4&&h.push(w+"행 "+D)}let g=new Map,_=0,m=!1;function d(){var x;if(!l)return;const D=v=>g.get(v),w=D(2),S=Number(D(70));if(l==="TABLE"&&w==="LAYER"&&(s.layerTable=D(5)),l==="ENDTAB"&&o==="LAYER"&&(s.layerEnd=n),l==="ENDSEC"&&a==="ENTITIES"&&(s.entitiesEnd=n),l==="BLOCK_RECORD"&&(w==null?void 0:w.toUpperCase())==="*MODEL_SPACE"&&(s.model=D(5)),l==="LAYER"&&w&&s.layers.set(w.toUpperCase(),{name:w,plot:D(390),visible:!(S&5)&&Number(D(62))>0&&D(290)!=="0"}),l==="SECTION")(a||!w||r.has(w))&&p("SECTION"),r.add(w),a=w;else if(l==="ENDSEC")(!a||o)&&p("ENDSEC"),a="";else if(l==="TABLE")o=w;else if(l==="ENDTAB")o="";else if(l==="STYLE"){if(S&1)(w!==""||!((x=D(3))!=null&&x.trim()))&&p("셰이프 파일 이름");else{const v=w==null?void 0:w.trim().toUpperCase();(!v||i.has(v))&&p("문자 스타일 이름"),i.add(v)}Number(D(41))>0||p("문자 폭")}else l==="LTYPE"?(_!==Number(D(73))||m)&&p("선종류 패턴"):l==="LAYER"?((!w||!D(6)||!(Math.abs(Number(D(62)))>=1&&Math.abs(Number(D(62)))<=255))&&p("레이어 속성"),(!D(390)||D(390)==="0")&&p("플롯 스타일")):$v.has(l)&&D(7)!=null&&!i.has(D(7).toUpperCase())&&p("미정의 문자 스타일");if(l==="LWPOLYLINE"&&Number(D(90))!==_&&p("폴리선 정점 수"),l==="SECTION"||l==="ENDSEC"||l==="EOF")return;const C=D(l==="DIMSTYLE"?105:5);if(C){if((!/^[1-9A-F][0-9A-F]*$/i.test(C)||t.has(C))&&p("객체 번호 "+C),/^[0-9A-F]{1,16}$/i.test(C)){const v=BigInt("0x"+C);v>s.max&&(s.max=v)}t.set(C,l)}}let T="";function E(D,w,S,C){const x=Number(D);if(c+=2,!/^\d+$/.test(D)||x>1071)return p("그룹 코드",c-1),!1;if(x===0){d(),n=S,l=w,u=c,g.clear(),_=0,m=!1,T="";return}if(l==="TABLE"&&g.get(2)==="LAYER"&&x===70&&(s.layerCount=[C+1,C+1+w.length]),x===370&&!Yv.has(Number(w))&&p("선 굵기",c),x===440&&![1,2].includes(Number(w)>>>24)&&p("투명도",c),x>=10&&x<=59&&(!w.trim()||!Number.isFinite(Number(w)))&&p("숫자 값",c),l==="SECTION"&&g.get(2)==="HEADER"){x===9?T=w:T==="$HANDSEED"&&x===5&&/^[A-F0-9]{1,16}$/i.test(w)?(s.seed=[C+1,C+1+w.length],s.next=BigInt("0x"+w)):(T==="$LWDISPLAY"||T==="$PSTYLEMODE")&&(x!==290||!["0","1"].includes(w))?p(T,c):T==="$ACADVER"&&!["AC1021","AC1024","AC1027","AC1032"].includes(w)&&p("버전",c);return}if(l==="LTYPE"&&(x===49&&(m&&p("선종류 코드 75",c),_++),x===74&&(m=!!(Number(w)&6)),x===75&&(m=!1)),l==="LWPOLYLINE"&&x===10&&_++,(x>=330&&x<=369||x===390)&&w!=="0"){const v=x===390?"ACDBPLACEHOLDER":l==="LTYPE"&&x===340?"STYLE":"";(!e.has(w)||v)&&e.set(w,{line:c,expected:v})}g.has(x)||g.set(x,w)}function M(){d(),(a||o||l!=="EOF"||!["HEADER","TABLES","BLOCKS","ENTITIES","OBJECTS"].every(D=>r.has(D)))&&p("DXF 구역");for(const[D,w]of e)(!t.has(D)||w.expected&&t.get(D)!==w.expected)&&p("객체 참조 "+D,w.line);if(f)throw Error("DXF 검사 "+f+"건 · "+h.join(" / "));return s}return{pairValue:E,finish:M}}function xl(n){const t=Oh();let e=0;for(;e<n.length;){const i=e,r=n.indexOf(`
`,e);if(r<0)throw Error("DXF 그룹 코드 누락");const s=n.indexOf(`
`,r+1),a=n.slice(r+1,s<0?n.length:s).replace(/\r$/,"");if(t.pairValue(n.slice(e,r).trim(),a,i,r)===!1)break;e=s<0?n.length:s+1}return t.finish()}function Zv(n,t,e){var S;const i=new TextDecoder().decode(n.slice(0,4096));if(!/\$ACADVER\r?\n\s*1\r?\nAC10(21|24|27|32)\b/.test(i))return null;const r=new TextDecoder("utf-8",{fatal:!0}).decode(n),s=xl(r);if(!t.length)return new Blob([n],{type:"application/dxf"});const{model:a,layerTable:o,layerEnd:l,entitiesEnd:c,seed:u,layerCount:f,layers:h}=s;if(!a||!o||!l||!c||!u||!f||!((S=h.get("0"))!=null&&S.plot)||!s.styles.has("STANDARD"))throw Error("DXF 기본 테이블 누락");let p=s.max>=s.next?s.max+1n:s.next;const g=()=>(p++).toString(16).toUpperCase(),_=r.includes(`\r
`)?`\r
`:`
`,m=[],d=[];let T="FIELD-MARKUP";for(let C=2;h.has(T)&&!h.get(T).visible;C++)T="FIELD-MARKUP-"+C;if(h.has(T))T=h.get(T).name;else{const C=[0,"LAYER",5,g(),330,o,100,"AcDbSymbolTableRecord",100,"AcDbLayerTableRecord",2,T,70,0,62,1,6,"Continuous",290,1,370,-3,390,h.get("0").plot];m.push([...f,String(h.size+1)],[l,l,C.join(_)+_])}function E(C,x,v){d.push(0,C,5,g(),330,a,100,"AcDbEntity",8,T,62,1),v.color&&d.push(420,parseInt(v.color.slice(1),16)),d.push(100,x)}for(const C of t){const{paths:x,label:v}=e(C);for(const R of x){E("LWPOLYLINE","AcDbPolyline",C),d.push(90,R.length,70,0);for(const U of R)d.push(10,U.x,20,U.y)}if(v){E("TEXT","AcDbText",C);const R=v.height||C.size,U=v.align==="center"?Fa(v,R*v.text.length*.63)[0]:v;d.push(10,U.x,20,U.y,30,0,40,R,1,v.text.replace(/[\r\n\0]/g," "),7,"Standard"),v.angle&&d.push(50,v.angle*180/Math.PI),v.align==="center"&&d.push(72,1,11,v.x,21,v.y,31,0),d.push(100,"AcDbText",73,0)}}m.push([...u,g()],[c,c,d.join(_)+_]);const M=[];let D=0;for(const[C,x,v]of m.sort((R,U)=>R[0]-U[0]))M.push(r.slice(D,C),v),D=x;const w=M.join("")+r.slice(D);return xl(w),new Blob([w],{type:"application/dxf"})}function zh(n){const t=/^[ \t]*0[ \t]*\r?\nSECTION\r?\n[ \t]*2[ \t]*\r?\nHEADER\r?\n/m.exec(n);if(!t)return n;const e=t.index+t[0].length,i=n.slice(e).split(/^[ \t]*0[ \t]*\r?\nENDSEC\r?$/m,1)[0],r=new Set(["$CETRANSPARENCY","$CMLEADERSTYLE","$HPCOLOR","$HPLAYER","$HPTRANSPARENCY","$HPBACKGROUNDCOLOR"]),a=i.split(/(?=^9\r?\n\$)/m).filter(o=>!r.has(o.split(/\r?\n/,2)[1])).join("").replace(/^([ \t]*9[ \t]*\r?\n\$LWDISPLAY\r?\n)[ \t]*70[ \t]*(?=\r?\n[ \t]*[01][ \t]*\r?$)/m,(o,l)=>l+"290");return n.slice(0,e)+a+n.slice(e+i.length)}function Jv(n=()=>{},t=512*1024){let e=[],i=[],r=0,s=0,a=0,o="",l=!0,c=!1,u=!1,f=Oh();function h(m,d){const T=String(m),E=s;s+=T.length+d.length+2,f.pairValue(T,d,E,E+T.length)}function p(){i.length&&(e.push(new Blob([i.join("")],{type:"application/dxf"})),i=[],r=0)}function g(m,d){h(m,d);const T=m+`
`+d+`
`;i.push(T),r+=T.length,r>=t&&p()}function _(){o=zh(o);for(const m of o.matchAll(/([^\n]*)\n([^\n]*)\n/g))h(Number(m[1]),m[2]);c=!0}return{push(m,d){if(typeof d!="string"||/[\r\n]/.test(d))throw Error("DXF 그룹 값 줄바꿈 오류");if(l){if(m===0&&d==="SECTION"&&(u=!0),m===0&&d==="ENDSEC"&&u?(o+=m+`
`+d+`
`,l=!1,_()):o+=m+`
`+d+`
`,o.length>2*1024*1024)throw Error("DXF 헤더 범위 초과")}else g(m,d);++a%25e4===0&&n(a,e.length)},finish(m){if(!c)throw Error("DXF 헤더 누락");const d=f.finish();if(f=null,!/^[0-9A-F]+$/i.test(m)||BigInt("0x"+m)<=d.max)throw Error("DXF 최종 객체 번호 불일치");const T=o.replace(/(\$HANDSEED\r?\n5\r?\n)[0-9A-F]+/i,(M,D)=>D+m);if(!/\$HANDSEED\n5\n[0-9A-F]+\n/i.test(T))throw Error("DXF 객체 번호 헤더 누락");p();const E=new Blob([T,...e],{type:"application/dxf"});return e=[],i=[],o="",E}}}const Kv=5*1024*1024;async function Wl(n){return!!n&&/\.dwg$/i.test(n.name)&&n.size<=Kv&&n.size>6&&await n.slice(0,6).text()==="AC1015"}function jv(n,t,e){return new Promise((i,r)=>{const s=new Worker(new URL(""+new URL("nativeDwgWorker-DFPjK2o6.js",import.meta.url).href,import.meta.url),{type:"module"});let a=!1;const o=(c,u)=>{a||(a=!0,clearTimeout(l),s.terminate(),c(u))},l=setTimeout(()=>o(r,Error("DWG 검사 시간이 초과되었습니다. 원본과 임시저장은 그대로 있습니다.")),12e4);s.onerror=()=>o(r,Error("DWG 전용 저장 엔진 오류. DXF/PDF 저장을 사용하세요.")),s.onmessageerror=()=>o(r,Error("DWG 저장 결과를 읽을 수 없습니다.")),s.onmessage=({data:c})=>{if(c.phase){e==null||e(c.phase);return}if(c.error)return o(r,Error(c.error));if(!(c.bytes instanceof ArrayBuffer)||!c.report)return o(r,Error("DWG 저장 결과가 검증되지 않았습니다."));o(i,{blob:new Blob([c.bytes],{type:"application/acad"}),report:c.report})},s.postMessage({file:n,items:t})})}const Et=n=>document.getElementById(n),Qv={pen:"펜",fountain:"만년필",highlight:"형광펜",erase:"부분 지우개",lasso:"올가미",cloud:"구름선",arrow:"화살표",leader:"지시선",dim:"거리"},zn=(n,t)=>Math.hypot(n.x-t.x,n.y-t.y),li=n=>Et("status").textContent=n;let ni=null,Hn,Yt,Zt=[],Je=[],Wt,Ie,ye="pan",vn=!1,hi,te;const me=Et("ink"),Ct=me.getContext("2d"),dn=n=>Yt.worldToScreen(n);function Ii({kind:n,points:t,size:e,text:i}){const r=t[0],s=t.at(-1),a=[];let o;if(n==="label")return{paths:a,label:{...r,text:i}};if(n==="cloud"){const l=(s.x-r.x)/2,c=(s.y-r.y)/2,u=p=>({x:r.x+l*(1+Math.cos(p)),y:r.y+c*(1+Math.sin(p))}),f=Math.min(200,Math.max(8,Math.ceil(Math.PI*(Math.abs(l)+Math.abs(c))/e))),h=[];for(let p=0;p<=f*8;p++){const g=2*Math.PI*p/(f*8),_=u(g),m=Math.sin(Math.PI*(p%8)/8)*e*.25;h.push({x:_.x+Math.sign(l)*m*Math.cos(g),y:_.y+Math.sign(c)*m*Math.sin(g)})}a.push(h)}else{let l=function(c,u){const f=Math.atan2(u.y-c.y,u.x-c.x),h=Math.min(e*.85,zn(c,u)*.35),p=g=>({x:c.x+h*Math.cos(g),y:c.y+h*Math.sin(g)});a.push([p(f-.42),c,p(f+.42)])};if(a.push(t),(n==="arrow"||n==="leader")&&l(r,s),n==="leader"&&i){const c=e*1.15,u=c*.5,f=s.x>=r.x?1:-1,h={x:s.x+f*c*2.25,y:s.y};Ct.save(),Ct.font="100px sans-serif";const p=Ct.measureText(i).width*c/100;Ct.restore(),a.push([s,h]),o={x:f>0?h.x+u:h.x-u-p,y:h.y+c*.28,text:i,height:c}}n==="dim"&&(l(r,s),l(s,r),o=Lv(r,s,e))}return i&&!o&&(o={...s,text:i}),{paths:a,label:o}}function kh(n,t){const e=dn(n),i=dn(t);Ct.lineWidth=(n.w+t.w)/2,Ct.beginPath(),Ct.moveTo(e.x,e.y),Ct.lineTo(i.x,i.y),Ct.stroke()}function wu(n){if(Ct.strokeStyle=Ct.fillStyle=n.color||"#ff6666",Ct.lineWidth=n.weight||2.5,n.points[0].w!=null&&!n.highlight){for(let i=1;i<n.points.length;i++)kh(n.points[i-1],n.points[i]);return}Ct.globalAlpha=n.highlight?.4:1;const{paths:t,label:e}=Ii(n);Ct.beginPath();for(const i of t)i.forEach((r,s)=>{const{x:a,y:o}=dn(r);s?Ct.lineTo(a,o):Ct.moveTo(a,o)});if(Ct.stroke(),Ct.globalAlpha=1,e){const{x:i,y:r}=dn(e);if(Ct.save(),Ct.font=zn(dn(e),dn({...e,y:e.y+(e.height||n.size)}))+"px sans-serif",e.align==="center"){const s=dn({x:e.x+Math.cos(e.angle||0)*(e.height||n.size),y:e.y+Math.sin(e.angle||0)*(e.height||n.size)});Ct.translate(i,r),Ct.rotate(Math.atan2(s.y-r,s.x-i)),Ct.textAlign="center",Ct.fillText(e.text,0,0)}else Ct.fillText(e.text,i,r);Ct.restore()}}let xo="";function Pe(n=!1){if(!Yt)return;const t=Hn.currentSpaceId===Hn.tables.blockTable.modelSpace.objectId;if(me.hidden=!t,!t){xo="";return}const e=Yt.canvas.getBoundingClientRect(),i=me.parentElement.getBoundingClientRect(),r=Math.min(2,devicePixelRatio),s=[e.width,e.height,e.left,e.top,r,...[0,100].flatMap(l=>{const c=Yt.screenToWorld({x:l,y:l});return[c.x,c.y]})].join();if(!n&&xo===s)return;xo=s,Object.assign(me.style,{left:e.left-i.left+"px",top:e.top-i.top+"px",width:e.width+"px",height:e.height+"px"});const a=Math.round(e.width*r),o=Math.round(e.height*r);(me.width!==a||me.height!==o)&&(me.width=a,me.height=o),Ct.resetTransform(),Ct.clearRect(0,0,a,o),Ct.scale(me.width/Yt.width,me.height/Yt.height),Ct.strokeStyle=Ct.fillStyle="#ff4141",Ct.lineWidth=2.5,Ct.lineJoin=Ct.lineCap="round",(Xn||Zt).forEach(wu),Wt!=null&&Wt.color&&wu(Wt),ax()}function Hh(){Yt&&(Zt.length||ye!=="pan")&&Pe(),requestAnimationFrame(Hh)}Hh();function Lr(n){ni=null,mi(),Ia(),ye=n,Et("weight").hidden=n==="erase",Et("radius").hidden=n!=="erase",Wt=null,Ie=null,me.style.pointerEvents=n==="pan"?"none":"auto";for(const t of Et("tools").children)t.setAttribute("aria-pressed",t.dataset.tool===n);An==null||An.setTool(n),Pe(!0)}const tx={pen:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20l4-1L21 6l-3-3L5 16zM15 6l3 3"/></svg>',fountain:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M3 21l3-11 7-3 4 4-3 7zM3 21l7-7M14 6l4-4 4 4-4 4z"/></svg>',highlight:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M3 17l6-6 5 5-6 4H3zM9 11l8-8 5 5-8 8"/></svg>',cloud:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M6 18a4 4 0 0 1-1-8 5 5 0 0 1 8-5 5 5 0 0 1 7 6 4 4 0 0 1-3 7 4 4 0 0 1-7 1 3 3 0 0 1-4-1Z"/></svg>',arrow:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20L20 4M8 4h12v12"/></svg>',leader:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M3 20l8-11h10M3 13v7h7"/></svg>',dim:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M3 5v14M21 5v14M3 12h18M7 8l-4 4 4 4M17 8l4 4-4 4"/></svg>',erase:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m7 21-4-4a2 2 0 0 1 0-3L13 3a2 2 0 0 1 3 0l5 5a2 2 0 0 1 0 3L11 21H7Zm1-12 8 8M11 21h10"/></svg>',lasso:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path stroke-dasharray="3 2" d="M5 15c-8-5 0-13 8-12 9 1 11 11 3 14-3 1-6 0-8-2"/><path d="M8 15c-5 1-5 6-2 6s3-4 2-6"/></svg>'};for(const[n,t]of Object.entries(Qv)){const e=document.createElement("button");e.dataset.tool=n,e.textContent=t,e.title=t,e.setAttribute("aria-label",t),e.innerHTML=tx[n],e.onclick=()=>Lr(n),Et("tools").append(e)}let xn=[],Vh="#ff6666";function Gh(n){Vh=n;for(const t of Et("colors").children)t.setAttribute("aria-pressed",t.dataset.color.toLowerCase()===n.toLowerCase());(ye==="erase"||ye==="lasso")&&Lr("pen"),An==null||An.setColor(n)}for(const n of Et("colors").children)n.onclick=()=>Gh(n.dataset.color);let An=Bh({onTool:Lr,onColor:Gh,onToggle:Zl});Et("weight").addEventListener("change",()=>An.setWeight(Number(Et("weight").value)));function Xl(){Et("redo").disabled=!xn.length,vn=!0,Et("save").textContent="저장 •",Et("undo").disabled=!Je.length,li("현장 마크업 "+Zt.length+"개 · 원본 보호"),te==null||te.write({kind:"cad",marks:Zt}),Pe(!0)}function es(n){xn=[],Je.push(Zt),Je.length>80&&Je.shift(),Zt=n,Xl()}Et("undo").onclick=()=>{Je.length&&!Wt&&(mi(),xn.push(Zt),Zt=Je.pop(),Xl())};Et("redo").onclick=()=>{xn.length&&!Wt&&(mi(),Je.push(Zt),Zt=xn.pop(),Xl())};function Ui(n,t=!1){var s,a;const e=me.getBoundingClientRect(),{x:i,y:r}=Yt.screenToWorld({x:(n.clientX-e.left)*Yt.width/e.width,y:(n.clientY-e.top)*Yt.height/e.height});if(t&&ye==="dim")try{const o=(a=Yt.osnapResolver)==null?void 0:a.resolve({cursorWcs:{x:i,y:r},lastPoint:(s=Wt==null?void 0:Wt.points)!=null&&s[0]?{...Wt.points[0],z:0}:void 0,hitRadiusPx:12});if(ni=o&&Number.isFinite(o.x)&&Number.isFinite(o.y)?{x:o.x,y:o.y,type:o.type}:null,ni)return{x:ni.x,y:ni.y}}catch(o){ni=null,console.warn("객체 스냅 실패",o)}return{x:i,y:r}}const ex=0,nx=1;let Le=null,yl=-1/0;function yr(){Et("cadClearSelection").hidden=!(Le!=null&&Le.count)}function Ms(){Le==null||Le.clear(),yr()}Et("cadClearSelection").onclick=Ms;function Wh(){Le&&(Le.events.selectionAdded.removeEventListener(yr),Le.events.selectionRemoved.removeEventListener(yr),Le=null),yr()}function ix(){Wh(),Le=Yt.selectionSet,Le.events.selectionAdded.addEventListener(yr),Le.events.selectionRemoved.addEventListener(yr),Ms(),yl=-1/0}function Cu(n){try{Yt&&Yt.mode!==n&&(Yt.mode=n)}catch(t){console.warn("CAD 보기 모드 설정 실패",t)}}function Xh(n){var e;if(!Yt||ye!=="pan"||!Et("cad").contains(n.target))return;if(n.type==="touchstart"||n.pointerType==="touch"||n.pointerType==="pen"||((e=n.sourceCapabilities)==null?void 0:e.firesTouchEvents)){yl=performance.now(),Ms(),Cu(nx);return}n.type==="pointerdown"&&n.pointerType==="mouse"&&performance.now()-yl>600&&Cu(ex)}window.addEventListener("pointerdown",Xh,!0);window.addEventListener("touchstart",Xh,{capture:!0,passive:!0});window.addEventListener("keydown",n=>{n.key==="Escape"&&Yt&&(Le!=null&&Le.count)&&Ms()},!0);const rx=["pointerdown","pointermove","pointerup","pointercancel","lostpointercapture","gesturestart","gesturechange","gestureend","touchstart","touchmove","touchend","touchcancel","mousedown","mousemove","mouseup","click","dblclick","contextmenu","selectstart","dragstart","wheel"];for(const n of rx)window.addEventListener(n,t=>{if(ye==="pan")return;const e=n.startsWith("gesture");if(!(t.target!==me&&!(e&&Ye.size>=2))){if(t.stopImmediatePropagation(),t.cancelable&&t.preventDefault(),e){if(Ie!=null)return;if(n==="gestureend"){Xr=null;return}if(n==="gesturestart"){Xr=1;return}if(!Number.isFinite(t.scale)||t.scale<=0||cr==="contacts")return;const i=t.scale/(Xr||1);Xr=t.scale,i!==1&&(cr="native",Yl(i,ns()||ql()));return}if(n.startsWith("touch")){if(Ie!=null)return;const i=ns();Ye.clear();for(const r of Array.from(t.touches||t.targetTouches))r.touchType!=="stylus"&&(!r.target||r.target===me)&&Ye.set(r.identifier,{clientX:r.clientX,clientY:r.clientY});if(Ye.size<2&&n!=="touchmove"&&qh(),n==="touchmove"){const r=ns();i!=null&&i.span&&(r!=null&&r.span)&&i.span!==r.span&&!cr&&(cr="contacts"),$l(i,r,cr==="native"?1:void 0)}return}if(t.pointerType==="touch"){if("ontouchstart"in window)return;sx(t);return}if(n==="pointerdown"){if(t.pointerType!=="pen"&&t.pointerType!=="mouse")return;Ia(),ox(t)}else n==="pointermove"?Jh(t):n==="pointerup"?lx(t):(n==="pointercancel"||n==="lostpointercapture")&&Ie===t.pointerId&&$h()}},{capture:!0,passive:!1});window.addEventListener("blur",()=>{Ia(),$h()});const Ye=new Map;let Xr=null,cr=null;function qh(){Xr=null,cr=null}function Ia(){Ye.clear(),qh()}function ql(){const n=me.getBoundingClientRect();return{clientX:n.left+n.width/2,clientY:n.top+n.height/2,span:0}}function Yl(n,t){Yt&&Ie==null&&$l(t,t,n)}Et("zoomIn").onclick=()=>Yl(1.4,ql());Et("zoomOut").onclick=()=>Yl(1/1.4,ql());function ns(){if(!Ye.size||Ye.size>2)return null;const[n,t]=Ye.values();return t?{clientX:(n.clientX+t.clientX)/2,clientY:(n.clientY+t.clientY)/2,span:Math.hypot(n.clientX-t.clientX,n.clientY-t.clientY)}:{clientX:n.clientX,clientY:n.clientY,span:0}}function sx(n){if(Ie!=null)return;const t=n.pointerId;if(n.type==="pointerdown"){if(Ye.size>=2||Math.max(n.width,n.height)>60)return;me.setPointerCapture(t),Ye.set(t,n);return}if(!Ye.has(t))return;if(n.type!=="pointermove"){Ye.delete(t);return}const e=ns();Ye.set(t,n),$l(e,ns())}function $l(n,t,e){if(!n||!t||!!n.span!=!!t.span)return;const i=Ui(n),r=Ui(t),s=Yt.internalCamera,a=e??(n.span>4&&t.span>4?t.span/n.span:1),o=Math.max(1e-9,Math.min(1e10,s.zoom*a)),l=s.zoom/o,c=Yt.center;Yt.activeLayoutView.flyTo({x:i.x+(c.x-r.x)*l,y:i.y+(c.y-r.y)*l},o),s.updateMatrixWorld(!0),Yt.renderer.syncCameraZoom(o),Yt.isDirty=!0}let ze=new Set,Tn=[],Xn;function mi(){ze.clear(),Tn=[],Xn=null,Et("selection").hidden=!0}function ax(){if(ye==="dim"&&ni){let t=dn(ni);Ct.save(),Ct.strokeStyle="#FFB13B",Ct.lineWidth=1.4,Ct.strokeRect(t.x-5,t.y-5,10,10),Ct.restore()}const n=(Wt==null?void 0:Wt.kind)==="lasso"?Wt.points:Tn;if(Ct.save(),Ct.strokeStyle="#85baff",Ct.fillStyle="#6299ff14",Ct.lineWidth=1.5,n.length){Ct.setLineDash([5,4]),Ct.beginPath();for(const t of n){const e=dn(t);Ct.lineTo(e.x,e.y)}Ct.closePath(),Ct.fill(),Ct.stroke()}if((Wt==null?void 0:Wt.kind)==="erase"){const t=dn(Wt.last);Ct.beginPath(),Ct.arc(t.x,t.y,Number(Et("radius").value),0,2*Math.PI),Ct.fill(),Ct.stroke()}Ct.restore()}Et("release").onclick=()=>{mi(),Pe(!0),li("선택 해제")};Et("duplicate").onclick=()=>{const n=Tn[0],t=dn(n),e=Yt.screenToWorld({x:t.x+20,y:t.y+20}),i=s=>({...s,x:s.x+e.x-n.x,y:s.y+e.y-n.y}),r=[...ze].map(s=>({...s,points:s.points.map(i)}));ze=new Set(r),Tn=Tn.map(i),es([...Zt,...r])};Et("remove").onclick=()=>{if(!ze.size)return;const n=Zt.filter(t=>!ze.has(t));mi(),es(n)};function Yh(n){const t=Wt.last,e=Wt.size*2/3;Wt.last=n,Xn=Xn.flatMap(i=>{const{paths:r,label:s}=Ii(i),a=r.map(u=>vl(u,t,n,e)),o=s&&Fa(s,(s.height||i.size)*s.text.length*.65),l=s&&vl(o,t,n,e)[0]!==o;if(!l&&a.every((u,f)=>u[0]===r[f]))return[i];Wt.changed=!0;const c=a.flat().map(u=>({...i,kind:"pen",points:u,text:void 0}));return s&&!l&&c.push({...i,kind:"label",points:[s],text:s.text}),c})}function $h(){Ie!=null&&(Wt.kind==="move"&&(Tn=Wt.loop),Xn=null,Wt=null,Ie=null,Pe(!0))}function ox(n){if(Ie!=null||n.button!==0)return;const t=Ui(n),e=Ui(n,!0),i=zn(t,Ui({clientX:n.clientX+18,clientY:n.clientY}));Ie=n.pointerId,me.setPointerCapture(Ie);const r=Number(Et("weight").value),s={color:Vh,weight:r};if(ye==="erase")Wt={kind:ye,size:i*Number(Et("radius").value)/12,last:e},Xn=Zt,Yh(e);else if(ye==="lasso")ze.size&&ds(e,Tn)?Wt={kind:"move",a:e,loop:Tn}:(mi(),Wt={kind:ye,points:[e],size:i});else if(["pen","fountain","highlight"].includes(ye)){const a=ye==="highlight";a&&(s.weight*=5),e.w=Zh(n,s.weight),Wt={...s,highlight:a,kind:"pen",points:[e],size:i}}else Wt={...s,kind:ye,points:[e,e],size:i};Pe(!0)}function Zh(n,t){return ye==="fountain"&&n.pointerType==="pen"&&n.pressure?t*(.35+1.65*n.pressure):t}function Jh(n){var e;if(n.pointerId!==Ie)return;let t=[];try{t=((e=n.getCoalescedEvents)==null?void 0:e.call(n))||[]}catch{}for(const i of[...t,n]){const r=Ui(i,!0),s=Wt;if(s.kind==="erase")zn(r,s.last)>s.size/40&&Yh(r);else if(s.kind==="move"){const a=o=>({...o,x:o.x+r.x-s.a.x,y:o.y+r.y-s.a.y});Tn=s.loop.map(a),Xn=Zt.map(o=>ze.has(o)?{...o,points:o.points.map(a)}:o)}else if(s.kind==="pen"){const a=s.points.at(-1),o=zn(r,a),l=s.size/18;if(o<.2*l)continue;if(n.type==="pointerup"&&n.pointerType==="pen"){const f=s.points.at(-2);if(!f||o<.65*l)continue;const h=zn(f,a);if(((r.x-a.x)*(a.x-f.x)+(r.y-a.y)*(a.y-f.y))/(o*h||1)<=.88||o>Math.min(4*l,Math.max(1.3*l,h*.8)))continue}const c=o<1.25*l?.78:1,u={x:a.x+(r.x-a.x)*c,y:a.y+(r.y-a.y)*c,w:n.type==="pointerup"?a.w:a.w*.45+Zh(i,s.weight)*.55};s.points.push(u),s.highlight||kh(a,u)}else s.kind==="lasso"?zn(r,s.points.at(-1))>s.size/12&&s.points.push(r):s.points[1]=r}(Wt.kind!=="pen"||Wt.highlight)&&Pe(!0)}function lx(n){var i;if(n.pointerId!==Ie)return;Jh(n);const t=Wt,e=Xn;if(Wt=null,Ie=null,Xn=null,t.kind==="erase")return t.changed?es(e):Pe(!0);if(t.kind==="move")return ze=new Set(e.filter((r,s)=>ze.has(Zt[s]))),zn(t.a,Ui(n))?es(e):Pe(!0);if(t.kind==="lasso")return ze=new Set(Zt.filter(r=>{const{paths:s,label:a}=Ii(r);return(!a||ds(a,t.points))&&s.every(o=>o.every(l=>ds(l,t.points)))})),Tn=ze.size?t.points:[],Et("selection").hidden=!ze.size,li(ze.size?ze.size+"개 선택 · 안쪽을 끌어 이동":"마크업 전체를 둘러싸 주세요"),Pe(!0);if(t.kind==="leader"&&(t.text=(i=prompt("현장 메모"))==null?void 0:i.trim().slice(0,200),!t.text))return Pe(!0);if(t.kind==="pen"&&(t.points=qv(t.points)),t.kind==="pen"&&t.points.length===1){const r=t.points[0];t.points.push({...r,x:r.x+t.size/100})}else if(t.kind!=="pen"&&t.points.every(r=>zn(r,t.points[0])<t.size/12))return Pe(!0);es([...Zt,t])}window.addEventListener("beforeunload",n=>{vn&&(n.preventDefault(),n.returnValue=!0)});function cx(n="저장하지 않은 마크업이 있습니다. 다른 도면을 열까요?"){return!vn||confirm(n)}async function ux(){return!te||await te.clear()}function ps(){te==null||te.close(),te=null,Wh(),Ia(),mi(),ye="pan",me.style.pointerEvents="none",hi=null,Yt=null,Hn=null,Zt=[],Je=[],xn=[],Wt=null,Ie=null,vn=!1,me.hidden=!0,An.setAvailable(!1),Et("bar").hidden=!0,Et("cadHistory").hidden=!0}function hx(n,t,e){var i;te==null||te.close(),te=e,ku(te),me.hidden=!1,Hn=n.curDocument.database,hi=t,Yt=n.curView,ix(),Zt=((i=te==null?void 0:te.recovered)==null?void 0:i.marks)||[],Je=[],xn=[],Et("redo").disabled=!0,vn=Zt.length>0,Et("save").textContent=vn?"저장 •":"저장",Et("undo").disabled=!0,Et("field").hidden=Et("save").hidden=!1,Et("bar").hidden=!0,Et("cadHistory").hidden=!1,An.setAvailable(!0),Et("field").setAttribute("aria-pressed","false"),Lr("pan"),Pe(!0)}function Zl(n){if(!Hn)return;const t=typeof n=="boolean"?n:Et("bar").hidden;if(t!==!Et("bar").hidden){if(Hn.currentSpaceId!==Hn.tables.blockTable.modelSpace.objectId&&t){li("모형 공간에서 마크업을 사용할 수 있습니다.");return}t&&Ms(),Et("bar").hidden=!t,An.show(t),Lr(t?"pen":"pan"),Et("field").setAttribute("aria-pressed",!Et("bar").hidden),li(t?"펜슬로 작성 · 한 손가락으로 이동 · 두 손가락으로 확대/축소":"보기 모드 · 마크업 "+Zt.length+"개 유지")}}let Dr,mn=null;function fx(n){Dr=n}const Ml="cad.exportStage.v1";function Sn(n){try{n?localStorage.setItem(Ml,JSON.stringify({phase:n,time:Date.now()})):localStorage.removeItem(Ml)}catch{}}function dx(){try{const n=JSON.parse(localStorage.getItem(Ml));n&&Date.now()-n.time<24*36e5&&(li("이전 CAD 저장 "+n.phase+" 중 중단 · 원본을 다시 열어 마크업 복구 가능"),Sn(null))}catch{}}async function px(n){if(!(!n||!Yt||!Hn)){if(JSON.stringify(Zt)===JSON.stringify(n.marks)&&(Je=n.history,xn=n.future,vn=n.dirty,Et("undo").disabled=!Je.length,Et("redo").disabled=!xn.length,Et("save").textContent=vn?"저장 •":"저장"),n.bounds)try{const{AcGeBox2d:t,AcGePoint2d:e}=await qe(async()=>{const{AcGeBox2d:s,AcGePoint2d:a}=await import("./lib-CttqJyEL.js");return{AcGeBox2d:s,AcGePoint2d:a}},[],import.meta.url),[i,r]=n.bounds;Yt.zoomTo(new t(new e(Math.min(i.x,r.x),Math.min(i.y,r.y)),new e(Math.max(i.x,r.x),Math.max(i.y,r.y))))}catch{}n.tool!=="pan"&&(Zl(!0),Lr(n.tool)),Pe(!0)}}async function mx(){const n=hi;if(!await Wl(n)||!Zt.length)throw Error("DWG 2000 · 5MB 이하이며 마크업이 있는 도면만 시험 저장할 수 있습니다.");if(!Dr)throw Error("DWG 저장 준비 실패");const t=[];for(const s of Zt){const{paths:a,label:o}=Ii(s),l=parseInt((s.color||"#ff6666").slice(1),16);for(const c of a)c.length>=2&&t.push({kind:"path",xy:c.flatMap(u=>[u.x,u.y]),rgb:l});if(o){const c=o.height||s.size,u=o.angle||0,f=o.align==="center"?Fa(o,c*o.text.length*.63)[0]:o;t.push({kind:"text",x:f.x,y:f.y,h:c,angle:u,center:o.align==="center",ax:o.x,ay:o.y,text:String(o.text),rgb:l})}}if(!t.length)throw Error("저장할 마크업이 없습니다.");if(te==null||te.write({kind:"cad",marks:Zt}),!te||!await te.flush()||te.warning)throw Error("마크업 임시저장을 확인하지 못했습니다. PDF로 먼저 저장하세요.");const e=Yt.screenToWorld({x:0,y:0}),i=Yt.screenToWorld({x:Yt.width,y:Yt.height});return mn={marks:Zt,history:Je,future:xn,dirty:vn,tool:ye,bounds:[{x:e.x,y:e.y},{x:i.x,y:i.y}]},Sn("DWG 화면 정리"),De.textContent="DWG 시험 저장 · 화면 메모리 정리 중…",await Dr.suspend(),(await jv(n,t,s=>{Sn("DWG "+s),De.textContent="DWG 시험 저장 · "+s+" 중…"})).blob}async function gx(){var p;const n=hi,t=/\.dwg$/i.test(n.name)&&n.size>=24*1024*1024;let e=Zt;if(t){if(Zt.length&&(te==null||te.write({kind:"cad",marks:Zt}),!te||!await te.flush()||te.warning))throw Error("마크업 임시저장을 확인하지 못했습니다. PDF로 먼저 저장하세요.");const g=Yt.screenToWorld({x:0,y:0}),_=Yt.screenToWorld({x:Yt.width,y:Yt.height}),m={marks:Zt,history:Je,future:xn,dirty:vn,tool:ye,bounds:[{x:g.x,y:g.y},{x:_.x,y:_.y}]};if(e=Zt.map(d=>({mark:d,result:Ii(d)})),!Dr)throw Error("대용량 저장 준비 실패");Sn("화면 정리"),De.textContent="대용량 저장 · 화면 메모리 정리 중… (저장 후 원본 복귀)",mn=m,await Dr.suspend(),await new Promise(d=>setTimeout(d,150))}const i=t?null:await n.arrayBuffer();if(/\.dxf$/i.test(n.name))try{const g=Zv(i,Zt,Ii);if(g)return g}catch(g){if(!confirm("원본 DXF 구조를 유지할 수 없습니다. "+g.message+`
재변환하면 일부 객체가 달라지거나 누락될 수 있습니다. 변환본으로 저장할까요?`))throw Error("변환 취소")}const{AcDbDatabase:r,AcDbFileType:s,AcDbLayerTableRecord:a,AcDbPolyline:o,AcDbText:l,AcDbTextHorizontalMode:c,AcGePoint2d:u,AcGePoint3d:f}=await qe(async()=>{const{AcDbDatabase:g,AcDbFileType:_,AcDbLayerTableRecord:m,AcDbPolyline:d,AcDbText:T,AcDbTextHorizontalMode:E,AcGePoint2d:M,AcGePoint3d:D}=await import("./lib-CttqJyEL.js");return{AcDbDatabase:g,AcDbFileType:_,AcDbLayerTableRecord:m,AcDbPolyline:d,AcDbText:T,AcDbTextHorizontalMode:E,AcGePoint2d:M,AcGePoint3d:D}},[],import.meta.url);let h=new r;try{let T=function(w,S){w.layer=m,S.color?w.color.setRGBValue(parseInt(S.color.slice(1),16)):w.color.colorIndex=1,h.tables.blockTable.modelSpace.appendEntity(w)};if(t&&(Sn("해석"),De.textContent="대용량 저장 · 원본 해석 중…",globalThis.archLargePhase=w=>{Sn(w),De.textContent="대용량 저장 · "+w+" 중…"},globalThis.archLargeProgress=(w,S)=>{De.textContent="대용량 저장 · "+(S?"객체 변환 "+Math.min(100,Math.floor(w/S*100))+"%":"해석 "+w.toLocaleString("ko-KR")+"개")}),await h.read(t?{blob:n,byteLength:n.size}:i,{readOnly:!1,minimumChunkSize:t?250:10},/\.dwg$/i.test(n.name)?s.DWG:s.DXF),t&&!((p=h.archLargeRead)!=null&&p.complete))throw Error("대용량 DXF 변환에 필요한 원본 해석 미완료");const g=h.objects.mleaderStyle,_=new Set;for(const[w,S]of[...g.entries()].reverse())S.objectId&&(_.has(S.objectId)&&g.remove(w),_.add(S.objectId));const m="FIELD-MARKUP",d=h.tables.layerTable;d.getAt(m)||d.add(new a({name:m,lineWeight:-3,linetype:"Continuous"}));for(const w of e){const S=t?w.mark:w,{paths:C,label:x}=t?w.result:Ii(S);for(const{x:v,y:R}of S.points)h.extents.expandByPoint(new f(v-S.size,R-S.size,0)),h.extents.expandByPoint(new f(v+S.size,R+S.size,0));for(const v of C){const R=new o;v.forEach(({x:U,y:N},G)=>R.addVertexAt(G,new u(U,N))),T(R,S)}if(x){const v=new l;if(v.textString=x.text,v.height=x.height||S.size,x.align==="center"){const R=Fa(x,v.height*x.text.length*.63)[0];v.position=new f(R.x,R.y,0),v.horizontalMode=c.CENTER,v.alignmentPoint=new f(x.x,x.y,0),v.rotation=x.angle||0}else v.position=new f(x.x,x.y,0),x.angle&&(v.rotation=x.angle);T(v,S)}}if(t)return Sn("DXF 기록 및 검사"),De.textContent="대용량 저장 · DXF 기록 및 검사 중…",await new Promise(w=>setTimeout(w,32)),await h.dxfOut(void 0,12,"AC1027",{archSink:Jv(w=>{De.textContent="대용량 저장 · "+w.toLocaleString("ko-KR")+"개 데이터 기록"})});const E=zh(h.dxfOut(void 0,12,"AC1027")),M=h.generateHandle(),D=E.replace(/(\$HANDSEED\r?\n5\r?\n)[0-9A-F]+/i,(w,S)=>S+M);return xl(D),new Blob([D],{type:"application/dxf"})}finally{if(t){delete globalThis.archLargePhase,delete globalThis.archLargeProgress;try{h.clear()}catch{}h=null}}}async function _x(){const{AcApPngConvertor:n}=await qe(async()=>{const{AcApPngConvertor:p}=await import("./cad-simple-viewer-CBbeYebm.js");return{AcApPngConvertor:p}},[],import.meta.url),t=new n;let e;if(t.createFileAndDownloadIt=p=>{e=p},t.convert(void 0,2400),!e)throw Error("화면 캡처 실패");Pe(!0);const{width:i,height:r}=e;e.getContext("2d").drawImage(me,0,0,i,r);const s=await new Promise(p=>e.toBlob(p,"image/jpeg",.96));if(e.width=e.height=1,!(s!=null&&s.size))throw Error("PDF 화면 이미지 생성 실패");const a=i/3,o=r/3,l=[`%PDF-1.4
`],c=[];function u(...p){c.push(new Blob(l).size),l.push(c.length+` 0 obj
`,...p,`
endobj
`)}u("<< /Type /Catalog /Pages 2 0 R >>"),u("<< /Type /Pages /Kids [3 0 R] /Count 1 >>"),u(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${a} ${o}] /Resources << /XObject << /Img 4 0 R >> >> /Contents 5 0 R >>`),u(`<< /Type /XObject /Subtype /Image /Width ${i} /Height ${r} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${s.size} >>
stream
`,s,`
endstream`);const f=`q ${a} 0 0 ${o} 0 0 cm /Img Do Q`;u(`<< /Length ${f.length} >>
stream
${f}
endstream`);const h=new Blob(l).size;return l.push(`xref
0 6
0000000000 65535 f 
`,...c.map(p=>String(p).padStart(10,"0")+` 00000 n 
`),`trailer
<< /Size 6 /Root 1 0 R >>
startxref
${h}
%%EOF`),new Blob(l,{type:"application/pdf"})}const ri=Et("exports"),is=Et("filename"),De=Et("saveInfo");let fi;function Jl(){fi=null,De.textContent="",Et("shareFile").hidden=Et("downloadFile").hidden=!0,Et("formats").hidden=is.disabled=!1}async function vx(){if(Ie!=null)return;mi(),Pe(!0),Jl();const n=new Date,t=[n.getFullYear(),n.getMonth()+1,n.getDate()].map((r,s)=>String(r).padStart(s===0?4:2,"0")).join("."),e=hi.name.replace(/\.[^.]+$/,"");is.value=`(iPad)${e}(${t})`,ri.showModal();const i=ri.querySelector("[data-export=dwg]");i.disabled=!0;try{i.disabled=!Zt.length||!await Wl(hi)}catch{}}ri.onclose=()=>{if(Jl(),Sn(null),mn){const n=mn;mn=null,Dr.resume(n)}};function Kh(n){te==null||te.exportRequested(),(fi.name.endsWith(".dxf")||fi.name.endsWith(".dwg"))&&(vn=!1,Et("save").textContent="저장",mn&&(mn.dirty=!1)),li(n),ri.close()}Et("shareFile").onclick=async()=>{try{await navigator.share({files:[fi]}),Kh("공유 창을 닫았습니다. 파일 앱에서 저장 여부를 확인하세요.")}catch(n){if(n.name==="AbortError"){De.textContent="공유를 취소했습니다.";return}De.textContent="공유가 지원되지 않습니다. 다운로드를 선택하세요.",Et("downloadFile").hidden=!1}};Et("downloadFile").onclick=()=>{const n=document.createElement("a");n.download=fi.name,n.href=URL.createObjectURL(fi),document.body.append(n),n.click(),n.remove(),setTimeout(()=>URL.revokeObjectURL(n.href),6e4),Kh(n.download+" 다운로드 요청 · 저장 여부를 확인하세요.")};for(const n of document.querySelectorAll("[data-export]"))n.onclick=async()=>{var s;if(!Hn||n.disabled)return;const t=n.dataset.export;if(t==="dwg"&&!confirm("DWG 2000 시험 저장입니다. 원본을 덮어쓰지 않고 검사 통과한 복사본만 제공합니다. DWG 2000 색상은 ACI 유사색으로 저장됩니다. AutoCAD에서 복사본을 열어 AUDIT 및 표시 상태를 확인하세요. 계속할까요?"))return;const e=is.value.trim().replace(/\.(pdf|dxf|dwg)$/i,"").trim(),i=e+"."+t;if(!e||/[\\/:*?"<>|]/.test(e)||Ru(i)===Ru(hi.name)){De.textContent="원본과 다른 올바른 파일명을 입력하세요.";return}const r=ri.querySelectorAll("button");r.forEach(a=>a.disabled=!0),is.disabled=!0,ri.oncancel=a=>a.preventDefault(),De.textContent="파일 준비 중…";try{const a=t==="pdf"?await _x():t==="dwg"?await mx():await gx();fi=new File([a],i,{type:a.type}),mn&&Sn("파일 공유 준비"),Et("formats").hidden=!0,navigator.share&&((s=navigator.canShare)!=null&&s.call(navigator,{files:[fi]}))?(Et("shareFile").hidden=!1,De.textContent=i+" · 공유 창에서 ‘파일에 저장’을 선택한 뒤 폴더를 지정하세요."):(De.textContent="파일 공유를 지원하지 않는 브라우저입니다. 다운로드를 선택하세요.",Et("downloadFile").hidden=!1)}catch(a){Jl(),De.textContent="저장 실패 · "+a.message+(mn?" · 닫기를 누르면 원본 작업공간으로 돌아갑니다.":""),Sn(null)}finally{r.forEach(o=>o.disabled=!1);const a=ri.querySelector("[data-export=dwg]");a.disabled=!0;try{!mn&&Zt.length&&(a.disabled=!await Wl(hi))}catch{}mn&&(Et("formats").hidden=!0,is.disabled=!0),ri.oncancel=null}};function Ru(n){return n.normalize("NFC").toLowerCase()}const xx=32,yx=226,Mx=599e4,Du=4096;function rs(n,t,e=2.5){if(!Number.isFinite(n)||!Number.isFinite(t)||n<=0||t<=0)throw Error("문서 크기를 확인할 수 없습니다.");return Math.min(e,Du/n,Du/t,Math.sqrt(Mx/(n*t)))}function Sx(n){for(let t=0;t<n.length;t+=4){if(!n[t+3])continue;const e=n[t],i=n[t+1],r=n[t+2],s=Math.max(e,i,r),a=Math.min(e,i,r),o=Math.round((a*xx+(255-s)*yx)/255);n[t]=o+e-a,n[t+1]=o+i-a,n[t+2]=o+r-a}return n}function Ex(n,t,e,i=[]){t.width=n.width,t.height=n.height;const r=t.getContext("2d",{willReadFrequently:!0});if(r.drawImage(n,0,0),!e)return;const s=Math.max(1,Math.floor(262144/t.width));for(let o=0;o<t.height;o+=s){const l=r.getImageData(0,o,t.width,Math.min(s,t.height-o));Sx(l.data),r.putImageData(l,0,o)}if(!i.length)return;r.save(),r.beginPath();let a=!1;for(const o of i)if(Array.isArray(o)){if(o.length===4&&o.every(Number.isFinite)){const[l,c,u,f]=o,h=Math.max(0,Math.floor(l)),p=Math.max(0,Math.floor(c)),g=Math.min(t.width,Math.ceil(l+u)),_=Math.min(t.height,Math.ceil(c+f));g>h&&_>p&&(r.rect(h,p,g-h,_-p),a=!0)}else if(o.length===8&&o.every(Number.isFinite)){let l=[];for(let h=0;h<8;h+=2)l.push([o[h],o[h+1]]);const c=l.reduce((h,p,g)=>{const _=l[(g+1)%4];return h+p[0]*_[1]-_[0]*p[1]},0);if(c===0)continue;c<0&&l.reverse();const u=l.map(h=>h[0]),f=l.map(h=>h[1]);if(l.every(h=>h[0]===Math.min(...u)||h[0]===Math.max(...u))&&l.every(h=>h[1]===Math.min(...f)||h[1]===Math.max(...f))){const h=Math.floor(Math.min(...u)),p=Math.floor(Math.min(...f)),g=Math.ceil(Math.max(...u)),_=Math.ceil(Math.max(...f));g>h&&_>p&&(r.rect(h,p,g-h,_-p),a=!0)}else l.forEach((h,p)=>p?r.lineTo(...h):r.moveTo(...h)),r.closePath(),a=!0}}a&&(r.clip(),r.drawImage(n,0,0)),r.restore()}const qr=(n,t)=>[...(n==null?void 0:n.getElementsByTagNameNS("*",t))||[]],Pu=(n,t)=>[...(n==null?void 0:n.children)||[]].find(e=>e.localName===t),Sl=n=>typeof n=="string"&&/^(?:[0-9a-f]{6}|[0-9a-f]{8})$/i.test(n)?"#"+n.slice(-6):void 0,El="000000 FFFFFF FF0000 00FF00 0000FF FFFF00 FF00FF 00FFFF 000000 FFFFFF FF0000 00FF00 0000FF FFFF00 FF00FF 00FFFF 800000 008000 000080 808000 800080 008080 C0C0C0 808080 9999FF 993366 FFFFCC CCFFFF 660066 FF8080 0066CC CCCCFF 000080 FF00FF FFFF00 00FFFF 800080 800000 008080 0000FF 00CCFF CCFFFF CCFFCC FFFF99 99CCFF FF99CC CC99FF FFCC99 3366FF 33CCCC 99CC00 FFCC00 FF9900 FF6600 666699 969696 003366 339966 003300 333300 993300 993366 333399 333333".split(" ");function yo(n,t){var m;if(!n)return;const e=Sl(n.rgb);if(e)return e;const i=n.indexed??n.index;if(i!=null)return Sl(El[Number(i)]);const r=(m=t==null?void 0:t[Number(n.theme)])==null?void 0:m.rgb;if(!r)return;const s=Math.max(-1,Math.min(1,Number(n.tint)||0)),a=[0,2,4].map(d=>parseInt(r.slice(d,d+2),16)/255),o=Math.max(...a),l=Math.min(...a),c=(o+l)/2;let u=0,f=0;if(o!==l){const d=o-l;f=c>.5?d/(2-o-l):d/(o+l),u=(o===a[0]?(a[1]-a[2])/d+(a[1]<a[2]?6:0):o===a[1]?(a[2]-a[0])/d+2:(a[0]-a[1])/d+4)/6}const h=s<0?c*(1+s):c+(1-c)*s,p=h<.5?h*(1+f):h+f-h*f,g=2*h-p,_=d=>(d<0&&d++,d>1&&d--,d<1/6?g+(p-g)*6*d:d<.5?p:d<2/3?g+(p-g)*(2/3-d)*6:g);return"#"+(f?[_(u+1/3),_(u),_(u-1/3)]:[h,h,h]).map(d=>Math.round(d*255).toString(16).padStart(2,"0")).join("")}function Mo(n,t){var s,a;const e=(a=(s=n.files)==null?void 0:s[t.replace(/^\//,"")])==null?void 0:a.content;if(!e)return null;const i=typeof e=="string"?e:new TextDecoder().decode(e),r=new DOMParser().parseFromString(i,"application/xml");return qr(r,"parsererror").length?null:r}function Ax(n,t){if(!t)return null;const e=new URL(t,"https://local.invalid/"+n.replace(/^\//,""));return e.origin==="https://local.invalid"?decodeURIComponent(e.pathname.slice(1)):null}function jh(n){var h,p,g,_,m,d;const t=(p=(h=n.Themes)==null?void 0:h.themeElements)==null?void 0:p.clrScheme,e=n.Styles||{},i=e.Fonts||[],r=e.CellXf||[],s=Mo(n,((g=n.Directory)==null?void 0:g.style)||"xl/styles.xml"),a=qr(qr(s,"borders")[0],"border").map(T=>{const E={};for(const M of["left","right","top","bottom"]){const D=Pu(T,M),w=D==null?void 0:D.getAttribute("style");if(!w||w==="none")continue;const S=Pu(D,"color"),C={};if(S)for(const x of S.attributes)C[x.name]=x.value;E[M]={kind:w,color:yo(C,t)||"#222"}}return E}),o=(((m=(_=n.Directory)==null?void 0:_.workbooks)==null?void 0:m[0])||"xl/workbook.xml").replace(/^\//,""),l=o.lastIndexOf("/"),c=Mo(n,o.slice(0,l+1)+"_rels/"+o.slice(l+1)+".rels"),u=new Map(qr(c,"Relationship").map(T=>[T.getAttribute("Id"),T])),f=new Map;for(const T of((d=n.Workbook)==null?void 0:d.Sheets)||[]){const E=u.get(T.id);if(!E||E.getAttribute("TargetMode")==="External")continue;const M=Ax(o,E.getAttribute("Target"));if(!M)continue;const D=Mo(n,M),w=new Map;if(D){for(const S of qr(D,"c")){const C=S.getAttribute("r"),x=Number(S.getAttribute("s")||0);C&&Number.isInteger(x)&&x>=0&&w.set(C,x)}f.set(T.name,w)}}return(T,E,M)=>{var v,R;const D=((v=f.get(T))==null?void 0:v.get(E))??0,w=r[D]||{},S=i[w.fontId]||{},C=w.alignment||{},x=(M==null?void 0:M.s)||((R=e.Fills)==null?void 0:R[w.fillId])||{};return{fill:x.patternType==="solid"?yo(x.fgColor,t):null,font:{size:Math.max(5,Math.min(72,Number(S.sz)||9))*4/3,family:S.name||"sans-serif",bold:!!S.bold,italic:!!S.italic,underline:!!S.underline,strike:!!S.strike,color:yo(S.color,t)||"#222"},align:C,borders:a[w.borderId]||{}}}}function Tx(n){const t=String(n.family).replace(/["'\\]/g,"").slice(0,100);return(n.italic?"italic ":"")+(n.bold?"700 ":"")+n.size+'px "'+t+'", sans-serif'}function bx(n,t,e,i,r,s,a){const{font:o,align:l}=e,c=(t==null?void 0:t.w)??(t==null?void 0:t.v)??"";if(c==="")return;n.save(),n.beginPath(),n.rect(i+1,r+1,Math.max(0,s-2),Math.max(0,a-2)),n.clip(),n.font=Tx(o),n.fillStyle=o.color,n.textBaseline="middle";const u=l.horizontal==="center"||l.horizontal==="centerContinuous"?"center":l.horizontal==="right"?"right":l.horizontal==="left"?"left":(t==null?void 0:t.t)==="n"?"right":(t==null?void 0:t.t)==="b"?"center":"left",f=4+(Number(l.indent)||0)*o.size*.6,h=u==="center"?i+s/2:u==="right"?i+s-f:i+f,p=Math.max(0,s-f-4);n.textAlign=u;let g=[];for(const T of String(c).split(/\r?\n/)){if(!l.wrapText||!p){g.push(T);continue}let E="";for(const M of T)E&&n.measureText(E+M).width>p?(g.push(E),E=M):E+=M;g.push(E)}const _=o.size*1.2,m=l.vertical==="top"?r+_/2+2:l.vertical==="center"?r+a/2-_*(g.length-1)/2:r+a-_*(g.length-.5)-2,d=Math.min(g.length,Math.max(1,Math.ceil(a/_)+1));for(let T=0;T<d;T++){const E=g[T],M=m+T*_;if(n.fillText(E,h,M),o.underline||o.strike){const D=n.measureText(E).width,w=u==="center"?h-D/2:u==="right"?h-D:h;n.strokeStyle=o.color,n.lineWidth=Math.max(.6,o.size*.06),n.beginPath();for(const S of[o.underline?o.size*.35:null,o.strike?0:null])S!==null&&(n.moveTo(w,M+S),n.lineTo(w+D,M+S));n.stroke()}}n.restore()}function sa(n,t,e,i,r,s,a){const o=t==null?void 0:t[e];if(!o)return;const l=o.kind==="thick"?3:o.kind.startsWith("medium")?2:(o.kind==="double",1);if(n.save(),n.lineWidth=l,n.strokeStyle=o.color,/dash/i.test(o.kind)?n.setLineDash(/dot/i.test(o.kind)?[5,2,1,2]:[5,3]):o.kind==="dotted"&&n.setLineDash([1,2]),n.beginPath(),n.moveTo(i,r),n.lineTo(s,a),o.kind==="double"){const c=i===s?2:0,u=r===a?2:0;n.moveTo(i+c,r+u),n.lineTo(s+c,a+u)}n.stroke(),n.restore()}function wx(n,t){var E,M,D,w;const e=(D=(M=(E=n.cfb)==null?void 0:E.FileIndex)==null?void 0:M.find(S=>/^(Workbook|Book)$/i.test(S.name)&&S.content))==null?void 0:D.content;if(!e)return null;const i=e instanceof Uint8Array?e:Uint8Array.from(e),r=new DataView(i.buffer,i.byteOffset,i.byteLength),s=S=>r.getUint16(S,!0),a=S=>r.getUint32(S,!0);if(i.length<8||s(0)!==2057||s(4)!==1536)return null;const o=[],l=[],c=[],u=[],f=new Map,h=S=>{if(S+4>i.length)return null;const C=s(S),x=s(S+2),v=S+4,R=v+x;return R<=i.length?{id:C,length:x,start:v,end:R}:null},p=(S,C)=>{if(S+2>C)return"";const x=i[S],v=i[S+1]&1,R=v?2:1;let U="";for(let N=0;N<x&&S+2+(N+1)*R<=C;N++)U+=String.fromCharCode(v?s(S+2+N*2):i[S+2+N]);return U};let g=0;for(;g+4<=i.length;){const S=h(g);if(!S)return null;const{id:C,start:x,end:v,length:R}=S;if(g=v,C===10)break;if(C===47)return null;if(C===49&&R>=16){const U=s(x+2);o.push({name:p(x+14,v),sz:s(x)/20,italic:!!(U&2),strike:!!(U&8),bold:s(x+6)>=700,underline:!!i[x+10],colorIndex:s(x+4)})}else if(C===224&&R>=20)l.push({fontId:s(x),a:a(x+6),b:a(x+10),c:a(x+14),d:s(x+18)});else if(C===133&&R>=8)c.push({offset:a(x),name:p(x+6,v)});else if(C===146&&R>=2)for(let U=0;U<s(x)&&x+2+(U+1)*4<=v;U++){const N=x+2+U*4;u.push([...i.slice(N,N+3)].map(G=>G.toString(16).padStart(2,"0")).join(""))}}const _=S=>Sl(S>=8&&S<64&&u[S-8]||El[S]),m=new Set([6,513,515,516,517,638,253,214]);for(const S of c){if(!((w=n.Sheets)!=null&&w[S.name])||S.offset>=i.length)continue;const C=new Map;let x=0,v=S.offset;for(;v+4<=i.length;){const R=h(v);if(!R)break;const{id:U,start:N,end:G,length:K}=R;if(v=G,U===2057){x++;continue}if(U===10){if(--x<=0)break;continue}if(x===1){if(m.has(U)&&K>=6)C.set(t.encode_cell({r:s(N),c:s(N+2)}),s(N+4));else if((U===189||U===190)&&K>=6){const X=U===189?6:2,j=s(N),k=s(N+2),nt=s(G-2);if(nt-k<256&&(nt-k+1)*X===K-6)for(let ot=0;ot<=nt-k;ot++)C.set(t.encode_cell({r:j,c:k+ot}),s(N+4+ot*X))}}}f.set(S.name,C)}const d=["none","thin","medium","dashed","dotted","thick","double","hair","mediumDashed","dashDot","mediumDashDot","dashDotDot","mediumDashDotDot","slantDashDot"],T=l.map(S=>{const C=o[S.fontId>4?S.fontId-1:S.fontId===4?0:S.fontId]||{},x=S.a,v=S.b,R=S.c,U=S.d,N=(G,K)=>G&&d[G]?{kind:d[G],color:_(K)||"#222"}:void 0;return{font:{family:C.name||"sans-serif",size:Math.max(5,Math.min(72,Number(C.sz)||9))*4/3,bold:!!C.bold,italic:!!C.italic,underline:!!C.underline,strike:!!C.strike,color:_(C.colorIndex)||"#222"},fill:R>>>26===1?_(U&127):null,align:{horizontal:["general","left","center","right","fill","justify","centerContinuous","distributed"][x&7],vertical:["top","center","bottom","justify","distributed"][x>>>4&7],wrapText:!!(x&8),indent:x>>>16&15},borders:{left:N(v&15,v>>>16&127),right:N(v>>>4&15,v>>>23&127),top:N(v>>>8&15,R&127),bottom:N(v>>>12&15,R>>>7&127)}}});return(S,C)=>{var x;return T[(x=f.get(S))==null?void 0:x.get(C)]}}function Cx(n,t){const e=jh(n),i=wx(n,t);return(r,s,a)=>(i==null?void 0:i(r,s))||e(r,s,a)}const cn=n=>document.getElementById(n),Gr=n=>cn("status").textContent=n,Rx=n=>n.name.split(".").at(-1).toLowerCase(),Ea=(n,t)=>Object.assign(document.createElement(n),{className:t||""}),ss=(n,t)=>Object.assign(Ea("canvas"),{width:Math.max(1,Math.ceil(n)),height:Math.max(1,Math.ceil(t))}),Lu=(n,t="image/png")=>new Promise((e,i)=>n.toBlob(r=>r?e(r):i(Error("이미지 변환 실패")),t,.96));function Dx(n){const t=new Date,e=[t.getFullYear(),t.getMonth()+1,t.getDate()].map((i,r)=>String(i).padStart(r?2:4,"0")).join(".");return"(iPad)"+n.name.replace(/\.[^.]+$/,"")+"("+e+")"}const Qh=()=>new Promise(n=>requestAnimationFrame(()=>requestAnimationFrame(n)));async function Fu(n,t=2.5){const{default:e}=await qe(async()=>{const{default:s}=await import("./html2canvas.esm-QH1iLAAe.js");return{default:s}},[],import.meta.url);await Promise.allSettled([document.fonts.ready,...[...n.querySelectorAll("img")].map(s=>{var a;return(a=s.decode)==null?void 0:a.call(s)})]),await Qh();const i=n.getBoundingClientRect(),r=rs(i.width,i.height,t);return e(n,{scale:r,backgroundColor:"#fff",useCORS:!1,allowTaint:!1,logging:!1,removeContainer:!0})}function Iu(){const n=Ea("div","doc-staging");return document.body.append(n),n}let aa;async function tf(n){aa||(aa=(async()=>{const{default:i}=await qe(async()=>{const{default:s}=await import("./jszip.min-DQ_t846A.js").then(a=>a.j);return{default:s}},[],import.meta.url),r=await fetch(new URL("./assets/pdf-resources.zip",document.baseURI));if(!r.ok)throw Error("PDF 글꼴 자료 로드 실패");return i.loadAsync(await r.arrayBuffer())})().catch(i=>{throw aa=null,i}));const t=await aa,e=t.file(n);if(!e)throw Error("PDF 글꼴 자료 없음: "+n);return e.async("uint8array")}class Px{async fetch({name:t}){return{cMapData:await tf("cmaps/"+t+".bcmap"),isCompressed:!0}}}class Lx{async fetch({filename:t}){return tf("standard_fonts/"+t)}}async function Fx(n){const t=await n.arrayBuffer(),e=Rx(n);if(e==="pdf"){const i=await qe(()=>import("./pdf-VJcNm7C7.js"),[],import.meta.url),{default:r}=await qe(async()=>{const{default:a}=await import("./pdf.worker.min-7WEkucD6.js");return{default:a}},[],import.meta.url);i.GlobalWorkerOptions.workerSrc=r;const s=await i.getDocument({data:new Uint8Array(t),CMapReaderFactory:Px,StandardFontDataFactory:Lx,useWorkerFetch:!1,cMapPacked:!0,isEvalSupported:!1,disableAutoFetch:!0,disableStream:!0}).promise;return{count:s.numPages,native:n,kind:"pdf",label:a=>"PAGE "+(a+1),async render(a,o=2.5){const l=await s.getPage(a+1),c=l.getViewport({scale:1}),u=Math.min(2,1700/Math.max(c.width,c.height))/1.5,f=c.width*u,h=c.height*u,p=rs(f,h,o)*u,g=l.getViewport({scale:p}),_=ss(g.width,g.height);try{await l.render({canvasContext:_.getContext("2d"),viewport:g,background:"#fff"}).promise;const m=[];try{const d=await l.getOperatorList(),T=[];let E=[1,0,0,1,0,0];const M=i.OPS,D=(S,C)=>[S[0]*C[0]+S[2]*C[1],S[1]*C[0]+S[3]*C[1],S[0]*C[2]+S[2]*C[3],S[1]*C[2]+S[3]*C[3],S[0]*C[4]+S[2]*C[5]+S[4],S[1]*C[4]+S[3]*C[5]+S[5]],w=S=>{const C=D(g.transform,S);m.push([[0,0],[1,0],[1,1],[0,1]].flatMap(([x,v])=>[C[0]*x+C[2]*v+C[4],C[1]*x+C[3]*v+C[5]]))};for(let S=0;S<d.fnArray.length;S++){const C=d.fnArray[S],x=d.argsArray[S];if(C===M.save||C===M.paintFormXObjectBegin)T.push(E.slice()),C===M.paintFormXObjectBegin&&(x!=null&&x[0])&&(E=D(E,x[0]));else if(C===M.restore||C===M.paintFormXObjectEnd)E=T.pop()||E;else if(C===M.transform)E=D(E,x);else if(C===M.paintImageXObject||C===M.paintInlineImageXObject)w(E);else if(C===M.paintImageXObjectRepeat){const[,v,R,U]=x;for(let N=0;N<U.length;N+=2)w(D(E,[v,0,0,R,U[N],U[N+1]]))}else if(C===M.paintInlineImageXObjectGroup)for(const v of x[1])w(D(E,v.transform))}}catch(d){console.warn("이미지 영역 분석",d)}return{canvas:_,width:c.width,height:c.height,displayWidth:f,displayHeight:h,viewport:c,images:m,annotationWidth:Math.ceil(f*rs(f,h,2.5))}}catch(m){throw _.width=_.height=0,m}finally{l.cleanup()}},async destroy(){await s.destroy()}}}if(e==="xls"||e==="xlsx"){const i=await qe(()=>import("./xlsx-D9UGuzH6.js"),[],import.meta.url),r=i.read(t,{type:"array",cellStyles:!0,cellText:!0,cellNF:!0,bookVBA:!1,cellHTML:!1,bookFiles:!0});let s;try{s=Cx(r,i.utils)}catch(o){console.warn("표 서식 분석",o),s=jh({})}delete r.files,delete r.cfb;const a=[];for(const o of r.SheetNames){const l=r.Sheets[o];if(!l["!ref"])continue;const c=i.utils.decode_range(l["!ref"]);let u=c.s.r,f=c.s.c;for(const h of Object.keys(l)){if(h.startsWith("!"))continue;const p=i.utils.decode_cell(h);(l[h].v!=null||l[h].f)&&(u=Math.max(u,p.r),f=Math.max(f,p.c))}for(const h of l["!merges"]||[])u=Math.max(u,h.e.r),f=Math.max(f,h.e.c);if(u-c.s.r>1e4||f-c.s.c>300)throw Error("표시 범위가 너무 큽니다. 필요한 범위만 복사하거나 PDF로 저장해 주세요.");for(let h=c.s.r;h<=u;h+=36)for(let p=c.s.c;p<=f;p+=14)a.push({name:o,sheet:l,r:h,c:p,lastRow:Math.min(u,h+35),lastCol:Math.min(f,p+13)})}if(!a.length)throw Error("표시할 셀이 없습니다.");return{kind:"sheet",count:a.length,label:o=>a[o].name+" · "+(o+1),async render(o,l=2.5){var D,w,S,C,x;const c=a[o],u=[],f=[];let h=46,p=29;for(let v=c.c;v<=c.lastCol;v++){const R=(D=c.sheet["!cols"])==null?void 0:D[v];u.push(Math.max(8,Math.min(2e3,(R==null?void 0:R.wpx)??((R==null?void 0:R.wch)!=null?R.wch*8:96)))),h+=u.at(-1)}for(let v=c.r;v<=c.lastRow;v++)f.push(Math.max(6,Math.min(600,((S=(w=c.sheet["!rows"])==null?void 0:w[v])==null?void 0:S.hpx)??(((x=(C=c.sheet["!rows"])==null?void 0:C[v])==null?void 0:x.hpt)!=null?c.sheet["!rows"][v].hpt*4/3:24)))),p+=f.at(-1);const g=rs(h,p,l),_=ss(h*g,p*g),m=_.getContext("2d");m.scale(_.width/h,_.height/p),m.fillStyle="#fff",m.fillRect(0,0,h,p),m.font="12px sans-serif",m.textBaseline="middle",m.fillStyle="#e6e8eb",m.fillRect(0,0,h,29),m.fillRect(0,0,46,p),m.strokeStyle="#c8c8c8",m.lineWidth=.7;const d=[46],T=[29];u.forEach(v=>d.push(d.at(-1)+v)),f.forEach(v=>T.push(T.at(-1)+v)),m.fillStyle="#555",u.forEach((v,R)=>{m.textAlign="center",m.fillText(i.utils.encode_col(c.c+R),d[R]+v/2,14)}),f.forEach((v,R)=>m.fillText(String(c.r+R+1),23,T[R]+v/2));const E=new Map;for(const v of c.sheet["!merges"]||[])if(!(v.e.r<c.r||v.s.r>c.lastRow||v.e.c<c.c||v.s.c>c.lastCol))for(let R=Math.max(c.r,v.s.r);R<=Math.min(c.lastRow,v.e.r);R++)for(let U=Math.max(c.c,v.s.c);U<=Math.min(c.lastCol,v.e.c);U++)E.set(R+":"+U,v);m.textAlign="left";const M=[];for(let v=c.r;v<=c.lastRow;v++)for(let R=c.c;R<=c.lastCol;R++){const U=E.get(v+":"+R),N=v-c.r,G=R-c.c;if(U&&(v!==Math.max(c.r,U.s.r)||R!==Math.max(c.c,U.s.c)))continue;const K=i.utils.encode_cell(U?U.s:{r:v,c:R}),X=c.sheet[K],j=d[G],k=T[N],nt=U?d[Math.min(c.lastCol,U.e.c)-c.c+1]-j:u[G],ot=U?T[Math.min(c.lastRow,U.e.r)-c.r+1]-k:f[N],gt=s(c.name,K,X);gt.fill&&(m.fillStyle=gt.fill,m.fillRect(j,k,nt,ot)),m.strokeStyle="#c4c4c4",m.strokeRect(j,k,nt,ot);const wt=!U||v===U.s.r&&R===U.s.c;M.push({x:j,y:k,w:nt,h:ot,style:gt,cell:X,showText:wt})}for(const{x:v,y:R,w:U,h:N,style:G,cell:K,showText:X}of M)sa(m,G.borders,"left",v,R,v,R+N),sa(m,G.borders,"right",v+U,R,v+U,R+N),sa(m,G.borders,"top",v,R,v+U,R),sa(m,G.borders,"bottom",v,R+N,v+U,R+N),X&&bx(m,K,G,v,R,U,N);return{canvas:_,width:h*.75,height:p*.75,displayWidth:h,displayHeight:p}}}}if(e==="hwp"){const i=Iu();i.classList.add("hwp-staging");try{const{Viewer:r}=await qe(async()=>{const{Viewer:o}=await import("./esm-6ABHyMdR.js");return{Viewer:o}},[],import.meta.url),s=new r(i,new Uint8Array(t),{type:"array"}),a=[...i.querySelectorAll("div[data-page-number]")].filter(o=>!o.classList.contains("hwpjs-observer")&&o.style.width);if(!a.length)throw Error("지원되지 않는 HWP 문서입니다. PDF로 변환해 주세요.");return{kind:"hwp",count:a.length,label:o=>"PAGE "+(o+1),async render(o,l=2.5){const c=a[o],u=await Fu(c,l),f=c.getBoundingClientRect(),h=u.width/f.width,p=u.height/f.height,g=[...c.querySelectorAll('img,canvas,svg image,[style*="background-image"]')].filter(_=>_.matches("img,canvas,svg image")||/url\(/i.test(getComputedStyle(_).backgroundImage)).map(_=>{let m=_.getBoundingClientRect();return[(m.left-f.left)*h,(m.top-f.top)*p,m.width*h,m.height*p]});return{canvas:u,width:f.width*.75,height:f.height*.75,displayWidth:f.width,displayHeight:f.height,images:g}},destroy(){s.distory(),i.remove()}}}catch(r){throw i.remove(),r}}if(e==="pptx"){const i=Iu();try{const{init:r}=await qe(async()=>{const{init:o}=await import("./pptx-preview.es-Cv2JFAhS.js");return{init:o}},[],import.meta.url),s=r(i,{width:960,height:540,mode:"slide"});if(await s.preview(t),!s.slideCount)throw Error("슬라이드를 찾을 수 없습니다.");const a=s.pptx.width/s.pptx.height||16/9;return{kind:"pptx",count:s.slideCount,label:o=>"SLIDE "+(o+1),async render(o,l=2.5){s.renderSingleSlide(o),await Qh();const c=[...i.querySelectorAll("div,svg,canvas")].filter(g=>{let _=g.getBoundingClientRect();return _.width>=400&&_.height>=240&&Math.abs(_.width/_.height-a)<.09}),u=i.querySelector(".pptx-preview-slide-wrapper-"+o),f=u&&c.includes(u)?u:c.sort((g,_)=>g.childElementCount-_.childElementCount).find(g=>g.childElementCount>0)||i.querySelector("canvas");if(!f)throw Error("슬라이드 렌더링을 확인할 수 없습니다. PDF로 변환해 주세요.");const h=f.tagName==="CANVAS"?f:await Fu(f,l),p=f.tagName==="CANVAS"?ss(h.width,h.height):h;return p!==h&&p.getContext("2d").drawImage(h,0,0),{canvas:p,width:720,height:720/a,displayWidth:960,displayHeight:960/a}},destroy(){s.destroy(),i.remove()}}}catch(r){throw i.remove(),r}}throw Error("이 형식은 직접 열 수 없습니다. PPT는 PPTX, HWPX는 PDF 또는 HWP로 저장해 주세요.")}function So(n,t,e,i=!0,r=n.width){var c;const s=n.getContext("2d"),a=n.width,o=n.height,l=a/Math.max(1,r);i&&s.clearRect(0,0,a,o),s.lineJoin=s.lineCap="round";for(const u of[...t,...e?[e]:[]]){if(!((c=u.points)!=null&&c.length))continue;s.save(),s.strokeStyle=s.fillStyle=u.color,s.lineWidth=u.width*a,s.globalAlpha=u.kind==="highlight"?.38:1;const f=u.points[0],h=u.points.at(-1),p=g=>{s.beginPath(),g.forEach((_,m)=>m?s.lineTo(_.x*a,_.y*o):s.moveTo(_.x*a,_.y*o)),s.stroke()};if(u.kind==="cloud"){s.beginPath();const g=(f.x+h.x)*a/2,_=(f.y+h.y)*o/2,m=Math.abs(f.x-h.x)*a/2,d=Math.abs(f.y-h.y)*o/2;for(let T=0;T<=96;T++){let E=T/96*Math.PI*2,M=Math.sin(T/96*Math.PI*32)*2*l,D=g+(m+M)*Math.cos(E),w=_+(d+M)*Math.sin(E);T?s.lineTo(D,w):s.moveTo(D,w)}s.stroke()}else if(u.kind==="leader"||u.kind==="arrow"){let g=(h.x-f.x)*a,_=(h.y-f.y)*o,m=Math.atan2(_,g),d=12*l;if(p([f,h]),p([{x:f.x+d*Math.cos(m-.42)/a,y:f.y+d*Math.sin(m-.42)/o},f,{x:f.x+d*Math.cos(m+.42)/a,y:f.y+d*Math.sin(m+.42)/o}]),u.kind==="leader"&&u.text){let T=g>=0?1:-1,E=h.x*a+T*23*l;s.beginPath(),s.moveTo(h.x*a,h.y*o),s.lineTo(E,h.y*o),s.stroke(),s.font=15*l+"px sans-serif",s.textAlign=T>0?"left":"right",s.fillText(u.text,E+T*6*l,h.y*o-4*l)}}else p(u.points),u.points.length===1&&(s.beginPath(),s.arc(f.x*a,f.y*o,s.lineWidth/2,0,Math.PI*2),s.fill());s.restore()}}async function Ix(n,t){var s,a;const e=await Fx(n);let i;const r=Math.max(0,Math.min(e.count-1,((s=t==null?void 0:t.recovered)==null?void 0:s.current)||0));try{i=await e.render(r)}catch(o){throw await((a=e.destroy)==null?void 0:a.call(e)),o}return{file:n,source:e,rendered:i,recovery:t,current:r}}let He=null;function Ux(n="저장하지 않은 문서 마크업이 있습니다. 다른 파일을 열까요?"){return!(He!=null&&He.dirty)||confirm(n)}async function Nx(){return!He||await He.discardDraft()}async function Aa(){if(!He)return;const n=He;He=null,cn("documents").hidden=!0;try{await n.destroy()}catch(t){console.warn("문서 리소스 정리",t)}}function Bx(n){var Tt;const{file:t,source:e,recovery:i}=n;ku(i);const r=cn("documents");r.hidden=!1,r.style.background="#161616",cn("themeDoc").textContent="☼",r.innerHTML='<div class="docnav"><button data-command="prev" aria-label="이전 페이지">‹</button><span data-page></span><button data-command="next" aria-label="다음 페이지">›</button><span class="docnav-gap"></span><button data-command="minus" aria-label="축소">−</button><button data-command="plus" aria-label="확대">+</button></div><div class="docscroll"><div class="docpage"><canvas class="document-image"></canvas><canvas class="document-ink"></canvas></div></div><div class="doc-wheel" hidden></div><div class="markup-history doc-history" role="group" aria-label="마크업 실행 취소·다시 실행"><button data-command="undo" aria-label="실행 취소"><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6 3 12l6 6M3 12h11a6 6 0 0 1 6 6"/></svg></button><button data-command="redo" aria-label="다시 실행"><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="m15 6 6 6-6 6M21 12H10a6 6 0 0 0-6 6"/></svg></button></div><div class="doc-controls" hidden><select aria-label="펜 굵기"><option value="1.6">얇게</option><option value="2.5" selected>보통</option><option value="4.5">굵게</option></select></div>';const s=r.querySelector(".docscroll"),a=r.querySelector(".docpage"),o=r.querySelector(".document-image"),l=r.querySelector(".document-ink"),c=r.querySelector(".doc-controls"),u=r.querySelector(".doc-wheel");let f=0,h=!1,p=n.current||0,g=n.rendered,_=1,m=!0,d=!1,T="pen",E="#ff6666",M=null,D=null,w=!1,S=!1,C=[],x=new Set,v=null,R=null;const U=new Map((((Tt=i==null?void 0:i.recovered)==null?void 0:Tt.pages)||[]).filter(([A])=>A<e.count)),N=[],G=[];w=[...U.values()].some(A=>A.length);const K=()=>i==null?void 0:i.write({kind:"document",current:p,pages:[...U]}),X=()=>U.get(p)||[],j=()=>{f&&(cancelAnimationFrame(f),f=0),So(l,(v==null?void 0:v.preview)||R||X(),(M==null?void 0:M.kind)==="lasso"?null:M,!0,g.annotationWidth||l.width);const A=(M==null?void 0:M.kind)==="lasso"?M.points:C;if(A.length){const y=l.getContext("2d");y.save(),y.lineWidth=1.5,y.strokeStyle="#ffb13b",y.setLineDash([5,4]),y.beginPath(),A.forEach((L,z)=>z?y.lineTo(L.x*l.width,L.y*l.height):y.moveTo(L.x*l.width,L.y*l.height)),y.closePath(),y.stroke(),y.restore()}r.querySelector("[data-page]").textContent=e.label(p)+" / "+e.count,r.querySelector("[data-command=prev]").disabled=S||p===0,r.querySelector("[data-command=next]").disabled=S||p+1===e.count,r.querySelector("[data-command=undo]").disabled=!N.length,r.querySelector("[data-command=redo]").disabled=!G.length},k=()=>{f||(f=requestAnimationFrame(()=>{f=0,h||j()}))},nt=()=>{let A=Math.min(s.clientWidth-24,g.displayWidth??g.canvas.width/1.5)*_;a.style.width=Math.max(100,A)+"px",a.style.aspectRatio=g.width+"/"+g.height},ot=()=>{Ex(g.canvas,o,m&&e.kind!=="pptx",g.images),l.width=o.width,l.height=o.height,nt(),j()},gt=Bh({host:u,onTool:A=>{T=A,M=null,R=null,C=[],x.clear(),j()},onColor:A=>{E=A,T==="erase"&&(T="pen",gt.setTool(T))},toolFor:A=>A!=="dim",onToggle:A=>Gt(A)});c.querySelector("select").addEventListener("change",()=>gt.setWeight(Number(c.querySelector("select").value)));const wt=A=>{A&&(A.width=0,A.height=0)};let $t={top:0,left:0},J=0,it=null,mt=0;function lt(){clearTimeout(J),mt++}function q(){if(e.kind!=="pdf"||h||S)return;lt();const A=mt;J=setTimeout(async()=>{if(h||S||A!==mt)return;if(D!=null){q();return}if(it&&(await it,h||S||A!==mt))return;const y=Math.max(2.5,_*2),L=Math.ceil(g.displayWidth*rs(g.displayWidth,g.displayHeight,y));if(!(Math.abs(L-g.canvas.width)<2)){it=(async()=>{try{const z=await e.render(p,y);if(h||S||A!==mt||D!=null){wt(z.canvas);return}const $=g.canvas;g=z,ot(),wt($)}catch(z){h||console.warn("확대 표시 최적화 실패",z)}})();try{await it}finally{it=null}}},180)}const Z=()=>ki(r);for(const A of["pointerdown","wheel","touchstart"])r.addEventListener(A,Z,{capture:!0,passive:!0});s.addEventListener("scroll",()=>{(s.scrollTop!==$t.top||s.scrollLeft!==$t.left)&&Z()},{passive:!0});const at=async A=>{if(h||S||A<0||A>=e.count||A===p)return;if(Z(),lt(),D!=null){const L=D;D=null,M=null,R=null,v&&(C=v.old,v=null);try{l.releasePointerCapture(L)}catch{}}S=!0,j();let y=null;try{it&&await it;const L=await e.render(A,e.kind==="pdf"?Math.max(2.5,_*2):2.5);if(!(L!=null&&L.canvas))throw Error("문서를 표시할 수 없습니다.");if(h){wt(L.canvas);return}y=wf(r,s,o,l);const z=g.canvas;p=A,g=L,w&&K(),C=[],x.clear(),s.scrollTop=0,ot(),$t={top:s.scrollTop,left:s.scrollLeft},Cf(r,y),y=null,z!==L.canvas&&wt(z)}catch(L){h||Gr("페이지 열기 실패 · "+L.message)}finally{y&&(y.width=y.height=0,y.remove()),S=!1,h||j()}},Rt=A=>r.querySelector("[data-command="+A+"]");Rt("prev").onclick=()=>at(p-1),Rt("next").onclick=()=>at(p+1),Rt("minus").onclick=()=>{Z(),_=Math.max(.6,_/1.25),nt(),q()},Rt("plus").onclick=()=>{Z(),_=Math.min(4,_*1.25),nt(),q()};const Ft=A=>{N.push({i:p,before:X(),after:A}),U.set(p,A),G.length=0,N.length>80&&N.shift(),w=!0,K(),cn("save").textContent="저장 •",Gr("문서 마크업 · 원본 변경 없음"),j()};Rt("undo").onclick=()=>{if(!N.length)return;const A=N.pop();G.push(A),U.set(A.i,A.before),w=!0,K(),cn("save").textContent="저장 •",j()},Rt("redo").onclick=()=>{if(!G.length)return;const A=G.pop();N.push(A),U.set(A.i,A.after),w=!0,K(),cn("save").textContent="저장 •",j()};function Kt(A){const y=l.getBoundingClientRect();return{x:Math.max(0,Math.min(1,(A.clientX-y.left)/y.width)),y:Math.max(0,Math.min(1,(A.clientY-y.top)/y.height))}}function P(A){const y=12/l.clientWidth;let L=[];for(const z of R||X())if(z.kind==="pen"||z.kind==="fountain"||z.kind==="highlight"){if(z.points.length===1){Math.hypot(z.points[0].x-A.x,z.points[0].y-A.y)>=y&&L.push(z);continue}const $=vl(z.points,A,A,y);L.push(...$.map(W=>({...z,points:W})))}else z.points.some($=>Math.hypot(A.x-$.x,A.y-$.y)<y)||L.push(z);R=L,k()}l.addEventListener("pointerdown",A=>{if(!d||S||D!=null||A.pointerType==="touch"||A.button!==0)return;const y=Kt(A);if(D=A.pointerId,l.setPointerCapture(D),A.preventDefault(),T==="erase"){R=X(),P(y);return}if(T==="lasso"&&x.size&&C.length&&ds(y,C)){v={start:y,old:C.slice(),preview:X()};return}T==="lasso"&&(x.clear(),C=[]),M={kind:T,points:[y],color:E,width:Number(c.querySelector("select").value)/l.clientWidth*(T==="highlight"?5:1)},j()}),l.addEventListener("pointermove",A=>{if(A.pointerId!==D)return;const y=Kt(A);if(T==="erase"){P(y);return}if(v){let L=y.x-v.start.x,z=y.y-v.start.y,$=W=>({...W,x:W.x+L,y:W.y+z});C=v.old.map($),v.preview=X().map(W=>x.has(W)?{...W,points:W.points.map($)}:W),k();return}M&&(["arrow","leader","cloud"].includes(T)?M.points=[M.points[0],y]:M.points.push(y),k())}),l.addEventListener("pointerup",A=>{var L;if(A.pointerId!==D)return;if(D=null,R){const z=R;R=null,JSON.stringify(z)!==JSON.stringify(X())?Ft(z):j();return}if(v){let z=X(),$=v.preview;x=new Set($.filter((W,_t)=>x.has(z[_t]))),v=null,Ft($);return}if(!M)return;let y=M;if(M=null,y.kind==="lasso"){x=new Set(X().filter(z=>z.points.every($=>ds($,y.points)))),C=x.size?y.points:[],j();return}if(y.kind==="leader"&&(y.text=(L=prompt("현장 메모"))==null?void 0:L.trim().slice(0,200),!y.text)){j();return}Ft([...X(),y])}),l.addEventListener("pointercancel",()=>{D=null,M=null,R=null,v&&(C=v.old,v=null),j()});const Ee=new ResizeObserver(nt);Ee.observe(s);const Gt=A=>{const y=typeof A=="boolean"?A:!d;d!==y&&(d=y,d||(D=null,M=null,v=null,R=null,x.clear(),C=[],j()),l.style.pointerEvents=d?"auto":"none",gt.show(d),c.hidden=!d,cn("field").setAttribute("aria-pressed",String(d)),Gr(d?"펜슬로 문서 필기 · 손가락으로 이동":"보기 모드 · 문서 마크업 유지"))},Xt=()=>{Z(),m=!m,r.style.background=m?"#161616":"#dedede",ot(),cn("themeDoc").textContent=m?"☼":"☾"};async function bt(){lt(),it&&await it;const{PDFDocument:A,degrees:y}=await qe(async()=>{const{PDFDocument:z,degrees:$}=await import("./es-CQg09qKU.js");return{PDFDocument:z,degrees:$}},[],import.meta.url),L=e.native?await A.load(await e.native.arrayBuffer()):await A.create();for(let z=0;z<e.count;z++){const $=U.get(z)||[];if(e.native&&!$.length)continue;if(h)throw Error("문서가 닫혔습니다.");const W=z===p?g:await e.render(z),_t=W.canvas;try{if(e.native){const rt=ss(_t.width,_t.height);So(rt,$,null,!0,W.annotationWidth||rt.width);let ct;try{ct=await(await Lu(rt)).arrayBuffer()}finally{wt(rt)}const Ht=await L.embedPng(ct),et=W.viewport,xt=L.getPage(z),At=et.convertToPdfPoint(0,et.height),Lt=et.convertToPdfPoint(et.width,et.height),vt=et.convertToPdfPoint(0,0),qt=Math.hypot(Lt[0]-At[0],Lt[1]-At[1]),Nt=Math.hypot(vt[0]-At[0],vt[1]-At[1]),ae=Math.atan2(Lt[1]-At[1],Lt[0]-At[0])*180/Math.PI;xt.drawImage(Ht,{x:At[0],y:At[1],width:qt,height:Nt,rotate:y(ae)})}else{const rt=ss(_t.width,_t.height);rt.getContext("2d").drawImage(_t,0,0),So(rt,$,null,!1);let ct;try{ct=await(await Lu(rt)).arrayBuffer()}finally{wt(rt)}const Ht=await L.embedPng(ct);L.addPage([W.width,W.height]).drawImage(Ht,{x:0,y:0,width:W.width,height:W.height})}}finally{W!==g&&wt(_t)}}return new Blob([await L.save()],{type:"application/pdf"})}function ce(){let A=document.getElementById("docExport");A||(A=Ea("dialog"),A.id="docExport",document.body.append(A)),A.innerHTML='<div class="dialog-heading"><span>EXPORT</span><h3>복사본 저장</h3></div><label class="name-label">파일명 <input autocomplete="off"></label><p>PDF · 전체 페이지 및 마크업 · 원본 변경 없음</p><p role="status"></p><button data-prepare>저장 위치 선택</button> <button data-download hidden>다운로드</button><form method="dialog"><button>닫기</button></form>';const y=A.querySelector("input"),L=A.querySelector("[role=status]"),z=A.querySelector("[data-prepare]"),$=A.querySelector("[data-download]");y.value=Dx(t);let W=null;function _t(){const rt=Ea("a");rt.href=URL.createObjectURL(W),rt.download=W.name,document.body.append(rt),rt.click(),rt.remove(),setTimeout(()=>URL.revokeObjectURL(rt.href),6e4),w=!1,i==null||i.exportRequested(),cn("save").textContent="저장",A.close(),Gr("다운로드 요청 · 파일 앱에서 저장 확인")}$.onclick=_t,z.onclick=async()=>{var rt;if(!W){const ct=y.value.trim().replace(/\.pdf$/i,"");if(!ct||/[\\/:*?"<>|]/.test(ct)||(ct+".pdf").toLowerCase()===t.name.toLowerCase()){L.textContent="원본과 다른 파일명을 입력하세요.";return}z.disabled=!0,y.disabled=!0,L.textContent="전체 페이지 PDF 준비 중…";try{W=new File([await bt()],ct+".pdf",{type:"application/pdf"}),z.textContent="공유 창 열기",$.hidden=!1,L.textContent="파일 준비 완료",(rt=navigator.canShare)!=null&&rt.call(navigator,{files:[W]})||(z.hidden=!0,$.hidden=!1)}catch(Ht){L.textContent="저장 실패 · "+Ht.message,y.disabled=!1}finally{z.disabled=!1}return}try{await navigator.share({files:[W]}),w=!1,i==null||i.exportRequested(),cn("save").textContent="저장",A.close()}catch(ct){L.textContent=ct.name==="AbortError"?"공유 취소":"다운로드를 선택하세요."}},A.showModal()}return He={get dirty(){return w},toggle:Gt,theme:Xt,exportDialog:ce,discardDraft:()=>(i==null?void 0:i.clear())??!0,async destroy(){var A;h=!0,lt(),f&&cancelAnimationFrame(f),i==null||i.close(),Z(),Ee.disconnect(),gt.destroy(),wt(g.canvas),wt(o),wt(l),r.replaceChildren(),await((A=e.destroy)==null?void 0:A.call(e))}},gt.setAvailable(!0),ot(),He}const di=()=>He;window.addEventListener("beforeunload",n=>{He!=null&&He.dirty&&(n.preventDefault(),n.returnValue=!0)});const Q=n=>document.getElementById(n);async function Ox(){const n=[...document.querySelectorAll(".project-grid img")];let t;await Promise.race([Promise.allSettled(n.map(e=>e.decode?e.decode():Promise.resolve())),new Promise(e=>{t=setTimeout(e,850)})]),clearTimeout(t),document.documentElement.classList.remove("startup-pending"),document.documentElement.classList.add("startup-ready")}Ox();Ef();dx();let Vt=null,pi=!1;async function zx(){const{AcApDocManager:n,AcApFontUtil:t,AcApSettingManager:e}=await qe(async()=>{const{AcApDocManager:i,AcApFontUtil:r,AcApSettingManager:s}=await import("./cad-simple-viewer-CBbeYebm.js");return{AcApDocManager:i,AcApFontUtil:r,AcApSettingManager:s}},[],import.meta.url);if(Vt||(n.createInstance({container:Q("cad"),autoResize:!0,simpleUi:!1,builtinOpenFileDialog:!1,baseUrl:new URL("./",document.baseURI).href,notLoadDefaultFonts:!0,webworkerFileUrls:{mtextRender:new URL("./assets/mtext-renderer-worker.js",document.baseURI).href,dwgParser:new URL("./assets/dwg-primary-worker.js?v=0.4.9",document.baseURI).href}}),Vt=n.instance,e.instance.osnapModes=535),!pi)try{await Vt.loadDefaultFonts(),pi=t.isFontLoaded("NotoSansKR-CAD-v2")}catch(i){console.warn("도면 글꼴을 불러오지 못했습니다.",i)}}let _n,Pi=[],Ua=!1,un=[];const ef=n=>n.split(/[\\/]/).pop().trim(),ms=n=>ef(n).normalize("NFC").toLowerCase();function Kl(n,t=[]){Q("title").textContent=n?"메인 도면 선택":"외부참조 연결 상태",Q("list").replaceChildren();for(const e of n?t:un){const i=document.createElement(n?"button":"p");i.textContent=n?e.name:e,n&&(i.onclick=()=>{Ta()&&(Pi=t,_n=e,Q("panel").close(),ec(Q("skipRefs").checked))}),Q("list").append(i)}Q("add").hidden=n,Q("retry").textContent=un.some(e=>e.includes("대용량"))?"대용량 연결 시도":"외부참조 다시 연결",Q("retry").hidden=n||!un.some(e=>!e.endsWith(" · 연결됨")),Q("onlyMain").hidden=!n,Q("skipRefs").checked=!1,Q("panel").showModal()}Q("close").onclick=()=>Q("panel").close();Q("refs").onclick=()=>Kl(!1);Q("add").onclick=()=>{Ua=!0,Q("file").click()};function Ta(n="저장하지 않은 마크업이 있습니다. 이 기기에 임시저장한 뒤 다른 파일을 열까요?"){return di()?Ux(n):cx(n)}Q("open").onclick=Q("welcomeOpen").onclick=()=>{Ua=!1,Q("file").click()};Q("field").onclick=()=>di()?di().toggle():Zl();Q("save").onclick=()=>di()?di().exportDialog():vx();Q("themeDoc").onclick=()=>{var n;return(n=di())==null?void 0:n.theme()};const Uu=n=>/\.(dwg|dxf)$/i.test(n.name),Nu=n=>/\.(pdf|hwp|hwpx|xls|xlsx|ppt|pptx)$/i.test(n.name);Q("file").onchange=async()=>{const n=Array.from(Q("file").files);if(Q("file").value="",!!n.length){if(Ua){const t=n.filter(Uu);if(!t.length){Q("status").textContent="외부참조는 DWG 또는 DXF만 가능합니다.";return}Q("panel").close();const e=new Set(t.map(i=>ms(i.name)));Pi=Pi.filter(i=>i===_n||!e.has(ms(i.name))).concat(t),tc();return}if(n.some(t=>!Uu(t)&&!Nu(t))){Q("status").textContent="지원되는 파일 형식을 선택하세요.";return}if(n.some(Nu)){if(n.length!==1){Q("status").textContent="문서는 한 번에 한 파일을 선택하세요.";return}if(!Ta())return;await kx(n[0]);return}if(n.length===1){if(!Ta())return;Pi=n,_n=Pi[0],ec()}else Kl(!0,n)}};function qn(n){Q("cancelWorkspace").disabled=Q("field").disabled=Q("save").disabled=n,Q("open").disabled=Q("refs").disabled=Q("welcomeOpen").disabled=n}function zi(n,t="파일을 불러오는 중…"){const e=Q("loading");n&&ki(e),e.hidden=!n,Q("loadLabel").textContent=t}function jl(n=700){const t=Q("loading");bf(t,n),t.hidden=!0}for(const n of["pointerdown","wheel","touchstart"])window.addEventListener(n,()=>ki(Q("loading")),{capture:!0,passive:!0});async function kx(n){var e,i,r;qn(!0),zi(!0,n.name);let t;try{if(!await Hu())throw Error("임시저장을 완료하지 못했습니다. 먼저 현재 마크업을 직접 저장하세요.");const s=await Vu(n,"document");if(t=await Ix(n,s),await Aa(),ps(),globalThis.archLargeRenderMode=!1,Vt){try{Vt.clearOverlays(),await Vt.destroy()}catch(a){console.warn("CAD 리소스 정리",a)}Vt=null,pi=!1,Vn.clear()}Bx(t),Q("cancelWorkspace").hidden=!1,Q("welcome").style.display="none",Q("name").textContent=n.name,Q("open").hidden=Q("field").hidden=Q("save").hidden=Q("themeDoc").hidden=!1,Q("refs").hidden=!0,Q("field").setAttribute("aria-pressed","false"),Q("save").textContent=(e=di())!=null&&e.dirty?"저장 •":"저장",Q("status").textContent="문서 열기 완료 · "+(n.size/1048576).toFixed(1)+" MB · 원본 변경 없음"+(/\.pdf$/i.test(n.name)?"":" · 변환 미리보기: 복잡한 서식은 원본과 대조"),jl()}catch(s){await((r=(i=t==null?void 0:t.source)==null?void 0:i.destroy)==null?void 0:r.call(i)),Q("status").textContent="열기 실패: "+s.message,console.error(s)}finally{zi(!1),qn(!1)}}Q("cancelWorkspace").onclick=async()=>{var n;if(!(Q("cancelWorkspace").disabled||Q("cancelWorkspace").hidden)&&Ta("저장하지 않은 마크업이 있습니다. 저장하지 않고 초기 화면으로 돌아갈까요?")){qn(!0),zi(!0,"작업공간 닫는 중…");try{if(!await(di()?Nx():ux())){Q("status").textContent="임시저장 삭제를 확인할 수 없습니다. 직접 저장 후 다시 시도하세요.";return}if(await Aa(),(n=Q("docExport"))==null||n.remove(),ps(),globalThis.archLargeRenderMode=!1,Vt){try{Vt.clearOverlays(),await Vt.destroy()}catch(t){console.warn("CAD 리소스 정리",t)}Vt=null}pi=!1,Vn.clear(),Mr=null,_n&&(Yr(null),Tl(null)),_n=null,Pi=[],un=[],Ua=!1,Q("cad").replaceChildren(),Q("file").value="",Q("name").textContent="파일 미선택",Q("open").hidden=Q("field").hidden=Q("save").hidden=Q("refs").hidden=Q("themeDoc").hidden=Q("cancelWorkspace").hidden=!0,Q("field").setAttribute("aria-pressed","false"),Q("save").textContent="저장",Q("welcome").classList.add("returning"),Q("welcome").style.display="",Q("status").textContent="파일을 선택하세요.",jl(370)}finally{zi(!1),qn(!1)}}};const Al="cad.pendingXref",Vn=new Map;let Mr;const nf=n=>JSON.stringify([ms(n.name),n.size]);function rf(){try{return sessionStorage.getItem(Al)}catch{return null}}function Tl(n){try{n?sessionStorage.setItem(Al,n):sessionStorage.removeItem(Al)}catch{}}const bl="cad.xrefStage",wl="cad.largeStage.v1";function ur(n){try{n?localStorage.setItem(wl,JSON.stringify({phase:n,time:Date.now()})):localStorage.removeItem(wl)}catch{}}try{const n=JSON.parse(localStorage.getItem(wl));n&&Date.now()-n.time<24*36e5&&(Q("status").textContent="이전 대용량 DWG "+n.phase+" 중 처리 중단 · 다시 열기 전 다른 작업창을 닫아 주세요.",ur(null))}catch{}const Cl=n=>n.size+"-"+n.lastModified;function Ql(){try{const n=JSON.parse(localStorage.getItem(bl));if(n&&Date.now()-n.time<36e5&&["파일 해석","도형 변환","화면 표시"].includes(n.phase))return n}catch{}}function Yr(n,t){var e;try{n?localStorage.setItem(bl,JSON.stringify({id:Cl(_n),time:Date.now(),phase:n})):((e=Ql())==null?void 0:e.id)===Cl(_n)&&localStorage.removeItem(bl)}catch{}n&&(Q("status").textContent="외부참조 "+n+" 중… "+t)}const oa=Ql();(rf()||oa)&&(Q("status").textContent="외부참조 "+((oa==null?void 0:oa.phase)||"연결")+" 중 중단됨 · 같은 도면을 다시 선택하면 주 도면만 엽니다.");Q("retry").onclick=()=>{Q("panel").close(),tc(!1,!0)};async function tc(n=!1,t=!1){var a;qn(!0),un=[];let e=0,i=0,r=!1,s=!1;try{const o=new Map;for(const l of Vt.curDocument.database.tables.blockTable.modelSpace.newIterator()){if(l.dxfTypeName!=="INSERT"||!l.visibility)continue;const c=l.blockTableRecord;if(!(c!=null&&c.isXref)&&!(c!=null&&c.isOverlayReference))continue;const u=ef(c.pathName||c.name),f=/\.(dwg|dxf)$/i.test(u)?u:u+".dwg",h=ms(f);o.has(h)||o.set(h,{target:f,matrices:[],clips:[]}),o.get(h).matrices.push(Array.from(l.blockTransform.elements));const p=(Mr==null?void 0:Mr.get(l.objectId.toUpperCase()))??((a=Vt.curDocument.database.cadReferenceClips)==null?void 0:a.get(l.objectId.toUpperCase()));o.get(h).clips.push(p),i++}Q("refs").hidden=!i;for(const[l,{target:c,matrices:u,clips:f}]of o){const h=u.length,p=c+(h>1?" ("+h+"곳)":""),g=Pi.filter(E=>E!==_n&&ms(E.name)===l),_=g.length===1&&g[0].size>=32*1024*1024;if(n&&!_){un.push(p+" · 연결 보류");continue}const m=Vn.get(l);if(m&&g.length===1&&g[0]===m.file){e+=h,un.push(p+" · 연결됨");continue}if(_&&!t){s=!0,un.push(p+" · 대용량 "+(g[0].size/1048576).toFixed(1)+" MB · 연결 보류. 연결 시 탭이 종료될 수 있습니다. 미저장 필기는 먼저 저장해 주세요.");continue}if(m&&(Vt.removeOverlay(m.id),Vn.delete(l)),g.length!==1){un.push(p+(g.length?" · 이름 중복":" · 파일 필요")),r=!0;continue}const d=g[0];Yr("파일 해석",p);let T;Tl(nf(_n));try{if(await new Promise(M=>setTimeout(M,20)),!d.size||/\.dwg$/i.test(d.name)&&!/^AC10\d\d/.test(await d.slice(0,6).text()))throw Error("외부참조 형식 오류");const E=/\.dwg$/i.test(d.name)?{blob:d,byteLength:d.size}:await d.arrayBuffer();T=await Vt.loadOverlay(d.name,E,{minimumChunkSize:500,drawNoPlotLayers:!0,onDrawing:()=>Yr("도형 변환",p)}),Yr("화면 표시",p),Vt.placeReference(T,u,(M,D)=>Pv(M,f[D])),Vn.set(l,{id:T,file:d}),un.push(p+" · 연결됨"),e+=h,await new Promise(M=>{const D=setTimeout(M,1500);requestAnimationFrame(()=>requestAnimationFrame(()=>{clearTimeout(D),M()}))})}catch(E){T&&Vt.removeOverlay(T),console.error(E),un.push(p+" · 읽기 실패"),r=!0}finally{Tl(null),Yr(null)}}Q("status").textContent=n&&i?"주 도면만 열었습니다 · 외부참조에서 다시 연결 가능":"열기 완료 · "+(_n.size/1048576).toFixed(1)+" MB · 원본 변경 없음"+(i?" · 외부참조 "+e+"/"+i:"")+(pi?"":" · 글꼴 로드 실패로 문자가 누락될 수 있습니다."),s&&(Q("status").textContent="주 도면 열림 · 대용량 외부참조 보류 · 외부참조에서 연결 가능"),(r||s)&&Kl(!1)}catch(o){Q("status").textContent="주 도면 열림 · 외부참조 확인 실패 · "+o.message}finally{zi(!1),qn(!1)}}fx({async suspend(){if(qn(!0),ps(),Q("ink").width=Q("ink").height=1,Vt){const n=Vt,t=n.curDocument.database;try{n.clearOverlays(),n.curView.clear();const{AcDbRenderingCache:e}=await qe(async()=>{const{AcDbRenderingCache:i}=await import("./lib-CttqJyEL.js");return{AcDbRenderingCache:i}},[],import.meta.url);e.instance.clear(),await n.destroy()}finally{try{t.clear()}catch{}Vt=null,pi=!1}}Vn.clear(),Mr=null,Q("cad").replaceChildren(),globalThis.archLargeRenderMode=!1},async resume(n){await ec(!1,n)}});async function ec(n=!1,t=null){var a,o;const e=_n,i=/\.dwg$/i.test(e.name)&&e.size>=24*1024*1024;if(!t&&e.size>50*1024*1024&&!confirm("50MB 권장 용량을 초과합니다. 대용량 처리 모드로 열지만 기기 메모리에 따라 중단될 수 있습니다. 계속할까요?"))return;Q("refs").hidden=!0;const r=Q("welcome"),s=r.style.display;r.style.display="none",qn(!0),zi(!0,e.name),Q("status").textContent="CAD 엔진 준비 중…";try{if(/\.dwg$/i.test(e.name)&&!/^AC10\d\d/.test(await e.slice(0,6).text()))throw Error("DWG 헤더를 확인할 수 없습니다.");if(!await Hu())throw Error("임시저장을 완료하지 못했습니다. 먼저 현재 마크업을 직접 저장하세요.");const l=await Vu(e,"cad");if((i||globalThis.archLargeRenderMode)&&(await Aa(),ps(),Vt)){try{Vt.clearOverlays(),await Vt.destroy()}catch(h){console.warn("CAD 리소스 정리",h)}Vt=null,pi=!1,Vn.clear(),Q("cad").replaceChildren()}globalThis.archLargeRenderMode=i,i&&(ur("해석"),Q("status").textContent="대용량 전용 해석 엔진 준비 중…"),await zx(),Vt.clearOverlays(),Vn.clear(),Q("status").textContent="도면 해석 중…";let c=/\.dwg$/i.test(e.name)?{blob:e,byteLength:e.size}:await e.arrayBuffer();Mr=/\.dxf$/i.test(e.name)?Dv(c):null;let u;i&&(globalThis.archLargeActiveView=()=>Vt==null?void 0:Vt.curView,globalThis.archLargePhase=h=>{ur(h),Q("status").textContent="대용량 DWG "+h+" 중…",Q("loadLabel").textContent="대용량 DWG · "+h+" 중…"},globalThis.archLargeProgress=(h,p)=>{Q("loadLabel").textContent=p?"도면 객체 변환 · "+Math.min(100,Math.floor(h/Math.max(1,p)*100))+"%":"도면 해석 · "+h.toLocaleString("ko-KR")+"개 객체"});try{u=await Vt.openDocument(e.name,c,{minimumChunkSize:i?250:1e3,readOnly:!0,drawNoPlotLayers:!0,progressiveRendering:!1})}finally{delete globalThis.archLargeActiveView,delete globalThis.archLargePhase,delete globalThis.archLargeProgress}if(i){if(u===!1||!((a=Vt.curDocument.database.archLargeRead)!=null&&a.complete))throw Error("대용량 DWG 객체 변환이 완료되지 않았습니다.");for(ur("화면 표시"),Q("status").textContent="도형 화면 변환 중…",Q("loadLabel").textContent="도형 화면 변환 중…";Vt.curView.isProcessingEntities;)await new Promise(h=>setTimeout(h,32));ur(null)}if(c=null,u===!1)throw Error("엔진에서 도면 열기에 실패했습니다.");const f=Vt.curDocument.database;if(f.cadSpatialData){const{dictionaries:h,filters:p,owners:g}=f.cadSpatialData,_=Ih(h,p);f.cadReferenceClips=new Map(g.map(([m,d])=>[m.toUpperCase(),_.get(d.toUpperCase())])),delete f.cadSpatialData}Vt.curView.backgroundColor=1579032,await Aa(),Q("themeDoc").hidden=!0,Q("open").hidden=!1,Q("name").textContent=e.name,hx(Vt,e,l),t&&await px(t),Q("cancelWorkspace").hidden=!1,jl(),await tc(n||rf()===nf(e)||((o=Ql())==null?void 0:o.id)===Cl(e))}catch(l){if(ur(null),i){if(globalThis.archLargeRenderMode=!1,ps(),Vt){try{Vt.clearOverlays(),await Vt.destroy()}catch{}Vt=null,pi=!1}Vn.clear(),Q("cad").replaceChildren(),Q("open").hidden=Q("field").hidden=Q("save").hidden=Q("refs").hidden=Q("themeDoc").hidden=Q("cancelWorkspace").hidden=!0,Q("name").textContent="파일 미선택",r.style.display=""}else r.style.display=s;Q("status").textContent="열기 실패: "+((l==null?void 0:l.message)||String(l)),console.error(l)}finally{zi(!1),qn(!1)}}export{iy as $,uh as A,vs as B,ly as C,ch as D,da as E,Ze as F,Ks as G,ul as H,ey as I,ty as J,en as K,ay as L,On as M,lh as N,Fe as O,Ai as P,_s as Q,Ca as R,xs as S,Vx as T,tp as U,I as V,Kx as W,Un as X,wh as Y,qp as Z,qe as _,ny as a,_h as a0,$x as a1,Wn as a2,jx as a3,Jx as a4,Da as a5,sp as a6,Xx as a7,lp as a8,ke as a9,ci as aa,be as ab,oy as ac,vr as ad,qx as ae,$e as af,Mh as ag,Sh as ah,yh as ai,zl as aj,va as b,ui as c,yn as d,Mt as e,ut as f,he as g,le as h,Gx as i,Ke as j,gn as k,Hx as l,ry as m,Yx as n,Zx as o,vh as p,Qx as q,cy as r,sy as s,ee as t,Wx as u,Vi as v,Bi as w,Gn as x,pn as y,Mn as z};
