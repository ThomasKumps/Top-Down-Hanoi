import { describe, expect, it } from 'vitest';
import { DUUR, naHandeling, pose, type Tafelspel } from '../tafel/handelingen';
import { leesActies, type TafelStand } from '../dialog/reader';
import { naBedHandeling, nieuwBedSpel } from '../tafel/bedhandelingen';
import { KANTOOR, KANTOOR_PLEK, SCHIKKING, stijlVanPlek, wereldVanPlek } from '../tafel/sets';
import { generateLayout } from '../world/generate';
import { HANG_BAC } from '../world/hangBac';
import { SLOT_S, SLOT_S0, slotPad } from './slot';

/** Hoofdstuk 15 stap 5: het ziekenhuis (de tussenpersoon), het kantoor van Bảo en het slotbeeld. */
describe('beat 4 en 5', () => {
  const leeg: Tafelspel = { kopjes: { duc: 0, gast: 0 }, envelop: 'weg' };

  it('Bảo schuift de envelop naar Đức, Đức steekt ze in zijn tas', () => {
    const van = pose(leeg, { soort: 'envelop', van: 'gast' }, 0.3).envelop!;
    const naar = pose(leeg, { soort: 'envelop', van: 'gast' }, DUUR.envelop).envelop!;
    expect(van[2]).toBeLessThan(0);
    expect(naar[2]).toBeGreaterThan(0);
    const bij = naHandeling(leeg, { soort: 'envelop', van: 'gast' });
    expect(bij.envelop).toBe('duc');
    expect(naHandeling(bij, { soort: 'envelop', van: 'duc', naar: 'weg' }).envelop).toBe('weg');
    expect(pose(bij, { soort: 'envelop', van: 'duc', naar: 'weg' }, DUUR.envelop).envelop).toBeNull();
  });

  it('de envelop van Bảo schuift niet over het schaaltje, de kopjes of de ventilator', () => {
    const { b, d } = SCHIKKING.envelop;
    const v = KANTOOR.ventilator;
    const rond = [{ ...SCHIKKING.schaaltje }, ...SCHIKKING.kopjes.map((k) => ({ ...k, r: SCHIKKING.kopje.r })), { x: v.x, z: v.z, r: v.voet }];
    for (let t = 0; t <= DUUR.envelop; t += 0.05) {
      const e = pose(leeg, { soort: 'envelop', van: 'gast' }, t).envelop!;
      for (const c of rond) {
        const dx = Math.max(Math.abs(c.x - e[0]) - b / 2, 0);
        const dz = Math.max(Math.abs(c.z - e[2]) - d / 2, 0);
        expect(Math.hypot(dx, dz), `t=${t.toFixed(2)}`).toBeGreaterThan(c.r);
      }
    }
  });

  it('de tags: # envelop: bao en tas aan tafel, # arts: middleman aan het bed', () => {
    const meld: string[] = [];
    const s: TafelStand = { open: false, gastheer: '' };
    expect(leesActies(['tafel: kantoor, bao', 'envelop: bao', 'envelop: tas'], s, (m) => meld.push(m))).toEqual([
      { soort: 'tafel', plek: 'kantoor', gastheer: 'bao' },
      { soort: 'envelop', van: 'gast' },
      { soort: 'envelop', van: 'duc', naar: 'weg' },
    ]);
    const b: TafelStand = { open: false, gastheer: '' };
    expect(leesActies(['bed: gang', 'arts: middleman', 'envelop: arts', 'arts: weg'], b, (m) => meld.push(m)).slice(1)).toEqual([
      { soort: 'arts', weg: false, wie: 'middleman' },
      { soort: 'bed-envelop' },
      { soort: 'arts', weg: true },
    ]);
    leesActies(['envelop: hanh'], s, (m) => meld.push(m));
    expect(meld.length).toBeGreaterThan(0);
    const bed = naBedHandeling(nieuwBedSpel(), { soort: 'arts', weg: false, wie: 'middleman' });
    expect(bed.wie).toBe('middleman');
  });

  it('het kantoor hoort bij de macht en heeft zijn eigen stijl', () => {
    expect(wereldVanPlek(KANTOOR_PLEK)).toBe('macht');
    expect(stijlVanPlek(KANTOOR_PLEK).kaars).toBe(false);
  });

  it('het slotbeeld rijdt met de eenrichting mee en blijft op de rijweg', () => {
    const st = generateLayout(HANG_BAC, 1010).street;
    expect(slotPad(st, 0).s).toBe(SLOT_S0);
    expect(slotPad(st, 0).snelheid).toBe(0);
    let vorig = SLOT_S0;
    for (let t = 0.1; t <= SLOT_S; t += 0.1) {
      const k = slotPad(st, t);
      expect(k.s).toBeLessThan(vorig);
      vorig = k.s;
      expect(st.project(k.x, k.z).s).toBeCloseTo(k.s, 0);
    }
    expect(SLOT_S0 - vorig).toBeGreaterThan(15);
  });
});
