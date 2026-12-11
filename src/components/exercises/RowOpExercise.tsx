import { useState } from 'react';
import { parseNumber } from '../../lib/checker';
import { applyRowOp, isRef, isRref, toFraction, type Matrix, type RowOp } from '../../lib/matrix';
import PixelIcon from '../PixelIcon';
import { play } from '../../lib/sfx';
import ExerciseFrame from './ExerciseFrame';
import MatrixView from './MatrixView';
import { useExercise } from './useExercise';

interface Props {
  id: string;
  prompt: string;
  start: Matrix;
  /** 'ref' = bentuk eselon baris, 'rref' = eselon tereduksi. */
  goal: 'ref' | 'rref';
  /** Beri garis pemisah sebelum kolom terakhir (matriks yang diperbanyak). */
  augmented?: boolean;
  hint?: string;
}

type OpType = RowOp['type'];

const describe = (op: RowOp): string => {
  if (op.type === 'swap') return `B${op.i + 1} ↔ B${op.j + 1}`;
  if (op.type === 'scale') return `B${op.i + 1} ← (${toFraction(op.k)}) · B${op.i + 1}`;
  return `B${op.i + 1} ← B${op.i + 1} + (${toFraction(op.k)}) · B${op.j + 1}`;
};

/** Latihan operasi baris elementer: pelajar menerapkan OBE satu per satu sampai mencapai bentuk tujuan. */
export default function RowOpExercise({ id, prompt, start, goal, augmented, hint }: Props) {
  const ex = useExercise(id);
  const [history, setHistory] = useState<Matrix[]>([start]);
  const [ops, setOps] = useState<RowOp[]>([]);
  const [type, setType] = useState<OpType>('add');
  const [i, setI] = useState('2');
  const [j, setJ] = useState('1');
  const [k, setK] = useState('-1');
  const [error, setError] = useState('');

  const current = history[history.length - 1];
  const reached = goal === 'rref' ? isRref : isRef;

  function apply(): void {
    const row = (s: string) => Number(s) - 1;
    const kk = parseNumber(k);
    if ((type === 'scale' || type === 'add') && kk === null) {
      setError('Pengali harus berupa angka atau pecahan, mis. 2 atau -1/2.');
      return;
    }
    const op: RowOp =
      type === 'swap'
        ? { type, i: row(i), j: row(j) }
        : type === 'scale'
          ? { type, i: row(i), k: kk as number }
          : { type, i: row(i), j: row(j), k: kk as number };
    try {
      const next = applyRowOp(current, op);
      setHistory([...history, next]);
      setOps([...ops, op]);
      setError('');
      if (reached(next)) ex.submit('correct');
      else play('langkah', { n: ops.length });
    } catch (e) {
      play('salah');
      setError(e instanceof Error ? `${e.message}. Nomor baris dimulai dari 1.` : 'Operasi tidak sah.');
    }
  }

  function undo(): void {
    if (history.length < 2) return;
    play('urung');
    setHistory(history.slice(0, -1));
    setOps(ops.slice(0, -1));
    ex.penalize();
  }

  const reset = (): void => {
    play('urung');
    setHistory([start]);
    setOps([]);
    setError('');
    ex.penalize();
  };

  return (
    <ExerciseFrame prompt={prompt} hint={hint} status={ex.status} gained={ex.gained} onCheck={apply} checkLabel="Terapkan" checkIcon="play">
      <div style={{ display: 'grid', gap: '0.8rem' }}>
        <MatrixView m={current} augmented={augmented} />

        <div className="row-op">
          <label>
            Operasi{' '}
            <select value={type} disabled={ex.solved} onChange={(e) => setType(e.target.value as OpType)}>
              <option value="add">Tambah kelipatan baris lain</option>
              <option value="scale">Kalikan satu baris</option>
              <option value="swap">Tukar dua baris</option>
            </select>
          </label>
          <label>
            Baris{' '}
            <input type="text" inputMode="numeric" aria-label="Baris tujuan" value={i} disabled={ex.solved} onChange={(e) => setI(e.target.value)} />
          </label>
          {type !== 'scale' && (
            <label>
              dengan baris{' '}
              <input type="text" inputMode="numeric" aria-label="Baris kedua" value={j} disabled={ex.solved} onChange={(e) => setJ(e.target.value)} />
            </label>
          )}
          {type !== 'swap' && (
            <label>
              pengali{' '}
              <input type="text" aria-label="Pengali" value={k} disabled={ex.solved} onChange={(e) => setK(e.target.value)} />
            </label>
          )}
        </div>

        {/* Alat bantu kecil seperti Urungkan/Kosongkan di misi; aksi utama (Terapkan) ada di bar bawah bersama Petunjuk. */}
        <div className="exercise-tools">
          <button type="button" className="btn btn-small" onClick={undo} disabled={ex.solved || ops.length === 0}>
            <PixelIcon name="undo" size={14} />
            Urungkan
          </button>
          <button type="button" className="btn btn-small" onClick={reset} disabled={ex.solved || ops.length === 0}>
            <PixelIcon name="reset" size={14} />
            Ulangi dari awal
          </button>
        </div>

        {error && <div className="feedback no" role="alert">{error}</div>}
        {ops.length > 0 && (
          <ol className="op-history" aria-label="Langkah yang sudah dilakukan">
            {ops.map((op, n) => (
              <li key={n}>{describe(op)}</li>
            ))}
          </ol>
        )}
      </div>
    </ExerciseFrame>
  );
}
