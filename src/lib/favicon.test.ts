import { describe, expect, it } from 'vitest';
import { faviconHref, faviconSvg } from './favicon';
import { HEAD, PALETTE } from './mascotSprite';

describe('favicon', () => {
  it('berupa SVG persegi berisi kepala Vektor dengan warna oranye, putih, dan garis tepi', () => {
    const svg = faviconSvg();
    expect(svg.startsWith('<svg')).toBe(true);
    const side = Math.max(HEAD.w, HEAD.h);
    const [, , w, h] = svg.match(/viewBox="([^"]+)"/)![1].split(' ').map(Number);
    expect([w, h]).toEqual([side, side]);
    for (const c of [PALETTE.o, PALETTE.W, PALETTE.k]) expect(svg).toContain(c);
  });
  it('aman dipakai sebagai data URI', () => {
    expect(faviconHref()).toMatch(/^data:image\/svg\+xml,%3Csvg/);
  });
});
