import { useState, type ReactNode } from 'react';
import { Rich } from '../Rich';
import Confetti from '../Confetti';
import VektorFace, { type Mood } from '../VektorFace';
import type { Status } from './useExercise';

interface Props {
  prompt: string;
  hint?: string;
  status: Status;
  gained: number | null;
  /** Bila diisi, tombol "Periksa" ditampilkan. */
  onCheck?: () => void;
  checkLabel?: string;
  children: ReactNode;
}

const MOOD: Record<Status, Mood> = {
  idle: 'semangat',
  correct: 'senang',
  wrong: 'bingung',
  invalid: 'bingung',
};

/** Kerangka tampilan semua latihan: soal, maskot, petunjuk, tombol periksa, dan umpan balik. */
export default function ExerciseFrame({
  prompt,
  hint,
  status,
  gained,
  onCheck,
  checkLabel = 'Periksa',
  children,
}: Props) {
  const [showHint, setShowHint] = useState(false);
  return (
    <div className="card exercise" role="group" aria-label="Latihan">
      <div className="exercise-top">
        <VektorFace mood={MOOD[status]} crop="head" size={80} />
        <div className="exercise-prompt">
          <Rich text={prompt} />
        </div>
      </div>

      <div>{children}</div>

      <div className="exercise-actions">
        {onCheck && (
          <button type="button" className="btn btn-primary" onClick={onCheck} disabled={status === 'correct'}>
            {checkLabel}
          </button>
        )}
        {hint && status !== 'correct' && (
          <button type="button" className="btn btn-small" onClick={() => setShowHint((s) => !s)}>
            {showHint ? 'Sembunyikan petunjuk' : 'Petunjuk'}
          </button>
        )}
      </div>

      {showHint && hint && status !== 'correct' && (
        <div className="hint">
          <Rich text={hint} />
        </div>
      )}

      <div aria-live="polite">
        {status === 'correct' && (
          <div className="feedback ok">
            {gained ? `Benar! +${gained} XP` : 'Sudah selesai. Kerja bagus!'}
            {gained ? <Confetti /> : null}
          </div>
        )}
        {status === 'wrong' && <div className="feedback no">Belum tepat, coba lagi.</div>}
        {status === 'invalid' && (
          <div className="feedback no">Isi dengan angka atau pecahan seperti 1/2, ya.</div>
        )}
      </div>
    </div>
  );
}
