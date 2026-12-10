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
        expect(d.keuzes).toEqual({ lijst: [{ tekst: 'Apologise', voorwerp: null }, { tekst: 'Say nothing', voorwerp: null }], tijd: 8 });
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

describe('proefgesprek met Bà Hạnh (7.4 stap 5) en het theemoment (8.4 stap 6)', () => {
  /** Speelt het gesprek met steeds keuze `keuze` (of de laatste als er minder zijn); laat de tafel lopen. */
  async function speel(keuze: number) {
    const { vi } = await import('vitest');
    const { stapHandelingen, tafelNu, tafelSpel } = await import('../tafel/tafel');
    const teksten: string[] = [];
    const soorten = new Set<string>();
    let aanTafel = false;
    vi.useFakeTimers();
    try {
      startGesprek('hanh_praten');
      for (let i = 0; i < 400 && dialoogNu().actief; i++) {
        if (dialoogNu().bezig) {
          stapHandelingen(0.05);
          vi.advanceTimersByTime(50);
          continue;
        }
        const d = dialoogNu();
        aanTafel ||= tafelNu().open;
        if (d.regel!.soort !== 'stil') teksten.push(d.regel!.tekst);
        soorten.add(d.regel!.soort);
        if (d.keuzes) kies(Math.min(keuze, d.keuzes.lijst.length - 1));
        else verder();
      }
      return { teksten, soorten, aanTafel, tafelOpen: tafelNu().open, spel: tafelSpel.spel };
    } finally {
      vi.useRealTimers();
    }
  }

  it('gesprek, vers en dan aan tafel: schenken, drinken, de envelop; daarna terug op straat', async () => {
    game.meters.test = 0;
    game.meters.og = 4; // verhouding 0 (9.1)
    const eerste = await speel(0);
    expect([...eerste.soorten].sort()).toEqual(['regie', 'vers', 'zin']);
    expect(eerste.aanTafel).toBe(true);
    expect(eerste.tafelOpen).toBe(false);
    expect(eerste.teksten.at(-1)).toBe('Hàng Bạc is loud again. Behind him, she is already polishing.');
    // Lachen (+1), schenken voor haar (+1), alles opdrinken, envelop (+1)
    expect(game.meters.test).toBe(3);
    expect(eerste.spel).toEqual({ kopjes: { duc: 0, gast: 0 }, envelop: 'gast' });
    const tweede = await speel(1);
    expect(tweede.teksten).toEqual(['Still here? Buy something, or let a customer stand there.']);
    expect(tweede.aanTafel).toBe(false);
    expect(meldingen).toEqual([]);
  });
});

describe('tafeltags in het gesprek (8.4 stap 3)', () => {
  it('opent de tafel, wacht op elke handeling, en sluit de tafel vóór de laatste zin', async () => {
    const { vi } = await import('vitest');
    const { stapHandelingen, tafelNu, tafelSpel } = await import('../tafel/tafel');
    vi.useFakeTimers();
    try {
      /** Laat de tijd lopen: timers én handelingen (die anders het tafelbeeld laat lopen). */
      const loop = (s: number) => {
        for (let t = 0; t < s; t += 0.05) {
          stapHandelingen(0.05);
          vi.advanceTimersByTime(50);
        }
      };
      startGesprek('test_tafel');
      expect(dialoogNu().bezig).toBe(true);
      expect(tafelNu().open).toBe(true);
      loop(1);
      expect(dialoogNu().bezig).toBe(false);
      expect(dialoogNu().regel!.tekst).toBe('Sit. The tea is still hot.');
      expect(dialoogNu().keuzes!.lijst.map((k) => k.voorwerp)).toEqual(['theepot', 'kopje', null]);

      kies(0); // Đức schenkt
      expect(dialoogNu().bezig).toBe(true);
      verder(); // doet niets zolang de handeling loopt
      loop(5);
      expect(dialoogNu().bezig).toBe(false);
      expect(dialoogNu().regel!.tekst).toBe('She watches the cup fill. She says nothing.');
      expect(tafelSpel.spel.kopjes.gast).toBe(1);

      verder(); // Hạnh schenkt voor Đức
      loop(5);
      expect(tafelSpel.spel.kopjes.duc).toBe(1);
      verder(); // beiden drinken; daarna keuzes over de envelop
      expect(dialoogNu().regel!.soort).toBe('stil');
      loop(8);
      expect(tafelSpel.spel.kopjes).toEqual({ duc: 0, gast: 0 });
      expect(dialoogNu().keuzes!.lijst.map((k) => k.voorwerp)).toEqual(['envelop', null]);

      kies(0);
      loop(3);
      expect(tafelSpel.spel.envelop).toBe('gast');
      verder(); // tafel uit, dan de straat
      loop(1);
      expect(tafelNu().open).toBe(false);
      expect(dialoogNu().regel!.tekst).toBe('Back in the street. A scooter horn, far away.');
      verder();
      expect(dialoogNu().actief).toBe(false);
      expect(meldingen).toEqual([]);
    } finally {
      vi.useRealTimers();
    }
  });
});
