import { flatLessons } from './curriculum';

/**
 * Status satu misi di Petualangan.
 * - done: sudah selesai (termasuk level yang selesai di sistem lama).
 * - current: misi yang sedang dimainkan, yaitu misi bisa-dimainkan pertama yang belum selesai.
 * - locked: menunggu misi sebelumnya.
 * - soon: belum ada misinya; tidak menghalangi misi sesudahnya.
 */
export type MissionState = 'done' | 'current' | 'locked' | 'soon';

/** Misi terbuka berurutan di seluruh kurikulum; hanya misi yang sudah ada isinya yang ikut antrean. */
export function missionStates(playable: readonly string[], done: Record<string, true>): Record<string, MissionState> {
  const can = new Set(playable);
  const out: Record<string, MissionState> = {};
  let found = false;
  for (const { lesson } of flatLessons()) {
    const id = lesson.id;
    if (done[id]) out[id] = 'done';
    else if (!can.has(id)) out[id] = 'soon';
    else if (!found) {
      out[id] = 'current';
      found = true;
    } else out[id] = 'locked';
  }
  return out;
}

/** Misi yang sedang dimainkan, atau undefined bila semua misi yang ada sudah selesai. */
export const currentMission = (playable: readonly string[], done: Record<string, true>): string | undefined =>
  Object.entries(missionStates(playable, done)).find(([, s]) => s === 'current')?.[0];

export const missionHref = (chapterId: string, slug: string): string => `/petualangan/${chapterId}/${slug}/`;
