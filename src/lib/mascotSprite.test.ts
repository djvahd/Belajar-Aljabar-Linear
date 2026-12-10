import { describe, expect, it } from 'vitest';
import { BODY_ROWS, CANVAS, EAR_R_PX, HEAD, HEAD_AT, HEAD_PX, HEAD_ROWS, MOODS, PALETTE, SCENE_PX, TAIL_ROWS } from './mascotSprite';

describe('sprite maskot', () => {
  it('kepala muat di kanvas, badan dan ekor selebar kanvas', () => {
    expect(HEAD_ROWS).toHaveLength(HEAD.h);
    expect(HEAD_ROWS.every((r) => r.length === HEAD.w)).toBe(true);
    expect(HEAD_AT.x + HEAD.w).toBeLessThanOrEqual(CANVAS.w);
    expect(HEAD_AT.y + HEAD.h).toBeLessThanOrEqual(CANVAS.h);
    expect(BODY_ROWS).toHaveLength(CANVAS.h);
    expect(BODY_ROWS.every((r) => r.length === CANVAS.w)).toBe(true);
    expect(TAIL_ROWS.every((r) => r.length === CANVAS.w)).toBe(true);
  });

  it('semua karakter punya warna di palet', () => {
    const used = new Set([...HEAD_ROWS, ...BODY_ROWS, ...TAIL_ROWS].join('').replaceAll('.', ''));
    for (const ch of used) expect(PALETTE[ch], `karakter ${ch}`).toBeDefined();
  });

  it('telinga kanan dipisah dari kepala tanpa ada piksel yang hilang', () => {
    const total = HEAD_ROWS.join('').replaceAll('.', '').length;
    expect(HEAD_PX.length + EAR_R_PX.length).toBe(total);
    expect(EAR_R_PX.length).toBeGreaterThan(0);
  });

  it('Vektor di adegan berwarna jadi dan muat di kanvas', () => {
    expect(SCENE_PX.length).toBeGreaterThan(100);
    for (const p of SCENE_PX) {
      expect(p.c).toMatch(/^#[0-9a-f]{6}$/i);
      expect(p.x >= 0 && p.x < CANVAS.w && p.y >= 0 && p.y < CANVAS.h).toBe(true);
    }
  });

  it('piksel ekspresi tetap di dalam kepala dan warnanya ada di palet', () => {
    for (const [mood, parts] of Object.entries(MOODS)) {
      for (const p of [...parts.open, ...parts.shut, ...parts.mouth, ...parts.extra]) {
        expect(p.x >= 0 && p.x < HEAD.w && p.y >= 0 && p.y < HEAD.h, `${mood} (${p.x},${p.y})`).toBe(true);
        expect(PALETTE[p.c], `${mood} warna ${p.c}`).toBeDefined();
      }
    }
  });
});

describe('Vektor kecil untuk adegan', () => {
  it('semua baris 16 kolom dan 15 baris, warnanya dari palet', async () => {
    const { SMALL, SMALL_ROWS } = await import('./mascotSprite');
    expect(SMALL_ROWS).toHaveLength(SMALL.h);
    for (const row of SMALL_ROWS) {
      expect(row).toHaveLength(SMALL.w);
      for (const ch of row) expect(ch === '.' || ch in PALETTE).toBe(true);
    }
  });
});
