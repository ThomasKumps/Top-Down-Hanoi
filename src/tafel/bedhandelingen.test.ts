import { describe, expect, it } from 'vitest';
import { bedDuur, bedKlankenTussen, naBedHandeling, nieuwBedSpel, type BedHandeling } from './bedhandelingen';

describe('handelingen aan het bed (13.1)', () => {
  it('het boek, de arts en de envelop', () => {
    let s = nieuwBedSpel();
    expect(s.boek).toBe('bij');
    const rij: BedHandeling[] = [
      { soort: 'boek', wat: 'tas' },
      { soort: 'boek', wat: 'geef' },
      { soort: 'arts', weg: false },
      { soort: 'bed-envelop' },
    ];
    for (const h of rij) s = naBedHandeling(s, h);
    expect(s).toEqual({ boek: 'kastje', lezer: 'thanh', arts: true, envelop: 'arts' });
    // De arts neemt de envelop mee
    s = naBedHandeling(s, { soort: 'arts', weg: true });
    expect(s.arts).toBe(false);
    expect(s.envelop).toBe('geen');
    s = naBedHandeling(s, { soort: 'boek', wat: 'open', wie: 'duc' });
    expect(s.lezer).toBe('duc');
    expect(naBedHandeling(s, { soort: 'boek', wat: 'dicht' }).boek).toBe('dicht');
  });

  it('elke klank klinkt één keer, hoe de tijd ook in stappen valt', () => {
    const h: BedHandeling = { soort: 'boek', wat: 'open', wie: 'thanh' };
    const d = bedDuur(h);
    for (const stap of [0.016, 0.1, 0.33]) {
      const k: string[] = [];
      for (let t = 0; t < d; t += stap) k.push(...bedKlankenTussen(h, t, Math.min(d, t + stap)));
      expect(k).toEqual(['blad', 'blad']);
    }
    expect(bedDuur({ soort: 'boek', wat: 'tas' })).toBe(0);
  });
});
