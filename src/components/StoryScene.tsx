import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { curriculum } from '../lib/curriculum';
import { CANVAS, SCENE_PX } from '../lib/mascotSprite';
import type { Px } from '../lib/pixel';
import { useProgress } from '../lib/progressClient';
import {
  GROUND,
  SCALE,
  SCENE_H,
  SCENE_W,
  TITLE_GROUND,
  TITLE_TOWER_X,
  paintTitle,
  paintWorld,
  scenePalette,
  withSky,
} from '../lib/scene';
import { PROLOGUE, WORLDS, linesFor, villageStatus, worldOf } from '../lib/story';
import Bubble, { type Anchor } from './Bubble';
import { NPC_H, NPC_W, npcPixels } from './NpcSprite';

/** Langit tambahan di atas adegan level (petak kasar), tempat gelembung ucapan. */
const EXTRA_SKY = 12;
const TITLE_WALL = '#7a5a8a';

interface Actor {
  px: Px[];
  x: number;
  y: number;
  w: number;
  h: number;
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

const rgbCache = new Map<string, [number, number, number]>();
function rgb(hex: string): [number, number, number] {
  let v = rgbCache.get(hex);
  if (!v) {
    const n = parseInt(hex.slice(1), 16);
    v = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    rgbCache.set(hex, v);
  }
  return v;
}

/**
 * Panggung piksel: adegan digambar sekali ke canvas pada resolusi aslinya, lalu diperbesar dengan
 * skala bulat piksel layar (seperti Hyper Sheets), sehingga setiap piksel sama besar dan tajam.
 * fit: selebar mungkin di dalam wadah. cover: menutupi wadah, sisanya terpotong (layar awal).
 * Tokoh digambar sebagai SVG di atasnya dengan ukuran yang sama supaya bisa dianimasikan CSS.
 */
function PixelStage({
  rows,
  palette,
  actors,
  mode,
  label,
  className,
  children,
}: {
  rows: string[];
  palette: Record<string, string>;
  actors: Actor[];
  mode: 'fit' | 'cover';
  label: string;
  className?: string;
  children?: ReactNode;
}) {
  const outer = useRef<HTMLDivElement>(null);
  const cvs = useRef<HTMLCanvasElement>(null);
  const [box, setBox] = useState<{ w: number; h: number; dpr: number } | null>(null);
  const W = rows[0]?.length ?? 1;
  const H = rows.length || 1;

  useLayoutEffect(() => {
    const el = outer.current;
    if (!el) return;
    const measure = () => {
      const r = el.getBoundingClientRect();
      const next = { w: Math.round(r.width), h: Math.round(r.height), dpr: window.devicePixelRatio || 1 };
      setBox((b) => (b && b.w === next.w && b.h === next.h && b.dpr === next.dpr ? b : next));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const ctx = cvs.current?.getContext('2d');
    if (!ctx) return;
    const img = ctx.createImageData(W, H);
    for (let y = 0; y < H; y++) {
      const row = rows[y];
      for (let x = 0; x < W; x++) {
        const hex = palette[row[x]];
        if (!hex) continue;
        const [r, g, b] = rgb(hex);
        const i = (y * W + x) * 4;
        img.data[i] = r;
        img.data[i + 1] = g;
        img.data[i + 2] = b;
        img.data[i + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }, [rows, palette, W, H]);

  let style: CSSProperties = mode === 'fit' ? { width: '100%', aspectRatio: `${W} / ${H}` } : { width: '100%', height: '100%' };
  if (box && box.w > 0) {
    const d = box.dpr;
    const s =
      mode === 'fit'
        ? Math.max(1, Math.floor((box.w * d) / W))
        : Math.max(1, Math.ceil(Math.max((box.w * d) / W, (box.h * d) / H)));
    const cw = (W * s) / d;
    const ch = (H * s) / d;
    style = { width: `${cw}px`, height: `${ch}px` };
    // Layar awal: tengah-bawah, dibulatkan ke piksel layar supaya tidak buram.
    if (mode === 'cover') {
      style.left = `${Math.round(((box.w - cw) / 2) * d) / d}px`;
      style.top = `${Math.round((box.h - ch) * d) / d}px`;
    }
  }

  return (
    <div ref={outer} className={`pixel-outer pixel-${mode}${className ? ` ${className}` : ''}`}>
      <div className="pixel-stage" style={style}>
        <canvas ref={cvs} width={W} height={H} role="img" aria-label={label} />
        <svg className="pixel-actors" viewBox={`0 0 ${W} ${H}`} shapeRendering="crispEdges" aria-hidden="true">
          {actors.map((a) => (
            <g
              key={a.label}
              className={`actor${a.walking ? ' walking' : ''}`}
              data-who={a.who}
              data-happy={a.happy ? 'true' : undefined}
              style={{ transform: `translate(${a.x}px, ${a.y}px)` }}
            >
              <rect x={3} y={a.h - 1} width={a.w - 6} height="2" fill="rgba(8, 12, 30, 0.35)" />
              <rect x={6} y={a.h + 1} width={a.w - 12} height="1" fill="rgba(8, 12, 30, 0.25)" />
              <g className="actor-body">
                {a.px.map((p) => (
                  <rect key={`${p.x}-${p.y}`} x={p.x} y={p.y} width="1" height="1" fill={p.c} />
                ))}
              </g>
            </g>
          ))}
        </svg>
        {children}
      </div>
    </div>
  );
}

const alignFor = (pct: number): Anchor['align'] => (pct < 35 ? 'left' : pct > 65 ? 'right' : 'center');

/** Titik jangkar gelembung di atas kepala tokoh, dalam persen panggung. */
function anchorPct(cx: number, headTop: number, w: number, h: number, force?: Anchor['align']): Anchor {
  const pct = (cx / w) * 100;
  const align = force ?? alignFor(pct);
  const left = align === 'left' ? pct - 3 : align === 'right' ? pct + 3 : pct;
  return { left: `${left}%`, bottom: `${((h - headTop + 3) / h) * 100}%`, align };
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
  const rows = useMemo(() => (world ? withSky(paintWorld(world.scene, done, allDone), EXTRA_SKY * SCALE) : []), [world, key]);
  const palette = useMemo(() => scenePalette(world?.look.wall ?? TITLE_WALL), [world]);
  const vx = Math.round((14 + (ids.length ? doneCount / ids.length : 0) * 30) * SCALE);
  const walking = useWalking(vx);
  if (!world) return null;

  const W = SCENE_W * SCALE;
  const H = (SCENE_H + EXTRA_SKY) * SCALE;
  const ground = (GROUND + EXTRA_SKY) * SCALE;
  const thisDone = lessonId ? state.lessons[lessonId] === true : false;
  const nx = Math.round(64.5 * SCALE - NPC_W / 2);
  const vTop = ground - CANVAS.h;
  const nTop = ground - NPC_H;
  const actors: Actor[] = [
    { px: SCENE_PX, x: vx, y: vTop, w: CANVAS.w, h: CANVAS.h, label: 'Vektor si rubah', who: 'vektor', happy: thisDone, walking },
    { px: npcPixels(world.look), x: nx, y: nTop, w: NPC_W, h: NPC_H, label: world.npc, who: 'npc' },
  ];
  const lines = linesFor(world, lessonId, ids, state.lessons);

  return (
    <section className="story" aria-label={`Cerita: ${world.place}, bersama ${world.npc}`}>
      <PixelStage rows={rows} palette={palette} actors={actors} mode="fit" className="story-scene" label={`${world.place}: Vektor dan ${world.npc}`}>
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
            vektor: anchorPct(vx + CANVAS.w / 2, vTop, W, H),
            npc: anchorPct(nx + NPC_W / 2, nTop, W, H),
          }}
        />
      </PixelStage>
    </section>
  );
}

/** Beranda: layar awal penuh berisi Kampung Matriks dengan Menara Grid, judul, dan tombol mulai. */
export function TitleScreen({ children }: { children?: ReactNode }) {
  const state = useProgress();
  const lit = curriculum.filter((c) => c.lessons.every((l) => state.lessons[l.id])).length;
  const total = curriculum.length;
  const rows = useMemo(() => paintTitle(lit, total), [lit, total]);
  const palette = useMemo(() => scenePalette(TITLE_WALL), []);
  const next = WORLDS[Math.min(lit, WORLDS.length - 1)];
  const W = rows[0].length;
  const H = rows.length;
  // Tokoh berdiri di rumput depan, di kiri dan kanan jalan, supaya tidak menabrak rumah.
  const foot = (TITLE_GROUND + 9) * SCALE;
  const vx = TITLE_TOWER_X * SCALE - 42;
  const vTop = foot - CANVAS.h;
  const nx = TITLE_TOWER_X * SCALE + 22;
  const actors: Actor[] = [{ px: SCENE_PX, x: vx, y: vTop, w: CANVAS.w, h: CANVAS.h, label: 'Vektor si rubah', who: 'vektor' }];
  if (lit < total) actors.push({ px: npcPixels(next.look), x: nx, y: foot - NPC_H, w: NPC_W, h: NPC_H, label: next.npc, who: 'npc' });
  const lines = [...PROLOGUE, villageStatus(lit, total)];

  return (
    <section className="title-screen" aria-label="Kampung Matriks">
      <PixelStage rows={rows} palette={palette} actors={actors} mode="cover" label="Kampung Matriks dengan Menara Grid">
        <Bubble key={lit} lines={lines} anchors={{ vektor: anchorPct(vx + CANVAS.w / 2, vTop, W, H, 'left') }} />
      </PixelStage>
      <div className="title-copy">{children}</div>
      <span className="story-lamps title-lamps" aria-label={`Lampu menara menyala ${lit} dari ${total}`}>
        {curriculum.map((c, i) => (
          <i key={c.id} data-on={i < lit} />
        ))}
      </span>
    </section>
  );
}
