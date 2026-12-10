import { describe, expect, it } from 'vitest';
import {
  GROUND,
  SCENE_H,
  SCENE_PALETTE,
  SCENE_W,
  VILLAGE_LAMP_Y,
  WINDOW_X,
  paintVillage,
  paintWorld,
  shade,
  toRuns,
  type SceneKind,
} from './scene';

const KINDS: SceneKind[] = ['pasar', 'gudang', 'warung', 'kebun', 'dermaga', 'kincir', 'panggung'];
const at = (rows: string[], x: number, y: number) => rows[y][x];

describe('paintWorld', () => {
  it.each(KINDS)('%s: ukuran tetap dan semua karakter punya warna', (kind) => {
    const rows = paintWorld(kind, [true, false, true], false);
    expect(rows).toHaveLength(SCENE_H);
    for (const r of rows) expect(r).toHaveLength(SCENE_W);
    const palette: Record<string, string> = { ...SCENE_PALETTE, w: '#000000', v: '#000000' };
    for (const ch of new Set(rows.join(''))) expect(palette[ch], `karakter ${ch}`).toBeDefined();
  });

  it('jendela menyala hanya untuk level yang selesai', () => {
    const rows = paintWorld('pasar', [true, false], false);
    expect(at(rows, WINDOW_X[0] + 2, 31)).toBe('y');
    expect(at(rows, WINDOW_X[1] + 2, 31)).toBe('n');
    // Jendela ketiga tidak digambar bila dunia hanya punya dua level.
    expect(at(rows, WINDOW_X[2] + 2, 31)).not.toBe('n');
  });

  it('lampu menara menyala dan memancarkan sorot cahaya bila dunia selesai', () => {
    const off = paintWorld('gudang', [true, true, true], false);
    const on = paintWorld('gudang', [true, true, true], true);
    expect(at(off, 105, 8)).toBe('n');
    expect(at(on, 105, 8)).toBe('y');
    expect(on.join('').includes('L')).toBe(true);
    expect(off.join('').includes('L')).toBe(false);
  });

  it('tanah dimulai di baris GROUND', () => {
    const rows = paintWorld('kincir', [], false);
    expect(at(rows, 2, GROUND)).toBe('G');
  });
});

describe('paintVillage', () => {
  it('menyalakan lampu menara sesuai jumlah dunia selesai, dari bawah', () => {
    const rows = paintVillage(3);
    const lit = VILLAGE_LAMP_Y.map((y) => at(rows, 60, y));
    expect(lit).toEqual(['y', 'y', 'y', 'n', 'n', 'n', 'n']);
    expect(at(rows, 60, 4)).toBe('n');
  });

  it('puncak menara menyala saat ketujuh lampu menyala', () => {
    expect(at(paintVillage(7), 60, 4)).toBe('y');
  });
});

describe('toRuns dan shade', () => {
  it('menggabungkan piksel sewarna yang berurutan', () => {
    expect(toRuns(['aab.'], { a: '#111111', b: '#222222' })).toEqual([
      { x: 0, y: 0, w: 2, c: '#111111' },
      { x: 2, y: 0, w: 1, c: '#222222' },
    ]);
  });
  it('menggelapkan warna', () => {
    expect(shade('#ffffff', 0.5)).toBe('#808080');
  });
});

import { TITLE_GROUND, TITLE_H, TITLE_LAMP_Y, TITLE_TOWER_X, TITLE_W, paintTitle, withSky } from './scene';

describe('withSky', () => {
  it('menambah baris langit di atas tanpa mengubah adegan', () => {
    const rows = paintWorld('pasar', [], false);
    const out = withSky(rows, 10);
    expect(out).toHaveLength(rows.length + 10);
    expect(out.slice(10)).toEqual(rows);
    expect(out[0]).toHaveLength(SCENE_W);
  });
});

describe('paintTitle', () => {
  it('berukuran tetap, semua karakter berwarna, dan tanah di TITLE_GROUND', () => {
    const rows = paintTitle(0);
    expect(rows).toHaveLength(TITLE_H);
    for (const r of rows) expect(r).toHaveLength(TITLE_W);
    const palette: Record<string, string> = { ...SCENE_PALETTE, w: '#000000', v: '#000000' };
    for (const ch of new Set(rows.join(''))) expect(palette[ch], `karakter ${ch}`).toBeDefined();
    expect(rows[TITLE_GROUND][2]).toBe('G');
  });
  it('menyalakan lampu menara sesuai jumlah dunia selesai', () => {
    const rows = paintTitle(2);
    expect(TITLE_LAMP_Y.map((y) => rows[y + 1][TITLE_TOWER_X])).toEqual(['y', 'y', 'n', 'n', 'n', 'n', 'n']);
    expect(paintTitle(7).join('').includes('L')).toBe(true);
  });
});
