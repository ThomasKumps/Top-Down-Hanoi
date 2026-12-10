/**
 * Het tafelbeeld (8.1): sets zijn vaste schikkingen van voorwerpen, met de hand vastgelegd zoals
 * de sleutelpanden. Puur: maten in meter, kleuren uit het palet. Het midden van het tafelblad
 * ligt boven (0, 0); Đức zit aan de kant +z (bij de camera), de gastheer aan −z.
 */
import { mix } from '../core/color';
import { PALETTE as P, type Wereld } from '../core/palette';
import { SLEUTELPANDEN } from '../world/keyBuildings';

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

/** De wereld van een plek: een sleutelpand, anders de stad. */
export function wereldVanPlek(plek: string): Wereld {
  return SLEUTELPANDEN.find((k) => k.id === plek)?.wereld ?? 'stad';
}

/** Voorwerpen waarop een keuze kan liggen (8.1: `# voorwerp:` op een keuze). `kopje` is dat van Đức. */
export const VOORWERPEN = ['theepot', 'kopje', 'envelop'] as const;
export type Voorwerp = (typeof VOORWERPEN)[number];
