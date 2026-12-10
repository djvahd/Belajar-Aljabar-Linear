import {
  BODY_PX,
  CANVAS,
  EAR_R_PX,
  HEAD,
  HEAD_AT,
  HEAD_PX,
  MOODS,
  PALETTE,
  STAR_PX,
  TAIL_PX,
  Z_PX,
  type Mood,
} from '../lib/mascotSprite';
import type { Px } from '../lib/pixel';

export type { Mood };
export type Crop = 'full' | 'head';

interface Props {
  mood?: Mood;
  /** Lebar dalam piksel layar. Pakai kelipatan 24 (penuh) atau 16 (kepala) agar piksel tajam. */
  size?: number;
  crop?: Crop;
  /** Kosongkan bila gambar hanya hiasan. */
  title?: string;
  /** Naik tiap dicolek; dipakai untuk memulai ulang animasi lompat. */
  poke?: number;
}

const Pixels = ({ list }: { list: readonly Px[] }) => (
  <>
    {list.map((p) => (
      <rect key={`${p.x}-${p.y}`} x={p.x} y={p.y} width="1" height="1" fill={PALETTE[p.c] ?? p.c} />
    ))}
  </>
);

/** Maskot rubah "Vektor": pixel art dengan syal, ekor, dan lima ekspresi. Diam saat tidak disentuh; reaksi lompat diatur CSS. */
export default function VektorFace({ mood = 'semangat', size = 96, crop = 'full', title = 'Vektor si rubah', poke = 0 }: Props) {
  const parts = MOODS[mood];
  const view = crop === 'head' ? { x: HEAD_AT.x, y: HEAD_AT.y, w: HEAD.w, h: HEAD.h } : { x: 0, y: 0, w: CANVAS.w, h: CANVAS.h };

  return (
    <svg
      className="face"
      width={size}
      height={Math.round((size * view.h) / view.w)}
      viewBox={`${view.x} ${view.y} ${view.w} ${view.h}`}
      shapeRendering="crispEdges"
      role={title ? 'img' : undefined}
      aria-label={title || undefined}
      aria-hidden={title ? undefined : true}
      data-mood={mood}
      data-crop={crop}
    >
      <g className="hop" data-hop={poke > 0 ? (poke % 2 ? 'a' : 'b') : undefined}>
        {crop === 'full' && (
          <>
            <g className="tail">
              <Pixels list={TAIL_PX} />
            </g>
            <Pixels list={BODY_PX} />
          </>
        )}
        <g transform={`translate(${HEAD_AT.x} ${HEAD_AT.y})`}>
          <g className="head">
            <Pixels list={HEAD_PX} />
            <g className="ear-r">
              <Pixels list={EAR_R_PX} />
            </g>
            <g className="eyes">
              <g className="eyes-open">
                <Pixels list={parts.open} />
              </g>
              <g className="eyes-shut">
                <Pixels list={parts.shut} />
              </g>
            </g>
            <Pixels list={parts.mouth} />
            <Pixels list={parts.extra} />
          </g>
        </g>
        {mood === 'tidur' && crop === 'full' && (
          <g className="zzz">
            <g className="z1" transform="translate(20 6)">
              <Pixels list={Z_PX} />
            </g>
            <g className="z2" transform="translate(21 1)">
              <Pixels list={Z_PX} />
            </g>
          </g>
        )}
        {mood === 'pusing' && crop === 'full' && (
          <g className="dizzy">
            <g transform="translate(7 0)">
              <Pixels list={STAR_PX} />
            </g>
            <g transform="translate(14 0)">
              <Pixels list={STAR_PX} />
            </g>
          </g>
        )}
      </g>
    </svg>
  );
}
