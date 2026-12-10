import { parseSprite } from '../lib/pixel';
import type { Accessory, Look } from '../lib/story';

/** Bentuk dasar warga 12x15. Baris 0-1 kosong untuk topi. */
const BASE = [
  '............',
  '............',
  '....hhhh....',
  '...hhhhhh...',
  '...hssssh...',
  '...skssks...',
  '...ssssss...',
  '....ssss....',
  '...cccccc...',
  '..sccccccs..',
  '..sccccccs..',
  '...cccccc...',
  '...pppppp...',
  '...pp..pp...',
  '...ff..ff...',
];
export const NPC_W = 12;
const HEAD_ROWS = 8;

/** Lapisan ciri khas: [baris, pola]. '.' berarti biarkan piksel di bawahnya. */
const OVERLAYS: Record<Accessory, Array<[number, string]>> = {
  kerudung: [[1, '....hhhh....'], [2, '...hhhhhh...'], [5, '...h....h...'], [6, '...h....h...'], [7, '...hssssh...'], [8, '..hhhhhhhh..']],
  peci: [[1, '....KKKK....'], [2, '...KKKKKK...']],
  celemek: [[3, '...hhhhhhh..'], [4, '...hssssh.h.'], [9, '...a....a...'], [10, '...aaaaaa...'], [11, '...aaaaaa...']],
  caping: [[0, '.....tt.....'], [1, '...tttttt...'], [2, '.ttttttttTt.']],
  'topi-kapten': [[0, '....WWWW....'], [1, '...WWyWWW...'], [2, '...KKKKKKK..'], [6, '...hssssh...'], [7, '....hhhh....']],
  sanggul: [[0, '.....hh.....'], [1, '....hhhh....'], [5, '...GkGGkG...']],
  'rambut-panjang': [[2, '....hhhhy...'], [5, '..hskssksh..'], [6, '..hssssssh..'], [7, '..h......h..'], [8, '..h......h..']],
};

function rowsFor(accessory: Accessory): string[] {
  const rows = [...BASE];
  for (const [r, pattern] of OVERLAYS[accessory]) {
    rows[r] = [...rows[r]].map((ch, i) => (pattern[i] && pattern[i] !== '.' ? pattern[i] : ch)).join('');
  }
  return rows;
}

export const NPC_H = BASE.length;

/** Piksel warga berwarna jadi, untuk digambar di dalam adegan atau sebagai potret. */
export function npcPixels(look: Look, crop: 'full' | 'head' = 'full') {
  const palette = {
    h: look.hair, s: look.skin, c: look.shirt, p: look.pants,
    k: '#2b1a12', f: '#2b1a12', K: '#1d1d2b', W: '#f4f4f4', a: '#f4efe6', t: '#e0b84a', T: '#a8743c', G: '#d0d6e0', y: '#ffd54a',
  };
  const rows = rowsFor(look.accessory);
  return parseSprite(rows.slice(0, crop === 'head' ? HEAD_ROWS + 1 : rows.length), palette);
}

/** Potret warga Kampung Matriks: satu bentuk dasar, warna dan ciri khas mengikuti dunia. */
export default function NpcSprite({ look, size = 48, crop = 'full' }: { look: Look; size?: number; crop?: 'full' | 'head' }) {
  const h = crop === 'head' ? HEAD_ROWS + 1 : NPC_H;
  const px = npcPixels(look, crop);
  return (
    <svg className="npc" width={size} height={(size * h) / NPC_W} viewBox={`0 0 ${NPC_W} ${h}`} shapeRendering="crispEdges" aria-hidden="true">
      {px.map((p) => (
        <rect key={`${p.x}-${p.y}`} x={p.x} y={p.y} width="1" height="1" fill={p.c} />
      ))}
    </svg>
  );
}
