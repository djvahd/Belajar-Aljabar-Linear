import { describe, expect, it } from 'vitest';
import { currentMission, missionStates } from './adventure';
import { flatLessons } from './curriculum';

const ids = flatLessons().map((x) => x.lesson.id);

describe('urutan misi Petualangan', () => {
  it('misi bisa-dimainkan pertama yang belum selesai menjadi misi sekarang, sisanya terkunci', () => {
    const playable = [ids[1], ids[3], ids[4]];
    const s = missionStates(playable, {});
    expect(s[ids[0]]).toBe('soon');
    expect(s[ids[1]]).toBe('current');
    expect(s[ids[3]]).toBe('locked');
    expect(s[ids[4]]).toBe('locked');
  });

  it('misi tanpa isi tidak menghalangi misi sesudahnya', () => {
    const playable = [ids[1], ids[3]];
    const s = missionStates(playable, { [ids[1]]: true });
    expect(s[ids[2]]).toBe('soon');
    expect(s[ids[3]]).toBe('current');
  });

  it('level yang selesai di sistem lama tetap terhitung selesai', () => {
    const s = missionStates([], { [ids[0]]: true });
    expect(s[ids[0]]).toBe('done');
    expect(currentMission([], { [ids[0]]: true })).toBeUndefined();
  });
});
