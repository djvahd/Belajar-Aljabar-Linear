import { parseSprite, type Px } from './pixel';

export type Mood = 'semangat' | 'senang' | 'bingung' | 'tidur' | 'pusing';

/** Kanvas penuh 24x22 piksel; kepala 16x13 digambar di (4,1). */
export const CANVAS = { w: 24, h: 22 } as const;
export const HEAD_AT = { x: 4, y: 1 } as const;

export const PALETTE: Record<string, string> = {
  k: '#2b1a12', // garis tepi
  o: '#ff8a3d', // oranye
  d: '#d9631f', // oranye gelap
  p: '#ffc9a0', // dalam telinga
  w: '#fff1dc', // krem
  W: '#ffffff',
  r: '#d9453d', // lidah
  b: '#3d7fb8', // syal
  B: '#6ab4ee', // syal terang
};

/** Kepala 16x13 tanpa mata dan mulut. */
export const HEAD_ROWS = [
  '.kk..........kk.',
  '.kok........kok.',
  '.kopk......kpok.',
  '.koopkkkkkkpook.',
  'k' + 'o'.repeat(14) + 'k',
  'k' + 'o'.repeat(14) + 'k',
  'k' + 'o'.repeat(14) + 'k',
  'kooowwwwwwwwoook',
  'koowwwwwwwwwwook',
  '.kowwwwkkwwwwok.',
  '..kwwwwwwwwwwk..',
  '...kkwwwwwwkk...',
  '.....kkkkkk.....',
] as const;

const E = '.'.repeat(24);
const fill = (rows: Record<number, string>): string[] =>
  Array.from({ length: CANVAS.h }, (_, y) => rows[y] ?? E);

/** Badan: syal dua baris, badan krem, kaki. */
export const BODY_ROWS = fill({
  14: '.....kBBBBBBBBBBBBk.....',
  15: '.....kbbbbbbbbbbbbk.....',
  16: '.......koowwwwoo' + 'k.......',
  17: '.......koowwwwoo' + 'k.......',
  18: '.......koowwwwoo' + 'k.......',
  19: '.......kooowwooo' + 'k.......',
  20: '......kwwkooookwwk......',
  21: '......kkkkkkkkkkkk......',
});

/** Ekor di sisi kanan, ujungnya krem. Digambar di belakang badan. */
const TAIL_AT = 17;
const tail = (pattern: string) => '.'.repeat(TAIL_AT) + pattern;
export const TAIL_ROWS = fill({
  9: tail('....kk.'),
  10: tail('...kwwk'),
  11: tail('...kwwk'),
  12: tail('..koook'),
  13: tail('..kook.'),
  14: tail('.kook..'),
  15: tail('.kodk..'),
  16: tail('.kodk..'),
  17: tail('kook...'),
  18: tail('kook...'),
  19: tail('kook...'),
  20: tail('kdok...'),
});

const K = 'k';
const px = (x: number, y: number, c = K): Px => ({ x, y, c });
const box = (x: number, y: number, w: number, h: number, c = K): Px[] =>
  Array.from({ length: w * h }, (_, i) => px(x + (i % w), y + Math.floor(i / w), c));

const flatEyes = [px(4, 6), px(5, 6), px(10, 6), px(11, 6)];
const arcEyes = [px(3, 6), px(4, 5), px(5, 5), px(6, 6), px(9, 6), px(10, 5), px(11, 5), px(12, 6)];

export interface MoodParts {
  /** Mata terbuka (tampil sebagian besar waktu). */
  open: Px[];
  /** Mata saat berkedip. */
  shut: Px[];
  mouth: Px[];
  extra: Px[];
}

/** Koordinat di ruang kepala (0..15, 0..12). */
export const MOODS: Record<Mood, MoodParts> = {
  semangat: {
    open: [...box(4, 5, 2, 2), ...box(10, 5, 2, 2), px(5, 5, 'W'), px(11, 5, 'W')],
    shut: flatEyes,
    mouth: [px(6, 10), px(9, 10), px(7, 11), px(8, 11)],
    extra: [],
  },
  senang: {
    open: arcEyes,
    shut: arcEyes,
    mouth: [px(6, 10), px(7, 10), px(8, 10), px(9, 10), px(7, 11, 'r'), px(8, 11, 'r')],
    extra: [],
  },
  bingung: {
    open: [...box(4, 5, 2, 2), px(10, 6), px(11, 6)],
    shut: flatEyes,
    mouth: [px(6, 10), px(7, 11), px(8, 10), px(9, 11)],
    extra: [px(3, 4), px(4, 4), px(5, 4), px(10, 4), px(11, 4), px(12, 3)],
  },
  tidur: {
    open: flatEyes,
    shut: flatEyes,
    mouth: [px(7, 10), px(8, 10)],
    extra: [],
  },
  pusing: {
    open: [px(3, 6), px(4, 6), px(5, 6), px(10, 6), px(11, 6), px(12, 6)],
    shut: [px(3, 6), px(4, 6), px(5, 6), px(10, 6), px(11, 6), px(12, 6)],
    mouth: [px(6, 10), px(7, 10), px(8, 10), px(9, 10), px(8, 11, 'r'), px(9, 11, 'r')],
    extra: [],
  },
};

/** Piksel kepala tanpa telinga kanan, supaya telinga kanan bisa berkedut sendiri. */
const headAll = parseSprite(HEAD_ROWS, PALETTE);
const isRightEar = (p: Px) => p.x >= 8 && p.y <= 2;
export const HEAD_PX = headAll.filter((p) => !isRightEar(p));
export const EAR_R_PX = headAll.filter(isRightEar);
export const BODY_PX = parseSprite(BODY_ROWS, PALETTE);
export const TAIL_PX = parseSprite(TAIL_ROWS, PALETTE);

/** Huruf "z" 3x5 untuk adegan tidur. */
export const Z_PX = parseSprite(['###', '..#', '.#.', '#..', '###'], { '#': '#b69cff' });
/** Bintang kecil berbentuk plus untuk adegan pusing. */
export const STAR_PX = parseSprite(['.#.', '###', '.#.'], { '#': '#ffd54a' });
