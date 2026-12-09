import { useState } from 'react';
import { checkMatrix } from '../../lib/checker';
import type { Matrix } from '../../lib/matrix';
import ExerciseFrame from './ExerciseFrame';
import { useExercise } from './useExercise';

interface Props {
  id: string;
  prompt: string;
  /** Jawaban yang benar. Ukurannya menentukan banyak kotak isian. */
  answer: Matrix;
  tol?: number;
  hint?: string;
}

/** Latihan isian matriks: satu kotak per entri. */
export default function MatrixExercise({ id, prompt, answer, tol, hint }: Props) {
  const ex = useExercise(id);
  const rows = answer.length;
  const cols = answer[0].length;
  const [cells, setCells] = useState<string[][]>(() =>
    Array.from({ length: rows }, () => Array.from({ length: cols }, () => '')),
  );

  const set = (i: number, j: number, v: string) =>
    setCells((prev) => prev.map((r, ri) => r.map((c, ci) => (ri === i && ci === j ? v : c))));

  return (
    <ExerciseFrame
      prompt={prompt}
      hint={hint}
      status={ex.status}
      gained={ex.gained}
      onCheck={() => ex.submit(checkMatrix(cells, answer, tol))}
    >
      <div className="matrix-grid" style={{ gridTemplateColumns: `repeat(${cols}, auto)` }}>
        {cells.map((row, i) =>
          row.map((c, j) => (
            <input
              key={`${i}-${j}`}
              type="text"
              aria-label={`Baris ${i + 1} kolom ${j + 1}`}
              value={c}
              disabled={ex.solved}
              onChange={(e) => set(i, j, e.target.value)}
            />
          )),
        )}
      </div>
    </ExerciseFrame>
  );
}
