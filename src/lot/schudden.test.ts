import { describe, expect, it } from 'vitest';
import { schudDuur, stokje } from './lot';
import { NUMMER_S, VAL_S, nieuwSchudden, stapSchudden, type Schudden } from './schudden';

const Z = { seed: 7, maand: 0, dag: 2 };

function loop(s: Schudden, vast: boolean, seconden: number, dt = 1 / 60) {
  const klanken: string[] = [];
  for (let t = 0; t < seconden; t += dt) klanken.push(...stapSchudden(s, vast, dt, Z));
  return klanken;
}

describe('schudden', () => {
  it('heeft het seedbare nummer en de seedbare duur', () => {
    const s = nieuwSchudden(Z, 'ti');
    expect(s.nummer).toBe(stokje(7, 0, 2, 'ti'));
    expect(s.duur).toBe(schudDuur(7, 0, 2, 'ti', 0));
  });

  it('doet niets zolang de knop niet vastgehouden wordt', () => {
    const s = nieuwSchudden(Z, 'thanh');
    expect(loop(s, false, 5)).toEqual([]);
    expect(s.fase).toBe('wacht');
  });

  it('ratelt steeds sneller en laat na de duur één stokje vallen', () => {
    const s = nieuwSchudden(Z, 'thanh');
    const duur = s.duur;
    const klanken = loop(s, true, duur + 0.05);
    expect(klanken.filter((k) => k === 'val')).toHaveLength(1);
    const ratels = klanken.filter((k) => k === 'ratel').length;
    // Gemiddeld sneller dan het begintempo, trager dan het eindtempo
    expect(ratels).toBeGreaterThan(duur / 0.16);
    expect(ratels).toBeLessThan(duur / 0.055 + 2);
    expect(s.fase).toBe('valt');
    loop(s, true, VAL_S + NUMMER_S + 0.1);
    expect(s.fase).toBe('klaar');
  });

  it('begint na loslaten opnieuw, met een nieuwe duur', () => {
    const s = nieuwSchudden(Z, 'huis');
    loop(s, true, 0.5);
    loop(s, false, 0.1);
    expect(s.fase).toBe('wacht');
    expect(s.poging).toBe(1);
    expect(s.duur).toBe(schudDuur(7, 0, 2, 'huis', 1));
    // Het nummer blijft hetzelfde: herladen of opnieuw schudden verandert het niet
    expect(s.nummer).toBe(stokje(7, 0, 2, 'huis'));
    const klanken = loop(s, true, s.duur + 0.05);
    expect(klanken).toContain('val');
  });
});
