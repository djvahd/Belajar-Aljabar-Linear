import { describe, expect, it } from 'vitest';
import { curriculum } from './curriculum';
import { WORLDS, worldOf } from './story';

describe('story', () => {
  it('punya satu dunia untuk tiap bab, berurutan', () => {
    expect(WORLDS.map((w) => w.chapter)).toEqual(curriculum.map((c) => c.id));
  });
  it('punya permintaan warga untuk setiap level, tanpa sisa', () => {
    for (const c of curriculum) {
      const w = worldOf(c.id)!;
      expect(Object.keys(w.ask).sort()).toEqual(c.lessons.map((l) => l.id).sort());
      expect(w.thanks.length).toBeGreaterThan(0);
    }
  });
});
