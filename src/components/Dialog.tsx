import { useEffect, useState } from 'react';
import type { Line, Look } from '../lib/story';
import NpcSprite from './NpcSprite';
import VektorFace from './VektorFace';

const TYPE_MS = 22;

function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Panel dialog bergaya game (seperti Hyper Sheets), menempel di bawah adegan: potret, nama, teks diketik huruf demi huruf, klik atau Enter untuk lanjut.
 * Pembaca layar menerima kalimat utuh lewat wilayah aria-live, bukan ketikan per huruf.
 */
export default function Dialog({ lines, npc }: { lines: Line[]; npc?: { name: string; look: Look } }) {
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
  const isVektor = line.who === 'vektor' || !npc;

  return (
    <div className="dialog" data-who={isVektor ? 'vektor' : 'npc'} onClick={advance}>
      <span className="dialog-portrait">
        {isVektor ? <VektorFace crop="head" size={52} title="" /> : <NpcSprite look={npc.look} size={46} crop="head" />}
      </span>
      <div className="dialog-body">
        <b className="dialog-name">{isVektor ? 'Vektor' : npc.name}</b>
        <p aria-hidden="true">
          {line.text.slice(0, n)}
          <span className="dialog-rest">{line.text.slice(n)}</span>
        </p>
        <span className="sr-only" role="status" aria-live="polite">
          {`${isVektor ? 'Vektor' : npc.name}: ${line.text}`}
        </span>
      </div>
      {lines.length > 1 && (
        <button
          type="button"
          className="dialog-next"
          onClick={(e) => {
            e.stopPropagation();
            advance();
          }}
          disabled={!more && !typing}
          aria-label={more || typing ? 'Lanjutkan percakapan' : 'Percakapan selesai'}
        >
          <span className="dialog-count">
            {i + 1}/{lines.length}
          </span>
          {more || typing ? ' ▸' : ' ✓'}
        </button>
      )}
    </div>
  );
}
