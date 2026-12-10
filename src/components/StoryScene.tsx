import { useEffect, useMemo, useRef, useState } from 'react';
import { curriculum } from '../lib/curriculum';
import { useProgress } from '../lib/progressClient';
import { SCENE_H, SCENE_PALETTE, SCENE_W, paintVillage, paintWorld, shade, toRuns } from '../lib/scene';
import { PROLOGUE, WORLDS, linesFor, villageStatus, worldOf } from '../lib/story';
import Dialog from './Dialog';
import NpcSprite from './NpcSprite';
import VektorFace from './VektorFace';

function SceneArt({ rows, wall }: { rows: string[]; wall: string }) {
  const runs = useMemo(() => toRuns(rows, { ...SCENE_PALETTE, w: wall, v: shade(wall) }), [rows, wall]);
  return (
    <svg viewBox={`0 0 ${SCENE_W} ${SCENE_H}`} shapeRendering="crispEdges" aria-hidden="true">
      {runs.map((r) => (
        <rect key={`${r.x}-${r.y}`} x={r.x} y={r.y} width={r.w} height="1" fill={r.c} />
      ))}
    </svg>
  );
}

/** Vektor berjalan (melompat kecil) setiap posisinya berubah. */
function useWalking(left: number): boolean {
  const [walking, setWalking] = useState(false);
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    setWalking(true);
    const t = window.setTimeout(() => setWalking(false), 1200);
    return () => window.clearTimeout(t);
  }, [left]);
  return walking;
}

/**
 * Adegan cerita satu dunia. Tanpa lessonId: warga memperkenalkan diri.
 * Dengan lessonId: percakapan permintaan, lalu terima kasih setelah level selesai.
 */
export default function StoryScene({ chapterId, lessonId }: { chapterId: string; lessonId?: string }) {
  const state = useProgress();
  const world = worldOf(chapterId);
  const ids = curriculum.find((c) => c.id === chapterId)?.lessons.map((l) => l.id) ?? [];
  const done = ids.map((id) => state.lessons[id] === true);
  const doneCount = done.filter(Boolean).length;
  const allDone = ids.length > 0 && doneCount === ids.length;
  const key = done.join();
  const rows = useMemo(() => (world ? paintWorld(world.scene, done, allDone) : []), [world, key]);
  const left = 3 + (ids.length ? doneCount / ids.length : 0) * 28;
  const walking = useWalking(left);
  if (!world) return null;

  const lines = linesFor(world, lessonId, ids, state.lessons);
  const thisDone = lessonId ? state.lessons[lessonId] === true : false;

  return (
    <section className="story" aria-label={`Cerita: ${world.place}, bersama ${world.npc}`}>
      <div className="story-scene">
        <SceneArt rows={rows} wall={world.look.wall} />
        <div className={`story-actor story-vektor${walking ? ' walking' : ''}`} style={{ left: `${left}%` }}>
          <VektorFace mood={thisDone ? 'senang' : 'semangat'} size={96} />
        </div>
        <div className="story-actor story-npc">
          <NpcSprite look={world.look} />
        </div>
        <span className="story-place">{world.place}</span>
        <span className="story-lamps" aria-label={`Jendela menyala ${doneCount} dari ${ids.length}`}>
          {done.map((d, i) => (
            <i key={i} data-on={d} />
          ))}
        </span>
      </div>
      <Dialog key={lines.map((l) => l.text).join('|')} lines={lines} npc={{ name: world.npc, look: world.look }} />
    </section>
  );
}

/** Beranda: Kampung Matriks dengan Menara Grid. Satu lampu menara per dunia yang selesai. */
export function VillageScene() {
  const state = useProgress();
  const lit = curriculum.filter((c) => c.lessons.every((l) => state.lessons[l.id])).length;
  const total = curriculum.length;
  const rows = useMemo(() => paintVillage(lit, total), [lit, total]);
  const lines = [...PROLOGUE, villageStatus(lit, total)];
  const next = WORLDS[Math.min(lit, WORLDS.length - 1)];

  return (
    <section className="story story-village" aria-label="Cerita Kampung Matriks">
      <div className="story-scene">
        <SceneArt rows={rows} wall="#7a5a8a" />
        <div className="story-actor story-vektor" style={{ left: '30%' }}>
          <VektorFace mood={lit >= total ? 'senang' : 'semangat'} size={96} />
        </div>
        {lit < total && (
          <div className="story-actor story-npc story-npc-guest">
            <NpcSprite look={next.look} />
          </div>
        )}
        <span className="story-place">Kampung Matriks</span>
        <span className="story-lamps" aria-label={`Lampu menara menyala ${lit} dari ${total}`}>
          {curriculum.map((c, i) => (
            <i key={c.id} data-on={i < lit} />
          ))}
        </span>
      </div>
      <Dialog key={lit} lines={lines} />
    </section>
  );
}
