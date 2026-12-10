import { useState } from 'react';
import { checkMatrix, parseNumber } from '../lib/checker';
import type { HitungMission } from '../lib/missions';
import { progress } from '../lib/progressClient';
import { Rich } from './Rich';

export type Result = { ok: boolean; text: string; stars: number } | null;

/** Jawaban satu baris yang urutannya bebas: bandingkan setelah diurutkan. */
function checkAnyOrder(cells: string[][], answer: number[]): 'correct' | 'wrong' | 'invalid' {
  const got = cells[0].map(parseNumber);
  if (got.some((v) => v === null)) return 'invalid';
  const a = (got as number[]).slice().sort((x, y) => x - y);
  const b = answer.slice().sort((x, y) => x - y);
  return a.every((v, i) => Math.abs(v - b[i]) <= 0.01) ? 'correct' : 'wrong';
}

/** Misi hitung: isi kotak jawaban berbentuk matriks lalu periksa. Pasang key={mission.id} agar isian kosong lagi tiap ganti misi. */
export default function HitungPanel({ mission, solved, onResult }: { mission: HitungMission; solved: boolean; onResult: (r: Result) => void }) {
  const [cells, setCells] = useState<string[][]>(() => mission.answer.map((r) => r.map(() => '')));
  const [tries, setTries] = useState(0);

  const edit = (i: number, j: number, v: string) => {
    setCells((c) => c.map((r, a) => (a === i ? r.map((x, b) => (b === j ? v : x)) : r)));
    onResult(null);
  };

  const check = (e: React.FormEvent) => {
    e.preventDefault();
    const verdict = mission.anyOrder ? checkAnyOrder(cells, mission.answer[0]) : checkMatrix(cells, mission.answer);
    if (verdict === 'invalid') {
      onResult({ ok: false, text: 'Ada kotak yang masih kosong atau bukan angka. Pecahan boleh ditulis seperti 3/2.', stars: 0 });
      return;
    }
    if (verdict === 'wrong') {
      setTries((t) => t + 1);
      onResult({ ok: false, text: 'Belum tepat. Periksa lagi hitunganmu, atau buka petunjuk.', stars: 0 });
      return;
    }
    const stars = tries === 0 ? 3 : tries === 1 ? 2 : 1;
    progress.awardStep(mission.id, tries === 0);
    onResult({ ok: true, text: tries === 0 ? 'Tepat di percobaan pertama!' : `Tepat setelah ${tries + 1} percobaan.`, stars });
  };

  const wide = mission.answer[0].length;
  return (
    <form className="wb-answer" onSubmit={check}>
      <p className="wb-goal">
        <Rich text={mission.ask} />
      </p>
      <div className="wb-cells" style={{ gridTemplateColumns: `repeat(${wide}, minmax(0, 4.5rem))` }}>
        {cells.map((r, i) =>
          r.map((v, j) => (
            <input
              key={`${i}-${j}`}
              aria-label={`Baris ${i + 1} kolom ${j + 1}`}
              value={v}
              inputMode="decimal"
              autoComplete="off"
              placeholder={solved ? '✓' : ''}
              onChange={(e) => edit(i, j, e.target.value)}
            />
          )),
        )}
      </div>
      <button type="submit" className="btn btn-primary wb-run">
        Periksa
      </button>
    </form>
  );
}
