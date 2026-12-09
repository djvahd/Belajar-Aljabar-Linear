export type Mood = 'semangat' | 'senang' | 'bingung';

interface Props {
  mood?: Mood;
  size?: number;
  title?: string;
}

/** Maskot rubah "Vektor". Gambar SVG sederhana dengan tiga ekspresi. */
export default function VektorFace({ mood = 'semangat', size = 96, title = 'Vektor si rubah' }: Props) {
  const ink = '#3b2a20';
  return (
    <svg
      className="face"
      width={size}
      height={size}
      viewBox="0 0 120 120"
      role="img"
      aria-label={title}
      data-mood={mood}
    >
      <polygon points="18,54 26,10 54,34" fill="#ff8a3d" />
      <polygon points="102,54 94,10 66,34" fill="#ff8a3d" />
      <polygon points="27,44 30,22 44,34" fill="#ffd2b0" />
      <polygon points="93,44 90,22 76,34" fill="#ffd2b0" />
      <ellipse cx="60" cy="68" rx="44" ry="38" fill="#ff8a3d" />
      <path d="M60 108 C34 102 22 82 30 68 C44 78 76 78 90 68 C98 82 86 102 60 108 Z" fill="#fff4e6" />
      <ellipse cx="60" cy="82" rx="5.5" ry="4.2" fill={ink} />
      {mood === 'semangat' && (
        <g>
          <circle cx="44" cy="64" r="5.5" fill={ink} />
          <circle cx="76" cy="64" r="5.5" fill={ink} />
          <circle cx="45.8" cy="62" r="1.8" fill="#fff" />
          <circle cx="77.8" cy="62" r="1.8" fill="#fff" />
          <path d="M52 90 Q60 98 68 90" fill="none" stroke={ink} strokeWidth="3" strokeLinecap="round" />
        </g>
      )}
      {mood === 'senang' && (
        <g>
          <path d="M37 66 Q44 56 51 66" fill="none" stroke={ink} strokeWidth="3.5" strokeLinecap="round" />
          <path d="M69 66 Q76 56 83 66" fill="none" stroke={ink} strokeWidth="3.5" strokeLinecap="round" />
          <path d="M49 90 Q60 106 71 90 Z" fill="#c2453d" stroke={ink} strokeWidth="2.5" strokeLinejoin="round" />
        </g>
      )}
      {mood === 'bingung' && (
        <g>
          <circle cx="44" cy="65" r="5" fill={ink} />
          <circle cx="76" cy="65" r="5" fill={ink} />
          <path d="M36 54 L52 51" stroke={ink} strokeWidth="3" strokeLinecap="round" />
          <path d="M68 53 L84 57" stroke={ink} strokeWidth="3" strokeLinecap="round" />
          <path d="M52 93 Q56 88 60 93 T68 93" fill="none" stroke={ink} strokeWidth="3" strokeLinecap="round" />
        </g>
      )}
    </svg>
  );
}
