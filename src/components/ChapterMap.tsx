import { curriculum, lessonHref } from '../lib/curriculum';
import { progress, useProgress } from '../lib/progressClient';

/** Peta Materi: daftar bab dan pelajaran dengan status selesai/terkunci. */
export default function ChapterMap() {
  useProgress(); // render ulang saat progres berubah

  return (
    <div>
      {curriculum.map((chapter, ci) => {
        const unlocked = progress.isChapterUnlocked(chapter.id);
        const doneCount = chapter.lessons.filter((l) => progress.isLessonDone(l.id)).length;
        const pct = Math.round((doneCount / chapter.lessons.length) * 100);
        return (
          <section key={chapter.id} className="card chapter" data-locked={!unlocked}>
            <div className="chapter-head">
              <h2>
                {unlocked ? '' : '🔒 '}Bab {ci + 1}. {chapter.title}
              </h2>
              <span className="muted">
                {doneCount}/{chapter.lessons.length}
              </span>
            </div>
            <div className="progress" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
              <span style={{ width: `${pct}%` }} />
            </div>
            <ul className="lesson-list">
              {chapter.lessons.map((lesson) => {
                const done = progress.isLessonDone(lesson.id);
                const open = progress.isLessonUnlocked(lesson.id);
                const label = `${lesson.id} ${lesson.title}`;
                return (
                  <li key={lesson.id}>
                    {open ? (
                      <a href={lessonHref(chapter, lesson)}>
                        <span aria-hidden="true">{done ? '✅' : '▶️'}</span> {label}
                      </a>
                    ) : (
                      <span className="lesson-locked">
                        <span aria-hidden="true">🔒</span> {label}
                      </span>
                    )}
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
