import { HEAD, HEAD_ROWS, MOODS, PALETTE } from './mascotSprite';
import { toRuns } from './scene';

/** Favicon SVG dari kepala Vektor yang sama dengan logo, termasuk mata ekspresi "semangat". */
export function faviconSvg(): string {
  const rows = HEAD_ROWS.map((r) => [...r]);
  for (const p of MOODS.semangat.open) rows[p.y][p.x] = p.c;
  const rects = toRuns(rows.map((r) => r.join('')), PALETTE)
    .map((r) => `<rect x="${r.x}" y="${r.y}" width="${r.w}" height="1" fill="${r.c}"/>`)
    .join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${HEAD.w} ${HEAD.h}" shape-rendering="crispEdges">${rects}</svg>`;
}

export const faviconHref = (): string => `data:image/svg+xml,${encodeURIComponent(faviconSvg())}`;
