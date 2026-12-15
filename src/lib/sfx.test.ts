import { describe, expect, it } from 'vitest';
import { MASTER, PEAK, nextVolume, parseVolume, play, recipe, type SfxName } from './sfx';

const ALL: SfxName[] = ['klik', 'langkah', 'benar', 'salah', 'koin', 'bintang', 'levelup', 'dunia', 'petunjuk', 'pintu', 'nav', 'ganti', 'urung', 'cekSelesai', 'lencana'];

describe('pengaturan volume', () => {
  it('memakai pilihan tersimpan bila sah', () => {
    expect(parseVolume('low', false)).toBe('low');
    expect(parseVolume('off', false)).toBe('off');
    expect(parseVolume('on', true)).toBe('on');
  });

  it('bawaannya nyala, tapi bisu bila gerak dikurangi', () => {
    expect(parseVolume(null, false)).toBe('on');
    expect(parseVolume(null, true)).toBe('off');
    expect(parseVolume('keras', false)).toBe('on');
  });

  it('tombol berputar nyala, pelan, mati', () => {
    expect(nextVolume('on')).toBe('low');
    expect(nextVolume('low')).toBe('off');
    expect(nextVolume('off')).toBe('on');
  });
});

describe('resep suara', () => {
  it('semua nada di pita yang terdengar di speaker HP', () => {
    for (const name of ALL) {
      for (const note of recipe(name, 2)) {
        expect(note.f).toBeGreaterThanOrEqual(500);
        expect(note.f).toBeLessThanOrEqual(3500);
        expect(note.d).toBeGreaterThan(0);
        expect(note.v).toBeGreaterThan(0);
        expect(note.v).toBeLessThanOrEqual(1);
      }
    }
  });

  it('suara kecil jauh lebih pelan daripada momen besar', () => {
    const loudest = (n: SfxName) => Math.max(...recipe(n).map((x) => x.v));
    for (const small of ['klik', 'nav', 'langkah', 'petunjuk', 'ganti', 'urung'] as SfxName[]) expect(loudest(small)).toBeLessThanOrEqual(0.3);
    expect(loudest('dunia')).toBe(1);
  });

  it('nada yang berbunyi bersamaan tidak melewati skala penuh (tanpa clipping)', () => {
    for (const name of ALL) {
      const notes = recipe(name, 3);
      for (const a of notes) {
        const sum = notes.filter((b) => b.t <= a.t && a.t < b.t + b.d).reduce((s, b) => s + PEAK * b.v * MASTER.on, 0);
        expect(sum).toBeLessThanOrEqual(1);
      }
    }
  });

  it('suara kecil tetap terdengar di posisi nyala', () => {
    expect(PEAK * Math.min(...ALL.flatMap((n) => recipe(n).map((x) => x.v))) * MASTER.on).toBeGreaterThanOrEqual(0.1);
  });

  it('jumlah ting bintang mengikuti jumlah bintang, 1 sampai 3', () => {
    expect(recipe('bintang', 1)).toHaveLength(1);
    expect(recipe('bintang', 3)).toHaveLength(3);
    expect(recipe('bintang', 9)).toHaveLength(3);
    expect(recipe('bintang', 0)).toHaveLength(1);
  });

  it('nada langkah berganti tiap blok', () => {
    expect(recipe('langkah', 0)[0].f).not.toBe(recipe('langkah', 1)[0].f);
  });

  it('play diam tanpa error di luar browser', () => {
    expect(() => play('benar')).not.toThrow();
  });
});
