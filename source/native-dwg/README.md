# Native DWG 2000 trial worker

GPL-3.0-or-later. Built from GNU LibreDWG 0.15, published upstream on November 28, 2026. Source: https://github.com/LibreDWG/libredwg/releases/tag/0.15 ; compressed source SHA-256: `fa24ad4798fcb68ac3432bc6658f037a58d094bde764fa2ca32d86a25266b48d` (libredwg-0.15.tar.xz). Exact build compiler: Emscripten SDK 3.1.64, commit a1fe3902bf73a3802eae0357d273d0e37ea79898. All trial wrapper source is in `arch_dwg.c`, `../nativeDwgWorker.js`, `../nativeDwgClient.js`, and `../nativeDwgVerify.js`.

1. Verify the upstream source archive SHA-256, extract, apply `sortents-large-vector.patch` (`patch -p1` from source root). This narrow encoder change addresses the upstream overflow threshold for the SORTENTSTABLE handle vector, without changing other limits. The browser trial is currently smaller than that threshold.
2. Activate Emscripten 3.1.64 and run in the upstream directory:
```
CFLAGS='-O1 -g0' emconfigure ./configure --host=wasm32-unknown-emscripten --disable-shared --enable-static --disable-docs --disable-bindings --disable-python --disable-werror --disable-dependency-tracking
emmake make -C src -j2
```
3. From the app source, `bash native-dwg/build.sh /path/to/libredwg-0.15`. This generates the browser JS module and deterministic gzip-compressed WASM in `public/assets/`. The exporter is loaded only when requested. Do not commit private drawings or outputs.
4. Run `npm ci && npm run build`; verify the release using the same fixture and release gate as the app.

This is a deliberately restricted trial; no native DWG re-encoding is claimed byte-identical. Some header/record storage offsets and the default R2000 text-alignment serialization can differ. The explicit original-object comparator is an additional safeguard, not a guarantee against all opaque or unknown bytes. A file is refused on an unsupported object/class error, unexpected observed difference, incompatible codepage, size/record limits or failed runtime. The user's independent AutoCAD and physical-device checks remain decisive. Never replace a production original with a trial copy without verification.
