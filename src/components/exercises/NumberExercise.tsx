import { useState } from 'react';
import { checkNumber } from '../../lib/checker';
import ExerciseFrame from './ExerciseFrame';
import { useExercise } from './useExercise';

interface Props {
  id: string;
  prompt: string;
  answer: number;
  tol?: number;
  hint?: string;
}

/** Latihan isian satu angka. Menerima desimal, koma desimal, dan pecahan. */
export default function NumberExercise({ id, prompt, answer, tol, hint }: Props) {
  const ex = useExercise(id);
  const [value, setValue] = useState('');
  const check = () => ex.submit(checkNumber(value, answer, tol));

  return (
    <ExerciseFrame prompt={prompt} hint={hint} status={ex.status} gained={ex.gained} onCheck={check}>
      <input
        type="text"
        inputMode="text"
        aria-label="Jawaban"
        value={value}
        disabled={ex.solved}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={(e) => e.key === 'Enter' && check()}
      />
    </ExerciseFrame>
  );
}
