"""Generate additional inputs for export_check.py in a temporary directory."""
from pathlib import Path
import sys
import ezdxf

root=Path(sys.argv[1])
root.mkdir(exist_ok=True)
d=ezdxf.new('R2013',setup=True)
d.styles.add_shx('ltypeshp.shx')
d.styles.add_shx('custom.shx')
d.styles.add('한글',font='malgun.ttf')
m=d.modelspace()
m.add_text('기호 및 한글',dxfattribs={'style':'한글'})
b=d.blocks.new('도곽')
b.add_attdef('NUMBER',(0,0),text='태그')
b.add_circle((5,5),2)
m.add_blockref('도곽',(10,20)).add_auto_attribs({'NUMBER':'A-001'})
m.add_linear_dim(base=(0,12),p1=(0,0),p2=(100,0)).render()
h=m.add_hatch();h.paths.add_polyline_path([(0,0),(10,0),(0,10)], is_closed=True)
m.add_mtext('현장\\P검토')
m.add_arc((10,20),5,20,30)
m.add_lwpolyline([(0,0),(1,2),(8,1)])
m.add_spline([(10,2),(20,3),(40,5),(50,2)])
d.saveas(root/'mixed.dxf')

d=ezdxf.new('R2013')
m=d.modelspace()
for i in range(25000):
    m.add_line((i%250*4,i//250*3),(i%250*4+3,i//250*3+2))
d.saveas(root/'large.dxf')
