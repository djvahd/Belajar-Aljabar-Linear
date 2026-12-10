import { describe, expect, it } from 'vitest';
import { flatLessons } from './curriculum';
import { det, eigenvalues2x2, isRef, isRref } from './matrix';
import { MISSIONS, missionsFor, type Mission } from './missions';

const all: Mission[] = Object.values(MISSIONS).flat();
const finite = (m: number[][]) => m.length > 0 && m.every((r) => r.length === m[0].length && r.every(Number.isFinite));
const answer = (id: string) => {
  const m = all.find((x) => x.id === id);
  if (m?.kind !== 'hitung') throw new Error(id);
  return m.answer;
};

describe('misi Petualangan', () => {
  it('setiap subbab punya minimal tiga misi', () => {
    for (const { lesson } of flatLessons()) expect(missionsFor(lesson.id).length, lesson.id).toBeGreaterThanOrEqual(3);
  });

  it('id misi unik dan mengikuti subbabnya', () => {
    expect(new Set(all.map((m) => m.id)).size).toBe(all.length);
    for (const [lessonId, list] of Object.entries(MISSIONS)) list.forEach((m, i) => expect(m.id).toBe(`${lessonId}-m${i + 1}`));
  });

  it('data soal dan jawaban berbentuk matriks yang sah', () => {
    for (const m of all) {
      if (m.kind === 'obe') {
        expect(finite(m.start), m.id).toBe(true);
        const done = m.goal === 'rref' ? isRref(m.start) : isRef(m.start);
        expect(done, `${m.id} sudah beres sebelum dimainkan`).toBe(false);
      } else {
        expect(finite(m.answer), m.id).toBe(true);
        m.show.forEach((s) => expect(finite(s.m), m.id).toBe(true));
      }
    }
  });

  it('tidak memakai tanda pisah panjang', () => {
    for (const m of all) expect(JSON.stringify(m), m.id).not.toMatch(/[\u2013\u2014]/);
  });

  it('jawaban kunci sesuai hitungan manual', () => {
    expect(answer('1.3-m1')).toEqual([[22]]);
    expect(answer('2.3-m3')).toEqual([[1, -1], [-1.5, 2]]);
    expect(answer('3.3-m2')).toEqual([[2], [1]]);
    expect(answer('3.4-m2')).toEqual([[1, 2]]);
    expect(det([[1, 2], [2, answer('3.4-m3')[0][0]]])).toBe(0);
    expect(answer('4.1-m3')).toEqual([[3]]);
    expect(answer('4.2-m4')).toEqual([[56]]);
    expect(answer('5.3-m2')).toEqual([[6], [-3], [1]]);
    expect(answer('6.2-m2')[0]).toEqual(eigenvalues2x2([[4, 1], [2, 3]]));
    expect(answer('7.2-m1')).toEqual([[0, 1], [1, 0]]);
  });
});
