/**
 * Handelingen aan het ziekenhuisbed (13.1), puur: het boek (geven, openen, dichtdoen), de arts die
 * komt en gaat, en de envelop. Bedbeeld.tsx tekent de overgang; tafel.ts houdt de wachtrij.
 */

/**
 * Waar het boek is. `bij` = waar Thanhs houding het legt (bedtekens: op de deken, in zijn handen,
 * of op het nachtkastje); `tas` = nog in Đứcs tas; `open` = er wordt voorgelezen; `dicht` = net
 * dichtgedaan, zijn hand erop.
 */
export type BoekPlek = 'tas' | 'kastje' | 'bij' | 'open' | 'dicht';
export type Lezer = 'thanh' | 'duc';

export type BedSpel = {
  boek: BoekPlek;
  /** Wie voorleest (mei: Thanh; vanaf juni Đức, 13.5). */
  lezer: Lezer;
  /** De arts staat aan het bed (alleen zijn mouwen en handen in beeld). */
  arts: boolean;
  /** De envelop: nog nergens, of in de hand van de arts. */
  envelop: 'geen' | 'arts';
  /** Wie er aan het bed staat: de arts (witte jas) of de tussenpersoon (gekreukt hemd, geen klembord; 15.1). */
  wie?: 'arts' | 'middleman';
};

export type BedHandeling =
  | { soort: 'boek'; wat: 'geef' | 'dicht' | 'tas' }
  | { soort: 'boek'; wat: 'open'; wie: Lezer }
  | { soort: 'arts'; weg: boolean; wie?: 'arts' | 'middleman' }
  | { soort: 'bed-envelop' };

export function nieuwBedSpel(): BedSpel {
  return { boek: 'bij', lezer: 'thanh', arts: false, envelop: 'geen' };
}

/** Hoe lang een handeling duurt, in seconden (voorstel). */
export const BED_DUUR = { geef: 1.1, open: 1.2, dicht: 0.8, tas: 0, arts: 0.9, envelop: 1.2 } as const;

export function bedDuur(h: BedHandeling): number {
  if (h.soort === 'boek') return BED_DUUR[h.wat];
  if (h.soort === 'arts') return BED_DUUR.arts;
  return BED_DUUR.envelop;
}

export function naBedHandeling(s: BedSpel, h: BedHandeling): BedSpel {
  if (h.soort === 'boek') {
    if (h.wat === 'geef') return { ...s, boek: 'kastje' };
    if (h.wat === 'open') return { ...s, boek: 'open', lezer: h.wie };
    return { ...s, boek: h.wat };
  }
  // De arts neemt de envelop mee
  if (h.soort === 'arts') return { ...s, arts: !h.weg, envelop: h.weg ? 'geen' : s.envelop, wie: h.weg ? s.wie : h.wie };
  return { ...s, envelop: 'arts' };
}

export type BedKlank = 'boek' | 'blad' | 'stap' | 'papier';

/** Welke klanken op welk moment van een handeling (seconden). */
function klankenVan(h: BedHandeling): { t: number; k: BedKlank }[] {
  if (h.soort === 'boek') {
    if (h.wat === 'geef') return [{ t: 0.95, k: 'boek' }];
    if (h.wat === 'open')
      return [
        { t: 0.55, k: 'blad' },
        { t: 0.85, k: 'blad' },
      ];
    if (h.wat === 'dicht') return [{ t: 0.6, k: 'boek' }];
    return [];
  }
  if (h.soort === 'arts')
    return [
      { t: 0.05, k: 'stap' },
      { t: 0.45, k: 'stap' },
    ];
  return [{ t: 0.15, k: 'papier' }];
}

/** De klanken tussen t0 (niet meegeteld) en t1 (wel), zodat elke klank één keer klinkt. */
export function bedKlankenTussen(h: BedHandeling, t0: number, t1: number): BedKlank[] {
  return klankenVan(h)
    .filter((x) => (t0 === 0 ? x.t >= 0 : x.t > t0) && x.t <= t1)
    .map((x) => x.k);
}
