import { describe, expect, it } from 'vitest';
import { faviconHref, faviconSvg } from './favicon';
import { PALETTE } from './mascotSprite';

describe('favicon', () => {
  it('berupa SVG kepala 16x16 dengan warna oranye, putih, dan garis tepi Vektor', () => {
    const svg = faviconSvg();
    expect(svg.startsWith('<svg')).toBe(true);
    expect(svg).toContain('viewBox="0 0 16 16"');
    for (const c of [PALETTE.o, PALETTE.W, PALETTE.k]) expect(svg).toContain(c);
  });
  it('aman dipakai sebagai data URI', () => {
    expect(faviconHref()).toMatch(/^data:image\/svg\+xml,%3Csvg/);
  });
});
