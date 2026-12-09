import { describe, expect, it } from 'vitest';
import { generateLayout } from '../world/generate';
import { HANG_BAC } from '../world/hangBac';
import { duwWeg, generateCrowds, ZITTER_STRAAL } from './crowds';
import { spawnPedestrians, DEEL_OP_RIJWEG } from './pedestrians';

const layout = generateLayout(HANG_BAC, 1010);

describe('groepjes en voetgangers op straat', () => {
  it('eters, schakers en kraamklanten, elke keer hetzelfde voor dezelfde seed', () => {
    const a = generateCrowds(layout, 1010);
    const b = generateCrowds(layout, 1010);
    expect(a).toEqual(b);
    const soorten = new Set(a.mensen.map((m) => m.soort));
    for (const s of ['eter', 'schaker', 'verkoper', 'klant']) expect(soorten.has(s as never)).toBe(true);
    expect(a.borden.length).toBeGreaterThan(0);
  });

  it('je loopt niet door iemand heen die zit', () => {
    const g = generateCrowds(layout, 1010);
    const m = g.mensen.find((x) => x.soort === 'eter')!;
    const [x, z] = duwWeg(g, 1, m.x + 0.1, m.z, 0.3);
    expect(Math.hypot(x - m.x, z - m.z)).toBeGreaterThanOrEqual(0.3 + ZITTER_STRAAL - 1e-6);
  });

  it('een deel van de voetgangers loopt op de rijweg', () => {
    const peds = spawnPedestrians(layout, 1010);
    const st = layout.street;
    const opWeg = peds.filter((p) => Math.abs(st.project(p.x, p.z).d) < st.halfRoad).length / peds.length;
    expect(opWeg).toBeGreaterThan(DEEL_OP_RIJWEG / 2);
    expect(opWeg).toBeLessThan(DEEL_OP_RIJWEG * 2);
  });
});
