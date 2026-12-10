import type { Look } from '../lib/story';
import NpcSprite from './NpcSprite';
import { Rich } from './Rich';
import VektorFace from './VektorFace';

/** Satu potong pengantar: kalimat tokoh, konsep tebal, penjelasan singkat, dan papan rumus opsional di adegan. */
export interface IntroStep {
  say: string;
  concept?: string;
  detail?: string;
  /** LaTeX yang tampil di papan di dalam adegan. Bila kosong, papan langkah sebelumnya tetap tampil. */
  board?: string;
  who?: 'npc' | 'vektor';
}

/** Papan yang berlaku di langkah k: papan terakhir yang ditulis sampai langkah itu. */
export const boardAt = (steps: IntroStep[], k: number): string | undefined => {
  for (let i = k; i >= 0; i--) if (steps[i]?.board) return steps[i].board;
  return undefined;
};

/** Mengabari halaman pelajaran untuk pindah mode (dipakai lessonShell). */
export const goToMode = (mode: 'materi' | 'latihan'): void => {
  window.dispatchEvent(new CustomEvent('lesson:mode', { detail: mode }));
};

/**
 * Pengantar bertahap ala Hyper Sheets: panel dialog di bawah adegan, lalu kartu penjelasan dan tombol Lanjut.
 * Satu potong per klik; potong terakhir membuka mode Materi.
 */
export default function Intro({
  steps,
  k,
  setK,
  npc,
}: {
  steps: IntroStep[];
  k: number;
  setK: (k: number) => void;
  npc: { name: string; look: Look };
}) {
  const step = steps[k];
  const isVektor = step.who === 'vektor';
  const last = k === steps.length - 1;
  return (
    <div className="intro">
      <div className="dialog intro-dialog" data-who={isVektor ? 'vektor' : 'npc'}>
        <span className="dialog-portrait">
          {isVektor ? <VektorFace crop="head" size={48} title="" /> : <NpcSprite look={npc.look} size={46} crop="head" />}
        </span>
        <div className="dialog-body" role="status" aria-live="polite">
          <b className="dialog-name">{isVektor ? 'Vektor' : npc.name}</b>
          <p>
            <Rich text={step.say} />
          </p>
          {step.concept && (
            <strong className="intro-concept">
              <Rich text={step.concept} />
            </strong>
          )}
        </div>
      </div>
      <div className="intro-foot">
        <div className="intro-dots" aria-label={`Potongan ${k + 1} dari ${steps.length}`}>
          {steps.map((_, i) => (
            <i key={i} data-on={i <= k} />
          ))}
        </div>
        <div className="intro-side">
          {step.detail && (
            <p className="intro-detail">
              <Rich text={step.detail} />
            </p>
          )}
          <div className="intro-nav">
            {k > 0 && (
              <button type="button" className="btn" onClick={() => setK(k - 1)}>
                Kembali
              </button>
            )}
            <button type="button" className="btn btn-primary" onClick={() => (last ? goToMode('materi') : setK(k + 1))}>
              {last ? 'Lanjut ke materi' : 'Lanjut'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
