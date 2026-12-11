/** De drie "knoppen voor later" uit 3.1, plus de seed. */
export type WorldSettings = {
  seed: number;
  /** 0 = geen versiering, 1 = één vlag per straat (mei), 5 = de hele wijk rood en geel (oktober). */
  jubileum: 0 | 1 | 2 | 3 | 4 | 5;
  /** Vast gezet in het testpaneel; anders volgt de versiering de maand (tabel 6.1). */
  jubileumVast: boolean;
  nacht: boolean;
  /** Aandeel lampen, ramen en borden dat brandt (0–1, stappen van 0,1); volgt de klok (6.1).
   *  Ontbreekt het, dan volgt het uit `nacht` (1 of 0). */
  lampen?: number;
  /** Maand van de klok (0 = mei … 5 = oktober): de eerste spandoeken hangen vanaf juli (6.1). */
  maand?: number;
  /** Waar dag/nacht vandaan komt: de klok (5.1) of vast gezet in het testpaneel. */
  tijd: 'klok' | 'dag' | 'nacht';
  /** Voor de flashbacks (1.5). Nog niet gebruikt in de stijltest. */
  jaar: number;
  /** Testplek: Hàng Bạc, het spoorsteegje (5.4 deel B) of het meer (hoofdstuk 12). */
  plek: Plek;
};

export type Plek = 'hangBac' | 'spoorsteeg' | 'meer';

/** 1010: het jaar waarin Thăng Long werd gesticht; het jubileum van 2010 viert 1000 jaar. */
export const DEFAULT_SETTINGS: WorldSettings = { seed: 1010, jubileum: 0, jubileumVast: false, nacht: false, tijd: 'klok', jaar: 2010, plek: 'hangBac' };

export function clampJubileum(n: number): WorldSettings['jubileum'] {
  return Math.max(0, Math.min(5, Math.round(n))) as WorldSettings['jubileum'];
}

/** Lampniveau (0–1): uit de klok als het gezet is, anders alles aan bij nacht. */
export function lampNiveau(s: WorldSettings): number {
  return s.lampen ?? (s.nacht ? 1 : 0);
}
