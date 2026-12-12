/**
 * Het tafelbeeld (8.1): sets zijn vaste schikkingen van voorwerpen, met de hand vastgelegd zoals
 * de sleutelpanden. Puur: maten in meter, kleuren uit het palet. Het midden van het tafelblad
 * ligt boven (0, 0); Đức zit aan de kant +z (bij de camera), de gastheer aan −z.
 */
import { mix } from '../core/color';
import { PALETTE as P, type Wereld } from '../core/palette';
import { SLEUTELPANDEN } from '../world/keyBuildings';
import { createRng, hashString } from '../core/rng';

/** Laag theetafeltje (voorstel). */
export const TAFEL = { breedte: 0.9, diepte: 0.6, hoogte: 0.42, blad: 0.035 };

/** Waar elk voorwerp op tafel staat (x, z) en hoe groot het is (voorstel). */
export const SCHIKKING = {
  dienblad: { x: -0.08, z: -0.04, b: 0.42, d: 0.28 },
  theepot: { x: -0.2, z: -0.08, r: 0.075 },
  /** Kopjes: het eerste is dat van Đức, het tweede dat van de gastheer. */
  kopjes: [
    { x: 0.02, z: 0.06 },
    { x: 0.02, z: -0.12 },
  ],
  kopje: { r: 0.03, h: 0.042 },
  schaaltje: { x: 0.31, z: -0.05, r: 0.075 },
  kaars: { x: -0.34, z: -0.2 },
  envelop: { x: 0.14, z: 0.17, b: 0.17, d: 0.1 },
  /** Waar de envelop eindigt, bij de hand van de gastheer. */
  envelopGast: { x: 0.14, z: -0.2 },
} as const;

/** Waar de camera staat en waarheen ze kijkt (perspectief, schuin van boven; voorstel). */
// Het midden van de tafel staat op een derde van boven; onderaan blijft plaats voor het tekstvak
export const TAFEL_CAMERA = { fov: 36, positie: [0, 1.2, 1.0] as const, doel: [0, 0.3, 0.06] as const };

export type TafelStijl = {
  wereld: Wereld;
  hout: string;
  houtDonker: string;
  porselein: string;
  thee: string;
  /** Kleur van de warme lichtbron boven de tafel (1.3, lichtbron per wereld). */
  licht: string;
  /** Kaars op tafel (oude garde: kaarslicht en altaargloed). */
  kaars: boolean;
  /** Diep blauwgrijs rond de tafel (6.2: de nacht is nooit zwart). */
  achtergrond: string;
};

/** Lichtkleur per wereld (1.3, laatste kolom), uit het palet gemengd. */
const LICHT: Record<Wereld, string> = {
  stad: mix(P.familie.hoofd, P.westerlingen.hoofd, 0.4),
  familie: mix(P.familie.hoofd, P.westerlingen.hoofd, 0.3),
  oudeGarde: mix(P.familie.hoofd, P.westerlingen.hoofd, 0.55),
  nieuwGeld: mix(P.nieuwGeld.accent, P.nieuwGeld.hoofd, 0.15),
  ziekenhuis: mix(P.ziekenhuis.hoofd, P.ziekenhuis.accent, 0.5),
  westerlingen: mix(P.westerlingen.hoofd, P.westerlingen.accent, 0.3),
  macht: mix(P.westerlingen.hoofd, P.macht.hoofd, 0.15),
  jubileum: mix(P.jubileum.accent, P.westerlingen.hoofd, 0.5),
};

export function tafelStijl(wereld: Wereld): TafelStijl {
  const basis = wereld === 'jubileum' ? P.familie.basis : P[wereld].basis;
  const hout = mix(basis, P.stad.hoofd, 0.2);
  return {
    wereld,
    hout,
    houtDonker: mix(hout, P.stad.basis, 0.45),
    porselein: mix(P.westerlingen.hoofd, P.ziekenhuis.accent, 0.5),
    thee: mix(P.familie.hoofd, P.oudeGarde.basis, 0.45),
    licht: LICHT[wereld],
    kaars: wereld === 'oudeGarde',
    achtergrond: mix(P.stad.basis, P.familie.accent, 0.12),
  };
}

/** De wereld van een plek: een sleutelpand, het kantoor van Bảo (de macht), anders de stad. */
export function wereldVanPlek(plek: string): Wereld {
  if (plek === KANTOOR_PLEK) return 'macht';
  return SLEUTELPANDEN.find((k) => k.id === plek)?.wereld ?? 'stad';
}

/**
 * Het kantoor van kapitein Bảo (15.2): dezelfde schikking als de theetafel (`# tafel: kantoor, bao`),
 * maar een bureau, een beige muur met een donkere portretlijst, een bureauventilator, een thermos in
 * plaats van de theepot, en Bảo als romp in olijfgroen uniform met epauletten (het gezicht staat
 * alleen in het portret van het tekstvak). Maten in meter (voorstel).
 */
export const KANTOOR_PLEK = 'kantoor';
export const KANTOOR = {
  wand: { z: -1.0 },
  /** De lijst hangt links achter Bảo; alleen de onderkant valt in beeld. */
  portret: { x: -0.5, y: 0.62, breedte: 0.32, hoogte: 0.4, rand: 0.03 },
  /** De romp van Bảo: tot net onder de hals, zodat zijn hoofd buiten beeld blijft. */
  romp: { z: -0.74, breedte: 0.5, diepte: 0.24, onder: 0.16, boven: 0.66 },
  ventilator: { x: 0.37, z: -0.25, voet: 0.06, hoogte: 0.17, r: 0.085 },
  thermos: { r: 0.046, h: 0.16 },
  /** De tl-buis aan het plafond: groenig licht over de hele kamer, ook op de muur (de nevel begint verder). */
  tl: { y: 1.7, z: -0.55, sterkte: 3 },
  nevel: [2.6, 5.2] as const,
} as const;

/** De camera in het kantoor: lager en verder dan aan de theetafel, zodat Bảo en de muur erbij passen (voorstel). */
export const KANTOOR_CAMERA = { fov: 52, positie: [0, 1.05, 0.95] as const, doel: [0, 0.05, -0.3] as const };

export type KantoorStijl = TafelStijl & { muur: string; lijst: string; uniform: string; epaulet: string; metaal: string; thermos: string };

/** Kleuren van het kantoor (15.2): de wereld van de macht, olijf, beige muur, groen tl-licht. */
export function kantoorStijl(): KantoorStijl {
  const olijf = P.nieuwGeld.basis;
  const hout = mix(olijf, P.oudeGarde.basis, 0.55);
  return {
    ...tafelStijl('macht'),
    hout,
    houtDonker: mix(hout, P.stad.basis, 0.45),
    licht: mix(P.ziekenhuis.hoofd, P.westerlingen.hoofd, 0.4),
    achtergrond: mix(P.stad.basis, olijf, 0.22),
    kaars: false,
    muur: mix(P.stad.hoofd, P.ziekenhuis.accent, 0.55),
    lijst: mix(P.macht.basis, P.oudeGarde.basis, 0.4),
    uniform: olijf,
    epaulet: P.macht.accent,
    metaal: mix(P.oudeGarde.hoofd, P.stad.basis, 0.25),
    thermos: mix(P.jubileum.hoofd, P.oudeGarde.basis, 0.35),
  };
}

/** De stijl van een tafelplek: het kantoor heeft zijn eigen kleuren. */
export function stijlVanPlek(plek: string): TafelStijl {
  return plek === KANTOOR_PLEK ? kantoorStijl() : tafelStijl(wereldVanPlek(plek));
}

/** Voorwerpen waarop een keuze kan liggen (8.1: `# voorwerp:` op een keuze). `kopje` is dat van Đức. */
export const VOORWERPEN = ['theepot', 'kopje', 'envelop'] as const;
export type Voorwerp = (typeof VOORWERPEN)[number];

/**
 * Het tempelbeeld (12.2): een vaste schikking zoals de theetafel. Đức knielt aan de kant +z (bij de
 * camera) en houdt de koker boven een laag offertafeltje; daarachter het hoge, rood gelakte altaar.
 * Maten in meter (voorstel).
 */
export const TEMPEL = {
  altaar: { z: -0.72, breedte: 1.5, diepte: 0.55, hoogte: 0.85, blad: 0.05 },
  /** Het lage tafeltje vlak voor Đức, waarop het stokje valt. */
  laag: { z: -0.36, breedte: 0.8, diepte: 0.34, hoogte: 0.4, blad: 0.03 },
  wand: { z: -1.15 },
  /** Het bord boven het altaar (zonder tekst: alleen een gouden rand). */
  bord: { y: 1.3, breedte: 0.9, hoogte: 0.24 },
  wierookPot: { x: 0, z: -0.6, r: 0.08, h: 0.08 },
  /** Wierookstokjes: dunne cilinders met een gloeiend puntje (12.2). */
  wierook: { aantal: 5, lengte: 0.28, r: 0.003, waaier: 0.16 },
  kaarsen: { x: 0.55, z: -0.62, r: 0.025, h: 0.16 },
  fruit: { x: 0.3, z: -0.62, r: 0.035 },
  /** De koker in Đứcs handen: waar, hoe groot, hoe schuin naar voren. */
  koker: { x: 0, y: 0.62, z: -0.08, r: 0.042, h: 0.2, kantel: 0.45 },
  /** Stokjes: dunne dozen die boven de koker uitsteken. */
  stokje: { lengte: 0.26, breedte: 0.009, dik: 0.003, aantal: 16 },
  /** Waar het gevallen stokje op het lage tafeltje ligt. */
  landing: { x: 0.2, z: -0.3 },
} as const;

/** Camera van het tempelbeeld: iets verder en hoger dan aan tafel, zodat het altaar erbij past (voorstel). */
export const TEMPEL_CAMERA = { fov: 44, positie: [0, 1.1, 1.0] as const, doel: [0, 0.75, -0.5] as const };

export type TempelStijl = {
  lak: string;
  lakDonker: string;
  /** Wand en vloer: donker hout, zodat het rood van het altaar alleen staat. */
  wand: string;
  vloer: string;
  goud: string;
  hout: string;
  wierook: string;
  gloed: string;
  rook: string;
  bamboe: string;
  kaars: string;
  vlam: string;
  fruit: readonly string[];
  licht: string;
  achtergrond: string;
};

/**
 * Kleuren van de tempel (12.2): rood gelakt altaar, goud alleen omdat de tempel in de zone van de
 * oude garde ligt (de oude stad). Alles gemengd uit het palet.
 */
export function tempelStijl(): TempelStijl {
  const lak = P.oudeGarde.accent;
  return {
    lak,
    lakDonker: mix(lak, P.oudeGarde.basis, 0.55),
    wand: mix(P.oudeGarde.basis, P.stad.basis, 0.35),
    vloer: mix(P.oudeGarde.basis, P.stad.basis, 0.6),
    goud: mix(P.macht.accent, P.familie.hoofd, 0.35),
    hout: mix(P.oudeGarde.basis, P.stad.hoofd, 0.25),
    wierook: mix(P.oudeGarde.accent, P.oudeGarde.basis, 0.4),
    gloed: mix(P.familie.hoofd, P.jubileum.hoofd, 0.45),
    rook: mix(P.ziekenhuis.basis, P.westerlingen.hoofd, 0.45),
    bamboe: mix(P.stad.hoofd, P.westerlingen.hoofd, 0.3),
    kaars: mix(P.jubileum.hoofd, P.oudeGarde.accent, 0.4),
    vlam: mix(P.familie.hoofd, P.westerlingen.hoofd, 0.4),
    fruit: [P.familie.hoofd, P.westerlingen.basis, mix(P.familie.hoofd, P.jubileum.hoofd, 0.5)],
    licht: LICHT.oudeGarde,
    achtergrond: mix(P.stad.basis, P.oudeGarde.basis, 0.25),
  };
}

/**
 * Het bedbeeld (hoofdstuk 13): het ziekenhuisbed van Thanh, gezien vanaf het krukje van Đức. Het bed
 * staat dwars in beeld, het hoofdeinde links (−x); Đức zit aan de kant +z, de muur van de gang
 * staat achter het bed (−z). `gang` = een brancard in de gang; `raam` = de betere plek aan het
 * einde van de gang, bij het raam (13.1, met de fooi uit de opening); `th` = de plek volgt Th (bedtekens.ts).
 */
export const BED_PLEKKEN = ['gang', 'raam', 'th'] as const;
export type BedPlek = (typeof BED_PLEKKEN)[number];
export function isBedPlek(x: string): x is BedPlek {
  return (BED_PLEKKEN as readonly string[]).includes(x);
}

/** Maten van het bedbeeld in meter (voorstel). */
export const BED = {
  /** De brancard: lengte langs x, breedte langs z; `hoogte` = bovenkant van het frame. */
  brancard: { lengte: 1.9, breedte: 0.64, hoogte: 0.7, matras: 0.07, x: 0, z: -0.3 },
  kussen: { x: -0.74, b: 0.32, d: 0.44, h: 0.09 },
  /** Thanh: hoofd op het kussen, lichaam onder de deken. */
  hoofd: { x: -0.72, r: 0.095 },
  deken: { x0: -0.52, x1: 0.92, h: 0.11 },
  nachtkastje: { x: -1.27, z: -0.38, b: 0.42, d: 0.4, h: 0.66 },
  kom: { x: -1.36, z: -0.3, r: 0.065, h: 0.05 },
  boek: { x: -1.16, z: -0.42, b: 0.15, d: 0.21, h: 0.032 },
  infuus: { x: -1.02, z: -0.78, hoogte: 1.35 },
  wand: { z: -1.35 },
  /** Tl-buis op de muur boven het bed. */
  tl: { x: -1.2, y: 1.22, lengte: 0.8 },
  raam: { x: 0.35, y: 1.35, b: 1.3, h: 0.95 },
  gaspit: { x: 1.55, z: -0.95 },
} as const;

/**
 * Waar Thanh op ligt: een mat op de vloer, een brancard of een ziekenhuisbed. `boven` = bovenkant van
 * het matras; de rand aan de kant van Đức ligt altijd bij z = `RAND_Z` (voorstel).
 */
export const RAND_Z = 0.02;
export const LIG = {
  mat: { boven: 0.075, breedte: 0.7, lengte: 1.8 },
  brancard: { boven: BED.brancard.hoogte + BED.brancard.matras, breedte: BED.brancard.breedte, lengte: BED.brancard.lengte },
  bed: { boven: 0.6, breedte: 0.9, lengte: 2.0 },
} as const;

/** Camera van het bedbeeld: Đức zit op een krukje naast het bed en kijkt erop neer (voorstel). */
export const BED_CAMERA = { fov: 46, positie: [-0.2, 2.0, 1.3] as const, doel: [-0.2, 0.48, -0.55] as const };

/** De camera zakt mee met het bed: bij een mat zit Đức op de vloer. */
export function bedCamera(lig: keyof typeof LIG): { positie: [number, number, number]; doel: [number, number, number] } {
  const dy = LIG[lig].boven - LIG.brancard.boven;
  const [px, py, pz] = BED_CAMERA.positie;
  const [dx, dyy, dz] = BED_CAMERA.doel;
  return { positie: [px, py + dy * 0.8, pz], doel: [dx, dyy + dy, dz] };
}

/**
 * De tl-buis flikkert af en toe kort (13.2): seedbaar, per vak van `FLIKKER.vak` seconden hooguit
 * één keer. Geeft de lichtsterkte 0–1 op tijdstip `t` (seconden sinds het bedbeeld openging).
 */
export const FLIKKER = { vak: 7, kans: 0.45, duur: 0.45 };
export function tlNiveau(t: number, zaad: number): number {
  const vak = Math.floor(t / FLIKKER.vak);
  const rng = createRng(hashString(`tl:${zaad}:${vak}`));
  if (!rng.chance(FLIKKER.kans)) return 1;
  const begin = rng.range(0.5, FLIKKER.vak - FLIKKER.duur - 0.5);
  const d = t - vak * FLIKKER.vak - begin;
  if (d < 0 || d > FLIKKER.duur) return 1;
  // Drie korte dips: uit, half, uit
  const fase = Math.floor((d / FLIKKER.duur) * 6);
  return [0.15, 1, 0.55, 1, 0.1, 0.8][fase] ?? 1;
}

/** Of er in vak `vak` (van `elke` seconden) iemand hoest, en wanneer (seconden na het begin van het vak). */
export function hoestIn(vak: number, zaad: number, elke = 9): number | null {
  const rng = createRng(hashString(`hoest:${zaad}:${vak}`));
  return rng.chance(0.4) ? rng.range(0, elke) : null;
}

export type BedStijl = {
  tl: string;
  beton: string;
  /** Onderste helft van de muur: geschilderd, zoals in oude ziekenhuizen. */
  plint: string;
  vloer: string;
  staal: string;
  laken: string;
  deken: string;
  pyjamaWit: string;
  pyjamaBlauw: string;
  haar: string;
  kastje: string;
  kom: string;
  pap: string;
  boek: string;
  boekRand: string;
  infuus: string;
  glas: string;
  regen: string;
  lantaarn: string;
  figuur: string;
  mat: string;
  pan: string;
  vlam: string;
  damp: string;
  karton: string;
  eiwit: string;
  dooier: string;
  fruit: string;
  /** De witte jas van de arts, en de envelop. */
  jas: string;
  /** Het gekreukte overhemd van de tussenpersoon (15.1). */
  hemd: string;
  envelop: string;
  achtergrond: string;
};

/** Kleuren van het Ziekenhuiscircuit (1.3): tl-groen, gelig wit, beton. Alles gemengd uit het palet. */
export function bedStijl(): BedStijl {
  const Z = P.ziekenhuis;
  return {
    tl: mix(Z.hoofd, P.westerlingen.hoofd, 0.45),
    beton: mix(Z.basis, Z.accent, 0.2),
    plint: mix(Z.hoofd, Z.basis, 0.45),
    vloer: mix(Z.basis, P.stad.basis, 0.35),
    staal: mix(P.oudeGarde.hoofd, Z.basis, 0.45),
    laken: Z.accent,
    deken: mix(Z.hoofd, Z.accent, 0.55),
    pyjamaWit: mix(P.westerlingen.hoofd, Z.accent, 0.3),
    pyjamaBlauw: mix(P.familie.accent, P.westerlingen.hoofd, 0.15),
    haar: mix(P.oudeGarde.hoofd, P.stad.basis, 0.45),
    kastje: mix(Z.basis, P.westerlingen.hoofd, 0.35),
    kom: mix(P.westerlingen.hoofd, Z.accent, 0.2),
    pap: mix(Z.accent, P.stad.hoofd, 0.25),
    boek: mix(P.oudeGarde.accent, P.oudeGarde.basis, 0.45),
    boekRand: mix(Z.accent, P.stad.hoofd, 0.35),
    infuus: mix(P.westerlingen.hoofd, Z.hoofd, 0.25),
    glas: mix(P.stad.basis, P.familie.accent, 0.3),
    regen: mix(P.familie.accent, P.westerlingen.hoofd, 0.55),
    lantaarn: mix(P.familie.hoofd, P.westerlingen.hoofd, 0.3),
    figuur: mix(P.stad.basis, Z.basis, 0.35),
    mat: mix(P.stad.hoofd, Z.basis, 0.35),
    pan: mix(P.oudeGarde.hoofd, Z.basis, 0.3),
    vlam: mix(P.familie.accent, P.westerlingen.hoofd, 0.35),
    damp: mix(Z.accent, P.westerlingen.hoofd, 0.5),
    karton: mix(P.stad.hoofd, Z.basis, 0.25),
    eiwit: P.westerlingen.hoofd,
    dooier: mix(P.familie.hoofd, P.jubileum.accent, 0.4),
    fruit: mix(P.familie.hoofd, P.jubileum.hoofd, 0.3),
    jas: mix(P.westerlingen.hoofd, Z.accent, 0.15),
    hemd: mix(P.familie.accent, P.stad.hoofd, 0.55),
    envelop: mix(P.westerlingen.hoofd, P.stad.hoofd, 0.3),
    achtergrond: mix(P.stad.basis, Z.basis, 0.22),
  };
}
