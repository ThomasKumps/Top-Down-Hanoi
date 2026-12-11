import { describe, expect, it } from 'vitest';
import { startMeters } from '../game/meters';
import { KIEU_GROEPEN, KIEU_PROEFSTANDEN, bandVan, kanVragen, kieuGroep, leesLot, lot, nieuwLot, schudDuur, SCHUD_MAX, SCHUD_MIN, stokje, vraagNu, VRAGEN } from './lot';

describe('Xin xăm', () => {
  it('banden: 0–3 ongunstig, 4–5 gemiddeld, 6–10 gunstig', () => {
    expect([0, 3, 4, 5, 6, 10].map(bandVan)).toEqual(['ongunstig', 'ongunstig', 'gemiddeld', 'gemiddeld', 'gunstig', 'gunstig']);
  });

  it('begin mei: Thanh gunstig, Tí ongunstig, het huis gemiddeld', () => {
    const m = startMeters();
    expect(lot(m, 'thanh')).toBe('gunstig');
    expect(lot(m, 'ti')).toBe('ongunstig');
    expect(lot(m, 'huis')).toBe('gemiddeld');
  });

  it('leest de begrensde meter (binnen de maand mag hij buiten de schaal)', () => {
    const m = startMeters();
    m.bu = -2;
    expect(lot(m, 'huis')).toBe('ongunstig');
    m.th = 12;
    expect(lot(m, 'thanh')).toBe('gunstig');
  });

  it('het stokje: 1–100, vast per seed, maand, dag en vraag', () => {
    for (const v of VRAGEN) {
      const n = stokje(1010, 0, 1, v);
      expect(n).toBeGreaterThanOrEqual(1);
      expect(n).toBeLessThanOrEqual(100);
      expect(stokje(1010, 0, 1, v)).toBe(n);
    }
    const alle = new Set<number>();
    for (let d = 0; d < 3; d++) for (let m = 0; m < 6; m++) alle.add(stokje(1010, m, d, 'thanh'));
    expect(alle.size).toBeGreaterThan(10);
  });

  it('schudden duurt 1,5 tot 3 s; opnieuw schudden geeft een andere duur', () => {
    const duren = [0, 1, 2, 3].map((p) => schudDuur(7, 0, 0, 'ti', p));
    for (const d of duren) {
      expect(d).toBeGreaterThanOrEqual(SCHUD_MIN);
      expect(d).toBeLessThanOrEqual(SCHUD_MAX);
    }
    expect(new Set(duren).size).toBe(4);
    expect(schudDuur(7, 0, 0, 'ti', 2)).toBe(duren[2]);
  });

  it('één vraag per speldag; morgen weer', () => {
    const st = nieuwLot();
    expect(vraagNu(st, { maand: 0, dag: 0 }, 'thanh')).toBe(true);
    expect(kanVragen(st, { maand: 0, dag: 0 })).toBe(false);
    expect(vraagNu(st, { maand: 0, dag: 0 }, 'ti')).toBe(false);
    expect(st.laatst?.vraag).toBe('thanh');
    expect(kanVragen(st, { maand: 0, dag: 1 })).toBe(true);
    expect(kanVragen(st, { maand: 1, dag: 0 })).toBe(true);
  });

  it('de save: terug zoals bewaard; onzin wordt vergeten', () => {
    const st = nieuwLot();
    vraagNu(st, { maand: 2, dag: 1 }, 'huis');
    expect(leesLot(JSON.parse(JSON.stringify(st)))).toEqual(st);
    expect(leesLot(undefined)).toEqual(nieuwLot());
    expect(leesLot({ laatst: { maand: 1, dag: 0, vraag: 'oma' } })).toEqual(nieuwLot());
  });
});

describe('Bói Kiều', () => {
  const met = (ag: number, og: number, ng: number) => ({ ...startMeters(), ag, og, ng });
  it('Ag 0–2 rustig, 3–4 onrust, 5 of hoger gevaar', () => {
    expect(kieuGroep(met(0, 3, 1), null)).toBe('rustig');
    expect(kieuGroep(met(2, 3, 1), null)).toBe('rustig');
    expect(kieuGroep(met(3, 3, 1), null)).toBe('onrust_ng');
    expect(kieuGroep(met(4, 1, 3), null)).toBe('onrust_og');
    expect(kieuGroep(met(5, 1, 3), null)).toBe('gevaar_og');
    expect(kieuGroep(met(9, 6, 2), null)).toBe('gevaar_ng');
  });
  it('bij gelijke OG en NG: het kamp van de laatste factieklus, zonder klus nieuw geld', () => {
    expect(kieuGroep(met(4, 3, 3), 'og')).toBe('onrust_og');
    expect(kieuGroep(met(4, 3, 3), 'ng')).toBe('onrust_ng');
    expect(kieuGroep(met(6, 3, 3), null)).toBe('gevaar_ng');
  });
});

describe('Bói Kiều-proef (12.4 stap 7)', () => {
  it('de proefstanden van het testpaneel geven elk hun groep', () => {
    expect(KIEU_PROEFSTANDEN.map(([g]) => g)).toEqual([...KIEU_GROEPEN]);
    for (const [groep, m] of KIEU_PROEFSTANDEN) expect(kieuGroep({ ...startMeters(), ...m }, null)).toBe(groep);
  });
});
