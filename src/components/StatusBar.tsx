import { useEffect, useRef, useState } from 'react';
import { levelOf } from '../lib/level';
import { progress, useProgress } from '../lib/progressClient';
import PixelIcon from './PixelIcon';
import { installNavSounds, play } from '../lib/sfx';
import SoundToggle from './SoundToggle';
import MusicToggle from './MusicToggle';
import { installMusic } from '../lib/music';

/** HUD di header: level, bilah XP, dan streak. Memberi tahu bila progres tidak bisa disimpan. */
export default function StatusBar() {
  const state = useProgress();
  const [mounted, setMounted] = useState(false);
  const [toast, setToast] = useState<number | null>(null);
  const lastLevel = useRef<number | null>(null);
  const lastBadges = useRef<number | null>(null);
  useEffect(() => {
    setMounted(true);
    installNavSounds();
    installMusic();
  }, []);

  const { level, into, per } = levelOf(state.xp);
  const unsaved = mounted && !progress.isPersistent();

  // Lencana baru (mis. streak 3 hari) berbunyi; dipasang sebelum efek naik level supaya naik level yang menang bila bersamaan.
  const badgeCount = state.badges.length;
  useEffect(() => {
    if (!mounted) return;
    if (lastBadges.current !== null && badgeCount > lastBadges.current) play('lencana');
    lastBadges.current = badgeCount;
  }, [badgeCount, mounted]);

  // Banner "naik level" hanya muncul saat level bertambah setelah halaman dimuat.
  useEffect(() => {
    if (!mounted) return;
    if (lastLevel.current !== null && level > lastLevel.current) {
      setToast(level);
      play('levelup');
      const t = setTimeout(() => setToast(null), 3500);
      lastLevel.current = level;
      return () => clearTimeout(t);
    }
    lastLevel.current = level;
  }, [level, mounted]);

  return (
    <div className="hud" aria-label="Status belajar">
      {unsaved && (
        <span className="chip-note" role="status">
          Progres tidak tersimpan
        </span>
      )}
      <span className="chip chip-level" title={`${into}/${per} XP menuju level berikutnya`}>
        LV {level}
      </span>
      <span className="xpbar" role="progressbar" aria-label="XP menuju level berikutnya" aria-valuenow={into} aria-valuemin={0} aria-valuemax={per}>
        <span style={{ width: `${(into / per) * 100}%` }} />
      </span>
      <span className="chip" title="Total XP">
        <PixelIcon name="star" size={16} className="c-yellow" />
        <span aria-label={`${state.xp} XP`}>{state.xp}</span>
      </span>
      <span className="chip" title="Streak belajar harian">
        <PixelIcon name="flame" size={16} className="c-orange" />
        <span aria-label={`streak ${state.streak.count} hari`}>{state.streak.count}</span>
      </span>
      <SoundToggle />
      <MusicToggle />
      {toast !== null && (
        <div className="levelup" role="status">
          <PixelIcon name="star" size={20} className="c-yellow" /> LEVEL UP! Kamu naik ke level {toast}
        </div>
      )}
    </div>
  );
}
