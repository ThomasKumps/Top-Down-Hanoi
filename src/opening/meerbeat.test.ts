import { describe, expect, it } from 'vitest';
import { generateLayout } from '../world/generate';
import { HO_GUOM } from '../world/hoGuom';
import { buildColliders } from '../world/collision';
import { missiePlekken } from '../missie/plekken';
import { praatbaar } from '../npc/personen';
import { meerDoelen, meerOpstelling, meerPersonen } from './meerbeat';

/** Hoofdstuk 15 stap 4: het meer (beat 3). */
describe('het meer', () => {
  const layout = generateLayout(HO_GUOM, 1010);
  const col = buildColliders(layout);
  const hotel = missiePlekken(layout, (x, z) => !col.clampToWalkable(x, z, 0).moved).meerhotel!;
  it('Đức begint een eind verderop; Mark en Jodie aanspreekbaar, Danny niet', () => {
    const o = meerOpstelling(layout.street, hotel);
    expect(Math.hypot(o.duc.x - o.mark.x, o.duc.z - o.mark.z)).toBeGreaterThan(8);
    const ps = meerPersonen(layout.street, hotel, 'opening_meer');
    expect(praatbaar(ps, o.mark.x + 0.3, o.mark.z)?.id).toBe('mark');
    const danny = ps.find((p) => p.id === 'danny')!;
    expect(danny.stil).toBe(true);
  });
  it('Danny komt bij Jodie staan, en gaat weer ver weg', () => {
    const o = meerOpstelling(layout.street, hotel);
    const d = meerDoelen(layout.street, hotel);
    expect(Math.hypot(d.danny_komt.x - o.jodie.x, d.danny_komt.z - o.jodie.z)).toBeLessThan(1.2);
    expect(Math.hypot(d.danny_weg.x - o.jodie.x, d.danny_weg.z - o.jodie.z)).toBeGreaterThan(15);
    for (const p of [o.mark, o.jodie, d.danny_komt, o.duc]) expect(col.clampToWalkable(p.x, p.z, 0.2).moved).toBe(false);
  });
});
