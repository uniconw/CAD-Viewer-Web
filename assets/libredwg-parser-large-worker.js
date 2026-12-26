import {encodeDwgChunk} from './dwgStreamCodec.js?v=1';
 import './pako.min.js?v=1.0.11';
 let archSession=null;
 async function archWasm(){
  let txt=await (await fetch(new URL('./libredwg-parser-worker.js?v=0.3.10',self.location.href))).text();
  const marker='data:application/wasm;base64,',start=txt.indexOf(marker)+marker.length,end=txt.indexOf('"',start);
  if(start<marker.length||end<=start)throw Error('LibreDWG wasm bytes unavailable');
  let raw=atob(txt.slice(start,end));txt=null;
  let bytes=new Uint8Array(raw.length);for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i);raw=null;
  const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),b=>b.toString(16).padStart(2,'0')).join('');
  if(hash!=='d8b78f6d5e63e6e178cf7343cfd08ebe798d75b6754c593e15d8f948b823e038')throw Error('LibreDWG wasm integrity check failed');
  return bytes;
 }
 function archChunk(handle,entities){
  if(!entities.length)return;
  for(const e of entities){
   if(archSession.space&&(e.type==='VIEWPORT'))archSession.viewports.push(e.handle);
   if(e.type==='INSERT'&&e.ownerDictionaryHardId)archSession.owners.push([e.handle,e.ownerDictionaryHardId]);
   const collect=x=>{
    if(['TEXT','MTEXT','ATTRIB','ATTDEF','SHAPE','TOLERANCE','MULTILEADER','MLEADER'].includes(x.type)){
     const f={type:x.type,styleName:x.styleName,textStyleName:x.textStyleName,text:x.type==='MTEXT'||x.type==='TOLERANCE'?x.text:undefined,textContent:x.textContent};
     archSession.fonts.set(JSON.stringify(f),f);
    }
   };
   collect(e);if(e.type==='INSERT')for(const a of e.attribs||[])collect(a);
  }
  const original=encodeDwgChunk(entities),rawBytes=original.byteLength;
  let buffer=original,compressed=false;
  if(rawBytes>=16384){
   const packed=self.pako.deflateRaw(new Uint8Array(original),{level:1});
   if(packed.byteLength<rawBytes){buffer=packed.buffer.slice(packed.byteOffset,packed.byteOffset+packed.byteLength);compressed=true;}
  }
  archSession.count+=entities.length;archSession.rawBytes+=rawBytes;archSession.wireBytes+=buffer.byteLength;
  self.postMessage({id:archSession.id,archChunk:true,handle,count:entities.length,buffer,compressed,rawBytes},[buffer]);
 }
 // Modified for CAD Viewer XREF path and flags. GPLv3.
// Modified 2026-12-20 for CAD Viewer 0.1.4. Read LEADER style, arrow flag and absolute layer handles. GPLv3.
// Emscripten MEMFS normally copies all input bytes into a second file.
// Only override this read-only file's read operation, never the shared ops.
function mountReference(fs,path,blob){
 const reader=new FileReaderSync();
 const block=1024*1024;
 let start=-1,cache;
 fs.writeFile(path,new Uint8Array(0));
 const node=fs.lookupPath(path).node;
 node.usedBytes=blob.size;
 node.stream_ops={...node.stream_ops,read(stream,out,offset,length,position){
  let copied=0;
  while(copied<length&&position<blob.size){
   if(!cache||position<start||position>=start+cache.length){
    start=Math.floor(position/block)*block;
    const end=Math.min(blob.size,start+block);
    cache=new Uint8Array(reader.readAsArrayBuffer(blob.slice(start,end)));
    if(cache.length!==end-start)throw Error('Incomplete XREF file read');
   }
   const local=position-start,n=Math.min(length-copied,cache.length-local);
   out.set(cache.subarray(local,local+n),offset+copied);
   copied+=n;position+=n;
  }
  return copied;
 }};
}
const cadOverlayOnly = new URL(self.location.href).searchParams.get("xref")==="1";
var vC = Object.defineProperty;
var TC = (C, A, E) => A in C ? vC(C, A, { enumerable: !0, configurable: !0, writable: !0, value: E }) : C[A] = E;
var ZA = (C, A, E) => TC(C, typeof A != "symbol" ? A + "" : A, E);
var rC = function(C, A, E, Q) {
  function w(o) {
    return o instanceof E ? o : new E(function(N) {
      N(o);
    });
  }
  return new (E || (E = Promise))(function(o, N) {
    function k(U) {
      try {
        L(Q.next(U));
      } catch (J) {
        N(J);
      }
    }
    function i(U) {
      try {
        L(Q.throw(U));
      } catch (J) {
        N(J);
      }
    }
    function L(U) {
      U.done ? o(U.value) : w(U.value).then(k, i);
    }
    L((Q = Q.apply(C, A || [])).next());
  });
}, mC = function(C, A) {
  var E = { label: 0, sent: function() {
    if (o[0] & 1) throw o[1];
    return o[1];
  }, trys: [], ops: [] }, Q, w, o, N;
  return N = { next: k(0), throw: k(1), return: k(2) }, typeof Symbol == "function" && (N[Symbol.iterator] = function() {
    return this;
  }), N;
  function k(L) {
    return function(U) {
      return i([L, U]);
    };
  }
  function i(L) {
    if (Q) throw new TypeError("Generator is already executing.");
    for (; N && (N = 0, L[0] && (E = 0)), E; ) try {
      if (Q = 1, w && (o = L[0] & 2 ? w.return : L[0] ? w.throw || ((o = w.return) && o.call(w), 0) : w.next) && !(o = o.call(w, L[1])).done) return o;
      switch (w = 0, o && (L = [L[0] & 2, o.value]), L[0]) {
        case 0:
        case 1:
          o = L;
          break;
        case 4:
          return E.label++, { value: L[1], done: !1 };
        case 5:
          E.label++, w = L[1], L = [0];
          continue;
        case 7:
          L = E.ops.pop(), E.trys.pop();
          continue;
        default:
          if (o = E.trys, !(o = o.length > 0 && o[o.length - 1]) && (L[0] === 6 || L[0] === 2)) {
            E = 0;
            continue;
          }
          if (L[0] === 3 && (!o || L[1] > o[0] && L[1] < o[3])) {
            E.label = L[1];
            break;
          }
          if (L[0] === 6 && E.label < o[1]) {
            E.label = o[1], o = L;
            break;
          }
          if (o && E.label < o[2]) {
            E.label = o[2], E.ops.push(L);
            break;
          }
          o[2] && E.ops.pop(), E.trys.pop();
          continue;
      }
      L = A.call(C, E);
    } catch (U) {
      L = [6, U], w = 0;
    } finally {
      Q = o = 0;
    }
    if (L[0] & 5) throw L[1];
    return { value: L[0] ? L[1] : void 0, done: !0 };
  }
}, eC = (function() {
  function C() {
    this.setupMessageHandler();
  }
  return C.prototype.setupMessageHandler = function() {
    var A = this;
    self.onmessage = function(E) {
      return rC(A, void 0, void 0, function() {
        var Q, w, o, N, k;
        return mC(this, function(i) {
          switch (i.label) {
            case 0:
              Q = E.data, w = Q.id, o = Q.input, archSession={id:w,count:0,rawBytes:0,wireBytes:0,viewports:[],owners:[],fonts:new Map(),space:false}, i.label = 1;
            case 1:
              return i.trys.push([1, 3, , 4]), [4, this.executeTask(o)];
            case 2:
              return N = i.sent(), this.sendResponse(w, !0, N), [3, 4];
            case 3:
              return k = i.sent(), this.sendResponse(w, !1, void 0, k instanceof Error ? k.message : String(k)), [3, 4];
            case 4:
              return [2];
          }
        });
      });
    };
  }, C.prototype.sendResponse = function(A, E, Q, w, o) {
    var N = {
      id: A,
      success: E,
      data: Q,
      error: w,
      errorCode: o
    };
    try {
      self.postMessage(N);
    } catch (i) {
      var k = i instanceof Error ? i.message : String(i);
      self.postMessage({
        id: A,
        success: !1,
        error: k,
        errorCode: this.classifyPostMessageError(k)
      });
    }
  }, C.prototype.classifyPostMessageError = function(A) {
    var E = A.toLowerCase();
    return E.includes("out of memory") || E.includes("data cannot be cloned") ? "worker_oom" : "worker_error";
  }, C;
})();
async function nQ(C = {}) {
  var mQ, eQ, zQ;
  var A, E = C, Q = !!globalThis.window, w = !!globalThis.WorkerGlobalScope, o = ((eQ = (mQ = globalThis.process) == null ? void 0 : mQ.versions) == null ? void 0 : eQ.node) && ((zQ = globalThis.process) == null ? void 0 : zQ.type) != "renderer";
  if (o) {
    const { createRequire: g } = await Promise.resolve().then(() => FI);
    var N = g(import.meta.url);
  }
  var k = "./this.program", i = import.meta.url, L = "";
  function U(g) {
    return E.locateFile ? E.locateFile(g, L) : L + g;
  }
  var J, y;
  if (o) {
    var H = N("node:fs");
    i.startsWith("file:") && (L = N("node:path").dirname(N("node:url").fileURLToPath(i)) + "/"), y = (g) => {
      g = Z(g) ? new URL(g) : g;
      var B = H.readFileSync(g);
      return B;
    }, J = async (g, B = !0) => {
      g = Z(g) ? new URL(g) : g;
      var I = H.readFileSync(g, B ? void 0 : "utf8");
      return I;
    }, process.argv.length > 1 && (k = process.argv[1].replace(/\\/g, "/")), process.argv.slice(2);
  } else if (Q || w) {
    try {
      L = new URL(".", i).href;
    } catch {
    }
    w && (y = (g) => {
      var B = new XMLHttpRequest();
      return B.open("GET", g, !1), B.responseType = "arraybuffer", B.send(null), new Uint8Array(B.response);
    }), J = async (g) => {
      if (Z(g))
        return new Promise((I, D) => {
          var G = new XMLHttpRequest();
          G.open("GET", g, !0), G.responseType = "arraybuffer", G.onload = () => {
            if (G.status == 200 || G.status == 0 && G.response) {
              I(G.response);
              return;
            }
            D(G.status);
          }, G.onerror = D, G.send(null);
        });
      var B = await fetch(g, { credentials: "same-origin" });
      if (B.ok)
        return B.arrayBuffer();
      throw new Error(B.status + " : " + B.url);
    };
  }
  var S = (() => {
  }).bind(console), M = (() => {
  }).bind(console), s, t = !1, Z = (g) => g.startsWith("file://"), d, b, x = !1;
  function r() {
    var g = CQ.buffer;
    z = new Int8Array(g), wA = new Int16Array(g), KA = new Uint8Array(g), iA = new Uint16Array(g), W = new Int32Array(g), V = new Uint32Array(g), WA = new Float32Array(g), VA = new Float64Array(g), $ = new BigInt64Array(g), xA = new BigUint64Array(g);
  }
  function j() {
    if (E.preRun)
      for (typeof E.preRun == "function" && (E.preRun = [E.preRun]); E.preRun.length; )
        gg(E.preRun.shift());
    aA(Ng);
  }
  function AA() {
    x = !0, !E.noFSInit && !K.initialized && K.init(), wg.__wasm_call_ctors(), K.ignorePermissions = !1;
  }
  function FA() {
    if (E.postRun)
      for (typeof E.postRun == "function" && (E.postRun = [E.postRun]); E.postRun.length; )
        Ag(E.postRun.shift());
    aA(fA);
  }
  function u(g) {
    var I;
    (I = E.onAbort) == null || I.call(E, g), g = `Aborted(${g})`, M(g), t = !0, g += ". Build with -sASSERTIONS for more info.";
    var B = new WebAssembly.RuntimeError(g);
    throw b == null || b(B), B;
  }
  var NA;
  function YA() {
    return E.locateFile ? U("libredwg-web.wasm") : new URL("data:application/wasm;base64,", import.meta.url).href;
  }
  function kA(g) {
    if (g == NA && s)
      return new Uint8Array(s);
    if (y)
      return y(g);
    throw "both async and sync fetching of the wasm failed";
  }
  async function sA(g) {
    if (!s)
      try {
        var B = await J(g);
        return new Uint8Array(B);
      } catch {
      }
    return kA(g);
  }
  async function lA(g, B) {
    try {
      var I = await sA(g), D = await WebAssembly.instantiate(I, B);
      return D;
    } catch (G) {
      M(`failed to asynchronously prepare wasm: ${G}`), u(G);
    }
  }
  async function dA(g, B, I) {
    if (!g && !Z(B) && !o)
      try {
        var D = fetch(B, { credentials: "same-origin" }), G = await WebAssembly.instantiateStreaming(D, I);
        return G;
      } catch (Y) {
        M(`wasm streaming compile failed: ${Y}`), M("falling back to ArrayBuffer instantiation");
      }
    return lA(B, I);
  }
  function OA() {
    var g = { env: rQ, wasi_snapshot_preview1: rQ };
    return g;
  }
  async function pA() {
    function g(Y, F) {
      return wg = Y.exports, wg = fC(wg), xC(wg), r(), wg;
    }
    function B(Y) {
      return g(Y.instance);
    }
    var I = OA();
    if (E.instantiateWasm)
      return new Promise((Y, F) => {
        E.instantiateWasm(I, (R, h) => {
          Y(g(R));
        });
      });
    NA ?? (NA = YA());
    var D = await dA(s, NA, I), G = B(D);
    return G;
  }
  var wA, W, $, z, WA, VA, iA, V, xA, KA, aA = (g) => {
    for (; g.length > 0; )
      g.shift()(E);
  }, fA = [], Ag = (g) => fA.push(g), Ng = [], gg = (g) => Ng.push(g);
  function gA(g, B, I = "i8") {
    switch (I.endsWith("*") && (I = "*"), I) {
      case "i1":
        z[g >>> 0] = B;
        break;
      case "i8":
        z[g >>> 0] = B;
        break;
      case "i16":
        wA[g >>> 1 >>> 0] = B;
        break;
      case "i32":
        W[g >>> 2 >>> 0] = B;
        break;
      case "i64":
        $[g >>> 3 >>> 0] = BigInt(B);
        break;
      case "float":
        WA[g >>> 2 >>> 0] = B;
        break;
      case "double":
        VA[g >>> 3 >>> 0] = B;
        break;
      case "*":
        V[g >>> 2 >>> 0] = B;
        break;
      default:
        u(`invalid type for setValue: ${I}`);
    }
  }
  var T = (g) => xQ(g), Mg = () => vQ();
  class cg {
    constructor(B) {
      this.excPtr = B, this.ptr = B - 24;
    }
    set_type(B) {
      V[this.ptr + 4 >>> 2 >>> 0] = B;
    }
    get_type() {
      return V[this.ptr + 4 >>> 2 >>> 0];
    }
    set_destructor(B) {
      V[this.ptr + 8 >>> 2 >>> 0] = B;
    }
    get_destructor() {
      return V[this.ptr + 8 >>> 2 >>> 0];
    }
    set_caught(B) {
      B = B ? 1 : 0, z[this.ptr + 12 >>> 0] = B;
    }
    get_caught() {
      return z[this.ptr + 12 >>> 0] != 0;
    }
    set_rethrown(B) {
      B = B ? 1 : 0, z[this.ptr + 13 >>> 0] = B;
    }
    get_rethrown() {
      return z[this.ptr + 13 >>> 0] != 0;
    }
    init(B, I) {
      this.set_adjusted_ptr(0), this.set_type(B), this.set_destructor(I);
    }
    set_adjusted_ptr(B) {
      V[this.ptr + 16 >>> 2 >>> 0] = B;
    }
    get_adjusted_ptr() {
      return V[this.ptr + 16 >>> 2 >>> 0];
    }
  }
  var ag = 9007199254740992, Sg = -9007199254740992, Yg = (g) => g < Sg || g > ag ? NaN : Number(g);
  function qg(g, B, I) {
    g >>>= 0, B >>>= 0, I >>>= 0;
    var D = new cg(g);
    D.init(B, I), u();
  }
  var vA = () => {
    var g = W[+n.varargs >>> 2 >>> 0];
    return n.varargs += 4, g;
  }, SA = vA, m = { isAbs: (g) => g.charAt(0) === "/", splitPath: (g) => {
    var B = /^(\/?|)([\s\S]*?)((?:\.{1,2}|[^\/]+?|)(\.[^.\/]*|))(?:[\/]*)$/;
    return B.exec(g).slice(1);
  }, normalizeArray: (g, B) => {
    for (var I = 0, D = g.length - 1; D >= 0; D--) {
      var G = g[D];
      G === "." ? g.splice(D, 1) : G === ".." ? (g.splice(D, 1), I++) : I && (g.splice(D, 1), I--);
    }
    if (B)
      for (; I; I--)
        g.unshift("..");
    return g;
  }, normalize: (g) => {
    var B = m.isAbs(g), I = g.slice(-1) === "/";
    return g = m.normalizeArray(g.split("/").filter((D) => !!D), !B).join("/"), !g && !B && (g = "."), g && I && (g += "/"), (B ? "/" : "") + g;
  }, dirname: (g) => {
    var B = m.splitPath(g), I = B[0], D = B[1];
    return !I && !D ? "." : (D && (D = D.slice(0, -1)), I + D);
  }, basename: (g) => g && g.match(/([^\/]+|\/)\/*$/)[1], join: (...g) => m.normalize(g.join("/")), join2: (g, B) => m.normalize(g + "/" + B) }, tg = () => {
    if (o) {
      var g = N("node:crypto");
      return (B) => g.randomFillSync(B);
    }
    return (B) => (crypto.getRandomValues(B), 0);
  }, TA = (g) => (TA = tg())(g), MA = { resolve: (...g) => {
    for (var B = "", I = !1, D = g.length - 1; D >= -1 && !I; D--) {
      var G = D >= 0 ? g[D] : K.cwd();
      if (typeof G != "string")
        throw new TypeError("Arguments to path.resolve must be strings");
      if (!G)
        return "";
      B = G + "/" + B, I = m.isAbs(G);
    }
    return B = m.normalizeArray(B.split("/").filter((Y) => !!Y), !I).join("/"), (I ? "/" : "") + B || ".";
  }, relative: (g, B) => {
    g = MA.resolve(g).slice(1), B = MA.resolve(B).slice(1);
    function I(c) {
      for (var a = 0; a < c.length && c[a] === ""; a++)
        ;
      for (var l = c.length - 1; l >= 0 && c[l] === ""; l--)
        ;
      return a > l ? [] : c.slice(a, l - a + 1);
    }
    for (var D = I(g.split("/")), G = I(B.split("/")), Y = Math.min(D.length, G.length), F = Y, R = 0; R < Y; R++)
      if (D[R] !== G[R]) {
        F = R;
        break;
      }
    for (var h = [], R = F; R < D.length; R++)
      h.push("..");
    return h = h.concat(G.slice(F)), h.join("/");
  } }, Fg = globalThis.TextDecoder && new TextDecoder(), kg = (g, B, I, D) => {
    var G = B + I;
    if (D) return G;
    for (; g[B] && !(B >= G); ) ++B;
    return B;
  }, qA = (g, B = 0, I, D) => {
    B >>>= 0;
    var G = kg(g, B, I, D);
    if (G - B > 16 && g.buffer && Fg)
      return Fg.decode(g.subarray(B, G));
    for (var Y = ""; B < G; ) {
      var F = g[B++];
      if (!(F & 128)) {
        Y += String.fromCharCode(F);
        continue;
      }
      var R = g[B++] & 63;
      if ((F & 224) == 192) {
        Y += String.fromCharCode((F & 31) << 6 | R);
        continue;
      }
      var h = g[B++] & 63;
      if ((F & 240) == 224 ? F = (F & 15) << 12 | R << 6 | h : F = (F & 7) << 18 | R << 12 | h << 6 | g[B++] & 63, F < 65536)
        Y += String.fromCharCode(F);
      else {
        var c = F - 65536;
        Y += String.fromCharCode(55296 | c >> 10, 56320 | c & 1023);
      }
    }
    return Y;
  }, Qg = [], tA = (g) => {
    for (var B = 0, I = 0; I < g.length; ++I) {
      var D = g.charCodeAt(I);
      D <= 127 ? B++ : D <= 2047 ? B += 2 : D >= 55296 && D <= 57343 ? (B += 4, ++I) : B += 3;
    }
    return B;
  }, Bg = (g, B, I, D) => {
    if (I >>>= 0, !(D > 0)) return 0;
    for (var G = I, Y = I + D - 1, F = 0; F < g.length; ++F) {
      var R = g.codePointAt(F);
      if (R <= 127) {
        if (I >= Y) break;
        B[I++ >>> 0] = R;
      } else if (R <= 2047) {
        if (I + 1 >= Y) break;
        B[I++ >>> 0] = 192 | R >> 6, B[I++ >>> 0] = 128 | R & 63;
      } else if (R <= 65535) {
        if (I + 2 >= Y) break;
        B[I++ >>> 0] = 224 | R >> 12, B[I++ >>> 0] = 128 | R >> 6 & 63, B[I++ >>> 0] = 128 | R & 63;
      } else {
        if (I + 3 >= Y) break;
        B[I++ >>> 0] = 240 | R >> 18, B[I++ >>> 0] = 128 | R >> 12 & 63, B[I++ >>> 0] = 128 | R >> 6 & 63, B[I++ >>> 0] = 128 | R & 63, F++;
      }
    }
    return B[I >>> 0] = 0, I - G;
  }, rA = (g, B, I) => {
    var D = tA(g) + 1, G = new Array(D), Y = Bg(g, G, 0, G.length);
    return G.length = Y, G;
  }, ig = () => {
    var Y;
    if (!Qg.length) {
      var g = null;
      if (o) {
        var B = 256, I = Buffer.alloc(B), D = 0, G = process.stdin.fd;
        try {
          D = H.readSync(G, I, 0, B);
        } catch (F) {
          if (F.toString().includes("EOF")) D = 0;
          else throw F;
        }
        D > 0 && (g = I.slice(0, D).toString("utf-8"));
      } else (Y = globalThis.window) != null && Y.prompt && (g = window.prompt("Input: "), g !== null && (g += `
`));
      if (!g)
        return null;
      Qg = rA(g);
    }
    return Qg.shift();
  }, LA = { ttys: [], init() {
  }, shutdown() {
  }, register(g, B) {
    LA.ttys[g] = { input: [], output: [], ops: B }, K.registerDevice(g, LA.stream_ops);
  }, stream_ops: { open(g) {
    var B = LA.ttys[g.node.rdev];
    if (!B)
      throw new K.ErrnoError(43);
    g.tty = B, g.seekable = !1;
  }, close(g) {
    g.tty.ops.fsync(g.tty);
  }, fsync(g) {
    g.tty.ops.fsync(g.tty);
  }, read(g, B, I, D, G) {
    if (!g.tty || !g.tty.ops.get_char)
      throw new K.ErrnoError(60);
    for (var Y = 0, F = 0; F < D; F++) {
      var R;
      try {
        R = g.tty.ops.get_char(g.tty);
      } catch {
        throw new K.ErrnoError(29);
      }
      if (R === void 0 && Y === 0)
        throw new K.ErrnoError(6);
      if (R == null) break;
      Y++, B[I + F] = R;
    }
    return Y && (g.node.atime = Date.now()), Y;
  }, write(g, B, I, D, G) {
    if (!g.tty || !g.tty.ops.put_char)
      throw new K.ErrnoError(60);
    try {
      for (var Y = 0; Y < D; Y++)
        g.tty.ops.put_char(g.tty, B[I + Y]);
    } catch {
      throw new K.ErrnoError(29);
    }
    return D && (g.node.mtime = g.node.ctime = Date.now()), Y;
  } }, default_tty_ops: { get_char(g) {
    return ig();
  }, put_char(g, B) {
    B === null || B === 10 ? (S(qA(g.output)), g.output = []) : B != 0 && g.output.push(B);
  }, fsync(g) {
    var B;
    ((B = g.output) == null ? void 0 : B.length) > 0 && (S(qA(g.output)), g.output = []);
  }, ioctl_tcgets(g) {
    return { c_iflag: 25856, c_oflag: 5, c_cflag: 191, c_lflag: 35387, c_cc: [3, 28, 127, 21, 4, 0, 1, 0, 17, 19, 26, 0, 18, 15, 23, 22, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] };
  }, ioctl_tcsets(g, B, I) {
    return 0;
  }, ioctl_tiocgwinsz(g) {
    return [24, 80];
  } }, default_tty1_ops: { put_char(g, B) {
    B === null || B === 10 ? (M(qA(g.output)), g.output = []) : B != 0 && g.output.push(B);
  }, fsync(g) {
    var B;
    ((B = g.output) == null ? void 0 : B.length) > 0 && (M(qA(g.output)), g.output = []);
  } } }, Cg = (g) => {
    u();
  }, p = { ops_table: null, mount(g) {
    return p.createNode(null, "/", 16895, 0);
  }, createNode(g, B, I, D) {
    if (K.isBlkdev(I) || K.isFIFO(I))
      throw new K.ErrnoError(63);
    p.ops_table || (p.ops_table = { dir: { node: { getattr: p.node_ops.getattr, setattr: p.node_ops.setattr, lookup: p.node_ops.lookup, mknod: p.node_ops.mknod, rename: p.node_ops.rename, unlink: p.node_ops.unlink, rmdir: p.node_ops.rmdir, readdir: p.node_ops.readdir, symlink: p.node_ops.symlink }, stream: { llseek: p.stream_ops.llseek } }, file: { node: { getattr: p.node_ops.getattr, setattr: p.node_ops.setattr }, stream: { llseek: p.stream_ops.llseek, read: p.stream_ops.read, write: p.stream_ops.write, mmap: p.stream_ops.mmap, msync: p.stream_ops.msync } }, link: { node: { getattr: p.node_ops.getattr, setattr: p.node_ops.setattr, readlink: p.node_ops.readlink }, stream: {} }, chrdev: { node: { getattr: p.node_ops.getattr, setattr: p.node_ops.setattr }, stream: K.chrdev_stream_ops } });
    var G = K.createNode(g, B, I, D);
    return K.isDir(G.mode) ? (G.node_ops = p.ops_table.dir.node, G.stream_ops = p.ops_table.dir.stream, G.contents = {}) : K.isFile(G.mode) ? (G.node_ops = p.ops_table.file.node, G.stream_ops = p.ops_table.file.stream, G.usedBytes = 0, G.contents = p.emptyFileContents ?? (p.emptyFileContents = new Uint8Array(0))) : K.isLink(G.mode) ? (G.node_ops = p.ops_table.link.node, G.stream_ops = p.ops_table.link.stream) : K.isChrdev(G.mode) && (G.node_ops = p.ops_table.chrdev.node, G.stream_ops = p.ops_table.chrdev.stream), G.atime = G.mtime = G.ctime = Date.now(), g && (g.contents[B] = G, g.atime = g.mtime = g.ctime = G.atime), G;
  }, getFileDataAsTypedArray(g) {
    return g.contents.subarray(0, g.usedBytes);
  }, expandFileStorage(g, B) {
    var I = g.contents.length;
    if (!(I >= B)) {
      var D = 1024 * 1024;
      B = Math.max(B, I * (I < D ? 2 : 1.125) >>> 0), I && (B = Math.max(B, 256));
      var G = p.getFileDataAsTypedArray(g);
      g.contents = new Uint8Array(B), g.contents.set(G);
    }
  }, resizeFileStorage(g, B) {
    if (g.usedBytes != B) {
      var I = g.contents;
      g.contents = new Uint8Array(B), g.contents.set(I.subarray(0, Math.min(B, g.usedBytes))), g.usedBytes = B;
    }
  }, node_ops: { getattr(g) {
    var B = {};
    return B.dev = K.isChrdev(g.mode) ? g.id : 1, B.ino = g.id, B.mode = g.mode, B.nlink = 1, B.uid = 0, B.gid = 0, B.rdev = g.rdev, K.isDir(g.mode) ? B.size = 4096 : K.isFile(g.mode) ? B.size = g.usedBytes : K.isLink(g.mode) ? B.size = g.link.length : B.size = 0, B.atime = new Date(g.atime), B.mtime = new Date(g.mtime), B.ctime = new Date(g.ctime), B.blksize = 4096, B.blocks = Math.ceil(B.size / B.blksize), B;
  }, setattr(g, B) {
    for (const I of ["mode", "atime", "mtime", "ctime"])
      B[I] != null && (g[I] = B[I]);
    B.size !== void 0 && p.resizeFileStorage(g, B.size);
  }, lookup(g, B) {
    throw p.doesNotExistError || (p.doesNotExistError = new K.ErrnoError(44), p.doesNotExistError.stack = "<generic error, no stack>"), p.doesNotExistError;
  }, mknod(g, B, I, D) {
    return p.createNode(g, B, I, D);
  }, rename(g, B, I) {
    var D;
    try {
      D = K.lookupNode(B, I);
    } catch {
    }
    if (D) {
      if (K.isDir(g.mode))
        for (var G in D.contents)
          throw new K.ErrnoError(55);
      K.hashRemoveNode(D);
    }
    delete g.parent.contents[g.name], B.contents[I] = g, g.name = I, B.ctime = B.mtime = g.parent.ctime = g.parent.mtime = Date.now();
  }, unlink(g, B) {
    delete g.contents[B], g.ctime = g.mtime = Date.now();
  }, rmdir(g, B) {
    var I = K.lookupNode(g, B);
    for (var D in I.contents)
      throw new K.ErrnoError(55);
    delete g.contents[B], g.ctime = g.mtime = Date.now();
  }, readdir(g) {
    return [".", "..", ...Object.keys(g.contents)];
  }, symlink(g, B, I) {
    var D = p.createNode(g, B, 41471, 0);
    return D.link = I, D;
  }, readlink(g) {
    if (!K.isLink(g.mode))
      throw new K.ErrnoError(28);
    return g.link;
  } }, stream_ops: { read(g, B, I, D, G) {
    var Y = g.node.contents;
    if (G >= g.node.usedBytes) return 0;
    var F = Math.min(g.node.usedBytes - G, D);
    return B.set(Y.subarray(G, G + F), I), F;
  }, write(g, B, I, D, G, Y) {
    if (B.buffer === z.buffer && (Y = !1), !D) return 0;
    var F = g.node;
    return F.mtime = F.ctime = Date.now(), Y ? (F.contents = B.subarray(I, I + D), F.usedBytes = D) : F.usedBytes === 0 && G === 0 ? (F.contents = B.slice(I, I + D), F.usedBytes = D) : (p.expandFileStorage(F, G + D), F.contents.set(B.subarray(I, I + D), G), F.usedBytes = Math.max(F.usedBytes, G + D)), D;
  }, llseek(g, B, I) {
    var D = B;
    if (I === 1 ? D += g.position : I === 2 && K.isFile(g.node.mode) && (D += g.node.usedBytes), D < 0)
      throw new K.ErrnoError(28);
    return D;
  }, mmap(g, B, I, D, G) {
    if (!K.isFile(g.node.mode))
      throw new K.ErrnoError(43);
    var Y, F, R = g.node.contents;
    if (!(G & 2) && R.buffer === z.buffer)
      F = !1, Y = R.byteOffset;
    else {
      if (F = !0, Y = Cg(), !Y)
        throw new K.ErrnoError(48);
      R && ((I > 0 || I + B < R.length) && (R.subarray ? R = R.subarray(I, I + B) : R = Array.prototype.slice.call(R, I, I + B)), z.set(R, Y >>> 0));
    }
    return { ptr: Y, allocated: F };
  }, msync(g, B, I, D, G) {
    return p.stream_ops.write(g, B, 0, D, I, !1), 0;
  } } }, Lg = (g) => {
    if (typeof g != "string") return g;
    var B = { r: 0, "r+": 2, w: 577, "w+": 578, a: 1089, "a+": 1090 }, I = B[g];
    if (typeof I > "u")
      throw new Error(`Unknown file open mode: ${g}`);
    return I;
  }, Ig = (g) => (typeof g == "string" && (g = rA(g)), g.subarray || (g = new Uint8Array(g)), g), mA = (g, B) => {
    var I = 0;
    return g && (I |= 365), B && (I |= 146), I;
  }, Rg = async (g) => {
    var B = await J(g);
    return new Uint8Array(B);
  }, hg = (...g) => K.createDataFile(...g), RA = 0, PA = null, Ug = (g) => {
    var I;
    if (RA--, (I = E.monitorRunDependencies) == null || I.call(E, RA), RA == 0 && PA) {
      var B = PA;
      PA = null, B();
    }
  }, yg = (g) => {
    var B;
    RA++, (B = E.monitorRunDependencies) == null || B.call(E, RA);
  }, Eg = [], Hg = async (g, B) => {
    typeof Browser < "u" && Browser.init();
    for (var I of Eg)
      if (I.canHandle(B))
        return I.handle(g, B);
    return g;
  }, Dg = async (g, B, I, D, G, Y, F, R) => {
    var h = B ? MA.resolve(m.join2(g, B)) : g;
    yg();
    try {
      var c = I;
      typeof I == "string" && (c = await Rg(I)), c = await Hg(c, h), R == null || R(), Y || hg(g, B, c, D, G, F);
    } finally {
      Ug();
    }
  }, vg = (g, B, I, D, G, Y, F, R, h, c) => {
    Dg(g, B, I, D, G, R, h, c).then(Y).catch(F);
  }, K = { root: null, mounts: [], devices: {}, streams: [], nextInode: 1, nameTable: null, currentPath: "/", initialized: !1, ignorePermissions: !0, filesystems: null, syncFSRequests: 0, ErrnoError: class {
    constructor(g) {
      ZA(this, "name", "ErrnoError");
      this.errno = g;
    }
  }, FSStream: class {
    constructor() {
      ZA(this, "shared", {});
    }
    get object() {
      return this.node;
    }
    set object(g) {
      this.node = g;
    }
    get isRead() {
      return (this.flags & 2097155) !== 1;
    }
    get isWrite() {
      return (this.flags & 2097155) !== 0;
    }
    get isAppend() {
      return this.flags & 1024;
    }
    get flags() {
      return this.shared.flags;
    }
    set flags(g) {
      this.shared.flags = g;
    }
    get position() {
      return this.shared.position;
    }
    set position(g) {
      this.shared.position = g;
    }
  }, FSNode: class {
    constructor(g, B, I, D) {
      ZA(this, "node_ops", {});
      ZA(this, "stream_ops", {});
      ZA(this, "readMode", 365);
      ZA(this, "writeMode", 146);
      ZA(this, "mounted", null);
      g || (g = this), this.parent = g, this.mount = g.mount, this.id = K.nextInode++, this.name = B, this.mode = I, this.rdev = D, this.atime = this.mtime = this.ctime = Date.now();
    }
    get read() {
      return (this.mode & this.readMode) === this.readMode;
    }
    set read(g) {
      g ? this.mode |= this.readMode : this.mode &= ~this.readMode;
    }
    get write() {
      return (this.mode & this.writeMode) === this.writeMode;
    }
    set write(g) {
      g ? this.mode |= this.writeMode : this.mode &= ~this.writeMode;
    }
    get isFolder() {
      return K.isDir(this.mode);
    }
    get isDevice() {
      return K.isChrdev(this.mode);
    }
  }, lookupPath(g, B = {}) {
    if (!g)
      throw new K.ErrnoError(44);
    B.follow_mount ?? (B.follow_mount = !0), m.isAbs(g) || (g = K.cwd() + "/" + g);
    A: for (var I = 0; I < 40; I++) {
      for (var D = g.split("/").filter((c) => !!c), G = K.root, Y = "/", F = 0; F < D.length; F++) {
        var R = F === D.length - 1;
        if (R && B.parent)
          break;
        if (D[F] !== ".") {
          if (D[F] === "..") {
            if (Y = m.dirname(Y), K.isRoot(G)) {
              g = Y + "/" + D.slice(F + 1).join("/"), I--;
              continue A;
            } else
              G = G.parent;
            continue;
          }
          Y = m.join2(Y, D[F]);
          try {
            G = K.lookupNode(G, D[F]);
          } catch (c) {
            if ((c == null ? void 0 : c.errno) === 44 && R && B.noent_okay)
              return { path: Y };
            throw c;
          }
          if (K.isMountpoint(G) && (!R || B.follow_mount) && (G = G.mounted.root), K.isLink(G.mode) && (!R || B.follow)) {
            if (!G.node_ops.readlink)
              throw new K.ErrnoError(52);
            var h = G.node_ops.readlink(G);
            m.isAbs(h) || (h = m.dirname(Y) + "/" + h), g = h + "/" + D.slice(F + 1).join("/");
            continue A;
          }
        }
      }
      return { path: Y, node: G };
    }
    throw new K.ErrnoError(32);
  }, getPath(g) {
    for (var B; ; ) {
      if (K.isRoot(g)) {
        var I = g.mount.mountpoint;
        return B ? I[I.length - 1] !== "/" ? `${I}/${B}` : I + B : I;
      }
      B = B ? `${g.name}/${B}` : g.name, g = g.parent;
    }
  }, hashName(g, B) {
    for (var I = 0, D = 0; D < B.length; D++)
      I = (I << 5) - I + B.charCodeAt(D) | 0;
    return (g + I >>> 0) % K.nameTable.length;
  }, hashAddNode(g) {
    var B = K.hashName(g.parent.id, g.name);
    g.name_next = K.nameTable[B], K.nameTable[B] = g;
  }, hashRemoveNode(g) {
    var B = K.hashName(g.parent.id, g.name);
    if (K.nameTable[B] === g)
      K.nameTable[B] = g.name_next;
    else
      for (var I = K.nameTable[B]; I; ) {
        if (I.name_next === g) {
          I.name_next = g.name_next;
          break;
        }
        I = I.name_next;
      }
  }, lookupNode(g, B) {
    var I = K.mayLookup(g);
    if (I)
      throw new K.ErrnoError(I);
    for (var D = K.hashName(g.id, B), G = K.nameTable[D]; G; G = G.name_next) {
      var Y = G.name;
      if (G.parent.id === g.id && Y === B)
        return G;
    }
    return K.lookup(g, B);
  }, createNode(g, B, I, D) {
    var G = new K.FSNode(g, B, I, D);
    return K.hashAddNode(G), G;
  }, destroyNode(g) {
    K.hashRemoveNode(g);
  }, isRoot(g) {
    return g === g.parent;
  }, isMountpoint(g) {
    return !!g.mounted;
  }, isFile(g) {
    return (g & 61440) === 32768;
  }, isDir(g) {
    return (g & 61440) === 16384;
  }, isLink(g) {
    return (g & 61440) === 40960;
  }, isChrdev(g) {
    return (g & 61440) === 8192;
  }, isBlkdev(g) {
    return (g & 61440) === 24576;
  }, isFIFO(g) {
    return (g & 61440) === 4096;
  }, isSocket(g) {
    return (g & 49152) === 49152;
  }, flagsToPermissionString(g) {
    var B = ["r", "w", "rw"][g & 3];
    return g & 512 && (B += "w"), B;
  }, nodePermissions(g, B) {
    return K.ignorePermissions ? 0 : B.includes("r") && !(g.mode & 292) || B.includes("w") && !(g.mode & 146) || B.includes("x") && !(g.mode & 73) ? 2 : 0;
  }, mayLookup(g) {
    if (!K.isDir(g.mode)) return 54;
    var B = K.nodePermissions(g, "x");
    return B || (g.node_ops.lookup ? 0 : 2);
  }, mayCreate(g, B) {
    if (!K.isDir(g.mode))
      return 54;
    try {
      var I = K.lookupNode(g, B);
      return 20;
    } catch {
    }
    return K.nodePermissions(g, "wx");
  }, mayDelete(g, B, I) {
    var D;
    try {
      D = K.lookupNode(g, B);
    } catch (Y) {
      return Y.errno;
    }
    var G = K.nodePermissions(g, "wx");
    if (G)
      return G;
    if (I) {
      if (!K.isDir(D.mode))
        return 54;
      if (K.isRoot(D) || K.getPath(D) === K.cwd())
        return 10;
    } else if (K.isDir(D.mode))
      return 31;
    return 0;
  }, mayOpen(g, B) {
    if (!g)
      return 44;
    if (K.isLink(g.mode))
      return 32;
    var I = K.flagsToPermissionString(B);
    return K.isDir(g.mode) && (I !== "r" || B & 576) ? 31 : K.nodePermissions(g, I);
  }, checkOpExists(g, B) {
    if (!g)
      throw new K.ErrnoError(B);
    return g;
  }, MAX_OPEN_FDS: 4096, nextfd() {
    for (var g = 0; g <= K.MAX_OPEN_FDS; g++)
      if (!K.streams[g])
        return g;
    throw new K.ErrnoError(33);
  }, getStreamChecked(g) {
    var B = K.getStream(g);
    if (!B)
      throw new K.ErrnoError(8);
    return B;
  }, getStream: (g) => K.streams[g], createStream(g, B = -1) {
    return g = Object.assign(new K.FSStream(), g), B == -1 && (B = K.nextfd()), g.fd = B, K.streams[B] = g, g;
  }, closeStream(g) {
    K.streams[g] = null;
  }, dupStream(g, B = -1) {
    var D, G;
    var I = K.createStream(g, B);
    return (G = (D = I.stream_ops) == null ? void 0 : D.dup) == null || G.call(D, I), I;
  }, doSetAttr(g, B, I) {
    var D = g == null ? void 0 : g.stream_ops.setattr, G = D ? g : B;
    D ?? (D = B.node_ops.setattr), K.checkOpExists(D, 63);
    try {
      D(G, I);
    } catch (Y) {
      throw Y instanceof RangeError ? new K.ErrnoError(22) : Y;
    }
  }, chrdev_stream_ops: { open(g) {
    var I, D;
    var B = K.getDevice(g.node.rdev);
    g.stream_ops = B.stream_ops, (D = (I = g.stream_ops).open) == null || D.call(I, g);
  }, llseek() {
    throw new K.ErrnoError(70);
  } }, major: (g) => g >> 8, minor: (g) => g & 255, makedev: (g, B) => g << 8 | B, registerDevice(g, B) {
    K.devices[g] = { stream_ops: B };
  }, getDevice: (g) => K.devices[g], getMounts(g) {
    for (var B = [], I = [g]; I.length; ) {
      var D = I.pop();
      B.push(D), I.push(...D.mounts);
    }
    return B;
  }, syncfs(g, B) {
    typeof g == "function" && (B = g, g = !1), K.syncFSRequests++, K.syncFSRequests > 1 && M(`warning: ${K.syncFSRequests} FS.syncfs operations in flight at once, probably just doing extra work`);
    var I = K.getMounts(K.root.mount), D = 0;
    function G(R) {
      return K.syncFSRequests--, B(R);
    }
    function Y(R) {
      if (R)
        return Y.errored ? void 0 : (Y.errored = !0, G(R));
      ++D >= I.length && G(null);
    }
    for (var F of I)
      F.type.syncfs ? F.type.syncfs(F, g, Y) : Y(null);
  }, mount(g, B, I) {
    var D = I === "/", G = !I, Y;
    if (D && K.root)
      throw new K.ErrnoError(10);
    if (!D && !G) {
      var F = K.lookupPath(I, { follow_mount: !1 });
      if (I = F.path, Y = F.node, K.isMountpoint(Y))
        throw new K.ErrnoError(10);
      if (!K.isDir(Y.mode))
        throw new K.ErrnoError(54);
    }
    var R = { type: g, opts: B, mountpoint: I, mounts: [] }, h = g.mount(R);
    return h.mount = R, R.root = h, D ? K.root = h : Y && (Y.mounted = R, Y.mount && Y.mount.mounts.push(R)), h;
  }, unmount(g) {
    var B = K.lookupPath(g, { follow_mount: !1 });
    if (!K.isMountpoint(B.node))
      throw new K.ErrnoError(28);
    var I = B.node, D = I.mounted, G = K.getMounts(D);
    for (var [Y, F] of Object.entries(K.nameTable))
      for (; F; ) {
        var R = F.name_next;
        G.includes(F.mount) && K.destroyNode(F), F = R;
      }
    I.mounted = null;
    var h = I.mount.mounts.indexOf(D);
    I.mount.mounts.splice(h, 1);
  }, lookup(g, B) {
    return g.node_ops.lookup(g, B);
  }, mknod(g, B, I) {
    var D = K.lookupPath(g, { parent: !0 }), G = D.node, Y = m.basename(g);
    if (!Y)
      throw new K.ErrnoError(28);
    if (Y === "." || Y === "..")
      throw new K.ErrnoError(20);
    var F = K.mayCreate(G, Y);
    if (F)
      throw new K.ErrnoError(F);
    if (!G.node_ops.mknod)
      throw new K.ErrnoError(63);
    return G.node_ops.mknod(G, Y, B, I);
  }, statfs(g) {
    return K.statfsNode(K.lookupPath(g, { follow: !0 }).node);
  }, statfsStream(g) {
    return K.statfsNode(g.node);
  }, statfsNode(g) {
    var B = { bsize: 4096, frsize: 4096, blocks: 1e6, bfree: 5e5, bavail: 5e5, files: K.nextInode, ffree: K.nextInode - 1, fsid: 42, flags: 2, namelen: 255 };
    return g.node_ops.statfs && Object.assign(B, g.node_ops.statfs(g.mount.opts.root)), B;
  }, create(g, B = 438) {
    return B &= 4095, B |= 32768, K.mknod(g, B, 0);
  }, mkdir(g, B = 511) {
    return B &= 1023, B |= 16384, K.mknod(g, B, 0);
  }, mkdirTree(g, B) {
    var I = g.split("/"), D = "";
    for (var G of I)
      if (G) {
        (D || m.isAbs(g)) && (D += "/"), D += G;
        try {
          K.mkdir(D, B);
        } catch (Y) {
          if (Y.errno != 20) throw Y;
        }
      }
  }, mkdev(g, B, I) {
    return typeof I > "u" && (I = B, B = 438), B |= 8192, K.mknod(g, B, I);
  }, symlink(g, B) {
    if (!MA.resolve(g))
      throw new K.ErrnoError(44);
    var I = K.lookupPath(B, { parent: !0 }), D = I.node;
    if (!D)
      throw new K.ErrnoError(44);
    var G = m.basename(B), Y = K.mayCreate(D, G);
    if (Y)
      throw new K.ErrnoError(Y);
    if (!D.node_ops.symlink)
      throw new K.ErrnoError(63);
    return D.node_ops.symlink(D, G, g);
  }, rename(g, B) {
    var I = m.dirname(g), D = m.dirname(B), G = m.basename(g), Y = m.basename(B), F, R, h;
    if (F = K.lookupPath(g, { parent: !0 }), R = F.node, F = K.lookupPath(B, { parent: !0 }), h = F.node, !R || !h) throw new K.ErrnoError(44);
    if (R.mount !== h.mount)
      throw new K.ErrnoError(75);
    var c = K.lookupNode(R, G), a = MA.relative(g, D);
    if (a.charAt(0) !== ".")
      throw new K.ErrnoError(28);
    if (a = MA.relative(B, I), a.charAt(0) !== ".")
      throw new K.ErrnoError(55);
    var l;
    try {
      l = K.lookupNode(h, Y);
    } catch {
    }
    if (c !== l) {
      var O = K.isDir(c.mode), q = K.mayDelete(R, G, O);
      if (q)
        throw new K.ErrnoError(q);
      if (q = l ? K.mayDelete(h, Y, O) : K.mayCreate(h, Y), q)
        throw new K.ErrnoError(q);
      if (!R.node_ops.rename)
        throw new K.ErrnoError(63);
      if (K.isMountpoint(c) || l && K.isMountpoint(l))
        throw new K.ErrnoError(10);
      if (h !== R && (q = K.nodePermissions(R, "w"), q))
        throw new K.ErrnoError(q);
      K.hashRemoveNode(c);
      try {
        R.node_ops.rename(c, h, Y), c.parent = h;
      } catch (X) {
        throw X;
      } finally {
        K.hashAddNode(c);
      }
    }
  }, rmdir(g) {
    var B = K.lookupPath(g, { parent: !0 }), I = B.node, D = m.basename(g), G = K.lookupNode(I, D), Y = K.mayDelete(I, D, !0);
    if (Y)
      throw new K.ErrnoError(Y);
    if (!I.node_ops.rmdir)
      throw new K.ErrnoError(63);
    if (K.isMountpoint(G))
      throw new K.ErrnoError(10);
    I.node_ops.rmdir(I, D), K.destroyNode(G);
  }, readdir(g) {
    var B = K.lookupPath(g, { follow: !0 }), I = B.node, D = K.checkOpExists(I.node_ops.readdir, 54);
    return D(I);
  }, unlink(g) {
    var B = K.lookupPath(g, { parent: !0 }), I = B.node;
    if (!I)
      throw new K.ErrnoError(44);
    var D = m.basename(g), G = K.lookupNode(I, D), Y = K.mayDelete(I, D, !1);
    if (Y)
      throw new K.ErrnoError(Y);
    if (!I.node_ops.unlink)
      throw new K.ErrnoError(63);
    if (K.isMountpoint(G))
      throw new K.ErrnoError(10);
    I.node_ops.unlink(I, D), K.destroyNode(G);
  }, readlink(g) {
    var B = K.lookupPath(g), I = B.node;
    if (!I)
      throw new K.ErrnoError(44);
    if (!I.node_ops.readlink)
      throw new K.ErrnoError(28);
    return I.node_ops.readlink(I);
  }, stat(g, B) {
    var I = K.lookupPath(g, { follow: !B }), D = I.node, G = K.checkOpExists(D.node_ops.getattr, 63);
    return G(D);
  }, fstat(g) {
    var B = K.getStreamChecked(g), I = B.node, D = B.stream_ops.getattr, G = D ? B : I;
    return D ?? (D = I.node_ops.getattr), K.checkOpExists(D, 63), D(G);
  }, lstat(g) {
    return K.stat(g, !0);
  }, doChmod(g, B, I, D) {
    K.doSetAttr(g, B, { mode: I & 4095 | B.mode & -4096, ctime: Date.now(), dontFollow: D });
  }, chmod(g, B, I) {
    var D;
    if (typeof g == "string") {
      var G = K.lookupPath(g, { follow: !I });
      D = G.node;
    } else
      D = g;
    K.doChmod(null, D, B, I);
  }, lchmod(g, B) {
    K.chmod(g, B, !0);
  }, fchmod(g, B) {
    var I = K.getStreamChecked(g);
    K.doChmod(I, I.node, B, !1);
  }, doChown(g, B, I) {
    K.doSetAttr(g, B, { timestamp: Date.now(), dontFollow: I });
  }, chown(g, B, I, D) {
    var G;
    if (typeof g == "string") {
      var Y = K.lookupPath(g, { follow: !D });
      G = Y.node;
    } else
      G = g;
    K.doChown(null, G, D);
  }, lchown(g, B, I) {
    K.chown(g, B, I, !0);
  }, fchown(g, B, I) {
    var D = K.getStreamChecked(g);
    K.doChown(D, D.node, !1);
  }, doTruncate(g, B, I) {
    if (K.isDir(B.mode))
      throw new K.ErrnoError(31);
    if (!K.isFile(B.mode))
      throw new K.ErrnoError(28);
    var D = K.nodePermissions(B, "w");
    if (D)
      throw new K.ErrnoError(D);
    K.doSetAttr(g, B, { size: I, timestamp: Date.now() });
  }, truncate(g, B) {
    if (B < 0)
      throw new K.ErrnoError(28);
    var I;
    if (typeof g == "string") {
      var D = K.lookupPath(g, { follow: !0 });
      I = D.node;
    } else
      I = g;
    K.doTruncate(null, I, B);
  }, ftruncate(g, B) {
    var I = K.getStreamChecked(g);
    if (B < 0 || (I.flags & 2097155) === 0)
      throw new K.ErrnoError(28);
    K.doTruncate(I, I.node, B);
  }, utime(g, B, I) {
    var D = K.lookupPath(g, { follow: !0 }), G = D.node, Y = K.checkOpExists(G.node_ops.setattr, 63);
    Y(G, { atime: B, mtime: I });
  }, open(g, B, I = 438) {
    if (g === "")
      throw new K.ErrnoError(44);
    B = Lg(B), B & 64 ? I = I & 4095 | 32768 : I = 0;
    var D, G;
    if (typeof g == "object")
      D = g;
    else {
      G = g.endsWith("/");
      var Y = K.lookupPath(g, { follow: !(B & 131072), noent_okay: !0 });
      D = Y.node, g = Y.path;
    }
    var F = !1;
    if (B & 64)
      if (D) {
        if (B & 128)
          throw new K.ErrnoError(20);
      } else {
        if (G)
          throw new K.ErrnoError(31);
        D = K.mknod(g, I | 511, 0), F = !0;
      }
    if (!D)
      throw new K.ErrnoError(44);
    if (K.isChrdev(D.mode) && (B &= -513), B & 65536 && !K.isDir(D.mode))
      throw new K.ErrnoError(54);
    if (!F) {
      var R = K.mayOpen(D, B);
      if (R)
        throw new K.ErrnoError(R);
    }
    B & 512 && !F && K.truncate(D, 0), B &= -131713;
    var h = K.createStream({ node: D, path: K.getPath(D), flags: B, seekable: !0, position: 0, stream_ops: D.stream_ops, ungotten: [], error: !1 });
    return h.stream_ops.open && h.stream_ops.open(h), F && K.chmod(D, I & 511), h;
  }, close(g) {
    if (K.isClosed(g))
      throw new K.ErrnoError(8);
    g.getdents && (g.getdents = null);
    try {
      g.stream_ops.close && g.stream_ops.close(g);
    } catch (B) {
      throw B;
    } finally {
      K.closeStream(g.fd);
    }
    g.fd = null;
  }, isClosed(g) {
    return g.fd === null;
  }, llseek(g, B, I) {
    if (K.isClosed(g))
      throw new K.ErrnoError(8);
    if (!g.seekable || !g.stream_ops.llseek)
      throw new K.ErrnoError(70);
    if (I != 0 && I != 1 && I != 2)
      throw new K.ErrnoError(28);
    return g.position = g.stream_ops.llseek(g, B, I), g.ungotten = [], g.position;
  }, read(g, B, I, D, G) {
    if (D < 0 || G < 0)
      throw new K.ErrnoError(28);
    if (K.isClosed(g))
      throw new K.ErrnoError(8);
    if ((g.flags & 2097155) === 1)
      throw new K.ErrnoError(8);
    if (K.isDir(g.node.mode))
      throw new K.ErrnoError(31);
    if (!g.stream_ops.read)
      throw new K.ErrnoError(28);
    var Y = typeof G < "u";
    if (!Y)
      G = g.position;
    else if (!g.seekable)
      throw new K.ErrnoError(70);
    var F = g.stream_ops.read(g, B, I, D, G);
    return Y || (g.position += F), F;
  }, write(g, B, I, D, G, Y) {
    if (D < 0 || G < 0)
      throw new K.ErrnoError(28);
    if (K.isClosed(g))
      throw new K.ErrnoError(8);
    if ((g.flags & 2097155) === 0)
      throw new K.ErrnoError(8);
    if (K.isDir(g.node.mode))
      throw new K.ErrnoError(31);
    if (!g.stream_ops.write)
      throw new K.ErrnoError(28);
    g.seekable && g.flags & 1024 && K.llseek(g, 0, 2);
    var F = typeof G < "u";
    if (!F)
      G = g.position;
    else if (!g.seekable)
      throw new K.ErrnoError(70);
    var R = g.stream_ops.write(g, B, I, D, G, Y);
    return F || (g.position += R), R;
  }, mmap(g, B, I, D, G) {
    if ((D & 2) !== 0 && (G & 2) === 0 && (g.flags & 2097155) !== 2)
      throw new K.ErrnoError(2);
    if ((g.flags & 2097155) === 1)
      throw new K.ErrnoError(2);
    if (!g.stream_ops.mmap)
      throw new K.ErrnoError(43);
    if (!B)
      throw new K.ErrnoError(28);
    return g.stream_ops.mmap(g, B, I, D, G);
  }, msync(g, B, I, D, G) {
    return g.stream_ops.msync ? g.stream_ops.msync(g, B, I, D, G) : 0;
  }, ioctl(g, B, I) {
    if (!g.stream_ops.ioctl)
      throw new K.ErrnoError(59);
    return g.stream_ops.ioctl(g, B, I);
  }, readFile(g, B = {}) {
    B.flags = B.flags ?? 0, B.encoding = B.encoding ?? "binary", B.encoding !== "utf8" && B.encoding !== "binary" && u(`Invalid encoding type "${B.encoding}"`);
    var I = K.open(g, B.flags), D = K.stat(g), G = D.size, Y = new Uint8Array(G);
    return K.read(I, Y, 0, G, 0), B.encoding === "utf8" && (Y = qA(Y)), K.close(I), Y;
  }, writeFile(g, B, I = {}) {
    I.flags = I.flags ?? 577;
    var D = K.open(g, I.flags, I.mode);
    B = Ig(B), K.write(D, B, 0, B.byteLength, void 0, I.canOwn), K.close(D);
  }, cwd: () => K.currentPath, chdir(g) {
    var B = K.lookupPath(g, { follow: !0 });
    if (B.node === null)
      throw new K.ErrnoError(44);
    if (!K.isDir(B.node.mode))
      throw new K.ErrnoError(54);
    var I = K.nodePermissions(B.node, "x");
    if (I)
      throw new K.ErrnoError(I);
    K.currentPath = B.path;
  }, createDefaultDirectories() {
    K.mkdir("/tmp"), K.mkdir("/home"), K.mkdir("/home/web_user");
  }, createDefaultDevices() {
    K.mkdir("/dev"), K.registerDevice(K.makedev(1, 3), { read: () => 0, write: (D, G, Y, F, R) => F, llseek: () => 0 }), K.mkdev("/dev/null", K.makedev(1, 3)), LA.register(K.makedev(5, 0), LA.default_tty_ops), LA.register(K.makedev(6, 0), LA.default_tty1_ops), K.mkdev("/dev/tty", K.makedev(5, 0)), K.mkdev("/dev/tty1", K.makedev(6, 0));
    var g = new Uint8Array(1024), B = 0, I = () => (B === 0 && (TA(g), B = g.byteLength), g[--B]);
    K.createDevice("/dev", "random", I), K.createDevice("/dev", "urandom", I), K.mkdir("/dev/shm"), K.mkdir("/dev/shm/tmp");
  }, createSpecialDirectories() {
    K.mkdir("/proc");
    var g = K.mkdir("/proc/self");
    K.mkdir("/proc/self/fd"), K.mount({ mount() {
      var B = K.createNode(g, "fd", 16895, 73);
      return B.stream_ops = { llseek: p.stream_ops.llseek }, B.node_ops = { lookup(I, D) {
        var G = +D, Y = K.getStreamChecked(G), F = { parent: null, mount: { mountpoint: "fake" }, node_ops: { readlink: () => Y.path }, id: G + 1 };
        return F.parent = F, F;
      }, readdir() {
        return Array.from(K.streams.entries()).filter(([I, D]) => D).map(([I, D]) => I.toString());
      } }, B;
    } }, {}, "/proc/self/fd");
  }, createStandardStreams(g, B, I) {
    g ? K.createDevice("/dev", "stdin", g) : K.symlink("/dev/tty", "/dev/stdin"), B ? K.createDevice("/dev", "stdout", null, B) : K.symlink("/dev/tty", "/dev/stdout"), I ? K.createDevice("/dev", "stderr", null, I) : K.symlink("/dev/tty1", "/dev/stderr"), K.open("/dev/stdin", 0), K.open("/dev/stdout", 1), K.open("/dev/stderr", 1);
  }, staticInit() {
    K.nameTable = new Array(4096), K.mount(p, {}, "/"), K.createDefaultDirectories(), K.createDefaultDevices(), K.createSpecialDirectories(), K.filesystems = { MEMFS: p };
  }, init(g, B, I) {
    K.initialized = !0, g ?? (g = E.stdin), B ?? (B = E.stdout), I ?? (I = E.stderr), K.createStandardStreams(g, B, I);
  }, quit() {
    K.initialized = !1;
    for (var g of K.streams)
      g && K.close(g);
  }, findObject(g, B) {
    var I = K.analyzePath(g, B);
    return I.exists ? I.object : null;
  }, analyzePath(g, B) {
    try {
      var I = K.lookupPath(g, { follow: !B });
      g = I.path;
    } catch {
    }
    var D = { isRoot: !1, exists: !1, error: 0, name: null, path: null, object: null, parentExists: !1, parentPath: null, parentObject: null };
    try {
      var I = K.lookupPath(g, { parent: !0 });
      D.parentExists = !0, D.parentPath = I.path, D.parentObject = I.node, D.name = m.basename(g), I = K.lookupPath(g, { follow: !B }), D.exists = !0, D.path = I.path, D.object = I.node, D.name = I.node.name, D.isRoot = I.path === "/";
    } catch (G) {
      D.error = G.errno;
    }
    return D;
  }, createPath(g, B, I, D) {
    g = typeof g == "string" ? g : K.getPath(g);
    for (var G = B.split("/").reverse(); G.length; ) {
      var Y = G.pop();
      if (Y) {
        var F = m.join2(g, Y);
        try {
          K.mkdir(F);
        } catch (R) {
          if (R.errno != 20) throw R;
        }
        g = F;
      }
    }
    return F;
  }, createFile(g, B, I, D, G) {
    var Y = m.join2(typeof g == "string" ? g : K.getPath(g), B), F = mA(D, G);
    return K.create(Y, F);
  }, createDataFile(g, B, I, D, G, Y) {
    var F = B;
    g && (g = typeof g == "string" ? g : K.getPath(g), F = B ? m.join2(g, B) : g);
    var R = mA(D, G), h = K.create(F, R);
    if (I) {
      I = Ig(I), K.chmod(h, R | 146);
      var c = K.open(h, 577);
      K.write(c, I, 0, I.length, 0, Y), K.close(c), K.chmod(h, R);
    }
  }, createDevice(g, B, I, D) {
    var R;
    var G = m.join2(typeof g == "string" ? g : K.getPath(g), B), Y = mA(!!I, !!D);
    (R = K.createDevice).major ?? (R.major = 64);
    var F = K.makedev(K.createDevice.major++, 0);
    return K.registerDevice(F, { open(h) {
      h.seekable = !1;
    }, close(h) {
      var c;
      (c = D == null ? void 0 : D.buffer) != null && c.length && D(10);
    }, read(h, c, a, l, O) {
      for (var q = 0, X = 0; X < l; X++) {
        var v;
        try {
          v = I();
        } catch {
          throw new K.ErrnoError(29);
        }
        if (v === void 0 && q === 0)
          throw new K.ErrnoError(6);
        if (v == null) break;
        q++, c[a + X] = v;
      }
      return q && (h.node.atime = Date.now()), q;
    }, write(h, c, a, l, O) {
      for (var q = 0; q < l; q++)
        try {
          D(c[a + q]);
        } catch {
          throw new K.ErrnoError(29);
        }
      return l && (h.node.mtime = h.node.ctime = Date.now()), q;
    } }), K.mkdev(G, Y, F);
  }, forceLoadFile(g) {
    if (g.isDevice || g.isFolder || g.link || g.contents) return !0;
    if (globalThis.XMLHttpRequest)
      u("Lazy loading should have been performed (contents set) in createLazyFile, but it was not. Lazy loading only works in web workers. Use --embed-file or --preload-file in emcc on the main thread.");
    else
      try {
        g.contents = y(g.url);
      } catch {
        throw new K.ErrnoError(29);
      }
  }, createLazyFile(g, B, I, D, G) {
    class Y {
      constructor() {
        ZA(this, "lengthKnown", !1);
        ZA(this, "chunks", []);
      }
      get(O) {
        if (!(O > this.length - 1 || O < 0)) {
          var q = O % this.chunkSize, X = O / this.chunkSize | 0;
          return this.getter(X)[q];
        }
      }
      setDataGetter(O) {
        this.getter = O;
      }
      cacheLength() {
        var O = new XMLHttpRequest();
        O.open("HEAD", I, !1), O.send(null), O.status >= 200 && O.status < 300 || O.status === 304 || u("Couldn't load " + I + ". Status: " + O.status);
        var q = Number(O.getResponseHeader("Content-length")), X, v = (X = O.getResponseHeader("Accept-Ranges")) && X === "bytes", QA = (X = O.getResponseHeader("Content-Encoding")) && X === "gzip", BA = 1024 * 1024;
        v || (BA = q);
        var GA = (UA, bA) => {
          UA > bA && u(`invalid range (${UA}, ${bA}) or no bytes requested!`), bA > q - 1 && u(`only ${q} bytes available! programmer error!`);
          var IA = new XMLHttpRequest();
          return IA.open("GET", I, !1), q !== BA && IA.setRequestHeader("Range", "bytes=" + UA + "-" + bA), IA.responseType = "arraybuffer", IA.overrideMimeType && IA.overrideMimeType("text/plain; charset=x-user-defined"), IA.send(null), IA.status >= 200 && IA.status < 300 || IA.status === 304 || u("Couldn't load " + I + ". Status: " + IA.status), IA.response !== void 0 ? new Uint8Array(IA.response || []) : rA(IA.responseText ?? "");
        }, oA = this;
        oA.setDataGetter((UA) => {
          var bA = UA * BA, IA = (UA + 1) * BA - 1;
          return IA = Math.min(IA, q - 1), typeof oA.chunks[UA] > "u" && (oA.chunks[UA] = GA(bA, IA)), typeof oA.chunks[UA] > "u" && u("doXHR failed!"), oA.chunks[UA];
        }), (QA || !q) && (BA = q = 1, q = this.getter(0).length, BA = q, S("LazyFiles on gzip forces download of the whole file when length is accessed")), this._length = q, this._chunkSize = BA, this.lengthKnown = !0;
      }
      get length() {
        return this.lengthKnown || this.cacheLength(), this._length;
      }
      get chunkSize() {
        return this.lengthKnown || this.cacheLength(), this._chunkSize;
      }
    }
    if (globalThis.XMLHttpRequest) {
      w || u("Cannot do synchronous binary XHRs outside webworkers in modern browsers. Use --embed-file or --preload-file in emcc");
      var F = new Y(), R = { isDevice: !1, contents: F };
    } else
      var R = { isDevice: !1, url: I };
    var h = K.createFile(g, B, R, D, G);
    R.contents ? h.contents = R.contents : R.url && (h.contents = null, h.url = R.url), Object.defineProperties(h, { usedBytes: { get: function() {
      return this.contents.length;
    } } });
    var c = {};
    for (const [l, O] of Object.entries(h.stream_ops))
      c[l] = (...q) => (K.forceLoadFile(h), O(...q));
    function a(l, O, q, X, v) {
      var QA = l.node.contents;
      if (v >= QA.length) return 0;
      var BA = Math.min(QA.length - v, X);
      if (QA.slice)
        for (var GA = 0; GA < BA; GA++)
          O[q + GA] = QA[v + GA];
      else
        for (var GA = 0; GA < BA; GA++)
          O[q + GA] = QA.get(v + GA);
      return BA;
    }
    return c.read = (l, O, q, X, v) => (K.forceLoadFile(h), a(l, O, q, X, v)), c.mmap = (l, O, q, X, v) => {
      K.forceLoadFile(h);
      var QA = Cg();
      if (!QA)
        throw new K.ErrnoError(48);
      return a(l, z, QA, O, q), { ptr: QA, allocated: !0 };
    }, h.stream_ops = c, h;
  } }, eA = (g, B, I) => (g >>>= 0, g ? qA(KA, g, B, I) : ""), n = { currentUmask: 18, calculateAt(g, B, I) {
    if (m.isAbs(B))
      return B;
    var D;
    if (g === -100)
      D = K.cwd();
    else {
      var G = n.getStreamFromFD(g);
      D = G.path;
    }
    if (B.length == 0) {
      if (!I)
        throw new K.ErrnoError(44);
      return D;
    }
    return D + "/" + B;
  }, writeStat(g, B) {
    V[g >>> 2 >>> 0] = B.dev, V[g + 4 >>> 2 >>> 0] = B.mode, V[g + 8 >>> 2 >>> 0] = B.nlink, V[g + 12 >>> 2 >>> 0] = B.uid, V[g + 16 >>> 2 >>> 0] = B.gid, V[g + 20 >>> 2 >>> 0] = B.rdev, $[g + 24 >>> 3 >>> 0] = BigInt(B.size), W[g + 32 >>> 2 >>> 0] = 4096, W[g + 36 >>> 2 >>> 0] = B.blocks;
    var I = B.atime.getTime(), D = B.mtime.getTime(), G = B.ctime.getTime();
    return $[g + 40 >>> 3 >>> 0] = BigInt(Math.floor(I / 1e3)), V[g + 48 >>> 2 >>> 0] = I % 1e3 * 1e3 * 1e3, $[g + 56 >>> 3 >>> 0] = BigInt(Math.floor(D / 1e3)), V[g + 64 >>> 2 >>> 0] = D % 1e3 * 1e3 * 1e3, $[g + 72 >>> 3 >>> 0] = BigInt(Math.floor(G / 1e3)), V[g + 80 >>> 2 >>> 0] = G % 1e3 * 1e3 * 1e3, $[g + 88 >>> 3 >>> 0] = BigInt(B.ino), 0;
  }, writeStatFs(g, B) {
    V[g + 4 >>> 2 >>> 0] = B.bsize, V[g + 60 >>> 2 >>> 0] = B.bsize, $[g + 8 >>> 3 >>> 0] = BigInt(B.blocks), $[g + 16 >>> 3 >>> 0] = BigInt(B.bfree), $[g + 24 >>> 3 >>> 0] = BigInt(B.bavail), $[g + 32 >>> 3 >>> 0] = BigInt(B.files), $[g + 40 >>> 3 >>> 0] = BigInt(B.ffree), V[g + 48 >>> 2 >>> 0] = B.fsid, V[g + 64 >>> 2 >>> 0] = B.flags, V[g + 56 >>> 2 >>> 0] = B.namelen;
  }, doMsync(g, B, I, D, G) {
    if (!K.isFile(B.node.mode))
      throw new K.ErrnoError(43);
    if (D & 2)
      return 0;
    var Y = KA.slice(g, g + I);
    K.msync(B, Y, G, I, D);
  }, getStreamFromFD(g) {
    var B = K.getStreamChecked(g);
    return B;
  }, varargs: void 0, getStr(g) {
    var B = eA(g);
    return B;
  } };
  function EQ(g, B, I) {
    I >>>= 0, n.varargs = I;
    try {
      var D = n.getStreamFromFD(g);
      switch (B) {
        case 0: {
          var G = vA();
          if (G < 0)
            return -28;
          for (; K.streams[G]; )
            G++;
          var Y;
          return Y = K.dupStream(D, G), Y.fd;
        }
        case 1:
        case 2:
          return 0;
        case 3:
          return D.flags;
        case 4: {
          var G = vA(), F = 289792;
          return D.flags = D.flags & ~F | G & F, 0;
        }
        case 12: {
          var G = SA(), R = 0;
          return wA[G + R >>> 1 >>> 0] = 2, 0;
        }
        case 13:
        case 14:
          return 0;
      }
      return -28;
    } catch (h) {
      if (typeof K > "u" || h.name !== "ErrnoError") throw h;
      return -h.errno;
    }
  }
  function DQ(g, B) {
    B >>>= 0;
    try {
      return n.writeStat(B, K.fstat(g));
    } catch (I) {
      if (typeof K > "u" || I.name !== "ErrnoError") throw I;
      return -I.errno;
    }
  }
  function oQ(g, B, I) {
    I >>>= 0, n.varargs = I;
    try {
      var D = n.getStreamFromFD(g);
      switch (B) {
        case 21509:
          return D.tty ? 0 : -59;
        case 21505: {
          if (!D.tty) return -59;
          if (D.tty.ops.ioctl_tcgets) {
            var G = D.tty.ops.ioctl_tcgets(D), Y = SA();
            W[Y >>> 2 >>> 0] = G.c_iflag || 0, W[Y + 4 >>> 2 >>> 0] = G.c_oflag || 0, W[Y + 8 >>> 2 >>> 0] = G.c_cflag || 0, W[Y + 12 >>> 2 >>> 0] = G.c_lflag || 0;
            for (var F = 0; F < 32; F++)
              z[Y + F + 17 >>> 0] = G.c_cc[F] || 0;
            return 0;
          }
          return 0;
        }
        case 21510:
        case 21511:
        case 21512:
          return D.tty ? 0 : -59;
        case 21506:
        case 21507:
        case 21508: {
          if (!D.tty) return -59;
          if (D.tty.ops.ioctl_tcsets) {
            for (var Y = SA(), R = W[Y >>> 2 >>> 0], h = W[Y + 4 >>> 2 >>> 0], c = W[Y + 8 >>> 2 >>> 0], a = W[Y + 12 >>> 2 >>> 0], l = [], F = 0; F < 32; F++)
              l.push(z[Y + F + 17 >>> 0]);
            return D.tty.ops.ioctl_tcsets(D.tty, B, { c_iflag: R, c_oflag: h, c_cflag: c, c_lflag: a, c_cc: l });
          }
          return 0;
        }
        case 21519: {
          if (!D.tty) return -59;
          var Y = SA();
          return W[Y >>> 2 >>> 0] = 0, 0;
        }
        case 21520:
          return D.tty ? -28 : -59;
        case 21537:
        case 21531: {
          var Y = SA();
          return K.ioctl(D, B, Y);
        }
        case 21523: {
          if (!D.tty) return -59;
          if (D.tty.ops.ioctl_tiocgwinsz) {
            var O = D.tty.ops.ioctl_tiocgwinsz(D.tty), Y = SA();
            wA[Y >>> 1 >>> 0] = O[0], wA[Y + 2 >>> 1 >>> 0] = O[1];
          }
          return 0;
        }
        case 21524:
          return D.tty ? 0 : -59;
        case 21515:
          return D.tty ? 0 : -59;
        default:
          return -28;
      }
    } catch (q) {
      if (typeof K > "u" || q.name !== "ErrnoError") throw q;
      return -q.errno;
    }
  }
  function Tg(g, B) {
    g >>>= 0, B >>>= 0;
    try {
      return g = n.getStr(g), n.writeStat(B, K.lstat(g));
    } catch (I) {
      if (typeof K > "u" || I.name !== "ErrnoError") throw I;
      return -I.errno;
    }
  }
  function Pg(g, B, I, D) {
    B >>>= 0, I >>>= 0;
    try {
      B = n.getStr(B);
      var G = D & 256, Y = D & 4096;
      return D = D & -6401, B = n.calculateAt(g, B, Y), n.writeStat(I, G ? K.lstat(B) : K.stat(B));
    } catch (F) {
      if (typeof K > "u" || F.name !== "ErrnoError") throw F;
      return -F.errno;
    }
  }
  function e(g, B, I, D) {
    B >>>= 0, D >>>= 0, n.varargs = D;
    try {
      B = n.getStr(B), B = n.calculateAt(g, B);
      var G = D ? vA() : 0;
      return I & 64 && (G &= ~n.currentUmask), K.open(B, I, G).fd;
    } catch (Y) {
      if (typeof K > "u" || Y.name !== "ErrnoError") throw Y;
      return -Y.errno;
    }
  }
  function _(g, B) {
    g >>>= 0, B >>>= 0;
    try {
      return g = n.getStr(g), n.writeStat(B, K.stat(g));
    } catch (I) {
      if (typeof K > "u" || I.name !== "ErrnoError") throw I;
      return -I.errno;
    }
  }
  var zA = () => u(""), DA = (g) => {
    g >>>= 0;
    for (var B = ""; ; ) {
      var I = KA[g++ >>> 0];
      if (!I) return B;
      B += String.fromCharCode(I);
    }
  }, jA = {}, XA = {}, uA = {}, Jg = class extends Error {
    constructor(B) {
      super(B), this.name = "BindingError";
    }
  }, f = (g) => {
    throw new Jg(g);
  };
  function rg(g, B, I = {}) {
    var D = B.name;
    if (g || f(`type "${D}" must have a positive integer typeid pointer`), XA.hasOwnProperty(g)) {
      if (I.ignoreDuplicateRegistrations)
        return;
      f(`Cannot register type '${D}' twice`);
    }
    if (XA[g] = B, delete uA[g], jA.hasOwnProperty(g)) {
      var G = jA[g];
      delete jA[g], G.forEach((Y) => Y());
    }
  }
  function CA(g, B, I = {}) {
    return rg(g, B, I);
  }
  var cA = (g, B, I) => {
    switch (B) {
      case 1:
        return I ? (D) => z[D >>> 0] : (D) => KA[D >>> 0];
      case 2:
        return I ? (D) => wA[D >>> 1 >>> 0] : (D) => iA[D >>> 1 >>> 0];
      case 4:
        return I ? (D) => W[D >>> 2 >>> 0] : (D) => V[D >>> 2 >>> 0];
      case 8:
        return I ? (D) => $[D >>> 3 >>> 0] : (D) => xA[D >>> 3 >>> 0];
      default:
        throw new TypeError(`invalid integer width (${B}): ${g}`);
    }
  }, mg = function(g, B, I, D, G) {
    g >>>= 0, B >>>= 0, I >>>= 0, B = DA(B);
    const Y = D === 0n;
    let F = (R) => R;
    if (Y) {
      const R = I * 8;
      F = (h) => BigInt.asUintN(R, h), G = F(G);
    }
    CA(g, { name: B, fromWireType: F, toWireType: (R, h) => (typeof h == "number" && (h = BigInt(h)), h), readValueFromPointer: cA(B, I, !Y), destructorFunction: null });
  };
  function wQ(g, B, I, D) {
    g >>>= 0, B >>>= 0, B = DA(B), CA(g, { name: B, fromWireType: function(G) {
      return !!G;
    }, toWireType: function(G, Y) {
      return Y ? I : D;
    }, readValueFromPointer: function(G) {
      return this.fromWireType(KA[G >>> 0]);
    }, destructorFunction: null });
  }
  var KQ = (g) => ({ count: g.count, deleteScheduled: g.deleteScheduled, preservePointerOnDelete: g.preservePointerOnDelete, ptr: g.ptr, ptrType: g.ptrType, smartPtr: g.smartPtr, smartPtrType: g.smartPtrType }), Zg = (g) => {
    function B(I) {
      return I.$$.ptrType.registeredClass.name;
    }
    f(B(g) + " instance already deleted");
  }, lg = !1, sg = (g) => {
  }, dg = (g) => {
    g.smartPtr ? g.smartPtrType.rawDestructor(g.smartPtr) : g.ptrType.registeredClass.rawDestructor(g.ptr);
  }, Og = (g) => {
    g.count.value -= 1;
    var B = g.count.value === 0;
    B && dg(g);
  }, pg = (g) => globalThis.FinalizationRegistry ? (lg = new FinalizationRegistry((B) => {
    Og(B.$$);
  }), pg = (B) => {
    var I = B.$$, D = !!I.smartPtr;
    if (D) {
      var G = { $$: I };
      lg.register(B, G, B);
    }
    return B;
  }, sg = (B) => lg.unregister(B), pg(g)) : (pg = (B) => B, g), NB = () => {
    let g = eg.prototype;
    Object.assign(g, { isAliasOf(I) {
      if (!(this instanceof eg) || !(I instanceof eg))
        return !1;
      var D = this.$$.ptrType.registeredClass, G = this.$$.ptr;
      I.$$ = I.$$;
      for (var Y = I.$$.ptrType.registeredClass, F = I.$$.ptr; D.baseClass; )
        G = D.upcast(G), D = D.baseClass;
      for (; Y.baseClass; )
        F = Y.upcast(F), Y = Y.baseClass;
      return D === Y && G === F;
    }, clone() {
      if (this.$$.ptr || Zg(this), this.$$.preservePointerOnDelete)
        return this.$$.count.value += 1, this;
      var I = pg(Object.create(Object.getPrototypeOf(this), { $$: { value: KQ(this.$$) } }));
      return I.$$.count.value += 1, I.$$.deleteScheduled = !1, I;
    }, delete() {
      this.$$.ptr || Zg(this), this.$$.deleteScheduled && !this.$$.preservePointerOnDelete && f("Object already scheduled for deletion"), sg(this), Og(this.$$), this.$$.preservePointerOnDelete || (this.$$.smartPtr = void 0, this.$$.ptr = void 0);
    }, isDeleted() {
      return !this.$$.ptr;
    }, deleteLater() {
      return this.$$.ptr || Zg(this), this.$$.deleteScheduled && !this.$$.preservePointerOnDelete && f("Object already scheduled for deletion"), this.$$.deleteScheduled = !0, this;
    } });
    const B = Symbol.dispose;
    B && (g[B] = g.delete);
  };
  function eg() {
  }
  var zg = (g, B) => Object.defineProperty(B, "name", { value: g }), MQ = {}, YB = (g, B, I) => {
    if (g[B].overloadTable === void 0) {
      var D = g[B];
      g[B] = function(...G) {
        return g[B].overloadTable.hasOwnProperty(G.length) || f(`Function '${I}' called with an invalid number of arguments (${G.length}) - expects one of (${g[B].overloadTable})!`), g[B].overloadTable[G.length].apply(this, G);
      }, g[B].overloadTable = [], g[B].overloadTable[D.argCount] = D;
    }
  }, Wg = (g, B, I) => {
    E.hasOwnProperty(g) ? ((I === void 0 || E[g].overloadTable !== void 0 && E[g].overloadTable[I] !== void 0) && f(`Cannot register public name '${g}' twice`), YB(E, g, g), E[g].overloadTable.hasOwnProperty(I) && f(`Cannot register multiple overloads of a function with the same number of arguments (${I})!`), E[g].overloadTable[I] = B) : (E[g] = B, E[g].argCount = I);
  }, FB = 48, kB = 57, iB = (g) => {
    g = g.replace(/[^a-zA-Z0-9_]/g, "$");
    var B = g.charCodeAt(0);
    return B >= FB && B <= kB ? `_${g}` : g;
  };
  function LB(g, B, I, D, G, Y, F, R) {
    this.name = g, this.constructor = B, this.instancePrototype = I, this.rawDestructor = D, this.baseClass = G, this.getActualType = Y, this.upcast = F, this.downcast = R, this.pureVirtualFunctions = [];
  }
  var jg = (g, B, I) => {
    for (; B !== I; )
      B.upcast || f(`Expected null or instance of ${I.name}, got an instance of ${B.name}`), g = B.upcast(g), B = B.baseClass;
    return g;
  }, GQ = (g) => {
    if (g === null)
      return "null";
    var B = typeof g;
    return B === "object" || B === "array" || B === "function" ? g.toString() : "" + g;
  };
  function RB(g, B) {
    if (B === null)
      return this.isReference && f(`null is not a valid ${this.name}`), 0;
    B.$$ || f(`Cannot pass "${GQ(B)}" as a ${this.name}`), B.$$.ptr || f(`Cannot pass deleted object as a pointer of type ${this.name}`);
    var I = B.$$.ptrType.registeredClass, D = jg(B.$$.ptr, I, this.registeredClass);
    return D;
  }
  function hB(g, B) {
    var I;
    if (B === null)
      return this.isReference && f(`null is not a valid ${this.name}`), this.isSmartPointer ? (I = this.rawConstructor(), g !== null && g.push(this.rawDestructor, I), I) : 0;
    (!B || !B.$$) && f(`Cannot pass "${GQ(B)}" as a ${this.name}`), B.$$.ptr || f(`Cannot pass deleted object as a pointer of type ${this.name}`), !this.isConst && B.$$.ptrType.isConst && f(`Cannot convert argument of type ${B.$$.smartPtrType ? B.$$.smartPtrType.name : B.$$.ptrType.name} to parameter type ${this.name}`);
    var D = B.$$.ptrType.registeredClass;
    if (I = jg(B.$$.ptr, D, this.registeredClass), this.isSmartPointer)
      switch (B.$$.smartPtr === void 0 && f("Passing raw pointer to smart pointer is illegal"), this.sharingPolicy) {
        case 0:
          B.$$.smartPtrType === this ? I = B.$$.smartPtr : f(`Cannot convert argument of type ${B.$$.smartPtrType ? B.$$.smartPtrType.name : B.$$.ptrType.name} to parameter type ${this.name}`);
          break;
        case 1:
          I = B.$$.smartPtr;
          break;
        case 2:
          if (B.$$.smartPtrType === this)
            I = B.$$.smartPtr;
          else {
            var G = B.clone();
            I = this.rawShare(I, hA.toHandle(() => G.delete())), g !== null && g.push(this.rawDestructor, I);
          }
          break;
        default:
          f("Unsupported sharing policy");
      }
    return I;
  }
  function UB(g, B) {
    if (B === null)
      return this.isReference && f(`null is not a valid ${this.name}`), 0;
    B.$$ || f(`Cannot pass "${GQ(B)}" as a ${this.name}`), B.$$.ptr || f(`Cannot pass deleted object as a pointer of type ${this.name}`), B.$$.ptrType.isConst && f(`Cannot convert argument of type ${B.$$.ptrType.name} to parameter type ${this.name}`);
    var I = B.$$.ptrType.registeredClass, D = jg(B.$$.ptr, I, this.registeredClass);
    return D;
  }
  function ug(g) {
    return this.fromWireType(V[g >>> 2 >>> 0]);
  }
  var cQ = (g, B, I) => {
    if (B === I)
      return g;
    if (I.baseClass === void 0)
      return null;
    var D = cQ(g, B, I.baseClass);
    return D === null ? null : I.downcast(D);
  }, yB = {}, HB = (g, B) => {
    for (B === void 0 && f("ptr should not be undefined"); g.baseClass; )
      B = g.upcast(B), g = g.baseClass;
    return B;
  }, JB = (g, B) => (B = HB(g, B), yB[B]), sB = class extends Error {
    constructor(B) {
      super(B), this.name = "InternalError";
    }
  }, ng = (g) => {
    throw new sB(g);
  }, _g = (g, B) => {
    (!B.ptrType || !B.ptr) && ng("makeClassHandle requires ptr and ptrType");
    var I = !!B.smartPtrType, D = !!B.smartPtr;
    return I !== D && ng("Both smartPtrType and smartPtr must be specified"), B.count = { value: 1 }, pg(Object.create(g, { $$: { value: B, writable: !0 } }));
  };
  function MB(g) {
    var B = this.getPointee(g);
    if (!B)
      return this.destructor(g), null;
    var I = JB(this.registeredClass, B);
    if (I !== void 0) {
      if (I.$$.count.value === 0)
        return I.$$.ptr = B, I.$$.smartPtr = g, I.clone();
      var D = I.clone();
      return this.destructor(g), D;
    }
    function G() {
      return this.isSmartPointer ? _g(this.registeredClass.instancePrototype, { ptrType: this.pointeeType, ptr: B, smartPtrType: this, smartPtr: g }) : _g(this.registeredClass.instancePrototype, { ptrType: this, ptr: g });
    }
    var Y = this.registeredClass.getActualType(B), F = MQ[Y];
    if (!F)
      return G.call(this);
    var R;
    this.isConst ? R = F.constPointerType : R = F.pointerType;
    var h = cQ(B, this.registeredClass, R.registeredClass);
    return h === null ? G.call(this) : this.isSmartPointer ? _g(R.registeredClass.instancePrototype, { ptrType: R, ptr: h, smartPtrType: this, smartPtr: g }) : _g(R.registeredClass.instancePrototype, { ptrType: R, ptr: h });
  }
  var cB = () => {
    Object.assign($g.prototype, { getPointee(g) {
      return this.rawGetPointee && (g = this.rawGetPointee(g)), g;
    }, destructor(g) {
      var B;
      (B = this.rawDestructor) == null || B.call(this, g);
    }, readValueFromPointer: ug, fromWireType: MB });
  };
  function $g(g, B, I, D, G, Y, F, R, h, c, a) {
    this.name = g, this.registeredClass = B, this.isReference = I, this.isConst = D, this.isSmartPointer = G, this.pointeeType = Y, this.sharingPolicy = F, this.rawGetPointee = R, this.rawConstructor = h, this.rawShare = c, this.rawDestructor = a, !G && B.baseClass === void 0 ? D ? (this.toWireType = RB, this.destructorFunction = null) : (this.toWireType = UB, this.destructorFunction = null) : this.toWireType = hB;
  }
  var aQ = (g, B, I) => {
    E.hasOwnProperty(g) || ng("Replacing nonexistent public symbol"), E[g].overloadTable !== void 0 && I !== void 0 ? E[g].overloadTable[I] = B : (E[g] = B, E[g].argCount = I);
  }, SQ = [], qQ = (g) => {
    var B = SQ[g];
    return B || (SQ[g] = B = TQ.get(g)), B;
  }, aB = (g, B, I = [], D = !1) => {
    var G = qQ(B), Y = G(...I);
    function F(R) {
      return g[0] == "p" ? R >>> 0 : R;
    }
    return F(Y);
  }, SB = (g, B, I = !1) => (...D) => aB(g, B, D, I), og = (g, B, I = !1) => {
    g = DA(g);
    function D() {
      if (g.includes("p"))
        return SB(g, B, I);
      var Y = qQ(B);
      return Y;
    }
    var G = D();
    return typeof G != "function" && f(`unknown function pointer with signature ${g}: ${B}`), G;
  };
  class qB extends Error {
  }
  var tQ = (g) => {
    var B = bQ(g), I = DA(B);
    return $A(B), I;
  }, AQ = (g, B) => {
    var I = [], D = {};
    function G(Y) {
      if (!D[Y] && !XA[Y]) {
        if (uA[Y]) {
          uA[Y].forEach(G);
          return;
        }
        I.push(Y), D[Y] = !0;
      }
    }
    throw B.forEach(G), new qB(`${g}: ` + I.map(tQ).join([", "]));
  }, gQ = (g, B, I) => {
    g.forEach((R) => uA[R] = B);
    function D(R) {
      var h = I(R);
      h.length !== g.length && ng("Mismatched type converter count");
      for (var c = 0; c < g.length; ++c)
        CA(g[c], h[c]);
    }
    var G = new Array(B.length), Y = [], F = 0;
    for (let [R, h] of B.entries())
      XA.hasOwnProperty(h) ? G[R] = XA[h] : (Y.push(h), jA.hasOwnProperty(h) || (jA[h] = []), jA[h].push(() => {
        G[R] = XA[h], ++F, F === Y.length && D(G);
      }));
    Y.length === 0 && D(G);
  };
  function tB(g, B, I, D, G, Y, F, R, h, c, a, l, O) {
    g >>>= 0, B >>>= 0, I >>>= 0, D >>>= 0, G >>>= 0, Y >>>= 0, F >>>= 0, R >>>= 0, h >>>= 0, c >>>= 0, a >>>= 0, l >>>= 0, O >>>= 0, a = DA(a), Y = og(G, Y), R && (R = og(F, R)), c && (c = og(h, c)), O = og(l, O);
    var q = iB(a);
    Wg(q, function() {
      AQ(`Cannot construct ${a} due to unbound types`, [D]);
    }), gQ([g, B, I], D ? [D] : [], (X) => {
      var jQ;
      X = X[0];
      var v, QA;
      D ? (v = X.registeredClass, QA = v.instancePrototype) : QA = eg.prototype;
      var BA = zg(a, function(...LQ) {
        if (Object.getPrototypeOf(this) !== GA)
          throw new Jg(`Use 'new' to construct ${a}`);
        if (oA.constructor_body === void 0)
          throw new Jg(`${a} has no accessible constructor`);
        var uQ = oA.constructor_body[LQ.length];
        if (uQ === void 0)
          throw new Jg(`Tried to invoke ctor of ${a} with invalid number of parameters (${LQ.length}) - expected (${Object.keys(oA.constructor_body).toString()}) parameters instead!`);
        return uQ.apply(this, LQ);
      }), GA = Object.create(QA, { constructor: { value: BA } });
      BA.prototype = GA;
      var oA = new LB(a, BA, GA, O, v, Y, R, c);
      oA.baseClass && ((jQ = oA.baseClass).__derivedClasses ?? (jQ.__derivedClasses = []), oA.baseClass.__derivedClasses.push(oA));
      var UA = new $g(a, oA, !0, !1, !1), bA = new $g(a + "*", oA, !1, !1, !1), IA = new $g(a + " const*", oA, !1, !0, !1);
      return MQ[g] = { pointerType: bA, constPointerType: IA }, aQ(q, BA), [UA, bA, IA];
    });
  }
  var NQ = (g) => {
    for (; g.length; ) {
      var B = g.pop(), I = g.pop();
      I(B);
    }
  }, PQ = (g, B, I) => (g instanceof Object || f(`${I} with invalid "this": ${g}`), g instanceof B.registeredClass.constructor || f(`${I} incompatible with "this" of type ${g.constructor.name}`), g.$$.ptr || f(`cannot call emscripten binding method ${I} on deleted object`), jg(g.$$.ptr, g.$$.ptrType.registeredClass, B.registeredClass)), PB = function(g, B, I, D, G, Y, F, R, h, c) {
    g >>>= 0, B >>>= 0, I >>>= 0, D >>>= 0, G >>>= 0, Y >>>= 0, F >>>= 0, R >>>= 0, h >>>= 0, c >>>= 0, B = DA(B), G = og(D, G), gQ([], [g], (a) => {
      a = a[0];
      var l = `${a.name}.${B}`, O = { get() {
        AQ(`Cannot access ${l} due to unbound types`, [I, F]);
      }, enumerable: !0, configurable: !0 };
      return h ? O.set = () => AQ(`Cannot access ${l} due to unbound types`, [I, F]) : O.set = (q) => f(l + " is a read-only property"), Object.defineProperty(a.registeredClass.instancePrototype, B, O), gQ([], h ? [I, F] : [I], (q) => {
        var X = q[0], v = { get() {
          var BA = PQ(this, a, l + " getter");
          return X.fromWireType(G(Y, BA));
        }, enumerable: !0 };
        if (h) {
          h = og(R, h);
          var QA = q[1];
          v.set = function(BA) {
            var GA = PQ(this, a, l + " setter"), oA = [];
            h(c, GA, QA.toWireType(oA, BA)), NQ(oA);
          };
        }
        return Object.defineProperty(a.registeredClass.instancePrototype, B, v), [];
      }), [];
    });
  }, ZQ = [], nA = [0, 1, , 1, null, 1, !0, 1, !1, 1];
  function YQ(g) {
    g >>>= 0, g > 9 && --nA[g + 1] === 0 && (nA[g], nA[g] = void 0, ZQ.push(g));
  }
  var hA = { toValue: (g) => (g || f(`Cannot use deleted val. handle = ${g}`), nA[g]), toHandle: (g) => {
    switch (g) {
      case void 0:
        return 2;
      case null:
        return 4;
      case !0:
        return 6;
      case !1:
        return 8;
      default: {
        const B = ZQ.pop() || nA.length;
        return nA[B] = g, nA[B + 1] = 1, B;
      }
    }
  } }, ZB = { name: "emscripten::val", fromWireType: (g) => {
    var B = hA.toValue(g);
    return YQ(g), B;
  }, toWireType: (g, B) => hA.toHandle(B), readValueFromPointer: ug, destructorFunction: null };
  function lB(g) {
    return g >>>= 0, CA(g, ZB);
  }
  var FQ = (g, B, I) => {
    switch (B) {
      case 1:
        return I ? function(D) {
          return this.fromWireType(z[D >>> 0]);
        } : function(D) {
          return this.fromWireType(KA[D >>> 0]);
        };
      case 2:
        return I ? function(D) {
          return this.fromWireType(wA[D >>> 1 >>> 0]);
        } : function(D) {
          return this.fromWireType(iA[D >>> 1 >>> 0]);
        };
      case 4:
        return I ? function(D) {
          return this.fromWireType(W[D >>> 2 >>> 0]);
        } : function(D) {
          return this.fromWireType(V[D >>> 2 >>> 0]);
        };
      default:
        throw new TypeError(`invalid integer width (${B}): ${g}`);
    }
  };
  function dB(g) {
    return g === 0 ? "object" : g === 1 ? "number" : "string";
  }
  function OB(g, B, I, D, G) {
    g >>>= 0, B >>>= 0, I >>>= 0, B = DA(B);
    const Y = dB(G);
    switch (Y) {
      case "object": {
        let c = function() {
        };
        c.values = {}, CA(g, { name: B, constructor: c, valueType: Y, fromWireType: function(a) {
          return this.constructor.values[a];
        }, toWireType: (a, l) => l.value, readValueFromPointer: FQ(B, I, D), destructorFunction: null }), Wg(B, c);
        break;
      }
      case "number": {
        var F = {};
        CA(g, { name: B, keysMap: F, valueType: Y, fromWireType: (c) => c, toWireType: (c, a) => a, readValueFromPointer: FQ(B, I, D), destructorFunction: null }), Wg(B, F), delete E[B].argCount;
        break;
      }
      case "string": {
        var R = {}, h = {}, F = {};
        CA(g, { name: B, valuesMap: R, reverseMap: h, keysMap: F, valueType: Y, fromWireType: function(a) {
          return this.reverseMap[a];
        }, toWireType: function(a, l) {
          return this.valuesMap[l];
        }, readValueFromPointer: FQ(B, I, D), destructorFunction: null }), Wg(B, F), delete E[B].argCount;
        break;
      }
    }
  }
  var lQ = (g, B) => {
    var I = XA[g];
    return I === void 0 && f(`${B} has unknown type ${tQ(g)}`), I;
  };
  function pB(g, B, I) {
    g >>>= 0, B >>>= 0;
    var D = lQ(g, "enum");
    switch (B = DA(B), D.valueType) {
      case "object": {
        var G = D.constructor, Y = Object.create(D.constructor.prototype, { value: { value: I }, constructor: { value: zg(`${D.name}_${B}`, function() {
        }) } });
        G.values[I] = Y, G[B] = Y;
        break;
      }
      case "number": {
        D.keysMap[B] = I;
        break;
      }
      case "string": {
        D.valuesMap[B] = I, D.reverseMap[I] = B, D.keysMap[B] = B;
        break;
      }
    }
  }
  var WB = (g, B) => {
    switch (B) {
      case 4:
        return function(I) {
          return this.fromWireType(WA[I >>> 2 >>> 0]);
        };
      case 8:
        return function(I) {
          return this.fromWireType(VA[I >>> 3 >>> 0]);
        };
      default:
        throw new TypeError(`invalid float width (${B}): ${g}`);
    }
  }, VB = function(g, B, I) {
    g >>>= 0, B >>>= 0, I >>>= 0, B = DA(B), CA(g, { name: B, fromWireType: (D) => D, toWireType: (D, G) => G, readValueFromPointer: WB(B, I), destructorFunction: null });
  };
  function dQ(g) {
    for (var B = 1; B < g.length; ++B)
      if (g[B] !== null && g[B].destructorFunction === void 0)
        return !0;
    return !1;
  }
  function XB(g, B, I, D) {
    for (var G = dQ(g), Y = g.length - 2, F = [], R = ["fn"], h = 0; h < Y; ++h)
      F.push(`arg${h}`), R.push(`arg${h}Wired`);
    F = F.join(","), R = R.join(",");
    var c = `return function (${F}) {
`;
    G && (c += `var destructors = [];
`);
    for (var a = G ? "destructors" : "null", l = ["humanName", "throwBindingError", "invoker", "fn", "runDestructors", "fromRetWire", "toClassParamWire"], h = 0; h < Y; ++h) {
      var O = `toArg${h}Wire`;
      c += `var arg${h}Wired = ${O}(${a}, arg${h});
`, l.push(O);
    }
    if (c += (I || D ? "var rv = " : "") + `invoker(${R});
`, G)
      c += `runDestructors(destructors);
`;
    else
      for (var h = 2; h < g.length; ++h) {
        var q = h === 1 ? "thisWired" : "arg" + (h - 2) + "Wired";
        g[h].destructorFunction !== null && (c += `${q}_dtor(${q});
`, l.push(`${q}_dtor`));
      }
    return I && (c += `var ret = fromRetWire(rv);
return ret;
`), c += `}
`, new Function(l, c);
  }
  function bB(g, B, I, D, G, Y) {
    var F = B.length;
    F < 2 && f("argTypes array size mismatch! Must at least get return value and 'this' types!");
    for (var R = B[1] !== null && I !== null, h = dQ(B), c = !B[0].isVoid, a = B[0], l = B[1], O = [g, f, D, G, NQ, a.fromWireType.bind(a), l == null ? void 0 : l.toWireType.bind(l)], q = 2; q < F; ++q) {
      var X = B[q];
      O.push(X.toWireType.bind(X));
    }
    if (!h)
      for (var q = 2; q < B.length; ++q)
        B[q].destructorFunction !== null && O.push(B[q].destructorFunction);
    var QA = XB(B, R, c, Y)(...O);
    return zg(g, QA);
  }
  var xB = (g, B) => {
    for (var I = [], D = 0; D < g; D++)
      I.push(V[B + D * 4 >>> 2 >>> 0]);
    return I;
  }, fB = (g) => {
    g = g.trim();
    const B = g.indexOf("(");
    return B === -1 ? g : g.slice(0, B);
  };
  function vB(g, B, I, D, G, Y, F, R) {
    g >>>= 0, I >>>= 0, D >>>= 0, G >>>= 0, Y >>>= 0;
    var h = xB(B, I);
    g = DA(g), g = fB(g), G = og(D, G, F), Wg(g, function() {
      AQ(`Cannot call ${g} due to unbound types`, h);
    }, B - 1), gQ([], h, (c) => {
      var a = [c[0], null].concat(c.slice(1));
      return aQ(g, bB(g, a, null, G, Y, F), B - 1), [];
    });
  }
  var TB = function(g, B, I, D, G) {
    g >>>= 0, B >>>= 0, I >>>= 0, B = DA(B);
    const Y = D === 0;
    let F = (h) => h;
    if (Y) {
      var R = 32 - 8 * I;
      F = (h) => h << R >>> R, G = F(G);
    }
    CA(g, { name: B, fromWireType: F, toWireType: (h, c) => c, readValueFromPointer: cA(B, I, D !== 0), destructorFunction: null });
  };
  function rB(g, B, I) {
    g >>>= 0, I >>>= 0;
    var D = [Int8Array, Uint8Array, Int16Array, Uint16Array, Int32Array, Uint32Array, Float32Array, Float64Array, BigInt64Array, BigUint64Array], G = D[B];
    function Y(F) {
      var R = V[F >>> 2 >>> 0], h = V[F + 4 >>> 2 >>> 0];
      return new G(z.buffer, h, R);
    }
    I = DA(I), CA(g, { name: I, fromWireType: Y, readValueFromPointer: Y }, { ignoreDuplicateRegistrations: !0 });
  }
  var _A = (g, B, I) => Bg(g, KA, B, I);
  function mB(g, B) {
    g >>>= 0, B >>>= 0, B = DA(B), CA(g, { name: B, fromWireType(I) {
      var D = V[I >>> 2 >>> 0], G = I + 4, Y;
      return Y = eA(G, D, !0), $A(I), Y;
    }, toWireType(I, D) {
      D instanceof ArrayBuffer && (D = new Uint8Array(D));
      var G, Y = typeof D == "string";
      Y || ArrayBuffer.isView(D) && D.BYTES_PER_ELEMENT == 1 || f("Cannot pass non-string to std::string"), Y ? G = tA(D) : G = D.length;
      var F = BQ(4 + G + 1), R = F + 4;
      return V[F >>> 2 >>> 0] = G, Y ? _A(D, R, G + 1) : KA.set(D, R >>> 0), I !== null && I.push($A, F), F;
    }, readValueFromPointer: ug, destructorFunction(I) {
      $A(I);
    } });
  }
  var OQ = globalThis.TextDecoder ? new TextDecoder("utf-16le") : void 0, eB = (g, B, I) => {
    var D = g >>> 1, G = kg(iA, D, B / 2, I);
    if (G - D > 16 && OQ) return OQ.decode(iA.subarray(D >>> 0, G >>> 0));
    for (var Y = "", F = D; F < G; ++F) {
      var R = iA[F >>> 0];
      Y += String.fromCharCode(R);
    }
    return Y;
  }, zB = (g, B, I) => {
    if (I ?? (I = 2147483647), I < 2) return 0;
    I -= 2;
    for (var D = B, G = I < g.length * 2 ? I / 2 : g.length, Y = 0; Y < G; ++Y) {
      var F = g.charCodeAt(Y);
      wA[B >>> 1 >>> 0] = F, B += 2;
    }
    return wA[B >>> 1 >>> 0] = 0, B - D;
  }, jB = (g) => g.length * 2, uB = (g, B, I) => {
    for (var D = "", G = g >>> 2, Y = 0; !(Y >= B / 4); Y++) {
      var F = V[G + Y >>> 0];
      if (!F && !I) break;
      D += String.fromCodePoint(F);
    }
    return D;
  }, nB = (g, B, I) => {
    if (B >>>= 0, I ?? (I = 2147483647), I < 4) return 0;
    for (var D = B, G = D + I - 4, Y = 0; Y < g.length; ++Y) {
      var F = g.codePointAt(Y);
      if (F > 65535 && Y++, W[B >>> 2 >>> 0] = F, B += 4, B + 4 > G) break;
    }
    return W[B >>> 2 >>> 0] = 0, B - D;
  }, _B = (g) => {
    for (var B = 0, I = 0; I < g.length; ++I) {
      var D = g.codePointAt(I);
      D > 65535 && I++, B += 4;
    }
    return B;
  };
  function $B(g, B, I) {
    g >>>= 0, B >>>= 0, I >>>= 0, I = DA(I);
    var D, G, Y;
    B === 2 ? (D = eB, G = zB, Y = jB) : (D = uB, G = nB, Y = _B), CA(g, { name: I, fromWireType: (F) => {
      var R = V[F >>> 2 >>> 0], h = D(F + 4, R * B, !0);
      return $A(F), h;
    }, toWireType: (F, R) => {
      typeof R != "string" && f(`Cannot pass non-string to C++ string type ${I}`);
      var h = Y(R), c = BQ(4 + h + B);
      return V[c >>> 2 >>> 0] = h / B, G(R, c + 4, h + B), F !== null && F.push($A, c), c;
    }, readValueFromPointer: ug, destructorFunction(F) {
      $A(F);
    } });
  }
  var AC = function(g, B) {
    g >>>= 0, B >>>= 0, B = DA(B), CA(g, { isVoid: !0, name: B, fromWireType: () => {
    }, toWireType: (I, D) => {
    } });
  }, kQ = [], gC = (g) => {
    var B = kQ.length;
    return kQ.push(g), B;
  }, QC = (g, B) => {
    for (var I = new Array(g), D = 0; D < g; ++D)
      I[D] = lQ(V[B + D * 4 >>> 2 >>> 0], `parameter ${D}`);
    return I;
  }, BC = (g, B, I) => {
    var D = [], G = g(D, I);
    return D.length && (V[B >>> 2 >>> 0] = hA.toHandle(D)), G;
  }, CC = {}, pQ = (g) => {
    var B = CC[g];
    return B === void 0 ? DA(g) : B;
  }, IC = function(g, B, I) {
    B >>>= 0;
    var D = 8, [G, ...Y] = QC(g, B), F = G.toWireType.bind(G), R = Y.map((q) => q.readValueFromPointer.bind(q));
    g--;
    var h = { toValue: hA.toValue }, c = R.map((q, X) => {
      var v = `argFromPtr${X}`;
      return h[v] = q, `${v}(args${X ? "+" + X * D : ""})`;
    }), a;
    switch (I) {
      case 0:
        a = "toValue(handle)";
        break;
      case 2:
        a = "new (toValue(handle))";
        break;
      case 3:
        a = "";
        break;
      case 1:
        h.getStringOrSymbol = pQ, a = "toValue(handle)[getStringOrSymbol(methodName)]";
        break;
    }
    a += `(${c})`, G.isVoid || (h.toReturnWire = F, h.emval_returnValue = BC, a = `return emval_returnValue(toReturnWire, destructorsRef, ${a})`), a = `return function (handle, methodName, destructorsRef, args) {
${a}
}`;
    var l = new Function(Object.keys(h), a)(...Object.values(h)), O = `methodCaller<(${Y.map((q) => q.name)}) => ${G.name}>`;
    return gC(zg(O, l));
  };
  function EC(g) {
    g >>>= 0, g > 9 && (nA[g + 1] += 1);
  }
  function DC(g, B, I, D, G) {
    return g >>>= 0, B >>>= 0, I >>>= 0, D >>>= 0, G >>>= 0, kQ[g](B, I, D, G);
  }
  function oC() {
    return hA.toHandle([]);
  }
  function wC(g) {
    return g >>>= 0, hA.toHandle(pQ(g));
  }
  function KC() {
    return hA.toHandle({});
  }
  function GC(g) {
    g >>>= 0;
    var B = hA.toValue(g);
    NQ(B), YQ(g);
  }
  function NC(g, B, I) {
    g >>>= 0, B >>>= 0, I >>>= 0, g = hA.toValue(g), B = hA.toValue(B), I = hA.toValue(I), g[B] = I;
  }
  function YC(g, B) {
    g = Yg(g), B >>>= 0;
    var I = new Date(g * 1e3);
    W[B >>> 2 >>> 0] = I.getUTCSeconds(), W[B + 4 >>> 2 >>> 0] = I.getUTCMinutes(), W[B + 8 >>> 2 >>> 0] = I.getUTCHours(), W[B + 12 >>> 2 >>> 0] = I.getUTCDate(), W[B + 16 >>> 2 >>> 0] = I.getUTCMonth(), W[B + 20 >>> 2 >>> 0] = I.getUTCFullYear() - 1900, W[B + 24 >>> 2 >>> 0] = I.getUTCDay();
    var D = Date.UTC(I.getUTCFullYear(), 0, 1, 0, 0, 0, 0), G = (I.getTime() - D) / (1e3 * 60 * 60 * 24) | 0;
    W[B + 28 >>> 2 >>> 0] = G;
  }
  var FC = (g) => g % 4 === 0 && (g % 100 !== 0 || g % 400 === 0), kC = [0, 31, 60, 91, 121, 152, 182, 213, 244, 274, 305, 335], iC = [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334], LC = (g) => {
    var B = FC(g.getFullYear()), I = B ? kC : iC, D = I[g.getMonth()] + g.getDate() - 1;
    return D;
  }, RC = function(g) {
    g >>>= 0;
    var B = (() => {
      var I = new Date(W[g + 20 >>> 2 >>> 0] + 1900, W[g + 16 >>> 2 >>> 0], W[g + 12 >>> 2 >>> 0], W[g + 8 >>> 2 >>> 0], W[g + 4 >>> 2 >>> 0], W[g >>> 2 >>> 0], 0);
      if (isNaN(I.getTime()))
        return -1;
      var D = W[g + 32 >>> 2 >>> 0], G = I.getTimezoneOffset(), Y = new Date(I.getFullYear(), 0, 1), F = new Date(I.getFullYear(), 6, 1).getTimezoneOffset(), R = Y.getTimezoneOffset(), h = Math.min(R, F);
      if (D < 0)
        W[g + 32 >>> 2 >>> 0] = +(F != R && h == G);
      else if (D > 0 != (h == G)) {
        var c = Math.max(R, F), a = D > 0 ? h : c;
        I.setTime(I.getTime() + (a - G) * 6e4);
      }
      W[g + 24 >>> 2 >>> 0] = I.getDay();
      var l = LC(I) | 0;
      return W[g + 28 >>> 2 >>> 0] = l, W[g >>> 2 >>> 0] = I.getSeconds(), W[g + 4 >>> 2 >>> 0] = I.getMinutes(), W[g + 8 >>> 2 >>> 0] = I.getHours(), W[g + 12 >>> 2 >>> 0] = I.getDate(), W[g + 16 >>> 2 >>> 0] = I.getMonth(), W[g + 20 >>> 2 >>> 0] = I.getYear(), I.getTime() / 1e3;
    })();
    return BigInt(B);
  }, hC = function(g, B, I, D) {
    g >>>= 0, B >>>= 0, I >>>= 0, D >>>= 0;
    var G = (/* @__PURE__ */ new Date()).getFullYear(), Y = new Date(G, 0, 1), F = new Date(G, 6, 1), R = Y.getTimezoneOffset(), h = F.getTimezoneOffset(), c = Math.max(R, h);
    V[g >>> 2 >>> 0] = c * 60, W[B >>> 2 >>> 0] = +(R != h);
    var a = (q) => {
      var X = q >= 0 ? "-" : "+", v = Math.abs(q), QA = String(Math.floor(v / 60)).padStart(2, "0"), BA = String(v % 60).padStart(2, "0");
      return `UTC${X}${QA}${BA}`;
    }, l = a(R), O = a(h);
    h < R ? (_A(l, I, 17), _A(O, D, 17)) : (_A(l, D, 17), _A(O, I, 17));
  }, UC = () => Date.now();
  function yC(g) {
    return g >>>= 0, M(eA(g));
  }
  var HC = () => performance.now(), JC = () => 4294901760, sC = (g, B) => Math.ceil(g / B) * B, MC = (g) => {
    var B = CQ.buffer.byteLength, I = (g - B + 65535) / 65536 | 0;
    try {
      return CQ.grow(I), r(), 1;
    } catch {
    }
  };
  function cC(g) {
    g >>>= 0;
    var B = KA.length, I = JC();
    if (g > I)
      return !1;
    for (var D = 1; D <= 4; D *= 2) {
      var G = B * (1 + 0.2 / D);
      G = Math.min(G, g + 100663296);
      var Y = Math.min(I, sC(Math.max(g, G), 65536)), F = MC(Y);
      if (F)
        return !0;
    }
    return !1;
  }
  var QQ = {}, aC = () => k, Vg = () => {
    var G;
    if (!Vg.strings) {
      var g = (((G = globalThis.navigator) == null ? void 0 : G.language) ?? "C").replace("-", "_") + ".UTF-8", B = { USER: "web_user", LOGNAME: "web_user", PATH: "/", PWD: "/", HOME: "/home/web_user", LANG: g, _: aC() };
      for (var I in QQ)
        QQ[I] === void 0 ? delete B[I] : B[I] = QQ[I];
      var D = [];
      for (var I in B)
        D.push(`${I}=${B[I]}`);
      Vg.strings = D;
    }
    return Vg.strings;
  };
  function SC(g, B) {
    g >>>= 0, B >>>= 0;
    var I = 0, D = 0;
    for (var G of Vg()) {
      var Y = B + I;
      V[g + D >>> 2 >>> 0] = Y, I += _A(G, Y, 1 / 0) + 1, D += 4;
    }
    return 0;
  }
  function qC(g, B) {
    g >>>= 0, B >>>= 0;
    var I = Vg();
    V[g >>> 2 >>> 0] = I.length;
    var D = 0;
    for (var G of I)
      D += tA(G) + 1;
    return V[B >>> 2 >>> 0] = D, 0;
  }
  function tC(g) {
    try {
      var B = n.getStreamFromFD(g);
      return K.close(B), 0;
    } catch (I) {
      if (typeof K > "u" || I.name !== "ErrnoError") throw I;
      return I.errno;
    }
  }
  var PC = (g, B, I, D) => {
    for (var G = 0, Y = 0; Y < I; Y++) {
      var F = V[B >>> 2 >>> 0], R = V[B + 4 >>> 2 >>> 0];
      B += 8;
      var h = K.read(g, z, F, R, D);
      if (h < 0) return -1;
      if (G += h, h < R) break;
    }
    return G;
  };
  function ZC(g, B, I, D) {
    B >>>= 0, I >>>= 0, D >>>= 0;
    try {
      var G = n.getStreamFromFD(g), Y = PC(G, B, I);
      return V[D >>> 2 >>> 0] = Y, 0;
    } catch (F) {
      if (typeof K > "u" || F.name !== "ErrnoError") throw F;
      return F.errno;
    }
  }
  function lC(g, B, I, D) {
    B = Yg(B), D >>>= 0;
    try {
      if (isNaN(B)) return 22;
      var G = n.getStreamFromFD(g);
      return K.llseek(G, B, I), $[D >>> 3 >>> 0] = BigInt(G.position), G.getdents && B === 0 && I === 0 && (G.getdents = null), 0;
    } catch (Y) {
      if (typeof K > "u" || Y.name !== "ErrnoError") throw Y;
      return Y.errno;
    }
  }
  var dC = (g, B, I, D) => {
    for (var G = 0, Y = 0; Y < I; Y++) {
      var F = V[B >>> 2 >>> 0], R = V[B + 4 >>> 2 >>> 0];
      B += 8;
      var h = K.write(g, z, F, R, D);
      if (h < 0) return -1;
      if (G += h, h < R)
        break;
    }
    return G;
  };
  function OC(g, B, I, D) {
    B >>>= 0, I >>>= 0, D >>>= 0;
    try {
      var G = n.getStreamFromFD(g), Y = dC(G, B, I);
      return V[D >>> 2 >>> 0] = Y, 0;
    } catch (F) {
      if (typeof K > "u" || F.name !== "ErrnoError") throw F;
      return F.errno;
    }
  }
  function pC(g, B) {
    return g >>>= 0, B >>>= 0, TA(KA.subarray(g >>> 0, g + B >>> 0));
  }
  var WQ = (g) => {
    var B = E["_" + g];
    return B;
  }, WC = (g, B) => {
    z.set(g, B >>> 0);
  }, VQ = (g) => fQ(g), VC = (g) => {
    var B = tA(g) + 1, I = VQ(B);
    return _A(g, I, B), I;
  }, XQ = (g, B, I, D, G) => {
    var Y = { string: (X) => {
      var v = 0;
      return X != null && X !== 0 && (v = VC(X)), v;
    }, array: (X) => {
      var v = VQ(X.length);
      return WC(X, v), v;
    } };
    function F(X) {
      return B === "string" ? eA(X) : B === "pointer" ? X >>> 0 : B === "boolean" ? !!X : X;
    }
    var R = WQ(g), h = [], c = 0;
    if (D)
      for (var a = 0; a < D.length; a++) {
        var l = Y[I[a]];
        l ? (c === 0 && (c = Mg()), h[a] = l(D[a])) : h[a] = D[a];
      }
    var O = R(...h);
    function q(X) {
      return c !== 0 && T(c), F(X);
    }
    return O = q(O), O;
  }, XC = (g, B, I, D) => {
    var G = !I || I.every((F) => F === "number" || F === "boolean"), Y = B !== "string";
    return Y && G && !D ? WQ(g) : (...F) => XQ(g, B, I, F);
  }, bC = (g) => {
    var B = tA(g) + 1, I = BQ(B);
    return I && _A(g, I, B), I;
  };
  if (K.createPreloadedFile = vg, K.preloadFile = Dg, K.staticInit(), NB(), cB(), E.noExitRuntime && E.noExitRuntime, E.preloadPlugins && (Eg = E.preloadPlugins), E.print && (S = E.print), E.printErr && (M = E.printErr), E.wasmBinary && (s = E.wasmBinary), E.arguments && E.arguments, E.thisProgram && (k = E.thisProgram), E.preInit)
    for (typeof E.preInit == "function" && (E.preInit = [E.preInit]); E.preInit.length > 0; )
      E.preInit.shift()();
  E.ENV = QQ, E.ccall = XQ, E.cwrap = XC, E.setValue = gA, E.UTF8ToString = eA, E.stringToNewUTF8 = bC, E.FS = K;
  var $A, BQ, bQ, xQ, fQ, vQ, CQ, TQ;
  function xC(g) {
    E.__Znwm = g._Znwm, E.__ZdlPvm = g._ZdlPvm, $A = g.free, BQ = g.malloc, g.calloc, g.realloc, bQ = g.__getTypeName, E._strndup = g.strndup, E.__ZdaPv = g._ZdaPv, E.__ZdaPvm = g._ZdaPvm, E.__ZdlPv = g._ZdlPv, E._emscripten_builtin_malloc = g.emscripten_builtin_malloc, E.__Znam = g._Znam, E.__ZnamSt11align_val_t = g._ZnamSt11align_val_t, E.__ZnwmSt11align_val_t = g._ZnwmSt11align_val_t, E.___libc_calloc = g.__libc_calloc, E.___libc_free = g.__libc_free, E.___libc_malloc = g.__libc_malloc, E.___libc_realloc = g.__libc_realloc, E._emscripten_builtin_calloc = g.emscripten_builtin_calloc, E._emscripten_builtin_free = g.emscripten_builtin_free, E._emscripten_builtin_realloc = g.emscripten_builtin_realloc, E._malloc_size = g.malloc_size, E._malloc_usable_size = g.malloc_usable_size, E._reallocf = g.reallocf, xQ = g._emscripten_stack_restore, fQ = g._emscripten_stack_alloc, vQ = g.emscripten_stack_get_current, CQ = g.memory, TQ = g.__indirect_function_table;
  }
  var rQ = { __cxa_throw: qg, __syscall_fcntl64: EQ, __syscall_fstat64: DQ, __syscall_ioctl: oQ, __syscall_lstat64: Tg, __syscall_newfstatat: Pg, __syscall_openat: e, __syscall_stat64: _, _abort_js: zA, _embind_register_bigint: mg, _embind_register_bool: wQ, _embind_register_class: tB, _embind_register_class_property: PB, _embind_register_emval: lB, _embind_register_enum: OB, _embind_register_enum_value: pB, _embind_register_float: VB, _embind_register_function: vB, _embind_register_integer: TB, _embind_register_memory_view: rB, _embind_register_std_string: mB, _embind_register_std_wstring: $B, _embind_register_void: AC, _emval_create_invoker: IC, _emval_decref: YQ, _emval_incref: EC, _emval_invoke: DC, _emval_new_array: oC, _emval_new_cstring: wC, _emval_new_object: KC, _emval_run_destructors: GC, _emval_set_property: NC, _gmtime_js: YC, _mktime_js: RC, _tzset_js: hC, emscripten_date_now: UC, emscripten_err: yC, emscripten_get_now: HC, emscripten_resize_heap: cC, environ_get: SC, environ_sizes_get: qC, fd_close: tC, fd_read: ZC, fd_seek: lC, fd_write: OC, random_get: pC };
  function fC(g) {
    g = Object.assign({}, g);
    var B = (G) => (Y) => G(Y) >>> 0, I = (G) => (Y, F) => G(Y, F) >>> 0, D = (G) => () => G() >>> 0;
    return g.malloc = B(g.malloc), g.calloc = I(g.calloc), g.realloc = I(g.realloc), g.__getTypeName = B(g.__getTypeName), g.emscripten_builtin_malloc = B(g.emscripten_builtin_malloc), g.emscripten_builtin_calloc = I(g.emscripten_builtin_calloc), g._emscripten_stack_alloc = B(g._emscripten_stack_alloc), g.emscripten_stack_get_current = D(g.emscripten_stack_get_current), g;
  }
  function iQ() {
    if (RA > 0) {
      PA = iQ;
      return;
    }
    if (j(), RA > 0) {
      PA = iQ;
      return;
    }
    function g() {
      var B;
      E.calledRun = !0, !t && (AA(), d == null || d(E), (B = E.onRuntimeInitialized) == null || B.call(E), FA());
    }
    E.setStatus ? (E.setStatus("Running..."), setTimeout(() => {
      setTimeout(() => E.setStatus(""), 1), g();
    }, 1)) : g();
  }
  var wg;
  return wg = await pA(), iQ(), x ? A = E : A = new Promise((g, B) => {
    d = g, b = B;
  }), A;
}
var zC = Object.defineProperty, jC = (C, A, E) => A in C ? zC(C, A, { enumerable: !0, configurable: !0, writable: !0, value: E }) : C[A] = E, EA = (C, A, E) => jC(C, typeof A != "symbol" ? A + "" : A, E);
const uC = [
  "utf-8",
  // 0
  "utf-8",
  // US ASCII
  "iso-8859-1",
  "iso-8859-2",
  "iso-8859-3",
  "iso-8859-4",
  "iso-8859-5",
  "iso-8859-6",
  "iso-8859-7",
  "iso-8859-8",
  "iso-8859-9",
  // 10
  "utf-8",
  // DOS English
  "utf-8",
  // 12 DOS Latin-1
  "utf-8",
  // DOS Central European
  "utf-8",
  // DOS Cyrillic
  "utf-8",
  // DOS Turkish
  "utf-8",
  // DOS Portoguese
  "utf-8",
  // DOS Icelandic
  "utf-8",
  // DOS Hebrew
  "utf-8",
  // DOS Arabic (IBM)
  "utf-8",
  // DOS Nordic
  "utf-8",
  // DOS Greek
  "shift-jis",
  // DOS Japanese (shiftjis)
  "macintosh",
  // 23
  "big5",
  "utf-8",
  // Korean (Wansung + Johab)
  "utf-8",
  // Johab?
  "ibm866",
  // Russian
  "windows-1250",
  // Central + Eastern European
  "windows-1251",
  // Cyrillic
  "windows-1252",
  // Western European
  "gbk",
  // EUC-CN Chinese
  "windows-1253",
  // Greek
  "windows-1254",
  // Turkish
  "windows-1255",
  // Hebrew
  "windows-1256",
  // Arabic
  "windows-1257",
  // Baltic
  "windows-874",
  // Thai
  "shift-jis",
  // 38 Japanese (extended shiftjis, windows-31j)
  "gbk",
  // 39 Simplified Chinese
  "euc-kr",
  // 40 Korean Wansung
  "big5",
  // 41 Trad Chinese
  "utf-8",
  // 42 Korean Wansung
  "utf-16le",
  "windows-1258"
  // Vietnamese
], _Q = (C) => uC[C];
var Kg = /* @__PURE__ */ ((C) => (C[C.TopLeft = 1] = "TopLeft", C[C.TopCenter = 2] = "TopCenter", C[C.TopRight = 3] = "TopRight", C[C.MiddleLeft = 4] = "MiddleLeft", C[C.MiddleCenter = 5] = "MiddleCenter", C[C.MiddleRight = 6] = "MiddleRight", C[C.BottomLeft = 7] = "BottomLeft", C[C.BottomCenter = 8] = "BottomCenter", C[C.BottomRight = 9] = "BottomRight", C))(Kg || {}), UQ = /* @__PURE__ */ ((C) => (C[C.PatternFill = 0] = "PatternFill", C[C.SolidFill = 1] = "SolidFill", C))(UQ || {}), yQ = /* @__PURE__ */ ((C) => (C[C.NonAssociative = 0] = "NonAssociative", C[C.Associative = 1] = "Associative", C))(yQ || {}), BB = /* @__PURE__ */ ((C) => (C[C.Solid = 0] = "Solid", C[C.Gradient = 1] = "Gradient", C))(BB || {}), HQ = /* @__PURE__ */ ((C) => (C[C.TwoColor = 0] = "TwoColor", C[C.OneColor = 1] = "OneColor", C))(HQ || {}), bg = /* @__PURE__ */ ((C) => (C[C.Line = 1] = "Line", C[C.Circular = 2] = "Circular", C[C.Elliptic = 3] = "Elliptic", C[C.Spline = 4] = "Spline", C))(bg || {}), JQ = /* @__PURE__ */ ((C) => (C[C.LEFT = 0] = "LEFT", C[C.CENTER = 1] = "CENTER", C[C.RIGHT = 2] = "RIGHT", C[C.ALIGNED = 3] = "ALIGNED", C[C.MIDDLE = 4] = "MIDDLE", C[C.FIT = 5] = "FIT", C))(JQ || {});
const nC = Object.freeze([
  "ACADMAINTVER",
  "ACADVER",
  "ANGBASE",
  "ANGDIR",
  "ATTMODE",
  "AUNITS",
  "AUPREC",
  "CECOLOR",
  "CELTSCALE",
  "CELTYPE",
  "CELWEIGHT",
  "CEPSNID",
  "CEPSNTYPE",
  "CHAMFERA",
  "CHAMFERB",
  "CHAMFERC",
  "CHAMFERD",
  "CLAYER",
  "CMLJUST",
  "CMLSCALE",
  "CMLSTYLE",
  "CSHADOW",
  "DIMADEC",
  "DIMALT",
  "DIMALTD",
  "DIMALTF",
  "DIMALTRND",
  "DIMALTTD",
  "DIMALTTZ",
  "DIMALTU",
  "DIMALTZ",
  "DIMAPOST",
  "DIMASO",
  "DIMASSOC",
  "DIMASZ",
  "DIMATFIT",
  "DIMAUNIT",
  "DIMAZIN",
  "DIMBLK",
  "DIMBLK1",
  "DIMBLK2",
  "DIMCEN",
  "DIMCLRD",
  "DIMCLRE",
  "DIMCLRT",
  "DIMDEC",
  "DIMDLE",
  "DIMDLI",
  "DIMDSEP",
  "DIMEXE",
  "DIMEXO",
  "DIMFAC",
  "DIMGAP",
  "DIMJUST",
  "DIMLDRBLK",
  "DIMLFAC",
  "DIMLIM",
  "DIMLUNIT",
  "DIMLWD",
  "DIMLWE",
  "DIMPOST",
  "DIMRND",
  "DIMSAH",
  "DIMSCALE",
  "DIMSD1",
  "DIMSD2",
  "DIMSE1",
  "DIMSE2",
  "DIMSHO",
  "DIMSOXD",
  "DIMSTYLE",
  "DIMTAD",
  "DIMTDEC",
  "DIMTFAC",
  "DIMTIH",
  "DIMTIX",
  "DIMTM",
  "DIMTMOVE",
  "DIMTOFL",
  "DIMTOH",
  "DIMTOL",
  "DIMTOLJ",
  "DIMTP",
  "DIMTSZ",
  "DIMTVP",
  "DIMTXSTY",
  "DIMTXT",
  "DIMTZIN",
  "DIMUPT",
  "DIMZIN",
  "DISPSILH",
  "DRAGVS",
  "DWGCODEPAGE",
  "ELEVATION",
  "ENDCAPS",
  "EXTMAX",
  "EXTMIN",
  "EXTNAMES",
  "FILLETRAD",
  "FILLMODE",
  "FINGERPRINTGUID",
  "HALOGAP",
  "HANDSEED",
  "HIDETEXT",
  "HYPERLINKBASE",
  "INDEXCTL",
  "INSBASE",
  "INSUNITS",
  "INTERFERECOLOR",
  "INTERFEREOBJVS",
  "INTERFEREVPVS",
  "INTERSECTIONCOLOR",
  "INTERSECTIONDISPLAY",
  "JOINSTYLE",
  "LIMCHECK",
  "LIMMAX",
  "LIMMIN",
  "LTSCALE",
  "LUNITS",
  "LUPREC",
  "LWDISPLAY",
  "MAXACTVP",
  "MEASUREMENT",
  "MENU",
  "MIRRTEXT",
  "OBSCOLOR",
  "OBSLTYPE",
  "ORTHOMODE",
  "PDMODE",
  "PDSIZE",
  "PELEVATION",
  "PEXTMAX",
  "PEXTMIN",
  "PINSBASE",
  "PLIMCHECK",
  "PLIMMAX",
  "PLIMMIN",
  "PLINEGEN",
  "PLINEWID",
  "PROJECTNAME",
  "PROXYGRAPHICS",
  "PSLTSCALE",
  "PSTYLEMODE",
  "PSVPSCALE",
  "PUCSBASE",
  "PUCSNAME",
  "PUCSORG",
  "PUCSORGBACK",
  "PUCSORGBOTTOM",
  "PUCSORGFRONT",
  "PUCSORGLEFT",
  "PUCSORGRIGHT",
  "PUCSORGTOP",
  "PUCSORTHOREF",
  "PUCSORTHOVIEW",
  "PUCSXDIR",
  "PUCSYDIR",
  "QTEXTMODE",
  "REGENMODE",
  "SHADEDGE",
  "SHADEDIF",
  "SHADOWPLANELOCATION",
  "SKETCHINC",
  "SKPOLY",
  "SORTENTS",
  "SPLINESEGS",
  "SPLINETYPE",
  "SURFTAB1",
  "SURFTAB2",
  "SURFTYPE",
  "SURFU",
  "SURFV",
  "TDCREATE",
  "TDINDWG",
  "TDUCREATE",
  "TDUPDATE",
  "TDUSRTIMER",
  "TDUUPDATE",
  "TEXTSIZE",
  "TEXTSTYLE",
  "THICKNESS",
  "TILEMODE",
  "TRACEWID",
  "TREEDEPTH",
  "UCSBASE",
  "UCSNAME",
  "UCSORG",
  "UCSORGBACK",
  "UCSORGBOTTOM",
  "UCSORGFRONT",
  "UCSORGLEFT",
  "UCSORGRIGHT",
  "UCSORGTOP",
  "UCSORTHOREF",
  "UCSORTHOVIEW",
  "UCSXDIR",
  "UCSYDIR",
  "UNITMODE",
  "USERI1",
  "USERI2",
  "USERI3",
  "USERI4",
  "USERI5",
  "USERR1",
  "USERR2",
  "USERR3",
  "USERR4",
  "USERR5",
  "USRTIMER",
  "VERSIONGUID",
  "VISRETAIN",
  "WORLDVIEW",
  "XCLIPFRAME",
  "XEDIT"
]), _C = [
  {
    type: "invalid",
    hdr: "INVALI",
    description: "No DWG",
    version: 0
  },
  {
    type: "r1.1",
    hdr: "MC0.0",
    description: "MicroCAD Release 1.1",
    version: 0
  },
  {
    type: "r1.2",
    hdr: "AC1.2",
    description: "AutoCAD Release 1.2",
    version: 0
  },
  {
    type: "r1.3",
    hdr: "AC1.3",
    description: "AutoCAD Release 1.3",
    version: 1
  },
  {
    type: "r1.4",
    hdr: "AC1.40",
    description: "AutoCAD Release 1.4",
    version: 2
  },
  { type: "r2.0b", hdr: "AC1.50", description: "AutoCAD 2.0 beta", version: 3 },
  // not seen
  {
    type: "r2.0",
    hdr: "AC1.50",
    description: "AutoCAD Release 2.0",
    version: 4
  },
  {
    type: "r2.10",
    hdr: "AC2.10",
    description: "AutoCAD Release 2.10",
    version: 5
  },
  {
    type: "r2.21",
    hdr: "AC2.21",
    description: "AutoCAD Release 2.21",
    version: 6
  },
  {
    type: "r2.22",
    hdr: "AC2.22",
    description: "AutoCAD Release 2.22",
    version: 7
  },
  {
    type: "r2.4",
    hdr: "AC1001",
    description: "AutoCAD Release 2.4",
    version: 8
  },
  {
    type: "r2.5",
    hdr: "AC1002",
    description: "AutoCAD Release 2.5",
    version: 9
  },
  {
    type: "r2.6",
    hdr: "AC1003",
    description: "AutoCAD Release 2.6",
    version: 10
  },
  { type: "r9", hdr: "AC1004", description: "AutoCAD Release 9", version: 11 },
  {
    type: "r9c1",
    hdr: "AC1005",
    description: "AutoCAD Release 9c1",
    version: 12
  },
  {
    type: "r10",
    hdr: "AC1006",
    description: "AutoCAD Release 10",
    version: 13
  },
  {
    type: "r11b1",
    hdr: "AC1007",
    description: "AutoCAD 11 beta 1",
    version: 14
  },
  {
    type: "r11b2",
    hdr: "AC1008",
    description: "AutoCAD 11 beta 2",
    version: 15
  },
  {
    type: "r11",
    hdr: "AC1009",
    description: "AutoCAD Release 11/12 (LT R1/R2)",
    version: 16
  },
  {
    type: "r13b1",
    hdr: "AC1010",
    description: "AutoCAD pre-R13 a",
    version: 17
  },
  {
    type: "r13b2",
    hdr: "AC1011",
    description: "AutoCAD pre-R13 b",
    version: 18
  },
  {
    type: "r13",
    hdr: "AC1012",
    description: "AutoCAD Release 13",
    version: 19
  },
  {
    type: "r13c3",
    hdr: "AC1013",
    description: "AutoCAD Release 13c3",
    version: 20
  },
  {
    type: "r14",
    hdr: "AC1014",
    description: "AutoCAD Release 14",
    version: 21
  },
  {
    type: "r2000b",
    hdr: "AC1500",
    description: "AutoCAD 2000 beta",
    version: 22
  },
  {
    type: "r2000",
    hdr: "AC1015",
    description: "AutoCAD Release 2000",
    version: 23
  },
  {
    type: "r2000i",
    hdr: "AC1016",
    description: "AutoCAD Release 2000i",
    version: 23
  },
  {
    type: "r2002",
    hdr: "AC1017",
    description: "AutoCAD Release 2002",
    version: 23
  },
  {
    type: "r2004a",
    hdr: "AC402a",
    description: "AutoCAD 2004 alpha a",
    version: 24
  },
  {
    type: "r2004b",
    hdr: "AC402b",
    description: "AutoCAD 2004 alpha b",
    version: 24
  },
  {
    type: "r2004c",
    hdr: "AC1018",
    description: "AutoCAD 2004 beta",
    version: 24
  },
  // (includes versions AC1019/0x19 and AC1020/0x1a)
  {
    type: "r2004",
    hdr: "AC1018",
    description: "AutoCAD Release 2004",
    version: 25
  },
  //{ type: "r2005", hdr: "AC1019", description: "AutoCAD 2005", version: 0x19 }, // not seen
  //{ type: "r2006", hdr: "AC1020", description: "AutoCAD 2006", version: 0x19 }, // not seen
  {
    type: "r2007a",
    hdr: "AC701a",
    description: "AutoCAD 2007 alpha",
    version: 26
  },
  {
    type: "r2007b",
    hdr: "AC1021",
    description: "AutoCAD 2007 beta",
    version: 26
  },
  {
    type: "r2007",
    hdr: "AC1021",
    description: "AutoCAD Release 2007",
    version: 27
  },
  //{ type: "r2008", hdr: "AC1022", description: "AutoCAD 2008", version: 0x1b }, // not seen
  //{ type: "r2009", hdr: "AC1023", description: "AutoCAD 2009", version: 0x1b }, // not seen
  {
    type: "r2010b",
    hdr: "AC1024",
    description: "AutoCAD 2010 beta",
    version: 28
  },
  {
    type: "r2010",
    hdr: "AC1024",
    description: "AutoCAD Release 2010",
    version: 29
  },
  //{ type: "r2011", hdr: "AC1025", description: "AutoCAD 2011", version: 0x1d }, // not seen
  //{ type: "r2012", hdr: "AC1026", description: "AutoCAD 2012", version: 0x1e }, // not seen
  {
    type: "r2013b",
    hdr: "AC1027",
    description: "AutoCAD 2013 beta",
    version: 30
  },
  {
    type: "r2013",
    hdr: "AC1027",
    description: "AutoCAD Release 2013",
    version: 31
  },
  //{ type: "r2014", hdr: "AC1028", description: "AutoCAD 2014", version: 0x1f }, // not seen
  //{ type: "r2015", hdr: "AC1029", description: "AutoCAD 2015", version: 0x1f }, // not seen
  //{ type: "r2016", hdr: "AC1030", description: "AutoCAD 2016", version: 0x1f }, // not seen
  //{ type: "r2017", hdr: "AC1031", description: "AutoCAD 2017", version: 0x20 }, // not seen
  {
    type: "r2018b",
    hdr: "AC1032",
    description: "AutoCAD 2018 beta",
    version: 32
  },
  {
    type: "r2018",
    hdr: "AC1032",
    description: "AutoCAD Release 2018",
    version: 33
  },
  //{ type: "r2019", "AC1033", description: "AutoCAD Release 2019", version: 0x22 }, // not seen
  //{ type: "r2020", "AC1034", description: "AutoCAD Release 2020", version: 0x23 }, // not seen
  //{ type: "r2021", "AC1035", description: "AutoCAD Release 2021", version: 0x23 }, // not seen
  {
    type: "r2022b",
    hdr: "AC103-4",
    description: "AutoCAD 2022 beta",
    version: 36
  },
  { type: "r>2022", hdr: "", description: "AutoCAD Release >2022", version: 0 }
];
var CB = /* @__PURE__ */ ((C) => (C[C.DWG_SUPERTYPE_ENTITY = 0] = "DWG_SUPERTYPE_ENTITY", C[C.DWG_SUPERTYPE_OBJECT = 1] = "DWG_SUPERTYPE_OBJECT", C))(CB || {}), IB = /* @__PURE__ */ ((C) => (C[C.WRONGCRC = 1] = "WRONGCRC", C[C.NOTYETSUPPORTED = 2] = "NOTYETSUPPORTED", C[C.UNHANDLEDCLASS = 4] = "UNHANDLEDCLASS", C[C.INVALIDTYPE = 8] = "INVALIDTYPE", C[C.INVALIDHANDLE = 16] = "INVALIDHANDLE", C[C.INVALIDEED = 32] = "INVALIDEED", C[C.VALUEOUTOFBOUNDS = 64] = "VALUEOUTOFBOUNDS", C[C.CLASSESNOTFOUND = 128] = "CLASSESNOTFOUND", C[C.SECTIONNOTFOUND = 256] = "SECTIONNOTFOUND", C[C.PAGENOTFOUND = 512] = "PAGENOTFOUND", C[C.INTERNALERROR = 1024] = "INTERNALERROR", C[C.INVALIDDWG = 2048] = "INVALIDDWG", C[C.IOERROR = 4096] = "IOERROR", C[C.OUTOFMEM = 8192] = "OUTOFMEM", C))(IB || {}), P = /* @__PURE__ */ ((C) => (C[C.DWG_TYPE_UNUSED = 0] = "DWG_TYPE_UNUSED", C[C.DWG_TYPE_TEXT = 1] = "DWG_TYPE_TEXT", C[C.DWG_TYPE_ATTRIB = 2] = "DWG_TYPE_ATTRIB", C[C.DWG_TYPE_ATTDEF = 3] = "DWG_TYPE_ATTDEF", C[C.DWG_TYPE_BLOCK = 4] = "DWG_TYPE_BLOCK", C[C.DWG_TYPE_ENDBLK = 5] = "DWG_TYPE_ENDBLK", C[C.DWG_TYPE_SEQEND = 6] = "DWG_TYPE_SEQEND", C[C.DWG_TYPE_INSERT = 7] = "DWG_TYPE_INSERT", C[C.DWG_TYPE_MINSERT = 8] = "DWG_TYPE_MINSERT", C[C.DWG_TYPE_VERTEX_2D = 10] = "DWG_TYPE_VERTEX_2D", C[C.DWG_TYPE_VERTEX_3D = 11] = "DWG_TYPE_VERTEX_3D", C[C.DWG_TYPE_VERTEX_MESH = 12] = "DWG_TYPE_VERTEX_MESH", C[C.DWG_TYPE_VERTEX_PFACE = 13] = "DWG_TYPE_VERTEX_PFACE", C[C.DWG_TYPE_VERTEX_PFACE_FACE = 14] = "DWG_TYPE_VERTEX_PFACE_FACE", C[C.DWG_TYPE_POLYLINE_2D = 15] = "DWG_TYPE_POLYLINE_2D", C[C.DWG_TYPE_POLYLINE_3D = 16] = "DWG_TYPE_POLYLINE_3D", C[C.DWG_TYPE_ARC = 17] = "DWG_TYPE_ARC", C[C.DWG_TYPE_CIRCLE = 18] = "DWG_TYPE_CIRCLE", C[C.DWG_TYPE_LINE = 19] = "DWG_TYPE_LINE", C[C.DWG_TYPE_DIMENSION_ORDINATE = 20] = "DWG_TYPE_DIMENSION_ORDINATE", C[C.DWG_TYPE_DIMENSION_LINEAR = 21] = "DWG_TYPE_DIMENSION_LINEAR", C[C.DWG_TYPE_DIMENSION_ALIGNED = 22] = "DWG_TYPE_DIMENSION_ALIGNED", C[C.DWG_TYPE_DIMENSION_ANG3PT = 23] = "DWG_TYPE_DIMENSION_ANG3PT", C[C.DWG_TYPE_DIMENSION_ANG2LN = 24] = "DWG_TYPE_DIMENSION_ANG2LN", C[C.DWG_TYPE_DIMENSION_RADIUS = 25] = "DWG_TYPE_DIMENSION_RADIUS", C[C.DWG_TYPE_DIMENSION_DIAMETER = 26] = "DWG_TYPE_DIMENSION_DIAMETER", C[C.DWG_TYPE_POINT = 27] = "DWG_TYPE_POINT", C[C.DWG_TYPE_3DFACE = 28] = "DWG_TYPE_3DFACE", C[C.DWG_TYPE_POLYLINE_PFACE = 29] = "DWG_TYPE_POLYLINE_PFACE", C[C.DWG_TYPE_POLYLINE_MESH = 30] = "DWG_TYPE_POLYLINE_MESH", C[C.DWG_TYPE_SOLID = 31] = "DWG_TYPE_SOLID", C[C.DWG_TYPE_TRACE = 32] = "DWG_TYPE_TRACE", C[C.DWG_TYPE_SHAPE = 33] = "DWG_TYPE_SHAPE", C[C.DWG_TYPE_VIEWPORT = 34] = "DWG_TYPE_VIEWPORT", C[C.DWG_TYPE_ELLIPSE = 35] = "DWG_TYPE_ELLIPSE", C[C.DWG_TYPE_SPLINE = 36] = "DWG_TYPE_SPLINE", C[C.DWG_TYPE_REGION = 37] = "DWG_TYPE_REGION", C[C.DWG_TYPE_3DSOLID = 38] = "DWG_TYPE_3DSOLID", C[C.DWG_TYPE_BODY = 39] = "DWG_TYPE_BODY", C[C.DWG_TYPE_RAY = 40] = "DWG_TYPE_RAY", C[C.DWG_TYPE_XLINE = 41] = "DWG_TYPE_XLINE", C[C.DWG_TYPE_DICTIONARY = 42] = "DWG_TYPE_DICTIONARY", C[C.DWG_TYPE_OLEFRAME = 43] = "DWG_TYPE_OLEFRAME", C[C.DWG_TYPE_MTEXT = 44] = "DWG_TYPE_MTEXT", C[C.DWG_TYPE_LEADER = 45] = "DWG_TYPE_LEADER", C[C.DWG_TYPE_TOLERANCE = 46] = "DWG_TYPE_TOLERANCE", C[C.DWG_TYPE_MLINE = 47] = "DWG_TYPE_MLINE", C[C.DWG_TYPE_BLOCK_CONTROL = 48] = "DWG_TYPE_BLOCK_CONTROL", C[C.DWG_TYPE_BLOCK_HEADER = 49] = "DWG_TYPE_BLOCK_HEADER", C[C.DWG_TYPE_LAYER_CONTROL = 50] = "DWG_TYPE_LAYER_CONTROL", C[C.DWG_TYPE_LAYER = 51] = "DWG_TYPE_LAYER", C[C.DWG_TYPE_STYLE_CONTROL = 52] = "DWG_TYPE_STYLE_CONTROL", C[C.DWG_TYPE_STYLE = 53] = "DWG_TYPE_STYLE", C[C.DWG_TYPE_LTYPE_CONTROL = 56] = "DWG_TYPE_LTYPE_CONTROL", C[C.DWG_TYPE_LTYPE = 57] = "DWG_TYPE_LTYPE", C[C.DWG_TYPE_VIEW_CONTROL = 60] = "DWG_TYPE_VIEW_CONTROL", C[C.DWG_TYPE_VIEW = 61] = "DWG_TYPE_VIEW", C[C.DWG_TYPE_UCS_CONTROL = 62] = "DWG_TYPE_UCS_CONTROL", C[C.DWG_TYPE_UCS = 63] = "DWG_TYPE_UCS", C[C.DWG_TYPE_VPORT_CONTROL = 64] = "DWG_TYPE_VPORT_CONTROL", C[C.DWG_TYPE_VPORT = 65] = "DWG_TYPE_VPORT", C[C.DWG_TYPE_APPID_CONTROL = 66] = "DWG_TYPE_APPID_CONTROL", C[C.DWG_TYPE_APPID = 67] = "DWG_TYPE_APPID", C[C.DWG_TYPE_DIMSTYLE_CONTROL = 68] = "DWG_TYPE_DIMSTYLE_CONTROL", C[C.DWG_TYPE_DIMSTYLE = 69] = "DWG_TYPE_DIMSTYLE", C[C.DWG_TYPE_VX_CONTROL = 70] = "DWG_TYPE_VX_CONTROL", C[C.DWG_TYPE_VX_TABLE_RECORD = 71] = "DWG_TYPE_VX_TABLE_RECORD", C[C.DWG_TYPE_GROUP = 72] = "DWG_TYPE_GROUP", C[C.DWG_TYPE_MLINESTYLE = 73] = "DWG_TYPE_MLINESTYLE", C[C.DWG_TYPE_OLE2FRAME = 74] = "DWG_TYPE_OLE2FRAME", C[C.DWG_TYPE_DUMMY = 75] = "DWG_TYPE_DUMMY", C[C.DWG_TYPE_LONG_TRANSACTION = 76] = "DWG_TYPE_LONG_TRANSACTION", C[C.DWG_TYPE_LWPOLYLINE = 77] = "DWG_TYPE_LWPOLYLINE", C[C.DWG_TYPE_HATCH = 78] = "DWG_TYPE_HATCH", C[C.DWG_TYPE_XRECORD = 79] = "DWG_TYPE_XRECORD", C[C.DWG_TYPE_PLACEHOLDER = 80] = "DWG_TYPE_PLACEHOLDER", C[C.DWG_TYPE_VBA_PROJECT = 81] = "DWG_TYPE_VBA_PROJECT", C[C.DWG_TYPE_LAYOUT = 82] = "DWG_TYPE_LAYOUT", C[C.DWG_TYPE_PROXY_ENTITY = 498] = "DWG_TYPE_PROXY_ENTITY", C[C.DWG_TYPE_PROXY_OBJECT = 499] = "DWG_TYPE_PROXY_OBJECT", C[C.DWG_TYPE_ACDSRECORD = 500] = "DWG_TYPE_ACDSRECORD", C[C.DWG_TYPE_ACDSSCHEMA = 501] = "DWG_TYPE_ACDSSCHEMA", C[C.DWG_TYPE_ACMECOMMANDHISTORY = 502] = "DWG_TYPE_ACMECOMMANDHISTORY", C[C.DWG_TYPE_ACMESCOPE = 503] = "DWG_TYPE_ACMESCOPE", C[C.DWG_TYPE_ACMESTATEMGR = 504] = "DWG_TYPE_ACMESTATEMGR", C[C.DWG_TYPE_ACSH_BOOLEAN_CLASS = 505] = "DWG_TYPE_ACSH_BOOLEAN_CLASS", C[C.DWG_TYPE_ACSH_BOX_CLASS = 506] = "DWG_TYPE_ACSH_BOX_CLASS", C[C.DWG_TYPE_ACSH_BREP_CLASS = 507] = "DWG_TYPE_ACSH_BREP_CLASS", C[C.DWG_TYPE_ACSH_CHAMFER_CLASS = 508] = "DWG_TYPE_ACSH_CHAMFER_CLASS", C[C.DWG_TYPE_ACSH_CONE_CLASS = 509] = "DWG_TYPE_ACSH_CONE_CLASS", C[C.DWG_TYPE_ACSH_CYLINDER_CLASS = 510] = "DWG_TYPE_ACSH_CYLINDER_CLASS", C[C.DWG_TYPE_ACSH_EXTRUSION_CLASS = 511] = "DWG_TYPE_ACSH_EXTRUSION_CLASS", C[C.DWG_TYPE_ACSH_FILLET_CLASS = 512] = "DWG_TYPE_ACSH_FILLET_CLASS", C[C.DWG_TYPE_ACSH_HISTORY_CLASS = 513] = "DWG_TYPE_ACSH_HISTORY_CLASS", C[C.DWG_TYPE_ACSH_LOFT_CLASS = 514] = "DWG_TYPE_ACSH_LOFT_CLASS", C[C.DWG_TYPE_ACSH_PYRAMID_CLASS = 515] = "DWG_TYPE_ACSH_PYRAMID_CLASS", C[C.DWG_TYPE_ACSH_REVOLVE_CLASS = 516] = "DWG_TYPE_ACSH_REVOLVE_CLASS", C[C.DWG_TYPE_ACSH_SPHERE_CLASS = 517] = "DWG_TYPE_ACSH_SPHERE_CLASS", C[C.DWG_TYPE_ACSH_SWEEP_CLASS = 518] = "DWG_TYPE_ACSH_SWEEP_CLASS", C[C.DWG_TYPE_ACSH_TORUS_CLASS = 519] = "DWG_TYPE_ACSH_TORUS_CLASS", C[C.DWG_TYPE_ACSH_WEDGE_CLASS = 520] = "DWG_TYPE_ACSH_WEDGE_CLASS", C[C.DWG_TYPE_ALDIMOBJECTCONTEXTDATA = 521] = "DWG_TYPE_ALDIMOBJECTCONTEXTDATA", C[C.DWG_TYPE_ALIGNMENTPARAMETERENTITY = 522] = "DWG_TYPE_ALIGNMENTPARAMETERENTITY", C[C.DWG_TYPE_ANGDIMOBJECTCONTEXTDATA = 523] = "DWG_TYPE_ANGDIMOBJECTCONTEXTDATA", C[C.DWG_TYPE_ANNOTSCALEOBJECTCONTEXTDATA = 524] = "DWG_TYPE_ANNOTSCALEOBJECTCONTEXTDATA", C[C.DWG_TYPE_ARCALIGNEDTEXT = 525] = "DWG_TYPE_ARCALIGNEDTEXT", C[C.DWG_TYPE_ARC_DIMENSION = 526] = "DWG_TYPE_ARC_DIMENSION", C[C.DWG_TYPE_ASSOC2DCONSTRAINTGROUP = 527] = "DWG_TYPE_ASSOC2DCONSTRAINTGROUP", C[C.DWG_TYPE_ASSOC3POINTANGULARDIMACTIONBODY = 528] = "DWG_TYPE_ASSOC3POINTANGULARDIMACTIONBODY", C[C.DWG_TYPE_ASSOCACTION = 529] = "DWG_TYPE_ASSOCACTION", C[C.DWG_TYPE_ASSOCACTIONPARAM = 530] = "DWG_TYPE_ASSOCACTIONPARAM", C[C.DWG_TYPE_ASSOCALIGNEDDIMACTIONBODY = 531] = "DWG_TYPE_ASSOCALIGNEDDIMACTIONBODY", C[C.DWG_TYPE_ASSOCARRAYACTIONBODY = 532] = "DWG_TYPE_ASSOCARRAYACTIONBODY", C[C.DWG_TYPE_ASSOCARRAYMODIFYACTIONBODY = 533] = "DWG_TYPE_ASSOCARRAYMODIFYACTIONBODY", C[C.DWG_TYPE_ASSOCARRAYMODIFYPARAMETERS = 534] = "DWG_TYPE_ASSOCARRAYMODIFYPARAMETERS", C[C.DWG_TYPE_ASSOCARRAYPATHPARAMETERS = 535] = "DWG_TYPE_ASSOCARRAYPATHPARAMETERS", C[C.DWG_TYPE_ASSOCARRAYPOLARPARAMETERS = 536] = "DWG_TYPE_ASSOCARRAYPOLARPARAMETERS", C[C.DWG_TYPE_ASSOCARRAYRECTANGULARPARAMETERS = 537] = "DWG_TYPE_ASSOCARRAYRECTANGULARPARAMETERS", C[C.DWG_TYPE_ASSOCASMBODYACTIONPARAM = 538] = "DWG_TYPE_ASSOCASMBODYACTIONPARAM", C[C.DWG_TYPE_ASSOCBLENDSURFACEACTIONBODY = 539] = "DWG_TYPE_ASSOCBLENDSURFACEACTIONBODY", C[C.DWG_TYPE_ASSOCCOMPOUNDACTIONPARAM = 540] = "DWG_TYPE_ASSOCCOMPOUNDACTIONPARAM", C[C.DWG_TYPE_ASSOCDEPENDENCY = 541] = "DWG_TYPE_ASSOCDEPENDENCY", C[C.DWG_TYPE_ASSOCDIMDEPENDENCYBODY = 542] = "DWG_TYPE_ASSOCDIMDEPENDENCYBODY", C[C.DWG_TYPE_ASSOCEDGEACTIONPARAM = 543] = "DWG_TYPE_ASSOCEDGEACTIONPARAM", C[C.DWG_TYPE_ASSOCEDGECHAMFERACTIONBODY = 544] = "DWG_TYPE_ASSOCEDGECHAMFERACTIONBODY", C[C.DWG_TYPE_ASSOCEDGEFILLETACTIONBODY = 545] = "DWG_TYPE_ASSOCEDGEFILLETACTIONBODY", C[C.DWG_TYPE_ASSOCEXTENDSURFACEACTIONBODY = 546] = "DWG_TYPE_ASSOCEXTENDSURFACEACTIONBODY", C[C.DWG_TYPE_ASSOCEXTRUDEDSURFACEACTIONBODY = 547] = "DWG_TYPE_ASSOCEXTRUDEDSURFACEACTIONBODY", C[C.DWG_TYPE_ASSOCFACEACTIONPARAM = 548] = "DWG_TYPE_ASSOCFACEACTIONPARAM", C[C.DWG_TYPE_ASSOCFILLETSURFACEACTIONBODY = 549] = "DWG_TYPE_ASSOCFILLETSURFACEACTIONBODY", C[C.DWG_TYPE_ASSOCGEOMDEPENDENCY = 550] = "DWG_TYPE_ASSOCGEOMDEPENDENCY", C[C.DWG_TYPE_ASSOCLOFTEDSURFACEACTIONBODY = 551] = "DWG_TYPE_ASSOCLOFTEDSURFACEACTIONBODY", C[C.DWG_TYPE_ASSOCMLEADERACTIONBODY = 552] = "DWG_TYPE_ASSOCMLEADERACTIONBODY", C[C.DWG_TYPE_ASSOCNETWORK = 553] = "DWG_TYPE_ASSOCNETWORK", C[C.DWG_TYPE_ASSOCNETWORKSURFACEACTIONBODY = 554] = "DWG_TYPE_ASSOCNETWORKSURFACEACTIONBODY", C[C.DWG_TYPE_ASSOCOBJECTACTIONPARAM = 555] = "DWG_TYPE_ASSOCOBJECTACTIONPARAM", C[C.DWG_TYPE_ASSOCOFFSETSURFACEACTIONBODY = 556] = "DWG_TYPE_ASSOCOFFSETSURFACEACTIONBODY", C[C.DWG_TYPE_ASSOCORDINATEDIMACTIONBODY = 557] = "DWG_TYPE_ASSOCORDINATEDIMACTIONBODY", C[C.DWG_TYPE_ASSOCOSNAPPOINTREFACTIONPARAM = 558] = "DWG_TYPE_ASSOCOSNAPPOINTREFACTIONPARAM", C[C.DWG_TYPE_ASSOCPATCHSURFACEACTIONBODY = 559] = "DWG_TYPE_ASSOCPATCHSURFACEACTIONBODY", C[C.DWG_TYPE_ASSOCPATHACTIONPARAM = 560] = "DWG_TYPE_ASSOCPATHACTIONPARAM", C[C.DWG_TYPE_ASSOCPERSSUBENTMANAGER = 561] = "DWG_TYPE_ASSOCPERSSUBENTMANAGER", C[C.DWG_TYPE_ASSOCPLANESURFACEACTIONBODY = 562] = "DWG_TYPE_ASSOCPLANESURFACEACTIONBODY", C[C.DWG_TYPE_ASSOCPOINTREFACTIONPARAM = 563] = "DWG_TYPE_ASSOCPOINTREFACTIONPARAM", C[C.DWG_TYPE_ASSOCRESTOREENTITYSTATEACTIONBODY = 564] = "DWG_TYPE_ASSOCRESTOREENTITYSTATEACTIONBODY", C[C.DWG_TYPE_ASSOCREVOLVEDSURFACEACTIONBODY = 565] = "DWG_TYPE_ASSOCREVOLVEDSURFACEACTIONBODY", C[C.DWG_TYPE_ASSOCROTATEDDIMACTIONBODY = 566] = "DWG_TYPE_ASSOCROTATEDDIMACTIONBODY", C[C.DWG_TYPE_ASSOCSWEPTSURFACEACTIONBODY = 567] = "DWG_TYPE_ASSOCSWEPTSURFACEACTIONBODY", C[C.DWG_TYPE_ASSOCTRIMSURFACEACTIONBODY = 568] = "DWG_TYPE_ASSOCTRIMSURFACEACTIONBODY", C[C.DWG_TYPE_ASSOCVALUEDEPENDENCY = 569] = "DWG_TYPE_ASSOCVALUEDEPENDENCY", C[C.DWG_TYPE_ASSOCVARIABLE = 570] = "DWG_TYPE_ASSOCVARIABLE", C[C.DWG_TYPE_ASSOCVERTEXACTIONPARAM = 571] = "DWG_TYPE_ASSOCVERTEXACTIONPARAM", C[C.DWG_TYPE_BASEPOINTPARAMETERENTITY = 572] = "DWG_TYPE_BASEPOINTPARAMETERENTITY", C[C.DWG_TYPE_BLKREFOBJECTCONTEXTDATA = 573] = "DWG_TYPE_BLKREFOBJECTCONTEXTDATA", C[C.DWG_TYPE_BLOCKALIGNEDCONSTRAINTPARAMETER = 574] = "DWG_TYPE_BLOCKALIGNEDCONSTRAINTPARAMETER", C[C.DWG_TYPE_BLOCKALIGNMENTGRIP = 575] = "DWG_TYPE_BLOCKALIGNMENTGRIP", C[C.DWG_TYPE_BLOCKALIGNMENTPARAMETER = 576] = "DWG_TYPE_BLOCKALIGNMENTPARAMETER", C[C.DWG_TYPE_BLOCKANGULARCONSTRAINTPARAMETER = 577] = "DWG_TYPE_BLOCKANGULARCONSTRAINTPARAMETER", C[C.DWG_TYPE_BLOCKARRAYACTION = 578] = "DWG_TYPE_BLOCKARRAYACTION", C[C.DWG_TYPE_BLOCKBASEPOINTPARAMETER = 579] = "DWG_TYPE_BLOCKBASEPOINTPARAMETER", C[C.DWG_TYPE_BLOCKDIAMETRICCONSTRAINTPARAMETER = 580] = "DWG_TYPE_BLOCKDIAMETRICCONSTRAINTPARAMETER", C[C.DWG_TYPE_BLOCKFLIPACTION = 581] = "DWG_TYPE_BLOCKFLIPACTION", C[C.DWG_TYPE_BLOCKFLIPGRIP = 582] = "DWG_TYPE_BLOCKFLIPGRIP", C[C.DWG_TYPE_BLOCKFLIPPARAMETER = 583] = "DWG_TYPE_BLOCKFLIPPARAMETER", C[C.DWG_TYPE_BLOCKGRIPLOCATIONCOMPONENT = 584] = "DWG_TYPE_BLOCKGRIPLOCATIONCOMPONENT", C[C.DWG_TYPE_BLOCKHORIZONTALCONSTRAINTPARAMETER = 585] = "DWG_TYPE_BLOCKHORIZONTALCONSTRAINTPARAMETER", C[C.DWG_TYPE_BLOCKLINEARCONSTRAINTPARAMETER = 586] = "DWG_TYPE_BLOCKLINEARCONSTRAINTPARAMETER", C[C.DWG_TYPE_BLOCKLINEARGRIP = 587] = "DWG_TYPE_BLOCKLINEARGRIP", C[C.DWG_TYPE_BLOCKLINEARPARAMETER = 588] = "DWG_TYPE_BLOCKLINEARPARAMETER", C[C.DWG_TYPE_BLOCKLOOKUPACTION = 589] = "DWG_TYPE_BLOCKLOOKUPACTION", C[C.DWG_TYPE_BLOCKLOOKUPGRIP = 590] = "DWG_TYPE_BLOCKLOOKUPGRIP", C[C.DWG_TYPE_BLOCKLOOKUPPARAMETER = 591] = "DWG_TYPE_BLOCKLOOKUPPARAMETER", C[C.DWG_TYPE_BLOCKMOVEACTION = 592] = "DWG_TYPE_BLOCKMOVEACTION", C[C.DWG_TYPE_BLOCKPARAMDEPENDENCYBODY = 593] = "DWG_TYPE_BLOCKPARAMDEPENDENCYBODY", C[C.DWG_TYPE_BLOCKPOINTPARAMETER = 594] = "DWG_TYPE_BLOCKPOINTPARAMETER", C[C.DWG_TYPE_BLOCKPOLARGRIP = 595] = "DWG_TYPE_BLOCKPOLARGRIP", C[C.DWG_TYPE_BLOCKPOLARPARAMETER = 596] = "DWG_TYPE_BLOCKPOLARPARAMETER", C[C.DWG_TYPE_BLOCKPOLARSTRETCHACTION = 597] = "DWG_TYPE_BLOCKPOLARSTRETCHACTION", C[C.DWG_TYPE_BLOCKPROPERTIESTABLE = 598] = "DWG_TYPE_BLOCKPROPERTIESTABLE", C[C.DWG_TYPE_BLOCKPROPERTIESTABLEGRIP = 599] = "DWG_TYPE_BLOCKPROPERTIESTABLEGRIP", C[C.DWG_TYPE_BLOCKRADIALCONSTRAINTPARAMETER = 600] = "DWG_TYPE_BLOCKRADIALCONSTRAINTPARAMETER", C[C.DWG_TYPE_BLOCKREPRESENTATION = 601] = "DWG_TYPE_BLOCKREPRESENTATION", C[C.DWG_TYPE_BLOCKROTATEACTION = 602] = "DWG_TYPE_BLOCKROTATEACTION", C[C.DWG_TYPE_BLOCKROTATIONGRIP = 603] = "DWG_TYPE_BLOCKROTATIONGRIP", C[C.DWG_TYPE_BLOCKROTATIONPARAMETER = 604] = "DWG_TYPE_BLOCKROTATIONPARAMETER", C[C.DWG_TYPE_BLOCKSCALEACTION = 605] = "DWG_TYPE_BLOCKSCALEACTION", C[C.DWG_TYPE_BLOCKSTRETCHACTION = 606] = "DWG_TYPE_BLOCKSTRETCHACTION", C[C.DWG_TYPE_BLOCKUSERPARAMETER = 607] = "DWG_TYPE_BLOCKUSERPARAMETER", C[C.DWG_TYPE_BLOCKVERTICALCONSTRAINTPARAMETER = 608] = "DWG_TYPE_BLOCKVERTICALCONSTRAINTPARAMETER", C[C.DWG_TYPE_BLOCKVISIBILITYGRIP = 609] = "DWG_TYPE_BLOCKVISIBILITYGRIP", C[C.DWG_TYPE_BLOCKVISIBILITYPARAMETER = 610] = "DWG_TYPE_BLOCKVISIBILITYPARAMETER", C[C.DWG_TYPE_BLOCKXYGRIP = 611] = "DWG_TYPE_BLOCKXYGRIP", C[C.DWG_TYPE_BLOCKXYPARAMETER = 612] = "DWG_TYPE_BLOCKXYPARAMETER", C[C.DWG_TYPE_CAMERA = 613] = "DWG_TYPE_CAMERA", C[C.DWG_TYPE_CELLSTYLEMAP = 614] = "DWG_TYPE_CELLSTYLEMAP", C[C.DWG_TYPE_CONTEXTDATAMANAGER = 615] = "DWG_TYPE_CONTEXTDATAMANAGER", C[C.DWG_TYPE_CSACDOCUMENTOPTIONS = 616] = "DWG_TYPE_CSACDOCUMENTOPTIONS", C[C.DWG_TYPE_CURVEPATH = 617] = "DWG_TYPE_CURVEPATH", C[C.DWG_TYPE_DATALINK = 618] = "DWG_TYPE_DATALINK", C[C.DWG_TYPE_DATATABLE = 619] = "DWG_TYPE_DATATABLE", C[C.DWG_TYPE_DBCOLOR = 620] = "DWG_TYPE_DBCOLOR", C[C.DWG_TYPE_DETAILVIEWSTYLE = 621] = "DWG_TYPE_DETAILVIEWSTYLE", C[C.DWG_TYPE_DGNDEFINITION = 622] = "DWG_TYPE_DGNDEFINITION", C[C.DWG_TYPE_DGNUNDERLAY = 623] = "DWG_TYPE_DGNUNDERLAY", C[C.DWG_TYPE_DICTIONARYVAR = 624] = "DWG_TYPE_DICTIONARYVAR", C[C.DWG_TYPE_DICTIONARYWDFLT = 625] = "DWG_TYPE_DICTIONARYWDFLT", C[C.DWG_TYPE_DIMASSOC = 626] = "DWG_TYPE_DIMASSOC", C[C.DWG_TYPE_DMDIMOBJECTCONTEXTDATA = 627] = "DWG_TYPE_DMDIMOBJECTCONTEXTDATA", C[C.DWG_TYPE_DWFDEFINITION = 628] = "DWG_TYPE_DWFDEFINITION", C[C.DWG_TYPE_DWFUNDERLAY = 629] = "DWG_TYPE_DWFUNDERLAY", C[C.DWG_TYPE_DYNAMICBLOCKPROXYNODE = 630] = "DWG_TYPE_DYNAMICBLOCKPROXYNODE", C[C.DWG_TYPE_DYNAMICBLOCKPURGEPREVENTER = 631] = "DWG_TYPE_DYNAMICBLOCKPURGEPREVENTER", C[C.DWG_TYPE_EVALUATION_GRAPH = 632] = "DWG_TYPE_EVALUATION_GRAPH", C[C.DWG_TYPE_EXTRUDEDSURFACE = 633] = "DWG_TYPE_EXTRUDEDSURFACE", C[C.DWG_TYPE_FCFOBJECTCONTEXTDATA = 634] = "DWG_TYPE_FCFOBJECTCONTEXTDATA", C[C.DWG_TYPE_FIELD = 635] = "DWG_TYPE_FIELD", C[C.DWG_TYPE_FIELDLIST = 636] = "DWG_TYPE_FIELDLIST", C[C.DWG_TYPE_FLIPPARAMETERENTITY = 637] = "DWG_TYPE_FLIPPARAMETERENTITY", C[C.DWG_TYPE_FLIPACTIONENTITY = 638] = "DWG_TYPE_FLIPACTIONENTITY", C[C.DWG_TYPE_GEODATA = 639] = "DWG_TYPE_GEODATA", C[C.DWG_TYPE_GEOMAPIMAGE = 640] = "DWG_TYPE_GEOMAPIMAGE", C[C.DWG_TYPE_GEOPOSITIONMARKER = 641] = "DWG_TYPE_GEOPOSITIONMARKER", C[C.DWG_TYPE_GRADIENT_BACKGROUND = 642] = "DWG_TYPE_GRADIENT_BACKGROUND", C[C.DWG_TYPE_GROUND_PLANE_BACKGROUND = 643] = "DWG_TYPE_GROUND_PLANE_BACKGROUND", C[C.DWG_TYPE_HELIX = 644] = "DWG_TYPE_HELIX", C[C.DWG_TYPE_IBL_BACKGROUND = 645] = "DWG_TYPE_IBL_BACKGROUND", C[C.DWG_TYPE_IDBUFFER = 646] = "DWG_TYPE_IDBUFFER", C[C.DWG_TYPE_IMAGE = 647] = "DWG_TYPE_IMAGE", C[C.DWG_TYPE_IMAGEDEF = 648] = "DWG_TYPE_IMAGEDEF", C[C.DWG_TYPE_IMAGEDEF_REACTOR = 649] = "DWG_TYPE_IMAGEDEF_REACTOR", C[C.DWG_TYPE_IMAGE_BACKGROUND = 650] = "DWG_TYPE_IMAGE_BACKGROUND", C[C.DWG_TYPE_INDEX = 651] = "DWG_TYPE_INDEX", C[C.DWG_TYPE_LARGE_RADIAL_DIMENSION = 652] = "DWG_TYPE_LARGE_RADIAL_DIMENSION", C[C.DWG_TYPE_LAYERFILTER = 653] = "DWG_TYPE_LAYERFILTER", C[C.DWG_TYPE_LAYER_INDEX = 654] = "DWG_TYPE_LAYER_INDEX", C[C.DWG_TYPE_LAYOUTPRINTCONFIG = 655] = "DWG_TYPE_LAYOUTPRINTCONFIG", C[C.DWG_TYPE_LEADEROBJECTCONTEXTDATA = 656] = "DWG_TYPE_LEADEROBJECTCONTEXTDATA", C[C.DWG_TYPE_LIGHT = 657] = "DWG_TYPE_LIGHT", C[C.DWG_TYPE_LIGHTLIST = 658] = "DWG_TYPE_LIGHTLIST", C[C.DWG_TYPE_LINEARPARAMETERENTITY = 659] = "DWG_TYPE_LINEARPARAMETERENTITY", C[C.DWG_TYPE_LOFTEDSURFACE = 660] = "DWG_TYPE_LOFTEDSURFACE", C[C.DWG_TYPE_MATERIAL = 661] = "DWG_TYPE_MATERIAL", C[C.DWG_TYPE_MENTALRAYRENDERSETTINGS = 662] = "DWG_TYPE_MENTALRAYRENDERSETTINGS", C[C.DWG_TYPE_MESH = 663] = "DWG_TYPE_MESH", C[C.DWG_TYPE_MLEADEROBJECTCONTEXTDATA = 664] = "DWG_TYPE_MLEADEROBJECTCONTEXTDATA", C[C.DWG_TYPE_MLEADERSTYLE = 665] = "DWG_TYPE_MLEADERSTYLE", C[C.DWG_TYPE_MOVEACTIONENTITY = 666] = "DWG_TYPE_MOVEACTIONENTITY", C[C.DWG_TYPE_MOTIONPATH = 667] = "DWG_TYPE_MOTIONPATH", C[C.DWG_TYPE_MPOLYGON = 668] = "DWG_TYPE_MPOLYGON", C[C.DWG_TYPE_MTEXTATTRIBUTEOBJECTCONTEXTDATA = 669] = "DWG_TYPE_MTEXTATTRIBUTEOBJECTCONTEXTDATA", C[C.DWG_TYPE_MTEXTOBJECTCONTEXTDATA = 670] = "DWG_TYPE_MTEXTOBJECTCONTEXTDATA", C[C.DWG_TYPE_MULTILEADER = 671] = "DWG_TYPE_MULTILEADER", C[C.DWG_TYPE_NAVISWORKSMODEL = 672] = "DWG_TYPE_NAVISWORKSMODEL", C[C.DWG_TYPE_NAVISWORKSMODELDEF = 673] = "DWG_TYPE_NAVISWORKSMODELDEF", C[C.DWG_TYPE_NPOCOLLECTION = 674] = "DWG_TYPE_NPOCOLLECTION", C[C.DWG_TYPE_NURBSURFACE = 675] = "DWG_TYPE_NURBSURFACE", C[C.DWG_TYPE_OBJECT_PTR = 676] = "DWG_TYPE_OBJECT_PTR", C[C.DWG_TYPE_ORDDIMOBJECTCONTEXTDATA = 677] = "DWG_TYPE_ORDDIMOBJECTCONTEXTDATA", C[C.DWG_TYPE_PARTIAL_VIEWING_INDEX = 678] = "DWG_TYPE_PARTIAL_VIEWING_INDEX", C[C.DWG_TYPE_PDFDEFINITION = 679] = "DWG_TYPE_PDFDEFINITION", C[C.DWG_TYPE_PDFUNDERLAY = 680] = "DWG_TYPE_PDFUNDERLAY", C[C.DWG_TYPE_PERSUBENTMGR = 681] = "DWG_TYPE_PERSUBENTMGR", C[C.DWG_TYPE_PLANESURFACE = 682] = "DWG_TYPE_PLANESURFACE", C[C.DWG_TYPE_PLOTSETTINGS = 683] = "DWG_TYPE_PLOTSETTINGS", C[C.DWG_TYPE_POINTCLOUD = 684] = "DWG_TYPE_POINTCLOUD", C[C.DWG_TYPE_POINTCLOUDCOLORMAP = 685] = "DWG_TYPE_POINTCLOUDCOLORMAP", C[C.DWG_TYPE_POINTCLOUDDEF = 686] = "DWG_TYPE_POINTCLOUDDEF", C[C.DWG_TYPE_POINTCLOUDDEFEX = 687] = "DWG_TYPE_POINTCLOUDDEFEX", C[C.DWG_TYPE_POINTCLOUDDEF_REACTOR = 688] = "DWG_TYPE_POINTCLOUDDEF_REACTOR", C[C.DWG_TYPE_POINTCLOUDDEF_REACTOR_EX = 689] = "DWG_TYPE_POINTCLOUDDEF_REACTOR_EX", C[C.DWG_TYPE_POINTCLOUDEX = 690] = "DWG_TYPE_POINTCLOUDEX", C[C.DWG_TYPE_POINTPARAMETERENTITY = 691] = "DWG_TYPE_POINTPARAMETERENTITY", C[C.DWG_TYPE_POINTPATH = 692] = "DWG_TYPE_POINTPATH", C[C.DWG_TYPE_POLARGRIPENTITY = 693] = "DWG_TYPE_POLARGRIPENTITY", C[C.DWG_TYPE_RADIMLGOBJECTCONTEXTDATA = 694] = "DWG_TYPE_RADIMLGOBJECTCONTEXTDATA", C[C.DWG_TYPE_RADIMOBJECTCONTEXTDATA = 695] = "DWG_TYPE_RADIMOBJECTCONTEXTDATA", C[C.DWG_TYPE_RAPIDRTRENDERSETTINGS = 696] = "DWG_TYPE_RAPIDRTRENDERSETTINGS", C[C.DWG_TYPE_RASTERVARIABLES = 697] = "DWG_TYPE_RASTERVARIABLES", C[C.DWG_TYPE_RENDERENTRY = 698] = "DWG_TYPE_RENDERENTRY", C[C.DWG_TYPE_RENDERENVIRONMENT = 699] = "DWG_TYPE_RENDERENVIRONMENT", C[C.DWG_TYPE_RENDERGLOBAL = 700] = "DWG_TYPE_RENDERGLOBAL", C[C.DWG_TYPE_RENDERSETTINGS = 701] = "DWG_TYPE_RENDERSETTINGS", C[C.DWG_TYPE_REVOLVEDSURFACE = 702] = "DWG_TYPE_REVOLVEDSURFACE", C[C.DWG_TYPE_ROTATIONPARAMETERENTITY = 703] = "DWG_TYPE_ROTATIONPARAMETERENTITY", C[C.DWG_TYPE_ROTATEACTIONENTITY = 704] = "DWG_TYPE_ROTATEACTIONENTITY", C[C.DWG_TYPE_RTEXT = 705] = "DWG_TYPE_RTEXT", C[C.DWG_TYPE_SCALE = 706] = "DWG_TYPE_SCALE", C[C.DWG_TYPE_SCALEACTIONENTITY = 707] = "DWG_TYPE_SCALEACTIONENTITY", C[C.DWG_TYPE_SECTIONOBJECT = 708] = "DWG_TYPE_SECTIONOBJECT", C[C.DWG_TYPE_SECTIONVIEWSTYLE = 709] = "DWG_TYPE_SECTIONVIEWSTYLE", C[C.DWG_TYPE_SECTION_MANAGER = 710] = "DWG_TYPE_SECTION_MANAGER", C[C.DWG_TYPE_SECTION_SETTINGS = 711] = "DWG_TYPE_SECTION_SETTINGS", C[C.DWG_TYPE_SKYLIGHT_BACKGROUND = 712] = "DWG_TYPE_SKYLIGHT_BACKGROUND", C[C.DWG_TYPE_SOLID_BACKGROUND = 713] = "DWG_TYPE_SOLID_BACKGROUND", C[C.DWG_TYPE_SORTENTSTABLE = 714] = "DWG_TYPE_SORTENTSTABLE", C[C.DWG_TYPE_SPATIAL_FILTER = 715] = "DWG_TYPE_SPATIAL_FILTER", C[C.DWG_TYPE_SPATIAL_INDEX = 716] = "DWG_TYPE_SPATIAL_INDEX", C[C.DWG_TYPE_STRETCHACTIONENTITY = 717] = "DWG_TYPE_STRETCHACTIONENTITY", C[C.DWG_TYPE_SUN = 718] = "DWG_TYPE_SUN", C[C.DWG_TYPE_SUNSTUDY = 719] = "DWG_TYPE_SUNSTUDY", C[C.DWG_TYPE_SWEPTSURFACE = 720] = "DWG_TYPE_SWEPTSURFACE", C[C.DWG_TYPE_TABLE = 721] = "DWG_TYPE_TABLE", C[C.DWG_TYPE_TABLECONTENT = 722] = "DWG_TYPE_TABLECONTENT", C[C.DWG_TYPE_TABLEGEOMETRY = 723] = "DWG_TYPE_TABLEGEOMETRY", C[C.DWG_TYPE_TABLESTYLE = 724] = "DWG_TYPE_TABLESTYLE", C[C.DWG_TYPE_TEXTOBJECTCONTEXTDATA = 725] = "DWG_TYPE_TEXTOBJECTCONTEXTDATA", C[C.DWG_TYPE_TVDEVICEPROPERTIES = 726] = "DWG_TYPE_TVDEVICEPROPERTIES", C[C.DWG_TYPE_VISIBILITYGRIPENTITY = 727] = "DWG_TYPE_VISIBILITYGRIPENTITY", C[C.DWG_TYPE_VISIBILITYPARAMETERENTITY = 728] = "DWG_TYPE_VISIBILITYPARAMETERENTITY", C[C.DWG_TYPE_VISUALSTYLE = 729] = "DWG_TYPE_VISUALSTYLE", C[C.DWG_TYPE_WIPEOUT = 730] = "DWG_TYPE_WIPEOUT", C[C.DWG_TYPE_WIPEOUTVARIABLES = 731] = "DWG_TYPE_WIPEOUTVARIABLES", C[C.DWG_TYPE_XREFPANELOBJECT = 732] = "DWG_TYPE_XREFPANELOBJECT", C[C.DWG_TYPE_XYPARAMETERENTITY = 733] = "DWG_TYPE_XYPARAMETERENTITY", C[C.DWG_TYPE_BREAKDATA = 734] = "DWG_TYPE_BREAKDATA", C[C.DWG_TYPE_BREAKPOINTREF = 735] = "DWG_TYPE_BREAKPOINTREF", C[C.DWG_TYPE_FLIPGRIPENTITY = 736] = "DWG_TYPE_FLIPGRIPENTITY", C[C.DWG_TYPE_LINEARGRIPENTITY = 737] = "DWG_TYPE_LINEARGRIPENTITY", C[C.DWG_TYPE_ROTATIONGRIPENTITY = 738] = "DWG_TYPE_ROTATIONGRIPENTITY", C[C.DWG_TYPE_XYGRIPENTITY = 739] = "DWG_TYPE_XYGRIPENTITY", C[C.DWG_TYPE__3DLINE = 740] = "DWG_TYPE__3DLINE", C[C.DWG_TYPE_REPEAT = 741] = "DWG_TYPE_REPEAT", C[C.DWG_TYPE_ENDREP = 742] = "DWG_TYPE_ENDREP", C[C.DWG_TYPE_JUMP = 743] = "DWG_TYPE_JUMP", C[C.DWG_TYPE_LOAD = 744] = "DWG_TYPE_LOAD", C[C.DWG_TYPE_FREED = 65533] = "DWG_TYPE_FREED", C[C.DWG_TYPE_UNKNOWN_ENT = 65534] = "DWG_TYPE_UNKNOWN_ENT", C[C.DWG_TYPE_UNKNOWN_OBJ = 65535] = "DWG_TYPE_UNKNOWN_OBJ", C))(P || {});
Object.fromEntries(
  Object.entries(P).map(([C, A]) => [A, C])
);
var sQ = /* @__PURE__ */ ((C) => (C[C.DWG = 0] = "DWG", C[C.DXF = 1] = "DXF", C))(sQ || {}), xg = /* @__PURE__ */ ((C) => (C[C.Line = 1] = "Line", C[C.CircularArc = 2] = "CircularArc", C[C.EllipticArc = 3] = "EllipticArc", C[C.Spline = 4] = "Spline", C))(xg || {}), Gg = /* @__PURE__ */ ((C) => (C[C.ByLayer = 192] = "ByLayer", C[C.ByBlock = 193] = "ByBlock", C[C.Entities = 194] = "Entities", C[C.TrueColor = 195] = "TrueColor", C[C.ForegroundColor = 197] = "ForegroundColor", C[C.None = 200] = "None", C))(Gg || {});
const $Q = 192, AB = 193, $C = 194, RQ = 195, gB = 200;
function EB(C) {
  if (C == null) return;
  const A = C.method, E = C.method != null && A !== 0 ? A : C.rgb >>> 24 & 255, Q = C.index;
  if (C.rgb != null && E >= $Q && E <= gB && (C.rgb >>> 24 & 255) === E)
    return C.rgb >> 0;
  if (E === Gg.ByLayer || Q === 256)
    return $Q << 24 >> 0;
  if (E === Gg.ByBlock || Q === 0)
    return AB << 24 >> 0;
  if (E === Gg.None)
    return gB << 24 >> 0;
  if (E === Gg.TrueColor) {
    const w = C.rgb != null ? C.rgb & 16777215 : void 0;
    if (w != null)
      return ($C << 24 | w) >> 0;
  }
  return E === Gg.ForegroundColor ? (RQ << 24 | 7) >> 0 : E === Gg.Entities && Q > 0 && Q < 256 || Q > 0 && Q < 256 ? (RQ << 24 | Q & 255) >> 0 : AB << 24 >> 0;
}
const AI = "*MODEL_SPACE", gI = "*PAPER_SPACE", DB = (C) => C && C.toUpperCase() == AI, QI = (C) => C && C.toUpperCase().startsWith(gI), HA = (C) => C.toString(16).toUpperCase(), fg = (C) => {
  const A = new Array(C.length);
  for (let E = 0; E < C.length; E++)
    A[E] = C[E].toString(16).toUpperCase().padStart(2, "0");
  return A.join("");
}, BI = (C) => {
  if (!C || C.length < 98)
    return null;
  const A = new DataView(C.buffer, C.byteOffset, C.byteLength), E = (o) => ({
    x: A.getFloat64(o, !0),
    y: A.getFloat64(o + 8, !0),
    z: A.getFloat64(o + 16, !0)
  }), Q = E(2), w = E(50);
  return [Q.x, Q.y, Q.z, w.x, w.y, w.z].every(Number.isFinite) ? { upperLeft: Q, lowerRight: w } : null;
};
class CI {
  constructor(A) {
    EA(this, "libredwg"), EA(this, "layers", /* @__PURE__ */ new Map()), EA(this, "ltypes", /* @__PURE__ */ new Map()), EA(this, "classes", []), EA(this, "unknownEntityCount"), this.libredwg = A, this.unknownEntityCount = 0;
  }
  prepare(A, E = !1) {
    (E || this.layers.size == 0) && (this.layers.clear(), A.tables.LAYER.entries.forEach((Q) => {
      this.layers.set(Q.handle, Q.name);
    })), (E || this.ltypes.size == 0) && (this.ltypes.clear(), A.tables.LTYPE.entries.forEach((Q) => {
      this.ltypes.set(Q.handle, Q.name);
    })), this.classes = A.classes, this.unknownEntityCount = 0;
  }
  setClasses(A) {
    this.classes = A;
  }
  clear() {
    this.layers.clear(), this.ltypes.clear(), this.classes = [], this.unknownEntityCount = 0;
  }
  convert(A) {
    const E = this.libredwg, Q = E.dwg_object_to_entity(A), w = E.dwg_object_to_entity_tio(A);
    if (Q && w) {
      const o = this.getCommonAttrs(Q), N = E.dwg_object_get_fixedtype(A);
      if (N == P.DWG_TYPE_3DFACE)
        return this.convert3dFace(w, o);
      if (N == P.DWG_TYPE_3DSOLID)
        return this.convert3dSolid(w, o);
      if (N == P.DWG_TYPE_ARC)
        return this.convertArc(w, o);
      if (N == P.DWG_TYPE_ATTDEF)
        return this.convertAttdef(w, o);
      if (N == P.DWG_TYPE_CIRCLE)
        return this.convertCircle(w, o);
      if (N == P.DWG_TYPE_DIMENSION_ALIGNED || N == P.DWG_TYPE_DIMENSION_LINEAR)
        return this.convertAlignedDimension(w, o);
      if (N == P.DWG_TYPE_DIMENSION_ANG3PT)
        return this.convert3PointAngularDimension(w, o);
      if (N == P.DWG_TYPE_DIMENSION_ANG2LN)
        return this.convert2LineAngularDimension(w, o);
      if (N == P.DWG_TYPE_DIMENSION_DIAMETER)
        return this.convertDiameterDimension(w, o);
      if (N == P.DWG_TYPE_DIMENSION_ORDINATE)
        return this.convertOrdinateDimension(w, o);
      if (N == P.DWG_TYPE_DIMENSION_RADIUS)
        return this.convertRadiusDimension(w, o);
      if (N == P.DWG_TYPE_ELLIPSE)
        return this.convertEllise(w, o);
      if (N == P.DWG_TYPE_HATCH)
        return this.convertHatch(w, o);
      if (N == P.DWG_TYPE_IMAGE)
        return this.convertImage(w, o);
      if (N == P.DWG_TYPE_INSERT)
        return this.convertInsert(w, o);
      if (N == P.DWG_TYPE_LEADER)
        return this.convertLeader(w, o);
      if (N == P.DWG_TYPE_LINE)
        return this.convertLine(w, o);
      if (N == P.DWG_TYPE_LWPOLYLINE)
        return this.convertLWPolyline(w, o);
      if (N == P.DWG_TYPE_MLINE)
        return this.convertMLine(w, o);
      if (N == P.DWG_TYPE_MULTILEADER)
        return this.convertMultiLeader(w, o);
      if (N == P.DWG_TYPE_MTEXT)
        return this.convertMText(w, o);
      if (N == P.DWG_TYPE_OLE2FRAME)
        return this.convertOle2Frame(w, o);
      if (N == P.DWG_TYPE_OLEFRAME)
        return this.convertOleFrame(w, o);
      if (N == P.DWG_TYPE_POINT)
        return this.convertPoint(w, o);
      if (N == P.DWG_TYPE_POLYLINE_2D)
        return this.convertPolyline2d(w, o, A);
      if (N == P.DWG_TYPE_POLYLINE_3D)
        return this.convertPolyline3d(w, o, A);
      if (N == P.DWG_TYPE_PROXY_ENTITY)
        return this.convertProxyEntity(w, o, A);
      if (N == P.DWG_TYPE_RAY)
        return this.convertRay(w, o);
      if (N == P.DWG_TYPE_SECTIONOBJECT)
        return this.convertSection(w, o);
      if (N == P.DWG_TYPE_SHAPE)
        return this.convertShape(w, o);
      if (N == P.DWG_TYPE_SOLID)
        return this.convertSolid(w, o);
      if (N == P.DWG_TYPE_SPLINE)
        return this.convertSpline(w, o);
      if (N == P.DWG_TYPE_TABLE)
        return this.convertTable(w, o);
      if (N == P.DWG_TYPE_TEXT)
        return this.convertText(w, o);
      if (N == P.DWG_TYPE_TOLERANCE)
        return this.convertTolerance(w, o);
      if (N == P.DWG_TYPE_VIEWPORT)
        return this.convertViewport(w, o);
      if (N == P.DWG_TYPE_WIPEOUT)
        return this.convertWipeout(w, o);
      if (N == P.DWG_TYPE_XLINE)
        return this.convertXline(w, o);
      N === P.DWG_TYPE_UNKNOWN_ENT && this.unknownEntityCount++;
    }
  }
  convert3dFace(A, E) {
    const Q = this.libredwg, w = Q.dwg_dynapi_entity_data(A, "corner1"), o = Q.dwg_dynapi_entity_data(A, "corner2"), N = Q.dwg_dynapi_entity_data(A, "corner3"), k = Q.dwg_dynapi_entity_data(A, "corner4"), i = Q.dwg_dynapi_entity_data(A, "invis_flags");
    return {
      type: "3DFACE",
      ...E,
      corner1: w,
      corner2: o,
      corner3: N,
      corner4: k,
      flag: i
    };
  }
  convert3dSolid(A, E) {
    const Q = this.libredwg, w = Q.dwg_dynapi_entity_data(A, "version"), o = Q.dwg_dynapi_entity_data(A, "acis_empty"), N = Q.dwg_dynapi_entity_data(A, "acis_data"), k = Q.dwg_dynapi_entity_data(
      A,
      "has_revision_guid"
    ), i = Q.dwg_dynapi_entity_data(A, "history_id"), L = Q.dwg_ref_get_id(i), U = {
      type: "3DSOLID",
      subclassMarker: "AcDb3dSolid",
      ...E
    };
    if (w && (U.version = w), U.satCache = o, N && (U.data = N), k) {
      const J = Q.dwg_dynapi_entity_field_offset(A, "revision_guid");
      if (J >= 0) {
        const y = Q.UTF8ToString(A + J, 38);
        y && (U.guid = y);
      }
    }
    return L && (U.historyObjectSoftId = L), U;
  }
  convertArc(A, E) {
    const Q = this.libredwg, w = Q.dwg_dynapi_entity_data(A, "center"), o = Q.dwg_dynapi_entity_data(A, "radius"), N = Q.dwg_dynapi_entity_data(A, "thickness"), k = Q.dwg_dynapi_entity_data(A, "extrusion"), i = Q.dwg_dynapi_entity_data(A, "start_angle"), L = Q.dwg_dynapi_entity_data(A, "end_angle");
    return {
      type: "ARC",
      ...E,
      thickness: N,
      center: w,
      radius: o,
      startAngle: i,
      endAngle: L,
      extrusionDirection: k
    };
  }
  convertEmbeddedMText(A, E) {
    const Q = this.libredwg, w = Q.dwg_dynapi_subclass_data(A, E, "attachment"), o = Q.dwg_dynapi_subclass_data(A, E, "ins_pt"), N = Q.dwg_dynapi_subclass_data(A, E, "x_axis_dir"), k = Q.dwg_dynapi_subclass_data(A, E, "rect_height"), i = Q.dwg_dynapi_subclass_data(A, E, "rect_width"), L = Q.dwg_dynapi_subclass_data(A, E, "extents_height"), U = Q.dwg_dynapi_subclass_data(A, E, "extents_width");
    return {
      insertionPoint: o,
      rectHeight: k,
      rectWidth: i,
      extentsHeight: L,
      extentsWidth: U,
      attachmentPoint: w,
      direction: N
      // columnType: columnType,
      // columnFlowReversed: columnFlowReversed,
      // columnAutoHeight: columnAutoHeight,
      // columnWidth: columnWidth,
      // columnGutter: columnGutter,
      // columnHeightCount: columnHeightCount,
      // columnHeights: columnHeights
    };
  }
  convertAttdef(A, E) {
    const Q = this.libredwg, w = Q.dwg_dynapi_entity_data(A, "default_value"), o = this.convertTextBase(A);
    o.text = w;
    const N = Q.dwg_dynapi_entity_data(A, "prompt"), k = Q.dwg_dynapi_entity_data(A, "tag"), i = Q.dwg_dynapi_entity_data(A, "flags"), L = Q.dwg_dynapi_entity_data(A, "field_length"), U = Q.dwg_dynapi_entity_data(A, "lock_position_flag"), J = Q.dwg_dynapi_entity_data(A, "keep_duplicate_records"), y = Q.dwg_dynapi_entity_data(A, "is_really_locked"), H = Q.dwg_dynapi_entity_data(A, "mtext_type"), S = Q.dwg_dynapi_entity_data(A, "alignment_pt");
    return {
      type: "ATTDEF",
      ...E,
      text: this.convertTextBase(A),
      prompt: N,
      tag: k,
      flags: i,
      fieldLength: L,
      lockPositionFlag: U > 0,
      duplicateRecordCloningFlag: J > 0,
      mtextFlag: H,
      isReallyLocked: y > 0,
      alignmentPoint: S,
      annotationScale: 1,
      // TODO: Set the correct value
      attrTag: "",
      // TODO: Set the correct value
      mtext: this.convertEmbeddedMText(A, "ATTDEF_mtext")
    };
  }
  convertAttrib(A, E) {
    const Q = this.libredwg, w = this.convertTextBase(A), o = Q.dwg_dynapi_entity_data(A, "tag"), N = Q.dwg_dynapi_entity_data(A, "flags"), k = Q.dwg_dynapi_entity_data(A, "field_length"), i = Q.dwg_dynapi_entity_data(A, "lock_position_flag"), L = Q.dwg_dynapi_entity_data(A, "keep_duplicate_records"), U = Q.dwg_dynapi_entity_data(A, "mtext_type"), J = Q.dwg_dynapi_entity_data(A, "is_really_locked"), y = Q.dwg_dynapi_entity_data(A, "alignment_pt");
    return {
      type: "ATTRIB",
      ...E,
      text: w,
      tag: o,
      flags: N,
      fieldLength: k,
      lockPositionFlag: !!i,
      duplicateRecordCloningFlag: !!L,
      mtextFlag: U,
      isReallyLocked: !!J,
      numberOfSecondaryAttrs: 0,
      // TODO: libredwg doesn't support it yet.
      secondaryAttrsHardId: "0",
      // TODO: libredwg doesn't support it yet.
      alignmentPoint: { ...y, z: 0 },
      annotationScale: 1,
      // TODO: Set the correct value
      attrTag: "",
      // TODO: Set the correct value
      mtext: this.convertEmbeddedMText(A, "ATTDEF_mtext")
    };
  }
  convertCircle(A, E) {
    const Q = this.libredwg, w = Q.dwg_dynapi_entity_data(A, "center"), o = Q.dwg_dynapi_entity_data(A, "radius"), N = Q.dwg_dynapi_entity_data(A, "thickness"), k = Q.dwg_dynapi_entity_data(A, "extrusion");
    return {
      type: "CIRCLE",
      ...E,
      thickness: N,
      center: w,
      radius: o,
      extrusionDirection: k
    };
  }
  convertAlignedDimension(A, E) {
    const Q = this.libredwg, w = this.getDimensionCommonAttrs(A), o = Q.dwg_dynapi_entity_data(A, "clone_ins_pt"), N = Q.dwg_dynapi_entity_data(A, "xline1_pt"), k = Q.dwg_dynapi_entity_data(A, "xline2_pt"), i = Q.dwg_dynapi_entity_data(A, "ins_rotation"), L = Q.dwg_dynapi_entity_data(A, "oblique_angle");
    return {
      subclassMarker: "AcDbAlignedDimension",
      ...E,
      ...w,
      insertionPoint: o,
      subDefinitionPoint1: N,
      subDefinitionPoint2: k,
      rotationAngle: i ?? 0,
      obliqueAngle: L
    };
  }
  convert3PointAngularDimension(A, E) {
    const Q = this.libredwg, w = this.getDimensionCommonAttrs(A), o = Q.dwg_dynapi_entity_data(A, "xline1_pt"), N = Q.dwg_dynapi_entity_data(A, "xline2_pt"), k = Q.dwg_dynapi_entity_data(A, "center_pt"), i = Q.dwg_dynapi_entity_data(A, "xline2end_pt");
    return {
      subclassMarker: "AcDb3PointAngularDimension",
      ...E,
      ...w,
      subDefinitionPoint1: o,
      subDefinitionPoint2: N,
      centerPoint: k,
      arcPoint: i
    };
  }
  convert2LineAngularDimension(A, E) {
    const Q = this.libredwg, w = this.getDimensionCommonAttrs(A), o = Q.dwg_dynapi_entity_data(A, "xline1start_pt"), N = Q.dwg_dynapi_entity_data(A, "xline1end_pt"), k = Q.dwg_dynapi_entity_data(A, "xline2start_pt"), i = Q.dwg_dynapi_entity_data(A, "xline2end_pt"), L = Q.dwg_dynapi_entity_data(A, "def_pt");
    return i && (w.definitionPoint = i), {
      subclassMarker: "AcDb2LineAngularDimension",
      ...E,
      ...w,
      subDefinitionPoint1: o ?? N ?? L ?? i,
      subDefinitionPoint2: k ?? i ?? L ?? N,
      centerPoint: L ?? k ?? N ?? i,
      arcPoint: i ?? w.definitionPoint
    };
  }
  convertDiameterDimension(A, E) {
    const Q = this.libredwg, w = this.getDimensionCommonAttrs(A), o = Q.dwg_dynapi_entity_data(A, "first_arc_pt"), N = Q.dwg_dynapi_entity_data(A, "leader_len");
    return {
      subclassMarker: "AcDbDiametricDimension",
      ...E,
      ...w,
      centerPoint: o,
      leaderLength: N
    };
  }
  convertOrdinateDimension(A, E) {
    const Q = this.libredwg, w = this.getDimensionCommonAttrs(A), o = Q.dwg_dynapi_entity_data(A, "feature_location_pt"), N = Q.dwg_dynapi_entity_data(A, "leader_endpt");
    return {
      subclassMarker: "AcDbOrdinateDimension",
      ...E,
      ...w,
      subDefinitionPoint1: o,
      subDefinitionPoint2: N
    };
  }
  convertRadiusDimension(A, E) {
    const Q = this.libredwg, w = this.getDimensionCommonAttrs(A), o = Q.dwg_dynapi_entity_data(A, "first_arc_pt"), N = Q.dwg_dynapi_entity_data(A, "leader_len");
    return {
      subclassMarker: "AcDbRadialDimension",
      ...E,
      ...w,
      centerPoint: o,
      leaderLength: N
    };
  }
  convertEllise(A, E) {
    const Q = this.libredwg, w = Q.dwg_dynapi_entity_data(A, "center"), o = Q.dwg_dynapi_entity_data(A, "sm_axis"), N = Q.dwg_dynapi_entity_data(A, "extrusion"), k = Q.dwg_dynapi_entity_data(A, "axis_ratio"), i = Q.dwg_dynapi_entity_data(A, "start_angle"), L = Q.dwg_dynapi_entity_data(A, "end_angle");
    return {
      type: "ELLIPSE",
      ...E,
      center: w,
      majorAxisEndPoint: o,
      extrusionDirection: N,
      axisRatio: k,
      startAngle: i,
      endAngle: L
    };
  }
  convertHatch(A, E) {
    const Q = this.libredwg, w = Q.dwg_dynapi_entity_data(A, "extrusion"), o = Q.dwg_dynapi_entity_data(A, "name"), N = Q.dwg_dynapi_entity_data(A, "is_solid_fill"), k = Q.dwg_dynapi_entity_data(A, "is_associative"), i = Q.dwg_dynapi_entity_data(A, "num_paths"), L = Q.dwg_dynapi_entity_data(A, "paths"), U = Q.dwg_ptr_to_hatch_path_array(
      L,
      i
    ), J = Q.dwg_dynapi_entity_data(A, "style"), y = Q.dwg_dynapi_entity_data(A, "pattern_type"), H = Q.dwg_dynapi_entity_data(A, "angle"), S = Q.dwg_dynapi_entity_data(A, "scale_spacing"), M = Q.dwg_dynapi_entity_data(A, "num_deflines"), s = Q.dwg_dynapi_entity_data(A, "deflines"), t = Q.dwg_ptr_to_hatch_defline_array(
      s,
      M
    ), Z = Q.dwg_dynapi_entity_data(A, "pixel_size"), d = Q.dwg_dynapi_entity_data(A, "num_seeds"), b = Q.dwg_dynapi_entity_data(A, "seeds"), x = Q.dwg_ptr_to_point2d_array(
      b,
      d
    ), r = {
      ...E,
      // elevationPoint: DwgPoint3D
      extrusionDirection: w,
      patternName: o,
      solidFill: N ? UQ.SolidFill : UQ.PatternFill,
      // patternFillColor: number
      associativity: k ? yQ.Associative : yQ.NonAssociative,
      numberOfBoundaryPaths: i,
      boundaryPaths: this.convertHatchBoundaryPaths(U),
      hatchStyle: J,
      patternType: y,
      patternAngle: H,
      patternScale: S,
      numberOfDefinitionLines: M,
      definitionLines: t.map((AA) => ({
        angle: AA.angle,
        base: AA.pt0,
        offset: AA.offset,
        numberOfDashLengths: AA.dashes.length,
        dashLengths: AA.dashes
      })),
      pixelSize: Z,
      numberOfSeedPoints: d,
      // offsetVector?: DwgPoint3D
      seedPoints: x
      // gradientFlag?: DwgHatchGradientFlag
    };
    if (Q.dwg_dynapi_entity_data(A, "is_gradient_fill") > 0) {
      const AA = Q.dwg_dynapi_entity_data(A, "gradient_name"), FA = Q.dwg_dynapi_entity_data(A, "gradient_angle"), u = Q.dwg_dynapi_entity_data(A, "gradient_shift"), NA = Q.dwg_dynapi_entity_data(A, "gradient_tint"), YA = Q.dwg_dynapi_entity_data(A, "single_color_gradient"), kA = Q.dwg_dynapi_entity_data(A, "colors"), sA = Q.dwg_ptr_to_hatch_gradient_color_array(kA, YA == 1 ? 1 : 2);
      return {
        type: "HATCH",
        ...r,
        gradientFlag: BB.Gradient,
        gradientColorFlag: YA == 1 ? HQ.OneColor : HQ.TwoColor,
        gradientName: AA,
        gradientRotation: FA,
        gradientDefinition: u,
        colorTint: NA,
        gradientColors: sA
      };
    } else
      return {
        type: "HATCH",
        ...r
      };
  }
  convertHatchBoundaryPaths(A) {
    return A.filter((Q) => Q.num_segs_or_paths > 0).map((Q) => {
      const w = {
        boundaryPathTypeFlag: Q.flag
      };
      if (Q.flag & 2)
        return {
          ...w,
          hasBulge: Q.bulges_present,
          isClosed: Q.closed,
          numberOfVertices: Q.num_segs_or_paths,
          vertices: Q.polyline_paths.map((o) => ({
            x: o.point.x,
            y: o.point.y,
            bulge: o.bulge
          }))
        };
      {
        const o = Q.segs.map((N) => {
          if (N.curve_type == xg.Line)
            return {
              type: bg.Line,
              start: N.first_endpoint,
              end: N.second_endpoint
            };
          if (N.curve_type == xg.CircularArc)
            return {
              type: bg.Circular,
              center: N.center,
              radius: N.radius,
              startAngle: N.start_angle,
              endAngle: N.end_angle,
              isCCW: N.is_ccw
            };
          if (N.curve_type == xg.EllipticArc)
            return {
              type: bg.Elliptic,
              center: N.center,
              end: N.endpoint,
              lengthOfMinorAxis: N.minor_major_ratio,
              startAngle: N.start_angle,
              endAngle: N.end_angle,
              isCCW: N.is_ccw
            };
          if (N.curve_type == xg.Spline)
            return {
              type: bg.Spline,
              degree: N.degree,
              isRational: N.is_rational,
              isPeriodic: N.is_periodic,
              numberOfKnots: N.num_knots,
              numberOfControlPoints: N.num_control_points,
              knots: N.knots,
              controlPoints: N.control_points,
              numberOfFitData: N.num_fitpts,
              fitDatum: N.fitpts,
              startTangent: N.start_tangent,
              endTangent: N.end_tangent
            };
        });
        return {
          ...w,
          numberOfEdges: Q.num_segs_or_paths,
          edges: o
        };
      }
    });
  }
  convertImage(A, E) {
    const Q = this.libredwg, w = Q.dwg_dynapi_entity_data(A, "class_version"), o = Q.dwg_dynapi_entity_data(A, "pt0"), N = Q.dwg_dynapi_entity_data(A, "uvec"), k = Q.dwg_dynapi_entity_data(A, "vvec"), i = Q.dwg_dynapi_entity_data(A, "image_size"), L = Q.dwg_dynapi_entity_data(A, "display_props"), U = Q.dwg_dynapi_entity_data(A, "clipping"), J = Q.dwg_dynapi_entity_data(A, "brightness"), y = Q.dwg_dynapi_entity_data(A, "contrast"), H = Q.dwg_dynapi_entity_data(A, "fade"), S = Q.dwg_dynapi_entity_data(A, "clip_mode"), M = Q.dwg_dynapi_entity_data(A, "clip_boundary_type"), s = Q.dwg_dynapi_entity_data(A, "num_clip_verts"), t = Q.dwg_dynapi_entity_data(A, "clip_verts"), Z = Q.dwg_ptr_to_point3d_array(
      t,
      s
    ), d = Q.dwg_dynapi_entity_data(A, "imagedef"), b = Q.dwg_ref_get_id(d) ?? "", x = Q.dwg_dynapi_entity_data(A, "imagedefreactor"), r = Q.dwg_ref_get_id(x) ?? "";
    return {
      type: "IMAGE",
      ...E,
      version: w,
      position: o,
      uPixel: N,
      vPixel: k,
      imageSize: i,
      imageDefHandle: b,
      flags: L,
      clipping: U,
      brightness: J,
      contrast: y,
      fade: H,
      imageDefReactorHandle: r,
      clippingBoundaryType: M,
      countBoundaryPoints: s,
      clippingBoundaryPath: Z,
      clipMode: S
    };
  }
  convertInsert(A, E) {
    const Q = this.libredwg;
    let w = "";
    const o = Q.dwg_dynapi_entity_data(A, "block_header");
    if (o) {
      const s = Q.dwg_ref_get_object(o);
      if (s) {
        const t = Q.dwg_object_to_object_tio(s);
        t && (w = Q.dwg_entity_block_header_get_block(t).name);
      }
    }
    w || (w = Q.dwg_dynapi_entity_data(A, "block_name"));
    const N = Q.dwg_dynapi_entity_data(A, "ins_pt"), k = Q.dwg_dynapi_entity_data(A, "scale"), i = Q.dwg_dynapi_entity_data(A, "rotation"), L = Q.dwg_dynapi_entity_data(A, "num_cols"), U = Q.dwg_dynapi_entity_data(A, "num_rows"), J = Q.dwg_dynapi_entity_data(A, "col_spacing"), y = Q.dwg_dynapi_entity_data(A, "row_spacing"), H = Q.dwg_dynapi_entity_data(A, "extrusion"), S = Q.dwg_entity_insert_get_attribs(A), M = [];
    return S.forEach((s) => {
      const t = Q.dwg_object_to_entity(s), Z = Q.dwg_object_to_entity_tio(s);
      if (t && Z) {
        const d = this.getCommonAttrs(t);
        Q.dwg_object_get_fixedtype(s) == P.DWG_TYPE_ATTRIB && M.push(this.convertAttrib(Z, d));
      }
    }), {
      type: "INSERT",
      ...E,
      name: w,
      insertionPoint: N,
      xScale: k ? k.x : 1,
      yScale: k ? k.y : 1,
      zScale: k ? k.z : 1,
      rotation: i,
      columnCount: L,
      rowCount: U,
      columnSpacing: J,
      rowSpacing: y,
      extrusionDirection: H,
      attribs: M
    };
  }
  convertLeader(A, E) {
    const Q = this.libredwg, w = (() => {
      const ref = Q.dwg_dynapi_entity_data(A, "dimstyle");
      if (!ref || !Q.dwg_ref_get_absref(ref)) return "";
      try { return Q.dwg_ref_get_object_name(ref) || ""; }
      catch { return ""; }
    })(), o = Q.dwg_dynapi_entity_data(A, "arrowhead_on"), N = Q.dwg_dynapi_entity_data(A, "path_type"), k = Q.dwg_dynapi_entity_data(A, "annot_type"), i = Q.dwg_dynapi_entity_data(A, "hookline_dir"), L = Q.dwg_dynapi_entity_data(A, "hookline_on"), U = Q.dwg_dynapi_entity_data(A, "box_height"), J = Q.dwg_dynapi_entity_data(A, "box_width"), y = Q.dwg_dynapi_entity_data(A, "num_points"), H = Q.dwg_dynapi_entity_data(A, "points"), S = y > 0 ? Q.dwg_ptr_to_point3d_array(H, y) : [], M = Q.dwg_dynapi_entity_data(A, "byblock_color"), s = Q.dwg_dynapi_entity_data(A, "extrusion"), t = Q.dwg_dynapi_entity_data(A, "x_direction"), Z = Q.dwg_dynapi_entity_data(A, "inspt_offset"), d = Q.dwg_dynapi_entity_data(A, "endptproj");
    return {
      type: "LEADER",
      ...E,
      styleName: w,
      isArrowheadEnabled: o > 0,
      isSpline: N > 0,
      leaderCreationFlag: k,
      isHooklineSameDirection: i > 0,
      isHooklineExists: L > 0,
      textHeight: U,
      textWidth: J,
      numberOfVertices: y,
      vertices: S,
      byBlockColor: M,
      normal: s,
      horizontalDirection: t,
      offsetFromBlock: Z,
      offsetFromAnnotation: d
    };
  }
  convertLine(A, E) {
    const Q = this.libredwg, w = Q.dwg_dynapi_entity_data(A, "start"), o = Q.dwg_dynapi_entity_data(A, "end"), N = Q.dwg_dynapi_entity_data(A, "thickness"), k = Q.dwg_dynapi_entity_data(A, "extrusion");
    return {
      type: "LINE",
      ...E,
      thickness: N,
      startPoint: w,
      endPoint: o,
      extrusionDirection: k
    };
  }
  convertLWPolyline(A, E) {
    const Q = this.libredwg, w = Q.dwg_dynapi_entity_data(A, "num_points"), o = Q.dwg_dynapi_entity_data(A, "flag"), N = Q.dwg_dynapi_entity_data(A, "const_width"), k = Q.dwg_dynapi_entity_data(A, "elevation"), i = Q.dwg_dynapi_entity_data(A, "thickness"), L = Q.dwg_dynapi_entity_data(A, "extrusion"), U = [], J = Q.dwg_dynapi_entity_data(A, "num_points"), y = Q.dwg_dynapi_entity_data(A, "points"), H = Q.dwg_ptr_to_point2d_array(y, J), S = Q.dwg_dynapi_entity_data(A, "num_bulges"), M = Q.dwg_dynapi_entity_data(A, "bulges"), s = Q.dwg_ptr_to_double_array(M, S);
    return H.forEach((t, Z) => {
      U.push({
        id: Z,
        x: t.x,
        y: t.y,
        bulge: s.length > Z ? s[Z] : 0
      });
    }), {
      type: "LWPOLYLINE",
      ...E,
      numberOfVertices: w,
      flag: o,
      constantWidth: N,
      elevation: k,
      thickness: i,
      extrusionDirection: L,
      vertices: U
    };
  }
  convertMLine(A, E) {
    const Q = this.libredwg, w = Q.dwg_dynapi_entity_data(A, "scale"), o = Q.dwg_dynapi_entity_data(A, "flags"), N = Q.dwg_dynapi_entity_data(A, "justification"), k = Q.dwg_dynapi_entity_data(A, "base_point"), i = Q.dwg_dynapi_entity_data(A, "extrusion"), L = Q.dwg_dynapi_entity_data(A, "num_lines"), U = Q.dwg_dynapi_entity_data(A, "num_verts"), J = Q.dwg_dynapi_entity_data(A, "verts"), y = Q.dwg_ptr_to_mline_vertex_array(
      J,
      U
    ), H = [];
    return y.forEach((S) => {
      H.push({
        vertex: S.vertex,
        vertexDirection: S.vertex_direction,
        miterDirection: S.miter_direction,
        numberOfLines: S.num_lines,
        lines: S.lines.map((M) => ({
          numberOfSegmentParams: M.num_segparms,
          segmentParams: M.segparms,
          numberOfAreaFillParams: M.num_areafillparms,
          areaFillParams: M.areafillparms
        }))
      });
    }), {
      type: "MLINE",
      ...E,
      scale: w,
      flags: o,
      justification: N,
      startPoint: k,
      extrusionDirection: i,
      numberOfLines: L,
      numberOfVertices: U,
      vertices: H,
      mlineStyle: ""
      // TODO: Set the correct value
    };
  }
  convertMultiLeader(A, E) {
    const Q = this.libredwg, w = (e) => Q.dwg_dynapi_entity_data(A, e), o = (e, _, zA) => Q.dwg_dynapi_subclass_data(e, _, zA), N = (e) => Q.dwg_ref_get_id(e), k = (e) => e > 0, i = (e) => e != null ? EB(e) : void 0, L = w("class_version"), U = N(w("mleaderstyle")), J = w("flags"), y = w("type"), H = i(w("line_color")), S = N(w("line_ltype")), M = w("line_linewt"), s = k(w("has_landing")), t = k(w("has_dogleg")), Z = w("landing_dist"), d = N(w("arrow_handle")), b = w("arrow_size"), x = w("style_content"), r = N(w("text_style")), j = w("text_left"), AA = w("text_right"), FA = w("text_angletype"), u = w("text_alignment"), NA = i(w("text_color")), YA = k(w("has_text_frame")), kA = N(w("block_style")), sA = i(w("block_color")), lA = w("block_scale"), dA = w("block_rotation"), OA = w("style_attachment"), pA = k(w("is_annotative")), wA = k(w("is_neg_textdir")), W = w("ipe_alignment");
    let $ = w("justification");
    const z = w("attach_dir"), WA = w("attach_bottom"), VA = w("attach_top"), iA = w("scale_factor"), V = w("num_arrowheads"), xA = w("arrowheads"), KA = Q.dwg_dynapi_subclass_size("LEADER_ArrowHead"), aA = [];
    for (let e = 0; e < V; e++) {
      const _ = xA + e * KA;
      aA.push({
        index: o(_, "LEADER_ArrowHead", "is_default"),
        handle: N(
          o(_, "LEADER_ArrowHead", "arrowhead")
        ) ?? ""
      });
    }
    const fA = w("num_blocklabels"), Ag = w("blocklabels"), Ng = Q.dwg_dynapi_subclass_size("LEADER_BlockLabel"), gg = [];
    for (let e = 0; e < fA; e++) {
      const _ = Ag + e * Ng;
      gg.push({
        id: N(
          o(_, "LEADER_BlockLabel", "attdef")
        ),
        index: o(
          _,
          "LEADER_BlockLabel",
          "ui_index"
        ),
        width: o(_, "LEADER_BlockLabel", "width"),
        text: o(
          _,
          "LEADER_BlockLabel",
          "label_text"
        )
      });
    }
    const gA = A + Q.dwg_dynapi_entity_field_offset(A, "ctx"), T = gA + Q.dwg_dynapi_subclass_field_offset(
      "MLEADER_AnnotContext",
      "content"
    ), Mg = o(
      gA,
      "MLEADER_AnnotContext",
      "scale_factor"
    ), cg = o(
      gA,
      "MLEADER_AnnotContext",
      "content_base"
    ), ag = o(
      gA,
      "MLEADER_AnnotContext",
      "landing_gap"
    ), Sg = o(
      gA,
      "MLEADER_AnnotContext",
      "attach_dir"
    ), Yg = o(
      gA,
      "MLEADER_AnnotContext",
      "text_height"
    ), qg = o(
      gA,
      "MLEADER_AnnotContext",
      "arrow_size"
    ), vA = o(
      gA,
      "MLEADER_AnnotContext",
      "text_left"
    ), SA = o(
      gA,
      "MLEADER_AnnotContext",
      "text_right"
    ), m = o(
      gA,
      "MLEADER_AnnotContext",
      "text_angletype"
    ), tg = o(
      gA,
      "MLEADER_AnnotContext",
      "text_alignment"
    ), TA = k(
      o(gA, "MLEADER_AnnotContext", "has_content_txt")
    ), MA = k(
      o(gA, "MLEADER_AnnotContext", "has_content_blk")
    ), Fg = o(
      gA,
      "MLEADER_AnnotContext",
      "base"
    ), kg = o(
      gA,
      "MLEADER_AnnotContext",
      "base_dir"
    ), qA = o(
      gA,
      "MLEADER_AnnotContext",
      "base_vert"
    ), Qg = k(
      o(gA, "MLEADER_AnnotContext", "is_normal_reversed")
    );
    let tA, Bg, rA, ig, LA, Cg, p, Lg, Ig, mA, Rg, hg, RA, PA, Ug, yg, Eg, Hg, Dg, vg, K;
    if (TA) {
      const e = o(
        T,
        "MLEADER_Content_MText",
        "alignment"
      );
      e != null && e !== 0 && ($ = e), Bg = o(
        T,
        "MLEADER_Content_MText",
        "normal"
      ), p = o(
        T,
        "MLEADER_Content_MText",
        "location"
      ), rA = o(
        T,
        "MLEADER_Content_MText",
        "rotation"
      ), Lg = o(
        T,
        "MLEADER_Content_MText",
        "direction"
      ), ig = o(T, "MLEADER_Content_MText", "width"), LA = o(
        T,
        "MLEADER_Content_MText",
        "line_spacing_factor"
      ), Cg = o(
        T,
        "MLEADER_Content_MText",
        "line_spacing_style"
      ), tA = o(
        T,
        "MLEADER_Content_MText",
        "flow"
      ), Ig = i(
        o(
          T,
          "MLEADER_Content_MText",
          "bg_color"
        )
      ), mA = o(
        T,
        "MLEADER_Content_MText",
        "bg_scale"
      ), Rg = o(
        T,
        "MLEADER_Content_MText",
        "bg_transparency"
      ), RA = k(
        o(T, "MLEADER_Content_MText", "is_bg_fill")
      ), hg = k(
        o(
          T,
          "MLEADER_Content_MText",
          "is_bg_mask_fill"
        )
      ), PA = o(
        T,
        "MLEADER_Content_MText",
        "col_type"
      ), Ug = k(
        o(
          T,
          "MLEADER_Content_MText",
          "is_height_auto"
        )
      ), yg = o(
        T,
        "MLEADER_Content_MText",
        "col_width"
      ), Eg = o(
        T,
        "MLEADER_Content_MText",
        "col_gutter"
      ), Hg = k(
        o(
          T,
          "MLEADER_Content_MText",
          "is_col_flow_reversed"
        )
      );
      const _ = o(
        T,
        "MLEADER_Content_MText",
        "num_col_sizes"
      ), zA = o(
        T,
        "MLEADER_Content_MText",
        "col_sizes"
      );
      _ > 0 && (Dg = Q.dwg_ptr_to_double_array(
        zA,
        _
      )[0]), vg = k(
        o(T, "MLEADER_Content_MText", "word_break")
      ), K = o(
        T,
        "MLEADER_Content_MText",
        "default_text"
      );
    }
    let eA;
    if (MA) {
      const e = o(
        T,
        "MLEADER_Content_Block",
        "transform"
      );
      eA = {
        blockContentId: N(
          o(T, "MLEADER_Content_Block", "block_table")
        ),
        normal: o(
          T,
          "MLEADER_Content_Block",
          "normal"
        ),
        position: o(
          T,
          "MLEADER_Content_Block",
          "location"
        ),
        scale: o(
          T,
          "MLEADER_Content_Block",
          "scale"
        ),
        rotation: o(
          T,
          "MLEADER_Content_Block",
          "rotation"
        ),
        color: i(
          o(
            T,
            "MLEADER_Content_Block",
            "color"
          )
        ),
        transformationMatrix: e ? Q.dwg_ptr_to_double_array(e, 16) : void 0
      };
    }
    const n = o(
      gA,
      "MLEADER_AnnotContext",
      "num_leaders"
    ), EQ = o(
      gA,
      "MLEADER_AnnotContext",
      "leaders"
    ), DQ = Q.dwg_dynapi_subclass_size("LEADER_Node"), oQ = Q.dwg_dynapi_subclass_size("LEADER_Line"), Tg = Q.dwg_dynapi_subclass_size("LEADER_Break"), Pg = [];
    for (let e = 0; e < n; e++) {
      const _ = EQ + e * DQ, zA = k(
        o(_, "LEADER_Node", "has_lastleaderlinepoint")
      ), DA = k(
        o(_, "LEADER_Node", "has_dogleg")
      ), jA = o(_, "LEADER_Node", "num_breaks"), XA = o(_, "LEADER_Node", "breaks"), uA = [];
      for (let CA = 0; CA < jA; CA++) {
        const cA = XA + CA * Tg;
        uA.push({
          start: o(cA, "LEADER_Break", "start"),
          end: o(cA, "LEADER_Break", "end")
        });
      }
      const Jg = o(_, "LEADER_Node", "num_lines"), f = o(_, "LEADER_Node", "lines"), rg = [];
      for (let CA = 0; CA < Jg; CA++) {
        const cA = f + CA * oQ, mg = o(
          cA,
          "LEADER_Line",
          "num_points"
        ), wQ = o(cA, "LEADER_Line", "points"), KQ = mg > 0 ? Q.dwg_ptr_to_point3d_array(wQ, mg) : [], Zg = o(
          cA,
          "LEADER_Line",
          "num_breaks"
        ), lg = o(
          cA,
          "LEADER_Line",
          "breaks"
        ), sg = [];
        for (let dg = 0; dg < Zg; dg++) {
          const Og = lg + dg * Tg;
          sg.push({
            start: o(Og, "LEADER_Break", "start"),
            end: o(Og, "LEADER_Break", "end")
          });
        }
        rg.push({
          vertices: KQ,
          leaderLineIndex: o(
            cA,
            "LEADER_Line",
            "line_index"
          ),
          breaks: sg.length > 0 ? sg : void 0
        });
      }
      Pg.push({
        lastLeaderLinePoint: zA ? o(
          _,
          "LEADER_Node",
          "lastleaderlinepoint"
        ) : void 0,
        lastLeaderLinePointSet: zA,
        doglegVector: DA ? o(_, "LEADER_Node", "dogleg_vector") : void 0,
        doglegVectorSet: DA,
        doglegLength: o(_, "LEADER_Node", "dogleg_length"),
        breaks: uA.length > 0 ? uA : void 0,
        leaderBranchIndex: o(
          _,
          "LEADER_Node",
          "branch_index"
        ),
        leaderLines: rg
      });
    }
    return {
      type: "MULTILEADER",
      ...E,
      subclassMarker: "AcDbMLeader",
      version: L,
      leaderStyleId: U,
      propertyOverrideFlag: J,
      leaderLineType: y,
      leaderLineColor: H,
      leaderLineTypeId: S,
      leaderLineWeight: M,
      landingEnabled: s,
      doglegEnabled: t,
      doglegLength: Z,
      arrowheadId: d,
      arrowheadSize: b || qg,
      contentType: x,
      textStyleId: r,
      textLeftAttachmentType: j || vA,
      textRightAttachmentType: AA || SA,
      textAngleType: FA || m,
      textAlignmentType: u || tg,
      textColor: NA,
      textFrameEnabled: YA,
      landingGap: ag,
      textAttachment: Sg,
      textFlowDirection: tA,
      blockContentId: kA,
      blockContentColor: sA,
      blockContentScale: lA,
      blockContentRotation: dA,
      blockContentConnectionType: OA,
      annotativeScaleEnabled: pA,
      arrowheadOverrides: aA.length > 0 ? aA : void 0,
      blockAttributes: gg.length > 0 ? gg : void 0,
      textDirectionNegative: wA,
      textAlignInIPE: W,
      textAttachmentPoint: $,
      textAttachmentDirection: z,
      bottomTextAttachmentDirection: WA,
      topTextAttachmentDirection: VA,
      contentScale: iA || Mg,
      contentBasePosition: cg,
      normal: Bg,
      textHeight: Yg,
      textRotation: rA,
      textWidth: ig,
      textLineSpacingFactor: LA,
      textLineSpacingStyle: Cg,
      textAnchor: p,
      textDirection: Lg,
      textBackgroundColor: Ig,
      textBackgroundScaleFactor: mA,
      textBackgroundTransparency: Rg,
      textBackgroundColorOn: hg,
      textFillOn: RA,
      textColumnType: PA,
      textUseAutoHeight: Ug,
      textColumnWidth: yg,
      textColumnGutterWidth: Eg,
      textColumnFlowReversed: Hg,
      textColumnHeight: Dg,
      textUseWordBreak: vg,
      textContent: K,
      hasMText: TA,
      hasBlock: MA,
      blockContent: eA,
      planeOrigin: Fg,
      planeXAxisDirection: kg,
      planeYAxisDirection: qA,
      planeNormalReversed: Qg,
      leaderSections: Pg.length > 0 ? Pg : void 0
    };
  }
  convertOle2Frame(A, E) {
    const Q = this.libredwg, w = Q.dwg_dynapi_entity_data(A, "oleversion"), o = Q.dwg_dynapi_entity_data(A, "oleclient"), N = Q.dwg_dynapi_entity_data(A, "data_size");
    let k = Q.dwg_dynapi_entity_data(A, "pt1"), i = Q.dwg_dynapi_entity_data(A, "pt2");
    const L = Q.dwg_dynapi_entity_data(A, "lock_aspect"), U = Q.dwg_dynapi_entity_data(A, "type"), J = Q.dwg_dynapi_entity_data(A, "mode"), y = Q.dwg_entity_ole2frame_get_data(A), H = y ? fg(y) : "";
    if (y) {
      const S = BI(y);
      S && (k = S.upperLeft, i = S.lowerRight);
    }
    return {
      type: "OLE2FRAME",
      ...E,
      oleVersion: w,
      oleClient: o,
      dataSize: N,
      leftUpPoint: k,
      rightDownPoint: i,
      lockAspect: L,
      oleObjectType: U,
      tileModeDescriptor: J,
      binaryData: H
    };
  }
  convertOleFrame(A, E) {
    const Q = this.libredwg, w = Q.dwg_dynapi_entity_data(A, "flag"), o = Q.dwg_dynapi_entity_data(A, "mode"), N = Q.dwg_dynapi_entity_data(A, "data_size"), k = Q.dwg_entity_oleframe_get_data(A), i = k ? fg(k) : "";
    return {
      type: "OLEFRAME",
      ...E,
      flag: w,
      mode: o,
      dataSize: N,
      binaryData: i
    };
  }
  convertMText(A, E) {
    const Q = this.libredwg, w = Q.dwg_dynapi_entity_data(A, "ins_pt"), o = Q.dwg_dynapi_entity_data(A, "text_height"), N = Q.dwg_dynapi_entity_data(A, "rect_height"), k = Q.dwg_dynapi_entity_data(A, "rect_width"), i = Q.dwg_dynapi_entity_data(A, "extents_width"), L = Q.dwg_dynapi_entity_data(A, "extents_height"), U = Q.dwg_dynapi_entity_data(A, "attachment"), J = Q.dwg_dynapi_entity_data(A, "flow_dir"), y = Q.dwg_dynapi_entity_data(A, "text"), H = Q.dwg_entity_mtext_get_style_name(A), S = Q.dwg_dynapi_entity_data(A, "extrusion"), M = Q.dwg_dynapi_entity_data(A, "x_axis_dir"), s = Q.dwg_dynapi_entity_data(A, "linespace_style"), t = Q.dwg_dynapi_entity_data(A, "linespace_factor"), Z = Q.dwg_dynapi_entity_data(A, "bg_fill_flag"), d = Q.dwg_dynapi_entity_data(A, "bg_fill_scale"), b = Q.dwg_dynapi_entity_data(A, "bg_fill_color"), x = Q.dwg_dynapi_entity_data(A, "bg_fill_trans"), r = Q.dwg_dynapi_entity_data(A, "column_type"), j = Q.dwg_dynapi_entity_data(A, "flow_reversed"), AA = Q.dwg_dynapi_entity_data(A, "auto_height"), FA = Q.dwg_dynapi_entity_data(A, "column_width"), u = Q.dwg_dynapi_entity_data(A, "gutter"), NA = Q.dwg_dynapi_entity_data(A, "num_column_heights"), YA = Q.dwg_dynapi_entity_data(A, "column_heights"), kA = Q.dwg_ptr_to_double_array(
      YA,
      NA
    );
    return {
      type: "MTEXT",
      ...E,
      insertionPoint: w,
      textHeight: o,
      rectHeight: N,
      rectWidth: k,
      extentsHeight: L,
      extentsWidth: i,
      attachmentPoint: U,
      drawingDirection: J,
      text: y,
      styleName: H,
      extrusionDirection: S,
      direction: M,
      rotation: 0,
      // TODO: Didn't find the corresponding field in libredwg
      lineSpacingStyle: s,
      lineSpacing: t,
      backgroundFill: Z,
      // backgroundColor: backgroundColor.rgb, // TODO: Double check whether it should be color index
      fillBoxScale: d,
      backgroundFillColor: b.rgb,
      // TODO: Double check whether it should be color index
      backgroundFillTransparency: x,
      columnType: r,
      // columnCount: columnCount,
      columnFlowReversed: j,
      columnAutoHeight: AA,
      columnWidth: FA,
      columnGutter: u,
      columnHeightCount: NA,
      columnHeights: kA
    };
  }
  convertPoint(A, E) {
    const Q = this.libredwg, w = Q.dwg_dynapi_entity_data(A, "x"), o = Q.dwg_dynapi_entity_data(A, "y"), N = Q.dwg_dynapi_entity_data(A, "z"), k = Q.dwg_dynapi_entity_data(A, "thickness"), i = Q.dwg_dynapi_entity_data(A, "extrusion"), L = Q.dwg_dynapi_entity_data(A, "x_ang");
    return {
      type: "POINT",
      ...E,
      position: { x: w, y: o, z: N },
      thickness: k,
      extrusionDirection: i,
      angle: L
    };
  }
  convertPolyline2d(A, E, Q) {
    const w = this.libredwg, o = w.dwg_dynapi_entity_data(A, "flag"), N = w.dwg_dynapi_entity_data(A, "curve_type"), k = w.dwg_dynapi_entity_data(A, "start_width"), i = w.dwg_dynapi_entity_data(A, "end_width"), L = w.dwg_dynapi_entity_data(A, "elevation"), U = w.dwg_dynapi_entity_data(A, "thickness"), J = w.dwg_dynapi_entity_data(A, "extrusion"), y = w.dwg_entity_polyline_2d_get_vertices(Q);
    return {
      type: "POLYLINE2D",
      ...E,
      flag: o,
      smoothType: N,
      startWidth: k,
      endWidth: i,
      elevation: L,
      thickness: U,
      extrusionDirection: J,
      vertices: y.map((H) => ({
        x: H.point.x,
        y: H.point.y,
        z: H.point.z,
        startWidth: H.start_width,
        endWidth: H.end_width,
        bulge: H.bulge,
        flag: H.flag,
        tangentDirection: H.tangent_dir
      })),
      meshMVertexCount: 0,
      meshNVertexCount: 0,
      surfaceMDensity: 0,
      surfaceNDensity: 0
    };
  }
  convertPolyline3d(A, E, Q) {
    const w = this.libredwg, o = w.dwg_dynapi_entity_data(A, "flag"), N = w.dwg_dynapi_entity_data(A, "curve_type"), k = w.dwg_dynapi_entity_data(A, "start_width"), i = w.dwg_dynapi_entity_data(A, "end_width"), L = w.dwg_dynapi_entity_data(A, "extrusion"), U = w.dwg_entity_polyline_3d_get_vertices(Q);
    return {
      type: "POLYLINE3D",
      ...E,
      flag: o,
      smoothType: N,
      startWidth: k,
      endWidth: i,
      extrusionDirection: L,
      vertices: U.map((J) => ({
        x: J.point.x,
        y: J.point.y,
        z: J.point.z,
        flag: J.flag
      }))
    };
  }
  convertProxyEntity(A, E, Q) {
    const w = this.libredwg, o = w.dwg_dynapi_entity_data(A, "proxy_id"), N = w.dwg_dynapi_entity_data(A, "class_id"), k = w.dwg_dynapi_entity_data(A, "data_numbits"), i = w.dwg_dynapi_entity_data(A, "version"), L = w.dwg_dynapi_entity_data(A, "from_dxf"), U = w.dwg_dynapi_entity_data(A, "num_objids"), J = w.dwg_entity_get_preview(Q), y = (J == null ? void 0 : J.length) ?? 0, H = w.dwg_entity_proxy_entity_get_entity_data(A), S = J ? fg(J) : void 0, M = H ? fg(H) : void 0;
    let s;
    if (U > 0) {
      const d = w.dwg_dynapi_entity_data(A, "objids");
      d && (s = w.dwg_ptr_to_object_ref_array(
        d,
        U
      ).map((x) => HA(x.absolute_ref)));
    }
    const t = this.getOriginalDxfName(N), Z = {
      type: "ACAD_PROXY_ENTITY",
      subclassMarker: "AcDbProxyEntity",
      ...E,
      proxyEntityClassId: o || 498,
      applicationEntityClassId: N
    };
    return t && (Z.originalDxfName = t), y > 0 && (Z.graphicsDataSize = y), S && (Z.graphicsData = S), k > 0 && (Z.entityDataSize = k), M && (Z.entityData = M), s && s.length > 0 && (Z.linkedObjectIds = s), i && (Z.objectDrawingFormat = i), (L === 0 || L === 1) && (Z.originalDataFormat = L), Z;
  }
  getOriginalDxfName(A) {
    if (this.classes.length === 0 || A < 0)
      return;
    const E = A >= 500 ? A - 500 : A;
    if (E >= 0 && E < this.classes.length)
      return this.classes[E].dxfName;
  }
  convertRay(A, E) {
    const Q = this.libredwg, w = Q.dwg_dynapi_entity_data(A, "point"), o = Q.dwg_dynapi_entity_data(A, "vector");
    return {
      type: "RAY",
      ...E,
      firstPoint: w,
      unitDirection: o
    };
  }
  convertSection(A, E) {
    const Q = this.libredwg, w = Q.dwg_dynapi_entity_data(A, "state"), o = Q.dwg_dynapi_entity_data(A, "flag"), N = Q.dwg_dynapi_entity_data(A, "name"), k = Q.dwg_dynapi_entity_data(A, "vert_dir"), i = Q.dwg_dynapi_entity_data(A, "top_height"), L = Q.dwg_dynapi_entity_data(A, "bottom_height"), U = Q.dwg_dynapi_entity_data(A, "indicator_alpha"), J = Q.dwg_dynapi_entity_data(A, "indicator_color"), y = Q.dwg_dynapi_entity_data(A, "num_verts"), H = Q.dwg_dynapi_entity_data(A, "verts"), S = y > 0 ? Q.dwg_ptr_to_point3d_array(H, y) : [], M = Q.dwg_dynapi_entity_data(A, "num_blverts"), s = Q.dwg_dynapi_entity_data(A, "blverts"), t = M > 0 ? Q.dwg_ptr_to_point3d_array(
      s,
      M
    ) : [], Z = Q.dwg_dynapi_entity_data(A, "geometrySettingHardId"), d = Q.dwg_ref_get_handle_absolute_ref(Z) ?? 0n;
    return {
      type: "SECTION",
      ...E,
      state: w,
      flags: o,
      name: N,
      verticalDirection: k,
      topHeight: i,
      bottomHeight: L,
      indicatorTransparency: U,
      indicatorColor: J.rgb,
      numberOfVertices: y,
      vertices: S,
      numberOfBackLineVertices: M,
      backLineVertices: t,
      geometrySettingHardId: d
    };
  }
  convertShape(A, E) {
    const Q = this.libredwg, w = Q.dwg_dynapi_entity_data(A, "ins_pt"), o = Q.dwg_dynapi_entity_data(A, "scale"), N = Q.dwg_dynapi_entity_data(A, "rotation"), k = Q.dwg_dynapi_entity_data(A, "width_factor"), i = Q.dwg_dynapi_entity_data(A, "oblique_angle"), L = Q.dwg_dynapi_entity_data(A, "thickness"), U = Q.dwg_dynapi_entity_data(A, "extrusion"), J = Q.dwg_dynapi_entity_data(A, "style_id"), y = Q.dwg_entity_text_get_style_name(A);
    return {
      type: "SHAPE",
      subclassMarker: "AcDbShape",
      ...E,
      thickness: L,
      insertionPoint: w,
      size: o,
      shapeNumber: J,
      styleName: y,
      rotation: N,
      xScale: k,
      obliqueAngle: i,
      extrusionDirection: U
    };
  }
  convertSolid(A, E) {
    const Q = this.libredwg, w = Q.dwg_dynapi_entity_data(A, "corner1"), o = Q.dwg_dynapi_entity_data(A, "corner2"), N = Q.dwg_dynapi_entity_data(A, "corner3"), k = Q.dwg_dynapi_entity_data(A, "corner4"), i = Q.dwg_dynapi_entity_data(A, "thickness"), L = Q.dwg_dynapi_entity_data(A, "extrusion");
    return {
      type: "SOLID",
      ...E,
      corner1: w,
      corner2: o,
      corner3: N,
      corner4: k,
      thickness: i,
      extrusionDirection: L
    };
  }
  convertSpline(A, E) {
    const Q = this.libredwg, w = Q.dwg_dynapi_entity_data(A, "splineflags"), o = Q.dwg_dynapi_entity_data(A, "degree"), N = Q.dwg_dynapi_entity_data(A, "knot_tol"), k = Q.dwg_dynapi_entity_data(A, "num_knots"), i = Q.dwg_dynapi_entity_data(A, "knots"), L = Q.dwg_ptr_to_double_array(i, k), U = Q.dwg_dynapi_entity_data(A, "fit_tol"), J = Q.dwg_dynapi_entity_data(A, "num_fit_pts"), y = Q.dwg_dynapi_entity_data(A, "fit_pts"), H = Q.dwg_ptr_to_point3d_array(
      y,
      J
    ), S = Q.dwg_dynapi_entity_data(A, "weighted"), M = Q.dwg_dynapi_entity_data(A, "ctrl_tol"), s = Q.dwg_dynapi_entity_data(A, "num_ctrl_pts"), t = Q.dwg_dynapi_entity_data(A, "ctrl_pts"), Z = Q.dwg_ptr_to_point4d_array(
      t,
      s
    ), d = Q.dwg_dynapi_entity_data(A, "beg_tan_vec"), b = Q.dwg_dynapi_entity_data(A, "end_tan_vec");
    return {
      type: "SPLINE",
      ...E,
      // normal?: DwgPoint3D
      flag: w,
      degree: o,
      numberOfKnots: k,
      numberOfControlPoints: s,
      numberOfFitPoints: J,
      knotTolerance: N,
      controlTolerance: M,
      fitTolerance: U,
      startTangent: d,
      endTangent: b,
      knots: L,
      weights: S ? Z.map((x) => x.w) : void 0,
      controlPoints: Z.map((x) => ({
        x: x.x,
        y: x.y,
        z: x.z
      })),
      fitPoints: H
    };
  }
  convertTable(A, E) {
    const Q = this.libredwg, w = Q.dwg_dynapi_subclass_data(A, "ldata", "name"), o = Q.dwg_dynapi_entity_data(A, "ins_pt"), N = Q.dwg_dynapi_entity_data(A, "horiz_direction"), k = Q.dwg_dynapi_entity_data(A, "flag_for_table_value"), i = Q.dwg_dynapi_entity_data(A, "num_rows"), L = Q.dwg_dynapi_entity_data(A, "num_cols"), U = Q.dwg_dynapi_entity_data(A, "row_heights"), J = Q.dwg_ptr_to_double_array(
      U,
      i
    ), y = Q.dwg_dynapi_entity_data(A, "col_widths"), H = Q.dwg_ptr_to_double_array(
      y,
      L
    ), S = Q.dwg_dynapi_entity_data(A, "tablestyle"), M = Q.dwg_ref_get_id(S) ?? "", s = Q.dwg_dynapi_entity_data(A, "block_header"), t = Q.dwg_ref_get_id(s) ?? "", Z = Q.dwg_dynapi_entity_data(A, "table_flag_override"), d = Q.dwg_dynapi_entity_data(A, "border_color_overrides_flag"), b = Q.dwg_dynapi_entity_data(A, "border_lineweight_overrides_flag"), x = Q.dwg_dynapi_entity_data(A, "border_visibility_overrides_flag"), r = Q.dwg_dynapi_entity_data(A, "num_cells"), j = Q.dwg_dynapi_entity_data(A, "cells"), AA = Q.dwg_ptr_to_table_cell_array(j, r);
    return {
      type: "ACAD_TABLE",
      ...E,
      name: w,
      startPoint: o,
      directionVector: N,
      // attachmentPoint: DwgAttachmentPoint
      tableValue: k,
      rowCount: i,
      columnCount: L,
      overrideFlag: Z,
      borderColorOverrideFlag: d,
      borderLineWeightOverrideFlag: b,
      borderVisibilityOverrideFlag: x,
      rowHeightArr: J,
      columnWidthArr: H,
      tableStyleId: M,
      blockRecordHandle: t,
      cells: this.convertTableCells(AA),
      bmpPreview: ""
    };
  }
  convertTableCells(A) {
    return A.map((E) => {
      var Q, w;
      return {
        text: E.text_value,
        attachmentPoint: E.cell_alignment,
        textStyle: E.text_style ? String(E.text_style) : void 0,
        rotation: E.rotation,
        cellType: E.type,
        flagValue: E.flags,
        mergedValue: E.is_merged_value,
        autoFit: E.is_autofit_flag,
        topBorderVisibility: !!E.top_visibility,
        bottomBorderVisibility: !!E.bottom_visibility,
        leftBorderVisibility: !!E.left_visibility,
        rightBorderVisibility: !!E.right_visibility,
        overrideFlag: E.cell_flag_override,
        virtualEdgeFlag: E.virtual_edge_flag,
        blockTableRecordId: E.block_handle ? String(E.block_handle.absolute_ref ?? "") : void 0,
        blockScale: E.block_scale,
        blockAttrNum: ((Q = E.attr_defs) == null ? void 0 : Q.length) ?? 0,
        attrDefineId: (w = E.attr_defs) == null ? void 0 : w.map(
          (o) => {
            var N;
            return String(((N = o.attdef) == null ? void 0 : N.absolute_ref) ?? "");
          }
        ),
        textHeight: E.text_height ?? 0,
        extendedCellFlags: E.additional_data_flag
      };
    });
  }
  convertTextBase(A) {
    const E = this.libredwg, Q = E.dwg_dynapi_entity_data(A, "text_value"), w = E.dwg_dynapi_entity_data(A, "thickness"), o = E.dwg_dynapi_entity_data(A, "ins_pt"), N = E.dwg_dynapi_entity_data(A, "alignment_pt"), k = E.dwg_dynapi_entity_data(A, "rotation"), i = E.dwg_dynapi_entity_data(A, "height"), L = E.dwg_dynapi_entity_data(A, "width_factor"), U = E.dwg_dynapi_entity_data(A, "oblique_angle"), J = E.dwg_entity_text_get_style_name(A), y = E.dwg_dynapi_entity_data(A, "generation"), H = E.dwg_dynapi_entity_data(A, "horiz_alignment"), S = E.dwg_dynapi_entity_data(A, "vert_alignment"), M = E.dwg_dynapi_entity_data(A, "extrusion");
    return {
      text: Q,
      thickness: w,
      startPoint: o,
      endPoint: N,
      textHeight: i,
      rotation: k,
      xScale: L,
      obliqueAngle: U,
      styleName: J,
      generationFlag: y,
      halign: H,
      valign: S,
      extrusionDirection: M
    };
  }
  convertText(A, E) {
    return {
      type: "TEXT",
      ...E,
      ...this.convertTextBase(A)
    };
  }
  convertTolerance(A, E) {
    const Q = this.libredwg, w = Q.dwg_dynapi_entity_data(A, "ins_pt"), o = Q.dwg_dynapi_entity_data(A, "text_value"), N = Q.dwg_dynapi_entity_data(A, "x_direction"), k = Q.dwg_dynapi_entity_data(A, "extrusion"), i = Q.dwg_entity_get_dimstyle_name(A);
    return {
      type: "TOLERANCE",
      ...E,
      styleName: i,
      insertionPoint: w,
      text: o,
      extrusionDirection: k,
      xAxisDirection: N
    };
  }
  convertViewport(A, E) {
    const Q = this.libredwg, w = Q.dwg_dynapi_entity_data(A, "center"), o = Q.dwg_dynapi_entity_data(A, "width"), N = Q.dwg_dynapi_entity_data(A, "height"), k = Q.dwg_dynapi_entity_data(A, "on_off"), i = Q.dwg_dynapi_entity_data(A, "VIEWCTR"), L = Q.dwg_dynapi_entity_data(A, "SNAPBASE"), U = Q.dwg_dynapi_entity_data(A, "SNAPUNIT"), J = Q.dwg_dynapi_entity_data(A, "GRIDUNIT"), y = Q.dwg_dynapi_entity_data(A, "VIEWDIR"), H = Q.dwg_dynapi_entity_data(A, "view_target"), S = Q.dwg_dynapi_entity_data(A, "lens_length"), M = Q.dwg_dynapi_entity_data(A, "front_clip_z"), s = Q.dwg_dynapi_entity_data(A, "back_clip_z"), t = Q.dwg_dynapi_entity_data(A, "VIEWSIZE"), Z = Q.dwg_dynapi_entity_data(A, "SNAPANG"), d = Q.dwg_dynapi_entity_data(A, "twist_angle"), b = Q.dwg_dynapi_entity_data(A, "circle_zoom"), x = Q.dwg_dynapi_entity_data(A, "status_flag"), r = Q.dwg_dynapi_entity_data(A, "style_sheet"), j = Q.dwg_dynapi_entity_data(A, "render_mode"), AA = Q.dwg_dynapi_entity_data(A, "UCSVP"), FA = Q.dwg_dynapi_entity_data(A, "ucsorg"), u = Q.dwg_dynapi_entity_data(A, "ucsxdir"), NA = Q.dwg_dynapi_entity_data(A, "ucsydir"), YA = Q.dwg_dynapi_entity_data(A, "named_ucs"), kA = Q.dwg_ref_get_id(YA), sA = Q.dwg_dynapi_entity_data(A, "base_ucs"), lA = Q.dwg_ref_get_id(sA), dA = Q.dwg_dynapi_entity_data(A, "UCSORTHOVIEW"), OA = Q.dwg_dynapi_entity_data(A, "ucs_elevation"), pA = Q.dwg_dynapi_entity_data(A, "shadeplot_mode"), wA = Q.dwg_dynapi_entity_data(A, "use_default_lights"), W = Q.dwg_dynapi_entity_data(A, "default_lighting_type"), $ = Q.dwg_dynapi_entity_data(A, "brightness"), z = Q.dwg_dynapi_entity_data(A, "contrast"), WA = Q.dwg_dynapi_entity_data(A, "grid_major"), VA = Q.dwg_dynapi_entity_data(A, "background"), iA = Q.dwg_ref_get_id(VA), V = Q.dwg_dynapi_entity_data(A, "shadeplot"), xA = Q.dwg_ref_get_id(V), KA = Q.dwg_dynapi_entity_data(A, "visualstyle"), aA = Q.dwg_ref_get_id(KA), fA = Q.dwg_dynapi_entity_data(A, "sun"), Ag = Q.dwg_ref_get_id(fA);
    return {
      type: "VIEWPORT",
      ...E,
      viewportCenter: w,
      width: o,
      height: N,
      status: k,
      viewportId: 0,
      // Will be set later in LibreDwgConverter.convert
      displayCenter: i,
      snapBase: L,
      snapSpacing: U,
      gridSpacing: J,
      viewDirection: y,
      targetPoint: H,
      perspectiveLensLength: S,
      frontClipZ: M,
      backClipZ: s,
      viewHeight: t,
      snapAngle: Z,
      viewTwistAngle: d,
      circleZoomPercent: b,
      statusBitFlags: x,
      sheetName: r,
      renderMode: j,
      ucsPerViewport: AA,
      ucsOrigin: FA,
      ucsXAxis: u,
      ucsYAxis: NA,
      ucsId: kA ?? "",
      ucsBaseId: lA ?? "",
      orthographicType: dA,
      elevation: OA,
      shadePlotMode: pA,
      majorGridFrequency: WA,
      backgroundId: iA ?? "",
      shadePlotId: xA ?? "",
      visualStyleId: aA ?? "",
      isDefaultLighting: !!wA,
      defaultLightingType: W,
      brightness: $,
      contrast: z,
      sunId: Ag ?? ""
    };
  }
  convertWipeout(A, E) {
    const Q = this.libredwg, w = Q.dwg_dynapi_entity_data(A, "class_version"), o = Q.dwg_dynapi_entity_data(A, "pt0"), N = Q.dwg_dynapi_entity_data(A, "uvec"), k = Q.dwg_dynapi_entity_data(A, "vvec"), i = Q.dwg_dynapi_entity_data(A, "image_size"), L = Q.dwg_dynapi_entity_data(A, "display_props"), U = Q.dwg_dynapi_entity_data(A, "clipping"), J = Q.dwg_dynapi_entity_data(A, "brightness"), y = Q.dwg_dynapi_entity_data(A, "contrast"), H = Q.dwg_dynapi_entity_data(A, "fade"), S = Q.dwg_dynapi_entity_data(A, "clip_mode"), M = Q.dwg_dynapi_entity_data(A, "clip_boundary_type"), s = Q.dwg_dynapi_entity_data(A, "num_clip_verts"), t = Q.dwg_dynapi_entity_data(A, "clip_verts"), Z = Q.dwg_ptr_to_point2d_array(
      t,
      s
    ), d = Q.dwg_dynapi_entity_data(A, "imagedef"), b = Q.dwg_ref_get_absref(d) ?? 0, x = Q.dwg_dynapi_entity_data(A, "imagedefreactor"), r = Q.dwg_ref_get_absref(x) ?? 0;
    return {
      type: "WIPEOUT",
      ...E,
      version: w,
      position: o,
      uPixel: N,
      vPixel: k,
      imageSize: i,
      imageDefHandle: b,
      flags: L,
      clipping: U,
      brightness: J,
      contrast: y,
      fade: H,
      imageDefReactorHandle: r,
      clippingBoundaryType: M,
      countBoundaryPoints: s,
      clippingBoundaryPath: Z,
      clipMode: S
    };
  }
  convertXline(A, E) {
    const Q = this.libredwg, w = Q.dwg_dynapi_entity_data(A, "point"), o = Q.dwg_dynapi_entity_data(A, "vector");
    return {
      type: "XLINE",
      ...E,
      firstPoint: w,
      unitDirection: o
    };
  }
  getDimensionCommonAttrs(A) {
    const E = this.libredwg, Q = E.dwg_dynapi_entity_data(A, "class_version"), w = E.dwg_entity_get_block_name(A, "block"), o = E.dwg_dynapi_entity_data(A, "def_pt"), N = E.dwg_dynapi_entity_data(A, "text_midpt"), k = E.dwg_dynapi_entity_data(A, "attachmentPoint"), i = E.dwg_dynapi_entity_data(A, "flag"), L = E.dwg_dynapi_entity_data(A, "lspace_factor"), U = E.dwg_dynapi_entity_data(A, "lspace_factor"), J = E.dwg_dynapi_entity_data(A, "act_measurement"), y = E.dwg_dynapi_entity_data(A, "user_text"), H = E.dwg_dynapi_entity_data(A, "text_rotation"), S = E.dwg_dynapi_entity_data(A, "ins_rotation"), M = E.dwg_dynapi_entity_data(A, "extrusion"), s = E.dwg_entity_get_dimstyle_name(A);
    return {
      type: "DIMENSION",
      version: Q,
      name: w,
      definitionPoint: o,
      textPoint: N,
      dimensionType: i,
      attachmentPoint: k,
      textLineSpacingStyle: L,
      textLineSpacingFactor: U || 1,
      measurement: J,
      text: y,
      textRotation: H,
      ocsRotation: S,
      extrusionDirection: M,
      styleName: s
    };
  }
  getCommonAttrs(A) {
    const E = this.libredwg, Q = E.dwg_object_entity_get_color_object(A), w = Q.method, o = Q.index;
    let N;
    (w == 194 || (Q.rgb >>> 24 & 255) === 194) && (N = Q.rgb & 16777215);
    const k = this.getLayerName(A), i = E.dwg_object_entity_get_handle_object(A), L = E.dwg_object_entity_get_ownerhandle_object(A), U = E.dwg_object_entity_get_xdicobjhandle_object(A), J = this.getLtypeName(A), y = E.dwg_object_entity_get_line_weight(A), H = E.dwg_object_entity_get_ltype_scale(A), S = !E.dwg_object_entity_get_invisible(A), M = E.dwg_object_entity_get_xdata(A);
    return {
      handle: HA(i.value),
      ownerDictionaryHardId: HA(U.absolute_ref),
      ownerBlockRecordSoftId: HA(L.absolute_ref),
      layer: k,
      color: N,
      colorIndex: o,
      colorName: Q.name,
      lineType: J,
      lineweight: [0,5,9,13,15,18,20,25,30,35,40,50,53,60,70,80,90,100,106,120,140,158,200,211][y] ?? ({29:-1,30:-2,31:-3}[y] ?? -3),
      lineTypeScale: H,
      isVisible: S,
      transparency: Q.alpha,
      transparencyType: Q.alpha_type,
      xdata: M
    };
  }
  getLayerName(A) {
    const Q = this.libredwg.dwg_object_entity_get_layer_object_ref(A);
    return (() => {
      const name = Q.absolute_ref && this.layers.get(HA(Q.absolute_ref));
      if (name) return name;
      try {
        const resolved = this.libredwg.dwg_ref_get_object_name(Q);
        if (resolved) return resolved;
      } catch {}
      return this.layers.get(HA(Q.handleref.value));
    })() ?? "0";
  }
  getLtypeName(A) {
    const Q = this.libredwg.dwg_object_entity_get_ltype_object_ref(A);
    return this.ltypes.get(HA(Q.handleref.value)) ?? "";
  }
}
class QB {
  constructor(A) {
    EA(this, "libredwg"), EA(this, "entityConverter"), this.libredwg = A, this.entityConverter = new CI(A);
  }
  convert(A) {
    var E;
    this.entityConverter.clear();
    const Q = {
      tables: {
        APPID: {
          entries: []
        },
        BLOCK_RECORD: {
          entries: []
        },
        DIMSTYLE: {
          entries: []
        },
        LAYER: {
          entries: []
        },
        LTYPE: {
          entries: []
        },
        STYLE: {
          entries: []
        },
        VPORT: {
          entries: []
        }
      },
      objects: {
        DICTIONARY: [],
        IMAGEDEF: [],
        LAYER_FILTER: [],
        LAYER_INDEX: [],
        LAYOUT: [],
        MLEADERSTYLE: [],
        SPATIAL_FILTER: [],
        XRECORD: []
      },
      header: {},
      entities: [],
      classes: []
    }, w = this.libredwg;
    this.convertHeader(A, Q.header), this.convertClasses(A, Q.classes), this.entityConverter.setClasses(Q.classes);
    const o = w.dwg_get_num_objects(A);
    for (let i = 0; i < o; i++) {
      const L = w.dwg_get_object(A, i);
      if (L) {
        const U = this.safeObjectTio(L);
        if (U)
          switch (w.dwg_object_get_fixedtype(L)) {
            case P.DWG_TYPE_LAYER:
              {
                const y = this.convertLayer(U, L);
                Q.tables.LAYER.entries.push(y), this.entityConverter.layers.set(y.handle, y.name);
              }
              break;
            case P.DWG_TYPE_LTYPE:
              {
                const y = this.convertLineType(U, L);
                Q.tables.LTYPE.entries.push(y), this.entityConverter.ltypes.set(y.handle, y.name);
              }
              break;
          }
      }
    }
    for (let i = 0; i < o; i++) {
      const L = w.dwg_get_object(A, i);
      if (L) {
        const U = this.safeObjectTio(L);
        if (U)
          switch (w.dwg_object_get_fixedtype(L)) {
            case P.DWG_TYPE_APPID:
              Q.tables.APPID.entries.push(this.convertAppId(U));
              break;
            case P.DWG_TYPE_BLOCK_HEADER:
              {
                const y=this.convertBlockRecord(U,L);
                Q.tables.BLOCK_RECORD.entries.push(y);
              }
              break;
            case P.DWG_TYPE_DIMSTYLE:
              Q.tables.DIMSTYLE.entries.push(this.convertDimStyle(U, L));
              break;
            case P.DWG_TYPE_STYLE:
              Q.tables.STYLE.entries.push(this.convertStyle(U, L));
              break;
            case P.DWG_TYPE_VPORT:
              Q.tables.VPORT.entries.push(this.convertViewport(U, L));
              break;
            case P.DWG_TYPE_DICTIONARY:
              Q.objects.DICTIONARY.push(this.convertDictionary(U, L));
              break;
            case P.DWG_TYPE_IMAGEDEF:
              Q.objects.IMAGEDEF.push(this.convertImageDef(U, L));
              break;
            case P.DWG_TYPE_LAYERFILTER:
              Q.objects.LAYER_FILTER.push(this.convertLayerFilter(U, L));
              break;
            case P.DWG_TYPE_LAYER_INDEX:
              Q.objects.LAYER_INDEX.push(this.convertLayerIndex(U, L));
              break;
            case P.DWG_TYPE_LAYOUT:
              Q.objects.LAYOUT.push(this.convertLayout(U, L));
              break;
            case P.DWG_TYPE_MLEADERSTYLE:
              Q.objects.MLEADERSTYLE.push(this.convertMLeaderStyle(U, L));
              break;
            case P.DWG_TYPE_SPATIAL_FILTER:
              Q.objects.SPATIAL_FILTER.push(
                this.convertSpatialFilter(U, L)
              );
              break;
            case P.DWG_TYPE_XRECORD:
              Q.objects.XRECORD.push(this.convertXRecord(U, L));
              break;
          }
      }
    }
    const N = Q.entities.filter(
      (i) => i.type === "VIEWPORT"
    );
    N.sort((i, L) => {
      const U = parseInt(i.handle, 16), J = parseInt(L.handle, 16);
      return U - J;
    }), N.forEach((i, L) => {
      i.viewportId = L + 1;
    });
    const k = cadOverlayOnly ? null : w.dwg_bmp(A);
    Q.archLarge=true;Q.archEntityCount=archSession.count;Q.archRawBytes=archSession.rawBytes;Q.archWireBytes=archSession.wireBytes;Q.archViewportHandles=archSession.viewports;Q.archOwners=archSession.owners;
    Q.archFontEntities=Array.from(archSession.fonts.values());
    return (E = k == null ? void 0 : k.data) != null && E.length && (Q.thumbnailImage = k.data), Q;
  }
  getConversionStats() {
    return {
      unknownEntityCount: this.entityConverter.unknownEntityCount
    };
  }
  safeObjectTio(A) {
    const E = this.libredwg;
    try {
      if (E.dwg_object_get_supertype(A) != CB.DWG_SUPERTYPE_OBJECT)
        return null;
      const Q = E.dwg_object_to_object_tio(A);
      return Q || null;
    } catch {
      return null;
    }
  }
  convertHeader(A, E) {
    const Q = this.libredwg;
    nC.forEach((w) => {
      let o = w;
      (w == "DIMBLK" || w == "DIMBLK1" || w == "DIMBLK2") && (o = o + "_T");
      let N = Q.dwg_dynapi_header_data(A, o);
      w == "CELTYPE" || w == "CLAYER" || w == "CLAYER" || w == "DIMSTYLE" || w == "DIMTXSTY" || w == "TEXTSTYLE" ? N = N ? Q.dwg_ref_get_object_name(N) : "" : w == "DRAGVS" && (N = N ? Q.dwg_ref_get_absref(N) ?? 2 : 2), E[w] = N;
    });
  }
  convertClasses(A, E) {
    const Q = this.libredwg, w = Q.dwg_get_num_classes(A);
    for (let o = 0; o < w; o++) {
      const N = Q.dwg_get_class(A, o);
      E.push({
        dxfName: N.dxfname,
        cppName: N.cppname,
        appName: N.appname,
        capabilitiesFlag: N.proxyflag,
        instanceCount: N.num_instances,
        wasAProxyFlag: N.s_zombie,
        // DWG_TYPE_PROXY_ENTITY = 0x1F2 /* 498 */,
        // DWG_TYPE_PROXY_OBJECT = 0x1F3 /* 499 */,
        isAnEntityFlag: N.item_class_id === 498
      });
    }
  }
  convertAppId(A) {
    const E = this.libredwg, Q = E.dwg_dynapi_entity_data(A, "name"), w = E.dwg_dynapi_entity_data(A, "flag");
    return {
      name: Q,
      standardFlag: w
    };
  }
  convertBlockRecord(A, E) {
    const Q = this.libredwg, w = this.getCommonTableEntryAttrs(A, E), o = Q.dwg_entity_block_header_get_block(A);
    o.name && (w.name = o.name);
    const N = Q.dwg_dynapi_entity_data(A, "num_owned"), k = Q.dwg_dynapi_entity_data(A, "flag"), i = Q.dwg_dynapi_entity_data(A, "description"), L = Q.dwg_dynapi_entity_data(A, "base_pt"), U = Q.dwg_dynapi_entity_data(A, "insert_units"), J = Q.dwg_dynapi_entity_data(A, "explodable"), y = Q.dwg_dynapi_entity_data(A, "block_scaling"), H = Q.dwg_dynapi_entity_data(A, "layout"), S = Q.dwg_ref_get_id(H) ?? "";
    let M;
    const s = null;
    s && s.length > 0 && (M = fg(s));
    archSession.space=DB(w.name)||QI(w.name);
    let t = this.convertEntities(E,w.handle);
    if (!t || t.length == 0) {
      t = [];
      const Z = Q.dwg_dynapi_entity_data(A, "entities");
      if (Z) {
        const d = Q.dwg_ptr_to_object_ref_ptr_array(
          Z,
          N
        ), b = this.entityConverter;
        for (let x = 0; x < N; x++) {
          const r = Q.dwg_ref_get_object(
            d[x]
          ), j = b.convert(r);
          j && (j.ownerBlockRecordSoftId = w.handle, t.push(j));
        }
      }
    }
    if(Array.isArray(t)){
      const count=t.length;
      for(let offset=0;offset<count;offset+=500)archChunk(w.handle,t.slice(offset,offset+500));
      t={length:count};
    }
    return {
      ...w,
      archCount:t.length,
      description: i,
      pathName: Q.dwg_dynapi_entity_data(A, "xref_pname") || "",
      flags: k | (Q.dwg_dynapi_entity_data(A, "blkisxref") ? 4 : 0) | (Q.dwg_dynapi_entity_data(A, "xrefoverlaid") ? 8 : 0),
      basePoint: L,
      layout: S,
      insertionUnits: U,
      explodability: J,
      scalability: y,
      bmpPreview: M,
      entities: []
    };
  }
  convertEntities(A, E) {
    const Q=this.libredwg,w=this.entityConverter,o=[];
    let count=0,N=Q.get_first_owned_entity(A);
    for(;N;){const k=w.convert(N);if(k){k.ownerBlockRecordSoftId=E;o.push(k);count++;if(o.length===500){archChunk(E,o);o.length=0;}}N=Q.get_next_owned_entity(A,N);}
    archChunk(E,o);return {length:count};
  }
  convertDimStyle(A, E) {
    const Q = this.libredwg, w = this.getCommonTableEntryAttrs(A, E), o = Q.dwg_dynapi_entity_data(A, "DIMTOL"), N = Q.dwg_dynapi_entity_data(A, "DIMLIM"), k = Q.dwg_dynapi_entity_data(A, "DIMTIH"), i = Q.dwg_dynapi_entity_data(A, "DIMTOH"), L = Q.dwg_dynapi_entity_data(A, "DIMSE1"), U = Q.dwg_dynapi_entity_data(A, "DIMSE2"), J = Q.dwg_dynapi_entity_data(A, "DIMALT"), y = Q.dwg_dynapi_entity_data(A, "DIMTOFL"), H = Q.dwg_dynapi_entity_data(A, "DIMSAH"), S = Q.dwg_dynapi_entity_data(A, "DIMTIX"), M = Q.dwg_dynapi_entity_data(A, "DIMSOXD"), s = Q.dwg_dynapi_entity_data(A, "DIMALTD"), t = Q.dwg_dynapi_entity_data(A, "DIMZIN"), Z = Q.dwg_dynapi_entity_data(A, "DIMSD1"), d = Q.dwg_dynapi_entity_data(A, "DIMSD2"), b = Q.dwg_dynapi_entity_data(A, "DIMTOLJ"), x = Q.dwg_dynapi_entity_data(A, "DIMJUST"), r = Q.dwg_dynapi_entity_data(A, "DIMFIT"), j = Q.dwg_dynapi_entity_data(A, "DIMUPT"), AA = Q.dwg_dynapi_entity_data(A, "DIMTZIN"), FA = Q.dwg_dynapi_entity_data(A, "DIMALTZ"), u = Q.dwg_dynapi_entity_data(A, "DIMALTTZ"), NA = Q.dwg_dynapi_entity_data(A, "DIMTAD"), YA = Q.dwg_dynapi_entity_data(A, "DIMUNIT"), kA = Q.dwg_dynapi_entity_data(A, "DIMAUNIT"), sA = Q.dwg_dynapi_entity_data(A, "DIMDEC"), lA = Q.dwg_dynapi_entity_data(A, "DIMTDEC"), dA = Q.dwg_dynapi_entity_data(A, "DIMALTU"), OA = Q.dwg_dynapi_entity_data(A, "DIMALTTD"), pA = Q.dwg_dynapi_entity_data(A, "DIMSCALE"), wA = Q.dwg_dynapi_entity_data(A, "DIMASZ"), W = Q.dwg_dynapi_entity_data(A, "DIMEXO"), $ = Q.dwg_dynapi_entity_data(A, "DIMDLI"), z = Q.dwg_dynapi_entity_data(A, "DIMEXE"), WA = Q.dwg_dynapi_entity_data(A, "DIMRND"), VA = Q.dwg_dynapi_entity_data(A, "DIMDLE"), iA = Q.dwg_dynapi_entity_data(A, "DIMTP"), V = Q.dwg_dynapi_entity_data(A, "DIMTM"), xA = Q.dwg_dynapi_entity_data(A, "DIMFXL"), KA = Q.dwg_dynapi_entity_data(A, "DIMJOGANG"), aA = Q.dwg_dynapi_entity_data(A, "DIMTFILL"), fA = Q.dwg_dynapi_entity_data(A, "DIMTFILLCLR"), Ag = Q.dwg_dynapi_entity_data(A, "DIMAZIN"), Ng = Q.dwg_dynapi_entity_data(A, "DIMARCSYM"), gg = Q.dwg_dynapi_entity_data(A, "DIMTXT"), gA = Q.dwg_dynapi_entity_data(A, "DIMCEN"), T = Q.dwg_dynapi_entity_data(A, "DIMTSZ"), Mg = Q.dwg_dynapi_entity_data(A, "DIMALTF"), cg = Q.dwg_dynapi_entity_data(A, "DIMLFAC"), ag = Q.dwg_dynapi_entity_data(A, "DIMTVP"), Sg = Q.dwg_dynapi_entity_data(A, "DIMTFAC"), Yg = Q.dwg_dynapi_entity_data(A, "DIMGAP"), qg = Q.dwg_dynapi_entity_data(A, "DIMPOST"), vA = Q.dwg_dynapi_entity_data(A, "DIMAPOST"), SA = Q.dwg_dynapi_entity_data(A, "DIMBLK_T"), m = Q.dwg_dynapi_entity_data(A, "DIMBLK1_T"), tg = Q.dwg_dynapi_entity_data(A, "DIMBLK2_T"), TA = Q.dwg_dynapi_entity_data(A, "DIMALTRND"), MA = Q.dwg_dynapi_entity_data(A, "DIMCLRD_N"), Fg = Q.dwg_dynapi_entity_data(A, "DIMCLRE_N"), kg = Q.dwg_dynapi_entity_data(A, "DIMCLRT_N"), qA = Q.dwg_dynapi_entity_data(A, "DIMCLRD"), Qg = Q.dwg_dynapi_entity_data(A, "DIMCLRE"), tA = Q.dwg_dynapi_entity_data(A, "DIMCLRT"), Bg = Q.dwg_dynapi_entity_data(A, "DIMADEC"), rA = Q.dwg_dynapi_entity_data(A, "DIMFRAC"), ig = Q.dwg_dynapi_entity_data(A, "DIMLUNIT"), LA = Q.dwg_dynapi_entity_data(A, "DIMDSEP"), Cg = Q.dwg_dynapi_entity_data(A, "DIMTMOVE"), p = Q.dwg_dynapi_entity_data(A, "DIMATFIT"), Lg = Q.dwg_dynapi_entity_data(A, "DIMFXLON"), Ig = Q.dwg_dynapi_entity_data(A, "DIMTXTDIRECTION"), mA = Q.dwg_dynapi_entity_data(A, "DIMALTMZF"), Rg = Q.dwg_dynapi_entity_data(A, "DIMALTMZS"), hg = Q.dwg_dynapi_entity_data(A, "DIMMZF"), RA = Q.dwg_dynapi_entity_data(A, "DIMMZS"), PA = Q.dwg_dynapi_entity_data(A, "DIMLWD"), Ug = Q.dwg_dynapi_entity_data(A, "DIMLWE"), yg = Q.dwg_dynapi_entity_data(A, "DIMTXSTY"), Eg = Q.dwg_ref_get_absref(yg) ?? void 0, Hg = Q.dwg_dynapi_entity_data(A, "DIMLDRBLK"), Dg = Q.dwg_ref_get_absref(Hg) ?? void 0;
    return {
      ...w,
      DIMPOST: qg,
      DIMAPOST: vA,
      DIMBLK: SA,
      DIMBLK1: m,
      DIMBLK2: tg,
      DIMSCALE: pA,
      DIMASZ: wA,
      DIMEXO: W,
      DIMDLI: $,
      DIMEXE: z,
      DIMRND: WA,
      DIMDLE: VA,
      DIMTP: iA,
      DIMTM: V,
      DIMTXT: gg,
      DIMCEN: gA,
      DIMTSZ: T,
      DIMALTF: Mg,
      DIMLFAC: cg,
      DIMTVP: ag,
      DIMTFAC: Sg,
      DIMGAP: Yg,
      DIMALTRND: TA,
      DIMTOL: o,
      DIMLIM: N,
      DIMTIH: k,
      DIMTOH: i,
      DIMSE1: L,
      DIMSE2: U,
      DIMTAD: NA,
      DIMZIN: t,
      DIMAZIN: Ag,
      DIMALT: J,
      DIMALTD: s,
      DIMTOFL: y,
      DIMSAH: H,
      DIMTIX: S,
      DIMSOXD: M,
      DIMCLRD: qA,
      DIMCLRE: Qg,
      DIMCLRT: tA,
      DIMADEC: Bg,
      DIMUNIT: YA,
      DIMDEC: sA,
      DIMTDEC: lA,
      DIMALTU: dA,
      DIMALTTD: OA,
      DIMAUNIT: kA,
      DIMFRAC: rA,
      DIMLUNIT: ig,
      DIMDSEP: String.fromCharCode(LA),
      DIMTMOVE: Cg,
      DIMJUST: x,
      DIMSD1: Z,
      DIMSD2: d,
      DIMTOLJ: b,
      DIMTZIN: AA,
      DIMALTZ: FA,
      DIMALTTZ: u,
      DIMFIT: r,
      DIMUPT: j,
      DIMATFIT: p,
      DIMTXSTY: Eg,
      DIMLDRBLK: Dg,
      DIMLWD: PA,
      DIMLWE: Ug,
      DIMFXL: xA,
      DIMJOGANG: KA,
      DIMTFILL: aA,
      DIMTFILLCLR: fA,
      DIMARCSYM: Ng,
      DIMCLRD_N: MA,
      DIMCLRE_N: Fg,
      DIMCLRT_N: kg,
      DIMFXLON: Lg,
      DIMTXTDIRECTION: Ig,
      DIMALTMZF: mA,
      DIMALTMZS: Rg,
      DIMMZF: hg,
      DIMMZS: RA
    };
  }
  convertLayer(A, E) {
    const Q = this.libredwg, w = this.getCommonTableEntryAttrs(A, E), o = Q.dwg_dynapi_entity_data(A, "flag"), N = Q.dwg_dynapi_entity_data(A, "frozen"), k = Q.dwg_dynapi_entity_data(A, "off"), i = Q.dwg_dynapi_entity_data(A, "frozen_in_new"), L = Q.dwg_dynapi_entity_data(A, "plotflockedlag"), U = Q.dwg_dynapi_entity_data(A, "plotflag"), J = Q.dwg_dynapi_entity_data(A, "linewt"), y = Q.dwg_dynapi_entity_data(A, "color"), H = Q.dwg_dynapi_entity_data(A, "ltype");
    let S = "Continuous";
    if (H)
      try {
        S = Q.dwg_ref_get_object_name(H);
      } catch {
      }
    const M = y.method;
    let s = 256, t = 16777215;
    return M === 195 || (y.rgb >>> 24 & 255) === 195 ? s = y.rgb & 255 : M == 194 || (y.rgb >>> 24 & 255) === 194 ? t = y.rgb & 16777215 : y.index >= 1 && y.index <= 255 && (s = y.index), {
      ...w,
      standardFlag: o,
      colorIndex: s,
      color: t,
      colorName: y.name,
      transparency: y.alpha,
      lineType: S,
      frozen: N != 0,
      off: k != 0,
      frozenInNew: i != 0,
      locked: L != 0,
      plotFlag: U,
      lineweight: [0,5,9,13,15,18,20,25,30,35,40,50,53,60,70,80,90,100,106,120,140,158,200,211][J] ?? ({29:-1,30:-2,31:-3}[J] ?? -3),
      plotStyleNameObjectId: "",
      materialObjectId: ""
    };
  }
  convertLineType(A, E) {
    const Q = this.libredwg, w = this.getCommonTableEntryAttrs(A, E), o = Q.dwg_dynapi_entity_data(A, "flag"), N = Q.dwg_dynapi_entity_data(A, "description"), k = Q.dwg_dynapi_entity_data(A, "numdashes"), i = Q.dwg_dynapi_entity_data(A, "pattern_len"), L = Q.dwg_dynapi_entity_data(A, "dashes"), U = L ? Q.dwg_ptr_to_ltype_dash_array(L, k) : [];
    return {
      ...w,
      description: N,
      standardFlag: o,
      numberOfLineTypes: k,
      totalPatternLength: i,
      pattern: this.convertLineTypePattern(U)
    };
  }
  convertLineTypePattern(A) {
    const E = [];
    return A.forEach((Q) => {
      E.push({
        elementLength: Q.length || 0,
        elementTypeFlag: Q.complex_shapecode,
        shapeNumber: Q.shape_flag,
        // TODO: convert style handle to style object id
        // styleObjectId: dash.style,
        scale: Q.scale,
        rotation: Q.rotation,
        offsetX: Q.x_offset,
        offsetY: Q.y_offset,
        text: Q.text
      });
    }), E;
  }
  convertStyle(A, E) {
    const Q = this.libredwg, w = this.getCommonTableEntryAttrs(A, E), o = Q.dwg_dynapi_entity_data(A, "flag"), N = Q.dwg_dynapi_entity_data(A, "width_factor"), k = Q.dwg_dynapi_entity_data(A, "oblique_angle"), i = Q.dwg_dynapi_entity_data(A, "generation"), L = Q.dwg_dynapi_entity_data(A, "last_height"), U = Q.dwg_dynapi_entity_data(A, "font_file"), J = Q.dwg_dynapi_entity_data(A, "bigfont_file");
    return {
      ...w,
      standardFlag: o,
      fixedTextHeight: 0,
      // TODO: Set the correct value
      widthFactor: N,
      obliqueAngle: k,
      textGenerationFlag: i,
      lastHeight: L,
      font: U,
      bigFont: J
    };
  }
  convertViewport(A, E) {
    const Q = this.libredwg, w = this.getCommonTableEntryAttrs(A, E), o = Q.dwg_dynapi_entity_data(A, "flag"), N = Q.dwg_dynapi_entity_data(A, "VIEWSIZE"), k = Q.dwg_dynapi_entity_data(A, "aspect_ratio"), i = Q.dwg_dynapi_entity_data(A, "VIEWCTR"), L = Q.dwg_dynapi_entity_data(A, "view_target"), U = Q.dwg_dynapi_entity_data(A, "VIEWDIR"), J = Q.dwg_dynapi_entity_data(A, "view_twist"), y = Q.dwg_dynapi_entity_data(A, "lens_length"), H = Q.dwg_dynapi_entity_data(A, "front_clip_z"), S = Q.dwg_dynapi_entity_data(A, "back_clip_z"), M = Q.dwg_dynapi_entity_data(A, "VIEWMODE"), s = Q.dwg_dynapi_entity_data(A, "render_mode"), t = Q.dwg_dynapi_entity_data(A, "use_default_lights") != 0, Z = Q.dwg_dynapi_entity_data(A, "default_lightning_type"), d = Q.dwg_dynapi_entity_data(A, "brightness"), b = Q.dwg_dynapi_entity_data(A, "contrast"), x = Q.dwg_dynapi_entity_data(A, "ambient_color"), r = Q.dwg_dynapi_entity_data(A, "lower_left"), j = Q.dwg_dynapi_entity_data(A, "upper_right"), AA = Q.dwg_dynapi_entity_data(A, "circle_zoom"), FA = Q.dwg_dynapi_entity_data(A, "UCSICON"), u = Q.dwg_dynapi_entity_data(A, "GRIDUNIT"), NA = Q.dwg_dynapi_entity_data(A, "SNAPANG"), YA = Q.dwg_dynapi_entity_data(A, "SNAPBASE"), kA = Q.dwg_dynapi_entity_data(A, "SNAPUNIT"), sA = Q.dwg_dynapi_entity_data(A, "ucsorg"), lA = Q.dwg_dynapi_entity_data(A, "ucsxdir"), dA = Q.dwg_dynapi_entity_data(A, "ucsydir"), OA = Q.dwg_dynapi_entity_data(A, "ucs_elevation"), pA = Q.dwg_dynapi_entity_data(A, "grid_major"), wA = Q.dwg_dynapi_entity_data(A, "background"), W = wA ? Q.dwg_ref_get_id(wA) ?? "" : void 0, $ = Q.dwg_dynapi_entity_data(A, "visualstyle"), z = $ ? Q.dwg_ref_get_id($) ?? "" : void 0;
    return {
      ...w,
      standardFlag: o,
      lowerLeftCorner: r,
      upperRightCorner: j,
      center: i,
      snapBasePoint: YA,
      snapSpacing: kA,
      gridSpacing: u,
      viewDirectionFromTarget: U,
      viewTarget: L,
      lensLength: y,
      frontClippingPlane: H,
      backClippingPlane: S,
      viewHeight: N,
      aspectRatio: k,
      snapRotationAngle: NA,
      viewTwistAngle: J,
      circleSides: AA,
      frozenLayers: [],
      // TODO: Set the correct value
      styleSheet: "",
      // TODO: Set the correct value
      renderMode: s,
      viewMode: M,
      ucsIconSetting: FA,
      ucsOrigin: sA,
      ucsXAxis: lA,
      ucsYAxis: dA,
      orthographicType: 0,
      // TODO: Set the correct value
      elevation: OA,
      shadePlotSetting: 0,
      // TODO: Set the correct value
      majorGridLines: pA,
      backgroundObjectId: W,
      // shadePlotObjectId: undefined,
      visualStyleObjectId: z,
      isDefaultLightingOn: t,
      defaultLightingType: Z,
      brightness: d,
      contrast: b,
      // TODO: Not sure whether 'index' or 'rgb' should be used
      ambientColor: x.index
    };
  }
  getCommonTableEntryAttrs(A, E) {
    const Q = this.libredwg, w = Q.dwg_object_get_tio(E), o = Q.dwg_object_object_get_ownerhandle_object(w), N = Q.dwg_object_get_handle_object(E);
    return {
      handle: HA(N.value),
      ownerHandle: HA(o.absolute_ref),
      name: Q.dwg_dynapi_entity_data(A, "name")
    };
  }
  convertDictionary(A, E) {
    const Q = this.libredwg, w = this.getCommonObjectAttrs(E), o = Q.dwg_dynapi_entity_data(A, "is_hardowner"), N = Q.dwg_dynapi_entity_data(A, "cloning"), k = Q.dwg_dynapi_entity_data(A, "numitems"), i = Q.dwg_dynapi_entity_data(A, "itemhandles"), L = Q.dwg_ptr_to_object_ref_array(
      i,
      k
    ), U = Q.dwg_object_dictionary_get_texts(E), J = {};
    return L.forEach(
      (y, H) => J[U[H]] = HA(y.absolute_ref)
    ), {
      ...w,
      isHardOwner: !!o,
      cloningFlag: N,
      entries: J
    };
  }
  convertImageDef(A, E) {
    const Q = this.libredwg, w = this.getCommonObjectAttrs(E), o = Q.dwg_dynapi_entity_data(A, "image_size"), N = Q.dwg_dynapi_entity_data(A, "file_path"), k = Q.dwg_dynapi_entity_data(A, "is_loaded"), i = Q.dwg_dynapi_entity_data(A, "pixel_size"), L = Q.dwg_dynapi_entity_data(A, "resunits");
    return {
      ...w,
      fileName: N,
      size: o,
      sizeOfOnePixel: i,
      isLoaded: k,
      resolutionUnits: L
    };
  }
  convertLayerFilter(A, E) {
    const Q = this.libredwg, w = this.getCommonObjectAttrs(E), o = Q.dwg_dynapi_entity_data(A, "num_names") ?? 0, N = Q.dwg_dynapi_entity_data(A, "names"), k = N && o > 0 ? Q.dwg_ptr_to_wchar_string_array(N, o).filter((i) => i != null && i !== "") : [];
    return {
      ...w,
      ...k.length ? { layerNames: k } : {}
    };
  }
  convertLayerIndex(A, E) {
    const Q = this.libredwg, w = this.getCommonObjectAttrs(E), o = Q.dwg_dynapi_entity_data(A, "last_updated"), N = Q.dwg_dynapi_entity_data(A, "num_entries") ?? 0, k = Q.dwg_dynapi_entity_data(A, "entries"), i = Q.dwg_dynapi_subclass_size("LAYER_entry"), L = [], U = [], J = [];
    if (k && i > 0)
      for (let y = 0; y < N; y++) {
        const H = k + y * i, S = Q.dwg_dynapi_subclass_data(
          H,
          "LAYER_entry",
          "name"
        );
        L.push(S ?? "");
        const M = Q.dwg_dynapi_subclass_data(
          H,
          "LAYER_entry",
          "handle"
        );
        U.push(M ? Q.dwg_ref_get_id(M) ?? "" : ""), J.push(
          Q.dwg_dynapi_subclass_data(
            H,
            "LAYER_entry",
            "numlayers"
          ) ?? 0
        );
      }
    return {
      ...w,
      ...o != null ? { timeStamp: o } : {},
      ...L.length ? { layerNames: L } : {},
      ...U.length ? { idBufferIds: U } : {},
      ...J.length ? { idBufferEntryCounts: J } : {}
    };
  }
  convertLayout(A, E) {
    const Q = this.libredwg, w = this.getCommonObjectAttrs(E), o = Q.dwg_dynapi_entity_data(A, "layout_name"), N = Q.dwg_dynapi_entity_data(A, "tab_order"), k = Q.dwg_dynapi_entity_data(A, "layout_flags"), i = Q.dwg_dynapi_entity_data(A, "INSBASE"), L = Q.dwg_dynapi_entity_data(A, "LIMMIN"), U = Q.dwg_dynapi_entity_data(A, "LIMMAX"), J = Q.dwg_dynapi_entity_data(A, "UCSORG"), y = Q.dwg_dynapi_entity_data(A, "UCSXDIR"), H = Q.dwg_dynapi_entity_data(A, "UCSYDIR"), S = Q.dwg_dynapi_entity_data(A, "UCSORTHOVIEW"), M = Q.dwg_dynapi_entity_data(A, "EXTMIN"), s = Q.dwg_dynapi_entity_data(A, "EXTMAX"), t = Q.dwg_dynapi_entity_data(A, "ucs_elevation"), Z = Q.dwg_dynapi_entity_data(A, "block_header"), d = Q.dwg_ref_get_id(Z) ?? "", b = Q.dwg_dynapi_entity_data(A, "active_viewport"), x = Q.dwg_ref_get_id(b) ?? "", r = Q.dwg_dynapi_entity_data(A, "named_ucs"), j = r ? Q.dwg_ref_get_id(r) ?? "" : void 0;
    return {
      ...w,
      layoutName: o,
      controlFlag: k,
      tabOrder: N,
      minLimit: L,
      maxLimit: U,
      insertionPoint: i,
      minExtent: M,
      maxExtent: s,
      elevation: t,
      ucsOrigin: J,
      ucsXAxis: y,
      ucsYAxis: H,
      orthographicType: S,
      paperSpaceTableId: d,
      viewportId: x,
      namedUcsId: j,
      // orthographicUcsId?: string;
      shadePlotId: ""
      // TODO: Set the correct value
    };
  }
  convertMLeaderStyle(A, E) {
    const Q = this.libredwg, w = this.getCommonObjectAttrs(E), o = (L) => Q.dwg_dynapi_entity_data(A, L), N = (L) => Q.dwg_ref_get_id(L), k = (L) => L > 0, i = (L) => L != null ? EB(L) : void 0;
    return {
      ...w,
      subclassMarker: "AcDbMLeaderStyle",
      unknown1: o("class_version"),
      contentType: o("content_type"),
      drawMLeaderOrderType: o("mleader_order"),
      drawLeaderOrderType: o("leader_order"),
      maxLeaderSegmentPoints: o("max_points"),
      firstSegmentAngleConstraint: o("first_seg_angle"),
      secondSegmentAngleConstraint: o("second_seg_angle"),
      leaderLineType: o("type"),
      leaderLineColor: i(o("line_color")),
      leaderLineTypeId: N(o("line_type")),
      leaderLineWeight: o("linewt"),
      landingEnabled: k(o("has_landing")),
      landingGap: o("landing_gap"),
      doglegEnabled: k(o("has_dogleg")),
      doglegLength: o("landing_dist"),
      description: o("description"),
      arrowheadId: N(o("arrow_head")),
      arrowheadSize: o("arrow_head_size"),
      defaultMTextContents: o("text_default"),
      textStyleId: N(o("text_style")),
      textLeftAttachmentType: o("attach_left"),
      textAngleType: o("text_angle_type"),
      textAlignmentType: o("text_align_type"),
      textRightAttachmentType: o("attach_right"),
      textColor: i(o("text_color")),
      textHeight: o("text_height"),
      textFrameEnabled: k(o("has_text_frame")),
      textAlignAlwaysLeft: k(o("text_always_left")),
      alignSpace: o("align_space"),
      blockContentId: N(o("block")),
      blockContentColor: i(o("block_color")),
      blockContentScale: o("block_scale"),
      blockContentScaleEnabled: k(o("use_block_scale")),
      blockContentRotation: o("block_rotation"),
      blockContentRotationEnabled: k(o("use_block_rotation")),
      blockContentConnectionType: o("block_connection"),
      scale: o("scale"),
      overwritePropertyValue: k(o("is_changed")),
      annotative: k(o("is_annotative")),
      breakGapSize: o("break_size"),
      textAttachmentDirection: o("attach_dir"),
      bottomTextAttachmentDirection: o("attach_bottom"),
      topTextAttachmentDirection: o("attach_top"),
      unknown2: k(o("text_extended"))
    };
  }
  convertSpatialFilter(A, E) {
    const Q = this.libredwg, w = this.getCommonObjectAttrs(E), o = Q.dwg_dynapi_entity_data(A, "origin"), N = Q.dwg_dynapi_entity_data(A, "num_clip_verts"), k = Q.dwg_dynapi_entity_data(A, "clip_verts"), i = Q.dwg_ptr_to_point2d_array(
      k,
      N
    ), L = Q.dwg_dynapi_entity_data(A, "extrusion"), U = Q.dwg_dynapi_entity_data(A, "display_boundary_on"), J = Q.dwg_dynapi_entity_data(A, "front_clip_on"), y = Q.dwg_dynapi_entity_data(A, "front_clip_z"), H = Q.dwg_dynapi_entity_data(A, "back_clip_on"), S = Q.dwg_dynapi_entity_data(A, "back_clip_z"), M = Q.dwg_dynapi_entity_data(A, "transform"), s = Q.dwg_ptr_to_double_array(M, 12), t = Q.dwg_dynapi_entity_data(A, "inverse_transform"), Z = Q.dwg_ptr_to_double_array(
      t,
      12
    );
    return {
      ...w,
      origin: o,
      numberOfPointsOnClipBoundary: N,
      vertices: i,
      extrusionDirection: L,
      clipBoundaryVisible: !!U,
      frontClippingPlaneFlag: !!J,
      frontClippingPlaneDistance: y,
      backClippingPlaneFlag: !!H,
      backClippingPlaneDistance: S,
      matrix: s,
      invertBlockMatrix: Z
    };
  }
  convertXRecord(A, E) {
    const Q = this.libredwg, w = this.getCommonObjectAttrs(E), o = Q.dwg_dynapi_entity_data(A, "cloning"), N = Q.dwg_object_xrecord_get_xdata(A) ?? [], k = Q.dwg_object_get_tio(E), i = k ? Q.dwg_object_object_get_xdicobjhandle_object(k) : null, L = i && i.absolute_ref ? HA(i.absolute_ref) : void 0;
    return {
      ...w,
      ...o != null ? { cloning: o } : {},
      ...L ? { extensionDictionary: L } : {},
      data: N
    };
  }
  getCommonObjectAttrs(A) {
    const E = this.libredwg, Q = E.dwg_object_get_tio(A), w = E.dwg_object_object_get_ownerhandle_object(Q), o = E.dwg_object_get_handle_object(A);
    return {
      handle: HA(o.value),
      ownerHandle: HA(w.absolute_ref)
    };
  }
}
class yA {
  constructor() {
    EA(this, "min"), EA(this, "max"), EA(this, "valid"), this.min = { x: 1 / 0, y: 1 / 0 }, this.max = { x: -1 / 0, y: -1 / 0 }, this.valid = !1;
  }
  /**
   * Expands the bounding box to include a given point.
   *
   * @param point - The point to include in the bounding box.
   * @returns This bounding box after expansion.
   */
  expandByPoint(A) {
    return this.min.x = Math.min(this.min.x, A.x), this.min.y = Math.min(this.min.y, A.y), this.max.x = Math.max(this.max.x, A.x), this.max.y = Math.max(this.max.y, A.y), this.valid = !0, this;
  }
  /**
   * Applies a scaling and translation transformation to this bounding box.
   *
   * @param scale - The scaling factors in x and y directions.
   * @param translation - The translation offsets in x and y directions.
   * @returns This bounding box after transformation.
   */
  transform(A, E) {
    const Q = this.getCorners().map((w) => ({
      x: w.x * A.x + E.x,
      y: w.y * A.y + E.y
    }));
    this.reset();
    for (const w of Q)
      this.expandByPoint(w);
    return this;
  }
  /**
   * Applies a rotation around a specific point to this bounding box.
   *
   * @param angleInRad - The angle of rotation in radians.
   * @param point - The center of rotation.
   * @returns This bounding box after rotation.
   */
  rotate(A, E) {
    const Q = Math.cos(A), w = Math.sin(A), o = this.getCorners().map((N) => {
      const k = N.x - E.x, i = N.y - E.y;
      return {
        x: E.x + k * Q - i * w,
        y: E.y + k * w + i * Q
      };
    });
    this.reset();
    for (const N of o)
      this.expandByPoint(N);
    return this;
  }
  /**
   * Creates a deep copy of this bounding box.
   *
   * @returns A new instance of Box2D with the same properties.
   */
  clone() {
    const A = new yA();
    return A.min = { x: this.min.x, y: this.min.y }, A.max = { x: this.max.x, y: this.max.y }, A.valid = this.valid, A;
  }
  /**
   * Resets this bounding box to its initial unbounded state.
   */
  reset() {
    this.min = { x: 1 / 0, y: 1 / 0 }, this.max = { x: -1 / 0, y: -1 / 0 }, this.valid = !1;
  }
  /**
   * Retrieves the four corner points of the bounding box.
   *
   * @returns An array of corner points in the order:
   * bottom-left, top-left, bottom-right, top-right.
   */
  getCorners() {
    return [
      { x: this.min.x, y: this.min.y },
      { x: this.min.x, y: this.max.y },
      { x: this.max.x, y: this.min.y },
      { x: this.max.x, y: this.max.y }
    ];
  }
}
function II(C, A, E, Q, w) {
  const o = E.length;
  if (o === 0) throw new Error("points must not be empty");
  const N = E[0].length;
  if (C < 0 || C > 1)
    throw new Error(`t out of bounds [0,1]: ${C}`);
  if (A < 1)
    throw new Error("degree must be at least 1 (linear)");
  if (A > o - 1)
    throw new Error("degree must be less than or equal to point count - 1");
  const k = w ?? new Array(o).fill(1), i = Q ?? (() => {
    const M = [];
    for (let s = 0; s < o + A + 1; s++)
      M.push(s);
    return M;
  })();
  if (i.length !== o + A + 1)
    throw new Error("bad knot vector length");
  const L = [A, i.length - 1 - A], U = i[L[0]], J = i[L[1]];
  C = C * (J - U) + U, C = Math.max(C, U), C = Math.min(C, J);
  let y = L[0];
  for (; y < L[1] && !(C >= i[y] && C <= i[y + 1]); y++)
    ;
  const H = new Array(o);
  for (let M = 0; M < o; M++) {
    H[M] = new Array(N + 1);
    for (let s = 0; s < N; s++)
      H[M][s] = E[M][s] * k[M];
    H[M][N] = k[M];
  }
  for (let M = 1; M <= A + 1; M++)
    for (let s = y; s > y - A - 1 + M; s--) {
      const t = i[s + A + 1 - M] - i[s], Z = t === 0 ? 0 : (C - i[s]) / t;
      for (let d = 0; d < N + 1; d++)
        H[s][d] = (1 - Z) * H[s - 1][d] + Z * H[s][d];
    }
  const S = new Array(N);
  for (let M = 0; M < N; M++)
    S[M] = EI(H[y][M] / H[y][N], -9);
  return S;
}
function EI(C, A) {
  if (isNaN(C) || !Number.isInteger(A))
    return NaN;
  const [E, Q = "0"] = C.toString().split("e"), w = Math.round(+`${E}e${+Q - A}`), [o, N = "0"] = w.toString().split("e");
  return +`${o}e${+N + A}`;
}
const IQ = {
  aliceblue: 15792383,
  antiquewhite: 16444375,
  aqua: 65535,
  aquamarine: 8388564,
  azure: 15794175,
  beige: 16119260,
  bisque: 16770244,
  black: 0,
  blanchedalmond: 16772045,
  blue: 255,
  blueviolet: 9055202,
  brown: 10824234,
  burlywood: 14596231,
  cadetblue: 6266528,
  chartreuse: 8388352,
  chocolate: 13789470,
  coral: 16744272,
  cornflowerblue: 6591981,
  cornsilk: 16775388,
  crimson: 14423100,
  cyan: 65535,
  darkblue: 139,
  darkcyan: 35723,
  darkgoldenrod: 12092939,
  darkgray: 11119017,
  darkgreen: 25600,
  darkkhaki: 12433259,
  darkmagenta: 9109643,
  darkolivegreen: 5597999,
  darkorange: 16747520,
  darkorchid: 10040012,
  darkred: 9109504,
  darksalmon: 15308410,
  darkseagreen: 9419919,
  darkslateblue: 4734347,
  darkslategray: 3100495,
  darkturquoise: 52945,
  darkviolet: 9699539,
  deeppink: 16716947,
  deepskyblue: 49151,
  dimgrey: 6908265,
  dodgerblue: 2003199,
  firebrick: 11674146,
  floralwhite: 16775920,
  forestgreen: 2263842,
  fuchsia: 16711935,
  gainsboro: 14474460,
  ghostwhite: 16316671,
  gold: 16766720,
  goldenrod: 14329120,
  gray: 8421504,
  green: 32768,
  greenyellow: 11403055,
  grey: 8421504,
  honeydew: 15794160,
  hotpink: 16738740,
  indianred: 13458524,
  indigo: 4915330,
  ivory: 16777200,
  khaki: 15787660,
  lavender: 15132410,
  lavenderblush: 16773365,
  lawngreen: 8190976,
  lemonchiffon: 16775885,
  lightblue: 11393254,
  lightcoral: 15761536,
  lightcyan: 14745599,
  lightgoldenrodyellow: 16448210,
  lightgray: 13882323,
  lightgreen: 9498256,
  lightgrey: 13882323,
  lightpink: 16758465,
  lightsalmon: 16752762,
  lightseagreen: 2142890,
  lightskyblue: 8900346,
  lightslategray: 7833753,
  lightslategrey: 7833753,
  lightsteelblue: 11584734,
  lightyellow: 16777184,
  lime: 65280,
  limegreen: 3329330,
  linen: 16445670,
  magenta: 16711935,
  maroon: 8388608,
  mediumaquamarine: 6737322,
  mediumblue: 205,
  mediumorchid: 12211667,
  mediumpurple: 9662683,
  mediumseagreen: 3978097,
  mediumslateblue: 8087790,
  mediumspringgreen: 64154,
  mediumturquoise: 4772300,
  mediumvioletred: 13047173,
  midnightblue: 1644912,
  mintcream: 16121850,
  mistyrose: 16770273,
  moccasin: 16770229,
  navajowhite: 16768685,
  navy: 128,
  oldlace: 16643558,
  olive: 8421376,
  olivedrab: 7048739,
  orange: 16753920,
  orangered: 16729344,
  orchid: 14315734,
  palegoldenrod: 15657130,
  palegreen: 10025880,
  paleturquoise: 11529966,
  palevioletred: 14381203,
  papayawhip: 16773077,
  peachpuff: 16767673,
  peru: 13468991,
  pink: 16761035,
  plum: 14524637,
  powderblue: 11591910,
  purple: 8388736,
  rebeccapurple: 6697881,
  red: 16711680,
  rosybrown: 12357519,
  royalblue: 4286945,
  saddlebrown: 9127187,
  salmon: 16416882,
  sandybrown: 16032864,
  seagreen: 3050327,
  seashell: 16774638,
  sienna: 10506797,
  silver: 12632256,
  skyblue: 8900331,
  slateblue: 6970061,
  slategrey: 7372944,
  snow: 16775930,
  springgreen: 65407,
  steelblue: 4620980,
  tan: 13808780,
  teal: 32896,
  thistle: 14204888,
  tomato: 16737095,
  turquoise: 4251856,
  violet: 15631086,
  wheat: 16113331,
  white: 16777215,
  whitesmoke: 16119285,
  yellow: 16776960,
  yellowgreen: 10145074
}, hQ = [
  0,
  16711680,
  16776960,
  65280,
  65535,
  255,
  16711935,
  16777215,
  8421504,
  12632256,
  16711680,
  16744319,
  13369344,
  13395558,
  10027008,
  10046540,
  8323072,
  8339263,
  4980736,
  4990502,
  16727808,
  16752511,
  13382400,
  13401958,
  10036736,
  10051404,
  8331008,
  8343359,
  4985600,
  4992806,
  16744192,
  16760703,
  13395456,
  13408614,
  10046464,
  10056268,
  8339200,
  8347455,
  4990464,
  4995366,
  16760576,
  16768895,
  13408512,
  13415014,
  10056192,
  10061132,
  8347392,
  8351551,
  4995328,
  4997670,
  16776960,
  16777087,
  13421568,
  13421670,
  10000384,
  10000460,
  8355584,
  8355647,
  5000192,
  5000230,
  12582656,
  14679935,
  10079232,
  11717734,
  7510016,
  8755276,
  6258432,
  7307071,
  3755008,
  4344870,
  8388352,
  12582783,
  6736896,
  10079334,
  5019648,
  7510092,
  4161280,
  6258495,
  2509824,
  3755046,
  4194048,
  10485631,
  3394560,
  8375398,
  2529280,
  6264908,
  2064128,
  5209919,
  1264640,
  3099686,
  65280,
  8388479,
  52224,
  6736998,
  38912,
  5019724,
  32512,
  4161343,
  19456,
  2509862,
  65343,
  8388511,
  52275,
  6737023,
  38950,
  5019743,
  32543,
  4161359,
  19475,
  2509871,
  65407,
  8388543,
  52326,
  6737049,
  38988,
  5019762,
  32575,
  4161375,
  19494,
  2509881,
  65471,
  8388575,
  52377,
  6737074,
  39026,
  5019781,
  32607,
  4161391,
  19513,
  2509890,
  65535,
  8388607,
  52428,
  6737100,
  39064,
  5019800,
  32639,
  4161407,
  19532,
  2509900,
  49151,
  8380415,
  39372,
  6730444,
  29336,
  5014936,
  24447,
  4157311,
  14668,
  2507340,
  32767,
  8372223,
  26316,
  6724044,
  19608,
  5010072,
  16255,
  4153215,
  9804,
  2505036,
  16383,
  8364031,
  13260,
  6717388,
  9880,
  5005208,
  8063,
  4149119,
  4940,
  2502476,
  255,
  8355839,
  204,
  6710988,
  152,
  5000344,
  127,
  4145023,
  76,
  2500172,
  4129023,
  10452991,
  3342540,
  8349388,
  2490520,
  6245528,
  2031743,
  5193599,
  1245260,
  3089996,
  8323327,
  12550143,
  6684876,
  10053324,
  4980888,
  7490712,
  4128895,
  6242175,
  2490444,
  3745356,
  12517631,
  14647295,
  10027212,
  11691724,
  7471256,
  8735896,
  6226047,
  7290751,
  3735628,
  4335180,
  16711935,
  16744447,
  13369548,
  13395660,
  9961624,
  9981080,
  8323199,
  8339327,
  4980812,
  4990540,
  16711871,
  16744415,
  13369497,
  13395634,
  9961586,
  9981061,
  8323167,
  8339311,
  4980793,
  4990530,
  16711807,
  16744383,
  13369446,
  13395609,
  9961548,
  9981042,
  8323135,
  8339295,
  4980774,
  4990521,
  16711743,
  16744351,
  13369395,
  13395583,
  9961510,
  9981023,
  8323103,
  8339279,
  4980755,
  4990511,
  3355443,
  5987163,
  8684676,
  11382189,
  14079702,
  16777215,
  0
];
function Xg(C, A, E) {
  return Math.max(A, Math.min(E, C));
}
const oB = class wB {
  constructor() {
    EA(this, "_colorIndex"), EA(this, "_color"), EA(this, "_colorName"), this._colorIndex = 256, this._color = null, this._colorName = null;
  }
  get color() {
    return this._color;
  }
  set color(A) {
    A == null ? this._color = null : (this._color = Math.round(Xg(A, 0, 256 * 256 * 256 - 1)), this._colorIndex = this.getColorIndexByValue(this._color), this._colorName = this.getColorNameByValue(this._color));
  }
  get hexColor() {
    if (this._color && this._color > 0 && this._color <= 16777215) {
      let A = this._color.toString(16).toUpperCase();
      for (; A.length < 6; )
        A = "0" + A;
      return `0x${A}`;
    }
    return "";
  }
  get cssColor() {
    return `rgb(${this.red},${this.green},${this.blue})`;
  }
  get red() {
    return this.color != null ? this.color >> 16 & 255 : null;
  }
  get green() {
    return this.color != null ? this.color >> 8 & 255 : null;
  }
  get blue() {
    return this.color != null ? this.color & 255 : null;
  }
  /**
   * AutoCAD color index value. The index value will be in the range 0 to 256. 0 and 256 are special values.
   * If value less than 0 is set, 0 will be used. If value greater than 256 is set, 256 will be used.
   * - 0 indicates that the entity uses the color of the BlockReference that's displaying it. If the entity
   * is not displayed through a block reference (for example, it is directly owned by the model space
   * block table record) and its color is 0, then it will display as though its color were 7.
   * - 256 indicates that the entity uses the color specified in the layer table record it references.
   */
  get colorIndex() {
    return this._colorIndex;
  }
  set colorIndex(A) {
    A == null ? this._colorIndex = null : (this._colorIndex = Xg(A, 0, 256), this._color = hQ[A], this._colorName = this.getColorNameByValue(this._color));
  }
  get colorName() {
    return this._colorName;
  }
  set colorName(A) {
    if (A) {
      const E = IQ[A.toLowerCase()];
      E !== void 0 && (this._colorName = A, this._color = E, this._colorIndex = this.getColorIndexByValue(this._color));
    } else
      this._colorName = null;
  }
  get hasColorName() {
    return this._colorName == null;
  }
  get hasColorIndex() {
    return this._colorIndex == null;
  }
  get isByLayer() {
    return this.colorIndex == 256;
  }
  setByLayer() {
    return this.colorIndex = 256, this;
  }
  get isByBlock() {
    return this.colorIndex == 0;
  }
  setByBlock() {
    return this.colorIndex = 0, this;
  }
  setScalar(A) {
    return this.setRGB(A, A, A), this;
  }
  setRGB(A, E, Q) {
    const w = Math.round(Xg(A, 0, 255)), o = Math.round(Xg(E, 0, 255)), N = Math.round(Xg(Q, 0, 255));
    return this.color = (w << 16) + (o << 8) + N, this;
  }
  setColorName(A) {
    const E = IQ[A.toLowerCase()];
    return E !== void 0 && (this.color = E), this;
  }
  clone() {
    const A = new wB();
    return A.colorIndex = this.colorIndex, A.color = this.color, A._colorName = this._colorName, this;
  }
  copy(A) {
    return this.colorIndex = A.colorIndex, this.color = A.color, this._colorName = A._colorName, this;
  }
  equals(A) {
    return A.color == this.color && A.colorIndex == this.colorIndex && A._colorName == this._colorName;
  }
  toString() {
    return this.isByLayer ? "ByLayer" : this.isByBlock ? "ByBlock" : this.colorName ? this.colorName : this.hexColor;
  }
  getColorNameByValue(A) {
    for (const [E, Q] of Object.entries(IQ))
      if (Q === A)
        return E;
    return null;
  }
  getColorIndexByValue(A) {
    const E = hQ.length - 1;
    for (let Q = 1; Q < E; ++Q)
      if (hQ[Q] === A)
        return Q;
    return null;
  }
};
EA(oB, "NAMES", IQ);
let DI = oB;
class JA {
  constructor(A, E) {
    EA(this, "x"), EA(this, "y"), this.x = A, this.y = E;
  }
  add(A) {
    return new JA(this.x + A.x, this.y + A.y);
  }
  sub(A) {
    return new JA(this.x - A.x, this.y - A.y);
  }
  multiply(A) {
    return new JA(this.x * A, this.y * A);
  }
  length() {
    return Math.sqrt(this.x ** 2 + this.y ** 2);
  }
  norm() {
    const A = this.length();
    return A === 0 ? new JA(0, 0) : new JA(this.x / A, this.y / A);
  }
}
function oI(C, A, E, Q = 5) {
  let w, o, N;
  E < 0 ? (w = Math.atan(-E) * 4, o = new JA(C.x, C.y), N = new JA(A.x, A.y)) : (w = Math.atan(E) * 4, o = new JA(A.x, A.y), N = new JA(C.x, C.y));
  const k = N.sub(o), i = k.length(), L = o.add(k.multiply(0.5)), U = Math.abs(i / 2 / Math.tan(w / 2)), J = k.norm(), y = new JA(
    J.x * Math.cos(Math.PI / 2) - J.y * Math.sin(Math.PI / 2),
    J.y * Math.cos(Math.PI / 2) + J.x * Math.sin(Math.PI / 2)
  ), H = w < Math.PI ? L.add(y.multiply(-U)) : L.add(y.multiply(U)), S = Math.atan2(N.y - H.y, N.x - H.x) / Math.PI * 180;
  let M = Math.atan2(o.y - H.y, o.x - H.x) / Math.PI * 180;
  M < S && (M += 360);
  const s = N.sub(H).length(), t = Math.floor(S / Q) * Q + Q, Z = Math.ceil(M / Q) * Q - Q, d = [];
  for (let b = t; b <= Z; b += Q) {
    const x = b / 180 * Math.PI, r = H.add(
      new JA(Math.cos(x) * s, Math.sin(x) * s)
    );
    d.push(r);
  }
  return E < 0 && d.reverse(), d;
}
function wI(C, A = !1) {
  let E = [];
  const Q = C.vertices.map((w) => ({
    x: w.x,
    y: w.y,
    bulge: w.bulge
  }));
  A && Q.push(Q[0]);
  for (let w = 0, o = Q.length; w < o - 1; ++w) {
    const N = Q[w], k = Q[w + 1];
    E.push(N), Q[w].bulge && (E = E.concat(
      oI(N, k, C.vertices[w].bulge)
    )), w === o - 2 && E.push(k);
  }
  return E;
}
class KI {
  constructor() {
    EA(this, "blockMap", /* @__PURE__ */ new Map());
  }
  rotate(A, E) {
    const Q = Math.cos(E), w = Math.sin(E);
    return {
      x: A.x * Q - A.y * w,
      y: A.x * w + A.y * Q
    };
  }
  /**
   * Interpolates a B-spline curve and returns the resulting polyline.
   *
   * @param controlPoints The control points of the B-spline.
   * @param degree The degree of the B-spline.
   * @param knots The knot vector.
   * @param interpolationsPerSplineSegment Number of interpolated points per spline segment.
   * @param weights Optional weight vector for rational B-splines.
   * @returns An array of interpolated 2D points representing the polyline.
   */
  interpolateBSpline(A, E, Q, w = 25, o) {
    const N = [], k = A.map(
      (U) => [U.x, U.y]
    ), i = [Q[E]], L = [
      Q[E],
      Q[Q.length - 1 - E]
    ];
    for (let U = E + 1; U < Q.length - E; ++U)
      i[i.length - 1] !== Q[U] && i.push(Q[U]);
    for (let U = 1; U < i.length; ++U) {
      const J = i[U - 1], y = i[U];
      for (let H = 0; H <= w; ++H) {
        let M = (H / w * (y - J) + J - L[0]) / (L[1] - L[0]);
        M = Math.max(0, Math.min(1, M));
        const s = II(
          M,
          E,
          k,
          Q,
          o
        );
        N.push({ x: s[0], y: s[1] });
      }
    }
    return N;
  }
  addFlipXIfApplicable(A, { bbox: E, element: Q }) {
    return "extrusionDirection" in A && A.extrusionDirection.z === -1 ? {
      bbox: new yA().expandByPoint({ x: -E.min.x, y: E.min.y }).expandByPoint({ x: -E.max.x, y: E.max.y }),
      element: `<g transform="matrix(-1 0 0 1 0 0)">${Q}</g>`
    } : { bbox: E, element: Q };
  }
  line(A) {
    const E = new yA().expandByPoint({ x: A.startPoint.x, y: A.startPoint.y }).expandByPoint({ x: A.endPoint.x, y: A.endPoint.y }), Q = `<line x1="${A.startPoint.x}" y1="${A.startPoint.y}" x2="${A.endPoint.x}" y2="${A.endPoint.y}" />`;
    return { bbox: E, element: Q };
  }
  ray(A) {
    const Q = A.firstPoint, w = {
      x: Q.x + A.unitDirection.x * 1e4,
      y: Q.y + A.unitDirection.y * 1e4
    }, o = new yA().expandByPoint(Q).expandByPoint(w), N = `<line x1="${Q.x}" y1="${Q.y}" x2="${w.x}" y2="${w.y}" />`;
    return { bbox: o, element: N };
  }
  xline(A) {
    const Q = {
      x: A.firstPoint.x - A.unitDirection.x * 1e4,
      y: A.firstPoint.y - A.unitDirection.y * 1e4
    }, w = {
      x: A.firstPoint.x + A.unitDirection.x * 1e4,
      y: A.firstPoint.y + A.unitDirection.y * 1e4
    }, o = new yA().expandByPoint(Q).expandByPoint(w), N = `<line x1="${Q.x}" y1="${Q.y}" x2="${w.x}" y2="${w.y}" />`;
    return { bbox: o, element: N };
  }
  extractMTextLines(A) {
    return A.replace(
      /\\U\+([0-9A-Fa-f]{4})/g,
      (E, Q) => String.fromCharCode(parseInt(Q, 16))
    ).replace(/\\P/g, `
`).replace(/\\[LOlo]/g, "").replace(/\\[Ff][^;\\]*?(?:\|[^;\\]*)*;/g, "").replace(/\\[KkCcHhWwTtAa][^;\\]*;?/g, "").replace(/\\[a-zA-Z]+;?/g, "").replace(/%%(d|p|c|%)/gi, "").replace(/\\\\/g, "\\").replace(/\\~/g, " ").replace(/[{}]/g, "").split(`
`).map((E) => E.trim()).filter((E) => E.length > 0);
  }
  lines(A, E, Q, w, o = "start") {
    const N = new yA().expandByPoint({
      x: Q.x,
      y: Q.y
    }).expandByPoint({
      x: Q.x + w,
      y: Q.y - A.length * E * 1.5
    }), k = A.map((i, L) => {
      const U = Q.x, J = Q.y - L * E * 1.5, y = `translate(${U},${J}) scale(1,-1) translate(${-U},${-J})`;
      return `<text x="${U}" y="${J}" font-size="${E}" text-anchor="${o}" transform="${y}">${i}</text>`;
    });
    return { bbox: N, element: k.join(`
`) };
  }
  mtext(A) {
    const E = A.textHeight, Q = A.insertionPoint, w = this.extractMTextLines(A.text), o = A.attachmentPoint;
    let N = "start";
    return o == Kg.BottomCenter || o == Kg.MiddleCenter || o == Kg.TopCenter ? N = "middle" : (o == Kg.BottomRight || o == Kg.MiddleRight || o == Kg.TopRight) && (N = "end"), this.lines(
      w,
      E,
      Q,
      A.extentsWidth,
      N
    );
  }
  table(A) {
    const {
      rowCount: E,
      columnCount: Q,
      rowHeightArr: w,
      columnWidthArr: o,
      startPoint: N,
      cells: k
    } = A, i = N.x, L = N.y, U = [];
    for (let s = 0, t = L; s < E; s++) {
      const Z = w[s];
      let d = i;
      for (let b = 0; b < Q; b++) {
        const x = s * Q + b, r = k[x], j = o[b];
        U.push({ x: d, y: t, width: j, height: Z, cell: r, row: s, col: b }), d += j;
      }
      t += Z;
    }
    const J = U.map(({ x: s, y: t, width: Z, height: d, cell: b }) => {
      const x = [];
      b.topBorderVisibility && x.push(
        `<line x1="${s}" y1="${t}" x2="${s + Z}" y2="${t}" stroke="black" />`
      ), b.bottomBorderVisibility && x.push(
        `<line x1="${s}" y1="${t + d}" x2="${s + Z}" y2="${t + d}" stroke="black" />`
      ), b.leftBorderVisibility && x.push(
        `<line x1="${s}" y1="${t}" x2="${s}" y2="${t + d}" stroke="black" />`
      ), b.rightBorderVisibility && x.push(
        `<line x1="${s + Z}" y1="${t}" x2="${s + Z}" y2="${t + d}" stroke="black" />`
      );
      const r = s + Z / 2, j = t + d / 2 + b.textHeight / 3, AA = `<text x="${r}" y="${j}" font-size="${b.textHeight}" text-anchor="middle" dominant-baseline="middle">${b.text}</text>`;
      return [...x, AA].join(`
`);
    }).join(`
`), y = o.reduce((s, t) => s + t, 0), H = w.reduce((s, t) => s + t, 0), S = new yA().expandByPoint({ x: i, y: L }).expandByPoint({ x: i + y, y: L + H }), M = `
  <svg xmlns="http://www.w3.org/2000/svg" width="${y}" height="${H}" viewBox="${i} ${L} ${y} ${H}">
  ${J}
  </svg>
    `.trim();
    return {
      bbox: S,
      element: M
    };
  }
  text(A) {
    const E = A.textHeight, Q = A.startPoint, w = [A.text];
    let o = A.endPoint.x - A.endPoint.x;
    A.halign == 0 && (o = A.text.length * E + A.startPoint.x);
    let N = "start";
    return A.halign == JQ.CENTER ? N = "middle" : A.halign == JQ.RIGHT && (N = "end"), this.lines(w, E, Q, o, N);
  }
  vertices(A, E = !1) {
    const Q = A.reduce(
      (o, N) => o.expandByPoint(N),
      new yA()
    );
    let w = A.reduce((o, N, k) => (o += k === 0 ? "M" : "L", o += N.x + "," + N.y, o), "");
    return E && (w += "Z"), { bbox: Q, element: `<path d="${w}" />` };
  }
  circle(A) {
    const E = new yA().expandByPoint({
      x: A.center.x + A.radius,
      y: A.center.y + A.radius
    }).expandByPoint({
      x: A.center.x - A.radius,
      y: A.center.y - A.radius
    }), Q = `<circle cx="${A.center.x}" cy="${A.center.y}" r="${A.radius}" />`;
    return {
      bbox: E,
      element: Q
    };
  }
  ellipseOrArc(A, E, Q, w, o, N, k) {
    const i = Math.sqrt(Q * Q + w * w), L = o * i, U = -Math.atan2(-w, Q), J = this.bboxEllipseOrArc(
      A,
      E,
      Q,
      w,
      o,
      N,
      k
    );
    if (Math.abs(N - k) < 1e-9 || Math.abs(N - k + Math.PI * 2) < 1e-9) {
      const y = `<g transform="rotate(${U / Math.PI * 180} ${A}, ${E})"><ellipse cx="${A}" cy="${E}" rx="${i}" ry="${L}" /></g>`;
      return { bbox: J, element: y };
    } else {
      const y = this.rotate(
        { x: Math.cos(N) * i, y: Math.sin(N) * L },
        U
      ), H = { x: A + y.x, y: E + y.y }, S = this.rotate(
        { x: Math.cos(k) * i, y: Math.sin(k) * L },
        U
      ), M = { x: A + S.x, y: E + S.y }, t = (k < N ? k + Math.PI * 2 : k) - N < Math.PI ? 0 : 1, d = `<path d="${`M ${H.x} ${H.y} A ${i} ${L} ${U / Math.PI * 180} ${t} 1 ${M.x} ${M.y}`}" />`;
      return { bbox: J, element: d };
    }
  }
  bboxEllipseOrArc(A, E, Q, w, o, N, k) {
    for (; N < 0; ) N += Math.PI * 2;
    for (; k <= N; ) k += Math.PI * 2;
    const i = [];
    if (Math.abs(Q) < 1e-12 || Math.abs(w) < 1e-12)
      for (let H = 0; H < 4; H++)
        i.push(H / 2 * Math.PI);
    else
      i[0] = Math.atan(-w * o / Q) - Math.PI, i[1] = Math.atan(Q * o / w) - Math.PI, i[2] = i[0] - Math.PI, i[3] = i[1] - Math.PI;
    for (let H = 4; H >= 0; H--) {
      for (; i[H] < N; ) i[H] += Math.PI * 2;
      i[H] > k && i.splice(H, 1);
    }
    i.push(N), i.push(k);
    const L = i.map((H) => ({ x: Math.cos(H), y: Math.sin(H) })), U = [
      [Q, -w * o],
      [w, Q * o]
    ];
    return L.map((H) => ({
      x: H.x * U[0][0] + H.y * U[0][1] + A,
      y: H.x * U[1][0] + H.y * U[1][1] + E
    })).reduce(
      (H, S) => (H.expandByPoint(S), H),
      new yA()
    );
  }
  ellipse(A) {
    const { bbox: E, element: Q } = this.ellipseOrArc(
      A.center.x,
      A.center.y,
      A.majorAxisEndPoint.x,
      A.majorAxisEndPoint.y,
      A.axisRatio,
      A.startAngle,
      A.endAngle
    );
    return {
      bbox: E,
      element: Q
    };
  }
  arc(A) {
    const { bbox: E, element: Q } = this.ellipseOrArc(
      A.center.x,
      A.center.y,
      A.radius,
      0,
      1,
      A.startAngle,
      A.endAngle
    );
    return {
      bbox: E,
      element: Q
    };
  }
  dimension(A) {
    const E = this.blockMap.get(A.name);
    return E ? {
      bbox: E.bbox,
      element: `<use href="#${A.name}" />`
    } : null;
  }
  insert(A) {
    const E = this.blockMap.get(A.name);
    if (E) {
      const Q = A.insertionPoint, w = A.rotation * (180 / Math.PI), o = `translate(${Q.x},${Q.y}) rotate(${w}) scale(${A.xScale},${A.yScale})`;
      return {
        bbox: E.bbox.clone().transform(
          { x: A.xScale, y: A.yScale },
          { x: Q.x, y: Q.y }
        ).rotate(A.rotation, Q),
        element: `<use href="#${A.name}" transform="${o}" />`
      };
    }
    return null;
  }
  block(A, E) {
    const Q = A.entities, { bbox: w, elements: o } = Q.reduce(
      (N, k) => {
        const i = this.entityToBoundsAndElement(k);
        if (i) {
          const { bbox: L, element: U } = i;
          L.valid && (N.bbox.expandByPoint(L.min), N.bbox.expandByPoint(L.max));
          const J = this.getEntityColor(E.tables.LAYER.entries, k), y = k.type == "TEXT" || k.type == "MTEXT" ? J.cssColor : "none";
          J.isByBlock ? N.elements.push(`<g id="${k.handle}">${U}</g>`) : N.elements.push(
            `<g id="${k.handle}" stroke="${J.cssColor}" fill="${y}">${U}</g>`
          );
        }
        return N;
      },
      {
        bbox: new yA(),
        elements: []
      }
    );
    return w.valid ? {
      bbox: w,
      element: `<g id="${A.name}">${o.join(`
`)}</g>`
    } : null;
  }
  entityToBoundsAndElement(A) {
    let E = null;
    switch (A.type) {
      case "ARC":
        E = this.arc(A);
        break;
      case "CIRCLE":
        E = this.circle(A);
        break;
      case "DIMENSION":
        E = this.dimension(A);
        break;
      case "ELLIPSE":
        E = this.ellipse(A);
        break;
      case "INSERT":
        E = this.insert(A);
        break;
      case "LINE":
        E = this.line(A);
        break;
      case "LWPOLYLINE": {
        const Q = A, w = !!(Q.flag & 512), o = wI(Q, w);
        E = this.vertices(o, w);
        break;
      }
      case "MTEXT":
        E = this.mtext(A);
        break;
      case "SPLINE": {
        const Q = A;
        E = this.vertices(
          this.interpolateBSpline(
            Q.controlPoints,
            Q.degree,
            Q.knots,
            25,
            Q.weights
          )
        );
        break;
      }
      case "POLYLINE":
        break;
      case "RAY":
        E = this.ray(A);
        break;
      case "TABLE":
      case "ACAD_TABLE":
        E = this.table(A);
        break;
      case "TEXT":
        E = this.text(A);
        break;
      case "XLINE":
        E = this.xline(A);
        break;
      default:
        E = null;
        break;
    }
    return E ? this.addFlipXIfApplicable(A, E) : null;
  }
  getEntityColor(A, E) {
    const Q = new DI();
    if (E.colorIndex != null ? Q.colorIndex = E.colorIndex : E.colorName ? Q.colorName = E.colorName : E.color != null && (Q.color = E.color), Q.colorIndex == 7 && (Q.colorIndex = 256), Q.isByLayer) {
      const w = A.find(
        (o) => o.name === E.layer
      );
      w != null && (Q.colorIndex = w.colorIndex);
    }
    return Q.color == null && (Q.color = 16777215), Q;
  }
  convert(A) {
    let E = null;
    this.blockMap.clear();
    let Q = "";
    A.tables.BLOCK_RECORD.entries.forEach((N) => {
      if (DB(N.name))
        E = N;
      else {
        const k = this.block(N, A);
        k && (Q += k.element, this.blockMap.set(N.name, k));
      }
    });
    const w = this.block(E, A), o = w && w.bbox.valid ? {
      x: w.bbox.min.x,
      y: -w.bbox.max.y,
      width: w.bbox.max.x - w.bbox.min.x,
      height: w.bbox.max.y - w.bbox.min.y
    } : {
      x: 0,
      y: 0,
      width: 0,
      height: 0
    };
    return `<?xml version="1.0"?>
<svg
  xmlns="http://www.w3.org/2000/svg"
  xmlns:xlink="http://www.w3.org/1999/xlink" version="1.1"
  preserveAspectRatio="xMinYMin meet"
  viewBox="${o.x} ${o.y} ${o.width} ${o.height}"
  width="100%" height="100%"
>
  <defs>${Q}</defs>
  <g stroke="#000000" stroke-width="0.1%" fill="none" transform="matrix(1,0,0,-1,0,0)">
    ${w ? w.element : ""}
  </g>
</svg>`;
  }
}
const KB = class GB {
  constructor(A) {
    return EA(this, "wasmInstance"), EA(this, "decoder"), this.wasmInstance = A, new Proxy(this, {
      get: (E, Q, w) => Q in E ? Reflect.get(E, Q, w) : Reflect.get(E.wasmInstance, Q, w)
    });
  }
  dwg_read_data(A, E) {
    if (E == sQ.DWG) {
      const Q = "tmp.dwg";
      try {
        if(A.blob){
          mountReference(this.wasmInstance.FS,Q,A.blob);
        }else{
          this.wasmInstance.FS.writeFile(Q,new Uint8Array(A),{canOwn:true});
        }
        const w = this.wasmInstance.dwg_read_file(Q);
        if (w.error & IB.OUTOFMEM)
          throw this.wasmInstance.dwg_abandon(w.data), new Error(
            "Failed to decode DWG: out of WASM memory. Rebuild with pnpm build:wasm (INITIAL_MEMORY=1GB) or use a smaller file."
          );
        return w.error != 0, w.data;
      } finally {
        this.wasmInstance.FS.analyzePath(Q, !1).exists && this.wasmInstance.FS.unlink(Q);
      }
    }
  }
  /**
   * Converts DWG file content to DXF file content.
   * @param fileContent DWG file content.
   * @returns Returns DXF file content if conversion succeeds. Otherwise returns null.
   */
  dwg_write_dxf(A) {
    const E = "tmp.dwg", Q = "tmp.dxf";
    try {
      return this.wasmInstance.FS.writeFile(
        E,
        new Uint8Array(A)
      ), this.wasmInstance.dwg_write_dxf(
        E,
        Q
      ) != 0 ? null : this.wasmInstance.FS.readFile(Q);
    } finally {
      this.wasmInstance.FS.analyzePath(E, !1).exists && this.wasmInstance.FS.unlink(E), this.wasmInstance.FS.analyzePath(Q, !1).exists && this.wasmInstance.FS.unlink(Q);
    }
  }
  /**
   * Gets the version of the dwg.
   * @param data Pointer to Dwg_Data instance.
   * @returns Return the version of the dwg
   */
  dwg_get_version_type(A) {
    const E = this.wasmInstance.dwg_get_version_type(A);
    return _C[E];
  }
  /**
   * Gets code page of the dwg.
   * @param data Pointer to Dwg_Data instance.
   * @returns Return code page of the dwg
   */
  dwg_get_codepage(A) {
    return this.wasmInstance.dwg_get_codepage(A);
  }
  /**
   * Extracts thumbnail image from dwg.
   * @param data Pointer to Dwg_Data instance.
   * @returns Return thumbnail image data
   */
  dwg_bmp(A) {
    return this.wasmInstance.dwg_bmp(A);
  }
  /**
   * Returns the number of classes in dwg file.
   * @param data Pointer to Dwg_Data instance.
   * @returns Returns the number of classes in dwg file.
   */
  dwg_get_num_classes(A) {
    return this.wasmInstance.dwg_get_num_classes(A);
  }
  /**
   * Returns the nth class in dwg file.
   * @param data Pointer to Dwg_Data instance.
   * @param index Index of the class
   * @returns Returns the nth class in dwg file.
   */
  dwg_get_class(A, E) {
    return this.wasmInstance.dwg_get_class(A, E);
  }
  /**
   * Converts Dwg_Data instance to DwgDatabase instance. DwgDatabase instance doesn't depend on
   * Dwg_Data instance any more after conversion. So you can call function dwg_free to free memory
   * occupied by Dwg_Data.
   * @param data Pointer to Dwg_Data instance.
   * @returns Returns the converted DwgDatabase.
   */
  convert(A) {
    const E = this.dwg_get_codepage(A), Q = _Q(E);
    return this.decoder = new TextDecoder(Q), new QB(this).convert(A);
  }
  /**
   * Converts Dwg_Data instance to DwgDatabase instance and returns conversion statistics.
   * DwgDatabase instance doesn't depend on Dwg_Data instance any more after conversion.
   * So you can call function dwg_free to free memory occupied by Dwg_Data.
   * @param data Pointer to Dwg_Data instance.
   * @returns Returns the converted DwgDatabase and conversion statistics.
   */
  convertEx(A) {
    const E = this.dwg_get_codepage(A), Q = _Q(E);
    this.decoder = new TextDecoder(Q);
    const w = new QB(this);
    return {
      database: w.convert(A),
      stats: w.getConversionStats()
    };
  }
  /**
   * Converts DwgDatabase instance to svg string.
   * @param data DwgDatabase instance.
   * @returns Returns the converted svg string.
   */
  dwg_to_svg(A) {
    return new KI().convert(A);
  }
  /**
   * Frees the whole DWG. all tables, sections, objects, ...
   * @param data Pointer to Dwg_Data instance.
   */
  dwg_free(A) {
    if (A)
      try {
        this.wasmInstance.dwg_free(A);
      } catch {
        try {
          this.wasmInstance.dwg_abandon(A);
        } catch {
        }
      }
  }
  /**
   * Frees the object (all three structs and its fields)
   * @group Dwg_Object Methods
   * @param ptr Pointer to one Dwg_Object instance.
   */
  dwg_free_object(A) {
    this.wasmInstance.dwg_free_object(A);
  }
  /**
   * Gets an object by its handle.
   * @group Handle Conversion Methods
   * @param data Pointer to Dwg_Data instance.
   * @param ref_ptr Pointer to Dwg_Object_Ref instance.
   * @returns Returns the object whose handle is equal to the given handle.
   */
  dwg_ref_object(A, E) {
    return this.wasmInstance.dwg_ref_object(A, E);
  }
  /**
   * Gets an object by its handle without warning message.
   * @group Handle Conversion Methods
   * @param data Pointer to Dwg_Data instance.
   * @param ref_ptr Pointer to Dwg_Object_Ref instance.
   * @returns Returns the object whose handle is equal to the given handle.
   */
  dwg_ref_object_silent(A, E) {
    return this.wasmInstance.dwg_ref_object_silent(A, E);
  }
  /**
   * Gets an object given its handle and relative base object.
   * @group Handle Conversion Methods
   * @param data Pointer to Dwg_Data instance.
   * @param ref_ptr Pointer to Dwg_Object_Ref instance.
   * @param obj_ptr Pointer to the relative base object (Dwg_Object instance).
   * @returns Returns the object given its handle and relative base object.
   */
  dwg_ref_object_relative(A, E, Q) {
    return this.wasmInstance.dwg_ref_object_relative(A, E, Q);
  }
  /**
   * Resolves handle absref value to Dwg_Object instance.
   * @group Handle Conversion Methods
   * @param data Pointer to Dwg_Data instance.
   * @param absref Handle absref value.
   * @returns Returns the object with the given handle absref value.
   */
  dwg_resolve_handle(A, E) {
    return this.wasmInstance.dwg_resolve_handle(A, E);
  }
  /**
   * Resolves handle absref value to Dwg_Object instance without warning message.
   * @group Handle Conversion Methods
   * @param data Pointer to Dwg_Data instance.
   * @param absref Handle absref value.
   * @returns Returns the object with the given handle absref value.
   */
  dwg_resolve_handle_silent(A, E) {
    return this.wasmInstance.dwg_resolve_handle_silent(A, E);
  }
  /**
   * Sets ref->absolute_ref from the specified obj for a subsequent dwg_resolve_handle
   * @group Handle Conversion Methods
   * @param ref_ptr Pointer to Dwg_Object_Ref instance.
   * @param obj_ptr Pointer to Dwg_Object instance.
   * @returns Returns 1 if set absref value correctly. Otherwise, return 0.
   */
  dwg_resolve_handleref(A, E) {
    return this.wasmInstance.dwg_resolve_handleref(A, E);
  }
  /**
   * Returns the absolute handle reference of one Dwg_Object_Ref instance.
   * @group Handle Conversion Methods
   * @returns Returns null when the reference or absolute_ref is absent.
   */
  dwg_ref_get_absref(A) {
    if (!A) return null;
    const E = this.wasmInstance.dwg_ref_get_absref(A);
    return E === 0 ? null : E;
  }
  /**
   * Returns the handle value of one Dwg_Object_Ref instance.
   * @group Handle Conversion Methods
   * @returns Returns null when the reference or handle value is absent.
   */
  dwg_ref_get_handle_value(A) {
    if (!A) return null;
    const E = this.wasmInstance.dwg_ref_get_handle_value(A);
    return E === 0n ? null : E;
  }
  /**
   * Returns the absolute_ref of one Dwg_Object_Ref instance as bigint.
   * @group Handle Conversion Methods
   * @returns Returns null when the reference or absolute_ref is absent.
   */
  dwg_ref_get_handle_absolute_ref(A) {
    if (!A) return null;
    const E = this.wasmInstance.dwg_ref_get_handle_absolute_ref(A);
    return E === 0n ? null : E;
  }
  /**
   * Returns the handle value of one Dwg_Object instance.
   * @group Handle Conversion Methods
   * @returns Returns null when the object or handle value is absent.
   */
  dwg_obj_get_handle_value(A) {
    if (!A) return null;
    const E = this.wasmInstance.dwg_obj_get_handle_value(A);
    return E === 0n ? null : E;
  }
  /**
   * Returns the absolute_ref of one Dwg_Object_Ref as uppercase hex handle id.
   * @group Handle Conversion Methods
   */
  dwg_ref_get_id(A) {
    const E = this.dwg_ref_get_absref(A);
    return E == null ? void 0 : E.toString(16).toUpperCase();
  }
  /**
   * Returns object (such as line type, layer name, dimension style, and etc.) name by its handle.
   * @group Handle Conversion Methods
   * @param ref_ptr Pointer to Dwg_Object_Ref instance.
   * @returns Returns object name by its handle.
   */
  dwg_ref_get_object_name(A) {
    const E = this.wasmInstance, Q = E.dwg_ref_get_object(A), w = E.dwg_object_to_object_tio(Q);
    return this.dwg_dynapi_entity_data(w, "name");
  }
  /**
   * Converts Dwg_Object_Object instance to Dwg_Object instance.
   * @group Object Conversion Methods
   * @param obj_ptr Pointer to Dwg_Object_Object instance.
   * @returns Returns one pointer to Dwg_Object instance.
   */
  dwg_obj_obj_to_object(A) {
    return this.wasmInstance.dwg_obj_obj_to_object(A);
  }
  /**
   * Converts Dwg_Object_* instance to Dwg_Object instance.
   * @group Object Conversion Methods
   * @param obj_generic_ptr Pointer to Dwg_Object_* instance.
   * @returns Returns one pointer to Dwg_Object instance.
   */
  dwg_obj_generic_to_object(A) {
    return this.wasmInstance.dwg_obj_generic_to_object(A);
  }
  /**
   * Converts Dwg_Object instance to Dwg_Object_Object instance.
   * @group Object Conversion Methods
   * @param obj_ptr Pointer to Dwg_Object instance.
   * @returns Returns one pointer to Dwg_Object_Object instance.
   */
  dwg_object_to_object(A) {
    return this.wasmInstance.dwg_object_to_object(A);
  }
  /**
   * Gets Dwg_Object_* instance (such as Dwg_Entity_LAYER, Dwg_Entity_STYLE, and etc.)
   * from Dwg_Object instance.
   * @group Object Conversion Methods
   * @param obj_ptr Pointer to Dwg_Object instance.
   * @returns Returns one pointer to Dwg_Object_Object_TIO_Ptr instance.
   */
  dwg_object_to_object_tio(A) {
    return this.wasmInstance.dwg_object_to_object_tio(A);
  }
  /**
   * Converts Dwg_Object instance to Dwg_Object_Entity instance.
   * @group Object Conversion Methods
   * @param obj_ptr Pointer to Dwg_Object instance.
   * @returns Returns one pointer to Dwg_Object_Entity instance.
   */
  dwg_object_to_entity(A) {
    return this.wasmInstance.dwg_object_to_entity(A);
  }
  /**
   * Gets Dwg_Entity_* instance (such as Dwg_Entity_LINE, Dwg_Entity_SPLINE, and etc.)
   * from Dwg_Object instance.
   * @group Object Conversion Methods
   * @param obj_ptr Pointer to Dwg_Object instance.
   * @returns Returns one pointer to Dwg_Object_Object_TIO_Ptr instance.
   */
  dwg_object_to_entity_tio(A) {
    return this.wasmInstance.dwg_object_to_entity_tio(A);
  }
  /**
   * Returns all of entities in the model space. Each item in returned array
   * is one Dwg_Object pointer (Dwg_Object*).
   * @group GetAll Methods
   * @param data Pointer to Dwg_Data instance.
   * @returns Returns all of entities in the model space.
   */
  dwg_getall_entities_in_model_space(A) {
    const E = this.wasmInstance, Q = E.dwg_model_space_object(A), w = [];
    let o = E.get_first_owned_entity(Q);
    for (; o; )
      w.push(o), o = E.get_next_owned_entity(Q, o);
    return w;
  }
  /**
   * Returns all of objects in Dwg_Data instance with the specified type.
   * @group GetAll Methods
   * @param data Pointer to Dwg_Data instance.
   * @param type Object type.
   * @returns Returns all of objects with the specified type.
   */
  dwg_getall_object_by_type(A, E) {
    const Q = this.wasmInstance, w = Q.dwg_get_num_objects(A), o = [];
    for (let N = 0; N < w; N++) {
      const k = Q.dwg_get_object(A, N), i = Q.dwg_object_to_object_tio(k);
      i && Q.dwg_object_get_fixedtype(k) == E && o.push(i);
    }
    return o;
  }
  /**
   * Returns all of objects in Dwg_Data instance with the specified type.
   * @group GetAll Methods
   * @param data Pointer to Dwg_Data instance.
   * @param type Object type.
   * @returns Returns all of objects with the specified type.
   */
  dwg_getall_entity_by_type(A, E) {
    const Q = this.wasmInstance, w = Q.dwg_get_num_objects(A), o = [];
    for (let N = 0; N < w; N++) {
      const k = Q.dwg_get_object(A, N), i = Q.dwg_object_to_entity_tio(k);
      i && Q.dwg_object_get_fixedtype(k) == E && o.push(i);
    }
    return o;
  }
  /**
   * Returns all of layer objects in Dwg_Data instance.
   * @group GetAll Methods
   * @param data Pointer to Dwg_Data instance.
   * @returns Returns all of layer objects in Dwg_Data instance.
   */
  dwg_getall_LAYER(A) {
    return this.dwg_getall_object_by_type(A, P.DWG_TYPE_LAYER);
  }
  /**
   * Returns all of line type objects in Dwg_Data instance.
   * @group GetAll Methods
   * @param data Pointer to Dwg_Data instance.
   * @returns Returns all of line type objects in Dwg_Data instance.
   */
  dwg_getall_LTYPE(A) {
    return this.dwg_getall_object_by_type(A, P.DWG_TYPE_LTYPE);
  }
  /**
   * Returns all of text style objects in Dwg_Data instance.
   * @group GetAll Methods
   * @param data Pointer to Dwg_Data instance.
   * @returns Returns all of text style objects in Dwg_Data instance.
   */
  dwg_getall_STYLE(A) {
    return this.dwg_getall_object_by_type(A, P.DWG_TYPE_STYLE);
  }
  /**
   * Returns all of dimension style objects in Dwg_Data instance.
   * @group GetAll Methods
   * @param data Pointer to Dwg_Data instance.
   * @returns Returns all of dimension style objects in Dwg_Data instance.
   */
  dwg_getall_DIMSTYLE(A) {
    return this.dwg_getall_object_by_type(
      A,
      P.DWG_TYPE_DIMSTYLE
    );
  }
  /**
   * Returns all of viewport objects in Dwg_Data instance.
   * @group GetAll Methods
   * @param data Pointer to Dwg_Data instance.
   * @returns Returns all of viewport objects in Dwg_Data instance.
   */
  dwg_getall_VPORT(A) {
    return this.dwg_getall_object_by_type(A, P.DWG_TYPE_VPORT);
  }
  /**
   * Returns all of layout objects in Dwg_Data instance.
   * @group GetAll Methods
   * @param data Pointer to Dwg_Data instance.
   * @returns Returns all of layout objects in Dwg_Data instance.
   */
  dwg_getall_LAYOUT(A) {
    return this.dwg_getall_object_by_type(A, P.DWG_TYPE_LAYOUT);
  }
  /**
   * Returns all of block objects in Dwg_Data instance.
   * @group GetAll Methods
   * @param data Pointer to Dwg_Data instance.
   * @returns Returns all of block objects in Dwg_Data instance.
   */
  dwg_getall_BLOCK(A) {
    return this.dwg_getall_object_by_type(A, P.DWG_TYPE_BLOCK);
  }
  /**
   * Returns all of block header objects in Dwg_Data instance.
   * @group GetAll Methods
   * @param data Pointer to Dwg_Data instance.
   * @returns Returns all of block header objects in Dwg_Data instance.
   */
  dwg_getall_BLOCK_HEADER(A) {
    return this.dwg_getall_object_by_type(
      A,
      P.DWG_TYPE_BLOCK_HEADER
    );
  }
  /**
   * Returns all of image definition objects in Dwg_Data instance.
   * @group GetAll Methods
   * @param data Pointer to Dwg_Data instance.
   * @returns Returns all of image definition objects in Dwg_Data instance.
   */
  dwg_getall_IMAGEDEF(A) {
    return this.dwg_getall_object_by_type(
      A,
      P.DWG_TYPE_IMAGEDEF
    );
  }
  /**
   * Returns all of 2d vertex objects in Dwg_Data instance.
   * @group GetAll Methods
   * @param data Pointer to Dwg_Data instance.
   * @returns Returns all of 2d vertex objects in Dwg_Data instance.
   */
  dwg_getall_VERTEX_2D(A) {
    return this.dwg_getall_entity_by_type(
      A,
      P.DWG_TYPE_VERTEX_2D
    );
  }
  /**
   * Returns all of 3d vertex objects in Dwg_Data instance.
   * @group GetAll Methods
   * @param data Pointer to Dwg_Data instance.
   * @returns Returns all of 3d vertex objects in Dwg_Data instance.
   */
  dwg_getall_VERTEX_3D(A) {
    return this.dwg_getall_entity_by_type(
      A,
      P.DWG_TYPE_VERTEX_3D
    );
  }
  /**
   * Returns all of 2d polyline entities in Dwg_Data instance.
   * @group GetAll Methods
   * @param data Pointer to Dwg_Data instance.
   * @returns Returns all of 2d polyline entities in Dwg_Data instance.
   */
  dwg_getall_POLYLINE_2D(A) {
    return this.dwg_getall_entity_by_type(
      A,
      P.DWG_TYPE_POLYLINE_2D
    );
  }
  /**
   * Returns all of 3d polyline entities in Dwg_Data instance.
   * @group GetAll Methods
   * @param data Pointer to Dwg_Data instance.
   * @returns Returns all of 3d polyline entities in Dwg_Data instance.
   */
  dwg_getall_POLYLINE_3D(A) {
    return this.dwg_getall_entity_by_type(
      A,
      P.DWG_TYPE_POLYLINE_3D
    );
  }
  /**
   * Returns all of image entities in Dwg_Data instance.
   * @group GetAll Methods
   * @param data Pointer to Dwg_Data instance.
   * @returns Returns all of image entities in Dwg_Data instance.
   */
  dwg_getall_IMAGE(A) {
    return this.dwg_getall_entity_by_type(A, P.DWG_TYPE_IMAGE);
  }
  /**
   * Returns all of lwpolyline entities in Dwg_Data instance.
   * @group GetAll Methods
   * @param data Pointer to Dwg_Data instance.
   * @returns Returns all of lwpolyline entities in Dwg_Data instance.
   */
  dwg_getall_LWPOLYLINE(A) {
    return this.dwg_getall_entity_by_type(
      A,
      P.DWG_TYPE_LWPOLYLINE
    );
  }
  /**
   * Converts one C++ handle array to one JavaScript Dwg_Object_Ref array.
   * @group Array Methods
   * @param ptr Pointer to C++ handle array.
   * @param size The size of C++ handle array.
   * @returns Returns one JavaScript Dwg_Object_Ref array from the specified C++ handle array.
   */
  dwg_ptr_to_object_ref_array(A, E) {
    return this.wasmInstance.dwg_ptr_to_object_ref_array(A, E);
  }
  /**
   * Converts one C++ handle array to one JavaScript Dwg_Object_Ref_Ptr array.
   * @group Array Methods
   * @param ptr Pointer to C++ handle array.
   * @param size The size of C++ handle array.
   * @returns Returns one JavaScript Dwg_Object_Ref_Ptr array from the specified C++ handle array.
   */
  dwg_ptr_to_object_ref_ptr_array(A, E) {
    return this.wasmInstance.dwg_ptr_to_object_ref_ptr_array(A, E);
  }
  /**
   * Converts one C++ wchar_t* array to one JavaScript string array.
   * @group Array Methods
   * @param ptr Pointer to C++ wchar_t* array.
   * @param size The size of C++ wchar_t* array.
   * @returns Returns one JavaScript string array from the specified C++ wchar_t* array.
   */
  dwg_ptr_to_wchar_string_array(A, E) {
    return this.wasmInstance.dwg_ptr_to_wchar_string_array(A, E);
  }
  /**
   * Converts one C++ unsigned char array to one JavaScript number array.
   * @group Array Methods
   * @param ptr Pointer to C++ unsigned char array.
   * @param size The size of C++ unsigned char array.
   * @returns Returns one JavaScript number array from the specified C++ unsigned char array.
   */
  dwg_ptr_to_unsigned_char_array(A, E) {
    return this.wasmInstance.dwg_ptr_to_unsigned_char_array(A, E);
  }
  /**
   * Converts one C++ signed char array to one JavaScript number array.
   * @group Array Methods
   * @param ptr Pointer to C++ signed char array.
   * @param size The size of C++ signed char array.
   * @returns Returns one JavaScript number array from the specified C++ signed char array.
   */
  dwg_ptr_to_signed_char_array(A, E) {
    return this.wasmInstance.dwg_ptr_to_signed_char_array(A, E);
  }
  /**
   * Converts one C++ unsigned int16 array to one JavaScript number array.
   * @group Array Methods
   * @param ptr Pointer to C++ unsigned int16 array.
   * @param size The size of C++ unsigned int16 array.
   * @returns Returns one JavaScript number array from the specified C++ unsigned int16 array.
   */
  dwg_ptr_to_uint16_t_array(A, E) {
    return this.wasmInstance.dwg_ptr_to_uint16_t_array(A, E);
  }
  /**
   * Converts one C++ int16 array to one JavaScript number array.
   * @group Array Methods
   * @param ptr Pointer to C++ int16 array.
   * @param size The size of C++ int16 array.
   * @returns Returns one JavaScript number array from the specified C++ int16 array.
   */
  dwg_ptr_to_int16_t_array(A, E) {
    return this.wasmInstance.dwg_ptr_to_int16_t_array(A, E);
  }
  /**
   * Converts one C++ unsigned int32 array to one JavaScript number array.
   * @group Array Methods
   * @param ptr Pointer to C++ unsigned int32 array.
   * @param size The size of C++ unsigned int32 array.
   * @returns Returns one JavaScript number array from the specified C++ unsigned int32 array.
   */
  dwg_ptr_to_uint32_t_array(A, E) {
    return this.wasmInstance.dwg_ptr_to_uint32_t_array(A, E);
  }
  /**
   * Converts one C++ int32 array to one JavaScript number array.
   * @group Array Methods
   * @param ptr Pointer to C++ int32 array.
   * @param size The size of C++ int32 array.
   * @returns Returns one JavaScript number array from the specified C++ int32 array.
   */
  dwg_ptr_to_int32_t_array(A, E) {
    return this.wasmInstance.dwg_ptr_to_int32_t_array(A, E);
  }
  /**
   * Converts one C++ unsigned int64 array to one JavaScript number array.
   * @group Array Methods
   * @param ptr Pointer to C++ unsigned int64 array.
   * @param size The size of C++ unsigned int64 array.
   * @returns Returns one JavaScript number array from the specified C++ unsigned int64 array.
   */
  dwg_ptr_to_uint64_t_array(A, E) {
    return this.wasmInstance.dwg_ptr_to_uint64_t_array(A, E);
  }
  /**
   * Converts one C++ int64 array to one JavaScript number array.
   * @group Array Methods
   * @param ptr Pointer to C++ int64 array.
   * @param size The size of C++ int64 array.
   * @returns Returns one JavaScript number array from the specified C++ int64 array.
   */
  dwg_ptr_to_int64_t_array(A, E) {
    return this.wasmInstance.dwg_ptr_to_int64_t_array(A, E);
  }
  /**
   * Converts one C++ double array to one JavaScript number array.
   * @group Array Methods
   * @param ptr Pointer to C++ double array.
   * @param size The size of C++ double array.
   * @returns Returns one JavaScript number array from the specified C++ double array.
   */
  dwg_ptr_to_double_array(A, E) {
    return this.wasmInstance.dwg_ptr_to_double_array(A, E);
  }
  /**
   * Converts one C++ 2d point array to one JavaScript 2d point array.
   * @group Array Methods
   * @param ptr Pointer to C++ 2d point array.
   * @param size The size of C++ 2 point array.
   * @returns Returns one JavaScript 2d point array from the specified C++ 2d point array.
   */
  dwg_ptr_to_point2d_array(A, E) {
    return this.wasmInstance.dwg_ptr_to_point2d_array(A, E);
  }
  /**
   * Converts one C++ 3d point array to one JavaScript 3d point array.
   * @group Array Methods
   * @param ptr Pointer to C++ 3d point array.
   * @param size The size of C++ 3d point array.
   * @returns Returns one JavaScript 3d point array from the specified C++ 3d point array.
   */
  dwg_ptr_to_point3d_array(A, E) {
    return this.wasmInstance.dwg_ptr_to_point3d_array(A, E);
  }
  /**
   * Converts one C++ 4d point array to one JavaScript 4d point array.
   * @group Array Methods
   * @param ptr Pointer to C++ 4d point array.
   * @param size The size of C++ 4d point array.
   * @returns Returns one JavaScript 4d point array from the specified C++ 4d point array.
   */
  dwg_ptr_to_point4d_array(A, E) {
    return this.wasmInstance.dwg_ptr_to_point4d_array(A, E);
  }
  /**
   * Converts one C++ line type array to one JavaScript line type array.
   * @group Array Methods
   * @param ptr Pointer to C++ line type array.
   * @param size The size of C++ line type array.
   * @returns Returns one JavaScript line type array from the specified C++ line type array.
   */
  dwg_ptr_to_ltype_dash_array(A, E) {
    return this.wasmInstance.dwg_ptr_to_ltype_dash_array(A, E);
  }
  /**
   * Converts one C++ table cell array to one JavaScript table cell array.
   * @group Array Methods
   * @group Dwg_Entity_TABLE Methods
   * @param ptr Pointer to C++ table cell array.
   * @param size The size of C++ table cell array.
   * @returns Returns one JavaScript table cell array from the specified C++ table cell array.
   */
  dwg_ptr_to_table_cell_array(A, E) {
    return this.wasmInstance.dwg_ptr_to_table_cell_array(A, E);
  }
  /**
   * Converts one C++ hatch definition line array to one JavaScript hatch definition line array.
   * @group Array Methods
   * @group Dwg_Entity_HATCH Methods
   * @param ptr Pointer to C++ hatch definition line array.
   * @param size The size of C++ hatch definition line array.
   * @returns Returns one JavaScript hatch definition line array from the specified C++ hatch definition line array.
   */
  dwg_ptr_to_hatch_defline_array(A, E) {
    return this.wasmInstance.dwg_ptr_to_hatch_defline_array(A, E);
  }
  /**
   * Converts one C++ hatch path array to one JavaScript hatch path array.
   * @group Array Methods
   * @group Dwg_Entity_HATCH Methods
   * @param ptr Pointer to C++ hatch path array.
   * @param size The size of C++ hatch path array.
   * @returns Returns one JavaScript hatch path array from the specified C++ hatch path array.
   */
  dwg_ptr_to_hatch_path_array(A, E) {
    return this.wasmInstance.dwg_ptr_to_hatch_path_array(A, E);
  }
  /**
   * Converts one C++ hatch gradient color array to one JavaScript hatch gradient color array.
   * @group Array Methods
   * @group Dwg_Entity_HATCH Methods
   * @param ptr Pointer to C++ hatch gradient color array.
   * @param size The size of C++ hatch gradient color array.
   * @returns Returns one JavaScript hatch gradient color array from the specified C++ hatch gradient color array.
   */
  dwg_ptr_to_hatch_gradient_color_array(A, E) {
    return this.wasmInstance.dwg_ptr_to_hatch_gradient_color_array(A, E);
  }
  /**
   * Converts one C++ mline vertex array to one JavaScript mline vertex array.
   * @group Array Methods
   * @group Dwg_Entity_MLINE Methods
   * @param ptr Pointer to C++ mline vertex array.
   * @param size The size of C++ mline vertex array.
   * @returns Returns one JavaScript mline vertex array from the specified C++ mline vertex array.
   */
  dwg_ptr_to_mline_vertex_array(A, E) {
    return this.wasmInstance.dwg_ptr_to_mline_vertex_array(A, E);
  }
  /**
   * Generic field value getter. Used to get the field value of one object or entity.
   * @group Dynamic API Methods
   * @param obj Pointer to one object or entity
   * @param field Field name of one object or entity
   * @returns Returns the field value of one object or entity.
   */
  dwg_dynapi_entity_value(A, E) {
    const Q = this.wasmInstance.dwg_dynapi_entity_value(
      A,
      E
    );
    return Q.bin && this.decoder && (Q.data = this.decoder.decode(Q.bin)), Q;
  }
  /**
   * Returns the decoded field data of one object or entity.
   * @group Dynamic API Methods
   */
  dwg_dynapi_entity_data(A, E) {
    return this.dwg_dynapi_entity_value(A, E).data;
  }
  /**
   * Header field value getter. Used to get the field value of dwg/dxf header.
   * @group Dynamic API Methods
   * @param data Pointer to Dwg_Data instance.
   * @param field Field name of header.
   * @returns Returns the field value of dwg/dxf header.
   */
  dwg_dynapi_header_value(A, E) {
    return this.wasmInstance.dwg_dynapi_header_value(A, E);
  }
  /**
   * Returns the field data of dwg/dxf header.
   * @group Dynamic API Methods
   */
  dwg_dynapi_header_data(A, E) {
    return this.dwg_dynapi_header_value(A, E).data;
  }
  /**
   * The common field value getter. Used to get the value of object or entity common fields.
   * @group Dynamic API Methods
   * @param obj Pointer to one object or entity
   * @param field The name of object or entity common fields.
   * @returns Returns the value of object or entity common fields.
   */
  dwg_dynapi_common_value(A, E) {
    return this.wasmInstance.dwg_dynapi_common_value(A, E);
  }
  /**
   * Returns the field data of object or entity common fields.
   * @group Dynamic API Methods
   */
  dwg_dynapi_common_data(A, E) {
    return this.dwg_dynapi_common_value(A, E).data;
  }
  /**
   * The field of one object or entity may not be primitive type. It means one field may consist of
   * multiple sub-fields. This method is used to get the sub-field value of those complex field.
   * @group Dynamic API Methods
   * @param obj Pointer to one object or entity.
   * @param subclass The class name of the field with complex type.
   * @param field The field name of one object or entit.
   * @returns Returns the sub-field value of one complex field.
   */
  dwg_dynapi_subclass_value(A, E, Q) {
    return this.wasmInstance.dwg_dynapi_subclass_value(A, E, Q);
  }
  /**
   * Returns the sub-field data of one complex field.
   * @group Dynamic API Methods
   */
  dwg_dynapi_subclass_data(A, E, Q) {
    return this.dwg_dynapi_subclass_value(A, E, Q).data;
  }
  /**
   * Returns the struct size of a dynapi subclass.
   */
  dwg_dynapi_subclass_size(A) {
    return this.wasmInstance.dwg_dynapi_subclass_size(A);
  }
  /**
   * Returns the byte offset of a field within an entity struct.
   */
  dwg_dynapi_entity_field_offset(A, E) {
    return this.wasmInstance.dwg_dynapi_entity_field_offset(A, E);
  }
  /**
   * Returns the byte offset of a field within a dynapi subclass struct.
   */
  dwg_dynapi_subclass_field_offset(A, E) {
    return this.wasmInstance.dwg_dynapi_subclass_field_offset(A, E);
  }
  /**
   * Returns the handle of one Dwg_Object instance.
   * @group Dwg_Object Methods
   * @param ptr Pointer to one Dwg_Object instance.
   * @returns Returns the handle of one Dwg_Object instance.
   */
  dwg_object_get_handle_object(A) {
    return this.wasmInstance.dwg_object_get_handle_object(A);
  }
  /**
   * Returns the handle of one Dwg_Object_Object instance.
   * @group Dwg_Object_Object Methods
   * @param ptr Pointer to one Dwg_Object_Object instance.
   * @returns Returns the handle of one Dwg_Object_Object instance.
   */
  dwg_object_object_get_handle_object(A) {
    return this.wasmInstance.dwg_object_object_get_handle_object(A);
  }
  /**
   * Returns the owner handle of one Dwg_Object_Object instance.
   * @group Dwg_Object_Object Methods
   * @param ptr Pointer to one Dwg_Object_Object instance.
   * @returns Returns the owner handle of one Dwg_Object_Object instance.
   */
  dwg_object_object_get_ownerhandle_object(A) {
    return this.wasmInstance.dwg_object_object_get_ownerhandle_object(A);
  }
  /**
   * Returns the handle of one Dwg_Object_Entity instance.
   * @group Dwg_Object_Entity Methods
   * @param ptr Pointer to one Dwg_Object_Entity instance.
   * @returns Returns the handle of one Dwg_Object_Entity instance.
   */
  dwg_object_entity_get_handle_object(A) {
    return this.wasmInstance.dwg_object_entity_get_handle_object(A);
  }
  /**
   * Returns the owner handle of one Dwg_Object_Entity instance.
   * @group Dwg_Object_Entity Methods
   * @param ptr Pointer to one Dwg_Object_Entity instance.
   * @returns Returns the owner handle of one Dwg_Object_Entity instance.
   */
  dwg_object_entity_get_ownerhandle_object(A) {
    return this.wasmInstance.dwg_object_entity_get_ownerhandle_object(A);
  }
  /**
   * Returns hard-owner ID/handle to owner dictionary of one Dwg_Object_Entity instance.
   * @group Dwg_Object_Entity Methods
   * @param ptr Pointer to one Dwg_Object_Entity instance.
   * @returns Returns hard-owner ID/handle to owner dictionary of one Dwg_Object_Entity instance.
   */
  dwg_object_entity_get_xdicobjhandle_object(A) {
    return this.wasmInstance.dwg_object_entity_get_xdicobjhandle_object(A);
  }
  /**
   * Returns the layer handle of one Dwg_Object_Entity instance.
   * @group Dwg_Object_Entity Methods
   * @param ptr Pointer to one Dwg_Object_Entity instance.
   * @returns Returns the layer handle of one Dwg_Object_Entity instance.
   */
  dwg_object_entity_get_layer_object_ref(A) {
    return this.wasmInstance.dwg_object_entity_get_layer_object_ref(A);
  }
  /**
   * Returns the line type handle of one Dwg_Object_Entity instance.
   * @group Dwg_Object_Entity Methods
   * @param ptr Pointer to one Dwg_Object_Entity instance.
   * @returns Returns the line type handle of one Dwg_Object_Entity instance.
   */
  dwg_object_entity_get_ltype_object_ref(A) {
    return this.wasmInstance.dwg_object_entity_get_ltype_object_ref(A);
  }
  /**
   * Returns color value of one Dwg_Object_Entity instance.
   * @group Dwg_Object_Entity Methods
   * @param ptr Pointer to one Dwg_Object_Entity instance.
   * @returns Returns color value of one Dwg_Object_Entity instance.
   */
  dwg_object_entity_get_color_object(A) {
    return this.wasmInstance.dwg_object_entity_get_color_object(A);
  }
  /**
   * Returns xdata of one Dwg_Object_Entity instance.
   * @group Dwg_Object_Entity Methods
   * @param ptr Pointer to one Dwg_Object_Entity instance.
   * @returns Returns xdata of one Dwg_Object_Entity instance.
   */
  dwg_object_entity_get_xdata(A) {
    return this.wasmInstance.dwg_object_entity_get_xdata(A);
  }
  /**
   * Returns the extension dictionary handle of a Dwg_Object_Object instance.
   * @group Dwg_Object_Object Methods
   * @param ptr Pointer to one Dwg_Object_Object instance.
   * @returns Object ref for the extension dictionary, or null when absent.
   */
  dwg_object_object_get_xdicobjhandle_object(A) {
    return this.wasmInstance.dwg_object_object_get_xdicobjhandle_object(A);
  }
  /**
   * Returns XRECORD payload as DXF group-code / value pairs.
   * @group Dwg_Object_XRECORD Methods
   * @param ptr Pointer to one Dwg_Object_XRECORD instance (object tio).
   * @returns Array of `{ code, value }` groups.
   */
  dwg_object_xrecord_get_xdata(A) {
    return this.wasmInstance.dwg_object_xrecord_get_xdata(A) ?? [];
  }
  /**
   * Returns pointer to BLOCK_HEADER owner for generic entity from ent->ownerhandle.
   * @group Dwg_Object_Entity Methods
   * @param ptr Pointer to one Dwg_Object_Entity instance.
   * @returns Returns pointer to BLOCK_HEADER owner.
   */
  dwg_entity_owner(A) {
    return this.wasmInstance.dwg_entity_owner(A);
  }
  /**
   * Returns block name of one Dwg_Entity_* instance with one block field. For example,
   * dimension entities have one 'block' field which represents the block that contains
   * the entities that make up the dimension picture.
   * @group Dwg_Entity_* Methods
   * @param ptr Pointer to one Dwg_Entity_* instance  with one block field.
   * @param field Field name of the block.
   * @returns Returns block name of one Dwg_Entity_* instance.
   */
  dwg_entity_get_block_name(A, E) {
    const Q = this.wasmInstance, w = this.dwg_dynapi_entity_data(A, E), o = Q.dwg_ref_get_object(w), N = Q.dwg_object_to_object_tio(o);
    return this.dwg_entity_block_header_get_block(N).name;
  }
  /**
   * Returns dimension style name of one Dwg_Entity_* instance with one dimension style
   * field.
   * @group Dwg_Entity_* Methods
   * @param ptr Pointer to one Dwg_Entity_* instance.
   * @param field Field name of the dimension style.
   * @returns Returns dimension style name of one Dwg_Entity_* instance.
   */
  dwg_entity_get_dimstyle_name(A, E = "dimstyle") {
    const Q = this.wasmInstance, w = this.dwg_dynapi_entity_data(A, E), o = Q.dwg_ref_get_object(w), N = Q.dwg_object_to_object_tio(o);
    return this.dwg_dynapi_entity_data(N, "name");
  }
  /**
   * Returns block entity pointed by the specified block header.
   * @group Dwg_Entity_BLOCK_HEADER Methods
   * @param ptr Pointer to one Dwg_Entity_BLOCK_HEADER instance.
   * @returns Returns block entity pointed by the specified block header.
   */
  dwg_entity_block_header_get_block(A) {
    const E = this.wasmInstance, Q = this.dwg_dynapi_entity_data(A, "block_entity"), w = E.dwg_ref_get_object(Q), o = E.dwg_object_to_entity_tio(w), N = this.dwg_dynapi_entity_data(o, "name"), k = this.dwg_dynapi_entity_data(o, "base_pt");
    return {
      name: N,
      base_pt: k
      // preR13 only
    };
  }
  /**
   * Returns preview image of the block pointed by the specified block header.
   * @group Dwg_Entity_BLOCK_HEADER Methods
   * @param ptr Pointer to one Dwg_Entity_BLOCK_HEADER instance.
   * @returns Returns preview image of the block pointed by the specified block header.
   */
  dwg_entity_block_header_get_preview(A) {
    const E = this.wasmInstance;
    if (typeof E.dwg_entity_block_header_get_preview != "function")
      return null;
    const Q = E.dwg_entity_block_header_get_preview(A);
    return (Q == null ? void 0 : Q.data) ?? null;
  }
  /**
   * Returns preview binary data of one entity (common entity preview field).
   * For PROXY_ENTITY this contains the proxy graphics data.
   */
  dwg_entity_get_preview(A) {
    const E = this.wasmInstance;
    if (typeof E.dwg_entity_get_preview != "function")
      return null;
    const Q = E.dwg_entity_get_preview(A);
    return (Q == null ? void 0 : Q.data) ?? null;
  }
  /**
   * Returns entity binary data of one Dwg_Entity_PROXY_ENTITY instance.
   * @group Dwg_Entity_PROXY_ENTITY Methods
   * @param ptr Pointer to one Dwg_Entity_PROXY_ENTITY instance.
   * @returns Entity data bytes, or null when absent.
   */
  dwg_entity_proxy_entity_get_entity_data(A) {
    const E = this.wasmInstance;
    if (typeof E.dwg_entity_proxy_entity_get_entity_data != "function")
      return null;
    const Q = E.dwg_entity_proxy_entity_get_entity_data(A);
    return (Q == null ? void 0 : Q.data) ?? null;
  }
  /**
   * Returns binary OLE payload of one Dwg_Entity_OLE2FRAME instance.
   * Uses data_size so embedded NUL bytes are preserved (unlike dynapi TF).
   * @group Dwg_Entity_OLE2FRAME Methods
   */
  dwg_entity_ole2frame_get_data(A) {
    const E = this.wasmInstance;
    if (typeof E.dwg_entity_ole2frame_get_data != "function")
      return null;
    const Q = E.dwg_entity_ole2frame_get_data(A);
    return (Q == null ? void 0 : Q.data) ?? null;
  }
  /**
   * Returns binary OLE payload of one Dwg_Entity_OLEFRAME instance.
   * Uses data_size so embedded NUL bytes are preserved (unlike dynapi TF).
   * @group Dwg_Entity_OLEFRAME Methods
   */
  dwg_entity_oleframe_get_data(A) {
    const E = this.wasmInstance;
    if (typeof E.dwg_entity_oleframe_get_data != "function")
      return null;
    const Q = E.dwg_entity_oleframe_get_data(A);
    return (Q == null ? void 0 : Q.data) ?? null;
  }
  /**
   * Returns the first entity owned by the block header or null
   * @group Dwg_Entity_BLOCK_HEADER Methods
   * @param ptr Pointer to the block header.
   * @returns Returns the first entity owned by the block header or null
   */
  get_first_owned_entity(A) {
    return this.wasmInstance.get_first_owned_entity(A);
  }
  /**
   * Returns the next entity owned by the block header or null.
   * @group Dwg_Entity_BLOCK_HEADER Methods
   * @param ptr Pointer to the block header.
   * @param current Pointer to the current entity in the block header.
   * @returns Returns the next entity owned by the block header or null.
   */
  get_next_owned_entity(A, E) {
    return this.wasmInstance.get_next_owned_entity(A, E);
  }
  /**
   * Returns text style name of one Dwg_Entity_MTEXT instance.
   * @group Dwg_Entity_MTEXT Methods
   * @param ptr Pointer to one Dwg_Entity_MTEXT instance.
   * @returns Returns text style name of one Dwg_Entity_MTEXT instance.
   */
  dwg_entity_mtext_get_style_name(A) {
    const E = this.wasmInstance, Q = this.dwg_dynapi_entity_data(A, "style"), w = E.dwg_ref_get_object(Q), o = E.dwg_object_to_object_tio(w);
    return this.dwg_dynapi_entity_data(o, "name");
  }
  /**
   * Returns text style name of one Dwg_Entity_TEXT instance.
   * @group Dwg_Entity_TEXT Methods
   * @param ptr Pointer to one Dwg_Entity_TEXT instance.
   * @returns Returns text style name of one Dwg_Entity_TEXT instance.
   */
  dwg_entity_text_get_style_name(A) {
    return this.dwg_entity_mtext_get_style_name(A);
  }
  /**
   * Returns the number of points in Dwg_Entity_POLYLINE_2D.
   * @group Dwg_Entity_POLYLINE_2D Methods
   * @param ptr Pointer to one Dwg_Object (not Dwg_Entity_POLYLINE_2D) instance.
   * @returns Returns the number of points in one Dwg_Entity_POLYLINE_2D.
   */
  dwg_entity_polyline_2d_get_numpoints(A) {
    return this.wasmInstance.dwg_entity_polyline_2d_get_numpoints(A).data;
  }
  /**
   * Returns points in Dwg_Entity_POLYLINE_2D.
   * @group Dwg_Entity_POLYLINE_2D Methods
   * @param ptr Pointer to one Dwg_Object (not Dwg_Entity_POLYLINE_2D) instance.
   * @returns Returns points in one Dwg_Entity_POLYLINE_2D.
   */
  dwg_entity_polyline_2d_get_points(A) {
    return this.wasmInstance.dwg_entity_polyline_2d_get_points(A).data;
  }
  /**
   * Returns vertices in Dwg_Entity_POLYLINE_2D.
   * @group Dwg_Entity_POLYLINE_2D Methods
   * @param ptr Pointer to one Dwg_Object (not Dwg_Entity_POLYLINE_2D) instance.
   * @returns Returns vertices in one Dwg_Entity_POLYLINE_2D.
   */
  dwg_entity_polyline_2d_get_vertices(A) {
    return this.wasmInstance.dwg_entity_polyline_2d_get_vertices(A).data;
  }
  /**
   * Returns the number of points in Dwg_Entity_POLYLINE_3D.
   * @group Dwg_Entity_POLYLINE_3D Methods
   * @param ptr Pointer to one Dwg_Object (not Dwg_Entity_POLYLINE_3D) instance.
   * @returns Returns the number of points in one Dwg_Entity_POLYLINE_3D.
   */
  dwg_entity_polyline_3d_get_numpoints(A) {
    return this.wasmInstance.dwg_entity_polyline_3d_get_numpoints(A).data;
  }
  /**
   * Returns points in Dwg_Entity_POLYLINE_3D.
   * @group Dwg_Entity_POLYLINE_3D Methods
   * @param ptr Pointer to one Dwg_Object (not Dwg_Entity_POLYLINE_3D) instance.
   * @returns Returns points in one Dwg_Entity_POLYLINE_3D.
   */
  dwg_entity_polyline_3d_get_points(A) {
    return this.wasmInstance.dwg_entity_polyline_3d_get_points(A).data;
  }
  /**
   * Returns vertices in Dwg_Entity_POLYLINE_3D.
   * @group Dwg_Entity_POLYLINE_3D Methods
   * @param ptr Pointer to one Dwg_Object (not Dwg_Entity_POLYLINE_3D) instance.
   * @returns Returns vertices in one Dwg_Entity_POLYLINE_3D.
   */
  dwg_entity_polyline_3d_get_vertices(A) {
    return this.wasmInstance.dwg_entity_polyline_3d_get_vertices(A).data;
  }
  /**
   * Returns attributes associated with INSERT entity.
   * @group Dwg_Entity_INSERT Methods
   * @param ptr Pointer to one Dwg_Object (not Dwg_Entity_INSERT) instance.
   * @returns Returns attributes associated with INSERT entity.
   */
  dwg_entity_insert_get_attribs(A) {
    return this.wasmInstance.dwg_entity_insert_get_attribs(A).data;
  }
  /**
   * Returns texts in Dwg_Object_DICTIONARY.
   * @group Dwg_Object_DICTIONARY Methods
   * @param ptr Pointer to one Dwg_Object (not Dwg_Object_DICTIONARY) instance.
   * @returns Returns texts in one Dwg_Object_DICTIONARY.
   */
  dwg_object_dictionary_get_texts(A) {
    return this.wasmInstance.dwg_object_dictionary_get_texts(A).data;
  }
  static createByWasmInstance(A) {
    return this.instance == null ? new GB(A) : this.instance;
  }
  static async create(A) {
    const E = A == null ? await nQ({wasmBinary:await archWasm()}) : await nQ({
      locateFile: (Q) => `${A}/${Q}`
    });
    return this.createByWasmInstance(E);
  }
};
EA(KB, "instance");
let GI = KB;
async function NI(C) {
  const A = await GI.create();
  if (A == null)
    throw new Error("libredwg is not loaded!");
  const E = A.dwg_read_data(C, sQ.DWG); C=null;
  if (E == null)
    throw new Error("Failed to read dwg data!");
  const Q = A.convertEx(E);
  return A.dwg_free(E), Q;
}
class YI extends eC {
  async executeTask(A) {
    const E = await NI(A);
    return {
      model: E.database,
      data: E.stats
    };
  }
}
new YI();
const FI = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({ __proto__: null }, Symbol.toStringTag, { value: "Module" }));
