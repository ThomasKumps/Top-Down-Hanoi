/**
 * Wat een kijker merkt (hoofdstuk 10.1). Puur: per kijker een verborgen waarde 0–1 die stijgt
 * zolang Đức in de kegel iets doet wat deze kijker niet mag zien, en langzaam zakt daarbuiten.
 * Drie standen: rustig, argwanend (vanaf 0,5), gezien (bij 1). Getallen uit 10.5 (beslist).
 */
import { hoekVerschil, type Blik, type Kijker, type KijkerSoort } from './zicht';

/** Van 0 naar 1 in 1,5 s bij kwaliteit 1 (dichtbij, midden in de blik); aan de rand 4 s. */
export const MERKEN_S = 1.5;
/** Zakt 0,15 per seconde zolang de kijker niets ziet. */
export const ZAKT_PER_S = 0.15;
export const ARGWANEND_VANAF = 0.5;
/** In de drukte (of achter de eigen klanten) merkt een kijker Đức aan 40% van de snelheid. */
export const MASSA_FACTOR = 0.4;
/** Rennen, claxonneren of een gestolen scooter: half, en alleen bij een agent of bewaker. */
export const OPVALLEN_FACTOR = 0.5;
/** Een doelwit merkt Đức zelf (gewoon lopen) pas binnen deze afstand (volgen, 10.1). */
export const DOELWIT_AFSTAND = 5;
/** Hoe snel een kijker zijn hoofd draait (graden per seconde). */
export const DRAAI_GRADEN_PER_S = 120;
/** Hoe lang de kegel rood blijft na "gezien" (10.2), in seconden. */
export const GEZIEN_TOON_S = 1;

export type Stand = 'rustig' | 'argwanend' | 'gezien';

/** Wat Đức nu doet, voor zover een kijker het kan merken. */
export type Doen = {
  /** Een verdachte handeling: de overdracht, zakkenrollen, tellen. */
  handeling?: boolean;
  rennen?: boolean;
  claxon?: boolean;
  gestolen?: boolean;
  /** In de drukte (`duc.crowded`) of achter zijn eigen klanten. */
  massa?: boolean;
};

export type Merken = {
  waarde: number;
  /** Na "gezien" blijft de kijker argwanend (10.1). */
  blijvend: boolean;
  /** Nog zo lang rood tonen (s). */
  gezienToon: number;
  /** "Gezien" is gemeld en wordt pas opnieuw gemeld als de waarde onder argwanend zakte. */
  gemeld: boolean;
};

export function nieuwMerken(): Merken {
  return { waarde: 0, blijvend: false, gezienToon: 0, gemeld: false };
}

export function stand(m: Merken): Stand {
  if (m.gezienToon > 0) return 'gezien';
  return m.blijvend || m.waarde >= ARGWANEND_VANAF ? 'argwanend' : 'rustig';
}

/** Hoe zwaar wat Đức doet telt voor deze soort kijker (0 = telt niet), op deze afstand. */
export function telt(soort: KijkerSoort, d: Doen, afstand: number): number {
  let f = 0;
  if (soort === 'contact') return 0;
  if (d.handeling) f = 1;
  else if ((d.rennen || d.claxon || d.gestolen) && (soort === 'agent' || soort === 'bewaker')) f = OPVALLEN_FACTOR;
  else if (soort === 'doelwit' && afstand <= DOELWIT_AFSTAND) f = 1;
  return d.massa ? f * MASSA_FACTOR : f;
}

export type Gebeurtenis = 'argwanend' | 'gezien';

/**
 * Eén stap: `blik` is wat de kijker nu van Đức ziet (zicht.ts `zie`), `d` wat Đức doet.
 * Verandert `m`; geeft de gebeurtenissen van deze stap (voor de missie, hoofdstuk 11).
 */
export function stapMerken(m: Merken, soort: KijkerSoort, blik: Blik, d: Doen, dt: number): Gebeurtenis[] {
  const uit: Gebeurtenis[] = [];
  const voor = stand(m);
  const f = blik.ziet ? telt(soort, d, blik.afstand) : 0;
  if (f > 0) m.waarde = Math.min(1, m.waarde + (blik.kwaliteit * f * dt) / MERKEN_S);
  else m.waarde = Math.max(0, m.waarde - ZAKT_PER_S * dt);
  m.gezienToon = Math.max(0, m.gezienToon - dt);
  if (m.gemeld && m.waarde < ARGWANEND_VANAF) m.gemeld = false;
  if (m.waarde >= 1 && !m.gemeld) {
    m.gemeld = true;
    m.blijvend = true;
    m.gezienToon = GEZIEN_TOON_S;
    uit.push('gezien');
  }
  if (voor === 'rustig' && stand(m) !== 'rustig' && !uit.includes('gezien')) uit.push('argwanend');
  return uit;
}

/** Draai `yaw` naar `doel`, hooguit DRAAI_GRADEN_PER_S (10.1: een draai zie je aankomen). */
export function draai(yaw: number, doel: number, dt: number, gradenPerS = DRAAI_GRADEN_PER_S): number {
  const max = (gradenPerS * Math.PI * dt) / 180;
  const v = hoekVerschil(doel, yaw);
  return yaw + Math.max(-max, Math.min(max, v));
}

/** Waar de kijker heen wil kijken: argwanend of gezien naar Đức, anders zijn eigen richting. */
export function kijkDoel(k: Kijker, m: Merken, ducX: number, ducZ: number, eigen: number): number {
  return stand(m) === 'rustig' ? eigen : Math.atan2(ducX - k.x, ducZ - k.z);
}
