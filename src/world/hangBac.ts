/**
 * Tracé van Hàng Bạc (Phố Hàng Bạc), Hoàn Kiếm, Hà Nội.
 *
 * Bron: OpenStreetMap, © OpenStreetMap-bijdragers, ODbL (https://www.openstreetmap.org/copyright).
 * Opgehaald op 9 december 2026 via de OSM-API (bbox 105.8495,21.0330,105.8555,21.0360).
 * Ways 772105643, 1192793478, 1217015186, 1350832424, 1559821702, 1559821703, 1563464897–1563464900,
 * 1564019634 en 1564019635 aan elkaar geregen (20 knopen), van west naar oost.
 *
 * Omgerekend naar meters rond de oorsprong 21.0339399 N, 105.8521753 E
 * (x = oost, z = zuid) en vereenvoudigd met Douglas-Peucker (tolerantie 1 m).
 * Lengte: 325,5 m. De zijstraten komen uit dezelfde download (gedeelde knopen).
 */
import type { StreetDef } from './street';

export const OSM_OORSPRONG = { lat: 21.0339399, lon: 105.8521753 } as const;

export const HANG_BAC: StreetDef = {
  id: 'hangBac',
  name: 'Hàng Bạc',
  points: [
    [-155.66, -15.42],
    [-142.82, -19.37],
    [-128.7, -19.43],
    [-13.54, 1.54],
    [166.71, 17.01],
  ],
  // OSM: residential, 2 rijstroken, eenrichting (behalve brommers). Breedtes zijn een schatting.
  roadWidth: 6.5,
  sidewalkWidth: 2.5,
  gaps: [
    // Kruispunten aan de uiteinden
    { side: 1, s: 0, width: 10, name: 'Hàng Đào / Hàng Ngang' },
    { side: -1, s: 0, width: 10, name: 'Hàng Bồ / Hàng Đào' },
    { side: 1, s: 325.5, width: 10, name: 'Hàng Mắm' },
    { side: -1, s: 325.5, width: 10, name: 'Hàng Bè' },
    // Zijstraten en steegjes (kant +1 = noord, −1 = zuid)
    { side: 1, s: 106.7, width: 2, name: 'steeg' },
    { side: 1, s: 144.6, width: 7, name: 'Tạ Hiện' },
    { side: -1, s: 144.6, width: 7, name: 'Đinh Liệt' },
    { side: 1, s: 212.6, width: 2.5, name: 'steeg' },
    { side: 1, s: 285.1, width: 7, name: 'Mã Mây' },
  ],
};
