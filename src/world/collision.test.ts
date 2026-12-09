import { describe, expect, it } from 'vitest';
import { generateLayout } from './generate';
import { HANG_BAC } from './hangBac';
import { buildColliders, zijOpeningen } from './collision';

describe('zijstraten: botsing volgt de zichtbare opening', () => {
  const layout = generateLayout(HANG_BAC, 1010);
  const col = buildColliders(layout);
  const st = layout.street;

  it('de opening loopt van gevel tot gevel', () => {
    const open = zijOpeningen(layout);
    for (const o of open) {
      for (const p of layout.parcels.filter((p) => p.side === o.side)) {
        // Geen pand steekt in de opening
        expect(p.s0 + p.width <= o.s0 + 1e-6 || p.s0 >= o.s1 - 1e-6).toBe(true);
      }
    }
  });

  it('je kunt overal in de zichtbare opening lopen, tot tegen de gevels', () => {
    const r = 0.3;
    for (const o of zijOpeningen(layout)) {
      if (o.s0 < 1 || o.s1 > st.length - 1) continue; // uiteinden van de straat
      for (let s = o.s0 + r + 0.05; s <= o.s1 - r - 0.05; s += 0.25) {
        const f = st.frameAt(s);
        const d = o.side * (st.frontage + 4);
        const x = f.x + f.nx * d, z = f.z + f.nz * d;
        expect(col.clampToWalkable(x, z, r).moved).toBe(false);
      }
      // Net achter de gevellijn naast de opening is het wel dicht
      const s = o.s0 - 1.5;
      const f = st.frameAt(s);
      const d = o.side * (st.frontage + 4);
      expect(col.clampToWalkable(f.x + f.nx * d, f.z + f.nz * d, r).moved).toBe(true);
    }
  });
});
