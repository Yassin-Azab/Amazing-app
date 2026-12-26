export type CacheLine = { tag: number | null; block: number | null };
export type CacheAccess = { address: number; index: number; block: number; hit: boolean };
export type CacheState = { lines: CacheLine[]; hits: number; misses: number; accesses: CacheAccess[] };

export function emptyCache(lineCount = 4): CacheState {
  return { lines: Array.from({ length: lineCount }, () => ({ tag: null, block: null })), hits: 0, misses: 0, accesses: [] };
}

export function accessCache(state: CacheState, address: number, lineBytes = 16): CacheState {
  if (!Number.isSafeInteger(address) || address < 0) throw new Error('Use a non-negative whole-number address.');
  if (!Number.isInteger(lineBytes) || lineBytes < 1 || state.lines.length < 1) throw new Error('Cache needs at least one line and a positive line size.');
  const block = Math.floor(address / lineBytes);
  const index = block % state.lines.length;
  const tag = Math.floor(block / state.lines.length);
  const hit = state.lines[index].tag === tag;
  const lines = state.lines.map((line, lineIndex) => lineIndex === index ? { tag, block } : line);
  return { lines, hits: state.hits + Number(hit), misses: state.misses + Number(!hit), accesses: [...state.accesses, { address, index, block, hit }] };
}

export function accessPattern(state: CacheState, addresses: number[], lineBytes = 16): CacheState {
  return addresses.reduce((current, address) => accessCache(current, address, lineBytes), state);
}
