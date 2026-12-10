import { useMemo } from 'react';
import { curriculum } from '../lib/curriculum';
import { makeGrid, parseSprite } from '../lib/pixel';
import { useProgress } from '../lib/progressClient';
import { PROLOGUE, worldOf } from '../lib/story';
import NpcSprite from './NpcSprite';
import VektorFace from './VektorFace';

const K = 3; // tiap petak desain = 3x3 piksel, supaya piksel adegan halus
const W = 40 * K;
const H = 16 * K;
const GROUND = 12;
const WINDOWS_X = [18, 21, 26, 29];

const STARS: Array<[number, number]> = [[3, 1], [9, 2], [14, 0], [22, 1], [27, 3], [31, 0], [37, 2], [12, 4], [34, 5]];

/** Gabungkan piksel sewarna yang berurutan dalam satu baris, supaya elemen SVG jauh lebih sedikit. */
function runs(px: Array<{ x: number; y: number; c: string }>) {
  const out: Array<{ x: number; y: number; w: number; c: string }> = [];
  for (const p of px) {
    const last = out[out.length - 1];
    if (last && last.y === p.y && last.c === p.c && last.x + last.w === p.x) last.w += 1;
    else out.push({ x: p.x, y: p.y, w: 1, c: p.c });
  }
  return out;
}

function sceneRows(wall: string, windows: boolean[], towerLit: boolean) {
  const g0 = makeGrid(W, H);
  const g = { rect: (x: number, y: number, w: number, h: number, c: string) => g0.rect(x * K, y * K, w * K, h * K, c) };
  g.rect(0, 0, W, 4, 'a');
  g.rect(0, 4, W, 4, 'b');
  g.rect(0, 8, W, 4, 'c');
  
  g.rect(0, GROUND, W, H - GROUND, 'g');
  g.rect(0, GROUND, W, 1, 'G');
  // Rumah warga: dinding berwarna dunia, atap, jendela per level, pintu.
  const hx = 16;
  const hw = 16;
  const hh = 6;
  g.rect(hx, GROUND - hh, hw, hh, 'w');
  for (let i = 0; i < 4; i++) g.rect(hx - 1 + i, GROUND - hh - 1 - i, hw + 2 - 2 * i, 1, 'r');
  windows.forEach((lit, i) => g.rect(WINDOWS_X[i], GROUND - hh + 2, 2, 2, lit ? 'y' : 'n'));
  g.rect(23, GROUND - 3, 2, 3, 'd');
  // Menara Grid di kanan: puncaknya menyala bila dunia selesai.
  g.rect(35, GROUND - 9, 4, 9, 't');
  g.rect(34, GROUND - 10, 6, 1, 'T');
  g.rect(36, GROUND - 13, 2, 3, towerLit ? 'y' : 'n');
  if (towerLit) g.rect(35, GROUND - 14, 4, 1, 'm');
  // Pohon
  g.rect(3, GROUND - 3, 1, 3, 'k');
  g.rect(2, GROUND - 6, 3, 3, 'l');
  g.rect(12, GROUND - 2, 1, 2, 'k');
  g.rect(11, GROUND - 4, 3, 2, 'l');
  STARS.forEach(([x, y]) => g0.rect(x * K + 1, y * K + 1, 1, 1, 's'));
  const pal = {
    a: '#101636', b: '#221f4d', c: '#4a3466', s: '#fff2b0', g: '#2e6b3a', G: '#4aa04f',
    w: wall, r: '#c2453d', y: '#ffd54a', n: '#1b1730', d: '#3a2418', t: '#586086', T: '#7a84b0', m: '#fff6c8',
    k: '#5b3a29', l: '#2f8f4e',
  };
  return runs(parseSprite(g0.rows(), pal));
}

/**
 * Adegan cerita satu dunia. Tanpa lessonId: warga memperkenalkan diri.
 * Dengan lessonId: warga meminta bantuan, lalu berterima kasih setelah level selesai.
 */
export default function StoryScene({ chapterId, lessonId }: { chapterId: string; lessonId?: string }) {
  const state = useProgress();
  const world = worldOf(chapterId);
  const chapter = curriculum.find((c) => c.id === chapterId);
  const ids = chapter?.lessons.map((l) => l.id) ?? [];
  const done = ids.map((id) => state.lessons[id] === true);
  const doneCount = done.filter(Boolean).length;
  const allDone = ids.length > 0 && doneCount === ids.length;
  const px = useMemo(() => (world ? sceneRows(world.look.wall, done, allDone) : []), [world, done.join(), allDone]);
  if (!world) return null;

  const thisDone = lessonId ? state.lessons[lessonId] === true : false;
  const idx = lessonId ? ids.indexOf(lessonId) : 0;
  const line = !lessonId
    ? world.intro
    : thisDone
      ? allDone
        ? world.finale
        : world.thanks[idx % world.thanks.length]
      : world.ask[lessonId] ?? world.intro;
  const walk = ids.length ? doneCount / ids.length : 0;

  return (
    <section className="story" aria-label={`Cerita: ${world.place}`}>
      <div className="story-scene">
        <svg viewBox={`0 0 ${W} ${H}`} shapeRendering="crispEdges" aria-hidden="true">
          {px.map((p) => (
            <rect key={`${p.x}-${p.y}`} x={p.x} y={p.y} width={p.w} height="1" fill={p.c} />
          ))}
        </svg>
        <div className="story-actor story-vektor" style={{ left: `${3 + walk * 30}%` }}>
          <VektorFace mood={thisDone ? 'senang' : 'semangat'} size={96} />
        </div>
        <div className="story-actor story-npc">
          <NpcSprite look={world.look} size={40} />
        </div>
        <span className="story-place">{world.place}</span>
      </div>
      <div className="dialog" role="status" aria-live="polite">
        <NpcSprite look={world.look} size={36} crop="head" />
        <div>
          <b className="dialog-name">{world.npc}</b>
          <p key={line}>{line}</p>
        </div>
      </div>
    </section>
  );
}

export function Prologue() {
  return (
    <section className="card prologue" aria-label="Cerita awal">
      <p className="world-tag">Cerita</p>
      {PROLOGUE.map((t) => (
        <p key={t}>{t}</p>
      ))}
    </section>
  );
}
