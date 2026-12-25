import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {checkDxf} from '../dxfCheck.js';

const good=readFileSync(process.argv[2],'utf8').replaceAll('\r\n','\n');
checkDxf(good);
function reject(pattern, replacement, expected){
 const bad=good.replace(pattern,replacement);
 assert.notEqual(bad,good);
 assert.throws(()=>checkDxf(bad),expected);
}
reject('AcDbTextStyleTableRecord\n2\n\n70\n1','AcDbTextStyleTableRecord\n2\n0\n70\n1',/셰이프/);
reject('\n$LWDISPLAY\n290\n','\n$LWDISPLAY\n70\n',/LWDISPLAY/);
reject(/\n390\n[0-9A-F]+\n/,'\n390\n0\n',/플롯/);
reject(/\n390\n[0-9A-F]+\n/,'\n390\nFFEEDDCC\n',/참조/);
reject(/\n370\n-?\d+\n(?=390\n)/,"\n370\n29\n",/굵기/);
reject(/\n370\n-?\d+\n/,'\n370\n29\n',/굵기/);
reject('\n74\n0\n','\n74\n2\n',/선종류/);
reject(/\n0\nEOF\n?$/,'\n',/구역/);
reject(/\n10\n[-.0-9]+\n/,'\n10\nNaN\n',/숫자/);
console.log('Rejected 9 damaged DXF variants');
