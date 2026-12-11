/**
 * Đinh Tiên Hoàng langs de noordoosthoek van het Hoàn Kiếm-meer (Hồ Gươm): derde testplek
 * (hoofdstuk 12, beslissing 11 dec. 2026: eerst het meer als nieuwe testplek; ?plek=meer).
 *
 * Bron: OpenStreetMap, © OpenStreetMap-bijdragers, ODbL (https://www.openstreetmap.org/copyright).
 * Opgehaald op 11 december 2026 via de OSM-API (bbox 105.8495,21.0290,105.8550,21.0325).
 * Rijweg: ways 1419307558, 707063325, 1564631511, 1559825409, 1419307559, 707036650, 1564631508 en
 * 1559269536 (Đinh Tiên Hoàng, secondary, oneway=yes, 2–3 rijstroken) aan elkaar geregen, van west
 * naar oost en dan naar het zuiden; vereenvoudigd met Douglas-Peucker (0,8 m). Het parallelle
 * eenstrooksbaantje aan de noordkant (way 1428301214) is weggelaten.
 * Meer: relatie 198437 "Hồ Hoàn Kiếm", buitenring way 1582903218 (1,5 m), eiland van Đền Ngọc Sơn
 * way 39168425 (0,8 m). Zijstraten uit dezelfde download (gedeelde knopen).
 *
 * Omgerekend naar meters rond 21.0306 N, 105.8528 E (x = oost, z = zuid).
 * Kant +1 = de stad (noord en oost), kant −1 = het meer: daar staan geen gevels maar een park met
 * een wandelpad langs het water (meer.ts).
 */
import type { StreetDef } from './street';
import { THE_HUC } from './ngocSon';

export const MEER_OORSPRONG = { lat: 21.0306, lon: 105.8528 } as const;

/** Hoe ver het park achter de stoep aan de meerkant reikt (m, voorstel); het water houdt je eerder tegen. */
export const OEVER_DIEPTE = 70;

/** Buitenrand van het meer (OSM way 1582903218). */
export const MEER_WATER: readonly (readonly [number, number])[] = [
  [19.8, -8.6], [22.5, -4.7], [39.8, -1.2], [44.5, 2.9], [55.7, 22.1], [56.3, 33.1], [49.1, 62.0], [48.7, 73.7],
  [54.7, 100.5], [54.9, 138.0], [70.8, 167.5], [79.9, 202.0], [42.3, 466.4], [35.2, 499.9], [30.0, 505.2],
  [7.3, 513.7], [-8.0, 513.8], [-31.2, 508.0], [-39.0, 501.5], [-48.2, 487.6], [-63.9, 480.4], [-82.1, 461.0],
  [-117.0, 389.6], [-138.7, 280.4], [-138.9, 253.9], [-131.5, 178.0], [-131.9, 151.7], [-149.6, 32.7],
  [-168.3, -43.4], [-169.1, -50.8], [-164.6, -70.0], [-153.8, -88.3], [-137.7, -107.6], [-120.0, -115.5],
  [-54.0, -110.9], [0.1, -102.4], [20.7, -89.2], [26.5, -82.4], [36.7, -62.6], [41.0, -46.4], [39.1, -34.2],
  [21.1, -23.4],
];

/** Eiland van Đền Ngọc Sơn (OSM way 39168425): geen water; over de brug Thê Húc begaanbaar (ngocSon.ts). */
export const NGOC_SON_EILAND: readonly (readonly [number, number])[] = [
  [-62.4, 0], [-64.9, -9.8], [-64.5, -17.2], [-61.5, -24.2], [-56.7, -28.6], [-50.3, -31.4], [-37.5, -33.7],
  [-32.9, -33.3], [-25.6, -30.0], [-21.6, -24.0], [-21.2, -20.7], [-21.3, -9.0], [-22.8, -3.7], [-30.0, 7.9],
  [-28.5, 17.9], [-37.3, 19.3], [-37.1, 20.7], [-38.7, 21.0], [-39.0, 19.6], [-46.7, 20.9], [-48.1, 11.8],
  [-53.1, 9.0],
];

export const HO_GUOM: StreetDef = {
  id: 'hoGuom',
  name: 'Đinh Tiên Hoàng',
  soort: 'meer',
  points: [
    [-91.92, -134.18],
    [-62.47, -127.26],
    [16.38, -117.35],
    [34.63, -114.08],
    [53.94, -83.56],
    [61.18, -64.74],
    [72.16, -43.38],
    [87.13, -18.39],
    [99.31, -1.43],
    [109.07, 20.22],
    [113.15, 25.33],
  ],
  // OSM: oneway=yes; alle ways lopen naar het noorden en dan naar het westen (tegen de klok in rond
  // het meer), dus naar dalende s. Drie rijstroken; breedtes zijn een schatting.
  oneway: -1,
  roadWidth: 9,
  sidewalkWidth: 3.5,
  // Tegenover de poort naar de brug van Đền Ngọc Sơn
  startS: 215,
  meer: { water: MEER_WATER, eilanden: [NGOC_SON_EILAND], oever: OEVER_DIEPTE, bruggen: [THE_HUC], ngocSon: true },
  // Kant +1 = de stad; het meer (kant −1) heeft geen zijstraten. De uiteinden blijven open: de weg
  // loopt in werkelijkheid verder rond het meer (straatEinden).
  gaps: [
    { side: 1, s: 125.7, width: 6, name: 'Hồ Hoàn Kiếm', verkeer: 'beide' }, // OSM: tertiary, tweerichting
    { side: 1, s: 170.1, width: 7, name: 'Lò Sũ', verkeer: 'in' }, // OSM: eenrichting naar het meer
    { side: 1, s: 284, width: 9, name: 'Hàng Dầu', verkeer: 'uit' }, // OSM: eenrichting van het meer weg
  ],
};
