/**
 * De maandregels en de eindes (hoofdstuk 9, uit de verhaalbijbel). Puur: de functies krijgen de
 * meters en wat er deze maand gebeurde, en geven een logboek terug (alleen voor het testpaneel).
 * De volgorde volgt de metersimulator van de verhaalbijbel (versie 4), waarmee de balanstest is
 * doorgerekend; een test speelt de vier routes van die balanstest na.
 */
import { begrensAlles, verschuifMeter, waarde, type MeterNaam, type Meters } from './meters';

/** 0 = mei … 5 = oktober (zoals `Clock.maand`). */
export const MEI = 0;
export const JUNI = 1;
export const JULI = 2;
export const AUGUSTUS = 3;
export const SEPTEMBER = 4;
export const OKTOBER = 5;

/** Thanh komt nooit boven 7 (verhaalbijbel): het plafond geldt aan het einde van de maand. */
export const TH_PLAFOND = 7;
/** Vanaf deze argwaan wordt Đức betrapt; daarna zakt ze naar ARGWAAN_NA. */
export const BETRAPT_VANAF = 7;
export const ARGWAAN_NA = 3;
/** Een inzet is redbaar vanaf 6; met de hefboom de zwakste vanaf 5. */
export const REDBAAR = 6;
export const REDBAAR_HEFBOOM = 5;

/** Wat er deze maand gebeurde (het spel houdt het bij; Ink meldt het met `klus` en `spoor`). */
export type Maandverloop = {
  /** Welke factieklussen gedaan zijn, en welke het laatst (voor betrapt bij gelijke stand). */
  klussen: { og: boolean; ng: boolean; laatste: 'og' | 'ng' | null };
  /** De envelop in het ziekenhuis is deze maand al afgehandeld (betaald of niet). */
  envelop: boolean;
  /** …en betaald (genoeg Geld). */
  betaald: boolean;
};

export function nieuwVerloop(): Maandverloop {
  return { klussen: { og: false, ng: false, laatste: null }, envelop: false, betaald: false };
}

/**
 * Sporen: blijvende feiten uit het verhaal die regels raken (metersimulator): `escort` en
 * `lading_gestolen` (juli), `verpleegster` (Hằng is een bondgenoot), `dossier`, `chinh`, `schrift`
 * (de hefboom). Ink zet ze met `spoor(naam)`.
 */
export type Sporen = Record<string, boolean>;

/** Sporen die Ink mag zetten (metersimulator, versie 4); een ander is een schrijffout. */
export const SPOREN = ['foto', 'escort', 'lading_gestolen', 'verpleegster', 'schrift', 'chinh', 'video', 'sabotage', 'dossier', 'hotel'] as const;
/** Klussen die Ink meldt met `klus(soort)`. */
export const KLUSSEN = ['og', 'ng', 'toerist'] as const;

export type Logregel = { regel: string; meter?: MeterNaam; van?: number; naar?: number };

function zet(m: Meters, log: Logregel[], regel: string, naam: MeterNaam, stap: number) {
  const van = m[naam];
  verschuifMeter(m, naam, stap);
  log.push({ regel, meter: naam, van, naar: m[naam] });
}

/** Wat de envelop deze maand kost: 2 in mei en juni, 3 vanaf juli, 2 vanaf augustus met Hằng. */
export function envelopPrijs(maand: number, sporen: Sporen): number {
  if (maand < JULI) return 2;
  return sporen.verpleegster && maand >= AUGUSTUS ? 2 : 3;
}

/**
 * De envelop in het ziekenhuis (hoort bij het bezoek, hoofdstuk 13): genoeg Geld: betalen en
 * Th +1; te weinig: geen envelop en Th −1 extra. Verandert `m`.
 */
export function betaalEnvelop(m: Meters, maand: number, sporen: Sporen): { betaald: boolean; log: Logregel[] } {
  const log: Logregel[] = [];
  const prijs = envelopPrijs(maand, sporen);
  // Geld zakt nooit onder 0: wat binnen de maand te veel uitgegeven werd, telt niet als schuld
  if (m.geld < 0) zet(m, log, 'Geld nooit onder 0', 'geld', -m.geld);
  if (m.geld >= prijs) {
    zet(m, log, `Envelop (${prijs} Geld)`, 'geld', -prijs);
    zet(m, log, 'Envelop: betere zorg', 'th', 1);
    return { betaald: true, log };
  }
  zet(m, log, `Geen envelop (te weinig Geld, ${prijs} nodig)`, 'th', -1);
  return { betaald: false, log };
}

/**
 * De maandafsluiting (9.1). Verandert `m`; geeft het nieuwe aantal keer betrapt en het logboek.
 * Volgorde van de metersimulator: de lading, de klok, de oude garde betaalt, vertrouwen voedt de
 * inzetten, dubbelspel, de arts, terug binnen de schaal en plafond, genadegrens, en als laatste
 * betrapt. Tot stap 7 kunnen meters buiten hun schaal staan (zie `verschuifMeter`).
 */
export function maandAfsluiting(
  m: Meters,
  maand: number,
  v: Maandverloop,
  sporen: Sporen,
  betrapt: number,
): { betrapt: number; log: Logregel[] } {
  const log: Logregel[] = [];
  // 1. De lading in juli stelen én escorteren
  if (maand === JULI && sporen.escort && sporen.lading_gestolen) zet(m, log, 'De lading gestolen die hij moest beschermen', 'ag', 2);
  // 2. De klok tikt altijd, ook in oktober
  zet(m, log, 'De klok', 'th', -1);
  // 3. De oude garde betaalt: rente-uitstel
  if (m.og >= 6) zet(m, log, 'De oude garde betaalt (OG ≥ 6)', 'geld', 2);
  // 4. Vertrouwen voedt de inzetten (vanaf juni)
  if (maand >= JUNI) {
    if (m.ng >= 6) zet(m, log, 'Nieuw geld helpt Tí (NG ≥ 6)', 'ti', 1);
    if (m.ng <= 2) zet(m, log, 'Nieuw geld laat Tí vallen (NG ≤ 2)', 'ti', -1);
    if (m.og >= 6) zet(m, log, 'De oude garde beschermt de buurt (OG ≥ 6)', 'bu', 1);
    if (m.og <= 2) zet(m, log, 'De oude garde laat de buurt vallen (OG ≤ 2)', 'bu', -1);
  }
  // 5. Dubbelspel: beide factieklussen deze maand
  if (v.klussen.og && v.klussen.ng) zet(m, log, 'Dubbelspel: beide factieklussen', 'ag', 1);
  // 6. De eigen arts van Bà Hạnh, eind september
  if (maand === SEPTEMBER && m.og >= 7) zet(m, log, 'De arts van Bà Hạnh (OG ≥ 7)', 'th', 1);
  // 7. Alles terug binnen de schaal, en het plafond: Thanh geneest niet
  for (const b of begrensAlles(m)) log.push({ regel: 'Terug binnen de schaal', meter: b.naam, van: b.van, naar: b.naar });
  if (m.th > TH_PLAFOND) zet(m, log, 'Plafond: Thanh nooit boven 7', 'th', TH_PLAFOND - m.th);
  // 8. Genadegrens, alleen in mei
  if (maand === MEI)
    for (const k of ['og', 'ng'] as const) if (m[k] < 1) zet(m, log, 'Genadegrens (mei)', k, 1 - m[k]);
  // 9. Betrapt: het kamp met het laagste vertrouwen ontdekt het dubbelspel
  if (m.ag >= BETRAPT_VANAF) {
    const kamp: 'og' | 'ng' = m.og < m.ng ? 'og' : m.ng < m.og ? 'ng' : (v.klussen.laatste ?? 'og');
    zet(m, log, `Betrapt door ${kamp === 'og' ? 'de oude garde' : 'nieuw geld'}`, kamp, -m[kamp]);
    zet(m, log, 'Betrapt: argwaan zakt', 'ag', ARGWAAN_NA - m.ag);
    betrapt += 1;
  }
  return { betrapt, log };
}

export type Inzet = 'th' | 'ti' | 'bu';
export type Einde = { naam: string; gered: [Inzet, Inzet] };
export const EINDES: readonly Einde[] = [
  { naam: 'De nieuwe fixer', gered: ['th', 'ti'] },
  { naam: 'Het huis blijft staan', gered: ['ti', 'bu'] },
  { naam: 'De rekening', gered: ['th', 'bu'] },
];

/** De hefboom (metersimulator): het verborgen dossier, met Chính die tekende of Thanhs schrift. */
export function heeftHefboom(sporen: Sporen): boolean {
  return !!sporen.dossier && (!!sporen.chinh || !!sporen.schrift);
}

/** Per einde: haalbaar of niet, en welke inzet nog tekort komt (voor het testpaneel). */
export type EindeStand = { einde: Einde; bereikbaar: boolean; tekort: { inzet: Inzet; nu: number; nodig: number }[] };
export type EindeOverzicht = {
  /** Vanaf welke waarde elke inzet redbaar is (6, of 5 voor de zwakste met de hefboom). */
  grens: Record<Inzet, number>;
  hefboom: boolean;
  eindes: EindeStand[];
  /** Geen enkel einde: "Niets over"; `reden` zegt waarom. */
  nietsOver: boolean;
  reden: 'betrapt' | 'te zwak' | null;
};

/**
 * Welke eindes Chính in oktober aanbiedt: beide inzetten redbaar (vanaf 6; met de hefboom de
 * zwakste inzet vanaf 5). Twee keer betrapt, of geen enkele combinatie: "Niets over".
 */
export function eindeOverzicht(m: Meters, betrapt: number, sporen: Sporen): EindeOverzicht {
  const grens: Record<Inzet, number> = { th: REDBAAR, ti: REDBAAR, bu: REDBAAR };
  const hefboom = heeftHefboom(sporen);
  if (hefboom) {
    const zwakste = (['th', 'ti', 'bu'] as const).reduce((a, b) => (waarde(m, b) < waarde(m, a) ? b : a));
    grens[zwakste] = REDBAAR_HEFBOOM;
  }
  const dubbel = betrapt >= 2;
  const eindes = EINDES.map((einde) => {
    const tekort = einde.gered.filter((k) => waarde(m, k) < grens[k]).map((k) => ({ inzet: k, nu: waarde(m, k), nodig: grens[k] }));
    return { einde, bereikbaar: !dubbel && tekort.length === 0, tekort };
  });
  const nietsOver = !eindes.some((e) => e.bereikbaar);
  return { grens, hefboom, eindes, nietsOver, reden: !nietsOver ? null : dubbel ? 'betrapt' : 'te zwak' };
}

/** De eindes die Chính aanbiedt; leeg = "Niets over". */
export function bereikbareEindes(m: Meters, betrapt: number, sporen: Sporen): Einde[] {
  return eindeOverzicht(m, betrapt, sporen).eindes.filter((e) => e.bereikbaar).map((e) => e.einde);
}
