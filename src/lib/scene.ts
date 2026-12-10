import { makeGrid } from './pixel';

/** Tempat tiap dunia di Kampung Matriks. */
export type SceneKind = 'pasar' | 'gudang' | 'warung' | 'kebun' | 'dermaga' | 'kincir' | 'panggung';

export const SCENE_W = 120;
export const SCENE_H = 48;
export const GROUND = 38;

/** Jendela rumah warga: satu per level, kiri ke kanan. */
export const WINDOW_X = [47, 54, 70, 77] as const;
const WINDOW_Y = 29;

/**
 * Warna tetap adegan, bertingkat per bahan (garis tepi, gelap, dasar, terang) supaya terasa bervolume.
 * Cahaya datang dari bulan di kanan atas. Dinding (w, v, V, $) diisi per dunia lewat scenePalette.
 */
export const SCENE_PALETTE: Record<string, string> = {
  // Langit malam dari atas ke cakrawala, pendar bulan, bintang, bulan, sorot cahaya.
  a: '#0f1433', b: '#171b44', c: '#232355', e: '#352d63', o: '#46386f', B: '#262a5e',
  s: '#a8b0d8', S: '#fff6c8', m: '#f4e9b8', M: '#d8cc98', i: '#fffdf0', L: '#ffe9a0',
  // Pegunungan jauh (pucat), deretan pohon tengah, bukit dekat (paling gelap).
  '1': '#2e3168', '2': '#474e8e', '3': '#1b3446', '4': '#2a5262', H: '#1d3440', '5': '#2a4c52',
  // Rumput dari tepi terang ke depan yang gelap, dan jalan tanah.
  G: '#5cb85c', '8': '#3f8d47', g: '#2e6b3a', '6': '#265c33', '7': '#1b4426', q: '#7bd66a',
  D: '#6b4a2e', '9': '#8a6440', '0': '#4a311d',
  // Atap genteng: garis tepi, celah, dasar, sisi terang.
  '!': '#5e1d1b', '#': '#902f2b', r: '#b8403a', R: '#d65a4b',
  // Daun: garis tepi, gelap, dasar, terang.
  '@': '#163a26', '&': '#22663a', l: '#2f8f4e', '*': '#5cbd68',
  // Kayu, batu, kaca.
  F: '#4a2f20', d: '#2a1a12', j: '#a8743c', x: '#9a7344', X: '#c9a36a',
  k: '#5b5b70', z: '#9aa0b8', K: '#2a2a3a', t: '#4d5478', T: '#6b739c', '+': '#353b5c',
  y: '#ffd54a', Y: '#fff3b0', n: '#1a1830', '%': '#34325e',
  // Aksen.
  A: '#d9453d', W: '#f2ece0', O: '#ff9a3d', P: '#7a2638', U: '#1f4f7a', u: '#5d9ad0',
  // Dinding kedua di layar awal: dasar, bayangan, terang, garis tepi.
  C: '#5d6e96', E: '#46557a', I: '#7a8cb4', J: '#2b3350',
};

/** Palet lengkap satu adegan: warna tetap ditambah empat tingkat warna dinding rumah warga. */
export function scenePalette(wall: string): Record<string, string> {
  return { ...SCENE_PALETTE, w: wall, v: shade(wall), V: shade(wall, 1.18), $: shade(wall, 0.5) };
}

const SKY = new Set(['a', 'b', 'c', 'e', 'o', 'B', 's']);

interface WallSet { m: string; s: string; h: string; o: string }
const WALL_A: WallSet = { m: 'w', s: 'v', h: 'V', o: '$' };
const WALL_B: WallSet = { m: 'C', s: 'E', h: 'I', o: 'J' };

interface Leaf { o: string; d: string; m: string; h: string }
const LEAF: Leaf = { o: '@', d: '&', m: 'l', h: '*' };
/** Semak di latar depan: lebih gelap, seperti siluet dekat kamera. */
const FRONT: Leaf = { o: '7', d: '7', m: '6', h: 'g' };

type Grid = ReturnType<typeof canvas>;

function canvas(w = SCENE_W, h = SCENE_H) {
  const g = makeGrid(w, h);
  const set = (x: number, y: number, ch: string) => {
    if (x >= 0 && x < w && y >= 0 && y < h) g.cells[y][x] = ch;
  };
  const get = (x: number, y: number) => g.cells[y]?.[x];
  const line = (x0: number, y0: number, x1: number, y1: number, ch: string) => {
    const dx = Math.abs(x1 - x0);
    const dy = -Math.abs(y1 - y0);
    const sx = x0 < x1 ? 1 : -1;
    const sy = y0 < y1 ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      set(x0, y0, ch);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; x0 += sx; }
      if (e2 <= dx) { err += dx; y0 += sy; }
    }
  };
  const disc = (cx: number, cy: number, r: number, ch: string) => {
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r + r) set(cx + x, cy + y, ch);
  };
  return { ...g, w, h, set, get, line, disc };
}

/** Angka acak yang selalu sama, supaya adegan identik di server dan browser. */
function rng(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1103515245 + 12345) % 2147483648;
    return s / 2147483648;
  };
}

/** Langit lima pita dengan peralihan papan catur tiga baris, bintang, dan bulan berpendar. */
function sky(g: Grid, groundY: number, moon: { x: number; y: number; r: number }, seed = 7) {
  const stops: Array<[string, number]> = [['a', 0], ['b', 0.3], ['c', 0.55], ['e', 0.75], ['o', 0.9]];
  const ys = stops.map(([, f]) => Math.round(f * groundY));
  stops.forEach(([ch], i) => g.rect(0, ys[i], g.w, (ys[i + 1] ?? groundY) - ys[i], ch));
  for (let i = 1; i < stops.length; i++) {
    const y = ys[i];
    for (let x = 0; x < g.w; x++) {
      if ((x + y) % 2 === 0) g.set(x, y - 1, stops[i][0]);
      if ((x + y) % 4 === 0) g.set(x, y - 2, stops[i][0]);
      if ((x + y) % 4 === 2) g.set(x, y, stops[i - 1][0]);
    }
  }
  const r = rng(seed);
  const stars = Math.round((g.w * groundY) / 140);
  for (let i = 0; i < stars; i++) {
    const x = Math.floor(r() * g.w);
    const y = Math.floor(r() * groundY * 0.6);
    const big = r() > 0.975;
    g.set(x, y, big || r() > 0.8 ? 'S' : 's');
    if (big) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) g.set(x + dx, y + dy, 's');
  }
  // Pendar bulan: cincin rapat di dekat bulan, makin jarang ke luar.
  const { x: mx, y: my, r: mr } = moon;
  for (let y = my - mr - 5; y <= my + mr + 5; y++) {
    for (let x = mx - mr - 5; x <= mx + mr + 5; x++) {
      const d = Math.sqrt((x - mx) ** 2 + (y - my) ** 2);
      if (!SKY.has(g.get(x, y) ?? '')) continue;
      if ((d <= mr + 2.5 && (x + y) % 2 === 0) || (d <= mr + 5 && (x + y) % 4 === 0)) g.set(x, y, 'B');
    }
  }
  for (let y = -mr; y <= mr; y++) {
    for (let x = -mr; x <= mr; x++) {
      if (x * x + y * y > mr * mr + mr) continue;
      // Sisi kiri bawah bulan sedikit redup, tepi kanan atas paling terang.
      const l = (x - y) / mr;
      g.set(mx + x, my + y, l > 1 ? 'i' : l < -0.9 && (x + y) % 2 === 0 ? 'M' : 'm');
    }
  }
  for (const [dx, dy] of [[-1, -1], [1, 2], [-2, 1], [2, -2]]) g.set(mx + Math.round((dx * mr) / 4), my + Math.round((dy * mr) / 4), 'M');
}

/** Pegunungan jauh: pucat kebiruan, lereng yang menghadap bulan lebih terang. */
function mountains(g: Grid, groundY: number) {
  const k = groundY / 38;
  const tri = (t: number) => 1 - 2 * Math.abs((((t % 1) + 1) % 1) - 0.5);
  const top: number[] = [];
  for (let x = 0; x < g.w; x++) {
    top[x] = Math.round(groundY - k * (6 + 6 * tri(x / (26 * k)) + 3 * tri((x + 13 * k) / (17 * k))));
    g.rect(x, top[x], 1, groundY - top[x], '1');
  }
  for (let x = 0; x < g.w; x++) {
    g.set(x, top[x], '2');
    const lit = (top[x + 1] ?? top[x]) > top[x] || (top[x - 1] ?? top[x]) > top[x];
    if ((top[x + 1] ?? top[x]) > top[x]) {
      const depth = Math.round(3 * k);
      for (let d = 1; d <= depth; d++) if (d < depth - 1 || (x + top[x] + d) % 2 === 0) g.set(x, top[x] + d, '2');
    } else if (lit) g.set(x, top[x] + 1, '2');
  }
}

/** Deretan pohon di kejauhan: tajuk bulat yang bersambung, puncaknya kena cahaya. */
function treeline(g: Grid, groundY: number) {
  const k = groundY / 38;
  const top: number[] = [];
  for (let x = 0; x < g.w; x++) {
    const crown = Math.sqrt(Math.abs(Math.sin((x * Math.PI) / (5 * k))));
    top[x] = Math.round(groundY - k * (4.5 + 1.2 * Math.sin(x / 9)) - k * 1.6 * crown);
    g.rect(x, top[x], 1, groundY - top[x], '3');
  }
  for (let x = 0; x < g.w; x++) {
    g.set(x, top[x], '4');
    if ((top[x + 1] ?? top[x]) > top[x] && (x + top[x]) % 2 === 0) g.set(x, top[x] + 1, '4');
  }
}

/** Bukit terdekat sebelum rumput: paling gelap di antara lapisan latar. */
function hills(g: Grid, groundY: number) {
  const k = groundY / 38;
  for (let x = 0; x < g.w; x++) {
    const top = Math.round(groundY - k * (1.8 + 1.1 * Math.sin(x / 6.5 + 1) + 0.5 * Math.sin(x / 2.7)));
    g.rect(x, top, 1, groundY - top, 'H');
    g.set(x, top, '5');
  }
}

/** Rumput tiga pita (makin gelap ke depan), jalan tanah dengan tepi dan kerikil, rumput liar dan bunga. */
function ground(g: Grid, groundY: number, path: { cx: number; spread: number } | null, seed = 3) {
  const H = g.h;
  const b1 = groundY + Math.round((H - groundY) * 0.4);
  const b2 = groundY + Math.round((H - groundY) * 0.72);
  g.rect(0, groundY, g.w, b1 - groundY, 'g');
  g.rect(0, b1, g.w, b2 - b1, '6');
  g.rect(0, b2, g.w, H - b2, '7');
  for (let x = 0; x < g.w; x++) {
    if ((x + b1) % 2 === 0) g.set(x, b1 - 1, '6');
    if ((x + b2) % 2 === 0) g.set(x, b2 - 1, '7');
    if ((x + groundY) % 2 === 0) g.set(x, groundY + 1, '8');
  }
  g.rect(0, groundY, g.w, 1, 'G');
  const r = rng(seed);
  const road = new Set(['D', '9', '0']);
  if (path) {
    for (let y = groundY + 1; y < H; y++) {
      const w = Math.round(6 + (y - groundY) * path.spread);
      const x0 = path.cx - Math.floor(w / 2);
      g.rect(x0, y, w, 1, 'D');
      g.set(x0, y, '0');
      g.set(x0 + w - 1, y, '0');
      for (let x = x0 + Math.floor(w / 3); x < x0 + w - Math.floor(w / 3); x++) if ((x + y) % 3 === 0) g.set(x, y, '9');
    }
    for (let i = 0; i < Math.round((H - groundY) * 1.5); i++) {
      const y = groundY + 2 + Math.floor(r() * (H - groundY - 2));
      const x = path.cx + Math.round((r() - 0.5) * (4 + (y - groundY) * path.spread));
      if (g.get(x, y) === 'D') g.set(x, y, r() > 0.5 ? '9' : '0');
    }
  }
  const grassy = (x: number, y: number) => {
    const ch = g.get(x, y);
    return ch !== undefined && !road.has(ch) && ch !== 'G';
  };
  const tufts = Math.round((g.w * (H - groundY)) / 22);
  for (let i = 0; i < tufts; i++) {
    const x = Math.floor(r() * g.w);
    const y = groundY + 2 + Math.floor(r() * (H - groundY - 3));
    if (!grassy(x, y) || !grassy(x, y + 1)) continue;
    const near = y >= b1;
    g.set(x, y, near ? '8' : 'q');
    if (grassy(x - 1, y + 1)) g.set(x - 1, y + 1, near ? 'g' : '8');
    if (grassy(x + 1, y + 1)) g.set(x + 1, y + 1, near ? 'g' : '8');
  }
  const petals = ['y', 'W', 'u', 'A'];
  for (let i = 0; i < Math.round(g.w / 10); i++) {
    const x = Math.floor(r() * g.w);
    const y = groundY + 2 + Math.floor(r() * (b1 - groundY));
    if (!grassy(x, y) || !grassy(x, y + 1)) continue;
    g.set(x, y, petals[i % petals.length]);
    g.set(x, y + 1, '8');
  }
}

/** Tajuk daun dari beberapa lingkaran: garis tepi gelap, sisi kanan atas terang, peralihan papan catur. */
function canopy(g: Grid, cx: number, cy: number, r: number, pal: Leaf = LEAF) {
  const blobs: Array<[number, number, number]> = [
    [0, 0, r],
    [-Math.round(r * 0.7), Math.round(r * 0.35), Math.round(r * 0.7)],
    [Math.round(r * 0.7), Math.round(r * 0.3), Math.round(r * 0.72)],
    [Math.round(r * 0.15), -Math.round(r * 0.55), Math.round(r * 0.65)],
  ];
  const inside = (x: number, y: number) => blobs.some(([bx, by, br]) => (x - cx - bx) ** 2 + (y - cy - by) ** 2 <= br * br + br);
  for (let y = cy - 2 * r; y <= cy + 2 * r; y++) {
    for (let x = cx - 2 * r; x <= cx + 2 * r; x++) {
      if (!inside(x, y)) continue;
      const edge = !inside(x - 1, y) || !inside(x + 1, y) || !inside(x, y - 1) || !inside(x, y + 1);
      const l = (x - cx - (y - cy)) / r;
      const odd = (x + y) % 2 === 1;
      let ch = pal.m;
      if (edge) ch = pal.o;
      else if (l > 0.7 || (l > 0.45 && odd)) ch = pal.h;
      else if (l < -0.5 || (l < -0.25 && odd)) ch = pal.d;
      // Gumpalan daun: titik terang dan gelap kecil supaya tidak polos.
      if (!edge && (x * 7 + y * 13) % 11 === 0) ch = ch === pal.d ? pal.m : ch === pal.m ? pal.h : pal.m;
      g.set(x, y, ch);
    }
  }
}

/** Pohon: batang dua warna, tajuk bervolume, bayangan di rumput. */
function tree(g: Grid, x: number, groundY: number, r: number) {
  const trunkH = Math.max(3, Math.round(r * 0.8));
  for (let dx = -r; dx <= r; dx++) if ((dx + groundY) % 2 === 0 || Math.abs(dx) < r / 2) g.set(x + dx, groundY + 1, '6');
  g.rect(x - 1, groundY - trunkH - 1, 1, trunkH + 1, 'F');
  g.rect(x, groundY - trunkH - 1, Math.max(1, Math.round(r / 4)), trunkH + 1, 'j');
  canopy(g, x, groundY - trunkH - r + 1, r);
}

/**
 * Atap genteng bertingkat. Baris i selebar w - 2*step*i, mulai dari x0 + step*i, di yBase - i.
 * Tepinya garis gelap, sisi kanan (menghadap bulan) lebih terang, celah genteng berselang-seling.
 */
function roof(g: Grid, x0: number, yBase: number, w: number, step: number) {
  const rows: Array<[number, number, number]> = [];
  for (let i = 0; ; i++) {
    const rw = w - 2 * step * i;
    if (rw < 2 * step + 1) break;
    rows.push([x0 + step * i, yBase - i, rw]);
  }
  const center = x0 + w / 2;
  rows.forEach(([xs, y, rw], i) => {
    for (let x = xs; x < xs + rw; x++) {
      const lit = x >= center;
      let ch = (x + i * 2) % 4 === 0 ? (lit ? 'r' : '#') : lit ? 'R' : 'r';
      if (i === 0 || i === rows.length - 1 || x === xs || x === xs + rw - 1) ch = '!';
      g.set(x, y, ch);
    }
  });
}

/** Dinding: garis tepi, sisi kiri gelap dan kanan terang, bayangan di bawah atap, fondasi batu. */
function wall(g: Grid, x: number, y: number, w: number, h: number, c: WallSet, planks = false) {
  g.rect(x, y, w, h, c.m);
  g.rect(x + 1, y, 1, h, c.s);
  g.rect(x + w - 2, y, 1, h, c.h);
  g.rect(x, y, w, 2, c.s);
  for (let i = x; i < x + w; i++) if ((i + y) % 2 === 0) g.set(i, y + 2, c.s);
  if (planks) for (let i = x + 3; i < x + w - 2; i += 4) g.rect(i, y + 2, 1, h - 3, c.s);
  g.rect(x, y, 1, h, c.o);
  g.rect(x + w - 1, y, 1, h, c.o);
  g.rect(x, y + h - 1, w, 1, 'k');
  for (let i = x + 1; i < x + w - 1; i += 3) g.set(i, y + h - 1, 'z');
}

/** Jendela berbingkai dengan ambang kayu. Menyala: kuning dengan kilau. Padam: gelap dengan pantulan. */
function windowAt(g: Grid, x: number, y: number, w: number, h: number, on: boolean) {
  g.rect(x - 1, y - 1, w + 2, h + 2, 'F');
  g.rect(x, y, w, h, on ? 'y' : 'n');
  if (on) {
    g.set(x + w - 1, y, 'Y');
    g.set(x + w - 2, y, 'Y');
    g.set(x + w - 1, y + 1, 'Y');
    g.rect(x, y + h - 1, w, 1, 'O');
  } else {
    g.set(x + w - 1, y, '%');
    g.set(x + w - 2, y + 1, '%');
  }
  g.rect(x - 2, y + h + 1, w + 4, 1, 'X');
}

function door(g: Grid, x: number, y: number, w: number, h: number) {
  g.rect(x, y, w, h, 'F');
  g.rect(x + 1, y + 1, w - 2, h - 1, 'd');
  for (let i = x + 2; i < x + w - 1; i += 2) g.rect(i, y + 2, 1, h - 2, 'F');
  g.set(x + w - 2, y + Math.floor(h / 2), 'y');
}

/** Rumah warga: cerobong, dinding, atap, jendela per level, pintu. */
function house(g: Grid, lit: boolean[], planks = false) {
  g.rect(74, 13, 4, 8, 'k');
  g.rect(77, 13, 1, 8, 'z');
  g.rect(73, 12, 6, 1, 'K');
  g.set(76, 10, 'z');
  g.set(77, 8, 's');
  g.set(76, 6, 's');
  wall(g, 44, 26, 41, 12, WALL_A, planks);
  roof(g, 42, 25, 45, 2);
  lit.forEach((on, i) => windowAt(g, WINDOW_X[i], WINDOW_Y, 4, 4, on));
  door(g, 61, 30, 7, 8);
}

/** Sorot cahaya dari lampu menara, hanya digambar di atas langit. */
function beams(g: Grid, cx: number, cy: number, reach: number, half = 3) {
  for (let d = 1; d <= reach; d++) {
    const spread = Math.floor(d / 3);
    for (let y = cy - spread; y <= cy + 1 + spread; y++) {
      for (const x of [cx - half - d, cx + half + d]) {
        if ((x + y) % 2 === 0 && SKY.has(g.get(x, y) ?? '')) g.set(x, y, 'L');
      }
    }
  }
}

/** Batu menara: sisi kiri gelap, kanan terang, pola bata berselang. */
function stones(g: Grid, x: number, y: number, w: number, h: number) {
  g.rect(x, y, w, h, 't');
  for (let j = y + 1; j < y + h; j += 3) for (let i = x + (j % 2) * 2; i < x + w; i += 4) g.set(i, j, 'T');
  g.rect(x, y, 1, h, '+');
  g.rect(x + w - 1, y, 1, h, 'T');
}

/** Menara Grid di kanan adegan dunia. Lampunya menyala bila dunia selesai. */
function tower(g: Grid, lit: boolean) {
  stones(g, 100, 14, 11, 24);
  g.rect(98, 12, 15, 2, 'T');
  g.rect(98, 13, 15, 1, '+');
  windowAt(g, 103, 7, 5, 4, lit);
  roof(g, 101, 5, 9, 1);
  g.rect(104, 30, 3, 8, 'd');
  if (lit) beams(g, 105, 8, 16);
}

function pasar(g: Grid) {
  for (let x = 38; x <= 58; x++) for (let y = 27; y <= 29; y++) g.set(x, y, (x >> 1) % 2 ? 'A' : 'W');
  for (let x = 38; x <= 58; x += 2) g.set(x, 30, 'A');
  g.rect(38, 30, 1, 8, 'K');
  g.rect(58, 30, 1, 8, 'K');
  g.rect(38, 33, 21, 1, 'F');
  const fruit = ['O', 'q', 'A'];
  for (let x = 39; x < 58; x += 2) g.set(x, 32, fruit[(x >> 1) % 3]);
  for (const x of [26, 31]) crate(g, x, 34, 5, 4);
  g.set(27, 33, 'O');
  g.set(29, 33, 'q');
  g.set(32, 33, 'O');
  g.set(34, 33, 'q');
}

/** Peti kayu: tutup terang, sisi kanan terang, sambungan gelap. */
function crate(g: Grid, x: number, y: number, w: number, h: number) {
  g.rect(x, y, w, h, 'x');
  g.rect(x, y, w, 1, 'X');
  g.rect(x + w - 1, y + 1, 1, h - 1, 'X');
  g.rect(x, y + h - 1, w, 1, 'F');
  g.rect(x, y + 1, 1, h - 1, 'F');
}

/** Rak gudang berisi kotak bertangga: bentuk eselon baris. */
function gudang(g: Grid) {
  g.rect(86, 24, 1, 14, 'K');
  g.rect(98, 24, 1, 14, 'K');
  for (let row = 0; row < 3; row++) {
    const y = 25 + row * 4;
    g.rect(86, y + 3, 13, 1, 'F');
    for (let col = row; col < 3; col++) crate(g, 87 + col * 4, y, 3, 3);
  }
  crate(g, 30, 34, 4, 4);
  crate(g, 34, 34, 4, 4);
  crate(g, 32, 30, 4, 4);
}

function warung(g: Grid) {
  g.rect(54, 20, 21, 4, 'j');
  g.rect(54, 23, 21, 1, 'F');
  for (let x = 56; x < 73; x++) if (x % 3 !== 0) g.set(x, 21, 'W');
  for (let x = 57; x < 70; x++) if (x % 4 !== 1) g.set(x, 22, 'W');
  g.rect(32, 33, 9, 1, 'T');
  g.rect(33, 34, 7, 3, 'K');
  g.rect(39, 34, 1, 3, 'k');
  g.rect(34, 37, 1, 1, 'O');
  g.rect(36, 37, 2, 1, 'y');
  g.set(36, 31, 'z');
  g.set(37, 29, 'z');
  g.set(35, 27, 's');
  g.set(37, 25, 's');
}

/** Petak kebun yang diukur Pak Ukur, dengan pagar kayu. */
function kebun(g: Grid) {
  for (let i = 0; i < 6; i++) {
    const x = 6 + (i % 3) * 11;
    const y = GROUND + 2 + Math.floor(i / 3) * 4;
    g.rect(x, y, 9, 3, 'D');
    g.rect(x, y, 9, 1, '0');
    for (let k = x + 1; k < x + 9; k += 2) g.set(k, y + (k % 4 === 1 ? 0 : 1), 'q');
  }
  for (let x = 4; x <= 40; x += 4) {
    g.rect(x, 33, 1, 5, 'F');
    g.set(x, 33, 'j');
  }
  g.rect(4, 34, 37, 1, 'j');
  g.rect(4, 36, 37, 1, 'j');
}

function dermaga(g: Grid) {
  g.rect(90, GROUND, 30, SCENE_H - GROUND, 'U');
  for (let y = GROUND + 1; y < SCENE_H; y += 2) for (let x = 90 + ((y * 3) % 6); x < SCENE_W; x += 6) g.rect(x, y, 3, 1, 'u');
  g.rect(84, GROUND - 1, 24, 2, 'j');
  g.rect(84, GROUND, 24, 1, 'x');
  for (const x of [88, 95, 102]) g.rect(x, GROUND + 1, 1, 5, 'F');
  g.rect(107, 42, 10, 2, 'F');
  g.rect(108, 44, 8, 1, 'F');
  g.rect(107, 42, 10, 1, 'x');
  g.rect(111, 29, 1, 13, 'K');
  for (let i = 0; i < 11; i++) g.rect(112, 30 + i, Math.max(1, Math.floor((i + 2) / 2)), 1, 'W');
}

/** Kincir angin Nenek Poros di kiri, baling-balingnya diagonal. */
function kincir(g: Grid) {
  for (let y = 20; y < GROUND; y++) {
    const half = 3 + Math.floor((y - 20) / 5);
    g.rect(24 - half, y, 2 * half, 1, y % 4 === 0 ? 'X' : 'W');
    g.set(24 - half, y, 'X');
  }
  g.rect(22, 32, 4, 6, 'F');
  const hub = { x: 24, y: 18 };
  for (const [dx, dy] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {
    g.line(hub.x, hub.y, hub.x + dx * 12, hub.y + dy * 12, 'F');
    g.line(hub.x + dx * 4, hub.y + dy * 3, hub.x + dx * 12, hub.y + dy * 11, 'W');
  }
  g.disc(hub.x, hub.y, 1, 'K');
}

function panggung(g: Grid) {
  for (let d = 0; d < 16; d++) {
    for (let x = 64 - d; x <= 64 + d; x++) {
      const y = 12 + d;
      if ((x + y) % 2 === 0 && SKY.has(g.get(x, y) ?? '')) g.set(x, y, 'L');
    }
  }
  g.rect(40, 33, 49, 1, 'X');
  g.rect(40, 34, 49, 4, 'P');
  for (let x = 42; x < 88; x += 6) g.rect(x, 35, 3, 1, 'A');
  g.rect(44, 24, 41, 2, 'A');
  g.rect(44, 26, 4, 7, 'A');
  g.rect(81, 26, 4, 7, 'A');
  for (let x = 43; x < 87; x += 3) g.set(x, 23, x % 2 ? 'y' : 'u');
}

const PROPS: Record<
  SceneKind,
  { back?: (g: Grid) => void; front?: (g: Grid) => void; planks?: boolean; path?: boolean; trees: number[]; water?: boolean }
> = {
  pasar: { front: pasar, trees: [10, 91] },
  gudang: { front: gudang, planks: true, trees: [12] },
  warung: { front: warung, trees: [12, 91] },
  kebun: { front: kebun, path: false, trees: [91] },
  dermaga: { back: dermaga, trees: [10, 30], water: true },
  kincir: { back: kincir, trees: [91] },
  panggung: { front: panggung, trees: [14, 92] },
};

/** Lapisan latar dari jauh ke dekat: langit, gunung, deretan pohon, bukit, rumput. */
function backdrop(g: Grid, groundY: number, moon: { x: number; y: number; r: number }, path: { cx: number; spread: number } | null) {
  sky(g, groundY, moon);
  mountains(g, groundY);
  treeline(g, groundY);
  hills(g, groundY);
  ground(g, groundY, path);
}

/**
 * Adegan satu dunia sebagai baris karakter (lihat scenePalette).
 * lit[i] menyalakan jendela level ke-i; towerLit menyalakan lampu menara.
 */
export function paintWorld(kind: SceneKind, lit: boolean[], towerLit: boolean): string[] {
  const g = canvas();
  const p = PROPS[kind];
  backdrop(g, GROUND, { x: 86, y: 8, r: 4 }, p.path === false ? null : { cx: 64, spread: 1 });
  for (const x of p.trees) tree(g, x, GROUND, 4);
  p.back?.(g);
  house(g, lit.slice(0, WINDOW_X.length), p.planks);
  tower(g, towerLit);
  p.front?.(g);
  // Semak gelap di sudut depan: lapisan paling dekat ke mata.
  canopy(g, 0, SCENE_H + 1, 4, FRONT);
  if (!p.water) canopy(g, SCENE_W - 1, SCENE_H + 2, 5, FRONT);
  return g.rows();
}

/** Gabungkan piksel sewarna yang bersebelahan dalam satu baris: jauh lebih sedikit elemen SVG. */
export function toRuns(rows: readonly string[], palette: Record<string, string>) {
  const out: Array<{ x: number; y: number; w: number; c: string }> = [];
  rows.forEach((row, y) => {
    let x = 0;
    while (x < row.length) {
      const ch = row[x];
      let w = 1;
      while (row[x + w] === ch) w++;
      const c = palette[ch];
      if (ch !== '.' && c) out.push({ x, y, w, c });
      x += w;
    }
  });
  return out;
}

/** Warna lebih gelap untuk bayangan dinding. */
export function shade(hex: string, f = 0.72): string {
  const n = parseInt(hex.slice(1), 16);
  const ch = (v: number) => Math.min(255, Math.round(v * f)).toString(16).padStart(2, '0');
  return `#${ch((n >> 16) & 255)}${ch((n >> 8) & 255)}${ch(n & 255)}`;
}

/** Tambahkan langit polos berbintang di atas adegan: ruang untuk gelembung dialog. */
export function withSky(rows: readonly string[], extra: number, seed = 11): string[] {
  const w = rows[0]?.length ?? SCENE_W;
  const r = rng(seed);
  const sky = Array.from({ length: extra }, () => [...'a'.repeat(w)]);
  for (let i = 0; i < Math.round((w * extra) / 90); i++) sky[Math.floor(r() * extra)][Math.floor(r() * w)] = r() > 0.85 ? 'S' : 's';
  return [...sky.map((s) => s.join('')), ...rows];
}

/** Layar awal: panorama Kampung Matriks yang lebih lebar dan tinggi. */
export const TITLE_W = 200;
export const TITLE_H = 112;
export const TITLE_GROUND = 92;
export const TITLE_TOWER_X = 100;
/** Baris lampu menara di layar awal, dari bawah ke atas. */
export const TITLE_LAMP_Y = [80, 74, 68, 62, 56, 50, 44] as const;


export function paintTitle(lampsLit: number, total: number = TITLE_LAMP_Y.length): string[] {
  const G = TITLE_GROUND;
  const g = canvas(TITLE_W, TITLE_H);
  backdrop(g, G, { x: 162, y: 22, r: 6 }, { cx: TITLE_TOWER_X, spread: 1.4 });

  const on = (n: number) => lampsLit >= n;
  const cottage = (x: number, w: number, h: number, c: WallSet, lit: boolean[]) => {
    wall(g, x, G - h, w, h, c);
    roof(g, x - 2, G - h - 1, w + 4, 1);
    lit.forEach((o, i) => windowAt(g, x + 3 + i * 6, G - h + 4, 3, 3, o));
    door(g, x + Math.floor(w / 2) - 2, G - 7, 5, 7);
  };
  tree(g, 7, G, 6);
  tree(g, 50, G, 5);
  tree(g, 149, G, 5);
  tree(g, 193, G, 6);
  cottage(16, 26, 14, WALL_A, [on(1), on(2), on(3), on(4)]);
  cottage(60, 16, 11, WALL_B, [on(2), on(5)]);
  cottage(124, 18, 12, WALL_B, [on(3), on(6)]);
  cottage(158, 28, 15, WALL_A, [on(4), on(5), on(6), on(7)]);

  // Menara Grid di tengah: satu lampu per dunia, puncak menyala saat semua selesai.
  const tx = TITLE_TOWER_X - 9;
  stones(g, tx, 44, 18, G - 44);
  g.rect(tx - 3, 41, 24, 3, 'T');
  g.rect(tx - 3, 43, 24, 1, '+');
  const allLit = lampsLit >= total;
  windowAt(g, tx + 4, 32, 10, 8, allLit);
  roof(g, tx + 1, 30, 16, 1);
  TITLE_LAMP_Y.slice(0, total).forEach((y, i) => {
    g.rect(TITLE_TOWER_X - 3, y - 1, 6, 5, 'F');
    g.rect(TITLE_TOWER_X - 2, y, 4, 3, i < lampsLit ? 'y' : 'n');
    if (i < lampsLit) g.set(TITLE_TOWER_X + 1, y, 'Y');
  });
  door(g, TITLE_TOWER_X - 3, G - 7, 6, 7);
  if (allLit) beams(g, TITLE_TOWER_X, 36, 60, 9);

  canopy(g, 2, TITLE_H + 2, 8, FRONT);
  canopy(g, TITLE_W - 3, TITLE_H + 3, 9, FRONT);
  return g.rows();
}
