import { parseSprite, type Px } from './pixel';

export type Mood = 'semangat' | 'senang' | 'bingung' | 'tidur' | 'pusing';

/** Kanvas penuh 24x22 piksel; kepala 16x13 digambar di (4,0). Kepala sekitar 59% tinggi badan. */
export const CANVAS = { w: 24, h: 22 } as const;
export const HEAD = { w: 16, h: 13 } as const;
export const HEAD_AT = { x: 4, y: 0 } as const;

export const PALETTE: Record<string, string> = {
  k: '#2b1a12', // garis tepi
  o: '#ff8a3d', // oranye
  d: '#d9631f', // oranye gelap (bayangan pangkal telinga)
  l: '#ffab66', // oranye terang (batang hidung)
  p: '#ffc9a0', // dalam telinga
  w: '#fff1dc', // krem
  W: '#ffffff',
  r: '#d9453d', // lidah
  b: '#3d7fb8', // syal
  B: '#6ab4ee', // syal terang
};

/**
 * Kepala 16x13 tanpa mata dan mulut: telinga segitiga beralas lebar, bayangan tipis di pangkal telinga,
 * wajah paling lebar di bulu pipi putih lalu menyempit berbentuk V ke hidung hitam dan dagu putih.
 */
export const HEAD_ROWS = [
  '..kk........kk..',
  '..kWk......kWk..',
  '..kWWk....kWWk..',
  '..kWWokkkkoWWk..',
  '.kWdoooooooodWk.',
  '.kooooooooooook.',
  '.kooooolloooook.',
  'kWWoooollooooWWk',
  'kWWWWoollooWWWWk',
  '.kWWWWolloWWWWk.',
  '..kWWWWkkWWWWk..',
  '...kkWWWWWWkk...',
  '.....kkkkkk.....',
] as const;

const E = '.'.repeat(CANVAS.w);
const fill = (rows: Record<number, string>): string[] =>
  Array.from({ length: CANVAS.h }, (_, y) => rows[y] ?? E);

/** Badan duduk: syal terlihat di bawah dagu, dada putih, kaki depan putih. */
export const BODY_ROWS = fill({
  12: '......kBBBBBBBBBBk......',
  13: '......kbbbbbbbbbbk......',
  14: '......koowwwwwwook......',
  15: '.....kooowwwwwwoook.....',
  16: '.....kooowwwwwwoook.....',
  17: '.....kooowwwwwwoook.....',
  18: '.....koooowwwwooook.....',
  19: '.....kooooowwoooook.....',
  20: '.....kwwkooooookwwk.....',
  21: '.....kkkkkkkkkkkkkk.....',
});

/** Ekor tebal di sisi kanan, ujungnya putih. Digambar di belakang badan. */
export const TAIL_ROWS = fill({
  12: '.....................kk.',
  13: '....................kWWk',
  14: '....................kWWk',
  15: '...................koook',
  16: '...................koook',
  17: '...................koodk',
  18: '...................koodk',
  19: '..................koodk.',
  20: '..................kodk..',
  21: '..................kkk...',
});

/** Vektor kecil untuk adegan cerita: versi mini kepala besar (telinga lebar, bulu pipi, dagu putih), skala piksel sama dengan warga (12 lebar). */
export const MINI_ROWS = [
  '.kk....kk...',
  '.kWk..kWk...',
  '.kWokkoWk...',
  'kooooooook..',
  'kokollokok..',
  'kWWolloWWk..',
  '.kWWkkWWk.k.',
  '..kkWWkk.kWk',
  '..kbbbbk.kok',
  '.koowwookok.',
  '.kwkookwkk..',
  '.kkkkkkkk...',
] as const;

const K = 'k';
const px = (x: number, y: number, c = K): Px => ({ x, y, c });
const box = (x: number, y: number, w: number, h: number, c = K): Px[] =>
  Array.from({ length: w * h }, (_, i) => px(x + (i % w), y + Math.floor(i / w), c));

const flatEyes = [px(4, 6), px(5, 6), px(10, 6), px(11, 6)];
const arcEyes = [px(3, 6), px(4, 5), px(5, 5), px(6, 6), px(9, 6), px(10, 5), px(11, 5), px(12, 6)];
const xEyes = [px(3, 4), px(5, 4), px(4, 5), px(3, 6), px(5, 6), px(10, 4), px(12, 4), px(11, 5), px(10, 6), px(12, 6)];

export interface MoodParts {
  /** Mata terbuka (tampil sebagian besar waktu). */
  open: Px[];
  /** Mata saat berkedip. */
  shut: Px[];
  mouth: Px[];
  extra: Px[];
}

/** Koordinat di ruang kepala (0..15, 0..12). Mata di baris 5-6, mulut di dagu putih (baris 11). */
export const MOODS: Record<Mood, MoodParts> = {
  semangat: {
    open: [...box(4, 5, 2, 2), ...box(10, 5, 2, 2), px(5, 5, 'W'), px(11, 5, 'W')],
    shut: flatEyes,
    mouth: [],
    extra: [],
  },
  senang: {
    open: arcEyes,
    shut: arcEyes,
    mouth: [px(7, 11, 'r'), px(8, 11, 'r')],
    extra: [],
  },
  bingung: {
    open: [...box(4, 5, 2, 2), px(10, 6), px(11, 6)],
    shut: flatEyes,
    mouth: [px(8, 11)],
    extra: [px(3, 4), px(4, 4), px(5, 4), px(10, 4), px(11, 4)],
  },
  tidur: {
    open: flatEyes,
    shut: flatEyes,
    mouth: [],
    extra: [],
  },
  pusing: {
    open: xEyes,
    shut: xEyes,
    mouth: [px(8, 11, 'r'), px(9, 11, 'r')],
    extra: [],
  },
};

/** Piksel kepala tanpa telinga kanan, supaya telinga kanan bisa berkedut sendiri. */
const headAll = parseSprite(HEAD_ROWS, PALETTE);
const isRightEar = (p: Px) => p.x >= 10 && p.y <= 3;
export const HEAD_PX = headAll.filter((p) => !isRightEar(p));
export const EAR_R_PX = headAll.filter(isRightEar);
export const BODY_PX = parseSprite(BODY_ROWS, PALETTE);
export const TAIL_PX = parseSprite(TAIL_ROWS, PALETTE);
export const MINI_PX = parseSprite(MINI_ROWS, PALETTE);

/** Huruf "z" 3x5 untuk adegan tidur. */
export const Z_PX = parseSprite(['###', '..#', '.#.', '#..', '###'], { '#': '#b69cff' });
/** Bintang kecil berbentuk plus untuk adegan pusing. */
export const STAR_PX = parseSprite(['.#.', '###', '.#.'], { '#': '#ffd54a' });
