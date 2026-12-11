import { describe, expect, it } from 'vitest';
import { FLIKKER, hoestIn, tlNiveau } from './sets';

describe('bedbeeld (13.2)', () => {
  it('de tl-buis flikkert af en toe kort, seedbaar', () => {
    const stappen = Array.from({ length: 6000 }, (_, i) => i * 0.02); // 120 s
    const a = stappen.map((t) => tlNiveau(t, 7));
    expect(stappen.map((t) => tlNiveau(t, 7))).toEqual(a);
    const donker = a.filter((n) => n < 1).length * 0.02;
    // Meestal aan: hooguit één flikkering per vak, en er is er minstens één
    expect(donker).toBeGreaterThan(0);
    expect(donker).toBeLessThanOrEqual((120 / FLIKKER.vak + 1) * FLIKKER.duur);
    for (const n of a) expect(n).toBeGreaterThanOrEqual(0.1);
    // Een ander zaad flikkert op andere momenten
    expect(stappen.map((t) => tlNiveau(t, 8))).not.toEqual(a);
  });

  it('iemand hoest soms, binnen het vak', () => {
    const momenten = Array.from({ length: 40 }, (_, v) => hoestIn(v, 3, 9));
    expect(momenten.some((m) => m === null)).toBe(true);
    for (const m of momenten) if (m !== null) expect(m).toBeGreaterThanOrEqual(0), expect(m).toBeLessThan(9);
    expect(Array.from({ length: 40 }, (_, v) => hoestIn(v, 3, 9))).toEqual(momenten);
  });
});
