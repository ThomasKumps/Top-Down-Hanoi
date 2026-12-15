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
  /** Naam in het spel (Engels, beslissing 9 dec. 2026), o.a. op de kaart in het notitieboek. */
  naamEn: string;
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
    naamEn: 'Silver shop',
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
  {
    // De apotheek "achter de markt" (17.1): aan het westeinde, waar de markt van Hàng Đào begint. Aan de
    // noordkant (voorstel, afwijking van 17.5 nr. 2): de gevel en haar tl-licht kijken naar de camera.
    id: 'apotheek',
    naam: 'Apotheek achter de markt',
    naamEn: 'The pharmacy',
    straat: 'hangBac',
    side: 1,
    s0: 15,
    width: 4.2,
    depth: 16,
    floors: 3,
    wereld: 'ziekenhuis',
    bord: 'NHÀ THUỐC',
    bordVerticaal: 'THUỐC',
    vrijeStoep: true,
  },
  {
    // Het familiehuis aan het spoor (3.1): beneden de bia hơi van Thanh, boven wonen ze.
    id: 'familiehuis',
    naam: 'Familiehuis (bia hơi van Thanh)',
    naamEn: 'Home',
    straat: 'spoorsteeg',
    side: 1, // noordwestkant: de gevel kijkt naar de camera; Đức begint hier voor de deur
    s0: 51.6,
    width: 4.0,
    depth: 14,
    floors: 3,
    wereld: 'familie',
    bord: 'BIA HƠI',
    bordVerticaal: 'BIA',
    vrijeStoep: true,
  },
];

export function keyBuildingsFor(streetId: string): KeyBuilding[] {
  return SLEUTELPANDEN.filter((k) => k.straat === streetId);
}

export function reservedFor(streetId: string): Reserved[] {
  return keyBuildingsFor(streetId).map((k) => ({ side: k.side, s0: k.s0, s1: k.s0 + k.width }));
}
