import { worldOf } from '../lib/story';
import NpcSprite from './NpcSprite';
import { curriculum } from '../lib/curriculum';
import { missionHref, missionStates } from '../lib/adventure';
import { useProgress } from '../lib/progressClient';
import PixelIcon from './PixelIcon';
import VektorFace from './VektorFace';

/** Peta Petualangan: tiap bab adalah satu dunia, tiap subbab satu misi. Misi terbuka berurutan. */
export default function AdventureMap({ playable }: { playable: string[] }) {
  const progressState = useProgress();
  const states = missionStates(playable, progressState.lessons);

  return (
    <div className="worlds">
      {curriculum.map((chapter, ci) => {
        const unlocked = chapter.lessons.some((l) => states[l.id] === 'done' || states[l.id] === 'current');
        const doneCount = chapter.lessons.filter((l) => states[l.id] === 'done').length;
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
                const state = states[lesson.id];
                const done = state === 'done';
                const isCurrent = state === 'current';
                const open = done || isCurrent;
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
                      <small>{state === 'soon' ? `Misi ${lesson.id} · segera hadir` : `Misi ${lesson.id}`}</small>
                      {lesson.title}
                    </span>
                    {isCurrent && <VektorFace mood="semangat" crop="head" size={48} title="Kamu di sini" />}
                  </>
                );
                return (
                  <li key={lesson.id} data-state={state}>
                    {open ? (
                      <a className="level" href={missionHref(chapter.id, lesson.slug)}>
                        {inner}
                      </a>
                    ) : (
                      <span className="level level-locked" aria-label={`${lesson.id} ${lesson.title}, ${state === 'soon' ? 'segera hadir' : 'terkunci'}`}>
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
