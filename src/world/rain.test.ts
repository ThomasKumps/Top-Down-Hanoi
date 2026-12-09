import { describe, expect, it } from 'vitest';
import { generateLayout } from './generate';
import { HANG_BAC } from './hangBac';
import { plasGroei, plassen, weerspiegelingen } from './rain';

describe('regen in beeld (6.1)', () => {
  const l = generateLayout(HANG_BAC, 1010);
  const p = plassen(l.street, 1010);

  it('plassen liggen vast per seed, op de rijweg', () => {
    expect(plassen(l.street, 1010)).toEqual(p);
    expect(p.length).toBeGreaterThan(30);
    for (const x of p) expect(Math.abs(l.street.project(x.x, x.z).d)).toBeLessThanOrEqual(l.street.halfRoad);
  });

  it('plassen groeien met de natheid; bij zware regen meer en groter', () => {
    const tot = (nat: number, z: number) => p.reduce((a, x) => a + plasGroei(x, nat, z), 0);
    expect(tot(0, 1)).toBe(0);
    expect(tot(0.5, 1)).toBeGreaterThan(tot(0.2, 1));
    expect(tot(1, 1)).toBeGreaterThan(tot(0.5, 1));
    expect(tot(1, 1)).toBeGreaterThan(tot(1, 0.3) * 1.5);
  });

  it('weerspiegelingen vallen naar de camera toe, uitgerekt, en alleen op de straat', () => {
    const lamp = { x: l.street.frameAt(100).x, y: 5, z: l.street.frameAt(100).z - 2, r: 1, c: '#000000' };
    const [w] = weerspiegelingen([lamp], l.street, 55);
    expect(w.z).toBeGreaterThan(lamp.z + 3);
    expect(w.rz!).toBeGreaterThan(w.r);
    const ver = { ...lamp, z: lamp.z - 30 };
    expect(weerspiegelingen([ver], l.street, 55)).toHaveLength(0);
  });
});
