import { toFraction, type Matrix } from '../../lib/matrix';

/** Tampilan matriks (hanya baca). `augmented` memberi garis pemisah sebelum kolom terakhir. */
export default function MatrixView({ m, augmented = false }: { m: Matrix; augmented?: boolean }) {
  const cols = m[0]?.length ?? 0;
  return (
    <div className="matrix-view" style={{ gridTemplateColumns: `repeat(${cols}, auto)` }} role="img" aria-label="Matriks">
      {m.map((row, i) =>
        row.map((x, j) => (
          <span key={`${i}-${j}`} className={`cell${augmented && j === cols - 1 ? ' sep' : ''}`}>
            {toFraction(x)}
          </span>
        )),
      )}
    </div>
  );
}
