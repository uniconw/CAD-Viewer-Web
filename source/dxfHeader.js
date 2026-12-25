// LWDISPLAY is a DXF boolean (290), not an Int16 (70). Match only the
// header variable, leaving all entity data and original line endings intact.
export function normalizeHeader(text){
 const match=/^[ \t]*0[ \t]*\r?\nSECTION\r?\n[ \t]*2[ \t]*\r?\nHEADER\r?\n/m.exec(text);
 if(!match)return text;
 const start=match.index+match[0].length;
 const header=text.slice(start).split(/^[ \t]*0[ \t]*\r?\nENDSEC\r?$/m,1)[0];
 // Current editing preferences rejected by AutoCAD in AC1027 files.
 const ignored=new Set(['$CETRANSPARENCY','$CMLEADERSTYLE','$HPCOLOR','$HPLAYER','$HPTRANSPARENCY','$HPBACKGROUNDCOLOR']);
 const settings=header.split(/(?=^9\r?\n\$)/m).filter(record=>!ignored.has(record.split(/\r?\n/,2)[1]));
 const fixed=settings.join('').replace(/^([ \t]*9[ \t]*\r?\n\$LWDISPLAY\r?\n)[ \t]*70[ \t]*(?=\r?\n[ \t]*[01][ \t]*\r?$)/m,(_,prefix)=>prefix+'290');
 return text.slice(0,start)+fixed+text.slice(start+header.length);
}
