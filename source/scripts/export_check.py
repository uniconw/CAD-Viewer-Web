"""Export supplied CAD fixtures through the built viewer and audit the copies."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from shutil import which
from playwright.sync_api import sync_playwright
import sys, ezdxf, os

def run(source, out, browser, url):
    t=browser.new_page()
    t.set_default_timeout(180000)
    t.on('pageerror',lambda e:print('error',str(e)[:160]))
    try:
        t.goto(url)
        t.set_input_files('#file',source)
        t.wait_for_function("!document.querySelector('#open').disabled")
        print(source.name,t.inner_text('#status'))
        if t.is_visible('#panel'):t.click('#close')
        t.click('#save')
        t.click('[data-export=dxf]')
        t.wait_for_function("!document.querySelector('[data-export=dxf]').disabled")
        print(t.inner_text('#saveInfo'))
        with t.expect_download() as result:t.click('#downloadFile',timeout=2500)
        target=out/(source.name+'.export.dxf')
        result.value.save_as(target)
        doc=ezdxf.readfile(target)
        audit=doc.audit()
        print('audit',len(audit.errors),len(audit.fixes),[e.message for e in (audit.errors+audit.fixes)[:4]])
        assert not audit.errors and not audit.fixes
    finally:
        t.close()

if __name__=='__main__':
    out=Path(sys.argv[1])
    out.mkdir(exist_ok=True)
    server=ThreadingHTTPServer(('127.0.0.1',0),partial(SimpleHTTPRequestHandler,directory=os.environ.get('CAD_DIST',str(Path(__file__).resolve().parents[1]/'dist'))))
    Thread(target=server.serve_forever,daemon=True).start()
    failures=[]
    with sync_playwright() as p:
        browser=p.chromium.launch(executable_path=__import__('os').environ.get('CHROMIUM_PATH') or which('chromium'),args=['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader'])
        for name in sys.argv[2:]:
            try:run(Path(name),out,browser,f'http://127.0.0.1:{server.server_port}')
            except Exception as e:
                print('FAIL',name,str(e)[:350])
                failures.append(name)
    server.shutdown()
    assert not failures,failures
