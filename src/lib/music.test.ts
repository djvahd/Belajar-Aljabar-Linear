import { describe, expect, it } from 'vitest';
import { LAYER_PEAK, LOOP_STEPS, MELODY, MIX, STEP, STEPS_PER_BAR, compose, freq, parseMusicOn, resumePosition, versionFor } from './music';

describe('aransemen per halaman', () => {
  it('Beranda utama, peta tenang, misi pelan, sisanya hening', () => {
    expect(versionFor('/')).toBe('utama');
    expect(versionFor('/petualangan/')).toBe('tenang');
    expect(versionFor('/petualangan')).toBe('tenang');
    expect(versionFor('/petualangan/bab-1-matriks/01-apa-itu-matriks/')).toBe('pelan');
    for (const p of ['/pustaka/', '/belajar/bab-1-matriks/01-apa-itu-matriks/', '/profil/', '/404']) expect(versionFor(p)).toBe('hening');
  });

  it('makin ke halaman kerja, makin tipis dan pelan', () => {
    const count = (v: keyof typeof MIX) => Object.values(MIX[v].layers).filter((x) => x > 0).length;
    expect(count('utama')).toBeGreaterThan(count('tenang'));
    expect(count('tenang')).toBeGreaterThan(count('pelan'));
    expect(MIX.utama.master).toBeGreaterThan(MIX.tenang.master);
    expect(MIX.tenang.master).toBeGreaterThan(MIX.pelan.master);
    expect(count('hening')).toBe(0);
  });

  it('musik jauh di bawah efek suara besar, tanpa clipping', () => {
    const sum = Object.values(LAYER_PEAK).reduce((a, b) => a + b, 0);
    expect(sum).toBeLessThan(0.55 / 2);
  });
});

describe('lagu', () => {
  it('tiap bar melodi berjumlah 16 langkah', () => {
    for (const bar of MELODY) {
      const total = bar.split(' ').reduce((s, t) => s + Number(t.split('-')[1]), 0);
      expect(total).toBe(STEPS_PER_BAR);
    }
  });

  it('nada A4 = 440 Hz, C5 sekitar 523 Hz', () => {
    expect(freq('A4')).toBeCloseTo(440);
    expect(freq('C5')).toBeCloseTo(523.25, 1);
  });

  it('semua nada ada di dalam lagu dan berurutan', () => {
    const song = compose();
    expect(song.length).toBeGreaterThan(100);
    for (let i = 1; i < song.length; i++) expect(song[i].step).toBeGreaterThanOrEqual(song[i - 1].step);
    expect(song.every((n) => n.step >= 0 && n.step < LOOP_STEPS)).toBe(true);
  });
});

describe('posisi lagu lintas halaman', () => {
  it('lanjut dari posisi tersimpan ditambah waktu yang berlalu', () => {
    expect(resumePosition({ pos: 10, at: 1000 }, 1000)).toBe(10);
    expect(resumePosition({ pos: 10, at: 1000 }, 1000 + STEP * 4 * 1000)).toBeCloseTo(14);
  });

  it('berputar di ujung lagu', () => {
    expect(resumePosition({ pos: LOOP_STEPS - 1, at: 0 }, STEP * 3 * 1000)).toBeCloseTo(2);
  });

  it('tanpa data, data rusak, atau terlalu lama: dari awal', () => {
    expect(resumePosition(null, 0)).toBe(0);
    expect(resumePosition({ pos: NaN, at: 0 }, 0)).toBe(0);
    expect(resumePosition({ pos: 5, at: 0 }, 31 * 60 * 1000)).toBe(0);
  });
});

describe('pilihan musik', () => {
  it('tersimpan dipakai; bawaan nyala kecuali gerak dikurangi', () => {
    expect(parseMusicOn('on', true)).toBe(true);
    expect(parseMusicOn('off', false)).toBe(false);
    expect(parseMusicOn(null, false)).toBe(true);
    expect(parseMusicOn(null, true)).toBe(false);
  });
});
