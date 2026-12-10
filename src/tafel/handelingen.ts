/**
 * Handelingen aan tafel (8.1, 8.2): schenken, drinken en de envelop. Puur: voor een handeling en
 * een tijdstip geeft `pose` waar theepot, kopjes, handen en envelop zijn. Geen toeval; dezelfde
 * handeling ziet er altijd hetzelfde uit. Tafelbeeld.tsx tekent het, tafel.ts houdt de rij bij.
 */
import { SCHIKKING, TAFEL } from './sets';

export type Kant = 'duc' | 'gast';
export type Handeling =
  | { soort: 'schenk'; wie: Kant; voor: Kant; /** Hoe vol (0–1); standaard vol. */ vol?: number }
  | { soort: 'drink'; wie: Kant; /** Alleen een slokje: het kopje blijft half vol. */ slok?: boolean }
  | { soort: 'envelop' };

/** Wat er na de handelingen op tafel ligt. Kopjes: 0 = leeg, 1 = vol. */
export type Tafelspel = { kopjes: Record<Kant, number>; envelop: 'weg' | 'duc' | 'gast' };

export type Vec = [number, number, number];
export type Pose = {
  pot: { p: Vec; kantel: number };
  kopjes: Record<Kant, { p: Vec; niveau: number }>;
  handen: Record<Kant, [Vec, Vec]>;
  /** Hoe ver elke hand rechtop gedraaid is: 0 = plat op tafel, 1 = rechtop, duim boven (een kopje vasthouden). */
  rol: Record<Kant, [number, number]>;
  /** Straaltje thee van tuit naar kopje, of null. */
  straal: null | { van: Vec; naar: Vec };
  envelop: null | Vec;
};

/** Een hand: breed (x), dik (y) en lang (z), zoals in Tafelbeeld.tsx (8.2). */
export const HAND_MAAT = { breed: 0.068, dik: 0.02, lang: 0.08 };
const HAND_DIK = HAND_MAAT.dik;
/** Ruimte tussen handpalm en kopje, hoogte van de greep boven de voet van het kopje, en het boogje onderweg (voorstel). */
const GREEP_SPELING = 0.003;
const GREEP_Y = HAND_MAAT.breed / 2 + 0.004;
const BOOG = 0.03;
/** Hoe ver naast het kopje de hand eerst komt, voor ze het zijdelings vastneemt (voorstel). */
const AANLOOP = 0.035;

/** Hoeveel van het kopje een slokje is (voorstel). */
export const SLOK = 0.5;

/** Duur van elke handeling in seconden (8.2: schenken zelf ongeveer 1,5 s; voorstel). */
export const DUUR = { schenk: 4.2, drink: 3.2, envelop: 2.3 } as const;

/** Geluiden op vaste momenten in een handeling. */
export type Klank = 'schenk' | 'tik' | 'papier';
const KLANKEN: Record<Handeling['soort'], { t: number; k: Klank }[]> = {
  schenk: [
    { t: 1.45, k: 'schenk' },
    { t: 3.6, k: 'tik' },
  ],
  drink: [{ t: 2.45, k: 'tik' }],
  envelop: [{ t: 0.45, k: 'papier' }],
};

const Y = TAFEL.hoogte;
const HAND_Y = Y + 0.025;
const POT = SCHIKKING.theepot;
const POT_Y = Y + POT.r * 0.85;
/** Waar de hand de theepot vasthoudt, en de tuit, ten opzichte van het midden (ongekanteld). */
const HENGSEL: [number, number] = [-POT.r - 0.04, 0];
const TUIT: [number, number] = [POT.r + 0.035, 0.03];

/** Rustplaats van de handen (gastheer aan −z, Đức aan +z). Index 0 is de hand aan de kant van de theepot. */
export const HANDEN: Record<Kant, [Vec, Vec]> = {
  gast: [
    [-0.15, HAND_Y, -0.25],
    [0.16, HAND_Y, -0.26],
  ],
  duc: [
    [-0.17, HAND_Y, 0.26],
    [0.13, HAND_Y, 0.27],
  ],
};

export const KOPJE_PLEK: Record<Kant, Vec> = {
  duc: [SCHIKKING.kopjes[0].x, Y, SCHIKKING.kopjes[0].z],
  gast: [SCHIKKING.kopjes[1].x, Y, SCHIKKING.kopjes[1].z],
};

const ENVELOP_DUC: Vec = [SCHIKKING.envelop.x, Y + 0.004, SCHIKKING.envelop.z];
const ENVELOP_GAST: Vec = [SCHIKKING.envelopGast.x, Y + 0.004, SCHIKKING.envelopGast.z];

// --- hulpjes ---
const klem = (x: number) => Math.max(0, Math.min(1, x));
/** Zachte overgang van 0 naar 1 tussen a en b. */
export function fase(t: number, a: number, b: number): number {
  const x = klem((t - a) / (b - a));
  return x * x * (3 - 2 * x);
}
const mengV = (a: Vec, b: Vec, k: number): Vec => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
const plus = (a: Vec, b: Vec): Vec => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
/** Punt (x, y) in het vlak van de theepot, gekanteld met `k` (tuit omlaag). */
function draai([x, y]: [number, number], k: number): [number, number] {
  const c = Math.cos(-k), s = Math.sin(-k);
  return [x * c - y * s, x * s + y * c];
}
const kopieHanden = (): Record<Kant, [Vec, Vec]> => ({
  gast: [[...HANDEN.gast[0]], [...HANDEN.gast[1]]],
  duc: [[...HANDEN.duc[0]], [...HANDEN.duc[1]]],
});

/** De rusttoestand: alles op zijn plek. */
function rust(spel: Tafelspel): Pose {
  return {
    pot: { p: [POT.x, POT_Y, POT.z], kantel: 0 },
    kopjes: { duc: { p: [...KOPJE_PLEK.duc], niveau: spel.kopjes.duc }, gast: { p: [...KOPJE_PLEK.gast], niveau: spel.kopjes.gast } },
    handen: kopieHanden(),
    rol: { duc: [0, 0], gast: [0, 0] },
    straal: null,
    envelop: spel.envelop === 'duc' ? [...ENVELOP_DUC] : spel.envelop === 'gast' ? [...ENVELOP_GAST] : null,
  };
}

/**
 * Waar alles is, `t` seconden in handeling `h` (of in rust als `h` null is). `rustGast`: waar de
 * handen van de gastheer rusten (de theetekens, theetekens.ts).
 */
export function pose(
  spel: Tafelspel,
  h: Handeling | null,
  t: number,
  rustGast: [Vec, Vec] = HANDEN.gast,
  /** Straal van elk kopje (Đức krijgt soms een te groot kopje, theetekens). */
  kopjeR: Record<Kant, number> = { duc: SCHIKKING.kopje.r, gast: SCHIKKING.kopje.r },
): Pose {
  const p = rust(spel);
  p.handen.gast = [[...rustGast[0]], [...rustGast[1]]];
  if (!h) return p;

  if (h.soort === 'schenk') {
    const kopje = KOPJE_PLEK[h.voor];
    const rustPot: Vec = [POT.x, POT_Y, POT.z];
    const boven: Vec = [POT.x, POT_Y + 0.09, POT.z];
    const schenkPlek: Vec = [kopje[0] - 0.13, Y + 0.16, kopje[2]];
    // Optillen, naar het kopje, kantelen, terug, neerzetten
    let pot = mengV(rustPot, boven, fase(t, 0.6, 1.0));
    pot = mengV(pot, schenkPlek, fase(t, 1.0, 1.4));
    pot = mengV(pot, boven, fase(t, 2.9, 3.3));
    pot = mengV(pot, rustPot, fase(t, 3.3, 3.6));
    const kantel = 0.65 * (fase(t, 1.35, 1.6) - fase(t, 2.75, 3.0));
    p.pot = { p: pot, kantel };
    // De hand gaat naar het hengsel, houdt vast, en gaat terug
    const [hx, hy] = draai(HENGSEL, kantel);
    const greep = plus(pot, [hx, hy - 0.02, 0]);
    const rustHand = h.wie === 'gast' ? rustGast[0] : HANDEN.duc[0];
    const naar = fase(t, 0, 0.6) - fase(t, 3.6, 4.2);
    p.handen[h.wie][0] = t < 0.6 || t > 3.6 ? mengV(rustHand, greep, naar) : greep;
    // De thee loopt zolang de pot ver genoeg gekanteld is
    const vul = fase(t, 1.5, 2.8) * (h.vol ?? 1);
    p.kopjes[h.voor].niveau = Math.max(spel.kopjes[h.voor], vul);
    if (kantel > 0.45) {
      const [tx, ty] = draai(TUIT, kantel);
      const van = plus(pot, [tx, ty, 0]);
      const naarY = Y + SCHIKKING.kopje.h * (0.15 + 0.55 * p.kopjes[h.voor].niveau);
      p.straal = { van, naar: [van[0], naarY, van[2]] };
    }
    return p;
  }

  if (h.soort === 'drink') {
    const kopje = KOPJE_PLEK[h.wie];
    const hand = h.wie === 'duc' ? 1 : 0;
    // Đức heft het kopje naar de camera, de gastheer naar zich toe
    const op: Vec = h.wie === 'duc' ? [kopje[0] + 0.03, Y + 0.3, kopje[2] + 0.4] : [kopje[0], Y + 0.28, kopje[2] - 0.32];
    const k = fase(t, 0.5, 1.1) - fase(t, 1.9, 2.45);
    const c = mengV(kopje, op, k);
    const gedronken = h.slok ? SLOK : 1;
    p.kopjes[h.wie] = { p: c, niveau: spel.kopjes[h.wie] * (1 - gedronken * fase(t, 1.1, 1.85)) };
    // De hand houdt het kopje van opzij vast: rechtop, de handpalm tegen de wand, de duim boven de
    // rand. Đức met zijn rechterhand (aan de +x-kant), de gastheer met haar linker (aan de −x-kant).
    const zijde = h.wie === 'duc' ? 1 : -1;
    const greep = plus(c, [zijde * (kopjeR[h.wie] + HAND_DIK / 2 + GREEP_SPELING), GREEP_Y, 0]);
    const rustHand = h.wie === 'gast' ? rustGast[hand] : HANDEN.duc[hand];
    // Eerst naar een punt naast het kopje (aanloop), dan zijdelings tegen de wand; terug omgekeerd
    const aanloop = plus(greep, [zijde * AANLOOP, 0, 0]);
    const ver = fase(t, 0, 0.38) - fase(t, 2.62, 3.0); // rust ↔ aanloop
    const dicht = fase(t, 0.38, 0.5) - fase(t, 2.5, 2.62); // aanloop ↔ greep
    const plek = t <= 0.38 || t >= 2.62 ? mengV(rustHand, aanloop, ver) : mengV(aanloop, greep, dicht);
    // Een boogje onderweg, zodat de rechtopstaande hand niet door de envelop of de rand schuift
    if (t <= 0.38 || t >= 2.62) plek[1] += BOOG * Math.sin(Math.PI * ver);
    p.handen[h.wie][hand] = plek;
    // Eerst rechtop draaien, dan pas bij het kopje aankomen (en bij het teruggaan omgekeerd)
    p.rol[h.wie][hand] = fase(t, 0, 0.3) - fase(t, 2.7, 3.0);
    return p;
  }

  // Envelop: Đức legt ze neer en schuift ze naar de gastheer
  const env = mengV(ENVELOP_DUC, ENVELOP_GAST, fase(t, 0.45, 1.8));
  p.envelop = env;
  const greep = plus(env, [0, 0.02, 0.03]);
  const naar = fase(t, 0, 0.45) - fase(t, 1.8, 2.3);
  p.handen.duc[1] = t < 0.45 || t > 1.8 ? mengV(HANDEN.duc[1], greep, naar) : greep;
  return p;
}

/** De toestand na een handeling. */
export function naHandeling(spel: Tafelspel, h: Handeling): Tafelspel {
  const kopjes = { ...spel.kopjes };
  if (h.soort === 'schenk') kopjes[h.voor] = Math.max(kopjes[h.voor], h.vol ?? 1);
  if (h.soort === 'drink') kopjes[h.wie] = h.slok ? kopjes[h.wie] * (1 - SLOK) : 0;
  return { kopjes, envelop: h.soort === 'envelop' ? 'gast' : spel.envelop };
}

/** Geluiden die vallen tussen t0 (niet meegeteld) en t1. */
export function klankenTussen(h: Handeling, t0: number, t1: number): Klank[] {
  return KLANKEN[h.soort].filter((k) => k.t > t0 && k.t <= t1).map((k) => k.k);
}

/**
 * Schouders (voorstel): vaste punten net buiten beeld. Đức zit aan de kant van de camera (onder
 * de beeldrand), de gastheer achter de tafel (boven de beeldrand, in de nevel). De onderarm loopt
 * altijd van de schouder naar de pols, zodat een arm die naar voren reikt nergens afgesneden lijkt.
 */
export const SCHOUDERS: Record<Kant, [Vec, Vec]> = {
  duc: [
    [-0.22, 0.52, 0.8],
    [0.2, 0.52, 0.8],
  ],
  gast: [
    [-0.2, 0.56, -0.62],
    [0.2, 0.56, -0.62],
  ],
};
/** Van het midden van de hand tot de pols (m). */
const POLS = 0.04;
/** De pols ligt iets hoger dan de hand, zoals bij een hand die plat op tafel rust. */
const POLS_Y = 0.012;

/**
 * Arm van schouder naar hand: waar de pols ligt, in welke richting de hand wijst (yaw, 0 = naar +z)
 * en hoe lang de onderarm is. Puur.
 */
export function arm(kant: Kant, i: 0 | 1, hand: Vec): { schouder: Vec; pols: Vec; yaw: number; lengte: number } {
  const schouder = SCHOUDERS[kant][i];
  const dx = hand[0] - schouder[0];
  const dz = hand[2] - schouder[2];
  const vlak = Math.hypot(dx, dz) || 1;
  const pols: Vec = [hand[0] - (dx / vlak) * POLS, hand[1] + POLS_Y, hand[2] - (dz / vlak) * POLS];
  const lengte = Math.hypot(pols[0] - schouder[0], pols[1] - schouder[1], pols[2] - schouder[2]);
  return { schouder, pols, yaw: Math.atan2(dx, dz), lengte };
}

/**
 * Richting van de hand (yaw): langs de arm, maar hoe verder rechtop gedraaid (`rol`, 0–1), hoe meer
 * recht naar voren (Đức naar −z, de gastheer naar +z), zodat de vingers langs het kopje liggen.
 */
export function handYaw(kant: Kant, i: 0 | 1, hand: Vec, rol: number): number {
  const langsArm = arm(kant, i, hand).yaw;
  const recht = kant === 'duc' ? Math.PI : 0;
  const verschil = Math.atan2(Math.sin(recht - langsArm), Math.cos(recht - langsArm));
  return langsArm + verschil * rol;
}
