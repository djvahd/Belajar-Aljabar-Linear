import { parseSprite } from '../lib/pixel';
import type { World } from '../lib/story';

const ROWS = [
  '...hhhh...',
  '..hhhhhh..',
  '..hssssh..',
  '..skssks..',
  '..ssssss..',
  '...ssss...',
  '..cccccc..',
  '.sccccccs.',
  '.sccccccs.',
  '..cccccc..',
  '..pppppp..',
  '..pp..pp..',
  '..ff..ff..',
];
const W = 10;
const H = ROWS.length;

/** Warga Kampung Matriks: satu bentuk, warna rambut, kulit, baju, dan celana mengikuti dunia. */
export default function NpcSprite({ look, size = 40, crop = 'full' }: { look: World['look']; size?: number; crop?: 'full' | 'head' }) {
  const palette = { h: look.hair, s: look.skin, c: look.shirt, p: look.pants, k: '#2b1a12', f: '#2b1a12' };
  const px = parseSprite(ROWS, palette);
  const h = crop === 'head' ? 6 : H;
  return (
    <svg className="npc" width={size} height={(size * h) / W} viewBox={`0 0 ${W} ${h}`} shapeRendering="crispEdges" aria-hidden="true">
      {px.filter((p) => p.y < h).map((p) => (
        <rect key={`${p.x}-${p.y}`} x={p.x} y={p.y} width="1" height="1" fill={p.c} />
      ))}
    </svg>
  );
}
