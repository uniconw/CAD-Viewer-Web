# Native DWG saving feasibility (isolated research, 2026-12-26)

This is **not a browser implementation, production release, or general DWG fidelity guarantee**. It is a reproducible Linux proof of concept for editing the source-format database directly without converting it through DXF. All drawing inputs and outputs must remain local and the test must never overwrite an original.

- Upstream GNU LibreDWG 0.15: https://github.com/LibreDWG/libredwg/releases/tag/0.15
- Source archive SHA-256: `fa24ad4798fcb68ac3432bc6658f037a58d094bde764fa2ca32d86a25266b48d` (`libredwg-0.15.tar.xz`).
- Public upstream example files R2000, R2004, R2007, R2010, R2013 and R2018, plus `2018/Dynblocks.dwg`: native rewrite and append tests produced readable output with the same version and all original handles/types; each gained the expected polyline and text. The dynamic-block sample retained 48,101 original objects. This is a reader/writer consistency test, not independent AutoCAD validation.
- A direct C API prototype appends an isolated layer, polyline, and Korean text. It does not implement the app toolset, viewport mapping, browser worker, memory management, or release checks.
- R2007+ examples lost a material binding because upstream intentionally suppresses `material_flags==3` for non-debug encoder builds. Do not bypass this merely to claim fidelity.
- `sortents-large-vector.patch` bounds a targeted SORTENTSTABLE handle-vector limit change to one million records; the upstream 0xff00 cap rejects legitimate larger sort tables, which can produce unreadable drawing-order references even when the writer reports success. Keep the original cap elsewhere. This remains research, not a general security/fidelity change.
- The diagnostic comparator allows storage size, known default alignment encoding and expected appended list/link changes; it compares matching handles/types and other field values with a numeric tolerance. It is not sufficient to approve production files; independent AutoCAD open/AUDIT, visual comparisons, unsupported class checks, full ownership/link validation, document code-page tests and physical iPad browser memory tests remain necessary.

## Local research commands

1. Obtain the upstream archive, verify SHA-256 from the release page, extract `libredwg-0.15` beside these scripts. Build it via `CFLAGS='-O0 -g0' ./configure --disable-docs --disable-bindings --disable-python --disable-werror --disable-dependency-tracking && make -j2`. Apply the narrow patch in an isolated build only when testing the large draw-order case.
2. Run `python public_version_probe.py` (public inputs supplied with the upstream release). Read diagnostic results, including field differences; a successful program exit is not a fidelity guarantee.
3. Compile the prototype with `S="$PWD/libredwg-0.15"; gcc -I"$S/include" -I"$S/src" -o native_append native_append.c -L"$S/src/.libs" -Wl,-rpath,"$S/src/.libs" -lredwg -lm`. Invoke with an input and a **new, nonexistent** output path.
4. Use upstream `dwgread -O minJSON -o input.json input.dwg` and the equivalent for output; compare with `python compare_dwg_objects.py input.json output.json` (Python dependency: `ijson`). For sensitive drawings never commit the inputs, generated DWGs, decoded JSON, logs containing data, screenshots, or private filenames. Do not publish the patched exporter in the operational app before independent validation.

The test C code is GPL-3.0-or-later; modifications to LibreDWG remain under its upstream license. No upstream binaries or private project data are included here.
