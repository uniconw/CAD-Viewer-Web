# DWG AC1032 research (not deployable)

Production v0.4.13 gates support native save only for AC1015. This isolated
probe deliberately does **not** alter any UI, client, worker, validator, or
deployed WASM gate. It uses the deployed native writer in an isolated WASM
filesystem with public test fixtures only. Output candidates never leave WASM.
Use public samples from LibreDWG pinned commit
925cdfca87eaa7c3479029c4b491874878f64558:
- test/test-data/sample_2018.dwg, SHA-256 cbbac87415e5fc90ab8b0fad2df7cdbf6dda55907c7bf58694a7606d008ad4ef
- test/test-data/2018/Dynblocks.dwg, SHA-256 95cc558d02a2596d13ce2a8da30e22c734a5fba7e0ba990fcf203955674c7f88

The probe rejects any other file by SHA-256 before opening its contents with the writer. No fixture binaries are checked into this branch.

Run from source/ with Node 22:
`node scripts/research/ac1032_probe.mjs /path/to/public/sample_2018.dwg /path/to/public/Dynblocks.dwg`

Results:
- 143 -> 145 and 48,101 -> 48,103 records; original handles present, only
  expected additional layer and model entity membership changed; new
  LWPOLYLINE coordinate and layer verified.
- Non-object sections were not identical: FILEHEADER, R2004_Header, AcDs,
  and CLASSES for dynamic-block fixture. Writer can update version/maintenance
  metadata and physical section positions/CRC. The AcDs schema property and
  search indices actually change; LibreDWG encode_acds constructs the section
  from ACIS entities instead of retaining the original Dwg_AcDs structure.
  A semantic equivalence proof and independent AutoCAD AUDIT are required.
- Both candidates **remain blocked**. Browser read and native DWG save are
  different capabilities. Do not enable AC1032 simply by relaxing version
  gates. No user drawing or candidate is in this research branch.
