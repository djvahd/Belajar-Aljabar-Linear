import { parseSprite, type Px } from '../lib/pixel';

export type Mood = 'semangat' | 'senang' | 'bingung';

interface Props {
  mood?: Mood;
  size?: number;
  title?: string;
}

const PALETTE = { k: '#2b1a12', o: '#ff8a3d', p: '#ffc9a0', w: '#fff1dc', W: '#ffffff', r: '#d9453d' };

/** Kepala rubah 16x13 tanpa mata dan mulut; ekspresi ditimpa per mood. */
const BASE = [
  '.kk..........kk.',
  '.kok........kok.',
  '.kopk......kpok.',
  '.koopkkkkkkpook.',
  'k' + 'o'.repeat(14) + 'k',
  'k' + 'o'.repeat(14) + 'k',
  'k' + 'o'.repeat(14) + 'k',
  'kooowwwwwwwwoook',
  'koowwwwwwwwwwook',
  '.kowwwwkkwwwwok.',
  '..kwwwwwwwwwwk..',
  '...kkwwwwwwkk...',
  '.....kkkkkk.....',
];

type Edit = [number, number, string];
const rect = (x: number, y: number, w: number, h: number, c: string): Edit[] =>
  Array.from({ length: w * h }, (_, i) => [x + (i % w), y + Math.floor(i / w), c] as Edit);

const MOODS: Record<Mood, Edit[]> = {
  semangat: [
    ...rect(4, 5, 2, 2, 'k'),
    ...rect(10, 5, 2, 2, 'k'),
    [5, 5, 'W'],
    [11, 5, 'W'],
    [6, 10, 'k'],
    [9, 10, 'k'],
    [7, 11, 'k'],
    [8, 11, 'k'],
  ],
  senang: [
    [3, 6, 'k'], [4, 5, 'k'], [5, 5, 'k'], [6, 6, 'k'],
    [9, 6, 'k'], [10, 5, 'k'], [11, 5, 'k'], [12, 6, 'k'],
    [6, 10, 'k'], [7, 10, 'k'], [8, 10, 'k'], [9, 10, 'k'],
    [7, 11, 'r'], [8, 11, 'r'],
  ],
  bingung: [
    ...rect(4, 5, 2, 2, 'k'),
    [10, 6, 'k'], [11, 6, 'k'],
    [3, 4, 'k'], [4, 4, 'k'], [5, 4, 'k'],
    [10, 4, 'k'], [11, 4, 'k'], [12, 3, 'k'],
    [6, 10, 'k'], [7, 11, 'k'], [8, 10, 'k'], [9, 11, 'k'],
  ],
};

function pixelsFor(mood: Mood): Px[] {
  const grid = BASE.map((r) => [...r]);
  for (const [x, y, c] of MOODS[mood]) grid[y][x] = c;
  return parseSprite(
    grid.map((r) => r.join('')),
    PALETTE,
  );
}

/** Maskot rubah "Vektor" bergaya pixel dengan tiga ekspresi. */
export default function VektorFace({ mood = 'semangat', size = 96, title = 'Vektor si rubah' }: Props) {
  return (
    <svg
      className="face"
      width={size}
      height={Math.round((size * 13) / 16)}
      viewBox="0 0 16 13"
      shapeRendering="crispEdges"
      role={title ? 'img' : undefined}
      aria-label={title || undefined}
      aria-hidden={title ? undefined : true}
      data-mood={mood}
    >
      {pixelsFor(mood).map((p) => (
        <rect key={`${p.x}-${p.y}`} x={p.x} y={p.y} width="1" height="1" fill={p.c} />
      ))}
    </svg>
  );
}
