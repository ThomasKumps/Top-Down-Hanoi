/**
 * Lotsysteem (hoofdstuk 12): Xin xăm en Bói Kiều. Pure functies: welke band een vraag krijgt,
 * welke Kiều-groep de meters geven, het nummer van het stokje, hoe lang het schudden duurt, en
 * één vraag per speldag. Het lot verandert zelf nooit een meter; de tekst staat in Ink.
 */
import { createRng } from '../core/rng';
import { waarde, type Meters, type MeterNaam } from '../game/meters';
import type { Clock } from '../game/clock';

/** De drie vragen in de tempel en de meter die ze aflezen (12.1). */
export const VRAGEN = ['thanh', 'ti', 'huis'] as const;
export type Vraag = (typeof VRAGEN)[number];
export const VRAAG_METER: Record<Vraag, MeterNaam> = { thanh: 'th', ti: 'ti', huis: 'bu' };

/** Banden voor Xin xăm (12.5): ongunstig 0–3, gemiddeld 4–5, gunstig 6–10 (een inzet is redbaar vanaf 6). */
export const BAND_GEMIDDELD_VANAF = 4;
export const BAND_GUNSTIG_VANAF = 6;
export const BANDEN = ['gunstig', 'gemiddeld', 'ongunstig'] as const;
export type Band = (typeof BANDEN)[number];

/** Groepen voor Bói Kiều (12.5): Ag 0–2 rustig, 3–4 onrust, 5 of hoger gevaar. */
export const KIEU_ONRUST_VANAF = 3;
export const KIEU_GEVAAR_VANAF = 5;
export const KIEU_GROEPEN = ['rustig', 'onrust_og', 'onrust_ng', 'gevaar_og', 'gevaar_ng'] as const;
export type KieuGroep = (typeof KIEU_GROEPEN)[number];

/** Het stokje valt na 1,5 tot 3 s schudden (12.5, seedbaar). */
export const SCHUD_MIN = 1.5;
export const SCHUD_MAX = 3;
/** Nummers op de stokjes (12.5): alleen versiering. */
export const STOKJES = 100;

export function isVraag(v: string): v is Vraag {
  return (VRAGEN as readonly string[]).includes(v);
}

export function bandVan(w: number): Band {
  return w >= BAND_GUNSTIG_VANAF ? 'gunstig' : w >= BAND_GEMIDDELD_VANAF ? 'gemiddeld' : 'ongunstig';
}

/** Xin xăm: de band van de meter waarnaar Đức vraagt (begrensd, zoals de speler hem zou zien). */
export function lot(m: Meters, vraag: Vraag): Band {
  return bandVan(waarde(m, VRAAG_METER[vraag]));
}

/**
 * Bói Kiều: rustig bij weinig argwaan; anders onrust of gevaar met het kamp dat Đức het minst
 * vertrouwt. Bij gelijke OG en NG telt het kamp van de laatste factieklus; zonder klus nieuw geld
 * (de tabel in 12.1: "NG lager dan of gelijk aan OG").
 */
export function kieuGroep(m: Meters, laatsteKlus: 'og' | 'ng' | null): KieuGroep {
  const ag = waarde(m, 'ag');
  if (ag < KIEU_ONRUST_VANAF) return 'rustig';
  const og = waarde(m, 'og'), ng = waarde(m, 'ng');
  const kamp = og < ng ? 'og' : ng < og ? 'ng' : (laatsteKlus ?? 'ng');
  return `${ag >= KIEU_GEVAAR_VANAF ? 'gevaar' : 'onrust'}_${kamp}`;
}

/** Nummer van het stokje: vast per seed, maand, dag en vraag (herladen geeft hetzelfde stokje). */
export function stokje(seed: number, maand: number, dag: number, vraag: Vraag): number {
  return createRng(seed).fork(`stokje:${maand}:${dag}:${vraag}`).int(1, STOKJES);
}

/** Hoe lang Đức moet schudden voor het stokje valt; na loslaten (`poging`) een nieuwe duur. */
export function schudDuur(seed: number, maand: number, dag: number, vraag: Vraag, poging = 0): number {
  return createRng(seed).fork(`schud:${maand}:${dag}:${vraag}:${poging}`).range(SCHUD_MIN, SCHUD_MAX);
}

/** Wat het spel van het lot onthoudt (gaat mee in de save): de laatste vraag, en wanneer. */
export type LotStand = { laatst: null | { maand: number; dag: number; vraag: Vraag } };

export function nieuwLot(): LotStand {
  return { laatst: null };
}

/** Eén vraag per speldag (12.5). */
export function kanVragen(st: LotStand, c: Pick<Clock, 'maand' | 'dag'>): boolean {
  return !st.laatst || st.laatst.maand !== c.maand || st.laatst.dag !== c.dag;
}

/** Đức stelt zijn vraag: onthoud de dag. Geeft false als hij vandaag al vroeg. */
export function vraagNu(st: LotStand, c: Pick<Clock, 'maand' | 'dag'>, vraag: Vraag): boolean {
  if (!kanVragen(st, c)) return false;
  st.laatst = { maand: c.maand, dag: c.dag, vraag };
  return true;
}

/** Uit een bewaard spel; wat niet klopt, vergeten. */
export function leesLot(b: unknown): LotStand {
  const l = (b as { laatst?: unknown } | null)?.laatst as { maand?: unknown; dag?: unknown; vraag?: unknown } | null | undefined;
  if (!l || typeof l.maand !== 'number' || typeof l.dag !== 'number' || typeof l.vraag !== 'string' || !isVraag(l.vraag)) return nieuwLot();
  return { laatst: { maand: l.maand, dag: l.dag, vraag: l.vraag } };
}

/**
 * Bói Kiều-proef (12.4 stap 7, testpaneel): meterstanden (Ag, OG, NG) die elk één groep geven.
 * Het ziekenhuis zelf volgt in hoofdstuk 13.
 */
export const KIEU_PROEFSTANDEN: readonly [KieuGroep, { ag: number; og: number; ng: number }][] = [
  ['rustig', { ag: 1, og: 4, ng: 4 }],
  ['onrust_og', { ag: 3, og: 2, ng: 5 }],
  ['onrust_ng', { ag: 4, og: 5, ng: 2 }],
  ['gevaar_og', { ag: 6, og: 2, ng: 5 }],
  ['gevaar_ng', { ag: 7, og: 5, ng: 2 }],
];
