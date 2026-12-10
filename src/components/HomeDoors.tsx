import { currentMission, missionHref } from '../lib/adventure';
import { flatLessons, lessonHref } from '../lib/curriculum';
import { useProgress } from '../lib/progressClient';
import PixelIcon from './PixelIcon';

/** Dua pintu di Beranda: Pustaka (materi bebas) dan Petualangan (misi urut), masing-masing dengan tempat lanjutnya. */
export default function HomeDoors({ playable }: { playable: string[] }) {
  const state = useProgress();
  const all = flatLessons();
  const last = all.find((x) => x.lesson.id === state.lastRead);
  const nextId = currentMission(playable, state.lessons);
  const next = all.find((x) => x.lesson.id === nextId);

  return (
    <div className="home-doors">
      <a className="home-door" href={last ? lessonHref(last.chapter, last.lesson) : '/pustaka/'}>
        <span className="home-door-icon" data-kind="pustaka">
          <PixelIcon name="book" size={32} />
        </span>
        <span className="home-door-text">
          <b>Pustaka</b>
          <small>Semua materi terbuka. Baca bab mana saja, lalu cek pemahamanmu.</small>
          <em>{last ? `Lanjut membaca ${last.lesson.id}` : 'Mulai membaca'}</em>
        </span>
        <span className="home-door-go" aria-hidden="true">›</span>
      </a>
      <a className="home-door" href={next ? missionHref(next.chapter.id, next.lesson.slug) : '/petualangan/'}>
        <span className="home-door-icon" data-kind="petualangan">
          <PixelIcon name="flag" size={32} />
        </span>
        <span className="home-door-text">
          <b>Petualangan</b>
          <small>Bantu warga Kampung Matriks dengan misi berurutan per bab.</small>
          <em>{next ? `${Object.keys(state.lessons).length ? 'Misi berikutnya' : 'Mulai misi'} ${next.lesson.id}` : 'Lihat peta misi'}</em>
        </span>
        <span className="home-door-go" aria-hidden="true">›</span>
      </a>
    </div>
  );
}
