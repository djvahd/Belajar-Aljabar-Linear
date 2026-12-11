import { findAmbient, paintAmbient } from '../lib/ambient';
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { curriculum } from '../lib/curriculum';
import { CANVAS, SCENE_PX, SCENE_SAD_PX } from '../lib/mascotSprite';
import type { Px } from '../lib/pixel';
import { useProgress } from '../lib/progressClient';
import {
  GROUND,
  SCALE,
  TITLE_GROUND,
  TITLE_TOWER_X,
  paintTitle,
  paintWorld,
  scenePalette,
} from '../lib/scene';
import { WORLDS, worldOf } from '../lib/story';
import NpcSprite, { NPC_H, NPC_W, npcPixels } from './NpcSprite';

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
  sad?: boolean;
  /** Lampu ide di atas kepala (petunjuk sedang dibuka). */
  idea?: boolean;
  walking?: boolean;
}

/** Lampu ide 5x7 piksel di atas kepala Vektor: bola kuning, kilau putih, ulir abu. */
const IDEA_PX: Px[] = [
  ' yyy ',
  'yyWyy',
  'yyyyy',
  'yyyyy',
  ' yyy ',
  ' ggg ',
  '  g  ',
].flatMap((row, y) =>
  [...row].flatMap((ch, x) => (ch === ' ' ? [] : [{ x: 15 + x, y: y - 9, c: ch === 'y' ? '#ffd23f' : ch === 'W' ? '#fff8d6' : '#8a93a6' }])),
);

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
  footer,
}: {
  rows: string[];
  palette: Record<string, string>;
  actors: Actor[];
  mode: 'fit' | 'cover';
  label: string;
  className?: string;
  children?: ReactNode;
  /** Ditempel tepat di bawah adegan, selebar adegan (panel dialog). */
  footer?: ReactNode;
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
    outer.current?.setAttribute('data-painted', '');
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    // Bintang berkedip dan rumput bergoyang, sekitar 8 bingkai per detik supaya terasa seperti pixel art.
    const amb = findAmbient(rows, (ch) => (palette[ch] ? rgb(palette[ch]) : null));
    if (!amb.stars.length && !amb.tufts.length) return;
    const base = img.data.slice();
    const t0 = performance.now();
    const id = window.setInterval(() => {
      if (document.hidden) return;
      paintAmbient(img, base, amb, (performance.now() - t0) / 1000);
      ctx.putImageData(img, 0, 0);
    }, 125);
    return () => window.clearInterval(id);
  }, [rows, palette, W, H]);

  let style: CSSProperties = mode === 'fit' ? { width: '100%', aspectRatio: `${W} / ${H}` } : { width: '100%', height: '100%' };
  let art: CSSProperties | undefined;
  if (box && box.w > 0) {
    const d = box.dpr;
    let s =
      mode === 'fit'
        ? Math.max(1, Math.floor((box.w * d) / W))
        : Math.max(1, Math.ceil(Math.max((box.w * d) / W, (box.h * d) / H)));
    // Di layar sempit skala bulat bisa menyisakan banyak ruang kosong: naikkan satu tingkat dan potong sedikit sisi kiri-kanan.
    if (mode === 'fit' && (W * s) / d < box.w * 0.85) s += 1;
    const cw = (W * s) / d;
    const ch = (H * s) / d;
    style = { width: `${cw}px`, height: `${ch}px` };
    if (mode === 'fit' && cw > box.w) {
      style.width = `${box.w}px`;
      art = { width: `${cw}px`, left: `${Math.round(((box.w - cw) / 2) * d) / d}px` };
    }
    // Layar awal: tengah-bawah, dibulatkan ke piksel layar supaya tidak buram.
    if (mode === 'cover') {
      style.left = `${Math.round(((box.w - cw) / 2) * d) / d}px`;
      style.top = `${Math.round((box.h - ch) * d) / d}px`;
    }
  }

  return (
    <div ref={outer} className={`pixel-outer pixel-${mode}${className ? ` ${className}` : ''}`}>
      <div className="pixel-stage" style={style}>
        <canvas ref={cvs} width={W} height={H} role="img" aria-label={label} style={art} />
        <svg className="pixel-actors" viewBox={`0 0 ${W} ${H}`} shapeRendering="crispEdges" aria-hidden="true" style={art}>
          {actors.map((a) => (
            <g
              key={a.label}
              className={`actor${a.walking ? ' walking' : ''}`}
              data-who={a.who}
              data-happy={a.happy ? 'true' : undefined}
              data-sad={a.sad ? 'true' : undefined}
              style={{ transform: `translate(${a.x}px, ${a.y}px)` }}
            >
              <rect x={3} y={a.h - 1} width={a.w - 6} height="2" fill="rgba(8, 12, 30, 0.35)" />
              <rect x={6} y={a.h + 1} width={a.w - 12} height="1" fill="rgba(8, 12, 30, 0.25)" />
              <g className="actor-body">
                {/* Wajah ditumpuk di atas kepala, jadi koordinat bisa sama: pakai indeks sebagai kunci. */}
                {a.px.map((p, i) => (
                  <rect key={i} x={p.x} y={p.y} width="1" height="1" fill={p.c} />
                ))}
                {a.idea && (
                  <g className="actor-idea">
                    {IDEA_PX.map((p, i) => (
                      <rect key={i} x={p.x} y={p.y} width="1" height="1" fill={p.c} />
                    ))}
                  </g>
                )}
              </g>
            </g>
          ))}
        </svg>
        {children}
      </div>
      {footer && (
        <div className="pixel-footer" style={{ width: style.width }}>
          {footer}
        </div>
      )}
    </div>
  );
}

/**
 * Dunia satu bab untuk panel kanan Latihan: adegan piksel, Vektor dan warga, papan di dalam adegan (children).
 * vektorAt 0..1 menggeser Vektor mendekati warga; Vektor berjalan setiap posisinya berubah.
 * sad memberi Vektor wajah sedih (jawaban salah), idea memunculkan lampu di atas kepalanya (petunjuk dibuka).
 */
export default function WorldStage({
  chapterId,
  vektorAt = 0,
  happy = false,
  sad = false,
  idea = false,
  children,
}: {
  chapterId: string;
  vektorAt?: number;
  happy?: boolean;
  sad?: boolean;
  idea?: boolean;
  children?: ReactNode;
}) {
  const state = useProgress();
  const world = worldOf(chapterId);
  const ids = curriculum.find((c) => c.id === chapterId)?.lessons.map((l) => l.id) ?? [];
  const done = ids.map((id) => state.lessons[id] === true);
  const doneCount = done.filter(Boolean).length;
  const allDone = ids.length > 0 && doneCount === ids.length;
  const key = done.join();
  const rows = useMemo(() => (world ? paintWorld(world.scene, done, allDone) : []), [world, key]);
  const palette = useMemo(() => scenePalette(world?.look.wall ?? TITLE_WALL), [world]);
  const npcCenter = 64.5;
  const vMax = npcCenter - NPC_W / SCALE / 2 - CANVAS.w / SCALE - 2;
  const vx = Math.round((6 + Math.min(1, Math.max(0, vektorAt)) * (vMax - 6)) * SCALE);
  const walking = useWalking(vx);
  if (!world) return null;

  const ground = GROUND * SCALE;
  const actors: Actor[] = [
    { px: sad && !happy ? SCENE_SAD_PX : SCENE_PX, x: vx, y: ground - CANVAS.h, w: CANVAS.w, h: CANVAS.h, label: 'Vektor si rubah', who: 'vektor', happy, sad: sad && !happy, idea, walking },
    {
      px: npcPixels(world.look),
      x: Math.round(npcCenter * SCALE - NPC_W / 2),
      y: ground - NPC_H,
      w: NPC_W,
      h: NPC_H,
      label: world.npc,
      who: 'npc',
      happy,
    },
  ];

  return (
    <PixelStage
      rows={rows}
      palette={palette}
      actors={actors}
      mode="fit"
      className="story-scene world-stage"
      label={`${world.place}: Vektor dan ${world.npc}`}
    >
      {children}
      <span className="story-place">{world.place}</span>
      <span className="story-lamps" aria-label={`Jendela menyala ${doneCount} dari ${ids.length}`}>
        {done.map((d, i) => (
          <i key={i} data-on={d} />
        ))}
      </span>
    </PixelStage>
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
  // Tokoh berdiri di rumput depan, di kiri dan kanan jalan, supaya tidak menabrak rumah.
  const foot = (TITLE_GROUND + 9) * SCALE;
  const vx = TITLE_TOWER_X * SCALE - 42;
  const vTop = foot - CANVAS.h;
  const nx = TITLE_TOWER_X * SCALE + 22;
  const actors: Actor[] = [{ px: SCENE_PX, x: vx, y: vTop, w: CANVAS.w, h: CANVAS.h, label: 'Vektor si rubah', who: 'vektor' }];
  // Warga di layar awal selalu sama: pemuda berbaju putih (warga Warung Sistem).
  const host = WORLDS[2];
  actors.push({ px: npcPixels(host.look), x: nx, y: foot - NPC_H, w: NPC_W, h: NPC_H, label: host.npc, who: 'npc' });

  return (
    <section className="title-screen" aria-label="Kampung Matriks">
      <PixelStage rows={rows} palette={palette} actors={actors} mode="cover" label="Kampung Matriks dengan Menara Grid" />
      <div className="title-copy">{children}</div>
      <aside className="quest" aria-label="Misi">
        <span className="quest-tag">Misi</span>
        <b className="quest-title">Nyalakan Menara Grid</b>
        <span className="quest-lamps" aria-label={`Lampu menara menyala ${lit} dari ${total}`}>
          {curriculum.map((c, i) => (
            <i key={c.id} data-on={i < lit} />
          ))}
          <em>
            {lit}/{total}
          </em>
        </span>
        {lit < total ? (
          <span className="quest-next">
            <NpcSprite look={next.look} size={22} crop="head" />
            <span>
              Berikutnya: <b>{next.npc}</b> di {next.place}
            </span>
          </span>
        ) : (
          <span className="quest-next">Semua lampu menyala. Kampung Matriks terang lagi!</span>
        )}
      </aside>
    </section>
  );
}
