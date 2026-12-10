import { makeGrid } from './pixel';

/** Tempat tiap dunia di Kampung Matriks. */
export type SceneKind = 'pasar' | 'gudang' | 'warung' | 'kebun' | 'dermaga' | 'kincir' | 'panggung';

/**
 * Tata letak adegan ditulis dalam petak kasar 120x48; gambarnya dilukis SCALE kali lebih halus
 * (240x96), supaya garis tepi, bayangan, dan tekstur bisa selebar satu piksel halus.
 */
export const SCALE = 2;
export const SCENE_W = 120;
export const SCENE_H = 48;
export const GROUND = 38;

/** Jendela rumah warga: satu per level, kiri ke kanan (petak kasar). */
export const WINDOW_X = [47, 54, 70, 77] as const;
export const WINDOW_Y = 29;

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
  // Pucuk helai rumput yang bergoyang (warna sama dengan 8 dan q; penanda untuk animasi angin).
  '^': '#3f8d47', '~': '#7bd66a',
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

/**
 * Kanvas berlapis dua ukuran: rect/set/get/line/disc memakai petak kasar (dikali S),
 * f-rect/f-set/f-get memakai piksel halus untuk detail.
 */
function canvas(cw = SCENE_W, ch = SCENE_H, S = SCALE) {
  const w = cw * S;
  const h = ch * S;
  const g = makeGrid(w, h);
  const fset = (x: number, y: number, c: string) => {
    if (x >= 0 && x < w && y >= 0 && y < h) g.cells[y][x] = c;
  };
  const fget = (x: number, y: number) => g.cells[y]?.[x];
  const frect = g.rect;
  const rect = (x: number, y: number, rw: number, rh: number, c: string) => frect(x * S, y * S, rw * S, rh * S, c);
  const set = (x: number, y: number, c: string) => frect(x * S, y * S, S, S, c);
  const get = (x: number, y: number) => fget(x * S, y * S);
  /** Garis kasar setebal satu petak, dilangkahkan per piksel halus supaya diagonalnya mulus. */
  const line = (x0: number, y0: number, x1: number, y1: number, c: string) => {
    let fx = x0 * S;
    let fy = y0 * S;
    const tx = x1 * S;
    const ty = y1 * S;
    const dx = Math.abs(tx - fx);
    const dy = -Math.abs(ty - fy);
    const sx = fx < tx ? 1 : -1;
    const sy = fy < ty ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      frect(fx, fy, S, S, c);
      if (fx === tx && fy === ty) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; fx += sx; }
      if (e2 <= dx) { err += dx; fy += sy; }
    }
  };
  const disc = (cx: number, cy: number, r: number, c: string) => {
    const fcx = cx * S + (S - 1) / 2;
    const fcy = cy * S + (S - 1) / 2;
    const fr = r * S + S / 2;
    for (let y = Math.floor(fcy - fr); y <= fcy + fr; y++)
      for (let x = Math.floor(fcx - fr); x <= fcx + fr; x++) if ((x - fcx) ** 2 + (y - fcy) ** 2 <= fr * fr) fset(x, y, c);
  };
  return { ...g, w, h, S, fset, fget, frect, rect, set, get, line, disc };
}

/** Angka acak yang selalu sama, supaya adegan identik di server dan browser. */
function rng(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1103515245 + 12345) % 2147483648;
    return s / 2147483648;
  };
}

/** Langit lima pita dengan peralihan papan catur, bintang, dan bulan berpendar. groundY dalam piksel halus. */
function sky(g: Grid, G: number, moon: { x: number; y: number; r: number }, seed = 7) {
  const stops: Array<[string, number]> = [['a', 0], ['b', 0.3], ['c', 0.55], ['e', 0.75], ['o', 0.9]];
  const ys = stops.map(([, f]) => Math.round(f * G));
  stops.forEach(([ch], i) => g.frect(0, ys[i], g.w, (ys[i + 1] ?? G) - ys[i], ch));
  for (let i = 1; i < stops.length; i++) {
    const y = ys[i];
    for (let x = 0; x < g.w; x++) {
      if ((x + y) % 2 === 0) g.fset(x, y - 1, stops[i][0]);
      if ((x + y) % 4 === 0) g.fset(x, y - 2, stops[i][0]);
      if ((x + y) % 4 === 2) g.fset(x, y, stops[i - 1][0]);
      if ((x + y) % 8 === 4) g.fset(x, y + 1, stops[i - 1][0]);
    }
  }
  const r = rng(seed);
  const stars = Math.round((g.w * G) / 260);
  for (let i = 0; i < stars; i++) {
    const x = Math.floor(r() * g.w);
    const y = Math.floor(r() * G * 0.6);
    const big = r() > 0.96;
    g.fset(x, y, big || r() > 0.8 ? 'S' : 's');
    if (big) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) g.fset(x + dx, y + dy, 's');
  }
  // Pendar bulan: cincin rapat di dekat bulan, makin jarang ke luar.
  const { x: mx, y: my, r: mr } = moon;
  const halo = Math.round(mr * 0.9);
  for (let y = my - mr - halo; y <= my + mr + halo; y++) {
    for (let x = mx - mr - halo; x <= mx + mr + halo; x++) {
      const d = Math.sqrt((x - mx) ** 2 + (y - my) ** 2);
      if (!SKY.has(g.fget(x, y) ?? '')) continue;
      if ((d <= mr + halo / 2 && (x + y) % 2 === 0) || (d <= mr + halo && (x + y) % 4 === 0)) g.fset(x, y, 'B');
    }
  }
  for (let y = -mr; y <= mr; y++) {
    for (let x = -mr; x <= mr; x++) {
      if (x * x + y * y > mr * mr + mr) continue;
      const l = (x - y) / mr;
      const edge = x * x + y * y > (mr - 1) * (mr - 1) + mr - 1;
      g.fset(mx + x, my + y, l > 1 || (edge && l > 0.4) ? 'i' : l < -0.8 && (x + y) % 2 === 0 ? 'M' : 'm');
    }
  }
  // Kawah bulan.
  for (const [dx, dy, cr] of [[-0.3, -0.25, 0.22], [0.25, 0.35, 0.16], [-0.35, 0.3, 0.12], [0.3, -0.35, 0.1]]) {
    const cx = mx + Math.round(dx * mr);
    const cy = my + Math.round(dy * mr);
    const rr = Math.max(1, Math.round(cr * mr));
    for (let y = -rr; y <= rr; y++) for (let x = -rr; x <= rr; x++) if (x * x + y * y <= rr * rr) g.fset(cx + x, cy + y, 'M');
  }
}

/** Pegunungan jauh: pucat kebiruan, lereng yang menghadap bulan lebih terang. */
function mountains(g: Grid, G: number) {
  const k = G / 38;
  const tri = (t: number) => 1 - 2 * Math.abs((((t % 1) + 1) % 1) - 0.5);
  const top: number[] = [];
  for (let x = 0; x < g.w; x++) {
    top[x] = Math.round(G - k * (6 + 6 * tri(x / (26 * k)) + 3 * tri((x + 13 * k) / (17 * k)) + 0.4 * Math.sin(x / 2.3)));
    g.frect(x, top[x], 1, G - top[x], '1');
  }
  const depth = Math.round(3 * k);
  for (let x = 0; x < g.w; x++) {
    g.fset(x, top[x], '2');
    if ((top[x + 1] ?? top[x]) > top[x]) {
      for (let d = 1; d <= depth; d++) if (d < depth - 2 || (x + top[x] + d) % 2 === 0) g.fset(x, top[x] + d, '2');
    }
  }
}

/** Deretan pohon di kejauhan: tajuk bulat yang bersambung, puncaknya kena cahaya. */
function treeline(g: Grid, G: number) {
  const k = G / 38;
  const top: number[] = [];
  for (let x = 0; x < g.w; x++) {
    const crown = Math.sqrt(Math.abs(Math.sin((x * Math.PI) / (5 * k))));
    top[x] = Math.round(G - k * (4.5 + 1.2 * Math.sin(x / (9 * k / 2))) - k * 1.6 * crown);
    g.frect(x, top[x], 1, G - top[x], '3');
  }
  for (let x = 0; x < g.w; x++) {
    g.fset(x, top[x], '4');
    if ((top[x + 1] ?? top[x]) > top[x]) {
      g.fset(x, top[x] + 1, '4');
      if ((x + top[x]) % 2 === 0) g.fset(x, top[x] + 2, '4');
    }
    if ((x * 7 + top[x] * 3) % 13 === 0) g.fset(x, top[x] + 3, '4');
  }
}

/** Bukit terdekat sebelum rumput: paling gelap di antara lapisan latar. */
function hills(g: Grid, G: number) {
  const k = G / 38;
  for (let x = 0; x < g.w; x++) {
    const top = Math.round(G - k * (1.8 + 1.1 * Math.sin(x / (6.5 * k / 2) + 1) + 0.5 * Math.sin(x / (2.7 * k / 2))));
    g.frect(x, top, 1, G - top, 'H');
    g.fset(x, top, '5');
    if (x % 2 === 0) g.fset(x, top + 1, '5');
  }
}

/** Rumput tiga pita (makin gelap ke depan), jalan tanah dengan tepi dan kerikil, rumput liar dan bunga. */
function ground(g: Grid, G: number, path: { cx: number; spread: number } | null, seed = 3) {
  const H = g.h;
  const b1 = G + Math.round((H - G) * 0.4);
  const b2 = G + Math.round((H - G) * 0.72);
  g.frect(0, G, g.w, b1 - G, 'g');
  g.frect(0, b1, g.w, b2 - b1, '6');
  g.frect(0, b2, g.w, H - b2, '7');
  for (let x = 0; x < g.w; x++) {
    if ((x + b1) % 2 === 0) g.fset(x, b1 - 1, '6');
    if ((x + b1) % 4 === 0) g.fset(x, b1 - 2, '6');
    if ((x + b2) % 2 === 0) g.fset(x, b2 - 1, '7');
    if ((x + b2) % 4 === 0) g.fset(x, b2 - 2, '7');
    g.fset(x, G + 1, '8');
    if ((x + G) % 2 === 0) g.fset(x, G + 2, '8');
  }
  g.frect(0, G, g.w, 1, 'G');
  // Tepi rumput yang tidak rata: helai-helai kecil mencuat ke atas.
  for (let x = 0; x < g.w; x++) if ((x * 5) % 7 === 0) g.fset(x, G - 1, 'G');
  const r = rng(seed);
  const road = new Set(['D', '9', '0']);
  if (path) {
    for (let y = G + 1; y < H; y++) {
      const w = Math.round(6 * g.S + (y - G) * path.spread);
      const x0 = path.cx - Math.floor(w / 2);
      g.frect(x0, y, w, 1, 'D');
      g.fset(x0, y, '0');
      g.fset(x0 + 1, y, '0');
      g.fset(x0 + w - 1, y, '0');
      g.fset(x0 + w - 2, y, '0');
      for (let x = x0 + Math.floor(w / 3); x < x0 + w - Math.floor(w / 3); x++) if ((x + y) % 4 === 0) g.fset(x, y, '9');
    }
    for (let i = 0; i < Math.round((H - G) * 2); i++) {
      const y = G + 2 + Math.floor(r() * (H - G - 2));
      const x = path.cx + Math.round((r() - 0.5) * (6 * g.S + (y - G) * path.spread));
      if (g.fget(x, y) !== 'D' && g.fget(x, y) !== '9') continue;
      g.fset(x, y, '9');
      if (r() > 0.5) g.fset(x + 1, y, '9');
      g.fset(x, y + 1, '0');
    }
  }
  const grassy = (x: number, y: number) => {
    const ch = g.fget(x, y);
    return ch !== undefined && !road.has(ch) && ch !== 'G';
  };
  const tufts = Math.round((g.w * (H - G)) / 40);
  for (let i = 0; i < tufts; i++) {
    const x = Math.floor(r() * g.w);
    const y = G + 3 + Math.floor(r() * (H - G - 4));
    if (!grassy(x, y) || !grassy(x, y + 2)) continue;
    const near = y >= b1;
    const tip = near ? '8' : 'q';
    const base = near ? 'g' : '8';
    // Helai rumput: satu tegak di tengah, dua miring di samping. Pucuk tengah ditandai supaya bisa bergoyang.
    g.fset(x, y, near ? '^' : '~');
    g.fset(x, y + 1, base);
    if (grassy(x - 1, y + 1)) g.fset(x - 1, y + 1, tip);
    if (grassy(x + 1, y + 1)) g.fset(x + 1, y + 1, tip);
    if (grassy(x - 1, y + 2)) g.fset(x - 1, y + 2, base);
    if (grassy(x + 1, y + 2)) g.fset(x + 1, y + 2, base);
  }
  const petals = ['y', 'W', 'u', 'A'];
  for (let i = 0; i < Math.round(g.w / 14); i++) {
    const x = Math.floor(r() * g.w);
    const y = G + 3 + Math.floor(r() * (b1 - G));
    if (!grassy(x, y) || !grassy(x, y + 2) || !grassy(x - 1, y) || !grassy(x + 1, y)) continue;
    const p = petals[i % petals.length];
    // Bunga kecil: empat kelopak mengelilingi putik kuning, tangkai hijau.
    g.fset(x - 1, y, p);
    g.fset(x + 1, y, p);
    g.fset(x, y - 1, p);
    g.fset(x, y, p === 'y' ? 'O' : 'y');
    g.fset(x, y + 1, '8');
    g.fset(x, y + 2, '8');
  }
}

/** Tajuk daun dari beberapa lingkaran: garis tepi gelap, sisi kanan atas terang, peralihan papan catur. Satuan piksel halus. */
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
      else if (l > 0.75 || (l > 0.5 && odd)) ch = pal.h;
      else if (l < -0.55 || (l < -0.3 && odd)) ch = pal.d;
      // Gumpalan daun: kelompok kecil berbentuk lengkung, terang di atas dan gelap di bawahnya.
      if (!edge) {
        const cell = (x * 5 + y * 11) % 17;
        if (cell === 0) ch = ch === pal.d ? pal.m : pal.h;
        else if (cell === 11 && ch !== pal.h) ch = pal.d;
      }
      g.fset(x, y, ch);
    }
  }
}

/** Pohon: batang dua warna dengan akar, tajuk bervolume, bayangan di rumput. Koordinat petak kasar. */
function tree(g: Grid, xc: number, groundY: number, rc: number) {
  const S = g.S;
  const x = xc * S;
  const G = groundY * S;
  const r = rc * S;
  const trunkH = Math.max(6, Math.round(r * 0.8));
  const tw = Math.max(3, Math.round(r / 3));
  for (let dx = -r; dx <= r; dx++) {
    if ((dx + G) % 2 === 0 || Math.abs(dx) < r * 0.6) g.fset(x + dx, G + 1, '6');
    if (Math.abs(dx) < r * 0.5 && dx % 2 === 0) g.fset(x + dx, G + 2, '6');
  }
  const x0 = x - Math.floor(tw / 2);
  g.frect(x0, G - trunkH, tw, trunkH + 1, 'j');
  g.frect(x0, G - trunkH, 1, trunkH + 1, 'F');
  g.frect(x0 + 1, G - trunkH, 1, trunkH + 1, 'x');
  g.fset(x0 - 1, G, 'F');
  g.fset(x0 + tw, G, 'j');
  for (let y = G - trunkH + 2; y < G; y += 3) g.fset(x0 + tw - 1, y, 'X');
  canopy(g, x, G - trunkH - r + 2, r);
}

/**
 * Atap genteng bertingkat (koordinat kasar seperti sebelumnya: baris i selebar w - 2*step*i).
 * Digambar per piksel halus: garis tepi gelap, deret genteng dengan celah, sisi kanan lebih terang.
 */
function roof(g: Grid, x0: number, yBase: number, w: number, step: number) {
  const S = g.S;
  const fx = x0 * S;
  const fw = w * S;
  const fyb = yBase * S + S - 1;
  const rows: Array<[number, number, number]> = [];
  for (let i = 0; ; i++) {
    const rw = fw - 2 * step * i;
    if (rw < 2 * step + 2) break;
    rows.push([fx + step * i, fyb - i, rw]);
  }
  const center = fx + fw / 2;
  rows.forEach(([xs, y, rw], i) => {
    const course = Math.floor(i / 3);
    for (let x = xs; x < xs + rw; x++) {
      const lit = x >= center;
      let ch = lit ? 'R' : 'r';
      if (i % 3 === 0) ch = lit ? 'r' : '#';
      else if ((x + course * 3) % 6 === 0) ch = lit ? 'r' : '#';
      if (i <= 1 || i === rows.length - 1 || x <= xs + step - 1 || x >= xs + rw - step) ch = '!';
      g.fset(x, y, ch);
    }
  });
  // Bubungan: garis terang di puncak.
  const [txs, ty, trw] = rows[rows.length - 1] ?? [0, 0, 0];
  for (let x = txs + 1; x < txs + trw - 1; x++) g.fset(x, ty + 1, x >= center ? 'R' : 'r');
}

/** Dinding (koordinat kasar): garis tepi, sisi kiri gelap dan kanan terang, bayangan di bawah atap, tekstur, fondasi batu. */
function wall(g: Grid, xc: number, yc: number, wc: number, hc: number, c: WallSet, planks = false) {
  const S = g.S;
  const x = xc * S;
  const y = yc * S;
  const w = wc * S;
  const h = hc * S;
  g.frect(x, y, w, h, c.m);
  for (let j = y; j < y + h; j++)
    for (let i = x + 2; i < x + w - 2; i++) if ((i * 13 + j * 7) % 23 === 0) g.fset(i, j, c.s);
  g.frect(x + 1, y, 2, h, c.s);
  g.frect(x + w - 3, y, 1, h, c.h);
  g.frect(x + w - 2, y, 1, h, c.h);
  g.frect(x, y, w, S + 1, c.s);
  for (let i = x; i < x + w; i++) {
    if ((i + y) % 2 === 0) g.fset(i, y + S + 1, c.s);
    if ((i + y) % 4 === 0) g.fset(i, y + S + 2, c.s);
  }
  if (planks) {
    for (let i = x + 3 * S; i < x + w - 2 * S; i += 4 * S) {
      g.frect(i, y + S + 1, 1, h - 2 * S, c.s);
      g.frect(i + 1, y + S + 1, 1, h - 2 * S, c.h);
    }
  }
  g.frect(x, y, 1, h, c.o);
  g.frect(x + w - 1, y, 1, h, c.o);
  // Fondasi batu: batu-batu kecil dengan nat gelap.
  g.frect(x, y + h - S, w, S, 'k');
  g.frect(x, y + h - S, w, 1, 'K');
  for (let i = x; i < x + w; i++) {
    const j = y + h - S + 1;
    if ((i - x) % 5 === 0) g.frect(i, j, 1, S - 1, 'K');
    else if ((i - x) % 5 === 1) g.frect(i, j, 1, 1, 'z');
  }
}

/** Jendela (koordinat kasar): bingkai, kaca dengan kusen silang, kilau atau pantulan, ambang kayu. */
function windowAt(g: Grid, xc: number, yc: number, wc: number, hc: number, on: boolean) {
  const S = g.S;
  const x = xc * S;
  const y = yc * S;
  const w = wc * S;
  const h = hc * S;
  g.frect(x - 2, y - 2, w + 4, h + 4, 'd');
  g.frect(x - 1, y - 1, w + 2, h + 2, 'F');
  g.frect(x, y, w, h, on ? 'y' : 'n');
  const mx = x + Math.floor(w / 2);
  const my = y + Math.floor(h / 2) - 1;
  if (on) {
    g.frect(x, y + h - 1, w, 1, 'O');
    g.frect(x, y + h - 2, w, 1, 'O');
    for (let i = 0; i < Math.min(3, w - 1); i++) g.fset(x + w - 1 - i, y + i, 'Y');
    g.fset(x + w - 2, y, 'Y');
    g.fset(mx - 2, y, 'Y');
  } else {
    for (let i = 0; i < Math.min(w, h) - 1; i++) if (i % 3 !== 2) g.fset(x + w - 1 - i, y + i, '%');
  }
  g.frect(mx, y, 1, h, 'F');
  if (h >= 6) g.frect(x, my, w, 1, 'F');
  g.frect(x - 3, y + h + 1, w + 6, 1, 'X');
  g.frect(x - 2, y + h + 2, w + 4, 1, 'x');
}

/** Pintu kayu (koordinat kasar): bingkai, papan, palang, gagang. */
function door(g: Grid, xc: number, yc: number, wc: number, hc: number) {
  const S = g.S;
  const x = xc * S;
  const y = yc * S;
  const w = wc * S;
  const h = hc * S;
  g.frect(x, y, w, h, 'd');
  g.frect(x + 1, y + 1, w - 2, h - 1, 'F');
  for (let i = x + 2; i < x + w - 2; i += 3) {
    g.frect(i, y + 2, 1, h - 2, 'x');
    g.frect(i + 1, y + 2, 1, h - 2, 'F');
  }
  g.frect(x + 1, y + Math.floor(h / 3), w - 2, 1, 'd');
  g.fset(x + w - 3, y + Math.floor(h / 2) + 1, 'y');
  g.fset(x + w - 3, y + Math.floor(h / 2) + 2, 'O');
}

/** Sorot cahaya dari lampu menara (koordinat kasar), hanya digambar di atas langit. */
function beams(g: Grid, cxc: number, cyc: number, reachc: number, halfc = 3) {
  const S = g.S;
  const cx = cxc * S;
  const cy = cyc * S;
  for (let d = 1; d <= reachc * S; d++) {
    const spread = Math.floor(d / 3);
    for (let y = cy - spread; y <= cy + S + spread; y++) {
      for (const x of [cx - halfc * S - d, cx + halfc * S + d]) {
        if ((x + y) % 2 === 0 && SKY.has(g.fget(x, y) ?? '')) g.fset(x, y, 'L');
      }
    }
  }
}

/** Dinding batu menara (koordinat kasar): bata berselang dengan nat, sisi kiri gelap, kanan terang. */
function stones(g: Grid, xc: number, yc: number, wc: number, hc: number) {
  const S = g.S;
  const x = xc * S;
  const y = yc * S;
  const w = wc * S;
  const h = hc * S;
  g.frect(x, y, w, h, 't');
  for (let j = y; j < y + h; j++) {
    const row = Math.floor((j - y) / 4);
    for (let i = x; i < x + w; i++) {
      const inRow = (j - y) % 4;
      const off = (i - x + (row % 2) * 4) % 8;
      if (inRow === 3 || off === 0) g.fset(i, j, '+');
      else if (inRow === 0 && off > 1) g.fset(i, j, 'T');
    }
  }
  g.frect(x, y, 1, h, 'K');
  g.frect(x + 1, y, 1, h, '+');
  g.frect(x + w - 2, y, 1, h, 'T');
  g.frect(x + w - 1, y, 1, h, 'K');
}

/** Peti kayu (koordinat kasar): tutup terang, sisi kanan terang, papan bergaris, garis tepi gelap. */
function crate(g: Grid, xc: number, yc: number, wc: number, hc: number) {
  const S = g.S;
  const x = xc * S;
  const y = yc * S;
  const w = wc * S;
  const h = hc * S;
  g.frect(x, y, w, h, 'x');
  for (let j = y + 3; j < y + h - 1; j += 3) g.frect(x + 1, j, w - 2, 1, 'j');
  g.frect(x, y, w, 2, 'X');
  g.frect(x + w - 2, y + 2, 1, h - 3, 'X');
  g.frect(x, y, w, 1, 'F');
  g.frect(x, y + h - 1, w, 1, 'F');
  g.frect(x, y, 1, h, 'F');
  g.frect(x + w - 1, y, 1, h, 'F');
}

/** Rumah warga: cerobong, dinding, atap, jendela per level, pintu. */
function house(g: Grid, lit: boolean[], planks = false) {
  const S = g.S;
  stones(g, 74, 13, 4, 8);
  g.rect(73, 12, 6, 1, 'K');
  g.frect(73 * S, 12 * S, 6 * S, 1, 'z');
  for (const [dx, dy, ch] of [[1, -1, 'z'], [2, -2, 's'], [1, -3, 's'], [2, -4, 's'], [3, -5, 's']] as const) {
    g.fset(76 * S + dx, 12 * S + dy * 2, ch);
    g.fset(76 * S + dx + 1, 12 * S + dy * 2, ch);
    g.fset(76 * S + dx, 12 * S + dy * 2 - 1, ch);
  }
  wall(g, 44, 26, 41, 12, WALL_A, planks);
  roof(g, 42, 25, 45, 2);
  lit.forEach((on, i) => windowAt(g, WINDOW_X[i], WINDOW_Y, 4, 4, on));
  door(g, 61, 29, 7, 9);
}

/** Lampu menara di dunia: kotak kaca di puncak menara. Petak kasar. */
export const TOWER_LAMP = { x: 103, y: 7, w: 5, h: 4 } as const;

/** Menara Grid di kanan adegan dunia. Lampunya menyala bila dunia selesai. */
function tower(g: Grid, lit: boolean) {
  const S = g.S;
  stones(g, 100, 14, 11, 24);
  g.rect(98, 12, 15, 2, 'T');
  g.frect(98 * S, 12 * S, 15 * S, 1, 'z');
  g.frect(98 * S, 14 * S - 1, 15 * S, 1, '+');
  for (let x = 98 * S + 2; x < 113 * S; x += 4) g.frect(x, 14 * S, 1, 2, '+');
  g.rect(102, 6, 7, 6, 'F');
  windowAt(g, TOWER_LAMP.x, TOWER_LAMP.y, TOWER_LAMP.w, TOWER_LAMP.h, lit);
  roof(g, 101, 5, 9, 1);
  door(g, 104, 30, 3, 8);
  if (lit) beams(g, 105, 8, 16);
}

function pasar(g: Grid) {
  const S = g.S;
  // Tenda bergaris merah putih dengan tepi berumbai.
  for (let x = 38 * S; x < 59 * S; x++) for (let y = 27 * S; y < 30 * S; y++) g.fset(x, y, Math.floor(x / 4) % 2 ? 'A' : 'W');
  g.frect(38 * S, 27 * S, 21 * S, 1, 'P');
  for (let x = 38 * S; x < 59 * S; x++) if (Math.floor(x / 2) % 2 === 0) g.fset(x, 30 * S, Math.floor(x / 4) % 2 ? 'A' : 'W');
  g.rect(38, 30, 1, 8, 'K');
  g.rect(58, 30, 1, 8, 'K');
  crate(g, 38, 33, 21, 2);
  const fruit = ['O', 'q', 'A'];
  for (let x = 39 * S; x < 58 * S; x += 3) {
    const f = fruit[Math.floor(x / 3) % 3];
    g.frect(x, 32 * S, 2, 2, f);
    g.fset(x + 1, 32 * S, 'Y');
  }
  for (const x of [26, 31]) crate(g, x, 34, 5, 4);
  for (const [x, f] of [[27, 'O'], [29, 'q'], [32, 'O'], [34, 'q']] as const) {
    g.frect(x * S, 33 * S, 2, 2, f);
    g.fset(x * S + 1, 33 * S, 'Y');
  }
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
  const S = g.S;
  g.rect(54, 20, 21, 4, 'j');
  g.frect(54 * S, 20 * S, 21 * S, 1, 'X');
  g.rect(54, 23, 21, 1, 'F');
  for (let x = 56; x < 73; x++) if (x % 3 !== 0) g.set(x, 21, 'W');
  for (let x = 57; x < 70; x++) if (x % 4 !== 1) g.set(x, 22, 'W');
  // Kompor dan panci berasap.
  g.rect(32, 33, 9, 1, 'T');
  g.rect(33, 34, 7, 3, 'K');
  g.rect(39, 34, 1, 3, 'k');
  g.set(34, 37, 'O');
  g.rect(36, 37, 2, 1, 'y');
  g.frect(34 * S, 31 * S, 5 * S, 2 * S, 'k');
  g.frect(34 * S, 31 * S, 5 * S, 1, 'z');
  for (const [dx, dy] of [[1, -2], [2, -4], [1, -6], [2, -8], [3, -10], [2, -12]]) g.fset(36 * S + dx, 31 * S + dy, dy < -6 ? 's' : 'z');
}

/** Petak kebun yang diukur Pak Ukur, dengan pagar kayu. */
function kebun(g: Grid) {
  const S = g.S;
  for (let i = 0; i < 6; i++) {
    const x = 6 + (i % 3) * 11;
    const y = GROUND + 2 + Math.floor(i / 3) * 4;
    g.rect(x, y, 9, 3, 'D');
    g.frect(x * S, y * S, 9 * S, 1, '0');
    for (let k = x * S + 2; k < (x + 9) * S - 1; k += 3) {
      g.fset(k, y * S + 2, 'q');
      g.fset(k, y * S + 3, '8');
      g.fset(k - 1, y * S + 3, 'q');
      g.fset(k + 1, y * S + 3, 'q');
    }
  }
  for (let x = 4; x <= 40; x += 4) {
    g.rect(x, 33, 1, 5, 'F');
    g.frect(x * S + 1, 33 * S, 1, 5 * S, 'x');
    g.set(x, 33, 'j');
  }
  g.rect(4, 34, 37, 1, 'j');
  g.frect(4 * S, 34 * S, 37 * S, 1, 'X');
  g.rect(4, 36, 37, 1, 'j');
  g.frect(4 * S, 36 * S, 37 * S, 1, 'X');
}

function dermaga(g: Grid) {
  const S = g.S;
  g.rect(90, GROUND, 30, SCENE_H - GROUND, 'U');
  for (let y = GROUND * S + 1; y < SCENE_H * S; y += 3)
    for (let x = 90 * S + ((y * 5) % 9); x < SCENE_W * S; x += 9) g.frect(x, y, 4, 1, 'u');
  g.rect(84, GROUND - 1, 24, 2, 'j');
  g.frect(84 * S, (GROUND - 1) * S, 24 * S, 1, 'X');
  for (let x = 84 * S; x < 108 * S; x += 5) g.frect(x, (GROUND - 1) * S, 1, 2 * S, 'x');
  for (const x of [88, 95, 102]) g.rect(x, GROUND + 1, 1, 5, 'F');
  g.rect(107, 42, 10, 2, 'F');
  g.rect(108, 44, 8, 1, 'F');
  g.frect(107 * S, 42 * S, 10 * S, 1, 'x');
  g.rect(111, 29, 1, 13, 'K');
  for (let i = 0; i < 11 * S; i++) g.frect(112 * S, 30 * S + i, Math.max(1, Math.floor((i + 4) / 2)), 1, 'W');
  for (let i = 0; i < 11 * S; i++) g.fset(112 * S, 30 * S + i, 'G');
}

/** Kincir angin Nenek Poros di kiri, baling-balingnya diagonal. */
function kincir(g: Grid) {
  const S = g.S;
  for (let y = 20 * S; y < GROUND * S; y++) {
    const half = Math.round((3 + (y / S - 20) / 5) * S);
    g.frect(24 * S - half, y, 2 * half, 1, Math.floor(y / 3) % 3 === 0 ? 'X' : 'W');
    g.fset(24 * S - half, y, 'X');
    g.fset(24 * S - half + 1, y, 'X');
    g.fset(24 * S + half - 1, y, 'G');
  }
  g.rect(22, 32, 4, 6, 'F');
  g.frect(22 * S + 1, 32 * S + 1, 4 * S - 2, 6 * S - 1, 'd');
  const hub = { x: 24, y: 18 };
  for (const [dx, dy] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {
    g.line(hub.x, hub.y, hub.x + dx * 12, hub.y + dy * 12, 'F');
    g.line(hub.x + dx * 4, hub.y + dy * 3, hub.x + dx * 12, hub.y + dy * 11, 'W');
  }
  g.disc(hub.x, hub.y, 1, 'K');
}

function panggung(g: Grid) {
  const S = g.S;
  for (let d = 0; d < 16 * S; d++) {
    for (let x = 64 * S - d; x <= 64 * S + d; x++) {
      const y = 12 * S + d;
      if ((x + y) % 2 === 0 && SKY.has(g.fget(x, y) ?? '')) g.fset(x, y, 'L');
    }
  }
  g.rect(40, 33, 49, 1, 'X');
  g.rect(40, 34, 49, 4, 'P');
  g.frect(40 * S, 34 * S, 49 * S, 1, 'A');
  for (let x = 42; x < 88; x += 6) g.rect(x, 35, 3, 1, 'A');
  g.rect(44, 24, 41, 2, 'A');
  g.rect(44, 26, 4, 7, 'A');
  g.rect(81, 26, 4, 7, 'A');
  g.frect(44 * S, 24 * S, 41 * S, 1, 'O');
  for (let x = 43 * S; x < 87 * S; x += 5) {
    const c = Math.floor(x / 5) % 2 ? 'y' : 'u';
    g.frect(x, 23 * S, 2, 2, c);
    g.fset(x, 23 * S, 'Y');
  }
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

/** Lapisan latar dari jauh ke dekat: langit, gunung, deretan pohon, bukit, rumput. Koordinat kasar. */
function backdrop(g: Grid, groundY: number, moon: { x: number; y: number; r: number }, path: { cx: number; spread: number } | null) {
  const S = g.S;
  const G = groundY * S;
  sky(g, G, { x: moon.x * S, y: moon.y * S, r: moon.r * S });
  mountains(g, G);
  treeline(g, G);
  hills(g, G);
  ground(g, G, path ? { cx: path.cx * S, spread: path.spread } : null);
}

/**
 * Adegan satu dunia sebagai baris karakter halus (SCENE_W*SCALE x SCENE_H*SCALE, lihat scenePalette).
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
  canopy(g, 0, g.h + 2, 4 * g.S, FRONT);
  if (!p.water) canopy(g, g.w - 2, g.h + 4, 5 * g.S, FRONT);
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

/** Layar awal: panorama Kampung Matriks yang lebih lebar dan tinggi (petak kasar; dilukis SCALE kali lebih halus). */
export const TITLE_W = 240;
export const TITLE_H = 112;
export const TITLE_GROUND = 92;
export const TITLE_TOWER_X = 120;
/** Baris lampu menara di layar awal, dari bawah ke atas (petak kasar). */
export const TITLE_LAMP_Y = [80, 74, 68, 62, 56, 50, 44] as const;

export function paintTitle(lampsLit: number, total: number = TITLE_LAMP_Y.length): string[] {
  const G = TITLE_GROUND;
  const T = TITLE_TOWER_X;
  const g = canvas(TITLE_W, TITLE_H);
  const S = g.S;
  backdrop(g, G, { x: 198, y: 22, r: 6 }, { cx: T, spread: 1.4 });

  const on = (n: number) => lampsLit >= n;
  const cottage = (x: number, w: number, h: number, c: WallSet, lit: boolean[]) => {
    wall(g, x, G - h, w, h, c);
    roof(g, x - 2, G - h - 1, w + 4, 1);
    lit.forEach((o, i) => windowAt(g, x + 3 + i * 6, G - h + 4, 3, 3, o));
    door(g, x + Math.floor(w / 2) - 2, G - 8, 5, 8);
  };
  tree(g, 4, G, 6);
  tree(g, 28, G, 5);
  tree(g, 70, G, 5);
  tree(g, 169, G, 4);
  tree(g, 236, G, 6);
  cottage(8, 14, 10, WALL_B, [on(1)]);
  cottage(36, 26, 14, WALL_A, [on(1), on(2), on(3), on(4)]);
  cottage(80, 16, 11, WALL_B, [on(2), on(5)]);
  cottage(144, 18, 12, WALL_B, [on(3), on(6)]);
  cottage(178, 28, 15, WALL_A, [on(4), on(5), on(6), on(7)]);
  cottage(214, 16, 10, WALL_B, [on(7)]);

  // Menara Grid di tengah: satu lampu per dunia, puncak menyala saat semua selesai.
  const tx = T - 9;
  stones(g, tx, 44, 18, G - 44);
  g.rect(tx - 3, 41, 24, 3, 'T');
  g.frect((tx - 3) * S, 41 * S, 24 * S, 1, 'z');
  g.frect((tx - 3) * S, 44 * S - 1, 24 * S, 1, '+');
  for (let x = (tx - 3) * S + 2; x < (tx + 21) * S; x += 4) g.frect(x, 44 * S, 1, 2, '+');
  const allLit = lampsLit >= total;
  g.rect(tx + 3, 31, 12, 10, 'F');
  windowAt(g, tx + 4, 32, 10, 8, allLit);
  roof(g, tx + 1, 30, 16, 1);
  TITLE_LAMP_Y.slice(0, total).forEach((y, i) => {
    g.frect((T - 3) * S, (y - 1) * S, 6 * S, 5 * S, 'd');
    g.frect((T - 3) * S + 1, (y - 1) * S + 1, 6 * S - 2, 5 * S - 2, 'F');
    g.frect((T - 2) * S, y * S, 4 * S, 3 * S, i < lampsLit ? 'y' : 'n');
    if (i < lampsLit) {
      g.fset((T + 2) * S - 1, y * S, 'Y');
      g.fset((T + 2) * S - 2, y * S, 'Y');
      g.frect((T - 2) * S, (y + 3) * S - 1, 4 * S, 1, 'O');
    }
  });
  door(g, T - 3, G - 8, 6, 8);
  if (allLit) beams(g, T, 36, 60, 9);

  canopy(g, 4, g.h + 4, 8 * S, FRONT);
  canopy(g, g.w - 6, g.h + 6, 9 * S, FRONT);
  return g.rows();
}
