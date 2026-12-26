// MLightCAD 1.5.9 / data-model 1.12.2 do not expose options for these fixes.
// Apply the same edits during Vite dependency optimization and production builds.
// Refuse a changed upstream implementation rather than silently patching a wrong site.
import { readFileSync } from 'node:fs';

const targets = /\/node_modules\/@mlightcad\/(cad-simple-viewer\/dist\/cad-simple-viewer|data-model\/lib\/(dxf\/AcDbDxfDocumentReader|base\/AcDbDxfFiler|entity\/(dimension\/AcDbDimension|AcDb(Hatch|BlockReference|Entity|Leader|MLine|Table|MText|Text))|database\/AcDb(DatabaseConverter|Database|LayerTableRecord|LinetypeTableRecord|ViewportTableRecord|TextStyleTableRecord)|misc\/AcDbRenderingCache))\.js$/;
const hatchShader = readFileSync(new URL('./hatch.glsl',import.meta.url),'utf8');

function patch(code, id) {
  const replace = (from, to) => {
    const pos = code.indexOf(from);
    if (pos < 0 || pos !== code.lastIndexOf(from)) {
      throw new Error('Review CAD compatibility patch in '+id+': '+from.slice(0,60));
    }
    code = code.slice(0,pos)+to+code.slice(pos+from.length);
  };
  if (id.endsWith('AcDbDxfDocumentReader.js')) {
    // Some writers attach ATTRIB to the model BTR. In a contiguous INSERT
    // sequence, recover the parent without crossing SEQEND or block boundaries.
    replace('this.linkOrDeferAttribute(entity, owner);', `
            const parent=this.sequenceInsert;
            if (parent && parent.owner===owner && (!entity.ownerId || entity.ownerId==='0'||entity.ownerId===owner.objectId)) {
                entity.ownerId=parent.insert.objectId;
                parent.insert.appendAttributes(entity);
            } else this.linkOrDeferAttribute(entity, owner);`);
    replace('owner.appendEntity(entity);', `
        this.sequenceInsert=entity instanceof AcDbBlockReference ? {owner,insert:entity} : null;
        owner.appendEntity(entity);`);
    replace("if (typeName !== 'SEQEND')", "if (typeName === 'SEQEND') this.sequenceInsert=null; if (typeName !== 'SEQEND')");
  } else if (id.endsWith('AcDbDxfFiler.js')) {
    // Empty string tags still occupy one value line. "0" is a real name.
    replace("this._lines.push(text === '' ? '0' : text);","this._lines.push(text);");
    // Export-only sink: write pairs directly into bounded byte chunks,
    // while the ordinary engine writer keeps its existing behavior.
    replace('this._lines.push(String(Math.trunc(code)));', 'if(this.archSink){this.archSink.push(Math.trunc(code),this.formatValue(value));return this;} this._lines.push(String(Math.trunc(code)));');
    // Only explicit alpha and ByBlock have a stored DXF transparency.
    replace('return this.writeInt32(code, transparency.serialize());', `
        const raw = transparency.serialize() >>> 0;
        if (raw === 0x01000000 || (raw >>> 24) === 2)
            return this.writeInt32(code, raw);
        return this;`);
  } else if (id.endsWith('AcDbTextStyleTableRecord.js')) {
    replace('filer.writeString(2, this.name);', "filer.writeString(2, this.isShapeFile ? '' : this.name);");
    replace('filer.writeDouble(41, this.xScale);','filer.writeDouble(41, this.xScale > 0 ? this.xScale : 1);');
  } else if (id.endsWith('AcDbText.js') || id.endsWith('AcDbMText.js')) {
    replace('filer.writeString(7, this.styleName);', `
        const style = this.database?.tables.textStyleTable.getAt(this.styleName || 'Standard');
        filer.writeString(7, style && !style.isShapeFile ? style.name : 'Standard');`);
  } else if (id.endsWith('AcDbMLine.js')) {
    replace('filer.writeHandle(340, this._styleObjectHandle);',
            'filer.writeHandle(340, this.getMLineStyle()?.objectId);');
  } else if (id.endsWith('AcDbViewportTableRecord.js')) {
    // The exporter does not emit VISUALSTYLE or TABLESTYLE objects.
    replace('filer.writeObjectId(348, this.gsView.visualStyleObjectId);','');
  } else if (id.endsWith('AcDbTable.js')) {
    replace('filer.writeObjectId(342, this.tableStyleId);','');
  } else if (id.endsWith('AcDbDatabaseConverter.js')) {
    // The upstream task ignored a Promise returned by processBlockTables.
    // Await only this phase, with the identical data carried to the next task.
    replace('this.processBlockTables(data.model, db);\n                                    return [2 /*return*/, data];',
            'return [2 /*return*/, Promise.resolve(this.processBlockTables(data.model, db)).then(() => data)];');
  } else if (id.endsWith('AcDbDatabase.js')) {
    // The name table holds the actual model record even when the global
    // handle index is incomplete. Keep the public ID setter strict.
    replace('Object.defineProperty(AcDbDatabase.prototype, "currentSpaceId", {', `
      AcDbDatabase.prototype.syncViewerSpace = function () {
        const blocks = this.tables.blockTable;
        const model = blocks.modelSpace;
        const active = this._currentSpace;
        if (!active || (active !== model && blocks.getIdAt(active.objectId) !== active &&
            (!active.name || blocks.getAt(active.name) !== active))) {
          this._currentSpace = model;
        }
      };
      Object.defineProperty(AcDbDatabase.prototype, "currentSpaceId", {`);
    // Imported dictionary ids can be reassigned by ensureDatabaseDefaults.
    replace('dict.dxfOut(filer, true);', `dict.dxfOut(filer, true);
            for (const [,record] of dict.entries()) record.ownerId = dict.objectId;`);
    // The converter does not retain named plot styles. For our AC1027
    // copies use color-dependent plotting and a shared Normal placeholder.
    replace('this.writeDxfHeaderSection(filer);', `
        if (outVersion.name === 'AC1027') {
            filer.plotStyleDictionaryId = this.generateUniqueHandle();
            filer.normalPlotStyleId = this.generateUniqueHandle();
        }
        if(optionsOrThumbnail?.archSink){
            filer.archSink=optionsOrThumbnail.archSink;
            return this.archDxfStream(filer,outVersion,options.saveThumbnailImage);
        }
        this.writeDxfHeaderSection(filer);`);
    // Same section order and writer calls as dxfOut, but give Safari a
    // chance to paint status, process UI events and collect transient memory.
    replace('AcDbDatabase.prototype.regen = function () {', `
        AcDbDatabase.prototype.archDxfStream = async function(filer,version,thumbnail){
            let last=performance.now(),written=0;
            const yieldIfNeeded=async()=>{
                if(performance.now()-last>25){await new Promise(r=>setTimeout(r,0));last=performance.now()}
            };
            this.writeDxfHeaderSection(filer);
            this.writeDxfClassesSection(filer);
            this.writeDxfTablesSection(filer,version);
            await yieldIfNeeded();
            filer.startSection('BLOCKS');
            for(const btr of this.tables.blockTable.newIterator()){
                btr.dxfOutBlockBegin(filer);
                if(!btr.isModelSapce&&!btr.isPaperSapce){
                    for(const entity of btr.newIterator()){
                        this.writeDxfEntity(filer,entity);
                        if(++written%250===0)await yieldIfNeeded();
                    }
                }
                btr.dxfOutBlockEnd(filer);
                await yieldIfNeeded();
            }
            filer.endSection();
            filer.startSection('ENTITIES');
            for(const btr of this.tables.blockTable.newIterator()){
                if(!btr.isModelSapce&&!btr.isPaperSapce)continue;
                for(const entity of btr.newIterator()){
                    this.writeDxfEntity(filer,entity);
                    if(++written%250===0)await yieldIfNeeded();
                }
            }
            filer.endSection();
            await yieldIfNeeded();
            this.writeDxfObjectsSection(filer);
            this.writeDxfThumbnailImageSection(filer,thumbnail);
            filer.writeStart('EOF');
            return filer.archSink.finish(this.generateHandle());
        };
        AcDbDatabase.prototype.regen = function () {`);
    replace("filer.writeString(9, '$INSUNITS');", `
        if (filer.normalPlotStyleId) {
            filer.writeString(9, '$PSTYLEMODE');
            filer.writeInt16(290, 1);
        }
        filer.writeString(9, '$INSUNITS');`);
    // Append missing classes without disturbing proxy class indices.
    replace('this._classes.length === 0) {', '(this._classes.length === 0 && !filer.normalPlotStyleId)) {');
    replace("filer.startSection('CLASSES');", `
        const classes = this._classes.slice();
        if (filer.normalPlotStyleId) {
            for (const [name,cppClassName] of [['ACDBDICTIONARYWDFLT','AcDbDictionaryWithDefault'],['ACDBPLACEHOLDER','AcDbPlaceHolder']]) {
                if (!classes.some(c=>c.name===name))
                    classes.push({name,cppClassName,appName:'ObjectDBX Classes',proxyFlag:0,instanceCount:1});
            }
        }
        filer.startSection('CLASSES');`);
    replace('__values(this._classes)', '__values(classes)');
    replace('writeDictionary(rootDict);', `
        if (filer.normalPlotStyleId) dropRootEntry('ACAD_PLOTSTYLENAME');
        writeDictionary(rootDict);
        if (filer.normalPlotStyleId) {
            const dict = filer.plotStyleDictionaryId, normal = filer.normalPlotStyleId;
            filer.writeString(3, 'ACAD_PLOTSTYLENAME');
            filer.writeObjectId(350, dict);
            filer.writeStart('ACDBDICTIONARYWDFLT');
            filer.writeHandle(5, dict);
            filer.writeObjectId(330, rootDict.objectId);
            filer.writeSubclassMarker('AcDbDictionary');
            filer.writeInt16(281, 1);
            filer.writeString(3, 'Normal');
            filer.writeObjectId(350, normal);
            filer.writeSubclassMarker('AcDbDictionaryWithDefault');
            filer.writeObjectId(340, normal);
            filer.writeStart('ACDBPLACEHOLDER');
            filer.writeHandle(5, normal);
            filer.writeObjectId(330, dict);
        }`);
  } else if (id.endsWith('AcDbLayerTableRecord.js')) {
    // Layer ACI is mandatory even for true colors. Its sign marks off layers.
    replace('filer.writeCmColor(this.color);', `
        const aci = this.color.colorIndex;
        filer.writeInt16(62, (this.isOff ? -1 : 1) * (aci >= 1 && aci <= 255 ? aci : 7));
        if (aci == null && this.color.RGB != null) filer.writeInt32(420, this.color.RGB);`);
    replace('filer.writeString(6, this.linetype);', "filer.writeString(6, this.linetype || 'Continuous');");
    replace('filer.writeLineWeight(370, this.lineWeight);', `filer.writeLineWeight(370, this.lineWeight);
        if (filer.normalPlotStyleId) filer.writeObjectId(390, filer.normalPlotStyleId);`);
  } else if (id.endsWith('AcDbLinetypeTableRecord.js')) {
    // The stock importer discards complex dash tags and writes only 49/74.
    replace('case 9:\n                    break;', `case 9:
                    if (pattern.length) {
                      const dash=pattern[pattern.length-1];
                      (dash.extra ||= {})[code]=item.value;
                    }
                    break;`);
    replace('filer.writeInt16(74, item.elementTypeFlag);', `
                const extra=item.extra, flag=item.elementTypeFlag;
                const style=extra && String(extra[340] || '').toUpperCase();
                // A complex element requires a valid STYLE. Keep the dash
                // length as a simple element if the DWG reader omitted it.
                const record=style && this.database?.tables.textStyleTable.getIdAt(style);
                if (!record || ![2,4].includes(flag & 6) ||
                    record.isShapeFile !== Boolean(flag & 4) ||
                    ((flag & 2) && !extra[9]) || ((flag & 4) && !extra[75])) {
                  filer.writeInt16(74,0);
                } else {
                  filer.writeInt16(74,flag);
                  filer.writeInt16(75,Number(extra[75] || 0));
                  filer.writeObjectId(340,style);
                  filer.writeDouble(46,Number(extra[46] ?? 1));
                  filer.writeDouble(50,Number(extra[50] ?? 0));
                  filer.writeDouble(44,Number(extra[44] ?? 0));
                  filer.writeDouble(45,Number(extra[45] ?? 0));
                  if (flag & 2) filer.writeString(9,String(extra[9]));
                }`);
  } else if (id.endsWith('AcDbEntity.js')) {
    // Missing DXF group 62 means ByLayer. CECOLOR is only for new entities.
    replace('AcDbEntity.prototype.dxfInFields = function (filer) {',
            'AcDbEntity.prototype.dxfInFields = function (filer) { this.getEntityColor().setByLayer();');
    // Keep the source binding when the renderer receives an already resolved RGB.
    replace('traits.color = this.resolvedColor;',
            'traits.color = this.resolvedColor; traits.layerColorBinding = this.color.isByLayer;');
  } else if (id.endsWith('AcDbLeader.js')) {
    replace("filer.atSubclassData('AcDbLeader');", "filer.atSubclassData('AcDbLeader'); this.hasArrowHead = true;");
    // A cubic fit requires at least four vertices. Two vertices are a line.
    replace("this._splineGeo = new AcGeSpline3d(this._vertices, 'Uniform');",
            "this._splineGeo = this.numVertices === 2 ? undefined : new AcGeSpline3d(this._vertices, 'Uniform', Math.min(3, this.numVertices - 1));");
    replace('return renderer.lines(this.collectDrawPoints());', 'return drawLeader(this, renderer);');
    code = readFileSync(new URL('./leader.js', import.meta.url), 'utf8') + code;
  } else if (id.endsWith('AcDbHatch.js')) {
    replace('solidFill: this.isSolidFill,', `solidFill: this.isSolidFill,
            concrete: !this.isSolidFill && /^(AR[-_]?CONC|CONCRETE|콘크리트)$/i.test(this.getEffectivePatternName().trim()),`);
    // Recover a named AR-CONC pattern if a custom definition was omitted.
    replace('if (this.patternType !== AcDbHatchPatternType.Predefined)\n            return;',
            `if (!this._definitionLines.length && !this._isSolidFill && /^(AR[-_]?CONC|CONCRETE|콘크리트)$/i.test(patternName.trim())) {
                patternName = 'AR-CONC';
            } else if (this.patternType !== AcDbHatchPatternType.Predefined) return;`);
    // Setting a predefined pattern can generate a second copy before group 78.
    // Imported angles, origins, offsets and dash lengths are already transformed.
    replace('inPatternLines = true;', `if (n > 0 && this._definitionLinesAutoGenerated) {
                            this.definitionLines.length = 0;
                            this._definitionLinesAutoGenerated = false;
                        }
                        inPatternLines = true;`);
  } else if (id.endsWith('AcDbRenderingCache.js')) {
    // Large documents must not prebuild and retain thousands of block
    // templates. The normal renderer continues to use the same cloned
    // geometry, but the cache is built on demand and bounded by LRU.
    replace('AcDbRenderingCache.prototype.prebuildAll = function (renderer, blocks, progress) {', 
            'AcDbRenderingCache.prototype.prebuildAll = function (renderer, blocks, progress) { if(globalThis.archLargeRenderMode)return Promise.resolve();');
    replace('this._blocks.set(key, group);', `this._blocks.set(key, group);
        if(globalThis.archLargeRenderMode)while(this._blocks.size>128){
          const oldest=this._blocks.keys().next().value;
          const victim=this._blocks.get(oldest);this._blocks.delete(oldest);
          victim?.dispose?.();
        }`);
    replace('var block = this._blocks.get(name);\n        if (block) {', `var block = this._blocks.get(name);
        if (block) {
          if(globalThis.archLargeRenderMode){this._blocks.delete(name);this._blocks.set(name,block)}`);
    // Before the group is flattened, resolve layer 0 at the nearest INSERT.
    // The layer and the INSERT's colour are independent (ByLayer vs ByBlock).
    replace('function (renderer, blockTableRecord, blockColor, attributes, cache, transform, normal) {',
            'function (renderer, blockTableRecord, blockColor, attributes, cache, transform, normal, insertLayer) {');
    replace('var key = this.createCacheKey(blockTableRecord.name, blockColor, hasByBlockColor);',
            `var key = this.createCacheKey(blockTableRecord.name, blockColor, hasByBlockColor);
             if (insertLayer && insertLayer !== "0") key += "\\0" + insertLayer;`);
    const drawChild = 'this.addEntity(entity, results, renderer);';
    if (code.split(drawChild).length !== 3) throw new Error('Review ByBlock and ordinary child rendering');
    code = code.replaceAll(drawChild, 'this.addOnLayer(entity, results, renderer, insertLayer);');
    // The cache renders synchronously, including recursive INSERTs. Restore
    // the shared definition even when conversion of a child fails.
    replace('AcDbRenderingCache.prototype.addEntity = function (entity, results, renderer) {',
            `AcDbRenderingCache.prototype.addOnLayer = function (entity, results, renderer, layer) {
                if (!layer || layer === "0" || entity.layer !== "0")
                    return this.addEntity(entity, results, renderer);
                try {
                    entity.layer = layer;
                    return this.addEntity(entity, results, renderer);
                } finally {
                    entity.layer = "0";
                }
            };
            AcDbRenderingCache.prototype.addEntity = function (entity, results, renderer) {
                // Each INSERT supplies its variable attributes. Cache only constant definitions.
                if (entity.dxfTypeName === "ATTDEF" && !entity.isConst && !entity.isConstMTextAttribute) return;`);
  } else if (id.endsWith('AcDbDimension.js')) {
    // Anonymous dimension geometry on layer 0 inherits the dimension layer.
    replace('[], false, matrix, this._normal);','[], false, matrix, this._normal, this.layer);');
  } else if (id.endsWith('AcDbBlockReference.js')) {
    replace("filer.writeSubclassMarker('AcDbBlockReference');",`filer.writeSubclassMarker('AcDbBlockReference');
        if (this._attribs.size) filer.writeInt16(66, 1);`);
    for (const transform of ['this.blockTransform', 'matrix']) {
      replace('true, ' + transform + ', this._normal);',
              'true, ' + transform + ', this._normal, this.layer);');
    }
    // LibreDWG may provide only the anonymous block handle, without a name.
    // An absent block must fall through to the renderer's cell-by-cell path.
    replace('return this.database.tables.blockTable.getAt(this._blockName);',
      `const blocks = this.database.tables.blockTable;
       return (this._blockName && blocks.getAt(this._blockName)) ||
              (this.owningBlockRecordId ? blocks.getIdAt(this.owningBlockRecordId) : undefined);`);
  } else {
    // A large primary DWG uses the same decoder and conversion semantics, but
    // transfers compact batches rather than one enormous structured clone.
    code = 'import {isLargeDwg,parseLargeDwg,takeDwgBatches} from '+JSON.stringify(new URL('./dwgLargeClient.js',import.meta.url).pathname)+';\n'+code;
    replace('i = this.config, s = this.getParserWorkerTimeout(t, n), i.useWorker', 
      'i = this.config, s = this.getParserWorkerTimeout(t, n), isLargeDwg(t) ? [2, parseLargeDwg(t,i.parserWorkerUrl,s)] : i.useWorker');
    replace('var C = _l([], so((h = t.entities) !== null && h !== void 0 ? h : []), !1);',
      'var C = t.archLarge ? t.archFontEntities : _l([], so((h = t.entities) !== null && h !== void 0 ? h : []), !1);');
    replace('!((u = I.entities) === null || u === void 0) && u.length && C.push.apply(C, _l([], so(I.entities), !1));',
      '!t.archLarge && !((u = I.entities) === null || u === void 0) && u.length && C.push.apply(C, _l([], so(I.entities), !1));');
    // When the entire block table has already supplied font information,
    // following every repeated INSERT again is redundant and can be explosive.
    replace('return (O = f.get(M)) === null || O === void 0 ? void 0 : O.entities;',
      'return t.archLarge ? undefined : (O = f.get(M)) === null || O === void 0 ? void 0 : O.entities;');
    replace('}, e.prototype.processBlockTables = function(t, n) {',
      `}, e.prototype.processBlockTables = function(t, n) { if(t.archLarge)return this.processLargeBlockTables(t,n);`);
    replace('}, e.prototype.processBlocks = function(t, n) {', `
    }, e.prototype.processLargeBlockTables = async function(t,n){
      let last=performance.now(),converted=0,rawDone=0;
      for(const o of t.tables.BLOCK_RECORD.entries){
        let record=n.tables.blockTable.getAt(o.name);
        if(!record){record=new Ul();record.objectId=o.handle;record.name=o.name;record.ownerId=o.ownerHandle;record.layoutId=o.layout;record.flags=Ul.sanitizeImportedFlags(o.flags??0);record.blockInsertUnits=o.insertionUnits;record.explodability=o.explodability;record.blockScaling=o.scalability;n.tables.blockTable.add(record)}
        record.pathName=o.pathName||"";record.origin.copy(o.basePoint);
        if(!record.isModelSapce){
          let done=0; const converter=new Yp();
          for(const batch of takeDwgBatches(o,t)){
            const items=[];for(const raw of batch){const entity=converter.convert(raw);if(entity)items.push(entity);}
            record.appendEntity(items);done+=batch.length;rawDone+=batch.length;converted+=items.length;
            if(performance.now()-last>18){globalThis.archLargeProgress?.(rawDone,t.archEntityCount);await new Promise(r=>setTimeout(r,0));last=performance.now();}
          }
          if(done!==o.archCount)throw Error('DWG block object count mismatch');
        }
      }
      n.archLargeRead={rawCount:t.archEntityCount,rawBytes:t.archRawBytes,wireBytes:t.archWireBytes,blockCount:t.tables.BLOCK_RECORD.entries.length,convertedBlockCount:converted,rawBlockCount:rawDone,complete:false};
    }, e.prototype.processBlocks = function(t, n) {`);
    // Preserve exact block/attribute and viewport ids. Convert the model
    // batches sequentially, allowing the event loop and GPU work between them.
    replace('return a = new Yp(), l = [], t.tables.BLOCK_RECORD.entries.forEach(function(f) {',
      'if(t.archLarge) return [2,this.processLargeModel(t,n,o)]; return a = new Yp(), l = [], t.tables.BLOCK_RECORD.entries.forEach(function(f) {');
    replace('}, e.prototype.processClasses = function(t, n) {', `
    }, e.prototype.processLargeModel = async function(t,n,progress){
      const model=t.tables.BLOCK_RECORD.entries.find(b=>this.isModelSpace(b.name));
      if(!model)throw Error('DWG model space missing');
      const converter=new Yp(),db=n.tables.blockTable.modelSpace;let done=0;
      for(const batch of takeDwgBatches(model,t)){
        const items=[];
        for(const raw of batch){const entity=converter.convert(raw);if(entity)items.push(entity);}
        db.appendEntity(items);
        done+=batch.length;globalThis.archLargeProgress?.((n.archLargeRead?.rawBlockCount||0)+done,t.archEntityCount);
        if(progress)await progress(Math.min(100,50+50*done/Math.max(1,model.archCount)),'ENTITY','IN-PROGRESS');
        // Yield and avoid accumulating parallel GPU conversion work. The
        // primary view is available only during actual user document opening.
        const view=globalThis.archLargeActiveView?.();
        if(view)while(view.isProcessingEntities)await new Promise(r=>setTimeout(r,16));
        await new Promise(r=>setTimeout(r,0));
      }
      if(done!==model.archCount)throw Error('DWG model object count mismatch');
      if(!n.archLargeRead)throw Error('DWG block stage incomplete');
      n.archLargeRead.modelCount=done;n.archLargeRead.complete=true;
      delete t.archFontEntities;delete t.archViewportIds;
    }, e.prototype.processClasses = function(t, n) {`);
    replace('l.origin.copy(o.basePoint)', 'l.pathName = o.pathName || "", l.origin.copy(o.basePoint)');
    // Tag only the transient overlay buffer. Neither normal opens nor DXF
    // conversion should use the model-only DWG worker.
    replace('workerUrl: i.parserWorkerUrl,',
      'workerUrl: t.cadOverlay ? i.parserWorkerUrl + (i.parserWorkerUrl.includes("?") ? "&" : "?") + "xref=1" : i.parserWorkerUrl,');
    replace('await i.read(\n        t,', `
      t.cadOverlay = true;
      zr.instance.clear();
      await i.read(
        t,`);
    replace('}), this.registerOverlayDatabase(i);', `}), t = null,
      n.onDrawing?.(), this.registerOverlayDatabase(i);`);
    // Avoid Safari argument-count limits and temporary array copies on large plans.
    replace('C.push.apply(C, _l([], so(I.entities), !1))','I.entities.forEach(entity => C.push(entity))');
    replace('d.push.apply(d, _l([], so(a[g]), !1))','a[g].forEach(entity => d.push(entity))');
    replace('for (const s of i.newIterator())\n        if (!(s instanceof gi))', `
      let nextYield=performance.now()+20;
      for (const s of i.newIterator()) {
        if(performance.now()>=nextYield){
          await new Promise(resolve=>setTimeout(resolve,0));
          nextYield=performance.now()+20;
        }
        if (!(s instanceof gi))`);
    replace('this.processLayouts(t, n), this.processImageDefs(t, n),', `
      if(t.objects.SPATIAL_FILTER?.length){
        const owners=t.archLarge?t.archOwners:[];
        if(!t.archLarge)for(const record of t.tables.BLOCK_RECORD.entries)
          for(const entity of record.entities??[])
            if(entity.type==="INSERT"&&entity.ownerDictionaryHardId)
              owners.push([entity.handle,entity.ownerDictionaryHardId]);
        n.cadSpatialData={dictionaries:t.objects.DICTIONARY,filters:t.objects.SPATIAL_FILTER,owners};
      }
      this.processLayouts(t, n), this.processImageDefs(t, n),`);
    // Read-only XREFs only need the rendered layout after conversion. Keep one
    // owner of the GPU buffers. Extra INSERTs have independent scene matrices.
    replace('  async loadOverlay(e, t, n = {}) {', `
  placeReference(id, matrices, clip) {
    const entry = this._overlays.get(id);
    const root = entry.layout.internalObject;
    const instance = source => {
      // CAD batch constructors allocate new buffers and per-entity indexes.
      // Plain render nodes can reuse the original packed geometry and material.
      const Type = source.isLineSegments2 ? vn : source.isLineSegments ? x.LineSegments : source.isPoints ? x.Points :
        source.isMesh ? x.Mesh : source.isLine ? x.Line : x.Group;
      const node = new Type(source.geometry, source.material);
      node.visible = source.visible;
      node.layers.mask = source.layers.mask;
      node.renderOrder = source.renderOrder;
      node.frustumCulled = source.frustumCulled;
      node.matrixAutoUpdate = false;
      if (source.matrixAutoUpdate) source.updateMatrix();
      node.matrix.copy(source.matrix);
      node.userData.isReference = true;
      for (const child of source.children) node.add(instance(child));
      return node;
    };
    entry.copies = [];
    entry.clips = [];
    for (let i=0; i<matrices.length; i++) {
      const node = i ? instance(root) : root;
      node.matrixAutoUpdate = false;
      node.matrix.fromArray(matrices[i]);
      if (i) {entry.copies.push(node);root.parent.add(node);}
      node.updateMatrixWorld(true);
    }
    [root,...entry.copies].forEach((node,index)=>{
      const cleanup=clip?.(node,index);
      if(cleanup)entry.clips.push(cleanup);
    });
    entry.db = null;
    this.curView.isDirty = true;
  }
  async loadOverlay(e, t, n = {}) {`);
    replace('n.cadScene.internalScene.remove(t.layout.internalObject), t.layout.clear()',
      '(t.clips || []).forEach(dispose => dispose()), (t.copies || []).forEach(node => node.removeFromParent()), n.cadScene.internalScene.remove(t.layout.internalObject), t.layout.clear()');
    // Attach an overlay only once conversion completes. Clean up a failed build.
    replace('this._scene.internalScene.add(t.internalObject);\n    for (const i of e.tables.layerTable.newIterator())',
      'void 0;\n    try { for (const i of e.tables.layerTable.newIterator())');
    replace('} finally {\n      this._renderer.context.database = n;\n    }\n    return t;',
      '} } finally {\n      this._renderer.context.database = n;zr.instance.clear();\n    }\n    this._scene.internalScene.add(t.internalObject);\n    } catch(err) { t.clear(); throw err; }\n    return t;');
    // After exporting a copy, opening another DXF can leave a stale BTR
    // from the previous database. Never switch away from a valid paper layout.
    replace('e.activeLayoutBtrId = t.currentSpaceId, e.modelSpaceBtrId = t.tables.blockTable.modelSpace.objectId;', `
      t.syncViewerSpace();
      e.activeLayoutBtrId=t.currentSpaceId;
      e.modelSpaceBtrId=t.tables.blockTable.modelSpace.objectId;`);
    // OrbitControls raises the pinch ratio to this exponent. 1 means 1:1.
    replace('e.zoomSpeed = 5, e.zoomToCursor', 'e.zoomSpeed = 1, e.zoomToCursor');
    replace('i.setPixelRatio(Math.min(window.devicePixelRatio, 2))',
      'i.setPixelRatio(Math.min(window.devicePixelRatio,globalThis.archLargeRenderMode?1.5:2))');
    // The DWG worker supplies RGB only for true colour. Preserve black (0)
    // as well as other explicit colours, even when the nearest ACI is 7.
    replace('(e.color == null || e.colorIndex === 7)', '(e.color == null)');
    replace('(i.isByBlock || i.isByBlock) && (i.alpha = e.transparency)',
            '(e.type === "HATCH" ? i.isByAlpha : i.isByBlock) && (i.alpha = e.transparency)');
    // The worker supplies absolute DIMLDRBLK handles as integers and the
    // drawing database indexes block records by uppercase hexadecimal handle.
    replace('dimldrblk: "",', 'dimldrblk: o.DIMLDRBLK ? o.DIMLDRBLK.toString(16).toUpperCase() : "",');
    // A layer with true colour has no ACI in the worker payload (index 256).
    replace('a.colorIndex = o.colorIndex;\n        var l = new _o',
            'if (o.colorIndex === 256 && o.color != null) a.setRGBValue(o.color); else a.colorIndex = o.colorIndex;\n        var l = new _o');
    replace('standardFlags: o.standardFlag,\n          linetype: o.lineType,',
            'standardFlags: o.standardFlag | (o.frozen ? 1 : 0),\n          linetype: o.lineType,');
    // Same resolved colour can come from explicit ACI, ByBlock or ByLayer.
    // Only the last follows a layer-0 INSERT remap. Linetype is independent.
    replace('return e.color.toString();',
            'return e.color.toString() + (e.layerColorBinding == null ? "" : e.layerColorBinding ? "_layer" : "_fixed");');
    replace('isByLayerColor: h.isByLayerColor,',
            'layerColorBinding: t.layerColorBinding, isByLayerColor: h.isByLayerColor,');
    replace('isByLayerColor: (i == null ? void 0 : i.isByLayerColor) === !0 || e.color.isByLayer === !0 && (i == null ? void 0 : i.isForeground) !== !0,',
            'isByLayerColor: e.layerColorBinding ?? (i?.isByLayerColor === true || e.color.isByLayer && !i?.isForeground),');
    replace('return n.layer !== e && t !== e ?', 'return n.layerColorBinding === false || n.layer !== e && t !== e ?');
    replace('shouldInheritLayerColor(e, t, n) {',
            'shouldInheritLayerColor(e, t, n) { if (e.layerColorBinding != null) return e.layerColorBinding;');
    replace('return n.isForeground !== !0 ? !0 : t !== "0" ?',
            'return n.layerColorBinding != null ? n.layerColorBinding : n.isForeground !== !0 ? !0 : t !== "0" ?');
    // A shared renderer traits object changes as the next entity is read.
    // Keep the hatch type stable when batching is deferred.
    replace('super(n), this._traits = t;\n    const i = e.getPoints(100)', 'super(n), this._traits = {...t};\n    const i = e.getPoints(100)');
    // Keep transparent patterned fills separate from opaque materials in the cache.
    replace('"hatch",\n      e.layer,', '"hatch",\n      n.concrete ? "conc" : "standard",\n      e.transparency?.isByAlpha ? e.transparency.alpha : 255,\n      e.layer,');
    replace('return d.defines = {\n      MAX_PATTERN_SEGMENT_COUNT: l', `d.uniforms.u_hatchOpacity = {value: e.transparency?.isByAlpha ? e.transparency.alpha / 255 : 1};
    // Use the longest visible dash as the aggregate size in drawing units.
    let grain = 0;
    if (s.concrete) for (const line of h) for (const dash of line.dashLengths) grain = Math.max(grain, dash);
    d.uniforms.u_concreteGrain = {value: grain};
    if (d.uniforms.u_hatchOpacity.value < 1) { d.transparent = true; d.depthWrite = false; }
    return d.defines = {
      MAX_PATTERN_SEGMENT_COUNT: l`);
    // Preserve zero-length dots and the pattern repeat length from the file.
    replace('C[I] === 0 && (C[I] = S * w), ', '');
    const uniforms = code.indexOf('uniform PatternLine u_patternLines');
    const start = code.indexOf('// Clamp [0..1] range', uniforms);
    const last = code.indexOf('gl_FragColor = vec4(u_color * total, 1.0);', start);
    const end = code.indexOf('    `', last);
    if (uniforms < 0 || start < uniforms || last < start || end < last || end-start > 10000) {
      throw new Error('Review CAD hatch shader');
    }
    replace(code.slice(start,end), hatchShader);
  }
  return code;
}

export const cadCompatibility = {
  name:'cad-compatibility', enforce:'pre',
  transform(code,id) {
    if (targets.test(id)) return {code:patch(code,id),map:null};
  }
};

export const cadDevCompatibility = {
  name:'cad-compatibility',
  setup(build) {
    build.onLoad({filter:targets}, ({path}) => ({
      contents:patch(readFileSync(path,'utf8'),path),loader:'js'
    }));
  }
};
