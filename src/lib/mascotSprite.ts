import { parseSprite, type Px } from './pixel';

export type Mood = 'semangat' | 'senang' | 'bingung' | 'tidur' | 'pusing';

/** Kanvas penuh 24x23 piksel; kepala 16x16 digambar di (4,0). */
export const CANVAS = { w: 24, h: 23 } as const;
export const HEAD = { w: 16, h: 16 } as const;
export const HEAD_AT = { x: 4, y: 0 } as const;

export const PALETTE: Record<string, string> = {
  k: '#2b1a12', // garis tepi
  o: '#ff8a3d', // oranye
  d: '#d9631f', // oranye gelap
  l: '#ffab66', // oranye terang (batang hidung)
  p: '#ffc9a0', // dalam telinga
  w: '#fff1dc', // krem
  W: '#ffffff',
  r: '#d9453d', // lidah
  b: '#3d7fb8', // syal
  B: '#6ab4ee', // syal terang
};

/** Kepala 16x16 tanpa mata dan mulut: telinga tinggi, pipi putih berbentuk V, hidung hitam, dagu putih. */
export const HEAD_ROWS = [
  '.k............k.',
  '.kk..........kk.',
  '.kWk........kWk.',
  '.kWok......koWk.',
  '.kWWok....koWWk.',
  '.kWWokkkkkkoWWk.',
  'kWWoddddddddoWWk',
  'kWooooooooooooWk',
  'kooooooooooooook',
  'koooooollooooook',
  'kWooooolloooooWk',
  '.kWWooolloooWWk.',
  '..kWWWolloWWWk..',
  '...kWWWkkWWWk...',
  '....kkWWWWkk....',
  '......kkkk......',
] as const;

const E = '.'.repeat(CANVAS.w);
const fill = (rows: Record<number, string>): string[] =>
  Array.from({ length: CANVAS.h }, (_, y) => rows[y] ?? E);

/** Badan ramping: syal dua baris dengan ujung menjuntai, badan krem, kaki. */
export const BODY_ROWS = fill({
  14: '......kBBBBBBBBBBk......',
  15: '......kbbbbbbbbbbk......',
  16: '......kbkoowwook........',
  17: '......kbkoowwook........',
  18: '.......kkoowwook........',
  19: '........koowwook........',
  20: '........kooooook........',
  21: '.......kwwkookwwk.......',
  22: '.......kkkkkkkkkk.......',
});

/** Ekor di sisi kanan, ujungnya krem. Digambar di belakang badan. */
const TAIL_AT = 16;
const tail = (pattern: string) => ('.'.repeat(TAIL_AT) + pattern).padEnd(CANVAS.w, '.');
export const TAIL_ROWS = fill({
  10: tail('....kk.'),
  11: tail('...kwwk'),
  12: tail('...kwwk'),
  13: tail('..koook'),
  14: tail('..kook.'),
  15: tail('.kook..'),
  16: tail('.kodk..'),
  17: tail('kodk...'),
  18: tail('kook...'),
  19: tail('kook...'),
  20: tail('kdok...'),
});

/** Vektor kecil untuk adegan cerita: versi mini kepala besar (telinga, pita dahi, pipi V, dagu putih), skala piksel sama dengan warga (12 lebar). */
export const MINI_ROWS = [
  'k........k..',
  'kWk....kWk..',
  'kWok..koWk..',
  'kWokkkkoWk..',
  'koddddddok..',
  'kokollokok..',
  'kWoollooWk..',
  '.kWWkkWWk.k.',
  '..kkWWkk.kWk',
  '..kbbbbk.kok',
  '..kowwokkok.',
  '..kkkkkk....',
] as const;

const K = 'k';
const px = (x: number, y: number, c = K): Px => ({ x, y, c });
const box = (x: number, y: number, w: number, h: number, c = K): Px[] =>
  Array.from({ length: w * h }, (_, i) => px(x + (i % w), y + Math.floor(i / w), c));

const flatEyes = [px(4, 9), px(5, 9), px(10, 9), px(11, 9)];
const arcEyes = [px(3, 9), px(4, 8), px(5, 8), px(6, 9), px(9, 9), px(10, 8), px(11, 8), px(12, 9)];

export interface MoodParts {
  /** Mata terbuka (tampil sebagian besar waktu). */
  open: Px[];
  /** Mata saat berkedip. */
  shut: Px[];
  mouth: Px[];
  extra: Px[];
}

/** Koordinat di ruang kepala (0..15, 0..15). Mulut berada di dagu putih (baris 14). */
export const MOODS: Record<Mood, MoodParts> = {
  semangat: {
    open: [...box(4, 8, 2, 2), ...box(10, 8, 2, 2), px(5, 8, 'W'), px(11, 8, 'W')],
    shut: flatEyes,
    mouth: [],
    extra: [],
  },
  senang: {
    open: arcEyes,
    shut: arcEyes,
    mouth: [px(7, 14, 'r'), px(8, 14, 'r')],
    extra: [],
  },
  bingung: {
    open: [...box(4, 8, 2, 2), px(10, 9), px(11, 9)],
    shut: flatEyes,
    mouth: [px(8, 14)],
    extra: [px(3, 7), px(4, 7), px(5, 7), px(10, 7), px(11, 7), px(12, 6)],
  },
  tidur: {
    open: flatEyes,
    shut: flatEyes,
    mouth: [],
    extra: [],
  },
  pusing: {
    open: [px(3, 7), px(5, 7), px(4, 8), px(3, 9), px(5, 9), px(10, 7), px(12, 7), px(11, 8), px(10, 9), px(12, 9)],
    shut: [px(3, 7), px(5, 7), px(4, 8), px(3, 9), px(5, 9), px(10, 7), px(12, 7), px(11, 8), px(10, 9), px(12, 9)],
    mouth: [px(8, 14, 'r'), px(9, 14, 'r')],
    extra: [],
  },
};

/** Piksel kepala tanpa telinga kanan, supaya telinga kanan bisa berkedut sendiri. */
const headAll = parseSprite(HEAD_ROWS, PALETTE);
const isRightEar = (p: Px) => p.x >= 9 && p.y <= 4;
export const HEAD_PX = headAll.filter((p) => !isRightEar(p));
export const EAR_R_PX = headAll.filter(isRightEar);
export const BODY_PX = parseSprite(BODY_ROWS, PALETTE);
export const TAIL_PX = parseSprite(TAIL_ROWS, PALETTE);
export const MINI_PX = parseSprite(MINI_ROWS, PALETTE);

/** Huruf "z" 3x5 untuk adegan tidur. */
export const Z_PX = parseSprite(['###', '..#', '.#.', '#..', '###'], { '#': '#b69cff' });
/** Bintang kecil berbentuk plus untuk adegan pusing. */
export const STAR_PX = parseSprite(['.#.', '###', '.#.'], { '#': '#ffd54a' });
