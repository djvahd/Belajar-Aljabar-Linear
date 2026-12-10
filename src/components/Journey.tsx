import type { Look } from '../lib/story';
import NpcSprite from './NpcSprite';
import { Rich } from './Rich';
import VektorFace from './VektorFace';
import ChoiceExercise from './exercises/ChoiceExercise';
import NumberExercise from './exercises/NumberExercise';
import RowOpExercise from './exercises/RowOpExercise';

type Matrix = number[][];
export type JourneyQuiz =
  | { type: 'choice'; id: string; prompt: string; options: string[]; correct: number; hint?: string }
  | { type: 'number'; id: string; prompt: string; answer: number; tol?: number; hint?: string }
  | { type: 'rowop'; id: string; prompt: string; start: Matrix; goal: 'ref' | 'rref'; augmented?: boolean; hint?: string };

/**
 * Satu halaman perjalanan. Halaman sebelum soal pertama adalah pengantar; sesudahnya latihan cerita.
 * - say/concept/detail: dialog tokoh, konsep tebal, kartu penjelasan.
 * - note: selipan materi singkat di tengah latihan cerita.
 * - quiz: soal; tombol Lanjut terkunci sampai jawabannya benar.
 * - board: LaTeX di papan dalam adegan (tetap tampil sampai diganti).
 * - at: posisi Vektor di adegan, 0 (kiri) sampai 1 (kanan); kosong = maju sedikit tiap halaman.
 */
export interface JourneyPage {
  say: string;
  who?: 'npc' | 'vektor';
  concept?: string;
  detail?: string;
  note?: string;
  board?: string;
  quiz?: JourneyQuiz;
  at?: number;
}

/** Papan yang berlaku di halaman k: papan terakhir yang ditulis sampai halaman itu. */
export const boardAt = (pages: JourneyPage[], k: number): string | undefined => {
  for (let i = k; i >= 0; i--) if (pages[i]?.board) return pages[i].board;
  return undefined;
};

/** Indeks halaman soal pertama (awal latihan cerita), atau panjang perjalanan bila tidak ada soal. */
export const firstQuiz = (pages: JourneyPage[]): number => {
  const i = pages.findIndex((p) => p.quiz);
  return i < 0 ? pages.length : i;
};

function Quiz({ q }: { q: JourneyQuiz }) {
  if (q.type === 'choice') return <ChoiceExercise id={q.id} prompt={q.prompt} options={q.options} correct={q.correct} hint={q.hint} />;
  if (q.type === 'number') return <NumberExercise id={q.id} prompt={q.prompt} answer={q.answer} tol={q.tol} hint={q.hint} />;
  return <RowOpExercise id={q.id} prompt={q.prompt} start={q.start} goal={q.goal} augmented={q.augmented} hint={q.hint} />;
}

/** Panel di bawah adegan untuk satu halaman perjalanan: dialog, lalu kartu penjelasan, selipan materi, atau soal. */
export default function Journey({
  page,
  npc,
  canNext,
  isLast,
  canBack,
  onNext,
  onBack,
}: {
  page: JourneyPage;
  npc: { name: string; look: Look };
  canNext: boolean;
  isLast: boolean;
  canBack: boolean;
  onNext: () => void;
  onBack: () => void;
}) {
  const isVektor = page.who === 'vektor';
  return (
    <div className="journey">
      <div className="dialog journey-dialog" data-who={isVektor ? 'vektor' : 'npc'}>
        <span className="dialog-portrait">
          {isVektor ? <VektorFace crop="head" size={48} title="" /> : <NpcSprite look={npc.look} size={46} crop="head" />}
        </span>
        <div className="dialog-body" role="status" aria-live="polite">
          <b className="dialog-name">{isVektor ? 'Vektor' : npc.name}</b>
          <p>
            <Rich text={page.say} />
          </p>
          {page.concept && (
            <strong className="journey-concept">
              <Rich text={page.concept} />
            </strong>
          )}
        </div>
      </div>

      {page.quiz && (
        <div className="journey-quiz">
          <Quiz key={page.quiz.id} q={page.quiz} />
        </div>
      )}

      <div className="journey-side">
        {page.note && (
          <aside className="journey-note">
            <b className="callout-tag">Catatan materi</b>
            <p>
              <Rich text={page.note} />
            </p>
          </aside>
        )}
        {page.detail && (
          <p className="journey-detail">
            <Rich text={page.detail} />
          </p>
        )}
        <div className="journey-nav">
          {canBack && (
            <button type="button" className="btn" onClick={onBack}>
              Kembali
            </button>
          )}
          <button type="button" className="btn btn-primary" onClick={onNext} disabled={!canNext}>
            {isLast ? 'Selesai' : page.quiz && !canNext ? 'Jawab dulu soalnya' : 'Lanjut'}
          </button>
        </div>
      </div>
    </div>
  );
}
