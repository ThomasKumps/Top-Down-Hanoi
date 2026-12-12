/**
 * De opening (hoofdstuk 15, Scène 1), puur: zes beats over de testplekken heen, de keuzes die ze
 * onthouden (Ink-variabelen) en de stand waarmee mei daarna begint. Het spel speelt een beat per
 * herlaad (openingModus.ts); tussen de beats is het zwart.
 */
import { startMeters, verschuifMeter, type Meters } from '../game/meters';
import type { Plek } from '../core/settings';

export type BeatId = 0 | 1 | 2 | 3 | 4 | 5;

export type Beat = {
  id: BeatId;
  /** Naam in het sprongmenu en het testpaneel. */
  naam: string;
  plek: Plek;
  /** Maand van de klok (0 = mei, 5 = oktober: de koude opening speelt in oktober). */
  maand: number;
  /** Vast uur van de beat (15.1, voorstel); de klok staat stil. */
  minuut: number;
  /** De Ink-knoop van de beat. */
  knoop: string;
  /** Beginpunt van Đức (missiePlekken), of het begin van de straat. */
  begin?: string;
  /** Hoe de beat begint: de knoop meteen, of als Đức iemand aanspreekt (15.1). */
  start: 'knoop' | 'praten';
  /** Wanneer de beat af is: na het gesprek, bij het wegrijden, of bij aankomst bij de lampion. */
  /** `slot`: na het gesprek het slotbeeld (slot.ts), dan is de beat af. */
  einde: 'gesprek' | 'wegrijden' | 'aankomst' | 'slot';
};

export const BEATS: readonly Beat[] = [
  { id: 0, naam: 'Cold open', plek: 'meer', maand: 5, minuut: 21 * 60, knoop: 'opening_koud', start: 'knoop', einde: 'gesprek' },
  { id: 1, naam: 'Morning', plek: 'spoorsteeg', maand: 0, minuut: 7 * 60 + 30, knoop: 'opening_ochtend', start: 'praten', einde: 'wegrijden' },
  { id: 2, naam: 'The stream', plek: 'hangBac', maand: 0, minuut: 9 * 60 + 40, knoop: 'opening_stroom', start: 'knoop', einde: 'aankomst' },
  { id: 3, naam: 'The lake', plek: 'meer', maand: 0, minuut: 10 * 60, knoop: 'opening_meer', start: 'praten', einde: 'gesprek' },
  { id: 4, naam: 'The hospital', plek: 'hangBac', maand: 0, minuut: 13 * 60, knoop: 'opening_ziekenhuis', start: 'knoop', einde: 'gesprek' },
  { id: 5, naam: 'The office', plek: 'hangBac', maand: 0, minuut: 20 * 60, knoop: 'opening_kantoor', start: 'knoop', einde: 'slot' },
];

export const OPENING_KNOPEN = BEATS.map((b) => b.knoop);

/** De Ink-variabelen die de opening zet en die van beat naar beat meegaan (15.1). */
export type OpeningVars = {
  gids_toon: string;
  danny_mee: boolean;
  weggelopen: boolean;
  opening_fooi: boolean;
  bao_geweigerd: boolean;
  opening_gezien: boolean;
};
export const VAR_NAMEN = ['gids_toon', 'danny_mee', 'weggelopen', 'opening_fooi', 'bao_geweigerd', 'opening_gezien'] as const;

export function beginVars(): OpeningVars {
  return { gids_toon: '', danny_mee: false, weggelopen: false, opening_fooi: false, bao_geweigerd: false, opening_gezien: false };
}

/** Leest bewaarde of uit Ink gelezen waarden; wat ontbreekt of niet klopt, blijft bij het begin. */
export function leesVars(v: unknown): OpeningVars {
  const uit = beginVars();
  if (!v || typeof v !== 'object') return uit;
  const o = v as Record<string, unknown>;
  if (typeof o.gids_toon === 'string') uit.gids_toon = o.gids_toon;
  for (const n of ['danny_mee', 'weggelopen', 'opening_fooi', 'bao_geweigerd', 'opening_gezien'] as const) if (typeof o[n] === 'boolean') uit[n] = o[n] as boolean;
  return uit;
}

/** Na beat `b`: de volgende, of null aan het einde. */
export function volgendeBeat(b: BeatId): BeatId | null {
  return b < 5 ? ((b + 1) as BeatId) : null;
}

/** Het kaartje in het zwart na een beat (15.1): na de koude opening de titel. */
export function kaartNa(b: BeatId): { titel: string; onder?: string } | null {
  if (b === 0) return { titel: 'GTA HANOI', onder: 'May 2010. Five months earlier.' };
  if (b === 5) return { titel: 'Bún chả and an envelope' };
  return null;
}

/**
 * De stand waarmee mei begint (15.1, 15.5 nr. 7 en 8): de startwaarden, Th +1 met de fooi in het
 * ziekenhuis (alleen wie de tour afmaakte, had een fooi), Rep −1 als Đức de toeristen liet staan.
 */
export function eindStand(v: OpeningVars): { meters: Meters; vars: OpeningVars } {
  const meters = startMeters();
  const vars = { ...v, opening_gezien: true };
  if (vars.weggelopen) vars.opening_fooi = false;
  if (vars.opening_fooi) verschuifMeter(meters, 'th', 1);
  if (vars.weggelopen) verschuifMeter(meters, 'rep', -1);
  return { meters, vars };
}
