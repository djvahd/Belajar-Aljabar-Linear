import { describe, expect, it } from 'vitest';
import { BODY_ROWS, CANVAS, EAR_R_PX, HEAD, HEAD_AT, HEAD_PX, HEAD_ROWS, MINI_ROWS, MOODS, PALETTE, TAIL_ROWS } from './mascotSprite';

describe('sprite maskot', () => {
  it('kepala 16x16 simetris dan muat di kanvas, badan dan ekor selebar kanvas', () => {
    expect(HEAD_ROWS).toHaveLength(HEAD.h);
    expect(HEAD_ROWS.every((r) => r.length === HEAD.w && r === [...r].reverse().join(''))).toBe(true);
    expect(HEAD_AT.x + HEAD.w).toBeLessThanOrEqual(CANVAS.w);
    expect(HEAD_AT.y + HEAD.h).toBeLessThanOrEqual(CANVAS.h);
    expect(BODY_ROWS).toHaveLength(CANVAS.h);
    expect(BODY_ROWS.every((r) => r.length === CANVAS.w)).toBe(true);
    expect(TAIL_ROWS.every((r) => r.length === CANVAS.w)).toBe(true);
  });

  it('semua karakter punya warna di palet', () => {
    const used = new Set([...HEAD_ROWS, ...BODY_ROWS, ...TAIL_ROWS, ...MINI_ROWS].join('').replaceAll('.', ''));
    for (const ch of used) expect(PALETTE[ch], `karakter ${ch}`).toBeDefined();
  });

  it('telinga kanan dipisah dari kepala tanpa ada piksel yang hilang', () => {
    const total = HEAD_ROWS.join('').replaceAll('.', '').length;
    expect(HEAD_PX.length + EAR_R_PX.length).toBe(total);
    expect(EAR_R_PX.length).toBeGreaterThan(0);
  });

  it('Vektor kecil 12 lebar, sama dengan warga, dan lebih pendek dari warga (15 baris)', () => {
    expect(MINI_ROWS.every((r) => r.length === 12)).toBe(true);
    expect(MINI_ROWS.length).toBeLessThan(15);
    // Kepala mini (10 kolom pertama, 7 baris di atas ekor) simetris seperti kepala besar.
    for (const r of MINI_ROWS.slice(0, 7)) expect(r.slice(0, 10)).toBe([...r.slice(0, 10)].reverse().join(''));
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
