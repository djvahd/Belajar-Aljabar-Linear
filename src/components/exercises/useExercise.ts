import { useEffect, useState } from 'react';
import type { CheckResult } from '../../lib/checker';
import { progress } from '../../lib/progressClient';
import { play } from '../../lib/sfx';

export type Status = 'idle' | 'wrong' | 'invalid' | 'correct';

/**
 * Logika bersama semua latihan: status jawaban, hitungan percobaan, dan pemberian XP.
 * `id` harus unik di seluruh situs, mis. "1.1-q1".
 */
export function useExercise(id: string) {
  const [status, setStatus] = useState<Status>('idle');
  const [attempts, setAttempts] = useState(0);
  const [gained, setGained] = useState<number | null>(null);

  // Latihan yang sudah pernah dikerjakan ditampilkan sebagai selesai.
  useEffect(() => {
    if (progress.getState().steps[id]) {
      setStatus('correct');
      setGained(0);
    }
  }, [id]);

  /** Terima hasil pengecekan. 'correct' memberi XP satu kali. */
  function submit(result: CheckResult): void {
    if (result === 'invalid') {
      play('salah');
      setStatus('invalid');
      return;
    }
    if (result === 'wrong') {
      setAttempts((a) => a + 1);
      play('salah');
      setStatus('wrong');
      return;
    }
    const award = progress.awardStep(id, attempts === 0);
    play('benar');
    if (award.xp > 0) play('koin', { delay: 0.22 });
    setGained(award.xp);
    setStatus('correct');
  }

  /** Kurangi bonus percobaan pertama (mis. saat pelajar mengulang dari awal). */
  const penalize = (): void => setAttempts((a) => a + 1);

  return { status, attempts, gained, submit, penalize, solved: status === 'correct' };
}
