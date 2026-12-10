import { describe, expect, it } from 'vitest';
import {
  GROUND,
  SCALE,
  SCENE_H,
  SCENE_W,
  TITLE_GROUND,
  TITLE_H,
  TITLE_LAMP_Y,
  TITLE_TOWER_X,
  TITLE_W,
  TOWER_LAMP,
  WINDOW_X,
  WINDOW_Y,
  paintTitle,
  paintWorld,
  scenePalette,
  shade,
  toRuns,
  withSky,
  type SceneKind,
} from './scene';

const KINDS: SceneKind[] = ['pasar', 'gudang', 'warung', 'kebun', 'dermaga', 'kincir', 'panggung'];
const S = SCALE;
const at = (rows: string[], x: number, y: number) => rows[y][x];
/** Satu piksel di dalam kaca jendela kasar (x, y), menjauhi kusen dan kilau. */
const glass = (rows: string[], x: number, y: number) => at(rows, x * S + 1, y * S + 5);

describe('paintWorld', () => {
  it.each(KINDS)('%s: ukuran halus tetap dan semua karakter punya warna', (kind) => {
    const rows = paintWorld(kind, [true, false, true], false);
    expect(rows).toHaveLength(SCENE_H * S);
    for (const r of rows) expect(r).toHaveLength(SCENE_W * S);
    const palette = scenePalette('#808080');
    for (const ch of new Set(rows.join(''))) expect(palette[ch], `karakter ${ch}`).toBeDefined();
  });

  it('jendela menyala hanya untuk level yang selesai', () => {
    const rows = paintWorld('pasar', [true, false], false);
    expect(glass(rows, WINDOW_X[0], WINDOW_Y)).toBe('y');
    expect(glass(rows, WINDOW_X[1], WINDOW_Y)).toBe('n');
    // Jendela ketiga tidak digambar bila dunia hanya punya dua level.
    expect(glass(rows, WINDOW_X[2], WINDOW_Y)).not.toBe('n');
  });

  it('lampu menara menyala dan memancarkan sorot cahaya bila dunia selesai', () => {
    const off = paintWorld('gudang', [true, true, true], false);
    const on = paintWorld('gudang', [true, true, true], true);
    expect(glass(off, TOWER_LAMP.x, TOWER_LAMP.y)).toBe('n');
    expect(glass(on, TOWER_LAMP.x, TOWER_LAMP.y)).toBe('y');
    expect(on.join('').includes('L')).toBe(true);
    expect(off.join('').includes('L')).toBe(false);
  });

  it('tanah dimulai di baris GROUND', () => {
    const rows = paintWorld('kincir', [], false);
    expect(at(rows, 2 * S, GROUND * S)).toBe('G');
  });
});

describe('toRuns dan shade', () => {
  it('menggabungkan piksel sewarna yang berurutan', () => {
    expect(toRuns(['aab.'], { a: '#111111', b: '#222222' })).toEqual([
      { x: 0, y: 0, w: 2, c: '#111111' },
      { x: 2, y: 0, w: 1, c: '#222222' },
    ]);
  });
  it('menggelapkan dan menerangkan warna tanpa melewati batas', () => {
    expect(shade('#ffffff', 0.5)).toBe('#808080');
    expect(shade('#f0f0f0', 1.5)).toBe('#ffffff');
  });
});

describe('withSky', () => {
  it('menambah baris langit di atas tanpa mengubah adegan', () => {
    const rows = paintWorld('pasar', [], false);
    const out = withSky(rows, 10);
    expect(out).toHaveLength(rows.length + 10);
    expect(out.slice(10)).toEqual(rows);
    expect(out[0]).toHaveLength(rows[0].length);
  });
});

describe('paintTitle', () => {
  it('berukuran tetap, semua karakter berwarna, dan tanah di TITLE_GROUND', () => {
    const rows = paintTitle(0);
    expect(rows).toHaveLength(TITLE_H * S);
    for (const r of rows) expect(r).toHaveLength(TITLE_W * S);
    const palette = scenePalette('#808080');
    for (const ch of new Set(rows.join(''))) expect(palette[ch], `karakter ${ch}`).toBeDefined();
    expect(rows[TITLE_GROUND * S][4]).toBe('G');
  });
  it('menyalakan lampu menara sesuai jumlah dunia selesai', () => {
    const rows = paintTitle(2);
    expect(TITLE_LAMP_Y.map((y) => rows[y * S + 3][TITLE_TOWER_X * S - 2])).toEqual(['y', 'y', 'n', 'n', 'n', 'n', 'n']);
    expect(paintTitle(7).join('').includes('L')).toBe(true);
  });
});
