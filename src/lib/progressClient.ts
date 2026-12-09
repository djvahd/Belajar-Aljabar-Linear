import { useSyncExternalStore } from 'react';
import { curriculum } from './curriculum';
import { createStore, emptyState, type ProgressState } from './progress';

function browserStorage(): Storage | null {
  try {
    return typeof window === 'undefined' ? null : window.localStorage;
  } catch {
    return null; // mis. mode privat yang memblokir penyimpanan
  }
}

/** Satu-satunya store progres di browser. Di server (saat build) tidak ada penyimpanan. */
export const progress = createStore({
  storage: browserStorage(),
  now: () => new Date(),
  curriculum,
});

const SERVER_STATE: ProgressState = emptyState();

/** Hook React: komponen dirender ulang setiap progres berubah. */
export function useProgress(): ProgressState {
  return useSyncExternalStore(progress.subscribe, progress.getState, () => SERVER_STATE);
}
