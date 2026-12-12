import { describe, expect, it } from 'vitest';
import balans from './balanstest.json';
import { createGameState } from './state';
import { PROFIELEN, routeStand, sprongPunten, zetSprong, type ProfielId } from './sprong';
import { MISSIES } from '../missie/missies';
import { kanStarten } from '../missie/model';
import { kanBezoeken } from '../missie/spel';
import { METERS, startMeters } from './meters';

/** Hoofdstuk 14 stap 4: het sprongmenu. */

const NAAM: Record<string, string> = { Th: 'th', Ti: 'ti', Bu: 'bu', OG: 'og', NG: 'ng', Ag: 'ag', Geld: 'geld', Rep: 'rep' };
type Rij = Record<string, number | string>;
const ROUTES = balans as unknown as Record<string, { rows: Rij[] }>;

describe('routeStand', () => {
  it('startwaarden: geen opening, geen fooi', () => {
    const r = routeStand('start', 0);
    expect(r.meters).toEqual(startMeters());
    expect(r.fooi).toBe(false);
  });

  it('mei na de opening: de fooi (Th +1) bij elke route', () => {
    for (const p of ['familie', 'og', 'ng', 'dub'] as const) {
      const r = routeStand(p, 0);
      expect(r.fooi).toBe(true);
      expect(r.meters.th).toBe(startMeters().th + 1);
    }
  });

  it('het begin van juni tot oktober is de stand van de metersimulator na de vorige maand', () => {
    for (const p of ['familie', 'og', 'ng'] as const)
      for (let m = 1; m < 6; m++) {
        const r = routeStand(p, m);
        const sim = ROUTES[p].rows[m];
        const verwacht = Object.fromEntries(Object.entries(NAAM).map(([c, n]) => [n, sim[c]]));
        const echt = Object.fromEntries(Object.values(NAAM).map((n) => [n, r.meters[n as keyof typeof r.meters]]));
        expect(echt, `${p} maand ${m}`).toEqual(verwacht);
      }
  });
});

describe('sprongPunten en zetSprong', () => {
  const punten = sprongPunten();

  it('mei: begin, de missies (zonder proef), laatste dag, ziekenhuis; het meer voor de tempel', () => {
    const mei = punten.filter((p) => p.maand === 0);
    expect(mei[0].soort).toBe('begin');
    expect(mei.map((p) => p.missie).filter(Boolean)).toEqual(MISSIES.filter((d) => d.maand === 0 && !d.verplicht && d.id !== 'proef').map((d) => d.id));
    expect(mei.at(-2)?.soort).toBe('laatste');
    expect(mei.at(-1)?.soort).toBe('ziekenhuis');
    expect(mei.find((p) => p.missie === 'tempel_meer')?.plek).toBe('meer');
    expect(mei.find((p) => p.missie === 'bun_cha')?.plek).toBe('hangBac');
    // Alleen gebouwde maanden
    expect(new Set(punten.map((p) => p.maand))).toEqual(new Set(MISSIES.filter((d) => d.id !== 'proef').map((d) => d.maand)));
  });

  it('elk punt met elk profiel geeft een geldige stand', () => {
    for (const punt of punten)
      for (const { id } of PROFIELEN as { id: ProfielId }[]) {
        const g = createGameState();
        zetSprong(g, punt, id);
        const tag = `${punt.id} ${id}`;
        expect(g.clock, tag).toEqual({ maand: punt.maand, dag: punt.dag, minuut: punt.minuut });
        for (const m of METERS) expect(Number.isFinite(g.meters[m]), `${tag} ${m}`).toBe(true);
        expect(g.missies.lopend).toBeNull();
        if (punt.missie) expect(kanStarten(g.missies, MISSIES, punt.missie, punt.minuut / 60, punt.dag), tag).toBe(true);
        if (punt.soort === 'ziekenhuis') expect(kanBezoeken(g), tag).toBeTruthy();
        if (punt.soort === 'begin') expect(kanBezoeken(g), tag).toBeFalsy();
      }
  });

  it('de cô Lan-missie (via Ink aangeboden) wordt bij de sprong aangeboden, op vrijdagavond', () => {
    const p = punten.find((x) => x.missie === 'og_aflossing')!;
    expect(p.dag).toBe(1);
    expect(p.minuut).toBe(18 * 60);
    const g = createGameState();
    zetSprong(g, p, 'og');
    expect(g.missies.stand.og_aflossing).toBe('aangeboden');
  });
});
