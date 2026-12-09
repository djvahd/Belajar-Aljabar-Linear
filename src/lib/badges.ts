import { BADGE_STREAK_3, chapterBadge } from './progress';
import { curriculum } from './curriculum';

export interface BadgeInfo {
  id: string;
  emoji: string;
  label: string;
  hint: string;
}

const CHAPTER_EMOJI = ['🧮', '🪜', '🧩', '⚖️', '🏹', '🧭', '🌀'];

/** Semua lencana yang bisa diraih: satu per bab, ditambah lencana streak. */
export const allBadges = (): BadgeInfo[] => [
  ...curriculum.map((c, i) => ({
    id: chapterBadge(c.id),
    emoji: CHAPTER_EMOJI[i] ?? '⭐',
    label: c.title,
    hint: 'Selesaikan semua pelajaran bab ini',
  })),
  { id: BADGE_STREAK_3, emoji: '🔥', label: 'Streak 3 hari', hint: 'Belajar 3 hari berturut-turut' },
];
