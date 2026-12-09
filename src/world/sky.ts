/**
 * Licht volgens de klok (6.1): dageraad, dag, schemer en nacht, met geleidelijke overgangen.
 * Pure functie van het uur; kleuren zijn mengingen van paletkleuren (1.3).
 *
 * | 5–7   dageraad | roze-grijs, lage zon, nevel
 * | 7–17  dag      | hard en wit, korte schaduwen
 * | 17–19 schemer  | oranje, lange schaduwen; lampen gaan een voor een aan
 * | 19–5  nacht    | diep blauwgrijs (nooit zwart, 6.2); de lichtbronnen nemen het over
 */
import { mix } from '../core/color';
import { PALETTE } from '../core/palette';

const P = PALETTE;

export type Licht = {
  zonKleur: string;
  zonSterkte: number;
  /** Hoogte van de zon boven de horizon (graden) en richting (0 = oost, 180 = west). */
  zonHoogte: number;
  zonAzimut: number;
  luchtKleur: string;
  grondKleur: string;
  hemiSterkte: number;
  achtergrond: string;
  /** Nevel (0–1), vooral bij dageraad. */
  nevel: number;
  /** Aandeel lampen, ramen en borden dat brandt (0–1). */
  lampen: number;
  /** Bewolking (0–1), gezet door metWeer. */
  bewolkt?: number;
};

// Kleuren per fase (voorstel)
const WIT = P.westerlingen.hoofd;
const ROZEGRIJS = mix(P.macht.hoofd, P.ziekenhuis.basis, 0.45);
const ORANJE = mix(P.familie.hoofd, P.westerlingen.hoofd, 0.15);
/** Nachtlicht: blauwgrijs maar helder genoeg om de straat te lezen (nooit zwart, 6.2). */
const NACHTBLAUW = mix(P.familie.accent, P.stad.basis, 0.15);
const SCHEMERHEMEL = mix(P.familie.accent, P.familie.hoofd, 0.45);
const NACHTLUCHT = mix(P.stad.basis, P.familie.accent, 0.18);
const DAGLUCHT = mix(P.stad.basis, P.westerlingen.hoofd, 0.08);
const SCHEMERLUCHT = mix(P.stad.basis, ORANJE, 0.25);
const DAGERAADLUCHT = mix(P.stad.basis, ROZEGRIJS, 0.3);
const GROND = P.stad.basis;

/** Ankerpunten: [uur, zonKleur, zonSterkte, zonHoogte, luchtKleur, hemiSterkte, achtergrond, nevel, lampen] */
type Anker = [number, string, number, number, string, number, string, number, number];
const ANKERS: Anker[] = [
  [0, NACHTBLAUW, 0.6, 30, NACHTBLAUW, 1.1, NACHTLUCHT, 0, 1],
  [4.8, NACHTBLAUW, 0.6, 30, NACHTBLAUW, 1.1, NACHTLUCHT, 0.1, 1],
  [5.6, ROZEGRIJS, 0.9, 4, ROZEGRIJS, 1.1, DAGERAADLUCHT, 0.6, 0.6],
  [6.3, ROZEGRIJS, 1.5, 12, ROZEGRIJS, 1.1, DAGERAADLUCHT, 0.5, 0.05],
  [7.2, WIT, 2.2, 32, WIT, 1.0, DAGLUCHT, 0.15, 0],
  [12.5, WIT, 2.5, 72, WIT, 1.0, DAGLUCHT, 0, 0],
  [16.5, WIT, 2.3, 38, WIT, 1.0, DAGLUCHT, 0, 0],
  [17.5, ORANJE, 2.1, 16, mix(WIT, ORANJE, 0.6), 1.15, SCHEMERLUCHT, 0.05, 0.15],
  [18.5, ORANJE, 1.4, 4, SCHEMERHEMEL, 1.2, SCHEMERLUCHT, 0.1, 0.7],
  [19.2, NACHTBLAUW, 0.65, 30, NACHTBLAUW, 1.1, NACHTLUCHT, 0, 1],
  [24, NACHTBLAUW, 0.6, 30, NACHTBLAUW, 1.1, NACHTLUCHT, 0, 1],
];

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export function lichtOp(uur: number): Licht {
  const h = ((uur % 24) + 24) % 24;
  let i = 1;
  while (i < ANKERS.length - 1 && ANKERS[i][0] < h) i++;
  const a = ANKERS[i - 1], b = ANKERS[i];
  const t = Math.max(0, Math.min(1, (h - a[0]) / (b[0] - a[0])));
  // Zon van oost (ochtend) naar west (avond); 's nachts staat het "maanlicht" vast hoog
  const dag = Math.max(0, Math.min(1, (h - 5.5) / 13));
  return {
    zonKleur: mix(a[1], b[1], t),
    zonSterkte: lerp(a[2], b[2], t),
    zonHoogte: lerp(a[3], b[3], t),
    zonAzimut: h >= 5 && h <= 19 ? dag * 180 : 135,
    luchtKleur: mix(a[4], b[4], t),
    grondKleur: GROND,
    hemiSterkte: lerp(a[5], b[5], t),
    achtergrond: mix(a[6], b[6], t),
    nevel: lerp(a[7], b[7], t),
    lampen: lerp(a[8], b[8], t),
  };
}

/** Lichtniveau in stappen van 0,1: zo wordt de straat maar een handvol keer opnieuw opgebouwd. */
export function lampenStap(lampen: number): number {
  return Math.round(lampen * 10) / 10;
}

/** Zon onder of maanlicht: geen schaduwen meer. */
export function schaduwen(l: Licht): boolean {
  return l.lampen < 0.6 && l.zonHoogte > 3 && (l.bewolkt ?? 0) < 0.7;
}

/** Grijze regenlucht: vlak, koel licht zonder harde zon (6.2: nachtasfalt en regenlucht). */
const REGENGRIJS = mix(P.ziekenhuis.basis, P.familie.accent, 0.35);

/**
 * Bewolking dempt de zon, maakt het licht grijzer en vlakker en de lucht donkerder.
 * Bij volle bewolking vallen de schaduwen weg (zie schaduwen()).
 */
export function metWeer(l: Licht, bewolking: number): Licht {
  if (bewolking <= 0) return l;
  const b = Math.max(0, Math.min(1, bewolking));
  return {
    ...l,
    zonKleur: mix(l.zonKleur, REGENGRIJS, 0.6 * b),
    zonSterkte: l.zonSterkte * (1 - 0.65 * b),
    luchtKleur: mix(l.luchtKleur, REGENGRIJS, 0.5 * b),
    hemiSterkte: l.hemiSterkte * (1 + 0.15 * b),
    achtergrond: mix(l.achtergrond, mix(REGENGRIJS, P.stad.basis, 0.55), 0.7 * b),
    nevel: Math.max(l.nevel, 0.35 * b),
    bewolkt: b,
  };
}
