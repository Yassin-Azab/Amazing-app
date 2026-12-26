import { describe, expect, it } from 'vitest';
import { accessCache, accessPattern, emptyCache } from './cache';

describe('direct-mapped teaching cache', () => {
  it('misses on first access and hits on a byte in the same 16-byte block', () => {
    const initial = emptyCache(4);
    const first = accessCache(initial, 0x1000);
    const second = accessCache(first, 0x100f);
    expect(first.accesses[0]?.hit).toBe(false);
    expect(second.accesses[1]?.hit).toBe(true);
    expect(second).toMatchObject({ hits: 1, misses: 1 });
    expect(initial.hits + initial.misses).toBe(0);
  });

  it('loads sequential blocks and reports the expected hits and misses', () => {
    const state = accessPattern(emptyCache(), [0x1000, 0x1001, 0x100f, 0x1010, 0x1011]);
    expect(state.accesses.map((item) => item.hit)).toEqual([false, true, true, false, true]);
    expect(state.hits).toBe(3);
    expect(state.misses).toBe(2);
  });

  it('shows conflict misses when different blocks map to the same line', () => {
    const state = accessPattern(emptyCache(4), [0x1000, 0x1040, 0x1000]);
    expect(state.accesses.map((item) => [item.index, item.hit])).toEqual([[0, false], [0, false], [0, false]]);
    expect(state.misses).toBe(3);
  });

  it('rejects negative and non-integer addresses', () => {
    expect(() => accessCache(emptyCache(), -1)).toThrow(/non-negative/);
    expect(() => accessCache(emptyCache(), 1.5)).toThrow(/non-negative/);
  });
});
