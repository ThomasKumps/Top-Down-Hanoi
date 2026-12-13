/**
 * Getekende portretten voor het tekstvak (2.1, 7.2), puur: per personage hoe het eruitziet (de
 * beschrijvingen uit 2.1 en de verhaalbijbel) en per uitdrukking wat ogen, wenkbrauwen, mond, hoofd
 * en handen doen. Tekening.tsx maakt er een SVG van: borstbeeld, driekwart naar rechts (naar de tekst),
 * effen donkere achtergrond, platte kleuren met hooguit drie tonen, een dun randlicht in de kleur van het
 * personage. Alle kleuren zijn mengingen uit het palet (1.3). Een Gemini-portret (webp) gaat voor, als het er is.
 */
import { mix } from '../../core/color';
import { PALETTE as P, STAD } from '../../core/palette';

export type Ogen = 'open' | 'recht' | 'weg' | 'neer' | 'zwaar' | 'dicht' | 'blij' | 'wijd' | 'leeg' | 'zacht';
export type Brauw = 'rustig' | 'op' | 'frons' | 'zorg' | 'scheef';
export type Mond = 'recht' | 'glimlach' | 'breed' | 'neer' | 'smal' | 'scheef' | 'open' | 'tanden';
export type Handen = 'poetsen' | 'geld' | 'boek';

export type Uitdrukking = {
  ogen: Ogen;
  brauw: Brauw;
  mond: Mond;
  /** Hoofd voorover (+) of achterover (−), in graden. */
  kantel?: number;
  handen?: Handen;
  blos?: boolean;
  zweet?: boolean;
  /** Donkere wallen onder de ogen (schuld, schaamte, moe, dronken). */
  wallen?: boolean;
};

export type Haar = 'rommelig' | 'kort' | 'grijskort' | 'knot' | 'achterover' | 'gekamd' | 'stekel' | 'warrig' | 'staart' | 'bob' | 'vlechten' | 'kaal';
export type Hoofddeksel = 'pet' | 'panama' | 'nonla' | 'petje' | 'sjaal';
export type Kleding = 'windbreaker' | 'pyjama' | 'aobaba' | 'uniform' | 'pak' | 'linnen' | 'glimhemd' | 'voetbal' | 'tshirt' | 'polo' | 'hemd' | 'blouse' | 'gewaad' | 'hemdje';

export type Uiterlijk = {
  huid: string;
  haar: Haar;
  haarKleur: string;
  /** Grijze strepen of grijs haar (Bà Hạnh, Thanh). */
  grijs?: string;
  hoofddeksel?: Hoofddeksel;
  hoofddekselKleur?: string;
  kleding: Kleding;
  kledingKleur: string;
  /** Tweede kleur van de kleding: strepen, hemd onder het pak, kraag, das. */
  kledingAccent?: string;
  /** 0 = jong, 1 = rimpels op het voorhoofd, 2 = ook bij de mond (oud). */
  leeftijd: 0 | 1 | 2;
  stoppels?: boolean;
  snor?: boolean;
  bril?: boolean;
  /** De canvas tas schuin over de borst (Đức). */
  tasband?: boolean;
  rugzak?: boolean;
  ketting?: boolean;
  armband?: boolean;
  /** Een kind (Lotte): smallere schouders, groter hoofd. */
  kind?: boolean;
  /** Een smaller, ingevallen gezicht (Thanh). */
  mager?: boolean;
  /** Zilveren oorbellen (Bà Hạnh). */
  oorbel?: boolean;
  /** Een speldje op de revers (Chính: een verzonnen partijspeld). */
  speld?: boolean;
  /** Een pen in het borstzakje (Paul). */
  pen?: boolean;
};

// Huidtinten en haar, gemengd uit het palet
const HUID = STAD.huid;
const HUID_GEEL = mix(mix(HUID, P.familie.hoofd, 0.22), P.ziekenhuis.basis, 0.18);
const HUID_OUD = mix(HUID, P.ziekenhuis.accent, 0.12);
const HUID_WESTERS = mix(P.westerlingen.hoofd, P.familie.basis, 0.28);
const HUID_ZON = mix(HUID_WESTERS, P.jubileum.hoofd, 0.16);
const ZWART_HAAR = mix(P.oudeGarde.basis, P.stad.basis, 0.15);
const GRIJS = mix(P.oudeGarde.hoofd, P.stad.basis, 0.25);
const ZILVERGRIJS = mix(P.oudeGarde.hoofd, P.westerlingen.hoofd, 0.3);
const ZANDHAAR = mix(P.stad.hoofd, P.familie.basis, 0.25);
const BLOND = mix(P.familie.hoofd, P.westerlingen.hoofd, 0.45);
const BRUIN_HAAR = mix(P.familie.basis, P.oudeGarde.basis, 0.5);

/** Hoe elk personage eruitziet (2.1, verhaalbijbel; de kleren volgen de figuur in de wereld, Personen.tsx). */
export const UITERLIJK: Record<string, Uiterlijk> = {
  duc: {
    huid: HUID, haar: 'rommelig', haarKleur: ZWART_HAAR, kleding: 'windbreaker', kledingKleur: mix(STAD.windbreaker, P.familie.accent, 0.25),
    kledingAccent: P.familie.hoofd, leeftijd: 0, tasband: true,
  },
  thanh: {
    huid: HUID_GEEL, haar: 'grijskort', haarKleur: mix(ZWART_HAAR, GRIJS, 0.55), grijs: GRIJS, kleding: 'pyjama',
    kledingKleur: mix(P.westerlingen.hoofd, P.ziekenhuis.accent, 0.4), kledingAccent: mix(P.familie.accent, P.stad.basis, 0.3),
    leeftijd: 2, stoppels: true, mager: true,
  },
  hanh: {
    huid: HUID_OUD, haar: 'knot', haarKleur: mix(ZWART_HAAR, GRIJS, 0.3), grijs: ZILVERGRIJS, kleding: 'aobaba',
    kledingKleur: mix(P.oudeGarde.basis, P.familie.basis, 0.3), kledingAccent: P.oudeGarde.hoofd, leeftijd: 2, armband: true, oorbel: true,
  },
  bao: {
    huid: HUID, haar: 'kort', haarKleur: ZWART_HAAR, hoofddeksel: 'pet', hoofddekselKleur: mix(P.nieuwGeld.basis, P.stad.basis, 0.15),
    kleding: 'uniform', kledingKleur: mix(P.nieuwGeld.basis, P.ziekenhuis.hoofd, 0.12), kledingAccent: P.macht.accent, leeftijd: 1,
  },
  chinh: {
    huid: HUID_OUD, haar: 'gekamd', haarKleur: GRIJS, kleding: 'pak', kledingKleur: mix(P.macht.basis, P.stad.basis, 0.4),
    kledingAccent: P.westerlingen.hoofd, leeftijd: 2, speld: true,
  },
  delacroix: {
    huid: HUID_WESTERS, haar: 'kort', haarKleur: ZILVERGRIJS, hoofddeksel: 'panama', hoofddekselKleur: mix(P.westerlingen.hoofd, P.stad.hoofd, 0.3),
    kleding: 'linnen', kledingKleur: mix(P.westerlingen.hoofd, P.stad.hoofd, 0.18), kledingAccent: mix(P.familie.accent, P.westerlingen.hoofd, 0.45), leeftijd: 2, snor: true,
  },
  lam: { huid: HUID, haar: 'achterover', haarKleur: ZWART_HAAR, kleding: 'glimhemd', kledingKleur: mix(P.macht.basis, P.stad.basis, 0.3), leeftijd: 0, ketting: true },
  danny: {
    huid: HUID_ZON, haar: 'warrig', haarKleur: ZANDHAAR, kleding: 'voetbal', kledingKleur: mix(P.jubileum.hoofd, P.stad.basis, 0.15),
    kledingAccent: P.westerlingen.hoofd, leeftijd: 0, rugzak: true,
  },
  ti: { huid: HUID, haar: 'stekel', haarKleur: ZWART_HAAR, kleding: 'tshirt', kledingKleur: P.familie.hoofd, kledingAccent: P.jubileum.hoofd, leeftijd: 0 },
  tung: { huid: HUID, haar: 'kort', haarKleur: ZWART_HAAR, kleding: 'polo', kledingKleur: mix(P.westerlingen.hoofd, P.stad.accent, 0.25), kledingAccent: P.westerlingen.basis, leeftijd: 0 },
  mark: { huid: HUID_ZON, haar: 'kort', haarKleur: ZANDHAAR, kleding: 'hemd', kledingKleur: P.westerlingen.basis, leeftijd: 1 },
  jodie: { huid: HUID_WESTERS, haar: 'staart', haarKleur: P.stad.hoofd, kleding: 'blouse', kledingKleur: P.stad.accent, leeftijd: 1 },
  colan: {
    huid: HUID_OUD, haar: 'knot', haarKleur: ZWART_HAAR, hoofddeksel: 'sjaal', hoofddekselKleur: mix(P.oudeGarde.accent, P.oudeGarde.basis, 0.35),
    kleding: 'aobaba', kledingKleur: mix(P.oudeGarde.basis, P.stad.accent, 0.3), leeftijd: 1,
  },
  khoa: { huid: HUID, haar: 'kort', haarKleur: ZWART_HAAR, kleding: 'hemd', kledingKleur: P.familie.basis, leeftijd: 0 },
  wachter: {
    huid: HUID_OUD, haar: 'kaal', haarKleur: ZILVERGRIJS, kleding: 'gewaad', kledingKleur: mix(P.oudeGarde.hoofd, P.ziekenhuis.accent, 0.4),
    leeftijd: 2, snor: true,
  },
  ingrid: { huid: HUID_WESTERS, haar: 'bob', haarKleur: BLOND, kleding: 'blouse', kledingKleur: P.familie.accent, leeftijd: 1 },
  paul: { huid: HUID_ZON, haar: 'kort', haarKleur: BRUIN_HAAR, kleding: 'hemd', kledingKleur: P.westerlingen.basis, leeftijd: 1, bril: true, pen: true },
  lotte: { huid: HUID_WESTERS, haar: 'vlechten', haarKleur: BLOND, kleding: 'tshirt', kledingKleur: P.familie.hoofd, kledingAccent: P.macht.hoofd, leeftijd: 0, kind: true },
  toerist: { huid: HUID_ZON, haar: 'kort', haarKleur: ZANDHAAR, hoofddeksel: 'petje', hoofddekselKleur: P.stad.accent, kleding: 'tshirt', kledingKleur: P.westerlingen.hoofd, kledingAccent: P.familie.accent, leeftijd: 1 },
  verkoper: {
    huid: HUID_OUD, haar: 'knot', haarKleur: ZWART_HAAR, hoofddeksel: 'nonla', hoofddekselKleur: mix(P.familie.hoofd, P.westerlingen.hoofd, 0.45),
    kleding: 'aobaba', kledingKleur: P.familie.basis, leeftijd: 1,
  },
  buur: { huid: HUID, haar: 'grijskort', haarKleur: mix(ZWART_HAAR, GRIJS, 0.5), grijs: GRIJS, kleding: 'hemdje', kledingKleur: P.westerlingen.hoofd, leeftijd: 2 },
};

/**
 * De drie uitdrukkingen uit 2.1 per hoofdpersonage. Wie geen portretten heeft (de rest), krijgt één
 * vaste uitdrukking (`GEWOON`).
 */
export const UITDRUKKINGEN: Record<string, Record<string, Uitdrukking>> = {
  duc: {
    neutral: { ogen: 'open', brauw: 'rustig', mond: 'recht' },
    smile: { ogen: 'blij', brauw: 'op', mond: 'breed', kantel: -4 },
    guilty: { ogen: 'weg', brauw: 'zorg', mond: 'neer', kantel: 11, wallen: true },
  },
  thanh: {
    calm: { ogen: 'open', brauw: 'rustig', mond: 'recht', handen: 'boek' },
    loving: { ogen: 'blij', brauw: 'zorg', mond: 'glimlach', handen: 'boek', kantel: 6 },
    ashamed: { ogen: 'dicht', brauw: 'zorg', mond: 'neer', handen: 'boek', kantel: 14, wallen: true },
  },
  hanh: {
    polishing: { ogen: 'neer', brauw: 'rustig', mond: 'smal', handen: 'poetsen', kantel: 13 },
    polite: { ogen: 'zwaar', brauw: 'op', mond: 'glimlach', kantel: -3 },
    hard: { ogen: 'recht', brauw: 'frons', mond: 'neer', kantel: -5 },
  },
  bao: {
    bored: { ogen: 'zwaar', brauw: 'rustig', mond: 'neer', kantel: -3, wallen: true },
    friendly: { ogen: 'blij', brauw: 'op', mond: 'breed', kantel: 4 },
    cold: { ogen: 'recht', brauw: 'frons', mond: 'smal', kantel: -4 },
  },
  chinh: {
    composed: { ogen: 'open', brauw: 'rustig', mond: 'recht' },
    fatherly: { ogen: 'blij', brauw: 'zorg', mond: 'glimlach', kantel: 5 },
    empty: { ogen: 'leeg', brauw: 'rustig', mond: 'smal', wallen: true },
  },
  delacroix: {
    charming: { ogen: 'open', brauw: 'op', mond: 'glimlach' },
    amused: { ogen: 'blij', brauw: 'scheef', mond: 'breed', kantel: -6 },
    dismissive: { ogen: 'zwaar', brauw: 'scheef', mond: 'scheef', kantel: -10 },
  },
  lam: {
    smooth: { ogen: 'zwaar', brauw: 'rustig', mond: 'scheef' },
    pleased: { ogen: 'neer', brauw: 'op', mond: 'scheef', handen: 'geld', kantel: 10 },
    irritated: { ogen: 'recht', brauw: 'frons', mond: 'tanden', kantel: -3 },
  },
  danny: {
    excited: { ogen: 'wijd', brauw: 'op', mond: 'breed', kantel: -6 },
    drunk: { ogen: 'zwaar', brauw: 'scheef', mond: 'scheef', blos: true, kantel: 12, wallen: true },
    scared: { ogen: 'wijd', brauw: 'zorg', mond: 'open', zweet: true, kantel: 4 },
  },
};

/** De uitdrukking van wie geen portretten heeft (de rest), per personage. */
export const GEWOON: Record<string, Uitdrukking> = {
  ti: { ogen: 'open', brauw: 'op', mond: 'scheef' },
  tung: { ogen: 'open', brauw: 'rustig', mond: 'smal' },
  mark: { ogen: 'open', brauw: 'op', mond: 'glimlach' },
  jodie: { ogen: 'open', brauw: 'op', mond: 'glimlach' },
  colan: { ogen: 'open', brauw: 'rustig', mond: 'recht' },
  khoa: { ogen: 'open', brauw: 'rustig', mond: 'recht' },
  wachter: { ogen: 'zacht', brauw: 'rustig', mond: 'recht' },
  ingrid: { ogen: 'open', brauw: 'zorg', mond: 'glimlach' },
  paul: { ogen: 'open', brauw: 'op', mond: 'recht' },
  lotte: { ogen: 'wijd', brauw: 'op', mond: 'glimlach' },
  toerist: { ogen: 'open', brauw: 'op', mond: 'glimlach' },
  verkoper: { ogen: 'open', brauw: 'rustig', mond: 'glimlach' },
  buur: { ogen: 'zwaar', brauw: 'rustig', mond: 'recht' },
};

/** Wat het tekstvak tekent: een portret (uiterlijk + uitdrukking), of null = het silhouet. */
export function tekeningVan(id: string, uitdrukking: string | null): { u: Uiterlijk; e: Uitdrukking } | null {
  const u = UITERLIJK[id];
  if (!u) return null;
  const eigen = UITDRUKKINGEN[id];
  if (eigen) return { u, e: (uitdrukking && eigen[uitdrukking]) || Object.values(eigen)[0] };
  return { u, e: GEWOON[id] ?? { ogen: 'open', brauw: 'rustig', mond: 'recht' } };
}

/** Bewust zonder gezicht (13, 15.5 nr. 9): de arts, de tussenpersoon tot juni, de stem aan de telefoon. */
export const ZONDER_GEZICHT = ['arts', 'middleman', 'onbekend', 'officer'] as const;
