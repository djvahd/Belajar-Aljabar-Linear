import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { curriculum } from '../lib/curriculum';
import { CANVAS, SCENE_PX } from '../lib/mascotSprite';
import type { Px } from '../lib/pixel';
import { progress, useProgress } from '../lib/progressClient';
import {
  GROUND,
  SCALE,
  TITLE_GROUND,
  TITLE_TOWER_X,
  paintTitle,
  paintWorld,
  scenePalette,
} from '../lib/scene';
import { WORLDS, linesFor, worldOf } from '../lib/story';
import Dialog from './Dialog';
import Journey, { boardAt, firstQuiz, type JourneyPage } from './Journey';
import { Tex } from './Rich';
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
              style={{ transform: `translate(${a.x}px, ${a.y}px)` }}
            >
              <rect x={3} y={a.h - 1} width={a.w - 6} height="2" fill="rgba(8, 12, 30, 0.35)" />
              <rect x={6} y={a.h + 1} width={a.w - 12} height="1" fill="rgba(8, 12, 30, 0.25)" />
              <g className="actor-body">
                {/* Wajah ditumpuk di atas kepala, jadi koordinat bisa sama: pakai indeks sebagai kunci. */}
                {a.px.map((p, i) => (
                  <rect key={i} x={p.x} y={p.y} width="1" height="1" fill={p.c} />
                ))}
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
 * Adegan cerita satu dunia. Tanpa lessonId: warga memperkenalkan diri.
 * Dengan lessonId: percakapan permintaan, lalu terima kasih setelah level selesai.
 */
export default function StoryScene({
  chapterId,
  lessonId,
  journey,
  nextHref = '/peta/',
  nextLabel = 'Kembali ke peta level',
}: {
  chapterId: string;
  lessonId?: string;
  /** Perjalanan berhalaman (pengantar lalu latihan cerita); bila ada, menggantikan percakapan biasa. */
  journey?: JourneyPage[];
  nextHref?: string;
  nextLabel?: string;
}) {
  const state = useProgress();
  const [k, setK] = useState(0);
  const [award, setAward] = useState<string | null>(null);
  const top = useRef<HTMLElement>(null);
  const world = worldOf(chapterId);
  const ids = curriculum.find((c) => c.id === chapterId)?.lessons.map((l) => l.id) ?? [];
  const done = ids.map((id) => state.lessons[id] === true);
  const doneCount = done.filter(Boolean).length;
  const allDone = ids.length > 0 && doneCount === ids.length;
  const key = done.join();
  const rows = useMemo(() => (world ? paintWorld(world.scene, done, allDone) : []), [world, key]);
  const palette = useMemo(() => scenePalette(world?.look.wall ?? TITLE_WALL), [world]);

  const pages = journey && journey.length > 0 ? journey : null;
  const n = pages?.length ?? 0;
  const quizAt = pages ? firstQuiz(pages) : 0;
  const finished = pages !== null && award !== null;
  const inPractice = pages !== null && (finished || k >= quizAt);
  // Perjalanan: warga menunggu di depan warung saat pengantar, lalu pindah ke dekat menara saat latihan cerita.
  // Vektor berjalan maju tiap halaman dan berhenti tepat sebelum warga.
  const npcCenter = inPractice ? 100 : 64.5;
  const vMax = npcCenter - NPC_W / SCALE / 2 - CANVAS.w / SCALE - 2;
  const page = pages ? pages[Math.min(k, n - 1)] : null;
  const frac = pages ? (finished ? 1 : page?.at ?? (n > 1 ? k / (n - 1) : 0)) : 0;
  const vCoarse = pages
    ? Math.min(vMax, 6 + frac * 66)
    : 14 + (ids.length ? doneCount / ids.length : 0) * 30;
  const vx = Math.round(vCoarse * SCALE);
  const nx = Math.round(npcCenter * SCALE - NPC_W / 2);
  const walking = useWalking(vx);
  const npcWalking = useWalking(nx);

  useEffect(() => {
    if (!pages) return;
    const el = top.current;
    if (el && el.getBoundingClientRect().top < 0) el.scrollIntoView({ block: 'start' });
  }, [k, award]);

  if (!world) return null;

  const ground = GROUND * SCALE;
  const thisDone = lessonId ? state.lessons[lessonId] === true : false;
  const vTop = ground - CANVAS.h;
  const nTop = ground - NPC_H;
  const actors: Actor[] = [
    { px: SCENE_PX, x: vx, y: vTop, w: CANVAS.w, h: CANVAS.h, label: 'Vektor si rubah', who: 'vektor', happy: thisDone, walking },
    { px: npcPixels(world.look), x: nx, y: nTop, w: NPC_W, h: NPC_H, label: world.npc, who: 'npc', walking: npcWalking },
  ];
  const lines = linesFor(world, lessonId, ids, state.lessons);
  const board = pages && !finished ? boardAt(pages, k) : undefined;
  const npc = { name: world.npc, look: world.look };
  const solved = (p: JourneyPage) => !p.quiz || Boolean(state.steps[p.quiz.id]);

  const next = () => {
    if (!pages || !page) return;
    if (k < n - 1) return setK(k + 1);
    const res = lessonId ? progress.completeLesson(lessonId) : { xp: 0, newBadges: [] };
    setAward(res.xp > 0 ? `Bab selesai! Bonus +${res.xp} XP dan lencana baru.` : 'Perjalanan level ini selesai.');
  };

  let footer: ReactNode;
  if (!pages || !page) {
    footer = <Dialog key={lines.map((l) => l.text).join('|')} lines={lines} npc={npc} />;
  } else if (finished) {
    footer = (
      <div className="journey">
        <Dialog key={lines.map((l) => l.text).join('|')} lines={lines} npc={npc} />
        <div className="journey-side">
          <p className="journey-detail journey-award">
            <b>Level selesai!</b> {award}
          </p>
          <div className="journey-nav">
            <button type="button" className="btn" onClick={() => goToMode('materi')}>
              Baca materi
            </button>
            <a className="btn btn-primary" href={nextHref}>
              {nextLabel}
            </a>
          </div>
        </div>
      </div>
    );
  } else {
    footer = (
      <Journey
        page={page}
        npc={npc}
        canNext={solved(page)}
        isLast={k === n - 1}
        canBack={k > 0}
        onNext={next}
        onBack={() => setK(k - 1)}
      />
    );
  }

  return (
    <section ref={top} className={`story${pages ? ' story-journey' : ''}`} aria-label={`Cerita: ${world.place}, bersama ${world.npc}`}>
      {pages && (
        <div className="trail-bar">
          <a className="trail-close" href="/peta/" aria-label="Keluar ke peta level">
            ✕
          </a>
          <div className="trail-segs" aria-hidden="true">
            {pages.map((p, i) => (
              <i key={i} data-part={i < quizAt ? 'intro' : 'quiz'} data-on={finished || i <= k} />
            ))}
          </div>
          <span className="trail-count">
            {finished ? 'Selesai' : `${inPractice ? 'Latihan cerita' : 'Pengantar'} · ${k + 1} dari ${n}`}
          </span>
          <button type="button" className="trail-link" onClick={() => goToMode('materi')}>
            Baca materi
          </button>
        </div>
      )}
      <PixelStage
        rows={rows}
        palette={palette}
        actors={actors}
        mode="fit"
        className="story-scene"
        label={`${world.place}: Vektor dan ${world.npc}`}
        footer={footer}
      >
        {board && (
          <div className="story-board" key={board}>
            <Tex tex={board} display />
          </div>
        )}
        <span className="story-place">{world.place}</span>
        <span className="story-lamps" aria-label={`Jendela menyala ${doneCount} dari ${ids.length}`}>
          {done.map((d, i) => (
            <i key={i} data-on={d} />
          ))}
        </span>
      </PixelStage>
    </section>
  );
}

/** Mengabari halaman pelajaran untuk pindah mode (dipakai lessonShell). */
function goToMode(mode: 'materi' | 'latihan'): void {
  window.dispatchEvent(new CustomEvent('lesson:mode', { detail: mode }));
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
  if (lit < total) actors.push({ px: npcPixels(next.look), x: nx, y: foot - NPC_H, w: NPC_W, h: NPC_H, label: next.npc, who: 'npc' });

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
