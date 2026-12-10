import { parseSprite } from '../lib/pixel';
import { shade } from '../lib/scene';
import type { Accessory, Look } from '../lib/story';

const mirror = (half: string) => half + [...half].reverse().join('');

/**
 * Bentuk dasar warga 18x29, gaya chibi seperti Vektor: kepala besar, badan dan kaki pendek, supaya serasi dengan rumah di adegan, ditulis setengah lalu dicerminkan. Baris 0-2 kosong untuk topi.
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
  '..osseess',
  '..osseess',
  '..obsssss',
  '...ossssm',
  '....ossss',
  '.....ooss',
  '...oocccc',
  '..occcccc',
  '..ococccc',
  '..ococccc',
  '..ococccc',
  '..osocccc',
  '...oocccc',
  '....ooooo',
  '....opppp',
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
  kerudung: [[7, '..ohhssss'], [8, '..ohhssss'], [9, '..ohseess'], [10, '..ohseess'], [11, '..ohbssss'], [12, '..ohhsssm'], [13, '..ohhhhss'], [14, '..ohhhhhh'], [15, '..ohhhhhh'], [16, '..ochhhhh']],
  peci: [[2, '....ooooo'], [3, '....oKKKK'], [4, '...oKKKKK'], [5, '...oKKKKK']],
  celemek: [[7, '..ohsssss'], [8, '..ossssss'], [15, '......a..'], [16, '......aaa'], [17, '......aaa'], [18, '.....aaaa'], [19, '.....aaaa'], [20, '.....aaaa'], [21, '.....aaaa']],
  caping: [[0, '........o'], [1, '.......ot'], [2, '......ott'], [3, '....oottt'], [4, '..oottttt'], [5, 'otttttttt'], [6, '.oTTTTTTT']],
  'topi-kapten': [[2, '....ooooo'], [3, '...oWWWWW'], [4, '...oWWWWy'], [5, '..oKKKKKK']],
  sanggul: [[0, '.......oo'], [1, '......ohh'], [2, '.....ohhh'], [3, '.....ohhh'], [9, '..osGeeGG'], [10, '..osGeeGG']],
  'rambut-panjang': [[8, '.ohhsssss'], [9, '.ohhseess'], [10, '.ohhseess'], [11, '.ohhbssss'], [12, '.ohho....'], [13, '.ohhho...'], [14, '.ohhhho..'], [15, '.ohhh....'], [16, '..ohh....']],
};

/** Lapisan yang tidak simetris (selebar penuh): jambul, jepit rambut. */
const ASYM: Partial<Record<Accessory, Array<[number, string]>>> = {
  // Mas Asep: rambut pendek berjambul di depan, tanpa kuncir.
  celemek: [[2, '.......oo.........'], [3, '......ohho........'], [4, '.......ohhoo......']],
  'rambut-panjang': [[5, '............y.....']],
};

const stamp = (row: string, pattern: string) => [...row].map((ch, i) => (pattern[i] && pattern[i] !== '.' ? pattern[i] : ch)).join('');

/** Bayangan dua piksel di sisi kanan tiap bagian, seperti Vektor (oranye tua dan abu-abu di sisi kanannya). */
const EDGE = (ch: string | undefined) => ch === 'o' || ch === undefined || ch === '.';
const LIT: Record<string, string> = { h: 'L', c: 'Q' };
const SHADED: Record<string, string> = { h: 'H', s: 'S', c: 'C', p: 'P', a: 'A', t: 'T', W: 'G' };

function rowsFor(accessory: Accessory): string[] {
  let rows = BASE_HALF.map(mirror);
  for (const [r, half] of OVERLAYS[accessory]) rows[r] = stamp(rows[r], mirror(half));
  for (const [r, full] of ASYM[accessory] ?? []) rows[r] = stamp(rows[r], full);
  rows = rows.map((row) =>
    [...row].map((ch, x) => (SHADED[ch] && (EDGE(row[x + 1]) || (ch !== 's' && EDGE(row[x + 2]) && row[x + 1] === ch)) ? SHADED[ch] : ch)).join(''),
  );
  // Sorotan terang di tepi atas rambut dan bahu, lawan dari bayangan di kanan (seperti bulu terang Vektor).
  rows = rows.map((row, y) => [...row].map((ch, x) => (LIT[ch] && EDGE(rows[y - 1]?.[x]) && !EDGE(row[x + 1]) ? LIT[ch] : ch)).join(''));
  // Mata 2x2 dengan kilau putih di kiri atas, seperti mata Vektor.
  const eyeRow = rows.findIndex((r) => r.includes('ee'));
  if (eyeRow >= 0) rows[eyeRow] = rows[eyeRow].replace(/ee/g, 'We');
  return rows;
}

/** Piksel warga berwarna jadi, untuk digambar di dalam adegan atau sebagai potret. */
export function npcPixels(look: Look, crop: 'full' | 'head' = 'full') {
  const palette = {
    h: look.hair, H: shade(look.hair, 0.68), s: look.skin, S: shade(look.skin, 0.8),
    c: look.shirt, C: shade(look.shirt, 0.68), Q: shade(look.shirt, 1.25), L: shade(look.hair, 1.3), p: look.pants, P: shade(look.pants, 0.68),
    o: '#000000', e: '#000000', b: '#f2a08a', m: '#b5564a', f: '#3a2418',
    K: '#1d1d2b', W: '#f4f4f4', G: '#c9ccd6', a: '#f4efe6', A: '#d9d2c4', t: '#e0b84a', T: '#a8743c', y: '#ffd54a',
  };
  const rows = rowsFor(look.accessory);
  return parseSprite(rows.slice(0, crop === 'head' ? HEAD_ROWS + 1 : rows.length), palette);
}

/** Potret warga Kampung Matriks: satu bentuk dasar, warna dan ciri khas mengikuti dunia. */
export default function NpcSprite({ look, size = 48, crop = 'full' }: { look: Look; size?: number; crop?: 'full' | 'head' }) {
  const px = npcPixels(look, crop);
  let view = { x: 0, y: 0, w: NPC_W, h: NPC_H };
  if (crop === 'head') {
    // Kepala dipotong rapat ke piksel yang terisi lalu dijadikan persegi, supaya pas di tengah (kiri-kanan dan atas-bawah),
    // apa pun topinya. Baris kosong di atas kepala (tempat topi) tidak ikut mendorong wajah ke bawah.
    const xs = px.map((p) => p.x);
    const ys = px.map((p) => p.y);
    const x0 = Math.min(...xs), y0 = Math.min(...ys);
    const w = Math.max(...xs) - x0 + 1, h = Math.max(...ys) - y0 + 1;
    const side = Math.max(w, h);
    view = { x: x0 - (side - w) / 2, y: y0 - (side - h) / 2, w: side, h: side };
  }
  return (
    <svg className="npc" width={size} height={(size * view.h) / view.w} viewBox={`${view.x} ${view.y} ${view.w} ${view.h}`} shapeRendering="crispEdges" aria-hidden="true">
      {px.map((p) => (
        <rect key={`${p.x}-${p.y}`} x={p.x} y={p.y} width="1" height="1" fill={p.c} />
      ))}
    </svg>
  );
}
