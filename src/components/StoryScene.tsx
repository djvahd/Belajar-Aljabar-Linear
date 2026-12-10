import { useEffect, useMemo, useRef, useState } from 'react';
import { curriculum } from '../lib/curriculum';
import { MINI_PX, MINI_ROWS, PALETTE } from '../lib/mascotSprite';
import type { Px } from '../lib/pixel';
import { useProgress } from '../lib/progressClient';
import {
  GROUND,
  SCENE_H,
  SCENE_PALETTE,
  SCENE_W,
  TITLE_GROUND,
  TITLE_H,
  TITLE_TOWER_X,
  TITLE_W,
  paintTitle,
  paintWorld,
  shade,
  toRuns,
  withSky,
} from '../lib/scene';
import { PROLOGUE, WORLDS, linesFor, villageStatus, worldOf, type Look } from '../lib/story';
import Bubble, { type Anchor } from './Bubble';
import { NPC_H, NPC_W, npcPixels } from './NpcSprite';

/** Ukuran piksel tokoh terhadap petak adegan: tokoh sedikit lebih halus dari latar. */
const ACTOR_SCALE = 0.75;
/** Langit tambahan di atas adegan level, tempat gelembung ucapan. */
const EXTRA_SKY = 12;

interface Actor {
  px: Px[];
  x: number;
  y: number;
  label: string;
  who: 'vektor' | 'npc';
  happy?: boolean;
  walking?: boolean;
}

/** Vektor berjalan (melompat kecil) selama posisinya berubah, lalu berhenti. */
function useWalking(x: number): boolean {
  const prev = useRef(x);
  const [walking, setWalking] = useState(false);
  useEffect(() => {
    if (prev.current === x) return;
    prev.current = x;
    setWalking(true);
    const t = window.setTimeout(() => setWalking(false), 1200);
    return () => window.clearTimeout(t);
  }, [x]);
  return walking;
}

const vektorPx = MINI_PX.map((p) => ({ ...p, c: PALETTE[p.c] ?? p.c }));
const MINI_W = MINI_ROWS[0].length;
const MINI_H = MINI_ROWS.length;

function Scene({ rows, wall, actors, slice = false }: { rows: string[]; wall: string; actors: Actor[]; slice?: boolean }) {
  const runs = useMemo(() => toRuns(rows, { ...SCENE_PALETTE, w: wall, v: shade(wall) }), [rows, wall]);
  const w = rows[0].length;
  const h = rows.length;
  return (
    <svg
      viewBox={`0 0 ${w} ${h}`}
      preserveAspectRatio={slice ? 'xMidYMax slice' : 'xMidYMid meet'}
      shapeRendering="crispEdges"
      role="img"
      aria-label={actors.map((a) => a.label).join(', ')}
    >
      {runs.map((r) => (
        <rect key={`${r.x}-${r.y}`} x={r.x} y={r.y} width={r.w} height="1" fill={r.c} />
      ))}
      {actors.map((a) => (
        <g
          key={a.label}
          className={`actor${a.walking ? ' walking' : ''}`}
          data-who={a.who}
          data-happy={a.happy ? 'true' : undefined}
          style={{ transform: `translate(${a.x}px, ${a.y}px) scale(${ACTOR_SCALE})` }}
        >
          <g className="actor-body">
            {a.px.map((p) => (
              <rect key={`${p.x}-${p.y}`} x={p.x} y={p.y} width="1" height="1" fill={p.c} />
            ))}
          </g>
        </g>
      ))}
    </svg>
  );
}

const alignFor = (pct: number): Anchor['align'] => (pct < 35 ? 'left' : pct > 65 ? 'right' : 'center');

/** Titik jangkar gelembung di atas kepala tokoh, dalam persen adegan (tanpa terpotong). */
function anchorPct(cx: number, headTop: number, w: number, h: number): Anchor {
  const pct = (cx / w) * 100;
  const align = alignFor(pct);
  const left = align === 'left' ? pct - 3 : align === 'right' ? pct + 3 : pct;
  return { left: `${left}%`, bottom: `${((h - headTop + 1.5) / h) * 100}%`, align };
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
  const rows = useMemo(() => (world ? withSky(paintWorld(world.scene, done, allDone), EXTRA_SKY) : []), [world, key]);
  const vx = 14 + (ids.length ? doneCount / ids.length : 0) * 30;
  const walking = useWalking(vx);
  if (!world) return null;

  const h = SCENE_H + EXTRA_SKY;
  const ground = GROUND + EXTRA_SKY;
  const thisDone = lessonId ? state.lessons[lessonId] === true : false;
  const nx = 64.5 - (NPC_W * ACTOR_SCALE) / 2;
  const vTop = ground - MINI_H * ACTOR_SCALE;
  const nTop = ground - NPC_H * ACTOR_SCALE;
  const actors: Actor[] = [
    { px: vektorPx, x: vx, y: vTop, label: 'Vektor si rubah', who: 'vektor', happy: thisDone, walking },
    { px: npcPixels(world.look), x: nx, y: nTop, label: world.npc, who: 'npc' },
  ];
  const lines = linesFor(world, lessonId, ids, state.lessons);

  return (
    <section className="story" aria-label={`Cerita: ${world.place}, bersama ${world.npc}`}>
      <div className="story-scene">
        <Scene rows={rows} wall={world.look.wall} actors={actors} />
        <span className="story-place">{world.place}</span>
        <span className="story-lamps" aria-label={`Jendela menyala ${doneCount} dari ${ids.length}`}>
          {done.map((d, i) => (
            <i key={i} data-on={d} />
          ))}
        </span>
        <Bubble
          key={lines.map((l) => l.text).join('|')}
          lines={lines}
          npcName={world.npc}
          anchors={{
            vektor: anchorPct(vx + (MINI_W * ACTOR_SCALE) / 2, vTop, SCENE_W, h),
            npc: anchorPct(64.5, nTop, SCENE_W, h),
          }}
        />
      </div>
    </section>
  );
}

/** Jangkar gelembung di layar awal: adegan dipotong mengikuti layar, jadi posisinya dihitung dengan --u (satu petak). */
function anchorTitle(cx: number, headTop: number, align: Anchor['align']): Anchor {
  const shift = align === 'left' ? -3 : align === 'right' ? 3 : 0;
  return {
    left: `calc(50cqw + ${cx + shift - TITLE_W / 2} * var(--u))`,
    bottom: `calc(${TITLE_H - headTop + 2} * var(--u))`,
    align,
  };
}

/** Beranda: layar awal penuh berisi Kampung Matriks dengan Menara Grid, judul, dan tombol mulai. */
export function TitleScreen({ children }: { children?: React.ReactNode }) {
  const state = useProgress();
  const lit = curriculum.filter((c) => c.lessons.every((l) => state.lessons[l.id])).length;
  const total = curriculum.length;
  const rows = useMemo(() => paintTitle(lit, total), [lit, total]);
  const next: Look = WORLDS[Math.min(lit, WORLDS.length - 1)].look;
  const nextName = WORLDS[Math.min(lit, WORLDS.length - 1)].npc;
  const vx = TITLE_TOWER_X - 22;
  const vTop = TITLE_GROUND - MINI_H * ACTOR_SCALE;
  const nx = TITLE_TOWER_X + 14;
  const actors: Actor[] = [{ px: vektorPx, x: vx, y: vTop, label: 'Vektor si rubah', who: 'vektor' }];
  if (lit < total) actors.push({ px: npcPixels(next), x: nx, y: TITLE_GROUND - NPC_H * ACTOR_SCALE, label: nextName, who: 'npc' });
  const lines = [...PROLOGUE, villageStatus(lit, total)];

  return (
    <section className="title-screen" aria-label="Kampung Matriks">
      <Scene rows={rows} wall="#7a5a8a" actors={actors} slice />
      <div className="title-copy">{children}</div>
      <span className="story-lamps title-lamps" aria-label={`Lampu menara menyala ${lit} dari ${total}`}>
        {curriculum.map((c, i) => (
          <i key={c.id} data-on={i < lit} />
        ))}
      </span>
      <Bubble key={lit} lines={lines} anchors={{ vektor: anchorTitle(vx + (MINI_W * ACTOR_SCALE) / 2, vTop, 'left') }} />
    </section>
  );
}
