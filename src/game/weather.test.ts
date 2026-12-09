import { describe, expect, it } from 'vitest';
import { DAG_EINDE, DAG_START } from './clock';
import { buiNu, planDag, weerOp, WEER_PER_MAAND, zonderRegen } from './weather';

const MEI = 0, JULI = 2, OKT = 5;
const dagen = (maand: number) => Array.from({ length: 300 }, (_, i) => planDag(1000 + i, maand, i % 3));

describe('weer als reeks (6.1)', () => {
  it('is deterministisch per seed, maand en dag', () => {
    expect(planDag(1010, JULI, 1)).toEqual(planDag(1010, JULI, 1));
  });

  it('kans per maand: oktober droog, juli bijna altijd, mei soms', () => {
    const kans = (m: number) => dagen(m).filter((p) => p.buien.length > 0).length / 300;
    expect(kans(OKT)).toBe(0);
    expect(kans(JULI)).toBeGreaterThan(0.85);
    expect(kans(MEI)).toBeGreaterThan(0.15);
    expect(kans(MEI)).toBeLessThan(0.45);
  });

  it('zwaarte per maand: juli het zwaarst, mei licht en kort', () => {
    const gem = (m: number, f: (b: { zwaarte: number; duur: number }) => number) => {
      const b = dagen(m).flatMap((p) => p.buien);
      return b.reduce((a, x) => a + f(x), 0) / b.length;
    };
    expect(gem(JULI, (b) => b.zwaarte)).toBeGreaterThan(gem(MEI, (b) => b.zwaarte) * 2);
    expect(gem(MEI, (b) => b.duur)).toBeLessThan(45);
    expect(WEER_PER_MAAND.map((m) => m.zwaarte)).toEqual([0.3, 0.7, 1.0, 0.8, 0.5, 0]);
  });

  it('volgorde: droog → bewolkt → bui → nadrogen → droog, geleidelijk', () => {
    const plan = { maand: JULI, dag: 0, buien: [{ start: 14 * 60, duur: 60, zwaarte: 1 }] };
    const fasen: string[] = [];
    let vorig = weerOp(plan, DAG_START);
    for (let m = DAG_START; m < DAG_EINDE; m++) {
      const w = weerOp(plan, m);
      if (fasen[fasen.length - 1] !== w.fase) fasen.push(w.fase);
      expect(Math.abs(w.regen - vorig.regen)).toBeLessThan(0.2);
      expect(Math.abs(w.nat - vorig.nat)).toBeLessThan(0.1);
      vorig = w;
    }
    expect(fasen).toEqual(['droog', 'bewolkt', 'bui', 'nadrogen', 'droog']);
    expect(weerOp(plan, 14 * 60 + 30).regen).toBe(1);
    expect(weerOp(plan, 14 * 60 + 30).nat).toBe(1);
    expect(weerOp(plan, 15 * 60 + 30).nat).toBeGreaterThan(0);
    expect(weerOp(plan, 15 * 60 + 30).regen).toBe(0);
  });

  it('testpaneel: bui nu en droog', () => {
    const p = buiNu(planDag(1, OKT, 0), 12 * 60, 0.8);
    expect(weerOp(p, 12 * 60 + 20).fase).toBe('bui');
    expect(weerOp(zonderRegen(p), 12 * 60 + 20).fase).toBe('droog');
  });
});
