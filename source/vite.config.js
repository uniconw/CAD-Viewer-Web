import {documentEngineCompatibility} from './documentEngineFixes.js';
import {makeLargeDwgWorker} from './workerLargeFix.js';
import {fixDwgWorker} from './workerFix.js';
import {cadCompatibility,cadDevCompatibility} from './cadEngineFixes.js';
import {defineConfig} from 'vite';
import {viteStaticCopy} from 'vite-plugin-static-copy';
import {existsSync,readdirSync,readFileSync} from 'node:fs';
import JSZip from 'jszip';
const viewer='node_modules/@mlightcad/cad-simple-viewer/dist';
const converter='node_modules/@mlightcad/libredwg-converter/dist';
const workerDir=existsSync(`${converter}/libredwg-parser-worker.js`)?converter:viewer;
const targets=[
  {src:`${viewer}/mtext-renderer-worker.js`,dest:'assets'},
  {src:`${workerDir}/libredwg-parser-worker.js`,dest:'assets',transform:fixDwgWorker},
  {src:'workerFix.js',dest:'assets'},
  {src:'dwgStreamCodec.js',dest:'assets'},
  {src:'node_modules/pako/dist/pako.min.js',dest:'assets'},
  {src:'workerLargeFix.js',dest:'assets'}
];
for(const dir of [workerDir,viewer,converter]){if(existsSync(`${dir}/libredwg-web.wasm`)){targets.push({src:`${dir}/libredwg-web.wasm`,dest:'assets'});break;}}
const largeDwgWorker={name:'large-dwg-worker',generateBundle(){
 const source=fixDwgWorker(readFileSync(workerDir+'/libredwg-parser-worker.js','utf8'));
 this.emitFile({type:'asset',fileName:'assets/libredwg-parser-large-worker.js',source:makeLargeDwgWorker(source)});
}};
const pdfResources={name:'pack-pdf-resources',async generateBundle(){
 const zip=new JSZip();for(const dir of ['cmaps','standard_fonts'])for(const file of readdirSync('node_modules/pdfjs-dist/'+dir))zip.file(dir+'/'+file,readFileSync('node_modules/pdfjs-dist/'+dir+'/'+file));
 this.emitFile({type:'asset',fileName:'assets/pdf-resources.zip',source:await zip.generateAsync({type:'nodebuffer',compression:'DEFLATE'})});
}};
export default defineConfig({base:'./',worker:{format:'es'},build:{modulePreload:false},optimizeDeps:{esbuildOptions:{plugins:[cadDevCompatibility]}},plugins:[documentEngineCompatibility,cadCompatibility,pdfResources,largeDwgWorker,viteStaticCopy({targets})]});
