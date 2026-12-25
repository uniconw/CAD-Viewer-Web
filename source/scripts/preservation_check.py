"""Round-trip actual markup geometry without rewriting the source DXF."""
from pathlib import Path
from tempfile import TemporaryDirectory
import subprocess
import ezdxf

project=Path(__file__).resolve().parents[1]
js=r"""
import {appendMarkup} from './preserveDxf.js';
import fs from 'node:fs';
import assert from 'node:assert/strict';
const input=fs.readFileSync(process.argv[1]);
const untouched=appendMarkup(input,[],null);
assert.deepEqual(Buffer.from(await untouched.arrayBuffer()),input);
let data=input;
for(let i=0;i<2;i++){
 const out=appendMarkup(data,[{size:2.5}],()=>({
  paths:[[{x:321001.25,y:450000.125},{x:321004.5,y:450002.75}]],
  label:{x:321004.5,y:450002.75,text:'검토 '+i}
 }));
 data=Buffer.from(await out.arrayBuffer());
}
fs.writeFileSync(process.argv[2],data);
"""
with TemporaryDirectory() as folder:
    src=Path(folder)/'original.dxf'
    dst=src.with_name('edited.dxf')
    for version in ['R2007','R2010','R2013','R2018']:
        doc=ezdxf.new(version,setup=True)
        doc.units=4
        doc.styles.add_shx('custom.shx')
        doc.layers.add('FIELD-MARKUP').off()
        block=doc.blocks.new('도곽')
        block.add_attdef('NUMBER',(1,3))
        model=doc.modelspace()
        model.add_blockref('도곽',(10,20),dxfattribs={'rotation':35,'xscale':2}).add_auto_attribs({'NUMBER':'A-001'})
        model.add_text('한글',height=2.5)
        model.add_linear_dim(base=(10,25),p1=(0,0),p2=(100,0)).render()
        model.add_hatch().paths.add_polyline_path([(0,0),(10,0),(0,10)], is_closed=True)
        doc.add_xref_def(r'C:\floor\참조.dwg','base')
        model.add_blockref('base',(7,9))
        doc.layout().add_line((0,0),(100,50))
        doc.saveas(src)
        if version in ['R2007','R2013']:
            src.write_bytes(src.read_bytes().replace(b'\n',b'\r\n'))
        before=src.read_bytes()
        subprocess.run(['node','--input-type=module','-e',js,src,dst],check=True,cwd=project)
        assert before==src.read_bytes()
        result=ezdxf.readfile(dst)
        assert result.units==4 and result.dxfversion==doc.dxfversion
        audit=result.audit()
        assert not audit.errors and not audit.fixes,[e.message for e in audit.fixes]
        ms=result.modelspace()
        assert ms.query('INSERT')[0].get_attrib_text('NUMBER')=='A-001'
        assert result.blocks['base'].block.dxf.xref_path==r'C:\floor\참조.dwg'
        assert result.layers.get('FIELD-MARKUP').is_off()
        assert len(result.layers)==len(doc.layers)+1
        lines=ms.query('LWPOLYLINE[layer=="FIELD-MARKUP-2"]')
        assert len(lines)==2
        for line in lines:
            assert list(line.get_points('xy'))==[(321001.25,450000.125),(321004.5,450002.75)]
        assert [e.dxf.text for e in ms.query('TEXT[layer=="FIELD-MARKUP-2"]')]==['검토 0','검토 1']
        for section in (b'BLOCKS',b'ENTITIES',b'OBJECTS'):
            raw=before.split(b'\n'+section+b'\n')[1] if b'\n'+section+b'\n' in before else before.split(b'\n'+section+b'\r\n')[1]
            assert raw.split(b'ENDSEC')[0].rstrip()[:-1].rstrip() in dst.read_bytes(), (version,section)
        print(version,'pass')
