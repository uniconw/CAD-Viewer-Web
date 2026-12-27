# Large native DWG save (research branch only)

The deployed main branch still has its original 5 MiB gate. This isolated branch includes a 64 MiB opt-in R2000 experimental UI and cancel button for testing only. Native R2000 write is
retested with a separate experimental worker, larger bounded heap, and temporary
file-backed snapshots. This avoids the previous implementation's two complete
JSON trees plus duplicated JSON strings. It does not eliminate the native
DWG decoder/encoder's memory requirement. The real iPad Safari limit remains
unverified; never infer device stability from desktop Chromium success.

Build from a verified LibreDWG 0.15 archive as described in README, applying
sortents-large-vector.patch, stream-snapshot.patch, strict-opaque-decode.patch, and preserve-r2000-text-flags.patch. The streaming patch adds
valid whitespace between object records and exposes a dedicated local output
device. It also propagates critical object-serialization failures. Then build
the experimental engine with build-large.sh on this branch. The deployed main branch remains unchanged; both experimental small/large engines have separate compiled modules.

Test, using private authorized local drawings outside the git worktree:
```sh
node scripts/native_dwg_verify_check.mjs
node scripts/native_dwg_stream_check.mjs
node scripts/native_dwg_large_probe.mjs /private/test.dwg /private/candidate.dwg
CHROMIUM_PATH=/path/to/chromium python scripts/native_dwg_large_browser_probe.py /private/test.dwg /private/browser-candidate.dwg
```

The sequential comparator verifies all original record handles/order/type and
fields, independent layer/markup references, source header and section metadata,
and markup geometry. It now rejects original record field differences beyond storage sizes/offsets and the explicit model-space and layer-table additions; the prior text-alignment default exception was removed. It uses a bounded single-record parser and
keeps only the original snapshot in device-local temporary storage; the candidate snapshot is checked during native serialization. Snapshot bytes
are private; never commit them, the supplied drawings, or their output.

Release criteria: actual medium and 50+ MiB R2000 fixtures; memory/storage peak;
independent viewer and AutoCAD AUDIT/reopen; uninterrupted iPad Safari run;
preserved original source SHA; safe failed export/cancel and interrupted
operation cleanup; whole-app regression and rollback. Modern versions remain
separate unsupported formats until a version-preserving encoder is verified.

## Observed research results (2026-12-26)

- Real R2000 architecture drawing: 62,377,966 bytes; 607,503 original records. Native WASM Node probe appended a layer, polyline and centered rotated ASCII text. 607,506 records in candidate; semantic comparison passed; source SHA-256 unchanged. Candidate was 62,162,226 bytes. Peak measured 801 MiB WASM heap and approximately 1,277 MiB Node RSS; desktop results are not iPad memory guarantees.
- Browser Chromium isolated worker on the same original: 607,503 original records and two expected additions (markup layer + polyline), 62,162,139-byte candidate, source hash unchanged. A first attempt with two OPFS snapshots hit a storage write limit; streaming the second snapshot removed that blocker.
- Initial decoder returned exactly UNHANDLEDCLASS for 118 opaque objects. Same-version raw class tails are now accepted only when all their raw bits exist, with invalid class-index records treated as fatal, and no changed original records allowed. Full comparison includes opaque raw data and dynamic-block record payloads.
- The writer previously changed optional alignment encoding of 10,442 pre-existing TEXT/ATTRIB/ATTDEF records; preserving original flags for unchanged native R2000 records fixed this rather than weakening comparison.
- The native worker remains experimental. Full device/app regression, independent AutoCAD AUDIT, and iPad Safari memory verification must precede production promotion.
- Independent existing Arch Note large parser (headless): 3,177 blocks unchanged; original 513,344 supported drawing entities including 117,479 model-space entities, candidate 513,346 including 117,481 model-space entities. Exactly the two intended additions. Full rendered 62MB candidate app-open timed out at 120 seconds in this desktop software-rendering environment; do not claim full UI or iPad success for that real drawing.
- Full UI workflow at 50 MiB threshold using a padded *public* small-complexity DWG: SAVE, user cancel, original/draft/undo restoration, then successful save and viewer reopen; original file hash unchanged. The file-size threshold test is not a complex-drawing benchmark.

## Markup completeness hardening (2026-12-26)

- Inspection found the upstream append routine could emit a new polyline with null reverse link and a final TEXT with implicit links. The wrappers now set explicit previous and next references on all additions, and the verifier independently requires model-space ownership, visible entities, visible/plottable layer ownership, complete bidirectional list, and exact endpoint, text, alignment, color-index and per-vertex width data.
- The UI builds a complete per-mark export plan, checking each expected component rather than skipping short/malformed paths. Long strokes split at shared endpoints, preserving all points. R2000 polylines encode variable width in drawing units; unsupported alpha is still an explicit limitation, with PDF preferred for exact translucent appearance. ACI colors are approximate. UTF-8 text is checked against the re-read codepage output; unsupported/too-long text, unknown mark kinds, nonfinite points, excess capacity, missing paths, missing labels, and failed comparisons reject the entire draft without offering a candidate. The original and checkpoint remain intact.
- Browser UI run on a public 50MiB padded drawing: seven actual tool inputs (pen, fountain, highlighter, cloud, arrow, leader, dimension) created 14 expected primitives (12 polylines and 2 TEXT); undo/redo, canceled save, recovered draft, successful save and independent UI reopen all passed. This validates size threshold and interaction only. Native small public R2000 path, unsupported-class/modern-version rejection and original hash also passed.
- Real 62.4MB private R2000 drawing: native WASM test appended 23 markup primitives (21 width-varying polylines and two TEXT, Korean included) plus one layer; all 607,503 original records verified, source hash unchanged. A separate Chromium worker exported 22 markup primitives (21 varying-width paths and one Korean TEXT) plus one layer; original record/markup comparison and source digest passed. The two probes intentionally have a different primitive count.
- Malformed width-array browser injection failed closed, no candidate file emitted, original SHA unchanged. Synthetic verifier corruption injections include deleted/reordered old records, deleted new marks, broken directional links, invisible entities/layers, wrong layer owner, changed widths, position, text/metadata and duplicate handles.
- Prior research build's 24 regression suites completed across the interrupted and resumed local runs; the last missing fixture/dependency were restored from pinned public sources and tests rerun successfully. This is regression evidence for that earlier build, not a release gate for the revised bundle. Real 62MB full rendered opening timed out for both original and first saved copy at the same 120-second check. Headless independent parsing is successful and actual iPad/AutoCAD validation still mandatory.

### Final focused re-check, 2026-12-27 KST

- Strict original field comparison (removed the old default-alignment exception) on the 62,377,966-byte private R2000 input: 607,503 originals, 23 markup primitives including Korean TEXT, 1 layer. All comparisons passed, original SHA-256 unchanged, output 62,164,914 bytes. Independent existing viewer parser: 3,177 blocks, 513,344 -> 513,367 supported entities, model 117,479 -> 117,502, exactly 23 additions.
- Rebuilt the final research bundle after all verifier/client changes. Public 50MiB padded fixture: seven UI tool inputs, expected 14 DWG primitives, undo/redo, canceled save, restored draft and later save/reopen all passed. Native small R2000 save, original hash, independent reopen and unsupported/modern version blocking passed. Existing normal/large DXF model/block and attributed INSERT parity, independent ezdxf AUDIT, markup and resume/undo/redo passed.
- Failed candidate injection offered no download, retained original SHA. Prior full 24-suite run belongs to the preceding research build; latest targeted tests establish the modified paths, not a formal full-release gate. Production main remains v0.4.11, no deployment approval taken. Actual iPad and AutoCAD AUDIT remain required.
