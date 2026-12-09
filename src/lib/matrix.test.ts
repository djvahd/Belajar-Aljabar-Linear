import { describe, expect, it } from 'vitest';
import {
  add,
  applyRowOp,
  applyToVector,
  det,
  eigenvalues2x2,
  eq,
  identity,
  inverse,
  isRef,
  isRref,
  multiply,
  rref,
  scale,
  toFraction,
  transpose,
} from './matrix';

describe('operasi dasar', () => {
  it('menjumlahkan dan mengalikan skalar', () => {
    expect(add([[1, 2], [3, 4]], [[5, 6], [7, 8]])).toEqual([[6, 8], [10, 12]]);
    expect(scale([[1, -2]], 3)).toEqual([[3, -6]]);
  });

  it('menolak penjumlahan beda ukuran', () => {
    expect(() => add([[1, 2]], [[1], [2]])).toThrow('Ukuran matriks tidak sama');
  });

  it('mengalikan matriks (tidak komutatif)', () => {
    const a = [[1, 2], [3, 4]];
    const b = [[0, 1], [1, 0]];
    expect(multiply(a, b)).toEqual([[2, 1], [4, 3]]);
    expect(multiply(b, a)).toEqual([[3, 4], [1, 2]]);
    expect(multiply([[1, 2, 3]], [[1], [0], [2]])).toEqual([[7]]);
  });

  it('menolak perkalian dengan ukuran tak cocok', () => {
    expect(() => multiply([[1, 2]], [[1, 2]])).toThrow();
  });

  it('mentranspos', () => {
    expect(transpose([[1, 2, 3], [4, 5, 6]])).toEqual([[1, 4], [2, 5], [3, 6]]);
  });

  it('membuat identitas dan membandingkan dengan toleransi', () => {
    expect(identity(2)).toEqual([[1, 0], [0, 1]]);
    expect(eq([[1, 2]], [[1.0000001, 2]])).toBe(true);
    expect(eq([[1, 2]], [[1.1, 2]])).toBe(false);
    expect(eq([[1, 2]], [[1], [2]])).toBe(false);
  });
});

describe('applyRowOp', () => {
  const m = [[1, 2], [3, 4]];

  it('menukar baris', () => {
    expect(applyRowOp(m, { type: 'swap', i: 0, j: 1 })).toEqual([[3, 4], [1, 2]]);
  });

  it('mengalikan baris dengan skalar bukan nol', () => {
    expect(applyRowOp(m, { type: 'scale', i: 1, k: 2 })).toEqual([[1, 2], [6, 8]]);
  });

  it('menambah kelipatan baris lain', () => {
    expect(applyRowOp(m, { type: 'add', i: 1, j: 0, k: -3 })).toEqual([[1, 2], [0, -2]]);
  });

  it('tidak mengubah matriks asal', () => {
    applyRowOp(m, { type: 'swap', i: 0, j: 1 });
    expect(m).toEqual([[1, 2], [3, 4]]);
  });

  it('menolak operasi tidak sah', () => {
    expect(() => applyRowOp(m, { type: 'scale', i: 0, k: 0 })).toThrow('bukan nol');
    expect(() => applyRowOp(m, { type: 'swap', i: 0, j: 0 })).toThrow();
    expect(() => applyRowOp(m, { type: 'add', i: 0, j: 0, k: 1 })).toThrow();
    expect(() => applyRowOp(m, { type: 'swap', i: 0, j: 5 })).toThrow();
  });
});

describe('bentuk eselon', () => {
  it('rref menyelesaikan matriks yang diperbanyak', () => {
    // x + y + 2z = 9, 2x + 4y - 3z = 1, 3x + 6y - 5z = 0  ->  (1, 2, 3)
    const aug = [[1, 1, 2, 9], [2, 4, -3, 1], [3, 6, -5, 0]];
    expect(rref(aug)).toEqual([[1, 0, 0, 1], [0, 1, 0, 2], [0, 0, 1, 3]]);
  });

  it('rref tidak mengubah matriks asal', () => {
    const m = [[2, 4], [1, 3]];
    rref(m);
    expect(m).toEqual([[2, 4], [1, 3]]);
  });

  it('rref menangani baris bergantung', () => {
    expect(rref([[1, 2], [2, 4]])).toEqual([[1, 2], [0, 0]]);
  });

  it('isRef mengenali eselon dan menolak yang bukan', () => {
    expect(isRef([[1, 2, 3], [0, 1, 4], [0, 0, 1]])).toBe(true);
    expect(isRef([[1, 2], [0, 0]])).toBe(true);
    expect(isRef([[2, 1], [0, 1]])).toBe(false); // 1 utama harus 1
    expect(isRef([[0, 1], [1, 0]])).toBe(false); // 1 utama harus bergeser ke kanan
    expect(isRef([[0, 0], [1, 2]])).toBe(false); // baris nol harus di bawah
  });

  it('isRref menuntut nol di atas dan di bawah 1 utama', () => {
    expect(isRref([[1, 0, 2], [0, 1, 3]])).toBe(true);
    expect(isRref([[1, 2, 3], [0, 1, 4]])).toBe(false);
    expect(isRref(rref([[1, 2, 3], [4, 5, 6], [7, 8, 10]]))).toBe(true);
  });
});

describe('determinan dan invers', () => {
  it('menghitung determinan', () => {
    expect(det([[3]])).toBeCloseTo(3);
    expect(det([[1, 2], [3, 4]])).toBeCloseTo(-2);
    expect(det([[1, 2], [2, 4]])).toBe(0);
  });

  it('menghitung determinan 3x3', () => {
    // 2(3-2) - 0 + 1(1-3) = 0
    expect(det([[2, 0, 1], [1, 3, 2], [1, 1, 1]])).toBeCloseTo(0);
    expect(det([[1, 2, 3], [0, 1, 4], [5, 6, 0]])).toBeCloseTo(1);
  });

  it('menukar dua baris membalik tanda determinan', () => {
    expect(det([[3, 4], [1, 2]])).toBeCloseTo(-det([[1, 2], [3, 4]]));
  });

  it('menolak determinan matriks tidak persegi', () => {
    expect(() => det([[1, 2, 3], [4, 5, 6]])).toThrow();
  });

  it('menghitung invers dan A * A^-1 = I', () => {
    const a = [[1, 2, 3], [0, 1, 4], [5, 6, 0]];
    const inv = inverse(a)!;
    expect(inv).not.toBeNull();
    expect(eq(multiply(a, inv), identity(3))).toBe(true);
    expect(inv[0]).toEqual([-24, 18, 5]);
  });

  it('mengembalikan null untuk matriks singular', () => {
    expect(inverse([[1, 2], [2, 4]])).toBeNull();
  });
});

describe('eigen dan vektor', () => {
  it('menghitung nilai eigen real', () => {
    expect(eigenvalues2x2([[2, 0], [0, 3]])).toEqual([2, 3]);
    const [l1, l2] = eigenvalues2x2([[3, 1], [0, 2]]);
    expect(l1).toBeCloseTo(2);
    expect(l2).toBeCloseTo(3);
    const [a, b] = eigenvalues2x2([[1, 2], [2, 1]]);
    expect(a).toBeCloseTo(-1);
    expect(b).toBeCloseTo(3);
  });

  it('nilai eigen kembar dan kompleks', () => {
    expect(eigenvalues2x2([[2, 0], [0, 2]])).toEqual([2, 2]);
    expect(eigenvalues2x2([[0, -1], [1, 0]])).toEqual([]); // rotasi 90 derajat
  });

  it('menerapkan matriks ke vektor', () => {
    expect(applyToVector([[2, 0], [0, 3]], [1, 1])).toEqual([2, 3]);
    expect(applyToVector([[0, -1], [1, 0]], [1, 0])).toEqual([0, 1]);
  });
});

describe('toFraction', () => {
  it('menampilkan bilangan bulat dan pecahan', () => {
    expect(toFraction(3)).toBe('3');
    expect(toFraction(-3)).toBe('-3');
    expect(toFraction(0)).toBe('0');
    expect(toFraction(0.5)).toBe('1/2');
    expect(toFraction(-0.75)).toBe('-3/4');
    expect(toFraction(1 / 3)).toBe('1/3');
    expect(toFraction(2.5)).toBe('5/2');
  });

  it('jatuh ke desimal bila bukan pecahan sederhana', () => {
    expect(toFraction(Math.SQRT2)).toBe('1.414');
  });
});
