import { useEffect, useState } from 'react';
import { progress, useProgress } from '../lib/progressClient';

/** XP dan streak di header. Memberi tahu bila progres tidak bisa disimpan di browser. */
export default function StatusBar() {
  const state = useProgress();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const unsaved = mounted && !progress.isPersistent();

  return (
    <div className="nav" aria-label="Status belajar">
      {unsaved && (
        <span className="chip-note" role="status">
          Progres tidak tersimpan
        </span>
      )}
      <span className="chip" title="Total XP">⭐ {state.xp}</span>
      <span className="chip" title="Streak belajar harian">🔥 {state.streak.count}</span>
    </div>
  );
}
