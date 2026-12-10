const ICONS = {
  star: ['...##...', '...##...', '.######.', '########', '.######.', '..####..', '.##..##.', '##....##'],
  flame: ['....#...', '...##...', '...###..', '..####.#', '.#######', '.#######', '.#######', '..#####.'],
  lock: ['..####..', '.##..##.', '.#....#.', '########', '########', '###..###', '###..###', '########'],
  check: ['........', '.......#', '......##', '#....##.', '##..##..', '.####...', '..##....', '........'],
  play: ['.#......', '.###....', '.#####..', '.#######', '.#####..', '.###....', '.#......', '........'],
  heart: ['.##..##.', '########', '########', '########', '.######.', '..####..', '...##...', '........'],
  medal: ['#.....#.', '##...##.', '.#...#..', '..###...', '.#####..', '.##.##..', '.#####..', '..###...'],
  book: ['.##..##.', '#..##..#', '#..##..#', '#..##..#', '#..##..#', '#..##..#', '########', '...##...'],
  bulb: ['..####..', '.#....#.', '#......#', '#......#', '.#....#.', '..#..#..', '..####..', '..####..'],
  flag: ['.#......', '.######.', '.#######', '.######.', '.#......', '.#......', '.#......', '###.....'],
} as const;

export type IconName = keyof typeof ICONS;

interface Props {
  name: IconName;
  size?: number;
  className?: string;
}

/** Ikon pixel 8x8. Warnanya mengikuti `color` CSS. Hiasan saja, jadi disembunyikan dari pembaca layar. */
export default function PixelIcon({ name, size = 24, className }: Props) {
  const rows = ICONS[name];
  return (
    <svg
      className={`pxicon ${className ?? ''}`}
      width={size}
      height={size}
      viewBox="0 0 8 8"
      shapeRendering="crispEdges"
      aria-hidden="true"
      focusable="false"
    >
      {rows.flatMap((row, y) =>
        [...row].map((ch, x) => (ch === '#' ? <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" fill="currentColor" /> : null)),
      )}
    </svg>
  );
}
