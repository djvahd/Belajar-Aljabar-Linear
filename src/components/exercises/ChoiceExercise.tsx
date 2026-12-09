import { useState } from 'react';
import { Rich } from '../Rich';
import ExerciseFrame from './ExerciseFrame';
import { useExercise } from './useExercise';

interface Props {
  id: string;
  prompt: string;
  options: string[];
  /** Indeks (mulai 0) pilihan yang benar. */
  correct: number;
  hint?: string;
}

/** Latihan pilihan ganda. Pilihan boleh memuat rumus di antara $...$. */
export default function ChoiceExercise({ id, prompt, options, correct, hint }: Props) {
  const ex = useExercise(id);
  const [picked, setPicked] = useState<number | null>(null);

  return (
    <ExerciseFrame
      prompt={prompt}
      hint={hint}
      status={ex.status}
      gained={ex.gained}
      onCheck={() => picked !== null && ex.submit(picked === correct ? 'correct' : 'wrong')}
    >
      <div className="choice-list">
        {options.map((opt, i) => (
          <button
            key={i}
            type="button"
            className="choice"
            aria-pressed={picked === i}
            disabled={ex.solved}
            onClick={() => setPicked(i)}
          >
            <Rich text={opt} />
          </button>
        ))}
      </div>
    </ExerciseFrame>
  );
}
