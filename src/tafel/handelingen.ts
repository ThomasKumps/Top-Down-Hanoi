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
  /** De envelop schuift over tafel: standaard van Đức naar de gastheer; `naar: 'weg'` = in Đứcs tas. */
  | { soort: 'envelop'; van?: Kant; naar?: Kant | 'weg' };

/** Wat er na de handelingen op tafel ligt. Kopjes: 0 = leeg, 1 = vol. */
export type Tafelspel = { kopjes: Record<Kant, number>; envelop: 'weg' | 'duc' | 'gast' };

export type Vec = [number, number, number];
export type Pose = {
  pot: { p: Vec; kantel: number };
  kopjes: Record<Kant, { p: Vec; niveau: number }>;
  handen: Record<Kant, [Vec, Vec]>;
  /** De hand die een kopje vasthoudt (bij het drinken), of null: dan ligt die hand plat. */
  greep: Record<Kant, Greep | null>;
  /** Straaltje thee van tuit naar kopje, of null. */
  straal: null | { van: Vec; naar: Vec };
  envelop: null | Vec;
};

/** Een platte hand: breed (x), dik (y) en lang (z), zoals in Tafelbeeld.tsx (8.2). */
export const HAND_MAAT = { breed: 0.068, dik: 0.02, lang: 0.08 };
/** Dikte van de onderarm (straal bij de pols, m); bij de schouder 15 % dikker. */
export const ARM_R = 0.034;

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
/** Naar de tas: van de tafelrand naar beneden, uit beeld. */
const ENVELOP_TAS: Vec = [SCHIKKING.envelop.x + 0.1, Y - 0.12, SCHIKKING.envelop.z + 0.32];
const ENVELOP_PLEK: Record<Kant | 'weg', Vec> = { duc: ENVELOP_DUC, gast: ENVELOP_GAST, weg: ENVELOP_TAS };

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
    greep: { duc: null, gast: null },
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
    // De hand omvat het kopje (greepDelen): handpalm opzij, vingers om de buitenwand, duim aan de
    // kant van de drinker onder de rand. De greep komt open aan en sluit zich om het kopje.
    const R = kopjeR[h.wie];
    const H = SCHIKKING.kopje.h * (R / SCHIKKING.kopje.r);
    const zijde: 1 | -1 = h.wie === 'duc' ? 1 : -1;
    const palm = palmPlek(zijde, R, H, 1);
    const rustHand = h.wie === 'gast' ? rustGast[hand] : HANDEN.duc[hand];
    const rustMidden: Vec = [rustHand[0] - palm[0], rustHand[1] - palm[1], rustHand[2] - palm[2]];
    // Eerst naar een punt opzij van het kopje (aanloop), dan er recht naartoe; terug omgekeerd
    const u = naarBuiten(zijde, GREEP.palmHoek);
    const aanloop = plus(c, [u[0] * GREEP.aanloop, 0, u[2] * GREEP.aanloop]);
    const ver = fase(t, 0, 0.38) - fase(t, 2.62, 3.0);
    const dicht = fase(t, 0.38, 0.5) - fase(t, 2.5, 2.62);
    const midden = t <= 0.38 || t >= 2.62 ? mengV(rustMidden, aanloop, ver) : mengV(aanloop, c, dicht);
    if (t <= 0.38 || t >= 2.62) midden[1] += GREEP.boog * Math.sin(Math.PI * ver);
    const g: Greep = { midden, R, H, zijde, open: 1 - dicht };
    p.greep[h.wie] = g;
    p.handen[h.wie][hand] = plus(midden, palmPlek(zijde, R, H, g.open));
    return p;
  }

  // Envelop: wie ze heeft, legt ze neer en schuift ze naar de ander (of Đức steekt ze in zijn tas)
  const van = h.van ?? 'duc';
  const doel = h.naar ?? (van === 'duc' ? 'gast' : 'duc');
  const env = mengV(ENVELOP_PLEK[van], ENVELOP_PLEK[doel], fase(t, 0.45, 1.8));
  p.envelop = env;
  // De hand van wie schuift; naar de tas: Đức pakt ze op
  const hand = van === 'gast' ? 'gast' : 'duc';
  const greep = plus(env, [0, 0.02, hand === 'gast' ? -0.03 : 0.03]);
  const rustHand = hand === 'gast' ? rustGast[1] : HANDEN.duc[1];
  const naar = fase(t, 0, 0.45) - fase(t, 1.8, 2.3);
  p.handen[hand][1] = t < 0.45 || t > 1.8 ? mengV(rustHand, greep, naar) : greep;
  if (doel === 'weg' && t > 1.8) p.envelop = null;
  return p;
}

/** De toestand na een handeling. */
export function naHandeling(spel: Tafelspel, h: Handeling): Tafelspel {
  const kopjes = { ...spel.kopjes };
  if (h.soort === 'schenk') kopjes[h.voor] = Math.max(kopjes[h.voor], h.vol ?? 1);
  if (h.soort === 'drink') kopjes[h.wie] = h.slok ? kopjes[h.wie] * (1 - SLOK) : 0;
  if (h.soort !== 'envelop') return { kopjes, envelop: spel.envelop };
  const naar = h.naar ?? ((h.van ?? 'duc') === 'duc' ? 'gast' : 'duc');
  return { kopjes, envelop: naar };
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
  return { ...armNaar(kant, i, pols), yaw: Math.atan2(dx, dz) };
}

/** Onderarm van de schouder naar een gegeven pols (bij een greep: `greepPols`). */
export function armNaar(kant: Kant, i: 0 | 1, pols: Vec): { schouder: Vec; pols: Vec; lengte: number } {
  const schouder = SCHOUDERS[kant][i];
  const lengte = Math.hypot(pols[0] - schouder[0], pols[1] - schouder[1], pols[2] - schouder[2]);
  return { schouder, pols, lengte };
}

/** De arm zoals hij getekend wordt: naar de pols van de greep als die hand een kopje vasthoudt. */
export function armIn(p: Pose, kant: Kant, i: 0 | 1): { schouder: Vec; pols: Vec; lengte: number } {
  const g = p.greep[kant];
  return g && i === (kant === 'duc' ? 1 : 0) ? armNaar(kant, i, greepPols(g)) : arm(kant, i, p.handen[kant][i]);
}

// --- de greep om een kopje (drinken) ---

/**
 * Een hand die een kopje omvat (8.2: "houdt het kopje vast"). `midden`: voet van het kopje;
 * `R`, `H`: straal (rand) en hoogte van het kopje; `zijde`: 1 = Đức (rechterhand, handpalm aan +x,
 * vingers om de voorkant naar −z), −1 = de gastheer (gespiegeld door een halve draai); `open`: 0 =
 * gesloten om het kopje, 1 = wijd open (aankomen en loslaten).
 */
export type Greep = { midden: Vec; R: number; H: number; zijde: 1 | -1; open: number };
/** Een stukje hand: doos met maat [langs de wand, hoogte, dikte] en draaiing om de verticale as. */
export type HandDeel = { c: Vec; maat: Vec; yaw: number };

/** Maten van de greep (voorstel). Hoeken in graden: 0 = opzij (+x bij Đức), 90 = naar de drinker. */
export const GREEP = {
  /** Handpalm: hoek, breedte langs de wand, hoogte, dikte. */
  palmHoek: 30,
  palm: [0.042, 0.04, 0.016] as Vec,
  /** Drie vingers boven elkaar (hoogte als deel van het kopje), elk in drie kootjes rond de wand. */
  vingerHoogtes: [0.78, 0.5, 0.22],
  vinger: { dik: 0.012, hoog: 0.011, van: 14, tot: -108 },
  /** Duim: aan de kant van de drinker, net onder de rand, buiten tegen de wand (geen vingers in de thee). */
  duim: { hoek: 66, hoogte: 0.82, maat: [0.03, 0.013, 0.013] as Vec },
  /** Lucht tussen huid en porselein, en hoeveel verder de vingers staan als de hand open is. */
  speling: 0.0015,
  openMaat: 0.03,
  /** Pols: hoek en afstand buiten de rand, hoogte (deel van het kopje). */
  polsHoek: 46,
  polsAf: 0.058,
  polsHoogte: 0.4,
  aanloop: 0.035,
  boog: 0.03,
};

const rad = (graden: number) => (graden * Math.PI) / 180;
/** Richting naar buiten op hoek `a` (graden), voor kant `zijde`. */
function naarBuiten(zijde: 1 | -1, a: number): Vec {
  return [zijde * Math.cos(rad(a)), 0, zijde * Math.sin(rad(a))];
}
/** Straal van de buitenwand op hoogte y (0–H): het kopje loopt naar onder toe smaller (3/4). */
export function wandStraal(R: number, H: number, y: number): number {
  return R * (0.75 + 0.25 * Math.max(0, Math.min(1, y / H)));
}
/** Een deel rakend aan de wand: op hoek a, middelpunt op afstand `af` van de as. */
function rakend(zijde: 1 | -1, a: number, af: number, y: number, maat: Vec): HandDeel {
  const u = naarBuiten(zijde, a);
  return { c: [u[0] * af, y, u[2] * af], maat, yaw: Math.atan2(u[0], u[2]) };
}
/** Midden van de handpalm ten opzichte van de voet van het kopje. */
function palmPlek(zijde: 1 | -1, R: number, H: number, open: number): Vec {
  const y = H * 0.5;
  const af = wandStraal(R, H, y) + GREEP.speling + GREEP.palm[2] / 2 + GREEP.vinger.dik + open * GREEP.openMaat * 0.5;
  return rakend(zijde, GREEP.palmHoek, af, y, GREEP.palm).c;
}

/** De delen van de hand (handpalm, vingers, duim) in wereldcoördinaten. Puur. */
export function greepDelen(g: Greep): HandDeel[] {
  const { R, H, zijde, open } = g;
  const delen: HandDeel[] = [];
  const palmY = H * 0.5;
  const palmAf = wandStraal(R, H, palmY) + GREEP.speling + GREEP.palm[2] / 2 + GREEP.vinger.dik + open * GREEP.openMaat * 0.5;
  delen.push(rakend(zijde, GREEP.palmHoek, palmAf, palmY, GREEP.palm));
  const v = GREEP.vinger;
  const stap = (v.tot - v.van) / 3;
  for (const f of GREEP.vingerHoogtes) {
    const y = H * f;
    // Open: de kootjes staan verder van de wand en buigen minder ver om het kopje
    const af = wandStraal(R, H, y) + GREEP.speling + v.dik / 2 + open * GREEP.openMaat;
    for (let j = 0; j < 3; j++) {
      const a = v.van + stap * (j + 0.5) * (1 - 0.35 * open);
      const lang = 2 * af * Math.sin(rad(Math.abs(stap)) / 2) + 0.002;
      delen.push(rakend(zijde, a, af, y, [lang, v.hoog, v.dik]));
    }
  }
  const d = GREEP.duim;
  const duimY = H * d.hoogte;
  const duimAf = wandStraal(R, H, duimY) + GREEP.speling + d.maat[2] / 2 + open * GREEP.openMaat;
  delen.push(rakend(zijde, d.hoek, duimAf, duimY, d.maat));
  // Duimmuis: van de handpalm naar de duim
  const muisA = (GREEP.palmHoek + d.hoek) / 2;
  delen.push(rakend(zijde, muisA, duimAf + 0.004, (palmY + duimY) / 2, [0.024, 0.02, 0.014]));
  return delen.map((x) => ({ ...x, c: plus(g.midden, x.c) }));
}

/** Waar de pols zit bij een greep (de onderarm begint daar). */
export function greepPols(g: Greep): Vec {
  const y = g.H * GREEP.polsHoogte;
  const u = naarBuiten(g.zijde, GREEP.polsHoek);
  const af = g.R + GREEP.polsAf + g.open * GREEP.openMaat * 0.5;
  return plus(g.midden, [u[0] * af, y, u[2] * af]);
}
