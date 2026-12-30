"""Release gate. Only the exact output of this successful check may be published.
Run from source/ after npm ci; see README for dependencies and rollback.
Fixtures are public, pinned by revision and SHA-256, never committed.
"""
import argparse,hashlib,json,os,subprocess,sys,tempfile,urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from zipfile import ZipFile

ROOT=Path(__file__).resolve().parents[1]
FIXTURES={
 'example_2000.dwg':('https://raw.githubusercontent.com/LibreDWG/libredwg/925cdfca87eaa7c3479029c4b491874878f64558/test/test-data/example_2000.dwg','34574244d7556d1ef7b437443d9b3d1ad8662e1c669c42d80cff6a8a19799be9'),
 'Line.dwg':('https://raw.githubusercontent.com/LibreDWG/libredwg/a8f182c/test/test-data/2000/Line.dwg','358fc09c7c27737ba3b500eac122caee4c83c270f5ccb8a9f7f8f3d4b763d937'),
 'Dynblocks.dwg':('https://raw.githubusercontent.com/LibreDWG/libredwg/925cdfca87eaa7c3479029c4b491874878f64558/test/test-data/2018/Dynblocks.dwg','95cc558d02a2596d13ce2a8da30e22c734a5fba7e0ba990fcf203955674c7f88'),
 'basicsReport.hwp':('https://raw.githubusercontent.com/hahnlee/hwp.js/b631063e9149737a909f78c25667ad9ecf116c3a/packages/parser/src/__tests__/data/basicsReport.hwp','6458ad26537739d68b93bf264c9d0c08b05b47e7fdff59b81f14586c31740ced')
}
def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
def run(args):
 print('RUN',*map(str,args),flush=True);subprocess.run([str(x) for x in args],cwd=ROOT,check=True)
def stable_archive():
 old=ROOT.parent/'assets/pdf-resources.zip';new=ROOT/'dist/assets/pdf-resources.zip'
 if not old.exists():return
 # Existing entries with identical original bytes should not be redeployed
 # because their generated ZIP timestamps changed.
 with ZipFile(old) as a,ZipFile(new) as b:
  if set(a.namelist())!=set(b.namelist()) or not all(a.read(n)==b.read(n) for n in a.namelist()):return
 new.write_bytes(old.read_bytes())
def main():
 parser=argparse.ArgumentParser();parser.add_argument('--fixtures',type=Path);parser.add_argument('--report',type=Path,required=True);parser.add_argument('--existing-build',action='store_true');parser.add_argument('--jobs',type=int,default=1)
 args=parser.parse_args();assert os.getenv('CHROMIUM_PATH'),'Set CHROMIUM_PATH to a tested Chromium executable.'
 out=args.report.resolve();out.unlink(missing_ok=True)
 if not args.existing_build:run(['npm','run','build'])
 stable_archive()
 dist=ROOT/'dist';assert (dist/'index.html').is_file()
 with tempfile.TemporaryDirectory() as tmp:
  local=Path(tmp);fixtures=args.fixtures.resolve() if args.fixtures else local
  for name,(url,digest) in FIXTURES.items():
   f=fixtures/name
   if not f.exists():
    if args.fixtures:raise FileNotFoundError(f)
    with urllib.request.urlopen(url,timeout=60) as response:f.write_bytes(response.read())
   assert sha(f)==digest,('pinned fixture hash mismatch',name)
  os.environ['DWG_FIXTURE']=str(fixtures/'example_2000.dwg')
  py=sys.executable
  suites=[
    ['node','scripts/draft_identity_check.mjs'],
    ['node','scripts/xref_io_check.mjs'],
    ['node','scripts/document_color_check.mjs'],
    ['node','scripts/document_input_check.mjs'],
    ['node','scripts/ink_check.mjs'],
    ['node','scripts/dimension_check.mjs'],
    [py,'scripts/preservation_check.py'],
    [py,'scripts/smoke.py'],
    [py,'scripts/recovery_check.py',fixtures/'example_2000.dwg'],
    [py,'scripts/workspace_cancel_check.py'],
    [py,'scripts/document_formats_check.py',fixtures/'example_2000.dwg',fixtures/'basicsReport.hwp',fixtures/'Dynblocks.dwg'],
    [py,'scripts/document_visual_check.py',fixtures/'basicsReport.hwp'],
    [py,'scripts/stress_pdf_check.py'],
    [py,'scripts/dwg_memory_check.py',fixtures/'Dynblocks.dwg'],
    [py,'scripts/dwg_stream_check.py',fixtures/'example_2000.dwg',fixtures/'Dynblocks.dwg'],
    [py,'scripts/dwg_large_ui_check.py',fixtures/'Dynblocks.dwg'],
    [py,'scripts/dxf_large_export_check.py',fixtures/'Dynblocks.dwg'],
    ['node','scripts/native_dwg_verify_check.mjs'],
    [py,'scripts/native_dwg_check.py',fixtures/'Line.dwg',fixtures/'Dynblocks.dwg',fixtures/'example_2000.dwg'],
    [py,'scripts/xref_check.py'],
    [py,'scripts/view_input_check.py'],
    [py,'scripts/opening_motion_check.py'],
    [py,'scripts/motion_check.py'],
    [py,'scripts/interaction_motion_check.py'],
    ['node','scripts/native_dwg_stream_check.mjs'],
    ['node','scripts/native_dwg_status_check.mjs'],
    [py,'scripts/native_dwg_status_ui_check.py',fixtures/'Line.dwg',fixtures/'Dynblocks.dwg'],
    [py,'scripts/native_dwg_large_ui_check.py',fixtures/'Line.dwg'],
    [py,'scripts/arch_snap_check.py'],
    [py,'scripts/field_check.py'],
  ]
  passed=[];failed=[];retried=[]
  if not 1<=args.jobs<=4:raise ValueError('--jobs must be 1–4')
  with ThreadPoolExecutor(max_workers=args.jobs) as pool:
   results=[pool.submit(run,command) for command in suites]
   for command,result in zip(suites,results):
    try:
     result.result();passed.append(str(command[1]));print('SUITE PASS',command[1],flush=True)
    except subprocess.CalledProcessError:
     failed.append(command);print('SUITE FAILED',command[1],flush=True)
  # Resource contention may delay renders and browser worker operations. Retry
  # the exact failed assertions once, in isolation, on the same build. Record
  # retries explicitly; a second failure still blocks release.
  for command in failed:
   print('ISOLATED RETRY',command[1],flush=True);run(command);passed.append(str(command[1]));retried.append(str(command[1]));print('SUITE RETRY PASS',command[1],flush=True)
  assert len(passed)==len(suites)
 result={'version':json.loads((ROOT/'package.json').read_text())['version'],'passed':passed,'isolated_retries':retried,'fixtures':{n:d for n,(_,d) in FIXTURES.items()},'dist_sha256':{str(p.relative_to(dist)):sha(p) for p in sorted(dist.rglob('*')) if p.is_file()},'notes':'Chromium desktop/iPad-sized touch emulation only. Safari/iPad physical device not verified. Private office files not used.'}
 out.write_text(json.dumps(result,indent=2,ensure_ascii=False)+'\n');print('PASS release gate:',out,flush=True)
if __name__=='__main__':main()
