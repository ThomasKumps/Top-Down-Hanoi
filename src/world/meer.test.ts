/** Het meer als testplek (hoofdstuk 12): oever, water en park. */
import { describe, expect, it } from 'vitest';
import { buildParts, generateLayout } from './generate';
import { HO_GUOM, MEER_WATER } from './hoGuom';
import { buildColliders } from './collision';
import { buitenTeken, dichtstOpRing, inRing, inWater, uitHetWater, OEVER } from './meer';
import { DEFAULT_SETTINGS } from '../core/settings';
import type { Ring } from './street';

const meer = HO_GUOM.meer!;

describe('het meer', () => {
  it('buitenTeken: de normaal wijst naar buiten, in beide draairichtingen', () => {
    const vierkant: Ring = [[0, 0], [10, 0], [10, 10], [0, 10]];
    for (const ring of [vierkant, [...vierkant].reverse()]) {
      const t = buitenTeken(ring);
      const [ax, az] = ring[0], [bx, bz] = ring[1];
      const mx = (ax + bx) / 2 + (bz - az) * 0.01 * t, mz = (az + bz) / 2 - (bx - ax) * 0.01 * t;
      expect(inRing(mx, mz, ring)).toBe(false);
    }
  });

  it('het eiland van Ngọc Sơn is geen water, het midden van het meer wel', () => {
    expect(inWater(meer, -40, -10)).toBe(false);
    expect(inWater(meer, 0, -10)).toBe(true);
    expect(inWater(meer, 100, -10)).toBe(false);
  });

  it('wie in het water stapt, staat daarna op de oever', () => {
    const r = 0.3;
    for (const [x, z] of [[10, -20], [30, -60], [0, -95]] as const) {
      expect(inWater(meer, x, z)).toBe(true);
      const p = uitHetWater(meer, x, z, r)!;
      expect(inWater(meer, p[0], p[1])).toBe(false);
      expect(dichtstOpRing(p[0], p[1], MEER_WATER).afstand).toBeCloseTo(r, 3);
    }
    expect(uitHetWater(meer, 80, -20, r)).toBeNull();
  });

  it('dezelfde seed geeft hetzelfde meer; alleen panden aan de stadskant', () => {
    const a = generateLayout(HO_GUOM, 1010), b = generateLayout(HO_GUOM, 1010);
    expect(JSON.stringify(a.meer)).toBe(JSON.stringify(b.meer));
    expect(JSON.stringify(buildParts(a, DEFAULT_SETTINGS))).toBe(JSON.stringify(buildParts(b, DEFAULT_SETTINGS)));
    expect(a.parcels.length).toBeGreaterThan(20);
    expect(a.parcels.every((p) => p.side === 1)).toBe(true);
    expect(a.meer!.bomen.length).toBeGreaterThan(15);
    expect(a.meer!.lampen.length).toBeGreaterThan(5);
    // Niets staat in het water
    for (const b of [...a.meer!.bomen, ...a.meer!.lampen, ...a.meer!.banken]) expect(inWater(meer, b.x, b.z)).toBe(false);
  });

  it('het park en het pad zijn begaanbaar; het water en de panden niet', () => {
    for (const seed of [1, 1010, 4242]) {
      const layout = generateLayout(HO_GUOM, seed);
      const col = buildColliders(layout);
      const st = layout.street;
      // Op het pad bij de brug (oostoever), in het park en op de stoep aan de meerkant
      const pad = dichtstOpRing(60, -20, MEER_WATER);
      const vrij = (x: number, z: number) => !col.clampToWalkable(x, z, 0.3).moved;
      const [px, pz] = [pad.x + 2.2, pad.z]; // landinwaarts van de oostoever
      expect(inWater(meer, px, pz)).toBe(false);
      expect(vrij(px, pz)).toBe(true);
      expect(vrij(...st.pointAt(200, -st.frontage - 10))).toBe(true);
      expect(vrij(...st.pointAt(200, -st.halfRoad - 1))).toBe(true);
      // Door de gevels aan de stadskant kun je niet
      expect(vrij(...st.pointAt(100, st.frontage + 3))).toBe(false);
      // Het water duwt terug tot op de oever
      const n = col.clampToWalkable(10, -20, 0.3);
      expect(n.moved).toBe(true);
      expect(inWater(meer, n.x, n.z)).toBe(false);
      // Đức begint op een begaanbare plek
      expect(vrij(...st.pointAt(HO_GUOM.startS!, 1.5))).toBe(true);
    }
  });

  it('pad en lantaarns liggen langs het water', () => {
    const layout = generateLayout(HO_GUOM, 1010);
    for (const l of layout.meer!.lampen) {
      expect(dichtstOpRing(l.x, l.z, MEER_WATER).afstand).toBeLessThan(OEVER.pad + 0.5);
    }
  });
});
