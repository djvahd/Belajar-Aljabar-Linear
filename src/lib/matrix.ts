export type Matrix = number[][];

/** Operasi baris elementer. Untuk 'add': baris i += k * baris j. */
export type RowOp =
  | { type: 'swap'; i: number; j: number }
  | { type: 'scale'; i: number; k: number }
  | { type: 'add'; i: number; j: number; k: number };

const EPS = 1e-9;
/** Buang derau pecahan-biner (mis. 0.9999999999999) dan ubah -0 menjadi 0. */
const clean = (x: number): number => {
  const r = Math.round(x * 1e9) / 1e9;
  return r === 0 ? 0 : r;
};

export const clone = (m: Matrix): Matrix => m.map((r) => [...r]);
export const rows = (m: Matrix): number => m.length;
export const cols = (m: Matrix): number => m[0]?.length ?? 0;

export function identity(n: number): Matrix {
  return Array.from({ length: n }, (_, i) =>
    Array.from({ length: n }, (_, j) => (i === j ? 1 : 0)),
  );
}

export function eq(a: Matrix, b: Matrix, eps = 1e-6): boolean {
  return (
    a.length === b.length &&
    a.every(
      (r, i) =>
        r.length === b[i].length && r.every((x, j) => Math.abs(x - b[i][j]) <= eps),
    )
  );
}

export function add(a: Matrix, b: Matrix): Matrix {
  if (rows(a) !== rows(b) || cols(a) !== cols(b)) {
    throw new Error('Ukuran matriks tidak sama');
  }
  return a.map((r, i) => r.map((x, j) => x + b[i][j]));
}

export function scale(a: Matrix, k: number): Matrix {
  return a.map((r) => r.map((x) => x * k));
}

export function multiply(a: Matrix, b: Matrix): Matrix {
  if (cols(a) !== rows(b)) {
    throw new Error('Banyak kolom A harus sama dengan banyak baris B');
  }
  return a.map((r) =>
    Array.from({ length: cols(b) }, (_, j) =>
      r.reduce((sum, x, k) => sum + x * b[k][j], 0),
    ),
  );
}

export function transpose(a: Matrix): Matrix {
  return Array.from({ length: cols(a) }, (_, j) => a.map((r) => r[j]));
}

/** Kembalikan matriks baru setelah satu OBE. Melempar error bila operasi tidak sah. */
export function applyRowOp(m: Matrix, op: RowOp): Matrix {
  const n = rows(m);
  const inRange = (x: number) => Number.isInteger(x) && x >= 0 && x < n;
  const out = clone(m);
  switch (op.type) {
    case 'swap':
      if (!inRange(op.i) || !inRange(op.j) || op.i === op.j) {
        throw new Error('Baris yang ditukar tidak sah');
      }
      [out[op.i], out[op.j]] = [out[op.j], out[op.i]];
      return out;
    case 'scale':
      if (!inRange(op.i)) throw new Error('Baris tidak sah');
      if (!Number.isFinite(op.k) || op.k === 0) {
        throw new Error('Pengali harus bukan nol');
      }
      out[op.i] = out[op.i].map((x) => clean(x * op.k));
      return out;
    case 'add':
      if (!inRange(op.i) || !inRange(op.j) || op.i === op.j) {
        throw new Error('Baris yang dijumlahkan tidak sah');
      }
      if (!Number.isFinite(op.k)) throw new Error('Pengali tidak sah');
      out[op.i] = out[op.i].map((x, c) => clean(x + op.k * out[op.j][c]));
      return out;
  }
}

/** Bentuk eselon baris tereduksi (Gauss-Jordan). */
export function rref(m: Matrix): Matrix {
  const a = clone(m);
  const R = rows(a);
  const C = cols(a);
  let r = 0;
  for (let c = 0; c < C && r < R; c++) {
    let p = r;
    for (let i = r + 1; i < R; i++) {
      if (Math.abs(a[i][c]) > Math.abs(a[p][c])) p = i;
    }
    if (Math.abs(a[p][c]) < EPS) continue;
    [a[r], a[p]] = [a[p], a[r]];
    const d = a[r][c];
    a[r] = a[r].map((x) => x / d);
    for (let i = 0; i < R; i++) {
      if (i === r) continue;
      const f = a[i][c];
      a[i] = a[i].map((x, j) => x - f * a[r][j]);
    }
    r++;
  }
  return a.map((row) => row.map(clean));
}

const TOL = 1e-6;
const leadIndex = (row: number[]): number => row.findIndex((x) => Math.abs(x) > TOL);

/** Bentuk eselon baris: 1 utama, 1 utama bergeser ke kanan, baris nol di bawah. */
export function isRef(m: Matrix): boolean {
  let prev = -1;
  let seenZeroRow = false;
  for (const row of m) {
    const li = leadIndex(row);
    if (li === -1) {
      seenZeroRow = true;
      continue;
    }
    if (seenZeroRow) return false;
    if (Math.abs(row[li] - 1) > TOL) return false;
    if (li <= prev) return false;
    prev = li;
  }
  return true;
}

/** Eselon baris tereduksi: eselon dan setiap kolom 1-utama hanya berisi satu entri bukan nol. */
export function isRref(m: Matrix): boolean {
  if (!isRef(m)) return false;
  return m.every((row) => {
    const li = leadIndex(row);
    if (li === -1) return true;
    return m.every((other) => other === row || Math.abs(other[li]) <= TOL);
  });
}

export function det(m: Matrix): number {
  const n = rows(m);
  if (n === 0 || cols(m) !== n) throw new Error('Determinan hanya untuk matriks persegi');
  const a = clone(m);
  let d = 1;
  for (let c = 0; c < n; c++) {
    let p = c;
    for (let i = c + 1; i < n; i++) {
      if (Math.abs(a[i][c]) > Math.abs(a[p][c])) p = i;
    }
    if (Math.abs(a[p][c]) < EPS) return 0;
    if (p !== c) {
      [a[c], a[p]] = [a[p], a[c]];
      d = -d;
    }
    d *= a[c][c];
    for (let i = c + 1; i < n; i++) {
      const f = a[i][c] / a[c][c];
      a[i] = a[i].map((x, j) => x - f * a[c][j]);
    }
  }
  return clean(d);
}

/** Invers matriks, atau null bila matriks singular. */
export function inverse(m: Matrix): Matrix | null {
  const n = rows(m);
  if (n === 0 || cols(m) !== n) throw new Error('Invers hanya untuk matriks persegi');
  const aug = m.map((r, i) => [...r, ...identity(n)[i]]);
  const red = rref(aug);
  const left = red.map((r) => r.slice(0, n));
  if (!eq(left, identity(n))) return null;
  return red.map((r) => r.slice(n));
}

/** Nilai eigen real matriks 2x2, urut naik. Kosong bila nilai eigennya kompleks. */
export function eigenvalues2x2(m: Matrix): number[] {
  const [[a, b], [c, d]] = m;
  const half = (a + d) / 2;
  const disc = half * half - (a * d - b * c);
  if (disc < -EPS) return [];
  const s = Math.sqrt(Math.max(disc, 0));
  return [half - s, half + s];
}

export function applyToVector(m: Matrix, v: number[]): number[] {
  return m.map((r) => r.reduce((sum, x, j) => sum + x * v[j], 0));
}

/** Tampilkan angka sebagai pecahan sederhana ("1/2", "-3") bila bisa, jika tidak desimal 3 angka. */
export function toFraction(x: number, maxDen = 100): string {
  if (!Number.isFinite(x)) return String(x);
  const sign = x < 0 ? '-' : '';
  const ax = Math.abs(x);
  const whole = Math.round(ax);
  if (Math.abs(ax - whole) < 1e-9) return whole === 0 ? '0' : `${sign}${whole}`;
  let h0 = 0;
  let h1 = 1;
  let k0 = 1;
  let k1 = 0;
  let b = ax;
  for (let i = 0; i < 20; i++) {
    const a = Math.floor(b);
    const h2 = a * h1 + h0;
    const k2 = a * k1 + k0;
    if (k2 > maxDen) break;
    h0 = h1;
    h1 = h2;
    k0 = k1;
    k1 = k2;
    const f = b - a;
    if (Math.abs(ax - h1 / k1) < 1e-9 || f < 1e-12) break;
    b = 1 / f;
  }
  if (Math.abs(ax - h1 / k1) > 1e-6) return String(Number(x.toFixed(3)));
  return `${sign}${h1}/${k1}`;
}
