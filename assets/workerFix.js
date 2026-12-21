// SPDX-License-Identifier: GPL-3.0-only
// Applied to the distributed LibreDWG worker. Ship this transform alongside it.
export function fixDwgWorker(source) {
  const original = 'w = Q.dwg_entity_mtext_get_style_name(A), o = Q.dwg_dynapi_entity_data(A, "arrowhead_type")';
  if (source.split(original).length !== 2) throw new Error('Review DWG worker leader fields');
  const replacement = `w = (() => {
      const ref = Q.dwg_dynapi_entity_data(A, "dimstyle");
      if (!ref || !Q.dwg_ref_get_absref(ref)) return "";
      try { return Q.dwg_ref_get_object_name(ref) || ""; }
      catch { return ""; }
    })(), o = Q.dwg_dynapi_entity_data(A, "arrowhead_on")`;
  // Relative handles contain an offset, not the actual layer table handle.
  const layer = 'this.layers.get(HA(Q.handleref.value))';
  if (source.split(layer).length !== 2) throw new Error('Review DWG layer reference');
  return '// Modified 2026-12-20 for CAD Viewer 0.1.4. Read LEADER style, arrow flag and absolute layer handles. GPLv3.\n' +
    source.replace(original, replacement)
          .replace(layer, 'this.layers.get(HA(Q.absolute_ref || Q.handleref.value))');
}
