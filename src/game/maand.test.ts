import { describe, expect, it } from 'vitest';
import balans from './balanstest.json';
import { betaalEnvelop, bereikbareEindes, eindeOverzicht, envelopPrijs, maandAfsluiting, nieuwVerloop, type Sporen } from './maand';
import { startMeters, verschuifMeter, type MeterNaam, type Meters } from './meters';

/** Code in de metersimulator → naam in het spel. */
const NAAM: Record<string, MeterNaam> = { Th: 'th', Ti: 'ti', Bu: 'bu', OG: 'og', NG: 'ng', Ag: 'ag', Geld: 'geld', Rep: 'rep' };

type Keuze = { k: string; t: string; e: Record<string, number>; flag: string | null; klus: 'og' | 'ng' | null; steal: boolean; escort: boolean };
type Route = { trace: { maand: string; keuzes: Keuze[] }[]; rows: Record<string, number | string>[]; ends: string[]; caught: number };

const ROUTES = balans as unknown as Record<string, Route>;

/** Speelt een route uit de metersimulator na met de regels van het spel (Ink verschuift per keuze). */
function speel(route: Route) {
  const m: Meters = startMeters();
  const sporen: Sporen = {};
  let betrapt = 0;
  const standen: Meters[] = [];
  route.trace.forEach((maand, i) => {
    const v = nieuwVerloop();
    for (const k of maand.keuzes) {
      for (const [code, stap] of Object.entries(k.e)) verschuifMeter(m, NAAM[code], stap);
      if (k.flag) sporen[k.flag] = true;
      if (k.steal) sporen.lading_gestolen = true;
      if (k.escort) sporen.escort = true;
      if (k.klus) {
        v.klussen[k.klus] = true;
        v.klussen.laatste = k.klus;
      }
    }
    betaalEnvelop(m, i, sporen);
    betrapt = maandAfsluiting(m, i, v, sporen, betrapt).betrapt;
    standen.push({ ...m });
  });
  return { m, betrapt, sporen, standen, eindes: bereikbareEindes(m, betrapt, sporen).map((e) => e.naam) };
}

// De balanstest uit de verhaalbijbel (tabblad Missies, versie 4), doorgerekend in de metersimulator.
const VERWACHT: Record<string, { th: number; ti: number; bu: number; eindes: string[]; betrapt: number }> = {
  familie: { th: 7, ti: 9, bu: 4, eindes: ['De nieuwe fixer'], betrapt: 1 },
  og: { th: 7, ti: 0, bu: 10, eindes: ['De rekening'], betrapt: 0 },
  ng: { th: 7, ti: 10, bu: 0, eindes: ['De nieuwe fixer'], betrapt: 0 },
  dub: { th: 7, ti: 7, bu: 2, eindes: [], betrapt: 2 },
};

describe('de balanstest van de verhaalbijbel', () => {
  for (const [naam, v] of Object.entries(VERWACHT)) {
    it(`route ${naam}: dezelfde inzetten en hetzelfde einde`, () => {
      const r = speel(ROUTES[naam]);
      expect({ th: r.m.th, ti: r.m.ti, bu: r.m.bu }).toEqual({ th: v.th, ti: v.ti, bu: v.bu });
      expect(r.betrapt).toBe(v.betrapt);
      expect(r.eindes).toEqual(v.eindes);
    });
    it(`route ${naam}: elke maand dezelfde stand als de metersimulator`, () => {
      const route = ROUTES[naam];
      const r = speel(route);
      r.standen.forEach((s, i) => {
        const sim = route.rows[i + 1];
        const verwacht = Object.fromEntries(Object.entries(NAAM).map(([c, n]) => [n, sim[c]]));
        const echt = Object.fromEntries(Object.values(NAAM).map((n) => [n, s[n]]));
        // Betrapt bij gelijke stand: het spel kiest het kamp van de laatste factieklus (9.5),
        // de simulator altijd de oude garde. Alleen in de route dubbelspel, oktober.
        if (naam === 'dub' && i === 5) [verwacht.og, verwacht.ng] = [verwacht.ng, verwacht.og];
        expect(echt, `${route.trace[i].maand}`).toEqual(verwacht);
      });
    });
  }
});

describe('maandregels', () => {
  it('de envelop: 2 in mei en juni, 3 vanaf juli, 2 vanaf augustus met Hằng', () => {
    expect([0, 1, 2, 3, 4, 5].map((m) => envelopPrijs(m, {}))).toEqual([2, 2, 3, 3, 3, 3]);
    expect([2, 3, 5].map((m) => envelopPrijs(m, { verpleegster: true }))).toEqual([3, 2, 2]);
    const m = startMeters();
    m.geld = 1;
    expect(betaalEnvelop(m, 0, {}).betaald).toBe(false);
    expect(m.th).toBe(5);
    expect(m.geld).toBe(1);
  });

  it('betrapt: het laagste vertrouwen valt naar 0, argwaan naar 3; bij gelijke stand het laatste kamp', () => {
    const m = { ...startMeters(), og: 4, ng: 4, ag: 7 };
    const v = nieuwVerloop();
    v.klussen = { og: true, ng: true, laatste: 'ng' };
    const r = maandAfsluiting(m, 3, v, {}, 0);
    expect(r.betrapt).toBe(1);
    expect(m.ng).toBe(0);
    expect(m.og).toBe(4);
    expect(m.ag).toBe(3);
    expect(r.log.map((l) => l.regel)).toContain('Betrapt door nieuw geld');
  });

  it('Thanh nooit boven 7, genadegrens alleen in mei', () => {
    const m = { ...startMeters(), th: 9, og: 0, ng: 0 };
    maandAfsluiting(m, 0, nieuwVerloop(), {}, 0);
    expect(m.th).toBe(7);
    expect([m.og, m.ng]).toEqual([1, 1]);
    const n = { ...startMeters(), og: 0, ng: 0 };
    maandAfsluiting(n, 1, nieuwVerloop(), {}, 0);
    expect([n.og, n.ng]).toEqual([0, 0]);
  });

  it('eindes: twee keer betrapt is altijd niets over; de hefboom verlaagt de zwakste grens naar 5', () => {
    const m = { ...startMeters(), th: 7, ti: 7, bu: 5 };
    expect(bereikbareEindes(m, 0, {}).map((e) => e.naam)).toEqual(['De nieuwe fixer']);
    expect(bereikbareEindes(m, 2, {})).toEqual([]);
    expect(bereikbareEindes(m, 0, { dossier: true, schrift: true }).map((e) => e.naam)).toEqual(['De nieuwe fixer', 'Het huis blijft staan', 'De rekening']);
    expect(bereikbareEindes(m, 0, { dossier: true }).map((e) => e.naam)).toEqual(['De nieuwe fixer']);
  });

  it('eindeOverzicht: wat ontbreekt, en waarom niets over', () => {
    const m = startMeters();
    Object.assign(m, { th: 6, ti: 4, bu: 7 });
    const o = eindeOverzicht(m, 0, {});
    expect(o.eindes.map((e) => e.bereikbaar)).toEqual([false, false, true]);
    expect(o.eindes[0].tekort).toEqual([{ inzet: 'ti', nu: 4, nodig: 6 }]);
    expect(o.nietsOver).toBe(false);
    Object.assign(m, { th: 3 });
    expect(eindeOverzicht(m, 0, {}).reden).toBe('te zwak');
    Object.assign(m, { th: 7, ti: 7, bu: 7 });
    const twee = eindeOverzicht(m, 2, {});
    expect(twee.reden).toBe('betrapt');
    expect(twee.eindes.every((e) => e.tekort.length === 0 && !e.bereikbaar)).toBe(true);
    // Hefboom: de zwakste (Tí op 5) telt vanaf 5
    Object.assign(m, { ti: 5 });
    const h = eindeOverzicht(m, 0, { dossier: true, chinh: true });
    expect(h.hefboom).toBe(true);
    expect(h.grens).toEqual({ th: 6, ti: 5, bu: 6 });
    expect(h.eindes.every((e) => e.bereikbaar)).toBe(true);
  });
});
