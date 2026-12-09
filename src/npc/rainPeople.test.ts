import { describe, expect, it } from 'vitest';
import { createRng } from '../core/rng';
import { generateLayout } from '../world/generate';
import { HANG_BAC } from '../world/hangBac';
import { buildColliders } from '../world/collision';
import { drukteBijRegen } from '../game/weather';
import { schuilplekken, spawnPedestrians, stepPedestrians } from './pedestrians';

describe('mensen bij regen (6.1)', () => {
  const layout = generateLayout(HANG_BAC, 1010);
  const col = buildColliders(layout);

  it('minder volk: vooral minder eters buiten', () => {
    const d = { voetgangers: 1, eters: 1, scooters: 1 };
    const r = drukteBijRegen(d, 1);
    expect(r.voetgangers).toBeLessThan(0.5);
    expect(r.eters).toBeLessThan(r.voetgangers);
    expect(r.scooters).toBeGreaterThan(r.voetgangers);
    expect(drukteBijRegen(d, 0)).toEqual(d);
  });

  it('regenkleding: poncho, paraplu of niets; vast per seed', () => {
    const a = spawnPedestrians(layout, 7), b = spawnPedestrians(layout, 7);
    expect(a.map((p) => p.regenkleding)).toEqual(b.map((p) => p.regenkleding));
    const n = (k: string | null) => a.filter((p) => p.regenkleding === k).length;
    expect(n('poncho')).toBeGreaterThan(10);
    expect(n('paraplu')).toBeGreaterThan(5);
    expect(n(null)).toBeGreaterThan(5);
  });

  it('wie niets bij zich heeft, schuilt onder een luifel en loopt verder als het droog is', () => {
    const plekken = schuilplekken(layout);
    expect(plekken.length).toBeGreaterThan(20);
    const s = layout.street.frameAt(160);
    const sp = { x: s.x, z: s.z, fx: 0, fz: 1, straal: 0.3 };
    const peds = spawnPedestrians(layout, 3);
    const rng = createRng(1);
    for (let i = 0; i < 600; i++) stepPedestrians(peds, 1 / 30, layout, col, rng, sp, 1, false, 1);
    const zonder = peds.filter((p) => p.actief && !p.regenkleding);
    const schuilend = zonder.filter((p) => p.state === 'schuilen' && p.schuil !== null);
    expect(schuilend.length).toBeGreaterThan(zonder.length * 0.5);
    // Onder de luifel aangekomen (dicht bij hun plek)
    const aan = schuilend.filter((p) => Math.hypot(plekken[p.schuil!].x - p.x, plekken[p.schuil!].z - p.z) < 0.6);
    expect(aan.length).toBeGreaterThan(schuilend.length * 0.5);
    // Geen twee op dezelfde plek
    const ids = schuilend.map((p) => p.schuil);
    expect(new Set(ids).size).toBe(ids.length);
    // Met poncho of paraplu loop je gewoon door
    expect(peds.some((p) => p.regenkleding && p.state === 'schuilen')).toBe(false);
    for (let i = 0; i < 30; i++) stepPedestrians(peds, 1 / 30, layout, col, rng, sp, 1, false, 0);
    expect(peds.some((p) => p.state === 'schuilen')).toBe(false);
  });
});
