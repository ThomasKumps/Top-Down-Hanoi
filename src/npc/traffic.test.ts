import { describe, expect, it } from 'vitest';
import { generateLayout } from '../world/generate';
import { HANG_BAC } from '../world/hangBac';
import { buildColliders } from '../world/collision';
import { MAX_SCOOTERS, createTraffic, fillTraffic, placeXeOm, stepTraffic, type Traffic } from './traffic';

const layout = generateLayout(HANG_BAC, 1010);
const col = buildColliders(layout);
const st = layout.street;
const DT = 1 / 30;

function run(seconds: number, doel = 50, sp = { x: 0, z: 0, r: 0.5 }) {
  const t = createTraffic(1010);
  placeXeOm(t, layout);
  [sp.x, sp.z] = st.pointAt(106, 0);
  fillTraffic(t, layout, sp, doel);
  const events = [];
  for (let i = 0; i < seconds / DT; i++) events.push(...stepTraffic(t, DT, layout, col, doel, sp, []));
  return { t, events };
}
const rijdend = (t: Traffic) => t.bikes.filter((b) => b.fase === 'straat' || b.fase === 'invoegen' || b.fase === 'afslaan');

describe('scooterstroom', () => {
  it('is deterministisch per seed', () => {
    const a = run(10).t.bikes.map((b) => [b.fase, b.x.toFixed(3), b.z.toFixed(3)]);
    const b = run(10).t.bikes.map((b) => [b.fase, b.x.toFixed(3), b.z.toFixed(3)]);
    expect(a).toEqual(b);
  });

  it('blijft onder de grens en volgt het doel', () => {
    const { t } = run(30, 40);
    const n = rijdend(t).length;
    expect(n).toBeLessThanOrEqual(MAX_SCOOTERS);
    expect(n).toBeGreaterThan(25);
  });

  it('de meesten rijden met het eenrichtingsverkeer mee, een paar niet', () => {
    const { t } = run(20, 55);
    const r = rijdend(t);
    const tegen = r.filter((b) => b.dir !== st.def.oneway).length;
    expect(tegen / r.length).toBeLessThan(0.3);
    // en ze bewegen ook echt in hun richting
    const op = r.filter((b) => b.fase === 'straat').map((b) => ({ b, s: st.project(b.x, b.z, true).s }));
    for (let i = 0; i < 30; i++) stepTraffic(t, DT, layout, col, 55, { x: 0, z: -999, r: 0.5 }, []);
    const nog = op.filter(({ b }) => b.fase === 'straat');
    const vooruit = nog.filter(({ b, s }) => (st.project(b.x, b.z, true).s - s) * b.dir > 1).length;
    expect(vooruit / nog.length).toBeGreaterThan(0.8);
  });

  it('claxonneert als de speler midden op de rijweg staat', () => {
    const { events } = run(25, 55);
    expect(events.some((e) => e.type === 'claxon')).toBe(true);
  });

  it('scooters rijden niet door elkaar heen', () => {
    const { t } = run(15, 55);
    const r = t.bikes.filter((b) => b.fase !== 'weg');
    let overlap = 0;
    for (let i = 0; i < r.length; i++)
      for (let j = i + 1; j < r.length; j++) if (Math.hypot(r[i].x - r[j].x, r[i].z - r[j].z) < 0.5) overlap++;
    expect(overlap).toBeLessThan(3);
  });
});
