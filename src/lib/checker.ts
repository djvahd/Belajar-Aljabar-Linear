import type { Matrix } from './matrix';

export type CheckResult = 'correct' | 'wrong' | 'invalid';

/**
 * Ubah isian pelajar menjadi angka. Menerima "3", "-2.5", "0,5" (koma desimal),
 * dan pecahan "1/2". Mengembalikan null bila isian tidak bisa dibaca.
 */
export function parseNumber(input: string): number | null {
  const s = input.trim().replace(/\s+/g, '').replace(/−/g, '-').replace(',', '.');
  if (s === '') return null;
  const frac = /^([+-]?\d+(?:\.\d+)?)\/([+-]?\d+(?:\.\d+)?)$/.exec(s);
  if (frac) {
    const den = Number(frac[2]);
    return den === 0 ? null : Number(frac[1]) / den;
  }
  if (/^[+-]?(\d+\.?\d*|\.\d+)$/.test(s)) return Number(s);
  return null;
}

/** Bandingkan isian dengan jawaban. tol = selisih terbesar yang masih dianggap benar. */
export function checkNumber(input: string, expected: number, tol = 0.01): CheckResult {
  const v = parseNumber(input);
  if (v === null) return 'invalid';
  return Math.abs(v - expected) <= tol ? 'correct' : 'wrong';
}

/** Bandingkan isian matriks (teks per sel) dengan jawaban. Satu sel tak terbaca = invalid. */
export function checkMatrix(inputs: string[][], expected: Matrix, tol = 0.01): CheckResult {
  if (inputs.length !== expected.length) return 'wrong';
  let allCorrect = true;
  for (let i = 0; i < inputs.length; i++) {
    if (inputs[i].length !== expected[i].length) return 'wrong';
    for (let j = 0; j < inputs[i].length; j++) {
      const v = parseNumber(inputs[i][j]);
      if (v === null) return 'invalid';
      if (Math.abs(v - expected[i][j]) > tol) allCorrect = false;
    }
  }
  return allCorrect ? 'correct' : 'wrong';
}
