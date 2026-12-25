"""Local Chromium smoke test for the production build. No drawings are uploaded."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from math import isclose
from pathlib import Path
from shutil import which
from tempfile import TemporaryDirectory
from threading import Thread

import ezdxf
from render_check import check_matrix, check_nested_colors
from playwright.sync_api import sync_playwright


def sample(path):
    doc = ezdxf.new("R2010")
    doc.layers.add("floor", color=8)
    model = doc.modelspace()
    model.add_text("建 築 士 / 건 축 사 / ? ? ?", height=155).set_placement((0, 1900))
    for i, (name, layer, color) in enumerate([
        ("AR-CONC", "0", 7), ("AR-PARQ1", "floor", 256),
        ("SOLID", "0", 8), ("ANSI31", "0", 7)
    ]):
        hatch = model.add_hatch(dxfattribs={"layer": layer})
        if name != "SOLID":
            hatch.set_pattern_fill(name, scale=1, color=color)
        hatch.dxf.color = color
        if name == "ANSI31":
            hatch.rgb = (120, 120, 120)
        x = i * 1750
        hatch.paths.add_polyline_path([(x, 0), (x+1600, 0), (x+1600, 1600), (x, 1600)])
    doc.saveas(path)


def check(page, url, path):
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on("console", lambda m: errors.append(m.text) if "Shader Error" in m.text else None)
    page.goto(url)
    assert page.is_visible("#welcome")
    page.set_input_files("#file", {"name":"bad.dwg","mimeType":"application/octet-stream","buffer":b"bad"})
    page.wait_for_function("document.querySelector('#open').disabled")
    assert not page.is_visible("#welcome")
    page.wait_for_function("!document.querySelector('#open').disabled")
    assert page.is_visible("#welcome")
    with page.expect_file_chooser() as chooser:
        page.click("#welcomeOpen" if page.is_visible("#welcome") else "#open")
    chooser.value.set_files(path)
    page.wait_for_function("!document.querySelector('#open').disabled")
    status = page.inner_text("#status")
    assert "열기 완료" in status and "글꼴 로드 실패" not in status, status
    materials = page.evaluate("""async () => {
        const resource = performance.getEntriesByType('resource')
            .find(r => r.name.includes('cad-simple-viewer-'));
        const manager = (await import(resource.name)).AcApDocManager.instance;
        const view = manager.curView;
        // Simulate a missing global handle entry without modifying the open file.
        const modelSpace = {name:'*Model_Space',objectId:'2'};
        const paper = {name:'*Paper_Space',objectId:'42'};
        const blockTable = {modelSpace, getIdAt:()=>undefined,
          getAt:name=>name===paper.name?paper:undefined};
        const database = Object.create(Object.getPrototypeOf(manager.curDocument.database));
        database._tables = {blockTable};
        const curView = {};
        for(const active of [modelSpace, paper, {name:'old',objectId:'43'}]){
          database._currentSpace = active;
          manager.setActiveLayout.call({curDocument:{database},curView});
          if(curView.activeLayoutBtrId !== (active===paper?'42':'2') ||
             curView.modelSpaceBtrId !== '2') throw Error('Unexpected layout');
        }
        window.camera = view.activeLayoutView.internalCamera;
        return Object.values(view.renderer.styleManager.fillMgr.cache)
          .filter(m => m.userData.drawOrder < 0)
          .map(m => [(m.uniforms?.u_color?.value ?? m.color).getHexString(),
                     m.uniforms?.u_patternLines?.value.length ?? 0]);
    }""")
    assert sorted(materials) == sorted([["ffffff", 13], ["808080", 14],
                                        ["808080", 0], ["787878", 1]]), materials
    cdp = page.context.new_cdp_session(page)
    cdp.send("Emulation.setTouchEmulationEnabled", {"enabled": True, "maxTouchPoints": 5})
    # The viewer fits the drawing asynchronously after openDocument completes.
    page.wait_for_function("camera.zoom > 0 && camera.zoom < 0.5")
    page.wait_for_timeout(500)
    z = page.evaluate("camera.zoom")
    for start, end in [(100, 120), (120, 100)]:
        for mode, gap in [("touchStart", start), ("touchMove", 110),
                          ("touchMove", end), ("touchEnd", 0)]:
            points = [{"x": 490 + sign * gap, "y": 350, "id": i}
                      for i, sign in enumerate([-1, 1])] if gap else []
            cdp.send("Input.dispatchTouchEvent", {"type": mode, "touchPoints": points})
            page.wait_for_timeout(150)
        ratio = page.evaluate("camera.zoom") / z
        assert isclose(ratio, 1.2 if end == 120 else 1), ratio
    check_matrix(page, path.with_name("matrix.dxf"))
    check_nested_colors(page, path.with_name("nested.dxf"))
    assert not errors, errors


if __name__ == "__main__":
    dist = Path(__file__).resolve().parents[1] / "dist"
    assert (dist / "index.html").exists(), "Run npm run build first"
    with TemporaryDirectory() as tmp, sync_playwright() as pw:
        drawing = Path(tmp) / "sample.dxf"
        sample(drawing)
        handler = partial(SimpleHTTPRequestHandler, directory=str(dist))
        with ThreadingHTTPServer(("127.0.0.1", 0), handler) as server:
            Thread(target=server.serve_forever, daemon=True).start()
            browser = pw.chromium.launch(executable_path=__import__("os").environ.get("CHROMIUM_PATH") or which("chromium"),
                                         args=["--no-sandbox","--disable-dev-shm-usage","--enable-unsafe-swiftshader","--use-gl=angle","--use-angle=swiftshader"])
            try:
                check(browser.new_page(viewport={"width": 980, "height": 760}),
                      f"http://127.0.0.1:{server.server_port}/", drawing)
            finally:
                browser.close()
                server.shutdown()
    print("CAD smoke test passed")
