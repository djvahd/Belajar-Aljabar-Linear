import { describe, expect, it } from 'vitest';
import type { Chapter } from './curriculum';
import {
  BADGE_STREAK_3,
  STORAGE_KEY,
  XP,
  chapterBadge,
  createStore,
  dayKey,
  emptyState,
  parseState,
  previousDayKey,
  type StorageLike,
} from './progress';

const curriculum: Chapter[] = [
  {
    id: 'a',
    title: 'A',
    lessons: [
      { id: 'a1', slug: 's1', title: 'A1' },
      { id: 'a2', slug: 's2', title: 'A2' },
    ],
  },
  { id: 'b', title: 'B', lessons: [{ id: 'b1', slug: 's1', title: 'B1' }] },
];

function memoryStorage(initial: Record<string, string> = {}): StorageLike & {
  data: Record<string, string>;
} {
  const data = { ...initial };
  return {
    data,
    getItem: (k) => (k in data ? data[k] : null),
    setItem: (k, v) => {
      data[k] = v;
    },
  };
}

const at = (iso: string) => () => new Date(`${iso}T12:00:00`);

describe('tanggal', () => {
  it('membuat kunci hari lokal dan hari sebelumnya', () => {
    expect(dayKey(new Date(2026, 0, 5))).toBe('2026-01-05');
    expect(previousDayKey('2026-03-01')).toBe('2026-02-28');
    expect(previousDayKey('2027-01-01')).toBe('2026-12-31');
  });
});

describe('parseState', () => {
  it('memberi state kosong untuk data kosong, rusak, atau versi lain', () => {
    expect(parseState(null)).toEqual(emptyState());
    expect(parseState('bukan json')).toEqual(emptyState());
    expect(parseState('{"v":2}')).toEqual(emptyState());
    expect(parseState('{"v":1,"xp":"banyak"}')).toEqual(emptyState());
    expect(parseState('[]')).toEqual(emptyState());
  });

  it('membaca state yang valid', () => {
    const s = { ...emptyState(), xp: 25 };
    expect(parseState(JSON.stringify(s))).toEqual(s);
  });
});

describe('awardStep', () => {
  it('memberi 10 XP, plus 5 bila benar di percobaan pertama', () => {
    const store = createStore({ storage: null, now: at('2026-12-01'), curriculum });
    expect(store.awardStep('a1-q1', true).xp).toBe(XP.step + XP.firstTryBonus);
    expect(store.awardStep('a1-q2', false).xp).toBe(XP.step);
    expect(store.getState().xp).toBe(25);
  });

  it('langkah yang sama hanya dihitung sekali', () => {
    const store = createStore({ storage: null, now: at('2026-12-01'), curriculum });
    store.awardStep('a1-q1', true);
    expect(store.awardStep('a1-q1', true)).toEqual({ xp: 0, newBadges: [] });
    expect(store.getState().xp).toBe(15);
  });

  it('streak: hari sama tidak menambah, hari berikutnya menambah, lompat hari mengulang', () => {
    let day = '2026-12-01';
    const store = createStore({ storage: null, now: () => at(day)(), curriculum });
    store.awardStep('s1', true);
    store.awardStep('s2', true);
    expect(store.getState().streak).toEqual({ count: 1, last: '2026-12-01' });
    day = '2026-12-02';
    store.awardStep('s3', true);
    expect(store.getState().streak.count).toBe(2);
    day = '2026-12-05';
    store.awardStep('s4', true);
    expect(store.getState().streak).toEqual({ count: 1, last: '2026-12-05' });
  });

  it('lencana streak 3 hari diberikan sekali', () => {
    let day = '2026-12-01';
    const store = createStore({ storage: null, now: () => at(day)(), curriculum });
    store.awardStep('s1', true);
    day = '2026-12-02';
    store.awardStep('s2', true);
    day = '2026-12-03';
    const award = store.awardStep('s3', true);
    expect(award.newBadges).toEqual([BADGE_STREAK_3]);
    day = '2026-12-04';
    expect(store.awardStep('s4', true).newBadges).toEqual([]);
    expect(store.getState().badges).toEqual([BADGE_STREAK_3]);
  });
});

describe('completeLesson dan penguncian', () => {
  it('bonus bab dan lencana hanya saat semua pelajaran bab selesai', () => {
    const store = createStore({ storage: null, now: at('2026-12-01'), curriculum });
    expect(store.completeLesson('a1')).toEqual({ xp: 0, newBadges: [] });
    const done = store.completeLesson('a2');
    expect(done).toEqual({ xp: XP.chapter, newBadges: [chapterBadge('a')] });
    expect(store.completeLesson('a2')).toEqual({ xp: 0, newBadges: [] });
    expect(store.getState().xp).toBe(XP.chapter);
  });

  it('bab pertama terbuka, bab berikutnya menunggu bab sebelumnya selesai', () => {
    const store = createStore({ storage: null, now: at('2026-12-01'), curriculum });
    expect(store.isChapterUnlocked('a')).toBe(true);
    expect(store.isChapterUnlocked('b')).toBe(false);
    store.completeLesson('a1');
    store.completeLesson('a2');
    expect(store.isChapterUnlocked('b')).toBe(true);
    expect(store.isChapterDone('a')).toBe(true);
  });

  it('pelajaran dalam bab terbuka berurutan', () => {
    const store = createStore({ storage: null, now: at('2026-12-01'), curriculum });
    expect(store.isLessonUnlocked('a1')).toBe(true);
    expect(store.isLessonUnlocked('a2')).toBe(false);
    store.completeLesson('a1');
    expect(store.isLessonUnlocked('a2')).toBe(true);
    expect(store.isLessonUnlocked('b1')).toBe(false);
    expect(store.isLessonUnlocked('tidak-ada')).toBe(false);
  });
});

describe('penyimpanan', () => {
  it('menyimpan dan memuat ulang progres', () => {
    const storage = memoryStorage();
    const one = createStore({ storage, now: at('2026-12-01'), curriculum });
    one.awardStep('a1-q1', true);
    expect(storage.data[STORAGE_KEY]).toBeDefined();
    const two = createStore({ storage, now: at('2026-12-01'), curriculum });
    expect(two.getState().xp).toBe(15);
  });

  it('data rusak di penyimpanan diabaikan tanpa error', () => {
    const storage = memoryStorage({ [STORAGE_KEY]: '{rusak' });
    const store = createStore({ storage, now: at('2026-12-01'), curriculum });
    expect(store.getState()).toEqual(emptyState());
    expect(store.isPersistent()).toBe(true);
  });

  it('tanpa penyimpanan, situs tetap jalan dan menandai tidak tersimpan', () => {
    const store = createStore({ storage: null, now: at('2026-12-01'), curriculum });
    store.awardStep('a1-q1', true);
    expect(store.getState().xp).toBe(15);
    expect(store.isPersistent()).toBe(false);
  });

  it('gagal menulis menandai tidak tersimpan tetapi progres di memori tetap ada', () => {
    const storage: StorageLike = {
      getItem: () => null,
      setItem: () => {
        throw new Error('quota');
      },
    };
    const store = createStore({ storage, now: at('2026-12-01'), curriculum });
    store.awardStep('a1-q1', true);
    expect(store.getState().xp).toBe(15);
    expect(store.isPersistent()).toBe(false);
  });

  it('subscribe dipanggil saat berubah dan bisa berhenti', () => {
    const store = createStore({ storage: null, now: at('2026-12-01'), curriculum });
    let calls = 0;
    const off = store.subscribe(() => calls++);
    store.awardStep('x', true);
    off();
    store.awardStep('y', true);
    expect(calls).toBe(1);
  });

  it('reset mengosongkan progres', () => {
    const store = createStore({ storage: memoryStorage(), now: at('2026-12-01'), curriculum });
    store.awardStep('x', true);
    store.reset();
    expect(store.getState()).toEqual(emptyState());
  });
});
