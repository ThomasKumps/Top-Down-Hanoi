import { describe, expect, it } from 'vitest';
import { bereikNu, kegelRand, KEGEL, maakKijker, RAND_KWALITEIT, straal, zie, type Vrij } from './zicht';
import { HANG_BAC } from '../world/hangBac';
import { generateLayout } from '../world/generate';
import { buildColliders } from '../world/collision';

/** Een open vlakte met één muur: alles met z > 5 en |x| < 2 is gevel. */
const muur: Vrij = (x, z) => !(z > 5 && z < 6 && Math.abs(x) < 2);
const open: Vrij = () => true;

describe('zichtkegels (10.1)', () => {
  it('ziet binnen hoek en bereik, niet erbuiten', () => {
    const k = maakKijker('klant', 0, 0, 0); // kijkt naar +z, 70°, 8 m
    expect(zie(k, 0, 4, 8, open).ziet).toBe(true);
    expect(zie(k, 0, 9, 8, open).ziet).toBe(false); // te ver
    expect(zie(k, 4, 0.5, 8, open).ziet).toBe(false); // opzij, buiten 35°
    expect(zie(k, 0, -3, 8, open).ziet).toBe(false); // achter hem
    expect(zie(k, Math.tan((34 * Math.PI) / 180) * 5, 5, 8, open).ziet).toBe(true); // net binnen de rand
  });

  it('kwaliteit: 1 dichtbij en midden in de blik, lager naar rand en einde', () => {
    const k = maakKijker('klant', 0, 0, 0);
    expect(zie(k, 0, 0.5, 8, open).kwaliteit).toBeGreaterThan(0.9);
    const ver = zie(k, 0, 7.9, 8, open).kwaliteit;
    expect(ver).toBeLessThan(0.4);
    expect(ver).toBeGreaterThanOrEqual(RAND_KWALITEIT);
    expect(zie(k, 2.2, 3.2, 8, open).kwaliteit).toBeLessThan(0.5);
  });

  it('een gevel houdt de blik tegen; ernaast ziet hij wel', () => {
    const k = maakKijker('bewaker', 0, 0, 0);
    expect(zie(k, 0, 8, 12, muur).ziet).toBe(false);
    expect(zie(k, 4, 8, 12, muur).ziet).toBe(true);
    expect(straal(0, 0, 0, 12, muur)).toBeCloseTo(4.8, 0);
  });

  it('regen en donker maken het bereik korter, argwaan langer', () => {
    expect(bereikNu(10)).toBe(10);
    expect(bereikNu(10, { regen: 1 })).toBeCloseTo(6);
    // Onder een lamp ziet iedereen alles: het licht heft het donker op
    expect(bereikNu(10, { donker: 1, licht: 1 })).toBeCloseTo(10);
    expect(bereikNu(10, { donker: 1, licht: 0.5 })).toBeCloseTo(8.5);
    expect(bereikNu(10, { donker: 1 })).toBeCloseTo(7);
    expect(bereikNu(10, { regen: 1, donker: 1 })).toBeCloseTo(4.2);
    expect(bereikNu(10, { argwanend: true })).toBeCloseTo(13);
    expect(bereikNu(10, { regen: 0.5 })).toBeCloseTo(8);
  });

  it('kegelrand: afgesneden door de muur', () => {
    const k = maakKijker('bewaker', 0, 0, 0);
    const rand = kegelRand(k, 12, 12, muur);
    expect(rand).toHaveLength(13);
    const midden = rand[6];
    expect(Math.hypot(midden[0], midden[1])).toBeLessThan(5.2);
    expect(Math.hypot(rand[0][0], rand[0][1])).toBeCloseTo(12, 0);
  });

  it('in Hàng Bạc: dwars op de straat houden de gevels de blik tegen', () => {
    const layout = generateLayout(HANG_BAC, 1010);
    const col = buildColliders(layout);
    const vrij: Vrij = (x, z) => !col.clampToWalkable(x, z, 0).moved;
    const st = layout.street;
    // Midden op de straat: dwars komt de blik niet verder dan de gevel (behalve bij een zijstraat)
    let tegen = 0, n = 0;
    for (let s = 10; s < st.length - 10; s += 5) {
      const f = st.frameAt(s);
      n++;
      if (straal(f.x, f.z, Math.atan2(f.nx, f.nz), 30, vrij) < st.frontage + 0.5) tegen++;
    }
    expect(tegen / n).toBeGreaterThan(0.7);
    // Langs de straat komt ze wel ver
    const f = st.frameAt(st.length / 2);
    expect(straal(f.x, f.z, Math.atan2(f.tx, f.tz), 14, vrij)).toBe(14);
    expect(KEGEL.agent.bereik).toBe(14);
  });
});
