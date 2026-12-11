import { parseSprite, type Px } from './pixel';

export type Mood = 'semangat' | 'senang' | 'bingung' | 'tidur' | 'pusing' | 'sedih';

/** Kanvas penuh 26x24 piksel; kepala 16x15 di (10,0), ekor di kiri bawah. */
export const CANVAS = { w: 26, h: 24 } as const;
export const HEAD = { w: 16, h: 15 } as const;
export const HEAD_AT = { x: 10, y: 0 } as const;

export const PALETTE: Record<string, string> = {
  k: '#000000', // garis tepi
  d: '#522125', // cokelat tua (telinga, kaki)
  e: '#ab3a3a', // dalam telinga
  O: '#e16b24', // oranye
  o: '#f3995a', // oranye terang
  W: '#fbfbfb', // putih
  w: '#d4d8c8', // bayangan bulu putih
  t: '#d9453d', // lidah
  a: '#7ec8ff', // air mata
};

/**
 * Vektor utuh 26x24, sesuai gambar acuan piksel demi piksel. Mata ditulis sebagai oranye terang di sini;
 * matanya digambar di atasnya per ekspresi (lihat MOODS), supaya bisa berkedip dan berganti mood.
 */
export const FULL_ROWS = [
  '............kk.........kk.',
  '...........kkdk.......kddk',
  '..........kddddk.....kdkdk',
  '..........kdeekOkkkkkdeedk',
  '..........kdeeeoooooOeeedk',
  '....kk....kdeeoooooooOeekk',
  '...kWk....koooooooooooOOOk',
  '..kWWk.....kOooooooooooOk.',
  '.kWWWk.....koooooooooooOk.',
  'kWWWWk.....kooooOOOoooOOk.',
  'kWWWWWk...koooooOkOooooOOk',
  'kWWWWWok..kooWWWWWWWWWWWOk',
  'kWWWWWoOk..kWWWWkWkWWWWwk.',
  'kWWWoooOOk..kWWWWkWWwwwk..',
  'kooooooOOk...kkWWWWWwkk...',
  'koOoooOOOk.kkoOWwwwwwk....',
  '.koOOOOOOOkooooOWwwwwOk...',
  '..kooOOOOkooooooOWWwwOk...',
  '...koOOOkoooooooOWWWwOk...',
  '....kkkkkoooooooOWWWOOk...',
  '........kooOkWkoOkWkoOk...',
  '........kodkkkkkkkkkddk...',
  '.........kddkdkddk.kddk...',
  '..........kkkkkkk...kk....',
];

/** Kepala: kotak 16x15 dari kanvas penuh, mulai (10,0). */
export const HEAD_ROWS = FULL_ROWS.slice(HEAD_AT.y, HEAD_AT.y + HEAD.h).map((r) => r.slice(HEAD_AT.x, HEAD_AT.x + HEAD.w));

const isHead = (x: number, y: number) => x >= HEAD_AT.x && y < HEAD_AT.y + HEAD.h;
/** Ekor: bagian kiri sampai baris 19, tanpa kaki depan yang ikut di kolom 9. */
const isTail = (x: number, y: number) => !isHead(x, y) && x <= 9 && y <= 19 && !(x === 9 && y >= 18);
const pick = (keep: (x: number, y: number) => boolean): string[] =>
  FULL_ROWS.map((r, y) => [...r].map((ch, x) => (keep(x, y) ? ch : '.')).join(''));
export const TAIL_ROWS = pick(isTail);
export const BODY_ROWS = pick((x, y) => !isHead(x, y) && !isTail(x, y));

const K = 'k';
const px = (x: number, y: number, c = K): Px => ({ x, y, c });
const box = (x: number, y: number, w: number, h: number, c = K): Px[] =>
  Array.from({ length: w * h }, (_, i) => px(x + (i % w), y + Math.floor(i / w), c));

const flatEyes = [px(4, 10), px(5, 10), px(10, 10), px(11, 10)];
const arcEyes = [px(3, 10), px(4, 9), px(5, 9), px(6, 10), px(9, 10), px(10, 9), px(11, 9), px(12, 10)];
const xEyes = [px(3, 8), px(5, 8), px(4, 9), px(3, 10), px(5, 10), px(10, 8), px(12, 8), px(11, 9), px(10, 10), px(12, 10)];

export interface MoodParts {
  /** Mata terbuka (tampil sebagian besar waktu). */
  open: Px[];
  /** Mata saat berkedip. */
  shut: Px[];
  mouth: Px[];
  extra: Px[];
}

/** Koordinat di ruang kepala (0..15, 0..14). Mata di baris 8-10; mulut "w" sudah ada di gambar dasar. */
export const MOODS: Record<Mood, MoodParts> = {
  semangat: {
    // Persis mata gambar acuan: 2x3 hitam dengan kilau putih di kiri tengah.
    open: [...box(4, 8, 2, 3), ...box(10, 8, 2, 3), px(4, 9, 'W'), px(10, 9, 'W')],
    shut: flatEyes,
    mouth: [],
    extra: [],
  },
  senang: {
    open: arcEyes,
    shut: arcEyes,
    mouth: [px(7, 13, 't')],
    extra: [],
  },
  bingung: {
    open: [...box(4, 8, 2, 3), px(4, 9, 'W'), px(10, 10), px(11, 10)],
    shut: flatEyes,
    mouth: [],
    extra: [px(3, 7), px(4, 7), px(5, 7), px(10, 7), px(11, 7)],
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
    mouth: [px(7, 13, 't')],
    extra: [],
  },
  sedih: {
    // Mata turun satu baris, alis miring ke luar, dan setetes air mata.
    open: [...box(4, 9, 2, 2), ...box(10, 9, 2, 2), px(4, 9, 'W'), px(10, 9, 'W')],
    shut: [px(4, 10), px(5, 10), px(10, 10), px(11, 10)],
    mouth: [],
    extra: [px(3, 8), px(4, 8), px(5, 7), px(10, 7), px(11, 8), px(12, 8), px(4, 11, 'a')],
  },
};

/** Piksel kepala tanpa telinga kanan, supaya telinga kanan bisa berkedut sendiri. */
const headAll = parseSprite(HEAD_ROWS, PALETTE);
const isRightEar = (p: Px) => p.x >= 11 && p.y <= 4;
export const HEAD_PX = headAll.filter((p) => !isRightEar(p));
export const EAR_R_PX = headAll.filter(isRightEar);
export const BODY_PX = parseSprite(BODY_ROWS, PALETTE);
export const TAIL_PX = parseSprite(TAIL_ROWS, PALETTE);

/** Vektor utuh untuk adegan cerita: ekor, badan, kepala, dan wajah sesuai mood, warnanya sudah jadi. */
export function scenePx(mood: Mood = 'semangat'): Px[] {
  const { open, extra } = MOODS[mood];
  return [
    ...TAIL_PX,
    ...BODY_PX,
    ...headAll.map((p) => ({ ...p, x: p.x + HEAD_AT.x, y: p.y + HEAD_AT.y })),
    ...[...open, ...extra].map((p) => ({ x: p.x + HEAD_AT.x, y: p.y + HEAD_AT.y, c: PALETTE[p.c] ?? p.c })),
  ];
}
export const SCENE_PX = scenePx();
export const SCENE_SAD_PX = scenePx('sedih');

/** Huruf "z" 3x5 untuk adegan tidur. */
export const Z_PX = parseSprite(['###', '..#', '.#.', '#..', '###'], { '#': '#b69cff' });
/** Bintang kecil berbentuk plus untuk adegan pusing. */
export const STAR_PX = parseSprite(['.#.', '###', '.#.'], { '#': '#ffd54a' });
