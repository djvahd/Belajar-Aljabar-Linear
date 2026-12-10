import { makeGrid } from './pixel';

/** Tempat tiap dunia di Kampung Matriks. */
export type SceneKind = 'pasar' | 'gudang' | 'warung' | 'kebun' | 'dermaga' | 'kincir' | 'panggung';

export const SCENE_W = 120;
export const SCENE_H = 48;
export const GROUND = 38;

/** Jendela rumah warga: satu per level, kiri ke kanan. */
export const WINDOW_X = [47, 54, 70, 77] as const;
const WINDOW_Y = 29;

/** Warna tetap adegan. 'w' dan 'v' (dinding dan bayangannya) diisi per dunia. */
export const SCENE_PALETTE: Record<string, string> = {
  a: '#0f1433', b: '#181c45', c: '#262456', e: '#3d3066',
  s: '#a8b0d8', S: '#fff6c8', m: '#f4e9b8', M: '#d8cc98', L: '#ffe9a0',
  h: '#25244f', H: '#1d3440',
  G: '#4aa04f', g: '#2e6b3a', D: '#6b4a2e', q: '#6fcf5a',
  r: '#b8403a', R: '#d4574a', k: '#5b5b70', z: '#9aa0b8',
  F: '#4a2f20', d: '#2a1a12', y: '#ffd54a', Y: '#fff3b0', n: '#1a1830',
  K: '#2a2a3a', t: '#4d5478', T: '#6b739c',
  A: '#d9453d', W: '#f2ece0', O: '#ff9a3d', j: '#a8743c',
  x: '#9a7344', X: '#c9a36a', P: '#7a2638', U: '#1f4f7a', u: '#5d9ad0',
  l: '#2f8f4e',
};

const SKY = new Set(['a', 'b', 'c', 'e', 's']);

type Grid = ReturnType<typeof canvas>;

function canvas() {
  const g = makeGrid(SCENE_W, SCENE_H);
  const set = (x: number, y: number, ch: string) => {
    if (x >= 0 && x < SCENE_W && y >= 0 && y < SCENE_H) g.cells[y][x] = ch;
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
  return { ...g, set, get, line, disc };
}

/** Angka acak yang selalu sama, supaya adegan identik di server dan browser. */
function rng(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1103515245 + 12345) % 2147483648;
    return s / 2147483648;
  };
}

function sky(g: Grid) {
  const bands: Array<[string, number, number]> = [['a', 0, 12], ['b', 12, 22], ['c', 22, 30], ['e', 30, GROUND]];
  for (const [ch, y0, y1] of bands) g.rect(0, y0, SCENE_W, y1 - y0, ch);
  // Peralihan warna berpola papan catur, khas pixel art.
  for (let i = 1; i < bands.length; i++) {
    const y = bands[i][1];
    for (let x = 0; x < SCENE_W; x++) if ((x + y) % 2 === 0) g.set(x, y - 1, bands[i][0]);
  }
  const r = rng(7);
  for (let i = 0; i < 34; i++) g.set(Math.floor(r() * SCENE_W), Math.floor(r() * 24), r() > 0.8 ? 'S' : 's');
  g.disc(86, 8, 4, 'm');
  g.set(85, 7, 'M');
  g.set(87, 10, 'M');
  g.set(88, 6, 'M');
}

function hills(g: Grid) {
  for (let x = 0; x < SCENE_W; x++) {
    const far = 29 + Math.round(2.5 * Math.sin(x / 11) + 1.5 * Math.sin(x / 5.3));
    g.rect(x, far, 1, GROUND - far, 'h');
  }
  for (let x = 0; x < SCENE_W; x++) {
    const near = 33 + Math.round(2 * Math.sin(x / 7 + 1) + Math.sin(x / 3.1));
    g.rect(x, near, 1, GROUND - near, 'H');
  }
}

function ground(g: Grid, path = true) {
  g.rect(0, GROUND, SCENE_W, 1, 'G');
  g.rect(0, GROUND + 1, SCENE_W, SCENE_H - GROUND - 1, 'g');
  const r = rng(3);
  for (let i = 0; i < 40; i++) g.set(Math.floor(r() * SCENE_W), GROUND + 2 + Math.floor(r() * 8), 'G');
  if (path) {
    for (let y = GROUND + 1; y < SCENE_H; y++) {
      const w = 6 + (y - GROUND);
      g.rect(64 - Math.floor(w / 2), y, w, 1, 'D');
    }
  }
}

/** Rumah warga: dinding, atap bertingkat, cerobong, jendela per level, pintu. */
function house(g: Grid, lit: boolean[], planks = false) {
  g.rect(74, 13, 4, 8, 'k');
  g.set(76, 11, 'z');
  g.set(77, 9, 'z');
  g.set(76, 7, 'z');
  g.rect(44, 26, 41, 12, 'w');
  for (let x = 44; x < 85; x++) g.set(x, 26, 'v');
  if (planks) for (let x = 46; x < 85; x += 4) g.rect(x, 27, 1, 11, 'v');
  for (let i = 0; ; i++) {
    const w = 45 - 4 * i;
    if (w < 6) break;
    g.rect(42 + 2 * i, 25 - i, w, 1, i % 2 ? 'r' : 'R');
  }
  lit.forEach((on, i) => {
    const x = WINDOW_X[i];
    g.rect(x - 1, WINDOW_Y - 1, 6, 6, 'F');
    g.rect(x, WINDOW_Y, 4, 4, on ? 'y' : 'n');
    if (on) {
      g.set(x, WINDOW_Y, 'Y');
      g.set(x + 1, WINDOW_Y, 'Y');
    }
  });
  g.rect(61, 30, 7, 8, 'F');
  g.rect(62, 31, 5, 7, 'd');
  g.set(65, 34, 'y');
}

/** Sorot cahaya dari lampu menara, hanya digambar di atas langit. */
function beams(g: Grid, cx: number, cy: number, reach: number) {
  for (let d = 1; d <= reach; d++) {
    const spread = Math.floor(d / 3);
    for (let y = cy - spread; y <= cy + 1 + spread; y++) {
      for (const x of [cx - 3 - d, cx + 3 + d]) {
        if ((x + y) % 2 === 0 && SKY.has(g.get(x, y) ?? '')) g.set(x, y, 'L');
      }
    }
  }
}

/** Menara Grid di kanan adegan dunia. Lampunya menyala bila dunia selesai. */
function tower(g: Grid, lit: boolean) {
  g.rect(100, 14, 11, 24, 't');
  for (let y = 15; y < GROUND; y += 3) for (let x = 100 + (y % 2) * 2; x < 111; x += 4) g.set(x, y, 'T');
  g.rect(98, 12, 15, 2, 'T');
  g.rect(102, 6, 7, 6, 'F');
  g.rect(103, 7, 5, 4, lit ? 'y' : 'n');
  for (let i = 0; i < 4; i++) g.rect(101 + i, 5 - i, 9 - 2 * i, 1, 'r');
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
  for (const x of [26, 31]) {
    g.rect(x, 34, 5, 4, 'x');
    g.rect(x, 34, 5, 1, 'X');
    g.set(x + 1, 33, 'O');
    g.set(x + 3, 33, 'q');
  }
}

/** Rak gudang berisi kotak bertangga: bentuk eselon baris. */
function gudang(g: Grid) {
  g.rect(86, 24, 1, 14, 'K');
  g.rect(98, 24, 1, 14, 'K');
  for (let row = 0; row < 3; row++) {
    const y = 25 + row * 4;
    g.rect(86, y + 3, 13, 1, 'F');
    for (let col = row; col < 3; col++) {
      g.rect(87 + col * 4, y, 3, 3, 'x');
      g.set(87 + col * 4, y, 'X');
    }
  }
  for (const x of [30, 34]) {
    g.rect(x, 34, 4, 4, 'x');
    g.rect(x, 34, 4, 1, 'X');
  }
  g.rect(32, 30, 4, 4, 'x');
  g.rect(32, 30, 4, 1, 'X');
}

function warung(g: Grid) {
  g.rect(54, 20, 21, 4, 'j');
  for (let x = 56; x < 73; x++) if (x % 3 !== 0) g.set(x, 21, 'W');
  for (let x = 57; x < 70; x++) if (x % 4 !== 1) g.set(x, 22, 'W');
  g.rect(32, 33, 9, 1, 'T');
  g.rect(33, 34, 7, 3, 'K');
  g.rect(34, 37, 1, 1, 'O');
  g.rect(36, 37, 2, 1, 'y');
  g.set(36, 31, 'z');
  g.set(37, 29, 'z');
  g.set(35, 27, 'z');
  g.set(37, 25, 'z');
}

/** Petak kebun yang diukur Pak Ukur, dengan pagar kayu. */
function kebun(g: Grid) {
  for (let i = 0; i < 6; i++) {
    const x = 6 + (i % 3) * 11;
    const y = GROUND + 2 + Math.floor(i / 3) * 4;
    g.rect(x, y, 9, 3, 'D');
    for (let k = x + 1; k < x + 9; k += 2) g.set(k, y + (k % 4 === 1 ? 0 : 1), 'q');
  }
  for (let x = 4; x <= 40; x += 4) g.rect(x, 33, 1, 5, 'F');
  g.rect(4, 34, 37, 1, 'j');
  g.rect(4, 36, 37, 1, 'j');
}

function dermaga(g: Grid) {
  g.rect(90, GROUND, 30, SCENE_H - GROUND, 'U');
  for (let y = GROUND + 1; y < SCENE_H; y += 2) for (let x = 90 + ((y * 3) % 6); x < SCENE_W; x += 6) g.rect(x, y, 3, 1, 'u');
  g.rect(84, GROUND - 1, 24, 2, 'j');
  for (const x of [88, 95, 102]) g.rect(x, GROUND + 1, 1, 5, 'F');
  g.rect(107, 42, 10, 2, 'F');
  g.rect(108, 44, 8, 1, 'F');
  g.rect(111, 29, 1, 13, 'K');
  for (let i = 0; i < 11; i++) g.rect(112, 30 + i, Math.max(1, Math.floor((i + 2) / 2)), 1, 'W');
}

/** Kincir angin Nenek Poros di kiri, baling-balingnya diagonal. */
function kincir(g: Grid) {
  for (let y = 20; y < GROUND; y++) {
    const half = 3 + Math.floor((y - 20) / 5);
    g.rect(24 - half, y, 2 * half, 1, y % 4 === 0 ? 'X' : 'W');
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
  g.rect(40, 33, 49, 1, 'F');
  g.rect(40, 34, 49, 4, 'P');
  for (let x = 42; x < 88; x += 6) g.rect(x, 35, 3, 1, 'A');
  g.rect(44, 24, 41, 2, 'A');
  g.rect(44, 26, 4, 7, 'A');
  g.rect(81, 26, 4, 7, 'A');
  for (let x = 43; x < 87; x += 3) g.set(x, 23, x % 2 ? 'y' : 'u');
}

const PROPS: Record<SceneKind, { back?: (g: Grid) => void; front?: (g: Grid) => void; planks?: boolean; path?: boolean }> = {
  pasar: { front: pasar },
  gudang: { front: gudang, planks: true },
  warung: { front: warung },
  kebun: { front: kebun, path: false },
  dermaga: { back: dermaga },
  kincir: { back: kincir },
  panggung: { front: panggung },
};

/**
 * Adegan satu dunia sebagai baris karakter (lihat SCENE_PALETTE).
 * lit[i] menyalakan jendela level ke-i; towerLit menyalakan lampu menara.
 */
export function paintWorld(kind: SceneKind, lit: boolean[], towerLit: boolean): string[] {
  const g = canvas();
  const p = PROPS[kind];
  sky(g);
  hills(g);
  ground(g, p.path !== false);
  p.back?.(g);
  house(g, lit.slice(0, WINDOW_X.length), p.planks);
  tower(g, towerLit);
  p.front?.(g);
  return g.rows();
}

/** Lampu desa di beranda: menara besar di tengah dengan satu lampu per dunia. */
export const VILLAGE_LAMP_Y = [32, 29, 26, 23, 20, 17, 14] as const;

export function paintVillage(lampsLit: number, total: number = VILLAGE_LAMP_Y.length): string[] {
  const g = canvas();
  sky(g);
  hills(g);
  ground(g, false);
  for (let y = GROUND + 1; y < SCENE_H; y++) {
    const w = 4 + (y - GROUND);
    g.rect(60 - Math.floor(w / 2), y, w, 1, 'D');
  }
  const cottage = (x: number, w: number, h: number, wall: string, on: boolean[]) => {
    g.rect(x, GROUND - h, w, h, wall);
    for (let i = 0; ; i++) {
      const rw = w + 2 - 2 * i;
      if (rw < 3) break;
      g.rect(x - 1 + i, GROUND - h - 1 - i, rw, 1, i % 2 ? 'r' : 'R');
    }
    on.forEach((o, i) => g.rect(x + 2 + i * 5, GROUND - h + 2, 3, 3, o ? 'y' : 'n'));
    g.rect(x + Math.floor(w / 2) - 1, GROUND - 4, 3, 4, 'd');
  };
  cottage(6, 18, 9, 'w', [lampsLit >= 1, lampsLit >= 2, lampsLit >= 3]);
  cottage(30, 12, 7, 'v', [lampsLit >= 4, lampsLit >= 5]);
  cottage(80, 14, 8, 'v', [lampsLit >= 6, lampsLit >= 7]);
  cottage(100, 16, 10, 'w', [lampsLit >= 2, lampsLit >= 5, lampsLit >= 7]);
  // Menara Grid
  g.rect(54, 10, 13, 28, 't');
  for (let y = 11; y < GROUND; y += 3) for (let x = 54 + (y % 2) * 2; x < 67; x += 4) g.set(x, y, 'T');
  g.rect(52, 8, 17, 2, 'T');
  g.rect(56, 2, 9, 6, 'F');
  const allLit = lampsLit >= total;
  g.rect(57, 3, 7, 4, allLit ? 'y' : 'n');
  for (let i = 0; i < 3; i++) g.rect(55 + i, 1 - i, 11 - 2 * i, 1, 'r');
  VILLAGE_LAMP_Y.slice(0, total).forEach((y, i) => {
    g.rect(58, y - 1, 5, 4, 'F');
    g.rect(59, y, 3, 2, i < lampsLit ? 'y' : 'n');
  });
  g.rect(59, 34, 3, 4, 'd');
  if (allLit) beams(g, 60, 4, 30);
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
  const ch = (v: number) => Math.round(v * f).toString(16).padStart(2, '0');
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
  const W = TITLE_W;
  const H = TITLE_H;
  const G = TITLE_GROUND;
  const base = makeGrid(W, H);
  const set = (x: number, y: number, ch: string) => {
    if (x >= 0 && x < W && y >= 0 && y < H) base.cells[y][x] = ch;
  };
  const get = (x: number, y: number) => base.cells[y]?.[x];
  const rect = base.rect;

  // Langit berlapis dengan peralihan papan catur.
  const bands: Array<[string, number]> = [['a', 0], ['b', 30], ['c', 56], ['e', 74]];
  bands.forEach(([ch, y0], i) => rect(0, y0, W, (bands[i + 1]?.[1] ?? G) - y0, ch));
  for (let i = 1; i < bands.length; i++) {
    const y = bands[i][1];
    for (let x = 0; x < W; x++) if ((x + y) % 2 === 0) set(x, y - 1, bands[i][0]);
  }
  const r = rng(5);
  for (let i = 0; i < 90; i++) set(Math.floor(r() * W), Math.floor(r() * 64), r() > 0.85 ? 'S' : 's');
  for (let y = -6; y <= 6; y++) for (let x = -6; x <= 6; x++) if (x * x + y * y <= 42) set(162 + x, 22 + y, 'm');
  set(160, 20, 'M');
  set(164, 25, 'M');
  set(165, 19, 'M');

  for (let x = 0; x < W; x++) {
    const far = 76 + Math.round(4 * Math.sin(x / 17) + 2 * Math.sin(x / 7.3));
    rect(x, far, 1, G - far, 'h');
    const near = 83 + Math.round(3 * Math.sin(x / 11 + 1) + 1.5 * Math.sin(x / 4.1));
    rect(x, near, 1, G - near, 'H');
  }
  rect(0, G, W, 1, 'G');
  rect(0, G + 1, W, H - G - 1, 'g');
  for (let i = 0; i < 70; i++) set(Math.floor(r() * W), G + 2 + Math.floor(r() * 18), 'G');
  for (let y = G + 1; y < H; y++) {
    const w = 6 + Math.floor((y - G) * 1.4);
    rect(TITLE_TOWER_X - Math.floor(w / 2), y, w, 1, 'D');
  }

  const cottage = (x: number, w: number, h: number, wall: string, on: boolean[]) => {
    rect(x, G - h, w, h, wall);
    rect(x, G - h, w, 1, 'v');
    for (let i = 0; ; i++) {
      const rw = w + 4 - 2 * i;
      if (rw < 3) break;
      rect(x - 2 + i, G - h - 1 - i, rw, 1, i % 2 ? 'r' : 'R');
    }
    on.forEach((o, i) => {
      const wx = x + 3 + i * 6;
      rect(wx - 1, G - h + 3, 5, 5, 'F');
      rect(wx, G - h + 4, 3, 3, o ? 'y' : 'n');
      if (o) set(wx, G - h + 4, 'Y');
    });
    rect(x + Math.floor(w / 2) - 2, G - 7, 4, 7, 'F');
    rect(x + Math.floor(w / 2) - 1, G - 6, 2, 6, 'd');
  };
  const tree = (x: number, h: number) => {
    rect(x + 2, G - 4, 2, 4, 'j');
    for (let i = 0; i < h; i++) rect(x + Math.abs(i - Math.floor(h / 2)) - 1, G - 4 - h + i, 8 - 2 * Math.abs(i - Math.floor(h / 2)) + 2, 1, 'l');
  };
  const on = (n: number) => lampsLit >= n;
  tree(4, 8);
  cottage(16, 26, 14, 'w', [on(1), on(2), on(3), on(4)]);
  tree(48, 6);
  cottage(60, 16, 11, 'v', [on(2), on(5)]);
  cottage(124, 18, 12, 'v', [on(3), on(6)]);
  tree(146, 7);
  cottage(158, 28, 15, 'w', [on(4), on(5), on(6), on(7)]);
  tree(190, 6);

  // Menara Grid di tengah: satu lampu per dunia, puncak menyala saat semua selesai.
  const tx = TITLE_TOWER_X - 9;
  rect(tx, 44, 18, G - 44, 't');
  for (let y = 46; y < G; y += 3) for (let x = tx + (y % 2) * 2; x < tx + 18; x += 4) set(x, y, 'T');
  rect(tx - 3, 41, 24, 3, 'T');
  rect(tx + 3, 31, 12, 10, 'F');
  const allLit = lampsLit >= total;
  rect(tx + 4, 32, 10, 8, allLit ? 'y' : 'n');
  for (let i = 0; i < 6; i++) rect(tx + 1 + i, 30 - i, 16 - 2 * i, 1, i % 2 ? 'r' : 'R');
  TITLE_LAMP_Y.slice(0, total).forEach((y, i) => {
    rect(TITLE_TOWER_X - 3, y - 1, 6, 5, 'F');
    rect(TITLE_TOWER_X - 2, y, 4, 3, i < lampsLit ? 'y' : 'n');
  });
  rect(TITLE_TOWER_X - 3, G - 7, 6, 7, 'd');
  if (allLit) {
    for (let d = 1; d <= 60; d++) {
      const spread = Math.floor(d / 3);
      for (let y = 36 - spread; y <= 37 + spread; y++) {
        for (const x of [tx - d, tx + 18 + d]) {
          const ch = get(x, y);
          if ((x + y) % 2 === 0 && ch && ['a', 'b', 'c', 'e', 's'].includes(ch)) set(x, y, 'L');
        }
      }
    }
  }
  return base.rows();
}
