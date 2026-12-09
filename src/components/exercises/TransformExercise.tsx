import { Coordinates, Line, Mafs, Polygon, Vector } from 'mafs';
import 'mafs/core.css';
import 'mafs/font.css';
import { useState } from 'react';
import { checkMatrix, parseNumber } from '../../lib/checker';
import { applyToVector, type Matrix } from '../../lib/matrix';
import ExerciseFrame from './ExerciseFrame';
import { useExercise } from './useExercise';

interface Props {
  id: string;
  prompt: string;
  /** Matriks 2x2 yang harus dibuat pelajar. Bayangannya ditampilkan putus-putus sebagai sasaran. */
  goal: Matrix;
  hint?: string;
}

const IDENTITY: Matrix = [[1, 0], [0, 1]];
const SQUARE: [number, number][] = [[0, 0], [1, 0], [1, 1], [0, 1]];
const RANGE = [-3, -2, -1, 0, 1, 2, 3];

/** Ubah entri matriks 2x2 dan lihat grid bidang berubah bentuk. Selesai bila matriksnya sama dengan sasaran. */
export default function TransformExercise({ id, prompt, goal, hint }: Props) {
  const ex = useExercise(id);
  const [cells, setCells] = useState<string[][]>([['1', '0'], ['0', '1']]);

  const parsed: Matrix = cells.map((r, i) =>
    r.map((c, j) => {
      const v = parseNumber(c);
      return v === null ? IDENTITY[i][j] : v;
    }),
  );
  const map = (pt: number[]): [number, number] => {
    const [x, y] = applyToVector(parsed, pt);
    return [x, y];
  };
  const mapGoal = (pt: number[]): [number, number] => {
    const [x, y] = applyToVector(goal, pt);
    return [x, y];
  };
  const set = (i: number, j: number, v: string) =>
    setCells((prev) => prev.map((r, ri) => r.map((c, ci) => (ri === i && ci === j ? v : c))));

  return (
    <ExerciseFrame
      prompt={prompt}
      hint={hint}
      status={ex.status}
      gained={ex.gained}
      onCheck={() => ex.submit(checkMatrix(cells, goal))}
    >
      <div style={{ display: 'grid', gap: '0.8rem' }}>
        <div className="matrix-grid" style={{ gridTemplateColumns: 'repeat(2, auto)' }}>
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
        <div className="mafs-wrap">
          <Mafs height={340} pan={false} zoom={false} viewBox={{ x: [-4, 4], y: [-4, 4] }}>
            <Coordinates.Cartesian />
            {RANGE.map((k) => (
              <Line.Segment key={`v${k}`} point1={map([k, -3])} point2={map([k, 3])} color="#ff8a3d" opacity={0.35} />
            ))}
            {RANGE.map((k) => (
              <Line.Segment key={`h${k}`} point1={map([-3, k])} point2={map([3, k])} color="#ff8a3d" opacity={0.35} />
            ))}
            <Polygon points={SQUARE.map(mapGoal)} color="#2bb5a0" fillOpacity={0} strokeStyle="dashed" />
            <Polygon points={SQUARE.map(map)} color="#ff8a3d" fillOpacity={0.25} />
            <Vector tip={map([1, 0])} color="#d63c41" />
            <Vector tip={map([0, 1])} color="#2563eb" />
          </Mafs>
        </div>
        <p className="muted">Kotak jingga adalah bayangan kotak satuan. Kotak putus-putus hijau adalah sasarannya.</p>
      </div>
    </ExerciseFrame>
  );
}
