/**
 * Sleutelpanden (3.1): niet gegenereerd maar met de hand vastgelegd. Ze vallen op door een
 * leesbaar bord en hun kleurwereld. De gevelgenerator laat hun perceel vrij.
 * Posities en afmetingen zijn een voorstel.
 */
import type { Wereld } from '../core/palette';
import type { Side } from './street';
import type { Reserved } from './facades';

export type KeyBuilding = {
  id: string;
  naam: string;
  straat: string;
  side: Side;
  /** Begin van de gevel langs de straat (meter vanaf het westelijke begin). */
  s0: number;
  width: number;
  depth: number;
  floors: number;
  wereld: Wereld;
  /** Leesbare tekst op het hoofdbord en op het verticale bord. */
  bord: string;
  bordVerticaal: string;
  /** Stoep voor de deur blijft vrij van scooters en krukjes. */
  vrijeStoep: boolean;
};

export const SLEUTELPANDEN: readonly KeyBuilding[] = [
  {
    id: 'zilverwinkel',
    naam: 'Zilverwinkel van Bà Hạnh',
    straat: 'hangBac',
    side: 1, // noordkant: de gevel kijkt naar de camera
    s0: 118,
    width: 4.6,
    depth: 22,
    floors: 3,
    wereld: 'oudeGarde',
    bord: 'TIỆM BẠC',
    bordVerticaal: 'BẠC',
    vrijeStoep: true,
  },
];

export function keyBuildingsFor(streetId: string): KeyBuilding[] {
  return SLEUTELPANDEN.filter((k) => k.straat === streetId);
}

export function reservedFor(streetId: string): Reserved[] {
  return keyBuildingsFor(streetId).map((k) => ({ side: k.side, s0: k.s0, s1: k.s0 + k.width }));
}
