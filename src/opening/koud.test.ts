import { describe, expect, it } from 'vitest';
import { generateLayout } from '../world/generate';
import { HO_GUOM } from '../world/hoGuom';
import { KOUD_D, KOUD_S0, KOUD_S1, MENIGTE_GANG, koudPad, menigte } from './koud';

/** Hoofdstuk 15 stap 2: de koude opening, het pad en de menigte. */
describe('de koude opening', () => {
  const layout = generateLayout(HO_GUOM, 1010);
  const st = layout.street;
  it('het pad loopt van S0 naar S1 en stopt daar', () => {
    expect(koudPad(st, 0).s).toBe(KOUD_S0);
    expect(koudPad(st, 1000).s).toBe(KOUD_S1);
    expect(koudPad(st, 1000).snelheid).toBe(0);
    // vooruit = naar dalende s
    const a = koudPad(st, 1), b = koudPad(st, 2);
    expect(Math.sin(a.yaw) * (b.x - a.x) + Math.cos(a.yaw) * (b.z - a.z)).toBeGreaterThan(0);
  });
  it('de menigte is seedbaar en laat de gang voor de scooter vrij', () => {
    const vrij = () => true;
    const m1 = menigte(st, 1010, vrij);
    expect(menigte(st, 1010, vrij)).toEqual(m1);
    expect(m1.length).toBeGreaterThan(300);
    for (const k of m1) {
      const { d } = st.project(k.x, k.z);
      expect(Math.abs(d - KOUD_D)).toBeGreaterThan(MENIGTE_GANG - 0.2);
    }
  });
});
