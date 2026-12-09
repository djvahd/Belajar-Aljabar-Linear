import { allBadges } from '../lib/badges';
import { curriculum } from '../lib/curriculum';
import { levelOf } from '../lib/level';
import { progress, useProgress } from '../lib/progressClient';
import PixelIcon from './PixelIcon';
import VektorFace from './VektorFace';

/** Halaman profil: level, XP, streak, lencana, dan tombol hapus progres. */
export default function Profile() {
  const state = useProgress();
  const lessonCount = curriculum.reduce((n, c) => n + c.lessons.length, 0);
  const doneCount = Object.keys(state.lessons).length;
  const { level, into, per } = levelOf(state.xp);

  const onReset = () => {
    if (window.confirm('Hapus semua progres di browser ini? Ini tidak bisa dibatalkan.')) {
      progress.reset();
    }
  };

  return (
    <div style={{ display: 'grid', gap: '1.5rem' }}>
      <div className="card" style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
        <VektorFace mood={state.xp > 0 ? 'senang' : 'semangat'} size={88} />
        <div style={{ flex: 1 }}>
          <div className="world-tag">LEVEL {level}</div>
          <span className="xpbar xpbar-wide" role="progressbar" aria-label="XP menuju level berikutnya" aria-valuenow={into} aria-valuemin={0} aria-valuemax={per}>
            <span style={{ width: `${(into / per) * 100}%` }} />
          </span>
          <p style={{ margin: '0.5rem 0 0' }}>
            {state.xp > 0
              ? `Mantap! ${per - into} XP lagi untuk naik level.`
              : 'Halo, aku Vektor! Selesaikan level pertamamu untuk mulai mengumpulkan XP.'}
          </p>
        </div>
      </div>

      <div className="stats">
        <div className="card stat">
          <strong><PixelIcon name="star" size={28} className="c-yellow" /> {state.xp}</strong>Total XP
        </div>
        <div className="card stat">
          <strong><PixelIcon name="flame" size={28} className="c-orange" /> {state.streak.count}</strong>Streak hari
        </div>
        <div className="card stat">
          <strong>{doneCount}/{lessonCount}</strong>Level selesai
        </div>
      </div>

      <section>
        <h2>Lencana</h2>
        <div className="badge-grid">
          {allBadges().map((b) => {
            const earned = state.badges.includes(b.id);
            return (
              <div key={b.id} className="badge-item" data-earned={earned}>
                <PixelIcon name={earned ? 'medal' : 'lock'} size={40} className={earned ? 'c-yellow' : 'c-muted'} />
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
