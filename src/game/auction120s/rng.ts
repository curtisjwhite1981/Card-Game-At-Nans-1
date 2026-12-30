/**
 * Deterministic Mulberry32 PRNG for reproducible tests and saved mid-deal consistency.
 * (Not intended as cryptographic anti-cheating security.)
 */
export function nextRandom(state: number): { value: number; nextState: number } {
  const s = (state + 0x6d2b79f5) | 0;
  let t = Math.imul(s ^ (s >>> 15), 1 | s);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  const value = ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  return { value, nextState: s >>> 0 };
}

export function shuffleWithRng<T>(
  items: readonly T[],
  rngState: number
): { items: T[]; nextState: number } {
  const copy = items.slice();
  let state = rngState >>> 0;
  for (let i = copy.length - 1; i > 0; i--) {
    const r = nextRandom(state);
    state = r.nextState;
    const j = Math.floor(r.value * (i + 1));
    const tmp = copy[i];
    copy[i] = copy[j];
    copy[j] = tmp;
  }
  return { items: copy, nextState: state };
}

export function createSeedFromClock(): number {
  return ((Date.now() & 0xffffffff) ^ Math.floor(Math.random() * 0xffffffff)) >>> 0;
}
