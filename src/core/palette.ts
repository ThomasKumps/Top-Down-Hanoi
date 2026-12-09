import { mix } from './color';

/**
 * Kleuren uit de stijlbijbel (1.3). Dit is de ENIGE bron van kleuren in het spel.
 * Voeg hier geen kleuren toe die niet in de tabel van 1.3 staan.
 */
export const PALETTE = {
  stad: { hoofd: '#C9A66B', accent: '#8FA88A', basis: '#1C1F26' },
  familie: { hoofd: '#E8B33A', accent: '#7393A7', basis: '#9C4F2E' },
  oudeGarde: { hoofd: '#C3C7CC', accent: '#9E2A2B', basis: '#3A2417' },
  nieuwGeld: { hoofd: '#FF3EA5', accent: '#E6F2EE', basis: '#5A6B3B' },
  ziekenhuis: { hoofd: '#B5D3A0', accent: '#ECE4C6', basis: '#85857F' },
  westerlingen: { hoofd: '#F3EEE2', accent: '#B5893C', basis: '#3F7A4E' },
  macht: { hoofd: '#E9A6B8', accent: '#C9A23F', basis: '#151013' },
  jubileum: { hoofd: '#DA251D', accent: '#FFCD00' },
} as const;

export type Wereld = keyof typeof PALETTE;

/**
 * Afgeleide kleuren voor de stad (voorstel). Elk is een paletkleur of een menging van twee
 * paletkleuren; er komt hier nooit een nieuwe tint bij.
 */
const P = PALETTE;
export const STAD = {
  asfalt: P.stad.basis,
  stoep: mix(P.stad.basis, P.stad.hoofd, 0.42),
  stoeprand: mix(P.stad.basis, P.oudeGarde.hoofd, 0.6),
  grond: mix(P.stad.basis, P.macht.basis, 0.5),
  /** Gevelkleuren: pleisteroker, licht richting verbleekt groen, koloniaal wit of nachtasfalt. */
  gevelBasis: P.stad.hoofd,
  gevelMengers: [P.stad.accent, P.westerlingen.hoofd, P.stad.basis, P.familie.hoofd] as const,
  dak: mix(P.stad.hoofd, P.stad.basis, 0.35),
  opening: mix(P.stad.basis, P.oudeGarde.basis, 0.4),
  raam: mix(P.stad.basis, P.familie.accent, 0.3),
  raamLicht: mix(P.familie.hoofd, P.westerlingen.hoofd, 0.35),
  rolluik: mix(P.ziekenhuis.basis, P.oudeGarde.hoofd, 0.35),
  luik: P.stad.accent,
  balkon: mix(P.stad.hoofd, P.westerlingen.hoofd, 0.4),
  reling: mix(P.stad.basis, P.stad.accent, 0.3),
  airco: P.westerlingen.hoofd,
  plant: P.westerlingen.basis,
  pot: P.familie.basis,
  was: [P.westerlingen.hoofd, P.familie.accent, P.familie.hoofd, P.stad.accent, P.macht.hoofd] as const,
  bord: [P.stad.hoofd, P.stad.accent, P.familie.hoofd, P.westerlingen.hoofd, P.ziekenhuis.basis] as const,
  bordBlokje: [P.westerlingen.hoofd, P.stad.basis] as const,
  tank: mix(P.oudeGarde.hoofd, P.westerlingen.hoofd, 0.5),
  antenne: mix(P.stad.basis, P.oudeGarde.hoofd, 0.5),
  draad: P.stad.basis,
  paal: mix(P.stad.basis, P.ziekenhuis.basis, 0.5),
  lamp: P.ziekenhuis.accent,
  scooter: [P.familie.accent, P.oudeGarde.hoofd, mix(P.stad.basis, P.oudeGarde.hoofd, 0.3), P.westerlingen.hoofd, P.familie.basis] as const,
  zadel: P.stad.basis,
  wiel: mix(P.stad.basis, P.macht.basis, 0.5),
  kruk: [P.familie.accent, P.familie.hoofd, P.jubileum.hoofd] as const,
  tafeltje: P.familie.accent,
  kraamTafel: P.oudeGarde.basis,
  parasol: [P.familie.accent, P.stad.accent, P.familie.hoofd, P.westerlingen.hoofd] as const,
  koopwaar: [P.familie.hoofd, P.stad.accent, P.westerlingen.hoofd, P.familie.basis, P.ziekenhuis.hoofd] as const,
  vlag: P.jubileum.hoofd,
  ster: P.jubileum.accent,
  speler: mix(P.familie.accent, P.stad.basis, 0.55),
  contour: P.macht.basis,
} as const;
