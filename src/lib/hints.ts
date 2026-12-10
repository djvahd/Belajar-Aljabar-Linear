import { useEffect, useState } from 'react';

/** Jatah petunjuk per halaman latihan (satu subbab). Petunjuk yang sudah dibuka boleh dibuka lagi tanpa memotong jatah. */
export const HINT_MAX = 3;
const EVENT = 'hints-change';

const key = () => `hints:${typeof location === 'undefined' ? '' : location.pathname}`;

function read(): string[] {
  try {
    return JSON.parse(localStorage.getItem(key()) ?? '[]');
  } catch {
    return [];
  }
}

/** Buka petunjuk `id`. Mengembalikan false bila jatah habis dan petunjuk ini belum pernah dibuka. */
export function openHint(id: string): boolean {
  const used = read();
  if (used.includes(id)) return true;
  if (used.length >= HINT_MAX) return false;
  try {
    localStorage.setItem(key(), JSON.stringify([...used, id]));
  } catch {
    // penyimpanan penuh atau diblokir: tetap tampilkan petunjuknya
  }
  window.dispatchEvent(new Event(EVENT));
  return true;
}

/** Sisa jatah dan apakah petunjuk `id` sudah pernah dibuka; ikut berubah saat latihan lain memakai jatah. */
export function useHintState(id: string): { left: number; opened: boolean } {
  const [used, setUsed] = useState<string[]>([]);
  useEffect(() => {
    const sync = () => setUsed(read());
    sync();
    window.addEventListener(EVENT, sync);
    return () => window.removeEventListener(EVENT, sync);
  }, []);
  return { left: Math.max(0, HINT_MAX - used.length), opened: used.includes(id) };
}
