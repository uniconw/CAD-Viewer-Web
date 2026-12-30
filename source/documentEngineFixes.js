import {sniffHwpImage,hwpImageError,checkHwpImageSize,decodeHwpImage} from './hwpImage.js';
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
 // Parse official BinData storage type and compression flags, rather than
 // treating every stream as raw DEFLATE. External paths are never resolved.
 change(`var reader = new ByteReader(record.payload);
      reader.readUInt16();
      var id = reader.readUInt16();
      var extension = reader.readString();
      var path = "Root Entry/BinData/BIN".concat("".concat(id.toString(16).toUpperCase()).padStart(4, '0'), ".").concat(extension);
      var payload = cfb.find(this.container, path).content;
      this.result.binData.push(new BinData(extension, pako_1.inflate(payload, {
        windowBits: -15
      })));`, `var reader=new ByteReader(record.payload),flags=reader.readUInt16(),kind=flags&15,mode=(flags>>4)&3;
      if(kind!==1){this.result.binData.push({external:kind===0,mode:mode});return;}
      var id=reader.readUInt16(),extension=reader.readString();
      var path="Root Entry/BinData/BIN"+id.toString(16).toUpperCase().padStart(4,'0')+"."+extension;
      var entry=cfb.find(this.container,path),header=cfb.find(this.container,'FileHeader');
      this.result.binData.push({extension:extension,payload:entry&&entry.content,mode:mode,compressed:mode===1||mode===0&&!!(header.content[36]&1)});`);
 // A raw CFB stream can be a view into the original file: retain its exact
 // byte offset/length in the record reader rather than reading its backing file.
 change('function ByteReader(buffer) {','function ByteReader(buffer,byteOffset=0,byteLength=buffer.byteLength-byteOffset) {');
 change('this.view = new DataView(buffer);','this.view = new DataView(buffer,byteOffset,byteLength);');
 change('var result = this.view.buffer.slice(this.offsetByte, this.offsetByte + _byte);','if(_byte<0||_byte>this.view.byteLength-this.offsetByte)throw new Error("HWP record bounds");var result=this.view.buffer.slice(this.view.byteOffset+this.offsetByte,this.view.byteOffset+this.offsetByte+_byte);');
 change('var reader = new ByteReader(data.buffer);','var reader = new ByteReader(data.buffer,data.byteOffset,data.byteLength);');
 // Document default compression applies to the structural streams as well.
 change('var decodedContent = pako_1.inflate(content, {\n    windowBits: -15\n  });\n  return new DocInfoParser', "var decodedContent = (cfb.find(container,'FileHeader').content[36]&1)?pako_1.inflate(content,{windowBits:-15}):content;\n  return new DocInfoParser");
 change('var decodedContent = pako_1.inflate(content, {\n    windowBits: -15\n  });\n  return new SectionParser', "var decodedContent = (cfb.find(container,'FileHeader').content[36]&1)?pako_1.inflate(content,{windowBits:-15}):content;\n  return new SectionParser");
 change('var HWPViewer = /*#__PURE__*/function () {',`${sniffHwpImage.toString()}\n${hwpImageError.toString()}\n${checkHwpImageSize.toString()}\n${decodeHwpImage.toString()}\nvar HWPViewer = /*#__PURE__*/function () {`);
 change('this.hwpDocument = parsePage(parse(data, option));\n    this.draw();',`this.archImageURLs=new Map();this.archImageBytes=0;this.archSinglePage=!!option.archSinglePage;
    this.hwpDocument = parsePage(parse(data, option));
    this.archPageOffsets=[];var offset=0;if(this.archSinglePage)this.hwpDocument.sections.forEach(function(sec,i){this.archPageOffsets[i]=offset%1;offset+=Math.floor(sec.height/75*64)/64+20;},this);
    try{if(this.archSinglePage){this.drawViewer();this.container.appendChild(this.viewer);}else this.draw();}catch(e){this.archReleasePage();this.viewer.remove();throw e;}`);
 change('this.pages = [];\n      (_this$header = this.header)', 'this.archReleasePage();this.pages = [];\n      (_this$header = this.header)');
 change('key: "createPage",\n    value: function createPage(section, index) {',`key: "archReleasePage", value: function archReleasePage(){
      this.archImageURLs.forEach(function(item){window.URL.revokeObjectURL(item.url);});this.archImageURLs.clear();this.archImageBytes=0;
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

        var imageURL = window.URL.createObjectURL(blob);`, `var binID=control.info.binID,item=this.archImageURLs.get(binID);
        if(!item){var image=this.hwpDocument.info.binData[binID];var decoded=decodeHwpImage(image,128*1024*1024-this.archImageBytes,pako_1,this.archCurrentPage,binID);this.archImageBytes+=decoded.size;item={url:window.URL.createObjectURL(decoded.blob),format:decoded.info.format};this.archImageURLs.set(binID,item);}
        var imageURL=item.url;shapeGroup.dataset.hwpImageIndex=String(binID);shapeGroup.dataset.hwpPage=String(this.archCurrentPage);shapeGroup.dataset.hwpImageFormat=item.format;`);
 change('var page = this.createPage(section, index);', 'this.archCurrentPage=index;var page = this.createPage(section, index);');
 // Header observer originally unobserved the parent instead of observed child.
 change(`this.pages.forEach(function (page) {
        _this2.observer.unobserve(page);
      });`, 'this.observer.disconnect();');
 return source;
}
