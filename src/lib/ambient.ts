/**
 * Gerak kecil adegan: beberapa bintang berkedip dan pucuk rumput bergoyang tertiup angin.
 * Bekerja langsung di piksel ImageData supaya tetap tajam seperti gambar aslinya.
 */
type RGB = [number, number, number];

interface Twinkle { i: number; on: RGB; off: RGB; phase: number; speed: number }
interface Tuft { x: number; y: number; tip: RGB; phase: number }

export interface Ambient {
  stars: Twinkle[];
  tufts: Tuft[];
}

const STAR = new Set(['S', 's']);
const TIP = new Set(['^', '~']);

/** Cari bintang (sebagian saja yang berkedip) dan pucuk rumput yang bertanda. */
export function findAmbient(rows: readonly string[], color: (ch: string) => RGB | null, seed = 5): Ambient {
  let s = seed;
  const r = () => ((s = (s * 1103515245 + 12345) % 2147483648) / 2147483648);
  const W = rows[0]?.length ?? 0;
  const stars: Twinkle[] = [];
  const tufts: Tuft[] = [];
  rows.forEach((row, y) => {
    for (let x = 0; x < W; x++) {
      const ch = row[x];
      if (STAR.has(ch)) {
        // Bintang besar berbentuk plus: hanya pusatnya (dikelilingi s) yang ikut dihitung sekali.
        const bg = [row[x - 1], row[x + 1], rows[y - 1]?.[x], rows[y + 1]?.[x]].find((c) => c && !STAR.has(c));
        const on = color(ch);
        const off = bg ? color(bg) : null;
        if (on && off && r() < 0.35) stars.push({ i: y * W + x, on, off, phase: r() * Math.PI * 2, speed: 0.6 + r() * 1.4 });
      } else if (TIP.has(ch)) {
        const tip = color(ch);
        if (tip) tufts.push({ x, y, tip, phase: r() * 0.6 });
      }
    }
  });
  return { stars, tufts };
}

const put = (d: Uint8ClampedArray, i: number, c: RGB) => {
  d[i * 4] = c[0];
  d[i * 4 + 1] = c[1];
  d[i * 4 + 2] = c[2];
};

/** Gambar satu bingkai di atas salinan piksel asli. t dalam detik. */
export function paintAmbient(out: ImageData, base: Uint8ClampedArray, a: Ambient, t: number): void {
  const d = out.data;
  const W = out.width;
  for (const st of a.stars) {
    // Kedip pendek: sebagian besar waktu terang, sesekali redup lalu hilang sebentar.
    const v = Math.sin(t * st.speed + st.phase);
    put(d, st.i, v > -0.55 ? st.on : v > -0.85 ? mix(st.on, st.off) : st.off);
  }
  for (const tf of a.tufts) {
    const at = tf.y * W + tf.x;
    // Pucuk tengah dikembalikan ke warna rumput di atasnya, lalu digambar di posisi goyangannya.
    for (const dx of [-1, 0, 1]) copy(d, base, at + dx);
    const above = (tf.y - 1) * W + tf.x;
    put(d, at, [base[above * 4], base[above * 4 + 1], base[above * 4 + 2]]);
    // Angin datang dari kiri: gelombang merambat ke kanan, helai condong ke kanan lebih lama.
    const w = Math.sin(t * 2.2 - tf.x * 0.06 + tf.phase);
    const dx = w > 0.55 ? 1 : w < -0.8 ? -1 : 0;
    put(d, at + dx, tf.tip);
  }
}

const mix = (a: RGB, b: RGB): RGB => [(a[0] + b[0]) >> 1, (a[1] + b[1]) >> 1, (a[2] + b[2]) >> 1];
const copy = (d: Uint8ClampedArray, base: Uint8ClampedArray, i: number) => {
  d[i * 4] = base[i * 4];
  d[i * 4 + 1] = base[i * 4 + 1];
  d[i * 4 + 2] = base[i * 4 + 2];
};
