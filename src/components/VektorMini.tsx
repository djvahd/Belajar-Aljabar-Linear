import { MINI_PX, MINI_ROWS, PALETTE } from '../lib/mascotSprite';

const W = MINI_ROWS[0].length;
const H = MINI_ROWS.length;

/** Vektor ukuran adegan: rubah kecil seukuran dua pertiga tinggi warga, skala pikselnya sama. */
export default function VektorMini({ happy = false }: { happy?: boolean }) {
  return (
    <svg className="vmini" viewBox={`0 0 ${W} ${H}`} shapeRendering="crispEdges" data-happy={happy} role="img" aria-label="Vektor si rubah">
      {MINI_PX.map((p) => (
        <rect key={`${p.x}-${p.y}`} x={p.x} y={p.y} width="1" height="1" fill={PALETTE[p.c] ?? p.c} />
      ))}
    </svg>
  );
}
