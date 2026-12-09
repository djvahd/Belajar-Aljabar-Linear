import { allBadges } from '../lib/badges';
import { curriculum } from '../lib/curriculum';
import { progress, useProgress } from '../lib/progressClient';
import VektorFace from './VektorFace';

/** Halaman profil: XP, streak, lencana, dan tombol hapus progres. */
export default function Profile() {
  const state = useProgress();
  const lessonCount = curriculum.reduce((n, c) => n + c.lessons.length, 0);
  const doneCount = Object.keys(state.lessons).length;

  const onReset = () => {
    if (window.confirm('Hapus semua progres di browser ini? Ini tidak bisa dibatalkan.')) {
      progress.reset();
    }
  };

  return (
    <div style={{ display: 'grid', gap: '1.5rem' }}>
      <div className="card" style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
        <VektorFace mood={state.xp > 0 ? 'senang' : 'semangat'} size={80} />
        <p style={{ margin: 0 }}>
          {state.xp > 0
            ? 'Mantap! Terus kumpulkan XP dan lencana ya.'
            : 'Halo, aku Vektor! Selesaikan pelajaran pertamamu untuk mulai mengumpulkan XP.'}
        </p>
      </div>

      <div className="stats">
        <div className="card stat"><strong>⭐ {state.xp}</strong>Total XP</div>
        <div className="card stat"><strong>🔥 {state.streak.count}</strong>Streak hari</div>
        <div className="card stat"><strong>{doneCount}/{lessonCount}</strong>Pelajaran selesai</div>
      </div>

      <section>
        <h2>Lencana</h2>
        <div className="badge-grid">
          {allBadges().map((b) => {
            const earned = state.badges.includes(b.id);
            return (
              <div key={b.id} className="badge-item" data-earned={earned}>
                <div className="emoji" aria-hidden="true">{b.emoji}</div>
                <strong>{b.label}</strong>
                <div className="muted" style={{ fontSize: '0.85rem' }}>{earned ? 'Diraih!' : b.hint}</div>
              </div>
            );
          })}
        </div>
      </section>

      <div>
        <button type="button" className="btn btn-small" onClick={onReset}>
          Hapus progres
        </button>
      </div>
    </div>
  );
}
