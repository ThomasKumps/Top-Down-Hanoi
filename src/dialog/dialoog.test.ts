import { describe, expect, it } from 'vitest';
import { game } from '../game/state';
import { dialoogNu, kies, meldingen, startGesprek, verder } from './dialoog';

describe('dialoogstatus', () => {
  it('loopt door test_lezer: keuzes verschijnen bij de laatste zin, daarna sluit het gesprek', () => {
    game.meters.test = 0;
    startGesprek('test_lezer');
    const teksten: string[] = [];
    let keuzesBij = '';
    for (let i = 0; i < 20 && dialoogNu().actief; i++) {
      const d = dialoogNu();
      teksten.push(d.regel!.tekst);
      if (d.keuzes) {
        keuzesBij = d.regel!.tekst;
        expect(d.keuzes).toEqual({ lijst: ['Apologise', 'Say nothing'], tijd: 8 });
        verder(); // doet niets zolang er keuzes openstaan
        expect(dialoogNu().regel!.tekst).toBe(keuzesBij);
        kies(0);
      } else verder();
    }
    expect(keuzesBij).toBe('Yes, bà.');
    expect(teksten.at(-1)).toBe('The test meter reads 1.');
    expect(dialoogNu().actief).toBe(false);
    expect(game.meters.test).toBe(1);
    expect(meldingen).toEqual([]);
  });

  it('een onbekende knoop opent geen gesprek', () => {
    startGesprek('bestaat_niet');
    expect(dialoogNu().actief).toBe(false);
  });
});

describe('proefgesprek met Bà Hạnh (7.4 stap 5)', () => {
  function speel(keuze: number) {
    const teksten: string[] = [];
    const soorten = new Set<string>();
    startGesprek('hanh_praten');
    for (let i = 0; i < 40 && dialoogNu().actief; i++) {
      const d = dialoogNu();
      teksten.push(d.regel!.tekst);
      soorten.add(d.regel!.soort);
      if (d.keuzes) kies(keuze);
      else verder();
    }
    return { teksten, soorten };
  }

  it('heeft regie, zinnen en een vers; elke keuze verschuift de testmeter; daarna een korte zin', () => {
    game.meters.test = 0;
    const eerste = speel(0);
    expect([...eerste.soorten].sort()).toEqual(['regie', 'vers', 'zin']);
    expect(game.meters.test).toBe(1);
    const tweede = speel(1);
    expect(tweede.teksten).toEqual(['Still here? Buy something, or let a customer stand there.']);
    expect(game.meters.test).toBe(1);
    expect(meldingen).toEqual([]);
  });
});
