/**
 * Het bed als meter (13.1, pijler 3): zoals de thee de verhouding toont, toont het ziekenhuisbed
 * Th, zonder getal. Vijf standen (13.5, voorstel 6): Th 0–1, 2–3, 4–5, 6, 7. Puur.
 */
import type { BedPlek } from './sets';

export type Ligplek = 'mat' | 'brancard' | 'bed';
export type Houding = 'plat' | 'opzij' | 'half' | 'zit' | 'rand';
export type Kom = 'leeg' | 'laagje' | 'pap' | 'ei' | 'fruit';
export type Handen = 'stil' | 'deken' | 'boek' | 'pakt' | 'bladert';
export type Achter = 'gang' | 'raam';

export type Bedtekens = {
  /** 0 (Th 0–1) … 4 (Th 7). */
  stand: number;
  ligplek: Ligplek;
  /** Wat achter het bed is: de gang of het raam. */
  achter: Achter;
  /** Een tweede patiënt in hetzelfde bed (twee per bed, Locaties). */
  buurman: boolean;
  houding: Houding;
  /** Hoe vol het infuus is (0–1), of null: geen infuus meer. */
  infuus: number | null;
  kom: Kom;
  handen: Handen;
};

/** Bovengrens van Th per stand (de laatste stand is alles erboven). */
export const BED_BANDEN = [1, 3, 5, 6] as const;

export function bedStand(th: number): number {
  const i = BED_BANDEN.findIndex((g) => th <= g);
  return i < 0 ? BED_BANDEN.length : i;
}

/** Waar Thanh ligt als het verhaal niets vastlegt (`# bed: th`), per stand. */
const PLEK: { ligplek: Ligplek; achter: Achter; buurman: boolean }[] = [
  { ligplek: 'mat', achter: 'gang', buurman: false },
  { ligplek: 'brancard', achter: 'gang', buurman: false },
  { ligplek: 'brancard', achter: 'raam', buurman: false },
  { ligplek: 'bed', achter: 'gang', buurman: true },
  { ligplek: 'bed', achter: 'raam', buurman: false },
];
const HOUDING: Houding[] = ['plat', 'opzij', 'half', 'zit', 'rand'];
const INFUUS: (number | null)[] = [0, 0.5, 1, 1, null];
const KOM: Kom[] = ['leeg', 'laagje', 'pap', 'ei', 'fruit'];
const HANDEN: Handen[] = ['stil', 'deken', 'boek', 'pakt', 'bladert'];

/**
 * De tekens bij Th. `plek` = wat de scène vastlegt: `gang` of `raam` (mei: een brancard, in de gang
 * of bij het raam), of `th`: dan volgt ook de plek de tabel.
 */
export function bedtekens(th: number, plek: BedPlek): Bedtekens {
  const stand = bedStand(th);
  const p = plek === 'th' ? PLEK[stand] : { ligplek: 'brancard' as const, achter: plek, buurman: false };
  return { stand, ...p, houding: HOUDING[stand], infuus: INFUUS[stand], kom: KOM[stand], handen: HANDEN[stand] };
}
