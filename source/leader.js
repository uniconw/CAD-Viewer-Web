// Injected into AcDbLeader.js. Render the existing line and honor the same
// arrow block geometry as MLEADER, including custom blocks and filled dots.
import { AcDbMLeader } from './AcDbMLeader';

function drawLeader(leader, renderer) {
  const points = leader.collectDrawPoints();
  const stroke = renderer.lines(points);
  if (!leader.hasArrowHead || points.length < 2) return stroke;

  const db = leader.database;
  const style = leader.resolveDimensionStyle() ?? db.tables.dimStyleTable.getAt(db.dimstyle);
  const scale = style?.dimscale > 0 ? style.dimscale : 1;
  const ref = String(style?.dimldrblk || '').trim();
  const table = db.tables.blockTable;
  const block = ref && (table.getIdAt(ref) || table.getAt(ref));
  const name = (block?.name || ref).toUpperCase().replace(/^_/, '');
  if (name === 'NONE') return stroke;
  const tick = !ref && style?.dimtsz > 0;
  const size = scale * (tick ? style.dimtsz * 2 : (style?.dimasz ?? 2.5));
  if (!Number.isFinite(size) || size <= 0) return stroke;

  let head;
  if (tick || name === 'ARCHTICK' || name === 'OBLIQUE') {
    const tip = points[0];
    const next = points.find(p => p.x !== tip.x || p.y !== tip.y);
    if (!next) return stroke;
    const angle = Math.atan2(next.y - tip.y, next.x - tip.x) + Math.PI / 4;
    const endpoint = sign => {
      const p = tip.clone();
      p.x += sign * size * 0.5 * Math.cos(angle);
      p.y += sign * size * 0.5 * Math.sin(angle);
      return p;
    };
    head = renderer.lines([endpoint(-1), endpoint(1)]);
  } else {
    const arrow = Object.create(AcDbMLeader.prototype, {
      normal: {value: leader.normal},
      resolvedColor: {value: leader.resolvedColor},
      getResolvedArrowheadId: {value: () => ref},
      getResolvedArrowheadSize: {value: () => size},
      getResolvedArrowheadBlockTableRecord: {value: () => block}
    });
    head = arrow.drawArrowhead(renderer, points);
  }
  return head ? renderer.group([stroke, head]) : stroke;
}
