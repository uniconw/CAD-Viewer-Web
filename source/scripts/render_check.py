"""Pixel checks anchored to CAD world coordinates, independent of header/viewport layout."""
from io import BytesIO

import ezdxf
from PIL import Image


def create_matrix(path):
    doc = ezdxf.new("R2010", setup=True)
    for name, aci in [("cyan", 4), ("red", 1), ("UN-PLOT", 7), ("off", 3), ("frozen", 5)]:
        doc.layers.add(name, color=aci)
    no_plot = doc.layers.get("UN-PLOT")
    no_plot.rgb = (0, 0, 0)
    no_plot.dxf.plot = 0
    doc.layers.get("off").off()
    doc.layers.get("frozen").freeze()
    model = doc.modelspace()
    model.add_lwpolyline([(0, 0), (1000, 0), (1000, 650), (0, 650)], close=True)

    def line(space, x, y, layer, color=256):
        space.add_line((x, y), (x + 200, y),
                       dxfattribs={"layer": layer, "color": color, "lineweight": 70})

    block = doc.blocks.new("SOFA")
    rows = [("0", 256), ("0", 0), ("0", 7), ("0", 2),
            ("red", 256), ("red", 0), ("red", 3)]
    for i, (layer, color) in enumerate(rows):
        line(block, 0, 550-i*42, layer, color)
        line(model, 780, 550-i*42, "cyan" if layer == "0" else layer, color)
    for x, layer, color in [(50, "cyan", 256), (300, "red", 256), (550, "cyan", 6)]:
        model.add_blockref("SOFA", (x, 0), dxfattribs={"layer": layer, "color": color})
    for i, layer in enumerate(["UN-PLOT", "off", "frozen"]):
        line(model, 50+i*250, 610, layer)

    for name, symbol in [("DIAG", "ARCHTICK"), ("DOT1", "DOT")]:
        doc.dimstyles.new(name, dxfattribs={"dimldrblk": symbol, "dimasz": 36, "dimscale": 1})
    for i, name in enumerate(["DIAG", "DOT1", "DIAG"]):
        leader = model.add_leader([(80+i*260, 228), (225+i*260, 228)], dimstyle=name)
        leader.dxf.has_arrowhead = int(i != 2)
    for i, scale in enumerate([.045, .008, None]):
        hatch = model.add_hatch(color=8)
        if scale:
            hatch.set_pattern_fill("AR-CONC", scale=scale, color=8)
        x = 40+i*315
        hatch.paths.add_polyline_path([(x, 30), (x+285, 30), (x+285, 175), (x, 175)])
    doc.set_modelspace_vport(760, center=(500, 325))
    doc.saveas(path)


def project_points(page, points):
    return page.evaluate("""async pts=>{
      const resource=performance.getEntriesByType('resource').find(r=>r.name.includes('cad-simple-viewer-'));
      const view=(await import(resource.name)).AcApDocManager.instance.curView;
      const r=view.canvas.getBoundingClientRect();
      return pts.map(([x,y])=>{const p=view.worldToScreen({x,y,z:0});return [Math.round(r.left+p.x),Math.round(r.top+p.y)]})
    }""", points)


def check_matrix(page, path):
    create_matrix(path)
    page.reload()
    page.locator("#file").set_input_files(path)
    page.wait_for_function("document.querySelector('#status').textContent.includes('열기 완료')")
    page.wait_for_timeout(1200)
    # The always-visible radial markup controls overlap the CAD raster. Hide
    # only the tool overlay for pixel geometry probes (not the CAD canvas).
    page.add_style_tag(content="#wheelMount,#cadHistory,#bar,#cadClearSelection {visibility:hidden!important}")
    im = Image.open(BytesIO(page.screenshot())).convert("RGB")

    def levels_at(x, y):
        px,py=project_points(page,[(x,y)])[0]
        return im.crop((px-1,py-2,px+2,py+3)).getextrema()

    def world_region(x1,y1,x2,y2):
        p,q=project_points(page,[(x1,y1),(x2,y2)])
        l,r=sorted((p[0],q[0]));t,b=sorted((p[1],q[1]))
        return im.crop((l,t,r+1,b+1)).getextrema()

    assert im.crop((im.width-14,116,im.width-8,122)).getextrema() == ((24,24),)*3
    assert levels_at(150,610)[0][0] < 24, ("black non-plot",levels_at(150,610))
    for x in (400,650):
        assert levels_at(x,610) == ((24,24),)*3

    for x, expected in [(150,"CCWYRCG"),(400,"RRWYRRG"),(650,"CMWYRMG"),(880,"CWWYRWG")]:
        for y,color in zip((550-i*42 for i in range(7)),expected):
            rgb=tuple(int(hi>80) for lo,hi in levels_at(x,y))
            assert rgb=={"C":(0,1,1),"R":(1,0,0),"G":(0,1,0),"M":(1,0,1),"W":(1,1,1),"Y":(1,1,0)}[color],(x,y,rgb)
    assert world_region(58,232,100,251)[0][1]>80  # slash above leader
    assert world_region(578,232,620,251)[0][1]==24  # arrow disabled
    for x in (40,355):
        low,high=world_region(x+20,45,x+265,160)[0]
        assert low==24 and high>=80,(x,low,high)
    assert world_region(690,45,935,160)[0]==(128,128)


def check_nested_colors(page, path):
    """Exercise the same title block on different layers of a nested frame."""
    doc = ezdxf.new("R2010", setup=True)
    doc.layers.get("0").color = 4  # cyan must not leak into the white frame
    doc.layers.add("FRAME", color=7)
    doc.layers.add("STAMP", color=1)
    model = doc.modelspace()
    model.add_lwpolyline([(0, 0), (1000, 0), (1000, 650), (0, 650)], close=True)
    title = doc.blocks.new("TITLE")
    for i, (layer, color) in enumerate([("0", 256), ("0", 0), ("0", 7),
                                        ("STAMP", 256), ("0", 3)]):
        y = 550 - i*42
        line = title.add_line((0, y), (200, y), dxfattribs={"layer": layer, "color": color})
        if i == 4:
            line.rgb = (40, 90, 220)
    for i, (layer, color) in enumerate([("0", 256), ("STAMP", 256), ("0", 2), ("0", 0)]):
        frame = doc.blocks.new(f"FRAME{i}")
        frame.add_blockref("TITLE", (0, 0), dxfattribs={"layer": layer, "color": color})
        model.add_blockref(frame.name, (50+250*i, 0), dxfattribs={"layer": "FRAME"})
    # Layer-0 lines inside anonymous DIMENSION blocks, with a cyan control.
    for i, layer in enumerate(["FRAME", "STAMP", "0"]):
        x = 50 + i*250
        dim = model.add_linear_dim(base=(x,340),p1=(x,310),p2=(x+200,310),
                                   dxfattribs={"layer":layer})
        dim.render()
        geometry = dim.dimension.get_geometry_block()
        geometry.delete_all_entities()
        geometry.add_line((x,340),(x+200,340))
    doc.set_modelspace_vport(760, center=(500, 325))
    doc.saveas(path)
    page.reload()
    page.locator("#file").set_input_files(path)
    page.wait_for_function("document.querySelector('#status').textContent.includes('열기 완료')")
    page.wait_for_timeout(1000)
    # The always-visible radial markup controls overlap the CAD raster. Hide
    # only the tool overlay for pixel geometry probes (not the CAD canvas).
    page.add_style_tag(content="#wheelMount,#cadHistory,#bar,#cadClearSelection {visibility:hidden!important}")
    im = Image.open(BytesIO(page.screenshot())).convert("RGB")
    for x, expected in [(150,"WWWRB"),(400,"RRWRB"),(650,"WYWRB"),(900,"WWWRB")]:
        for y,color in zip((550-i*42 for i in range(5)),expected):
            px,py=project_points(page,[(x,y)])[0]
            region=im.crop((px-1,py-2,px+2,py+3))
            rgb=tuple(int(hi>100) for lo,hi in region.getextrema())
            assert rgb=={"W":(1,1,1),"R":(1,0,0),"Y":(1,1,0),"B":(0,0,1)}[color],(x,y,color,region.getextrema())
    for x, expected in [(150,(1,1,1)),(400,(1,0,0)),(650,(0,1,1))]:
        px,py=project_points(page,[(x,340)])[0]
        region=im.crop((px-1,py-3,px+2,py+4))
        rgb=tuple(int(hi>100) for lo,hi in region.getextrema())
        assert rgb==expected,(x,rgb,region.getextrema())
