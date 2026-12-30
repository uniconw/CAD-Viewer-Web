// SheetJS CE 0.20.3 (Apache-2.0): keep CFB parser semantics but avoid boxed
// numeric buffers (large BIFF8 documents can exhaust V8's Array capacity).
// Exact pinned-source substitutions fail the build if dependency changes.
export function fixSheetCfb(source){
 const change=(a,b)=>{if(source.split(a).length!==2)throw Error('Verify pinned SheetJS CFB code: '+a.slice(0,55));source=source.replace(a,b)};
 change('var ___toBuffer = function(bufs/*:Array<Array<RawBytes> >*/)/*:RawBytes*/ { var x=[],w=10240; for(var i=0;i<bufs[0].length;++i) if(bufs[0][i]) for(var j=0,L=bufs[0][i].length;j<L;j+=w) x.push.apply(x, bufs[0][i].slice(j,j+w)); return x; };',
 'var ___toBuffer = function(bufs){var n=0,i=0,p=0;for(i=0;i<bufs[0].length;i++)if(bufs[0][i]){n+=bufs[0][i].length;if(n>128*1024*1024)throw new Error("CFB stream safety limit");}var x=new Uint8Array(n);for(i=0;i<bufs[0].length;i++)if(bufs[0][i]){x.set(bufs[0][i],p);p+=bufs[0][i].length;}return x;};');
 change('o.content = (sector_list[o.start].data.slice(0,o.size)/*:any*/);','var streamData=sector_list[o.start].data; o.content = (streamData.subarray?streamData.subarray(0,o.size):streamData.slice(0,o.size));');
 return source
}
export const documentEngineCompatibility={name:'document-cfb-memory',enforce:'pre',transform(source,id){if(id.endsWith('/xlsx/xlsx.mjs'))return {code:fixSheetCfb(source),map:null};if(id.endsWith('/hwp.js/build/esm.js'))return {code:fixHwpMemory(source),map:null}}};

// hwp.js 0.0.3 (Apache-2.0) bundles CFB 1.x and pako 1.0.11. In the
// browser its CFB collector boxed every byte; the old viewer also inflated
// every image, created every page and never revoked object URLs. Preserve the
// pinned layout/parser, but bound and defer the image bytes and page DOM.
export function fixHwpMemory(source){
 const change=(a,b)=>{if(source.split(a).length!==2)throw Error('Verify pinned HWP code: '+a.slice(0,65));source=source.replace(a,b)};
 change(`var __toBuffer = function (bufs) {
    var x = [];

    for (var i = 0; i < bufs[0].length; ++i) {
      x.push.apply(x, bufs[0][i]);
    }

    return x;
  };`, `var __toBuffer = function (bufs) {
    var parts=bufs[0],n=0,contiguous=parts.length>0&&parts[0] instanceof Uint8Array,first=parts[0];
    for(var i=0;i<parts.length;i++) {var a=parts[i];if(!a)throw new Error('Invalid HWP sector');if(contiguous&&(a.buffer!==first.buffer||a.byteOffset!==first.byteOffset+n))contiguous=false;n+=a.length;if(n>128*1024*1024)throw new Error('HWP stream safety limit');}
    if(contiguous)return new Uint8Array(first.buffer,first.byteOffset,n);
    var out=new Uint8Array(n),p=0;for(var i=0;i<parts.length;i++){out.set(parts[i],p);p+=parts[i].length;}return out;
  };`);
 change('for (var i = 1; i < nsectors; ++i) sectors[i - 1] = file.slice(i * ssz, (i + 1) * ssz);','for (var i = 1; i < nsectors; ++i) sectors[i - 1] = file.subarray ? file.subarray(i * ssz, (i + 1) * ssz) : file.slice(i * ssz, (i + 1) * ssz);');
 change('sectors[nsectors - 1] = file.slice(nsectors * ssz);','sectors[nsectors - 1] = file.subarray ? file.subarray(nsectors * ssz) : file.slice(nsectors * ssz);');
 change('o.content = sector_list[o.start].data.slice(0, o.size);','var streamData=sector_list[o.start].data; o.content = streamData.subarray?streamData.subarray(0,o.size):streamData.slice(0,o.size);');
 change('for (j = start; j >= 0;) {\n        chkd[j] = true;', 'for (j = start; j >= 0;) {\n        if(chkd[j]||j>=sectors.length)throw new Error("Invalid HWP sector chain");\n        chkd[j] = true;');
 change('for (j = k; j >= 0;) {\n          seen[j] = true;', 'for (j = k; j >= 0;) {\n          if(j>=sectors.length)throw new Error("Invalid HWP sector chain");\n          seen[j] = true;');
 change(`this.result.binData.push(new BinData(extension, pako_1.inflate(payload, {
        windowBits: -15
      })));`, `this.result.binData.push(new BinData(extension, payload));`);
 // Bounded raw DEFLATE into Blob chunks avoids joining another full image.
 // The compressed stream remains local; only a referenced page is expanded.
 change('var HWPViewer = /*#__PURE__*/function () {',`function archHwpImage(image,limit) {
  if(!image||!image.payload)throw new Error('HWP image stream missing');
  var chunks=[],size=0,inflator=new pako_1.Inflate({windowBits:-15,chunkSize:262144});
  inflator.onData=function(chunk){size+=chunk.length;if(size>limit||size>64*1024*1024)throw new Error('HWP image expansion safety limit');chunks.push(chunk);};
  inflator.onEnd=function(status){this.err=status;this.msg=this.strm.msg;};
  if(!inflator.push(image.payload,true)||inflator.err||!inflator.ended)throw new Error('HWP image decode failed');
  var ext=String(image.extension).toLowerCase();return {size:size,blob:new Blob(chunks,{type:'image/'+(ext==='jpg'?'jpeg':ext)})};
}
var HWPViewer = /*#__PURE__*/function () {`);
 change('this.hwpDocument = parsePage(parse(data, option));\n    this.draw();',`this.archImageURLs=new Map();this.archImageBytes=0;this.archSinglePage=!!option.archSinglePage;
    this.hwpDocument = parsePage(parse(data, option));
    this.archPageOffsets=[];var offset=0;if(this.archSinglePage)this.hwpDocument.sections.forEach(function(sec,i){this.archPageOffsets[i]=offset%1;offset+=Math.floor(sec.height/75*64)/64+20;},this);
    try{if(this.archSinglePage){this.drawViewer();this.container.appendChild(this.viewer);}else this.draw();}catch(e){this.archReleasePage();this.viewer.remove();throw e;}`);
 change('this.pages = [];\n      (_this$header = this.header)', 'this.archReleasePage();this.pages = [];\n      (_this$header = this.header)');
 change('key: "createPage",\n    value: function createPage(section, index) {',`key: "archReleasePage", value: function archReleasePage(){
      this.archImageURLs.forEach(function(url){window.URL.revokeObjectURL(url);});this.archImageURLs.clear();this.archImageBytes=0;
      if(this.archSinglePage){this.viewer.replaceChildren();this.pages=[];}
    }
  }, {
    key: "archRenderPage", value: function archRenderPage(index){
      if(!this.archSinglePage||!this.hwpDocument.sections[index])throw new Error('HWP page out of bounds');
      this.archReleasePage();try{var content=document.createElement('div');content.style.height='100%';content.style.padding=(52+this.archPageOffsets[index])+'px 24px 24px 24px';content.style.overflow='auto';content.style.position='relative';content.style.zIndex='0';this.viewer.appendChild(content);this.drawSection(content,this.hwpDocument.sections[index],index);return this.pages[0];}catch(e){this.archReleasePage();throw e;}
    }
  }, {
    key: "createPage",\n    value: function createPage(section, index) {`);
 change(`var image = this.hwpDocument.info.binData[control.info.binID];
        var blob = new Blob([image.payload], {
          type: "images/".concat(image.extension)
        }); // TODO: (@hahnlee) revokeObjectURL을 관리할 수 있도록 하기

        var imageURL = window.URL.createObjectURL(blob);`, `var binID=control.info.binID,imageURL=this.archImageURLs.get(binID);
        if(!imageURL){var image=this.hwpDocument.info.binData[binID];var decoded=archHwpImage(image,128*1024*1024-this.archImageBytes);this.archImageBytes+=decoded.size;imageURL=window.URL.createObjectURL(decoded.blob);this.archImageURLs.set(binID,imageURL);}`);
 // Header observer originally unobserved the parent instead of observed child.
 change(`this.pages.forEach(function (page) {
        _this2.observer.unobserve(page);
      });`, 'this.observer.disconnect();');
 return source;
}
