export interface Px {
  x: number;
  y: number;
  c: string;
}

/** Ubah gambar ASCII menjadi daftar piksel. Karakter '.' berarti kosong; selain itu dicari di palet. */
export function parseSprite(rows: readonly string[], palette: Record<string, string>): Px[] {
  const out: Px[] = [];
  rows.forEach((row, y) => {
    [...row].forEach((ch, x) => {
      const c = palette[ch];
      if (ch !== '.' && c) out.push({ x, y, c });
    });
  });
  return out;
}

/** Kisi kosong untuk menggambar adegan secara prosedural. */
export function makeGrid(w: number, h: number) {
  const cells: string[][] = Array.from({ length: h }, () => Array<string>(w).fill('.'));
  const rect = (x: number, y: number, rw: number, rh: number, ch: string) => {
    for (let j = y; j < y + rh; j++) {
      for (let i = x; i < x + rw; i++) {
        if (j >= 0 && j < h && i >= 0 && i < w) cells[j][i] = ch;
      }
    }
  };
  return { cells, rect, rows: () => cells.map((r) => r.join('')) };
}
