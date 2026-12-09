import { describe, expect, it } from 'vitest';
import { levelOf } from './level';

describe('levelOf', () => {
  it('mulai dari level 1', () => {
    expect(levelOf(0)).toEqual({ level: 1, into: 0, per: 100 });
    expect(levelOf(99).level).toBe(1);
  });
  it('naik tiap 100 XP', () => {
    expect(levelOf(100)).toEqual({ level: 2, into: 0, per: 100 });
    expect(levelOf(250)).toEqual({ level: 3, into: 50, per: 100 });
  });
  it('tidak pernah di bawah level 1', () => {
    expect(levelOf(-5).level).toBe(1);
  });
});
