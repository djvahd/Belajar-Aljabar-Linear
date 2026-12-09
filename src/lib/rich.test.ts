import { describe, expect, it } from 'vitest';
import { splitRich } from './rich';

describe('splitRich', () => {
  it('memisahkan teks dan rumus', () => {
    expect(splitRich('Hitung $A+B$ lalu $\\det A$.')).toEqual([
      { kind: 'text', value: 'Hitung ' },
      { kind: 'math', value: 'A+B' },
      { kind: 'text', value: ' lalu ' },
      { kind: 'math', value: '\\det A' },
      { kind: 'text', value: '.' },
    ]);
  });

  it('teks tanpa rumus tetap satu bagian', () => {
    expect(splitRich('halo')).toEqual([{ kind: 'text', value: 'halo' }]);
    expect(splitRich('')).toEqual([]);
  });

  it('tanda $ yang tidak berpasangan dianggap teks', () => {
    expect(splitRich('harga $5')).toEqual([{ kind: 'text', value: 'harga $5' }]);
  });
});
