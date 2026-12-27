#!/usr/bin/env bash
set -euo pipefail
# Run with Emscripten SDK 3.1.64 active and verified LibreDWG 0.15 source.
# Apply sortents-large-vector.patch from this directory before compiling.
S=$(cd "${1:?provide LibreDWG 0.15 source directory}" && pwd)
HERE=$(cd "$(dirname "$0")" && pwd)
OUT="$HERE/../public/assets"
mkdir -p "$OUT"
WORK=$(mktemp -d)
trap 'rm -rf "$WORK"' EXIT
emcc -O0 -g0 -I"$S/include" -I"$S/src" "$HERE/arch_dwg_large.c" "$S/src/.libs/libredwg.a" -lm \
 -sMODULARIZE=1 -sEXPORT_ES6=1 -sENVIRONMENT=web,worker,node \
 -sEXPORTED_FUNCTIONS='["_arch_open","_arch_diagnose","_arch_snapshot","_arch_snapshot_stream","_arch_begin","_arch_path","_arch_path_widths","_arch_text","_arch_write","_arch_close","_malloc","_free"]' \
 -sEXPORTED_RUNTIME_METHODS='["ccall","FS"]' -sALLOW_MEMORY_GROWTH=1 -sINITIAL_MEMORY=33554432 -sMAXIMUM_MEMORY=1073741824 \
 -sSTACK_SIZE=2097152 -sFORCE_FILESYSTEM=1 -sEXIT_RUNTIME=0 -sMALLOC=emmalloc \
 -o "$WORK/native-dwg-large-engine.mjs"
cp "$WORK/native-dwg-large-engine.mjs" "$OUT/native-dwg-large-engine.mjs"
gzip -n -9 -c "$WORK/native-dwg-large-engine.wasm" > "$OUT/native-dwg-large-engine.wasm.gz"
