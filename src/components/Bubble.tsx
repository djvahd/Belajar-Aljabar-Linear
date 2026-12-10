import { useEffect, useState, type CSSProperties } from 'react';
import type { Line } from '../lib/story';

const TYPE_MS = 22;

export interface Anchor {
  left: string;
  bottom: string;
  /** Sisi gelembung yang menempel ke tokoh: ekornya ikut sisi ini. */
  align: 'left' | 'center' | 'right';
}

function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Gelembung ucapan di dalam adegan, di atas kepala tokoh yang sedang bicara.
 * Teks diketik huruf demi huruf; klik gelembung atau tombolnya untuk lanjut.
 * Pembaca layar menerima kalimat utuh lewat wilayah aria-live.
 */
export default function Bubble({ lines, npcName, anchors }: { lines: Line[]; npcName?: string; anchors: { vektor: Anchor; npc?: Anchor } }) {
  const [i, setI] = useState(0);
  const line = lines[Math.min(i, lines.length - 1)];
  const [n, setN] = useState(line.text.length);

  useEffect(() => {
    if (prefersReducedMotion()) {
      setN(line.text.length);
      return;
    }
    setN(0);
    const t = window.setInterval(() => {
      setN((v) => {
        if (v >= line.text.length) window.clearInterval(t);
        return Math.min(v + 1, line.text.length);
      });
    }, TYPE_MS);
    return () => window.clearInterval(t);
  }, [line]);

  const typing = n < line.text.length;
  const more = i < lines.length - 1;
  const advance = () => {
    if (typing) setN(line.text.length);
    else if (more) setI(i + 1);
  };
  const isVektor = line.who === 'vektor' || !anchors.npc;
  const name = isVektor ? 'Vektor' : npcName ?? '';
  const a = isVektor ? anchors.vektor : anchors.npc!;
  const style: CSSProperties = { left: a.left, bottom: a.bottom };

  return (
    <div className="say" data-align={a.align} data-who={isVektor ? 'vektor' : 'npc'} style={style} onClick={advance}>
      <b className="say-name">{name}</b>
      <p aria-hidden="true">
        {line.text.slice(0, n)}
        <span className="say-rest">{line.text.slice(n)}</span>
      </p>
      {lines.length > 1 && (
        <button
          type="button"
          className="say-next"
          onClick={(e) => {
            e.stopPropagation();
            advance();
          }}
          disabled={!more && !typing}
          aria-label={more || typing ? 'Lanjutkan percakapan' : 'Percakapan selesai'}
        >
          {i + 1}/{lines.length} {more || typing ? '▸' : '✓'}
        </button>
      )}
      <span className="sr-only" role="status" aria-live="polite">{`${name}: ${line.text}`}</span>
    </div>
  );
}
