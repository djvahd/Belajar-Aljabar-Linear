import { curriculum, flatLessons, lessonHref } from '../lib/curriculum';
import { useProgress } from '../lib/progressClient';
import PixelIcon from './PixelIcon';

/** Pustaka: semua bab dan materi, bebas dipilih. Tanda ✓ untuk materi yang sudah dibaca sampai akhir. */
export default function LibraryList({ written }: { written: string[] }) {
  const state = useProgress();
  const read = state.read ?? {};
  const last = flatLessons().find((x) => x.lesson.id === state.lastRead);

  return (
    <div className="library">
      {last && (
        <a className="card library-resume" href={lessonHref(last.chapter, last.lesson)}>
          <small>Lanjut membaca</small>
          <b>
            {last.lesson.id} {last.lesson.title}
          </b>
          <span aria-hidden="true">→</span>
        </a>
      )}
      {curriculum.map((chapter, ci) => {
        const readCount = chapter.lessons.filter((l) => read[l.id]).length;
        return (
          <section key={chapter.id} className="card library-chapter">
            <header>
              <span className="world-tag">BAB {ci + 1}</span>
              <h2>{chapter.title}</h2>
              <span className="chip">
                {readCount}/{chapter.lessons.length} dibaca
              </span>
            </header>
            <ol>
              {chapter.lessons.map((lesson) => {
                const ready = written.includes(lesson.id);
                const done = Boolean(read[lesson.id]);
                const body = (
                  <>
                    <span className="library-no">{done ? <PixelIcon name="check" size={20} /> : lesson.id}</span>
                    <span className="library-title">{lesson.title}</span>
                    {!ready && <small className="library-soon">segera hadir</small>}
                  </>
                );
                return (
                  <li key={lesson.id} data-done={done || undefined}>
                    {ready ? (
                      <a href={lessonHref(chapter, lesson)}>{body}</a>
                    ) : (
                      <span aria-disabled="true">{body}</span>
                    )}
                  </li>
                );
              })}
            </ol>
          </section>
        );
      })}
    </div>
  );
}
