import { useEffect, useRef, useState, type ReactNode } from 'react';
import { openHint } from '../../lib/hints';
import { play } from '../../lib/sfx';
import HintButton from '../HintButton';
import PixelIcon, { type IconName } from '../PixelIcon';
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
  /** Ikon tombol aksi utama; bawaannya centang. */
  checkIcon?: IconName;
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
  checkIcon = 'check',
  children,
}: Props) {
  const [showHint, setShowHint] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const hintId = `${prompt}|${hint ?? ''}`;

  // Tombol pintas hanya untuk latihan yang sedang tampil: H untuk petunjuk, Enter untuk periksa.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = box.current;
      if (!el || el.offsetParent === null || e.ctrlKey || e.metaKey || e.altKey) return;
      const typing = (e.target as HTMLElement).closest('input, textarea, select');
      if (!typing && e.key.toLowerCase() === 'h' && hint && status !== 'correct') setShowHint((s) => {
        const open = s ? false : openHint(hintId);
        if (open) play('petunjuk');
        return open;
      });
      // Enter memeriksa saat fokus di dalam latihan ini (bukan di tombol, yang sudah punya Enter sendiri) atau tidak di mana pun.
      const target = e.target as HTMLElement;
      const here = el.contains(target) ? !target.closest('button, a, select, textarea') : target === document.body;
      if (e.key === 'Enter' && onCheck && status !== 'correct' && here) {
        e.preventDefault();
        onCheck();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  return (
    <div ref={box} className="card exercise" role="group" aria-label="Latihan">
      <div className="exercise-top">
        <VektorFace mood={MOOD[status]} crop="head" size={80} />
        <div className="exercise-prompt">
          <Rich text={prompt} />
        </div>
      </div>

      <div>{children}</div>

      <div className="exercise-actions">
        {hint && status !== 'correct' && <HintButton id={hintId} shown={showHint} onChange={setShowHint} />}
        {onCheck && (
          <button type="button" className="btn btn-primary action-main" onClick={onCheck} disabled={status === 'correct'}>
            <PixelIcon name={checkIcon} size={16} />
            {checkLabel}
            <kbd>Enter</kbd>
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
