/** De drie "knoppen voor later" uit 3.1, plus de seed. */
export type WorldSettings = {
  seed: number;
  /** 0 = geen versiering, 1 = één vlag per straat (mei), 5 = de hele wijk rood en geel (oktober). */
  jubileum: 0 | 1 | 2 | 3 | 4 | 5;
  nacht: boolean;
  /** Waar dag/nacht vandaan komt: de klok (5.1) of vast gezet in het testpaneel. */
  tijd: 'klok' | 'dag' | 'nacht';
  /** Voor de flashbacks (1.5). Nog niet gebruikt in de stijltest. */
  jaar: number;
  /** Testplek: Hàng Bạc of het spoorsteegje (5.4 deel B). */
  plek: Plek;
};

export type Plek = 'hangBac' | 'spoorsteeg';

/** 1010: het jaar waarin Thăng Long werd gesticht; het jubileum van 2010 viert 1000 jaar. */
export const DEFAULT_SETTINGS: WorldSettings = { seed: 1010, jubileum: 0, nacht: false, tijd: 'klok', jaar: 2010, plek: 'hangBac' };

export function clampJubileum(n: number): WorldSettings['jubileum'] {
  return Math.max(0, Math.min(5, Math.round(n))) as WorldSettings['jubileum'];
}
