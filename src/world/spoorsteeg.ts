/**
 * Het spoorsteegje bij de kruising van Phùng Hưng en Trần Phú (3.1): het familiehuis staat hier.
 * Tweede testplek van de stijltest (5.4 deel B), ongeveer 110 m.
 *
 * Bron: OpenStreetMap, © OpenStreetMap-bijdragers, ODbL (https://www.openstreetmap.org/copyright).
 * Opgehaald op 9 december 2026 via de OSM-API (bbox 105.8430,21.0295,105.8470,21.0335).
 * Way 560573139 "Đường sắt Hà Nội - Đồng Đăng" (railway=rail, gauge=1000, maxspeed=30):
 * de laatste 110 m tot de overweg met Phố Trần Phú, van zuidwest naar noordoost.
 *
 * Omgerekend naar meters rond de overweg 21.0301646 N, 105.8441031 E (x = oost, z = zuid).
 * Breedtes zijn een schatting: gevels op een armlengte van de trein.
 */
import type { StreetDef } from './street';

export const SPOOR_OORSPRONG = { lat: 21.0301646, lon: 105.8441031 } as const;

/** Spoorwijdte (meterspoor) en breedte van de trein (voorstel). */
export const SPOORWIJDTE = 1.0;
export const TREIN_BREEDTE = 2.7;

export const SPOORSTEEG: StreetDef = {
  id: 'spoorsteeg',
  name: 'Spoorsteegje',
  points: [
    [-86.39, 68.09],
    [-6.13, 5.0],
    [0, 0],
  ],
  soort: 'spoor',
  // Ballastbed van het spoor; daarnaast een smalle strook voor de deuren.
  roadWidth: 3.4,
  sidewalkWidth: 1.3,
  startS: 55,
  gaps: [
    // De overweg met Trần Phú aan het noordoostelijke einde
    { side: 1, s: 110, width: 12, name: 'Trần Phú' },
    { side: -1, s: 110, width: 12, name: 'Trần Phú' },
    // Een zijsteegje halverwege (voorstel; in werkelijkheid lopen er meerdere)
    { side: -1, s: 38, width: 1.8, name: 'ngõ' },
  ],
};
