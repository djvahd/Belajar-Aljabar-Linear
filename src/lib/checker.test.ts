import { describe, expect, it } from 'vitest';
import { checkMatrix, checkNumber, parseNumber } from './checker';

describe('parseNumber', () => {
  it('membaca bilangan bulat, desimal, dan koma desimal', () => {
    expect(parseNumber('3')).toBe(3);
    expect(parseNumber(' -2.5 ')).toBe(-2.5);
    expect(parseNumber('0,5')).toBe(0.5);
    expect(parseNumber('.5')).toBe(0.5);
    expect(parseNumber('−2')).toBe(-2);
  });

  it('membaca pecahan', () => {
    expect(parseNumber('1/2')).toBe(0.5);
    expect(parseNumber('-3/4')).toBe(-0.75);
    expect(parseNumber(' 6 / 3 ')).toBe(2);
  });

  it('menolak isian yang tidak bisa dibaca', () => {
    expect(parseNumber('')).toBeNull();
    expect(parseNumber('abc')).toBeNull();
    expect(parseNumber('1/0')).toBeNull();
    expect(parseNumber('1/2/3')).toBeNull();
    expect(parseNumber('--3')).toBeNull();
    expect(parseNumber('1e5')).toBeNull();
  });
});

describe('checkNumber', () => {
  it('benar, salah, dan tidak valid', () => {
    expect(checkNumber('6', 6)).toBe('correct');
    expect(checkNumber('7', 6)).toBe('wrong');
    expect(checkNumber('enam', 6)).toBe('invalid');
  });

  it('menerima pecahan dan pembulatan wajar', () => {
    expect(checkNumber('1/3', 1 / 3)).toBe('correct');
    expect(checkNumber('0.33', 1 / 3)).toBe('correct');
    expect(checkNumber('0.3', 1 / 3)).toBe('wrong');
  });

  it('toleransi bisa diperketat', () => {
    expect(checkNumber('0.33', 1 / 3, 0.0001)).toBe('wrong');
  });
});

describe('checkMatrix', () => {
  const expected = [[1, 2], [3, 4]];

  it('menilai benar dan salah', () => {
    expect(checkMatrix([['1', '2'], ['3', '4']], expected)).toBe('correct');
    expect(checkMatrix([['1', '2'], ['3', '5']], expected)).toBe('wrong');
  });

  it('invalid bila ada sel yang tidak terbaca', () => {
    expect(checkMatrix([['1', ''], ['3', '4']], expected)).toBe('invalid');
  });

  it('menerima pecahan di dalam sel', () => {
    expect(checkMatrix([['1/1', '4/2'], ['3', '4']], expected)).toBe('correct');
  });

  it('wrong bila ukuran tidak cocok', () => {
    expect(checkMatrix([['1', '2']], expected)).toBe('wrong');
  });
});
