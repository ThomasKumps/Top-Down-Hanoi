import { describe, expect, it } from 'vitest';
import { DEFAULT_SETTINGS } from '../core/settings';
import { buildParts, generateLayout } from './generate';
import { HANG_BAC } from './hangBac';
import { SPOORSTEEG } from './spoorsteeg';
import { dichtstbij, inLicht, lichtplekken, lichtVan, nepLicht, sleutelLichten } from './glow';

describe('nep-licht (6.1)', () => {
  const layout = generateLayout(HANG_BAC, 1010);
  const nacht = buildParts(layout, { ...DEFAULT_SETTINGS, nacht: true, lampen: 1 });
  const dag = buildParts(layout, { ...DEFAULT_SETTINGS, lampen: 0 });

  it('overdag geen gloed en geen vlekken', () => {
    const n = nepLicht(dag, 0);
    expect(n.gloed.length + n.vlekken.length + n.kandidaten.length).toBe(0);
  });

  it("'s nachts: gloed rond lampen en borden, vlekken op de grond", () => {
    const n = nepLicht(nacht, 1);
    expect(n.gloed.length).toBeGreaterThan(30);
    expect(n.vlekken.length).toBeGreaterThan(n.gloed.length / 2);
    expect(n.vlekken.every((v) => v.y === 0)).toBe(true);
    expect(n.kandidaten.length).toBe((nacht.lamp ?? []).length);
  });

  it('in de schemer eerst de straatlampen, dan de borden', () => {
    const vroeg = nepLicht(buildParts(layout, { ...DEFAULT_SETTINGS, lampen: 0.3 }), 0.3);
    const laat = nepLicht(buildParts(layout, { ...DEFAULT_SETTINGS, nacht: true, lampen: 0.6 }), 0.6);
    expect(vroeg.kandidaten.length).toBeGreaterThan(0);
    expect(laat.gloed.length).toBeGreaterThan(vroeg.gloed.length);
  });

  it('echte lichten: de dichtstbijzijnde, hooguit n', () => {
    const k = nepLicht(nacht, 1).kandidaten;
    const p = k[3];
    const kies = dichtstbij(k, p.x, p.z, 5);
    expect(kies).toHaveLength(5);
    expect(kies[0]).toBe(p);
  });

  it('het familiehuis heeft een lichtpunt voor de deur', () => {
    const l = generateLayout(SPOORSTEEG, 1010);
    expect(sleutelLichten(l.street, l.keys)).toHaveLength(1);
  });

  it('lichtplekken (10.1): onder elke straatlamp, volle kern, 0 erbuiten, alleen als de lampen branden', () => {
    const plek = lichtplekken(layout.street, layout.sidewalk.poles, layout.keys);
    const lampen = nacht.lamp ?? [];
    expect(lampen.length).toBeGreaterThan(0);
    // Elke getekende straatlamp heeft een lichtplek recht eronder
    for (const l of lampen) expect(plek.some((p) => Math.hypot(p.x - l.p[0], p.z - l.p[2]) < 1e-6)).toBe(true);
    const p = plek[0];
    expect(inLicht(plek, p.x, p.z)).toBe(1);
    expect(inLicht([p], p.x + p.r * 0.8, p.z)).toBeCloseTo(0.5);
    expect(inLicht([p], p.x + p.r + 0.1, p.z)).toBe(0);
    expect(lichtVan(plek, 0.1, p.x, p.z)).toBe(0);
    expect(lichtVan(plek, 1, p.x, p.z)).toBe(1);
  });
});
