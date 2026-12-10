import { describe, expect, it } from 'vitest';
import { HANDEN, KOPJE_PLEK, pose, type Handeling, type Tafelspel } from './handelingen';
import { SCHIKKING, TAFEL } from './sets';
import { handenGast, lekkernij, naarVerhouding, schaalPlek, schenkRegel, theetekens, VERHOUDINGEN, vulling } from './theetekens';

const leeg: Tafelspel = { kopjes: { duc: 0, gast: 0 }, envelop: 'duc' };

describe('theetekens (8.1, 8.4 stap 4)', () => {
  it('volgen de tabel uit 8.1', () => {
    const rij = VERHOUDINGEN.map((v) => {
      const t = theetekens(v);
      return [v, t.kopje, t.schenken, t.thee.kleur, t.thee.damp, t.thee.verseBladeren, t.schaaltje, t.handen];
    });
    expect(rij).toEqual([
      [-2, 'gebarsten', 'niet', 0, 0, false, 'leeg', 'plat'],
      [-1, 'groot', 'half', 0.4, 0, false, 'weg', 'eigenKop'],
      [0, 'effen', 'vol', 0.5, 0.4, false, 'pitten', 'rustig'],
      [1, 'goed', 'eerst', 0.85, 1, false, 'gember', 'naarDuc'],
      [2, 'familie', 'bij', 0.85, 1, true, 'lotus', 'aanbieden'],
    ]);
  });

  it('elk teken verschilt tussen opeenvolgende waarden (de speler kan het zien)', () => {
    for (let i = 1; i < VERHOUDINGEN.length; i++) {
      const a = theetekens(VERHOUDINGEN[i - 1]);
      const b = theetekens(VERHOUDINGEN[i]);
      expect(a.kopje).not.toBe(b.kopje);
      expect(a.schaaltje).not.toBe(b.schaaltje);
      expect(a.handen).not.toBe(b.handen);
      expect(b.thee.kleur).toBeGreaterThanOrEqual(a.thee.kleur);
      expect(b.thee.damp).toBeGreaterThanOrEqual(a.thee.damp);
    }
  });

  it('rondt af en begrenst; geen toeval', () => {
    expect([3, -7, 0.4, 0.6, -1.4, NaN].map(naarVerhouding)).toEqual([2, -2, 0, 1, -1, 0]);
    expect(theetekens(1)).toEqual(theetekens(1.2));
    expect(vulling(theetekens(-1))).toBe(0.5);
    expect(lekkernij(theetekens(-2))).toBeNull();
    expect(lekkernij(theetekens(-1))).toBe('pitten');
  });
});

describe('schenkRegel: de gastheer voegt zijn houding toe', () => {
  const gastVoorDuc: Handeling = { soort: 'schenk', wie: 'gast', voor: 'duc' };
  const gastVoorZich: Handeling = { soort: 'schenk', wie: 'gast', voor: 'gast' };
  const ducDrinkt: Handeling = { soort: 'drink', wie: 'duc' };

  it('−2: Đức schenkt zelf; −1: half vol; 0: zoals gevraagd', () => {
    expect(schenkRegel(gastVoorDuc, theetekens(-2), leeg)).toEqual([{ soort: 'schenk', wie: 'duc', voor: 'duc' }]);
    expect(schenkRegel(gastVoorDuc, theetekens(-1), leeg)).toEqual([{ ...gastVoorDuc, vol: 0.5 }]);
    expect(schenkRegel(gastVoorDuc, theetekens(0), leeg)).toEqual([gastVoorDuc]);
    expect(schenkRegel(gastVoorZich, theetekens(0), leeg)).toEqual([gastVoorZich]);
  });

  it('+1: eerst voor Đức, tenzij zijn kopje al vol is; +2: bijschenken na het drinken', () => {
    expect(schenkRegel(gastVoorZich, theetekens(1), leeg)).toEqual([gastVoorDuc, gastVoorZich]);
    expect(schenkRegel(gastVoorZich, theetekens(1), { ...leeg, kopjes: { duc: 1, gast: 0 } })).toEqual([gastVoorZich]);
    expect(schenkRegel(ducDrinkt, theetekens(2), leeg)).toEqual([ducDrinkt, gastVoorDuc]);
    expect(schenkRegel(ducDrinkt, theetekens(1), leeg)).toEqual([ducDrinkt]);
  });

  it('half vol schenken vult het kopje half', () => {
    const p = pose(leeg, { soort: 'schenk', wie: 'gast', voor: 'duc', vol: 0.5 }, 3.0);
    expect(p.kopjes.duc.niveau).toBeCloseTo(0.5, 2);
  });
});

describe('handen en schaaltje per teken blijven op tafel en vrij van de rest', () => {
  const HAND_R = 0.04;
  const rond = (x: number, z: number, r: number) => ({ x, z, r });
  const kopjes = [rond(KOPJE_PLEK.duc[0], KOPJE_PLEK.duc[2], SCHIKKING.kopje.r), rond(KOPJE_PLEK.gast[0], KOPJE_PLEK.gast[2], SCHIKKING.kopje.r)];
  const pot = rond(SCHIKKING.theepot.x, SCHIKKING.theepot.z, SCHIKKING.theepot.r);
  const vrij = (a: { x: number; z: number; r: number }, b: { x: number; z: number; r: number }) => Math.hypot(a.x - b.x, a.z - b.z) >= a.r + b.r;
  /** Een cirkel tegen de envelop (rechthoek) aan Đứcs kant of bij de gastheer. */
  const naastEnvelop = (c: { x: number; z: number; r: number }, kant: 'duc' | 'gast') => {
    const e = kant === 'duc' ? SCHIKKING.envelop : SCHIKKING.envelopGast;
    return Math.abs(c.x - e.x) >= SCHIKKING.envelop.b / 2 + c.r || Math.abs(c.z - e.z) >= SCHIKKING.envelop.d / 2 + c.r;
  };

  for (const v of VERHOUDINGEN) {
    it(`verhouding ${v}`, () => {
      const t = theetekens(v);
      const s = schaalPlek(t);
      expect(Math.abs(s.x) + s.r).toBeLessThanOrEqual(TAFEL.breedte / 2);
      expect(Math.abs(s.z) + s.r).toBeLessThanOrEqual(TAFEL.diepte / 2);
      for (const o of [...kopjes, pot]) expect(vrij(s, o)).toBe(true);
      expect(naastEnvelop(s, 'duc') && naastEnvelop(s, 'gast')).toBe(true);
      for (const [x, , z] of handenGast(t)) {
        const hand = rond(x, z, HAND_R);
        expect(Math.abs(x)).toBeLessThan(TAFEL.breedte / 2);
        expect(z).toBeGreaterThanOrEqual(-TAFEL.diepte / 2);
        for (const o of [...kopjes, pot]) expect(vrij(hand, o), `hand (${x}, ${z})`).toBe(true);
        // Aan het einde ligt de envelop bij de gastheer: die mag zijn vingers raken
        expect(naastEnvelop(hand, 'duc')).toBe(true);
      }
      // Alleen wie aanbiedt, raakt het schaaltje aan
      const raakt = handenGast(t).some(([x, , z]) => Math.hypot(x - s.x, z - s.z) < s.r + HAND_R + 0.005);
      expect(raakt).toBe(t.handen === 'aanbieden');
    });
  }

  it('in rust staan de handen van de gastheer waar de tekens zeggen', () => {
    expect(pose(leeg, null, 0, handenGast(theetekens(0))).handen.gast).toEqual(HANDEN.gast);
    expect(pose(leeg, null, 0, handenGast(theetekens(-2))).handen.gast).toEqual(handenGast(theetekens(-2)));
  });
});

describe('de thee leest de meter van de gastheer (9.1)', () => {
  it('0–1 → −2, 2–3 → −1, 4–5 → 0, 6–7 → +1, 8–10 → +2', async () => {
    const { meterNaarVerhouding } = await import('./theetekens');
    expect([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(meterNaarVerhouding)).toEqual([-2, -2, -1, -1, 0, 0, 1, 1, 2, 2, 2]);
    // "laag" (≤ 2) in de maandregels is altijd koele thee, "hoog" (≥ 6) altijd goede
    expect(meterNaarVerhouding(2)).toBeLessThan(0);
    expect(meterNaarVerhouding(6)).toBeGreaterThan(0);
  });

  it('Bà Hạnh volgt OG, Bảo NG; Delacroix en Chính hun scène', async () => {
    const { verhoudingVan } = await import('./theetekens');
    const { startMeters } = await import('../game/meters');
    const g = { meters: { ...startMeters(), og: 8, ng: 0 }, verhouding: { hanh: -2, delacroix: 1 } };
    expect(verhoudingVan('hanh', g)).toBe(2);
    expect(verhoudingVan('bao', g)).toBe(-2);
    expect(verhoudingVan('delacroix', g)).toBe(1);
    expect(verhoudingVan('chinh', g)).toBe(0);
    // In mei (OG 3): Đức is voor Bà Hạnh nog niemand, de thee is koel
    expect(verhoudingVan('hanh', { meters: startMeters(), verhouding: {} })).toBe(-1);
  });
});
