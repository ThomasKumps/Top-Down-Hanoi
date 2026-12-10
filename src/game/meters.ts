/**
 * De meters (hoofdstuk 9, uit de verhaalbijbel): de enige lijst. Spel, Ink-functies (`meter`,
 * `verschuif`), de controle van het verhaal en het testpaneel lezen hieruit. Puur.
 */

export type MeterDef = {
  /** Naam in Ink en in de spelstatus. */
  naam: string;
  /** Code uit de verhaalbijbel (Th, Tí, …). */
  code: string;
  /** Omschrijving voor het testpaneel. */
  label: string;
  min: number;
  /** Bovengrens; Infinity voor Geld. */
  max: number;
  /** Stand aan het begin van mei. */
  start: number;
  /** Alleen voor tests en het testverhaal, niet in het spel. */
  test?: boolean;
};

export const METER_DEFS = [
  // Th: het plafond van 7 geldt aan het einde van de maand (maand.ts), zoals in de metersimulator
  { naam: 'th', code: 'Th', label: 'Thanh', min: 0, max: 10, start: 6 },
  { naam: 'ti', code: 'Tí', label: 'Tí', min: 0, max: 10, start: 2 },
  { naam: 'bu', code: 'Bu', label: 'Buurt', min: 0, max: 10, start: 4 },
  { naam: 'og', code: 'OG', label: 'Vertrouwen oude garde', min: 0, max: 10, start: 3 },
  { naam: 'ng', code: 'NG', label: 'Vertrouwen nieuw geld', min: 0, max: 10, start: 1 },
  { naam: 'ag', code: 'Ag', label: 'Argwaan', min: 0, max: 10, start: 0 },
  { naam: 'geld', code: 'Geld', label: 'Geld (munten)', min: 0, max: Infinity, start: 2 },
  { naam: 'rep', code: 'Rep', label: 'Gidsreputatie', min: 0, max: 10, start: 5 },
  { naam: 'test', code: 'Test', label: 'Testmeter', min: -10, max: 10, start: 0, test: true },
] as const satisfies readonly MeterDef[];

export type MeterNaam = (typeof METER_DEFS)[number]['naam'];
export type Meters = Record<MeterNaam, number>;

/** Alle namen die Ink mag gebruiken. */
export const METERS: readonly MeterNaam[] = METER_DEFS.map((d) => d.naam);

/** Grootste stap die één keuze in Ink mag zetten (9.1); de maandregels mogen meer. */
export const STAP_MAX = 3;

/** Wat één munt op het scherm waard is, in đồng (9.5, beslist). */
export const MUNT_DONG = 500_000;

export function isMeter(naam: string): naam is MeterNaam {
  return (METERS as readonly string[]).includes(naam);
}

export function meterDef(naam: MeterNaam): MeterDef {
  return METER_DEFS.find((d) => d.naam === naam)!;
}

/** De stand aan het begin van mei. */
export function startMeters(): Meters {
  return Object.fromEntries(METER_DEFS.map((d) => [d.naam, d.start])) as Meters;
}

/** Een getal binnen de schaal van de meter. */
export function begrens(naam: MeterNaam, waarde: number): number {
  const d = meterDef(naam);
  return Math.max(d.min, Math.min(d.max, Math.round(waarde)));
}

/**
 * Verschuift een meter. Binnen de maand mag de opgeslagen waarde buiten de schaal komen (NG 1 − 3
 * = −2); wie de meter leest, ziet hem begrensd (`waarde`), en de maandafsluiting zet hem terug in
 * de schaal. Zo rekent ook de metersimulator van de verhaalbijbel, waarmee de balans gemaakt is.
 * Geeft de begrensde waarde.
 */
export function verschuifMeter(m: Meters, naam: MeterNaam, stap: number): number {
  m[naam] = Math.round(m[naam] + stap);
  return waarde(m, naam);
}

/** Een meter zoals Ink, de thee en het scherm hem zien: binnen de schaal. */
export function waarde(m: Meters, naam: MeterNaam): number {
  return begrens(naam, m[naam]);
}

/** Alle meters terug binnen hun schaal (de maandafsluiting). Geeft de meters die veranderden. */
export function begrensAlles(m: Meters): { naam: MeterNaam; van: number; naar: number }[] {
  const veranderd: { naam: MeterNaam; van: number; naar: number }[] = [];
  for (const d of METER_DEFS) {
    const naar = begrens(d.naam, m[d.naam]);
    if (naar !== m[d.naam]) veranderd.push({ naam: d.naam, van: m[d.naam], naar });
    m[d.naam] = naar;
  }
  return veranderd;
}

/** Bewaarde meters terug inlezen: onbekende namen weg, ontbrekende op hun startwaarde. */
export function leesMeters(bewaard: unknown): Meters {
  const m = startMeters();
  if (bewaard && typeof bewaard === 'object')
    for (const [k, v] of Object.entries(bewaard)) if (isMeter(k) && typeof v === 'number' && Number.isFinite(v)) m[k] = Math.round(v);
  return m;
}

/** Geld zoals het scherm het toont: munten in đồng, met punten (2.000.000 ₫). */
export function geldTekst(munten: number): string {
  // Zelf de punten zetten: niet elke browser kent de Vietnamese notatie
  return `${String(munten * MUNT_DONG).replace(/\B(?=(\d{3})+(?!\d))/g, '.')} ₫`;
}
