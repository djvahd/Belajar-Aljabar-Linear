import { describe, expect, it } from 'vitest';
import { BODY_ROWS, CANVAS, EAR_R_PX, HEAD_PX, HEAD_ROWS, MOODS, PALETTE, TAIL_ROWS } from './mascotSprite';

describe('sprite maskot', () => {
  it('semua baris kepala 16 lebar, badan dan ekor 24 lebar', () => {
    expect(HEAD_ROWS.every((r) => r.length === 16)).toBe(true);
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

  it('piksel ekspresi tetap di dalam kepala 16x13 dan warnanya ada di palet', () => {
    for (const [mood, parts] of Object.entries(MOODS)) {
      for (const p of [...parts.open, ...parts.shut, ...parts.mouth, ...parts.extra]) {
        expect(p.x >= 0 && p.x < 16 && p.y >= 0 && p.y < 13, `${mood} (${p.x},${p.y})`).toBe(true);
        expect(PALETTE[p.c], `${mood} warna ${p.c}`).toBeDefined();
      }
    }
  });
});
