import { describe, expect, it } from 'vitest';
import { buildParts, generateLayout } from './generate';
import { HANG_BAC } from './hangBac';
import { buildColliders } from './collision';
import { DEFAULT_SETTINGS } from '../core/settings';
import { NGO, NGO_TRAAG, ngoRem, steegRanden } from './ngo';
import { missiePlekken } from '../missie/plekken';

const SEEDS = [1, 7, 42, 2010, 99991];

describe('de achtersteeg (17.1)', () => {
  it('is deterministisch: dezelfde seed geeft dezelfde steeg', () => {
    const a = buildParts(generateLayout(HANG_BAC, 42), DEFAULT_SETTINGS);
    const b = buildParts(generateLayout(HANG_BAC, 42), DEFAULT_SETTINGS);
    expect(JSON.stringify(a.peertje)).toBe(JSON.stringify(b.peertje));
    expect(generateLayout(HANG_BAC, 42).ngo).toEqual(generateLayout(HANG_BAC, 42).ngo);
  });

  it('de panden vóór de steeg zijn ondiep genoeg', () => {
    for (const seed of SEEDS) {
      const l = generateLayout(HANG_BAC, seed);
      for (const p of l.parcels) {
        if (p.side !== NGO.side || p.s0 + p.width <= NGO.s0 - NGO.breedte || p.s0 >= NGO.s1) continue;
        expect(p.depth).toBeLessThanOrEqual(steegRanden(NGO).binnen + 1e-9);
      }
    }
  });

  it('is te voet en op de scooter begaanbaar: van Hàng Bạc het steegje in, door de ngõ, Đinh Liệt uit', () => {
    for (const seed of SEEDS) {
      const l = generateLayout(HANG_BAC, seed);
      const col = buildColliders(l);
      const st = l.street;
      for (const r of [0.3, 0.45]) {
        // Een "lopen naar"-functie die het doel nadert met botsingen, zoals de sim
        let [x, z] = st.pointAt(NGO.s0, NGO.side * (st.halfRoad + 0.5));
        const naar = (tx: number, tz: number) => {
          for (let i = 0; i < 2000; i++) {
            const dx = tx - x, dz = tz - z, d = Math.hypot(dx, dz);
            if (d < 0.3) return true;
            const stap = Math.min(0.1, d);
            const ox = x + (dx / d) * stap + Math.sin(i * 0.7) * 0.02, oz = z + (dz / d) * stap;
            const res = col.resolve(ox, oz, r);
            x = res.x;
            z = res.z;
          }
          return false;
        };
        const midden = NGO.side * (st.frontage + NGO.diepte);
        const punten: [number, number][] = [st.pointAt(NGO.s0, midden)];
        for (let s = NGO.s0 + 4; s < NGO.s1 - 4; s += 4) punten.push(st.pointAt(s, midden));
        punten.push(st.pointAt(NGO.s1, NGO.side * (st.frontage + 4)), st.pointAt(NGO.s1, NGO.side * (st.halfRoad + 0.5)));
        for (const [px, pz] of punten) expect(naar(px, pz), `seed ${seed}, r ${r}: vast bij ${px.toFixed(1)}, ${pz.toFixed(1)}`).toBe(true);
        // Onderweg in de steeg zegt de botsing ook dat het de steeg is
      }
      const [mx, mz] = st.pointAt((NGO.s0 + NGO.s1) / 2, NGO.side * (st.frontage + NGO.diepte));
      expect(col.inNgo(mx, mz)).toBe(true);
      expect(col.inNgo(...st.pointAt(60, 0))).toBe(false);
    }
  });

  it('je kunt niet door de lage muur of de schuurtjes naar het zuiden', () => {
    const l = generateLayout(HANG_BAC, 42);
    const col = buildColliders(l);
    const st = l.street;
    const [x, z] = st.pointAt(120, NGO.side * (st.frontage + steegRanden(NGO).buiten + 2));
    const r = col.resolve(x, z, 0.3);
    const { d } = st.project(r.x, r.z);
    expect(-d - st.frontage).toBeLessThanOrEqual(steegRanden(NGO).buiten);
  });

  it('het water remt alleen bij zware regen', () => {
    expect(ngoRem({ nat: 0, zwaarte: 0 }, true)).toBe(1);
    expect(ngoRem({ nat: 0.2, zwaarte: 0.5 }, false)).toBe(1);
    expect(ngoRem({ nat: 1, zwaarte: 1 }, true)).toBeCloseTo(NGO_TRAAG.rijden);
    expect(ngoRem({ nat: 1, zwaarte: 1 }, false)).toBeCloseTo(NGO_TRAAG.lopen);
  });

  it('de plekken van juni: apotheek, stalletje van Bảo, de steeg', () => {
    const l = generateLayout(HANG_BAC, 42);
    const col = buildColliders(l);
    const plek = missiePlekken(l, (x, z) => !col.clampToWalkable(x, z, 0.3).moved);
    expect(plek.apotheek?.naam).toBe('The pharmacy');
    expect(plek.trada).toBeTruthy();
    expect(plek.ngo).toBeTruthy();
    // De apotheek ligt aan het westeinde
    expect(l.street.project(plek.apotheek.x, plek.apotheek.z).s).toBeLessThan(30);
  });
});
