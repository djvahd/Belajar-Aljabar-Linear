import { worldOf } from '../lib/story';
import NpcSprite from './NpcSprite';
import { curriculum, lessonHref } from '../lib/curriculum';
import { progress, useProgress } from '../lib/progressClient';
import PixelIcon from './PixelIcon';
import VektorFace from './VektorFace';

/** Peta Materi: tiap bab adalah satu dunia, tiap pelajaran adalah satu level di jalurnya. */
export default function ChapterMap() {
  useProgress(); // render ulang saat progres berubah

  // Level yang sedang dimainkan: pelajaran pertama yang terbuka tetapi belum selesai.
  const current = curriculum
    .flatMap((c) => c.lessons)
    .find((l) => progress.isLessonUnlocked(l.id) && !progress.isLessonDone(l.id));

  return (
    <div className="worlds">
      {curriculum.map((chapter, ci) => {
        const unlocked = progress.isChapterUnlocked(chapter.id);
        const doneCount = chapter.lessons.filter((l) => progress.isLessonDone(l.id)).length;
        const pct = Math.round((doneCount / chapter.lessons.length) * 100);
        return (
          <section key={chapter.id} className="card world" data-locked={!unlocked}>
            <div className="chapter-head">
              <div>
                <span className="world-tag">DUNIA {ci + 1}{worldOf(chapter.id) ? ` · ${worldOf(chapter.id)!.place}` : ''}</span>
                <h2>{chapter.title}</h2>
                {worldOf(chapter.id) && (
                  <p className="world-npc">
                    <NpcSprite look={worldOf(chapter.id)!.look} size={24} crop="head" />
                    {worldOf(chapter.id)!.npc}
                  </p>
                )}
              </div>
              <span className="chip">
                {doneCount}/{chapter.lessons.length}
              </span>
            </div>
            <div className="progress" role="progressbar" aria-label={`Progres ${chapter.title}`} aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
              <span style={{ width: `${pct}%` }} />
            </div>
            <ol className="levels">
              {chapter.lessons.map((lesson) => {
                const done = progress.isLessonDone(lesson.id);
                const open = progress.isLessonUnlocked(lesson.id);
                const isCurrent = current?.id === lesson.id;
                const state = done ? 'done' : isCurrent ? 'current' : open ? 'open' : 'locked';
                const inner = (
                  <>
                    <span className="node" data-state={state}>
                      {done ? (
                        <PixelIcon name="check" size={28} />
                      ) : open ? (
                        <span className="node-num">{lesson.id}</span>
                      ) : (
                        <PixelIcon name="lock" size={24} />
                      )}
                    </span>
                    <span className="level-title">
                      <small>Level {lesson.id}</small>
                      {lesson.title}
                    </span>
                    {isCurrent && <VektorFace mood="semangat" crop="head" size={48} title="Kamu di sini" />}
                  </>
                );
                return (
                  <li key={lesson.id} data-state={state}>
                    {open ? (
                      <a className="level" href={lessonHref(chapter, lesson)}>
                        {inner}
                      </a>
                    ) : (
                      <span className="level level-locked" aria-label={`${lesson.id} ${lesson.title}, terkunci`}>
                        {inner}
                      </span>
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
