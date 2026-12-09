import { curriculum, flatLessons, lessonHref } from '../lib/curriculum';
import { progress, useProgress } from '../lib/progressClient';

/** Tombol "Mulai belajar" / "Lanjutkan" menuju pelajaran terbuka pertama yang belum selesai. */
export default function ContinueButton() {
  const state = useProgress();
  const next = flatLessons().find(
    ({ lesson }) => progress.isLessonUnlocked(lesson.id) && !progress.isLessonDone(lesson.id),
  );
  const started = Object.keys(state.lessons).length > 0 || state.xp > 0;

  if (!next) {
    return (
      <a className="btn btn-primary" href="/peta/">
        Semua bab selesai! Lihat peta
      </a>
    );
  }
  const first = curriculum[0].lessons[0];
  const href = started ? lessonHref(next.chapter, next.lesson) : lessonHref(curriculum[0], first);
  return (
    <a className="btn btn-primary" href={href}>
      {started ? 'Lanjutkan belajar' : 'Mulai belajar'}
    </a>
  );
}
