import { describe, expect, it } from 'vitest';
import { begrens, begrensAlles, geldTekst, isMeter, leesMeters, METER_DEFS, METERS, startMeters, verschuifMeter, waarde } from './meters';

describe('meters (hoofdstuk 9, uit de verhaalbijbel)', () => {
  it('de acht meters met hun startwaarden in mei, plus de testmeter', () => {
    expect(startMeters()).toEqual({ th: 6, ti: 2, bu: 4, og: 3, ng: 1, ag: 0, geld: 2, rep: 5, test: 0 });
    expect(METER_DEFS.filter((d) => !('test' in d && d.test))).toHaveLength(8);
    expect(METERS).toContain('og');
    expect(isMeter('geluk')).toBe(false);
  });

  it('binnen de maand mag een meter buiten zijn schaal; lezen en de maandafsluiting begrenzen', () => {
    const m = startMeters();
    expect(verschuifMeter(m, 'ng', -3)).toBe(0);
    expect(m.ng).toBe(-2);
    expect(verschuifMeter(m, 'ng', 3)).toBe(1); // zoals in de metersimulator: −2 + 3 = 1
    expect(verschuifMeter(m, 'og', 20)).toBe(10);
    expect(waarde(m, 'og')).toBe(10);
    m.geld = -3;
    expect(waarde(m, 'geld')).toBe(0);
    expect(begrensAlles(m).map((b) => b.naam).sort()).toEqual(['geld', 'og']);
    expect([m.og, m.geld]).toEqual([10, 0]);
    expect(begrens('rep', 11)).toBe(10);
  });

  it('bewaarde meters: onbekende namen weg, ontbrekende op de startwaarde', () => {
    expect(leesMeters({ og: 8, th: 12, geluk: 3, ng: 'x' })).toEqual({ ...startMeters(), og: 8, th: 12 });
    expect(leesMeters(undefined)).toEqual(startMeters());
  });

  it('Geld op het scherm in đồng: één munt is 500.000 ₫', () => {
    expect(geldTekst(2)).toBe('1.000.000 ₫');
    expect(geldTekst(0)).toBe('0 ₫');
  });
});
