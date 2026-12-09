/**
 * De trein door het spoorsteegje (5.1). Pure toestand en stapfunctie; Train.tsx tekent hem.
 *
 * 1. Om de 2 speluren (5 echte minuten) komt er een trein, zolang Đức bij het steegje is.
 * 2. 30 echte seconden vooraf: bel en hoorn; iedereen ruimt krukjes, wasgoed en zichzelf op.
 * 3. De trein rijdt traag door het steegje, op een armlengte van de gevels.
 * 4. Daarna komt alles terug.
 */
import type { Street } from '../world/street';
import { TREIN_BREEDTE } from '../world/spoorsteeg';

export const TREIN_INTERVAL_MIN = 120; // speelminuten (beslist)
export const WAARSCHUWING_SEC = 30; // echte seconden (beslist)
export const OPRUIM_SEC = 9; // voorstel: zo lang duurt het opruimen
export const TERUG_SEC = 12; // voorstel: zo lang duurt het terugzetten
export const TREIN_SNELHEID = 4.5; // m/s, ongeveer 16 km/u (voorstel; traag door het steegje)
export const LOC_LENGTE = 14;
export const WAGON_LENGTE = 13;
export const WAGONS = 4;
export const KOPPELING = 0.8;
export const TREIN_LENGTE = LOC_LENGTE + WAGONS * (WAGON_LENGTE + KOPPELING);
/** Zo ver voorbij de uiteinden verschijnt en verdwijnt de trein (buiten beeld). */
const AANLOOP = 30;

export type TreinFase = 'rust' | 'waarschuwing' | 'rijden' | 'terug';

export type TreinState = {
  fase: TreinFase;
  /** Seconden in de huidige fase. */
  t: number;
  /** 0 = alles op de rails, 1 = alles opgeruimd. */
  opgeruimd: number;
  /** Positie van de kop langs het spoor (m) en rijrichting. */
  s: number;
  dir: 1 | -1;
  /** Aantal treinen tot nu toe (de richting wisselt). */
  nr: number;
};

export type TreinEvent = 'bel' | 'hoorn' | 'binnen' | 'weg';

export function newTrein(): TreinState {
  return { fase: 'rust', t: 0, opgeruimd: 0, s: -999, dir: 1, nr: 0 };
}

/** Moment (speelminuut binnen de dag) waarop de waarschuwing begint vóór elke trein. */
function waarschuwingsMinuut(m: number) {
  const voor = (WAARSCHUWING_SEC / 60) * 24; // 30 s = 12 speelminuten bij gewone klok
  return ((m + voor) % TREIN_INTERVAL_MIN + TREIN_INTERVAL_MIN) % TREIN_INTERVAL_MIN;
}

/** Ging de klok tussen twee stappen voorbij een waarschuwingsmoment? */
export function treinGepland(minVoor: number, minNa: number): boolean {
  if (minNa <= minVoor || minNa - minVoor > 60) return false; // sprong of nieuwe dag: niet
  return waarschuwingsMinuut(minNa) < waarschuwingsMinuut(minVoor);
}

/** De trein laten komen: met waarschuwing, of `direct` (testpaneel) met nog maar een paar seconden. */
export function startTrein(tr: TreinState, direct = false) {
  if (tr.fase === 'waarschuwing' || tr.fase === 'rijden') return;
  tr.fase = 'waarschuwing';
  tr.t = direct ? WAARSCHUWING_SEC - 4 : 0;
  if (direct) tr.opgeruimd = Math.max(tr.opgeruimd, 0.6);
}

export function stepTrein(tr: TreinState, dt: number, street: Street, gepland: boolean): TreinEvent[] {
  const ev: TreinEvent[] = [];
  const t0 = tr.t;
  tr.t += dt;
  const voorbij = (x: number) => t0 < x && tr.t >= x;
  switch (tr.fase) {
    case 'rust':
    case 'terug':
      if (tr.fase === 'terug') {
        tr.opgeruimd = Math.max(0, tr.opgeruimd - dt / TERUG_SEC);
        if (tr.opgeruimd === 0) {
          tr.fase = 'rust';
          tr.t = 0;
        }
      }
      if (gepland) {
        startTrein(tr);
        ev.push('bel', 'hoorn');
      }
      break;
    case 'waarschuwing':
      tr.opgeruimd = Math.min(1, tr.opgeruimd + dt / OPRUIM_SEC);
      if (t0 === 0 || voorbij(WAARSCHUWING_SEC - 4)) ev.push('bel');
      if (voorbij(1.5) || voorbij(WAARSCHUWING_SEC - 8) || voorbij(WAARSCHUWING_SEC - 2)) ev.push('hoorn');
      if (tr.t >= WAARSCHUWING_SEC) {
        tr.fase = 'rijden';
        tr.t = 0;
        tr.opgeruimd = 1;
        tr.dir = tr.nr % 2 === 0 ? 1 : -1;
        tr.s = tr.dir > 0 ? -AANLOOP : street.length + AANLOOP;
        ev.push('binnen');
      }
      break;
    case 'rijden': {
      tr.s += tr.dir * TREIN_SNELHEID * dt;
      const staart = tr.s - tr.dir * TREIN_LENGTE;
      const uit = tr.dir > 0 ? staart > street.length + AANLOOP : staart < -AANLOOP;
      if (uit) {
        tr.fase = 'terug';
        tr.t = 0;
        tr.nr++;
        ev.push('weg');
      }
      break;
    }
  }
  return ev;
}

/** De wagens als stukken langs het spoor: [kop, staart] in meter, kop in de rijrichting. */
export function treinDelen(tr: TreinState): { kop: number; staart: number; loc: boolean }[] {
  if (tr.fase !== 'rijden') return [];
  const delen = [];
  let kop = tr.s;
  for (let i = 0; i <= WAGONS; i++) {
    const len = i === 0 ? LOC_LENGTE : WAGON_LENGTE;
    delen.push({ kop, staart: kop - tr.dir * len, loc: i === 0 });
    kop -= tr.dir * (len + KOPPELING);
  }
  return delen;
}

/** Zo lang ligt Đức als de trein hem opzij duwt (tijdverlies, voorstel). */
export const TREIN_VAL_TIJD = 2.6;

/**
 * Staat (x, z) met straal r waar de trein is? Dan de plek net naast de trein, aan de kant waar
 * je al stond, en naar welke kant je valt (5.1 stap 5). Anders null.
 */
export function duwVanSpoor(tr: TreinState, street: Street, x: number, z: number, r: number): null | { x: number; z: number; kant: 1 | -1 } {
  const { s, d } = street.project(x, z, true);
  const half = TREIN_BREEDTE / 2 + r;
  if (Math.abs(d) >= half || !treinOp(tr, s, r)) return null;
  const kant: 1 | -1 = d >= 0 ? 1 : -1;
  const [nx, nz] = street.pointAt(Math.max(0, Math.min(street.length, s)), kant * (half + 0.15));
  return { x: nx, z: nz, kant };
}

/** Bedekt de trein punt s langs het spoor (met marge)? */
export function treinOp(tr: TreinState, s: number, marge = 0): boolean {
  if (tr.fase !== 'rijden') return false;
  const a = tr.s, b = tr.s - tr.dir * TREIN_LENGTE;
  return s >= Math.min(a, b) - marge && s <= Math.max(a, b) + marge;
}
