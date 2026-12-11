import { STAP_MAX } from '../game/meters';
import { KLUSSEN, SPOREN } from '../game/maand';
import { Story } from 'inkjs';
import { Gesprek, koppel, type Regel, type Wereld } from './reader';

/**
 * Controle van het verhaal (7.4 stap 6), als test: elk gesprek wordt langs alle keuzepaden
 * afgespeeld, ook een tweede keer (bezoektellers) en in twee soorten wereld. Fout is:
 * een melding van de lezer, een zin of keuze die te lang is, een gesprek dat niet eindigt,
 * een onbekende meter, of een knoop die niemand kan starten.
 */

/** Een zin past in drie regels van het tekstvak (7.1, voorstel). */
export const MAX_ZIN = 160;
/** Een keuze is kort (7.1, voorstel). */
export const MAX_KEUZE = 40;
/** Meer stappen of paden: het gesprek eindigt niet of vertakt te wild. */
const MAX_STAPPEN = 400;
const MAX_PADEN = 300;

export type Fout = { knoop: string; pad: string; tekst: string };

type Variant = { naam: string; wereld: Omit<Wereld, 'meter' | 'verschuif' | 'klus' | 'spoor' | 'bied' | 'gelukt' | 'mislukt'> };

/** Twee werelden, zodat ook takken op weer, maand en uur gelezen worden. */
export const VARIANTEN: Variant[] = [
  { naam: 'mei, droog, ochtend', wereld: { maand: () => 1, dag: () => 1, uur: () => 9, weer: () => 'droog', jubileum: () => 1, gestolen: () => false, missie: () => 'verborgen' } },
  { naam: 'oktober, bui, nacht', wereld: { maand: () => 6, dag: () => 3, uur: () => 23, weer: () => 'bui', jubileum: () => 5, gestolen: () => true, missie: () => 'gelukt' } },
];

export type ControleOpties = {
  /** Meternamen die Ink mag gebruiken. */
  meters: readonly string[];
  /** Knopen die het spel zelf start (personages, later missies). */
  startKnopen: readonly string[];
  /** Missie-id's (hoofdstuk 11) voor bied en missie. */
  missies: readonly string[];
  /** Ink-bronnen, om verwijzingen (`-> knoop`) te vinden. */
  bronnen: Record<string, string>;
};

function regelTekst(r: Regel): string[] {
  return r.soort === 'vers' && r.vertaling ? [r.tekst, r.vertaling] : [r.tekst];
}

/** Namen van de knopen op het hoogste niveau. */
export function knoopNamen(story: Story): string[] {
  return [...story.mainContentContainer.namedContent.keys()].filter((n) => !n.startsWith('.') && n !== 'global decl');
}

/**
 * Speelt `knoop` langs keuzepad `pad`. Geeft de fouten en, als het pad bij nieuwe keuzes
 * ophoudt, hoeveel keuzes er zijn. `vooraf` = zo vaak is de knoop al eerder (met keuze 0) gespeeld.
 */
function speel(json: string, v: Variant, opties: ControleOpties, knoop: string, vooraf: number, pad: number[]) {
  const fouten: string[] = [];
  const wereld: Wereld = {
    ...v.wereld,
    meter: (n) => {
      if (!opties.meters.includes(n)) throw new Error(`onbekende meter "${n}"`);
      return 0;
    },
    verschuif: (n, stap) => {
      if (!opties.meters.includes(n)) throw new Error(`onbekende meter "${n}"`);
      // 9.1: een keuze duwt hooguit 3; groter is een schrijffout (de maandregels mogen meer)
      if (Math.abs(stap) > STAP_MAX) fouten.push(`verschuif("${n}", ${stap}): hooguit ${STAP_MAX} per keer`);
    },
    klus: (k) => {
      if (!(KLUSSEN as readonly string[]).includes(k)) throw new Error(`onbekende klus "${k}" (bekend: ${KLUSSEN.join(', ')})`);
    },
    spoor: (n) => {
      if (!(SPOREN as readonly string[]).includes(n)) throw new Error(`onbekend spoor "${n}" (bekend: ${SPOREN.join(', ')})`);
    },
    bied: (id) => {
      if (!opties.missies.includes(id)) throw new Error(`onbekende missie "${id}" (bekend: ${opties.missies.join(', ')})`);
    },
    gelukt: () => {},
    mislukt: () => {},
    missie: (id) => {
      if (!opties.missies.includes(id)) throw new Error(`onbekende missie "${id}" (bekend: ${opties.missies.join(', ')})`);
      return v.wereld.missie(id);
    },
  };
  const story = new Story(json);
  koppel(story, wereld);
  let nieuweKeuzes = 0;
  for (let bezoek = 0; bezoek <= vooraf; bezoek++) {
    const laatste = bezoek === vooraf;
    const g = new Gesprek(story, knoop);
    let k = 0;
    let stappen = 0;
    for (;;) {
      if (++stappen > MAX_STAPPEN) {
        fouten.push('het gesprek eindigt niet (te veel stappen)');
        break;
      }
      const s = g.volgende();
      if (s.soort === 'einde') break;
      if (s.soort === 'regel') {
        if (laatste)
          for (const t of regelTekst(s.regel))
            if ([...t].length > MAX_ZIN) fouten.push(`zin langer dan ${MAX_ZIN} tekens: "${t.slice(0, 50)}…"`);
        continue;
      }
      if (laatste)
        for (const { tekst: c } of s.keuzes) if ([...c].length > MAX_KEUZE) fouten.push(`keuze langer dan ${MAX_KEUZE} tekens: "${c}"`);
      if (!laatste) g.kies(0);
      else if (k < pad.length) g.kies(pad[k++]);
      else {
        nieuweKeuzes = s.keuzes.length;
        break;
      }
    }
    for (const m of g.meldingen) fouten.push(m.tekst);
    if (fouten.length) break;
  }
  return { fouten, nieuweKeuzes };
}

/** Alle paden van één knoop, in één wereld, bij een bepaald bezoek. */
function verken(json: string, v: Variant, opties: ControleOpties, knoop: string, vooraf: number): Fout[] {
  const uit: Fout[] = [];
  const rij: number[][] = [[]];
  let paden = 0;
  while (rij.length) {
    const pad = rij.shift()!;
    if (++paden > MAX_PADEN) {
      uit.push({ knoop, pad: '', tekst: `meer dan ${MAX_PADEN} keuzepaden` });
      break;
    }
    const r = speel(json, v, opties, knoop, vooraf, pad);
    const naam = `${v.naam}${vooraf ? `, bezoek ${vooraf + 1}` : ''}${pad.length ? `, keuzes ${pad.map((i) => i + 1).join('-')}` : ''}`;
    for (const t of r.fouten) uit.push({ knoop, pad: naam, tekst: t });
    if (r.fouten.length) continue;
    for (let i = 0; i < r.nieuweKeuzes; i++) rij.push([...pad, i]);
  }
  return uit;
}

/** Controleert het hele verhaal. Dubbele fouten (zelfde knoop en tekst) worden één keer gemeld. */
export function controleerVerhaal(json: string, opties: ControleOpties): Fout[] {
  const story = new Story(json);
  const namen = knoopNamen(story);
  const fouten: Fout[] = [];

  // Bereikbaar: het spel start de knoop, een andere knoop verwijst ernaar, of het is testtekst
  const tekst = Object.values(opties.bronnen).join('\n');
  for (const n of namen) {
    if (n.startsWith('test_') || opties.startKnopen.includes(n)) continue;
    const verwijzing = new RegExp(`->\\s*${n}\\b`);
    if (!verwijzing.test(tekst)) fouten.push({ knoop: n, pad: '', tekst: 'niemand start deze knoop en geen knoop verwijst ernaar' });
  }
  for (const n of opties.startKnopen)
    if (!namen.includes(n)) fouten.push({ knoop: n, pad: '', tekst: 'het spel start deze knoop, maar hij bestaat niet in Ink' });

  for (const n of namen)
    for (const v of VARIANTEN)
      for (const vooraf of [0, 1]) fouten.push(...verken(json, v, opties, n, vooraf));

  const gezien = new Set<string>();
  return fouten.filter((f) => {
    const sleutel = `${f.knoop}|${f.tekst}`;
    if (gezien.has(sleutel)) return false;
    gezien.add(sleutel);
    return true;
  });
}

export function beschrijfFout(f: Fout): string {
  return `${f.knoop}${f.pad ? ` (${f.pad})` : ''}: ${f.tekst}`;
}
