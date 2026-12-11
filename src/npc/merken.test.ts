import { describe, expect, it } from 'vitest';
import { draai, kijkDoel, MASSA_FACTOR, nieuwMerken, stand, stapMerken, telt, type Doen } from './merken';
import { maakKijker, RAND_KWALITEIT, type Blik } from './zicht';

const blik = (kwaliteit: number, afstand = 2): Blik => ({ ziet: true, afstand, zijwaarts: 0, kwaliteit });
const niets: Blik = { ziet: false, afstand: 5, zijwaarts: 2, kwaliteit: 0 };

/** Seconden tot "gezien", in stappen van 1/60 s. */
function totGezien(b: Blik, d: Doen, soort: Parameters<typeof telt>[0] = 'klant'): number {
  const m = nieuwMerken();
  for (let i = 1; i < 60 * 60; i++) if (stapMerken(m, soort, b, d, 1 / 60).includes('gezien')) return i / 60;
  return Infinity;
}

describe('merken (10.1, 10.5)', () => {
  it('een verdachte handeling: 1,5 s midden in de blik, 4 s aan de rand', () => {
    expect(totGezien(blik(1), { handeling: true })).toBeCloseTo(1.5, 1);
    expect(totGezien(blik(RAND_KWALITEIT), { handeling: true })).toBeCloseTo(4, 1);
  });

  it('in de massa trager (40%)', () => {
    expect(totGezien(blik(1), { handeling: true, massa: true })).toBeCloseTo(1.5 / MASSA_FACTOR, 1);
  });

  it('rennen of claxonneren telt alleen bij agent en bewaker, half', () => {
    expect(totGezien(blik(1), { rennen: true }, 'klant')).toBe(Infinity);
    expect(totGezien(blik(1), { claxon: true }, 'agent')).toBeCloseTo(3, 1);
    expect(totGezien(blik(1), { gestolen: true }, 'bewaker')).toBeCloseTo(3, 1);
  });

  it('gewoon lopen telt alleen bij een doelwit, en pas dichtbij', () => {
    expect(totGezien(blik(1, 3), {}, 'doelwit')).toBeCloseTo(1.5, 1);
    expect(totGezien(blik(1, 6), {}, 'doelwit')).toBe(Infinity);
    expect(totGezien(blik(1, 1), {}, 'bewaker')).toBe(Infinity);
  });

  it('standen: rustig → argwanend → gezien (kort) → blijvend argwanend; zakt traag', () => {
    const m = nieuwMerken();
    const ev: string[] = [];
    for (let i = 0; i < 120; i++) ev.push(...stapMerken(m, 'klant', blik(1), { handeling: true }, 1 / 60));
    expect(ev).toEqual(['argwanend', 'gezien']);
    expect(stand(m)).toBe('gezien');
    for (let i = 0; i < 70; i++) stapMerken(m, 'klant', niets, {}, 1 / 60);
    expect(stand(m)).toBe('argwanend');
    // Na 10 s uit zicht is de waarde 0, maar hij blijft argwanend
    for (let i = 0; i < 600; i++) stapMerken(m, 'klant', niets, {}, 1 / 60);
    expect(m.waarde).toBe(0);
    expect(stand(m)).toBe('argwanend');
    // Pas opnieuw "gezien" na een nieuwe stijging tot 1
    const opnieuw: string[] = [];
    for (let i = 0; i < 120; i++) opnieuw.push(...stapMerken(m, 'klant', blik(1), { handeling: true }, 1 / 60));
    expect(opnieuw).toEqual(['gezien']);
  });

  it('zakt 0,15 per seconde', () => {
    const m = nieuwMerken();
    m.waarde = 0.4;
    stapMerken(m, 'klant', niets, {}, 1);
    expect(m.waarde).toBeCloseTo(0.25);
  });

  it('draaien: hooguit 120° per seconde, langs de kortste kant', () => {
    expect(draai(0, Math.PI, 0.5)).toBeCloseTo(Math.PI / 3);
    expect(draai(0, 0.1, 1)).toBeCloseTo(0.1);
    expect(draai(3, -3, 1)).toBeGreaterThan(3); // over ±π heen
  });

  it('argwanend kijkt hij naar Đức', () => {
    const k = maakKijker('klant', 0, 0, 0);
    const m = nieuwMerken();
    expect(kijkDoel(k, m, 5, 0, 1)).toBe(1);
    m.waarde = 0.6;
    expect(kijkDoel(k, m, 5, 0, 1)).toBeCloseTo(Math.PI / 2);
  });
});
