import { parseSprite } from '../lib/pixel';
import { shade } from '../lib/scene';
import type { Accessory, Look } from '../lib/story';

const mirror = (half: string) => half + [...half].reverse().join('');

/**
 * Bentuk dasar warga 18x43 (kepala besar, badan dan kaki panjang supaya Vektor kira-kira sepinggang), ditulis setengah lalu dicerminkan. Baris 0-2 kosong untuk topi.
 * o garis tepi, h rambut, s kulit, e mata, b pipi, m mulut, c baju, p celana, f sepatu.
 */
const BASE_HALF = [
  '.........',
  '.........',
  '.........',
  '......ooo',
  '....oohhh',
  '...ohhhhh',
  '..ohhhhhh',
  '..ohhssss',
  '..ohsssss',
  '..osssess',
  '..osssess',
  '..obsssss',
  '...ossssm',
  '....ossss',
  '.....ooss',
  '...oocccc',
  '..occcccc',
  '..ococccc',
  '..ococccc',
  '..ococccc',
  '..ococccc',
  '..ococccc',
  '..ococccc',
  '..ococccc',
  '..osocccc',
  '...oocccc',
  '....opppp',
  '....opppp',
  '....opppp',
  '....oppo.',
  '....oppo.',
  '....oppo.',
  '....oppo.',
  '....oppo.',
  '....oppo.',
  '....oppo.',
  '....oppo.',
  '....oppo.',
  '....oppo.',
  '....oppo.',
  '....offo.',
  '....oooo.',
];
export const NPC_W = 18;
export const NPC_H = BASE_HALF.length;
const HEAD_ROWS = 14;

/** Lapisan ciri khas (setengah, dicerminkan): [baris, pola]. '.' berarti biarkan piksel di bawahnya. */
const OVERLAYS: Record<Accessory, Array<[number, string]>> = {
  kerudung: [[7, '..ohhssss'], [8, '..ohhssss'], [9, '..ohssess'], [10, '..ohssess'], [11, '..ohbssss'], [12, '..ohhsssm'], [13, '..ohhhhss'], [14, '..ohhhhhh'], [15, '..ohhhhhh'], [16, '..ochhhhh']],
  peci: [[2, '....ooooo'], [3, '....oKKKK'], [4, '...oKKKKK'], [5, '...oKKKKK']],
  celemek: [[15, '......a..'], [16, '......aaa'], [17, '......aaa'], [18, '.....aaaa'], [19, '.....aaaa'], [20, '.....aaaa'], [21, '.....aaaa'], [22, '.....aaaa'], [23, '.....aaaa'], [24, '.....aaaa']],
  caping: [[0, '........o'], [1, '.......ot'], [2, '......ott'], [3, '....oottt'], [4, '..oottttt'], [5, 'otttttttt'], [6, '.oTTTTTTT']],
  'topi-kapten': [[2, '....ooooo'], [3, '...oWWWWW'], [4, '...oWWWWy'], [5, '..oKKKKKK']],
  sanggul: [[0, '.......oo'], [1, '......ohh'], [2, '.....ohhh'], [3, '.....ohhh'], [9, '..ossGeGG'], [10, '..ossGeGG']],
  'rambut-panjang': [[8, '.ohhsssss'], [9, '.ohhssess'], [10, '.ohhssess'], [11, '.ohhbssss'], [12, '.ohho....'], [13, '.ohhho...'], [14, '.ohhhho..'], [15, '.ohhh....'], [16, '..ohh....']],
};

/** Lapisan yang tidak simetris (selebar penuh): kuncir, jepit rambut. */
const ASYM: Partial<Record<Accessory, Array<[number, string]>>> = {
  celemek: [[4, '..............oo..'], [5, '..............ohho'], [6, '...............oho'], [7, '...............oho'], [8, '...............oo.']],
  'rambut-panjang': [[5, '............y.....']],
};

const stamp = (row: string, pattern: string) => [...row].map((ch, i) => (pattern[i] && pattern[i] !== '.' ? pattern[i] : ch)).join('');

/** Bayangan di sisi kiri tiap bagian (cahaya dari kanan atas), seperti latar adegan. */
const SHADED: Record<string, string> = { h: 'H', s: 'S', c: 'C', p: 'P', a: 'A', t: 'T', W: 'G' };

function rowsFor(accessory: Accessory): string[] {
  let rows = BASE_HALF.map(mirror);
  for (const [r, half] of OVERLAYS[accessory]) rows[r] = stamp(rows[r], mirror(half));
  for (const [r, full] of ASYM[accessory] ?? []) rows[r] = stamp(rows[r], full);
  rows = rows.map((row) =>
    [...row].map((ch, x) => (SHADED[ch] && (row[x - 1] === 'o' || row[x - 1] === undefined || row[x - 1] === '.') ? SHADED[ch] : ch)).join(''),
  );
  return rows;
}

/** Piksel warga berwarna jadi, untuk digambar di dalam adegan atau sebagai potret. */
export function npcPixels(look: Look, crop: 'full' | 'head' = 'full') {
  const palette = {
    h: look.hair, H: shade(look.hair, 0.78), s: look.skin, S: shade(look.skin, 0.86),
    c: look.shirt, C: shade(look.shirt, 0.75), p: look.pants, P: shade(look.pants, 0.75),
    o: '#2b1a12', e: '#1d1d2b', b: '#f2a08a', m: '#b5564a', f: '#3a2418',
    K: '#1d1d2b', W: '#f4f4f4', G: '#c9ccd6', a: '#f4efe6', A: '#d9d2c4', t: '#e0b84a', T: '#a8743c', y: '#ffd54a',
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
