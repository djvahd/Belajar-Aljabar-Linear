import { describe, expect, it } from 'vitest';
import { curriculum } from './curriculum';
import { WORLDS, linesFor, villageStatus, worldOf } from './story';

describe('story', () => {
  it('punya satu dunia untuk tiap bab, berurutan, dengan tempat yang berbeda', () => {
    expect(WORLDS.map((w) => w.chapter)).toEqual(curriculum.map((c) => c.id));
    expect(new Set(WORLDS.map((w) => w.scene)).size).toBe(WORLDS.length);
  });

  it('punya percakapan untuk setiap level, tanpa sisa', () => {
    for (const c of curriculum) {
      const w = worldOf(c.id)!;
      expect(Object.keys(w.ask).sort()).toEqual(c.lessons.map((l) => l.id).sort());
      for (const lines of Object.values(w.ask)) expect(lines.length).toBeGreaterThan(0);
      expect(w.thanks.length).toBeGreaterThan(0);
      expect(w.finale.length).toBeGreaterThan(0);
    }
  });

  it('jendela adegan cukup untuk jumlah level tiap dunia', () => {
    for (const c of curriculum) expect(c.lessons.length).toBeLessThanOrEqual(4);
  });
});

describe('linesFor', () => {
  const w = worldOf('bab-6-eigen')!;
  const ids = ['6.1', '6.2'];

  it('tanpa level: warga memperkenalkan diri', () => {
    expect(linesFor(w, undefined, ids, {})).toEqual([{ who: 'npc', text: w.intro }]);
  });
  it('level belum selesai: percakapan permintaan', () => {
    expect(linesFor(w, '6.2', ids, {})).toBe(w.ask['6.2']);
  });
  it('level selesai tapi dunia belum: ucapan terima kasih', () => {
    expect(linesFor(w, '6.1', ids, { '6.1': true })).toEqual([{ who: 'npc', text: w.thanks[0] }]);
  });
  it('dunia selesai: percakapan penutup', () => {
    expect(linesFor(w, '6.2', ids, { '6.1': true, '6.2': true })).toBe(w.finale);
  });
});

describe('villageStatus', () => {
  it('menyebut jumlah lampu yang menyala', () => {
    expect(villageStatus(0, 7).text).toContain('Bu Mira');
    expect(villageStatus(3, 7).text).toContain('3 dari 7');
    expect(villageStatus(7, 7).text).toContain('Semua lampu');
  });
});
