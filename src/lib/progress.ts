import type { Chapter } from './curriculum';

export interface ProgressState {
  v: 1;
  xp: number;
  streak: { count: number; last: string | null };
  steps: Record<string, { firstTry: boolean }>;
  lessons: Record<string, true>;
  badges: string[];
  /** Materi Pustaka yang sudah dibaca sampai akhir (opsional; data lama tidak punya). */
  read?: Record<string, true>;
  /** Materi yang terakhir dibuka, untuk tombol "lanjut membaca". */
  lastRead?: string;
}

export interface Award {
  xp: number;
  newBadges: string[];
}

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

export const STORAGE_KEY = 'bal:v1';
export const XP = { step: 10, firstTryBonus: 5, chapter: 50 } as const;
export const BADGE_STREAK_3 = 'streak-3';
export const chapterBadge = (chapterId: string): string => `bab:${chapterId}`;

export const emptyState = (): ProgressState => ({
  v: 1,
  xp: 0,
  streak: { count: 0, last: null },
  steps: {},
  lessons: {},
  badges: [],
});

/** Tanggal lokal perangkat, format YYYY-MM-DD. */
export function dayKey(d: Date): string {
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${mm}-${dd}`;
}

export function previousDayKey(key: string): string {
  const [y, m, d] = key.split('-').map(Number);
  return dayKey(new Date(y, m - 1, d - 1));
}

const isRecord = (x: unknown): x is Record<string, unknown> =>
  typeof x === 'object' && x !== null && !Array.isArray(x);

/** Baca state dari teks tersimpan. Data rusak atau versi lain menghasilkan state kosong. */
export function parseState(raw: string | null): ProgressState {
  if (!raw) return emptyState();
  try {
    const x: unknown = JSON.parse(raw);
    if (
      isRecord(x) &&
      x.v === 1 &&
      typeof x.xp === 'number' &&
      isRecord(x.streak) &&
      typeof x.streak.count === 'number' &&
      (x.streak.last === null || typeof x.streak.last === 'string') &&
      isRecord(x.steps) &&
      isRecord(x.lessons) &&
      Array.isArray(x.badges) &&
      x.badges.every((b) => typeof b === 'string')
    ) {
      return x as unknown as ProgressState;
    }
  } catch {
    // jatuh ke state kosong
  }
  return emptyState();
}

export interface StoreOptions {
  storage: StorageLike | null;
  now: () => Date;
  curriculum: Chapter[];
}

export function createStore(opts: StoreOptions) {
  const { storage, now, curriculum } = opts;
  let persistent = storage !== null;
  let raw: string | null = null;
  try {
    raw = storage ? storage.getItem(STORAGE_KEY) : null;
  } catch {
    persistent = false;
  }
  let state = parseState(raw);
  const listeners = new Set<() => void>();

  const commit = (next: ProgressState): void => {
    state = next;
    if (storage && persistent) {
      try {
        storage.setItem(STORAGE_KEY, JSON.stringify(state));
      } catch {
        persistent = false;
      }
    }
    listeners.forEach((fn) => fn());
  };

  const withBadge = (badges: string[], badge: string): string[] =>
    badges.includes(badge) ? badges : [...badges, badge];

  const chapterOf = (lessonId: string): Chapter | undefined =>
    curriculum.find((c) => c.lessons.some((l) => l.id === lessonId));

  const isLessonDone = (lessonId: string): boolean => state.lessons[lessonId] === true;

  const isChapterDone = (chapterId: string): boolean => {
    const c = curriculum.find((x) => x.id === chapterId);
    return !!c && c.lessons.every((l) => isLessonDone(l.id));
  };

  const isChapterUnlocked = (chapterId: string): boolean => {
    const idx = curriculum.findIndex((c) => c.id === chapterId);
    if (idx < 0) return false;
    return idx === 0 || isChapterDone(curriculum[idx - 1].id);
  };

  const isLessonUnlocked = (lessonId: string): boolean => {
    const c = chapterOf(lessonId);
    if (!c || !isChapterUnlocked(c.id)) return false;
    const idx = c.lessons.findIndex((l) => l.id === lessonId);
    return idx === 0 || isLessonDone(c.lessons[idx - 1].id);
  };

  return {
    getState: (): ProgressState => state,

    subscribe(fn: () => void): () => void {
      listeners.add(fn);
      return () => {
        listeners.delete(fn);
      };
    },

    /** Catat satu langkah latihan yang dijawab benar. Langkah yang sama hanya dihitung sekali. */
    awardStep(stepId: string, firstTry: boolean): Award {
      if (state.steps[stepId]) return { xp: 0, newBadges: [] };
      const xp = XP.step + (firstTry ? XP.firstTryBonus : 0);
      const today = dayKey(now());
      let streak = state.streak;
      if (streak.last !== today) {
        const count = streak.last === previousDayKey(today) ? streak.count + 1 : 1;
        streak = { count, last: today };
      }
      let badges = state.badges;
      const newBadges: string[] = [];
      if (streak.count >= 3 && !badges.includes(BADGE_STREAK_3)) {
        badges = withBadge(badges, BADGE_STREAK_3);
        newBadges.push(BADGE_STREAK_3);
      }
      commit({
        ...state,
        xp: state.xp + xp,
        streak,
        badges,
        steps: { ...state.steps, [stepId]: { firstTry } },
      });
      return { xp, newBadges };
    },

    /** Tandai pelajaran selesai. Bila seluruh bab selesai, beri bonus bab dan lencana. */
    completeLesson(lessonId: string): Award {
      if (isLessonDone(lessonId)) return { xp: 0, newBadges: [] };
      const lessons = { ...state.lessons, [lessonId]: true as const };
      let xp = 0;
      let badges = state.badges;
      const newBadges: string[] = [];
      const c = chapterOf(lessonId);
      if (c && c.lessons.every((l) => lessons[l.id])) {
        const badge = chapterBadge(c.id);
        if (!badges.includes(badge)) {
          xp = XP.chapter;
          badges = withBadge(badges, badge);
          newBadges.push(badge);
        }
      }
      commit({ ...state, xp: state.xp + xp, lessons, badges });
      return { xp, newBadges };
    },

    /** Catat materi yang dibuka (lastRead) atau dibaca sampai akhir (read). Tidak memberi XP. */
    markRead(lessonId: string, finished: boolean): void {
      const read = finished && !state.read?.[lessonId] ? { ...state.read, [lessonId]: true as const } : state.read;
      if (read === state.read && state.lastRead === lessonId) return;
      commit({ ...state, read, lastRead: lessonId });
    },

    isLessonDone,
    isChapterDone,
    isChapterUnlocked,
    isLessonUnlocked,

    /** False bila penyimpanan browser tidak tersedia atau gagal menulis. */
    isPersistent: (): boolean => persistent,

    reset(): void {
      commit(emptyState());
    },
  };
}

export type Store = ReturnType<typeof createStore>;
