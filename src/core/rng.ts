/**
 * Seedbare willekeursgenerator (mulberry32). ALLE willekeur in de wereld loopt hierlangs;
 * Math.random() is verboden in src/world (zie CLAUDE.md, regel 3).
 */
export type Rng = {
  /** Getal in [0, 1). */
  next(): number;
  /** Getal in [min, max). */
  range(min: number, max: number): number;
  /** Geheel getal in [min, max], beide inbegrepen. */
  int(min: number, max: number): number;
  /** true met kans p. */
  chance(p: number): boolean;
  pick<T>(items: readonly T[]): T;
  /** Onafhankelijke deelstroom, zodat een wijziging in het ene onderdeel het andere niet verschuift. */
  fork(label: string): Rng;
};

/** 32-bit hash van een tekst (FNV-1a), om seeds af te leiden. */
export function hashString(text: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

export function createRng(seed: number): Rng {
  let a = seed >>> 0;
  const next = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const rng: Rng = {
    next,
    range: (min, max) => min + next() * (max - min),
    int: (min, max) => min + Math.floor(next() * (max - min + 1)),
    chance: (p) => next() < p,
    pick: (items) => items[Math.floor(next() * items.length)],
    fork: (label) => createRng((hashString(label) ^ Math.imul(seed >>> 0, 0x9e3779b1)) >>> 0),
  };
  return rng;
}
