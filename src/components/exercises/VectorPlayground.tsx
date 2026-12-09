import { Coordinates, Mafs, Point, Vector, useMovablePoint } from 'mafs';
import 'mafs/core.css';
import 'mafs/font.css';
import ExerciseFrame from './ExerciseFrame';
import { useExercise } from './useExercise';

type Goal = { kind: 'near'; point: [number, number] } | { kind: 'norm'; value: number };

interface Props {
  id: string;
  prompt: string;
  initial: [number, number];
  goal: Goal;
  hint?: string;
}

const snap = ([x, y]: [number, number]): [number, number] => [
  Math.max(-6, Math.min(6, Math.round(x))),
  Math.max(-6, Math.min(6, Math.round(y))),
];

/** Geser ujung vektor di bidang (titik bulat). Selesai bila vektor memenuhi tujuan. */
export default function VectorPlayground({ id, prompt, initial, goal, hint }: Props) {
  const ex = useExercise(id);
  const p = useMovablePoint(initial, { constrain: snap, color: '#ff8a3d' });
  const norm = Math.hypot(p.x, p.y);

  const satisfied =
    goal.kind === 'near'
      ? p.x === goal.point[0] && p.y === goal.point[1]
      : Math.abs(norm - goal.value) < 0.01;

  return (
    <ExerciseFrame
      prompt={prompt}
      hint={hint}
      status={ex.status}
      gained={ex.gained}
      onCheck={() => ex.submit(satisfied ? 'correct' : 'wrong')}
    >
      <div className="mafs-wrap">
        <Mafs height={320} pan={false} zoom={false} viewBox={{ x: [-6, 6], y: [-6, 6] }}>
          <Coordinates.Cartesian />
          {goal.kind === 'near' && <Point x={goal.point[0]} y={goal.point[1]} color="#2bb5a0" />}
          <Vector tip={p.point} color="#ff8a3d" />
          {p.element}
        </Mafs>
      </div>
      <p className="readout">
        v = ({p.x}, {p.y}) &nbsp; ‖v‖ = {Number.isInteger(norm) ? norm : norm.toFixed(2)}
      </p>
    </ExerciseFrame>
  );
}
