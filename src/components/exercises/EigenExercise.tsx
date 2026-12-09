import { Coordinates, Line, Mafs, Vector, useMovablePoint } from 'mafs';
import 'mafs/core.css';
import 'mafs/font.css';
import { applyToVector, type Matrix } from '../../lib/matrix';
import ExerciseFrame from './ExerciseFrame';
import { useExercise } from './useExercise';

interface Props {
  id: string;
  prompt: string;
  /** Matriks 2x2 yang akan dicari vektor eigennya. */
  matrix: Matrix;
  hint?: string;
}

const R = 2;
const onCircle = ([x, y]: [number, number]): [number, number] => {
  const n = Math.hypot(x, y) || 1;
  return [(R * x) / n, (R * y) / n];
};
/** Batas sin(sudut) antara v dan Av agar dianggap sejajar. */
const ALIGN = 0.06;

/** Seret vektor v mengelilingi lingkaran sampai Av sejajar dengan v. Saat itu v adalah vektor eigen. */
export default function EigenExercise({ id, prompt, matrix, hint }: Props) {
  const ex = useExercise(id);
  const v = useMovablePoint([1.4, 1.4], { constrain: onCircle, color: '#2563eb' });
  const [ax, ay] = applyToVector(matrix, [v.x, v.y]);
  const lenA = Math.hypot(ax, ay);
  const sin = lenA === 0 ? 0 : (v.x * ay - v.y * ax) / (R * lenA);
  const aligned = Math.abs(sin) < ALIGN;
  const lambda = (v.x * ax + v.y * ay) / (R * R);

  return (
    <ExerciseFrame
      prompt={prompt}
      hint={hint}
      status={ex.status}
      gained={ex.gained}
      onCheck={() => ex.submit(aligned ? 'correct' : 'wrong')}
    >
      <div className="mafs-wrap">
        <Mafs height={340} pan={false} zoom={false} viewBox={{ x: [-6, 6], y: [-6, 6] }}>
          <Coordinates.Cartesian />
          {aligned && <Line.ThroughPoints point1={[0, 0]} point2={[v.x, v.y]} color="#1f9d63" opacity={0.5} />}
          <Vector tip={[v.x, v.y]} color="#2563eb" />
          <Vector tip={[ax, ay]} color="#ff8a3d" />
          {v.element}
        </Mafs>
      </div>
      <p className="readout">
        {aligned
          ? `Av sejajar dengan v! Faktor skalanya λ ≈ ${lambda.toFixed(2)}`
          : 'Biru: v. Jingga: Av. Geser v sampai keduanya segaris.'}
      </p>
    </ExerciseFrame>
  );
}
