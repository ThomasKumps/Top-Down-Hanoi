/** Het meer als testplek (hoofdstuk 12): oever, water en park. */
import { describe, expect, it } from 'vitest';
import { buildParts, generateLayout } from './generate';
import { HO_GUOM, MEER_WATER } from './hoGuom';
import { buildColliders } from './collision';
import { buitenTeken, dichtstOpRing, inRing, inWater, uitHetWater, OEVER } from './meer';
import { DEFAULT_SETTINGS } from '../core/settings';
import type { Ring } from './street';
import { TEMPEL_DEUR, THE_HUC, ngocSonVrij } from './ngocSon';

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
      const n = col.clampToWalkable(30, -55, 0.3);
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

  it('over de brug Thê Húc kom je op het eiland, en de tempel houdt je tegen', () => {
    const layout = generateLayout(HO_GUOM, 1010);
    const col = buildColliders(layout);
    const vrij = (x: number, z: number) => !col.clampToWalkable(x, z, 0.3).moved;
    const [ax, az] = THE_HUC.a, [bx, bz] = THE_HUC.b;
    for (const t of [0, 0.25, 0.5, 0.75, 1]) {
      const x = ax + (bx - ax) * t, z = az + (bz - az) * t;
      expect(inWater(meer, x, z) || t === 0 || t === 1).toBe(true);
      expect(vrij(x, z)).toBe(true);
    }
    // Naast de brug is water: terug op de brug, niet naar de oever 40 m verder
    const mid = [(ax + bx) / 2, (az + bz) / 2 + 3] as const;
    const n = col.clampToWalkable(mid[0], mid[1], 0.3);
    expect(n.moved).toBe(true);
    expect(Math.hypot(n.x - mid[0], n.z - mid[1])).toBeLessThan(2);
    // Op het eiland, vóór de tempeldeur
    expect(vrij(TEMPEL_DEUR.x, TEMPEL_DEUR.z)).toBe(true);
    expect(vrij(-40, 12)).toBe(true);
    // Lopen van de brug naar de deur: in stappen, met alle botsers
    let x = bx + 0.5, z = bz;
    for (const [wx, wz] of [[-32, -21.6], [-29, -2], [TEMPEL_DEUR.x, TEMPEL_DEUR.z + 3], [TEMPEL_DEUR.x, TEMPEL_DEUR.z]]) {
      for (let i = 0; i < 400; i++) {
        const dx = wx - x, dz = wz - z, l = Math.hypot(dx, dz);
        if (l < 0.2) break;
        const r = col.resolve(x + (dx / l) * 0.1, z + (dz / l) * 0.1, 0.3);
        x = r.x; z = r.z;
      }
    }
    expect(Math.hypot(TEMPEL_DEUR.x - x, TEMPEL_DEUR.z - z)).toBeLessThan(1);
    // De tempel zelf is dicht
    expect(col.resolve(-44, -14, 0.3).hit).not.toBeNull();
    // Geen boom op de brug of in de tempel
    for (const b of layout.meer!.bomen) {
      for (const v of ngocSonVrij()) {
        const c = Math.cos(v.yaw), s = Math.sin(v.yaw), ddx = b.x - v.x, ddz = b.z - v.z;
        expect(Math.abs(ddx * c - ddz * s) <= v.hx && Math.abs(ddx * s + ddz * c) <= v.hz).toBe(false);
      }
    }
  });
});

describe('de tempelwachter (12.4 stap 5)', () => {
  it('staat bij de deur van Đền Ngọc Sơn, aan te spreken vanaf de begaanbare deurplek', async () => {
    const { plaatsPersonen, PRAAT_AFSTAND, praatbaar } = await import('../npc/personen');
    const layout = generateLayout(HO_GUOM, 1010);
    const w = plaatsPersonen(layout).find((p) => p.id === 'wachter');
    expect(w).toBeDefined();
    expect(w!.knoop).toBe('wachter_praten');
    expect(Math.hypot(w!.x - TEMPEL_DEUR.x, w!.z - TEMPEL_DEUR.z)).toBeLessThan(PRAAT_AFSTAND);
    expect(praatbaar(plaatsPersonen(layout), TEMPEL_DEUR.x, TEMPEL_DEUR.z)?.id).toBe('wachter');
    // Hij staat niet in een muur
    expect(buildColliders(layout).clampToWalkable(w!.x, w!.z, 0.2).moved).toBe(false);
  });
});

describe('De tempel op het meer: plekken (12.4 stap 6)', () => {
  it('hotel, brug en tempel liggen op begaanbare grond', async () => {
    const { missiePlekken } = await import('../missie/plekken');
    const layout = generateLayout(HO_GUOM, 1010);
    const col = buildColliders(layout);
    const vrij = (x: number, z: number) => !col.clampToWalkable(x, z, 0).moved;
    const pl = missiePlekken(layout, vrij);
    for (const id of ['meerhotel', 'brug', 'tempel']) {
      expect(pl[id], id).toBeDefined();
      expect(vrij(pl[id].x, pl[id].z), id).toBe(true);
    }
    // Het hotel ligt een eind van de brug: een korte wandeling, geen sprong
    const d = Math.hypot(pl.meerhotel.x - pl.brug.x, pl.meerhotel.z - pl.brug.z);
    expect(d).toBeGreaterThan(30);
    expect(d).toBeLessThan(120);
  });
});
