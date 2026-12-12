/**
 * Hulp bij de besturing (15.1, 15.5 nr. 5): drie kleine woorden bij het element zelf (*Move*, *Talk*,
 * *Horn*), elk één keer; na het eerste gebruik nooit meer, ook niet na herladen (bewaard op het toestel).
 */
export type HulpNaam = 'move' | 'talk' | 'horn';
const SLEUTEL = 'gta-hanoi:hulp';

let gedaan: Set<HulpNaam> | null = null;
function lees(): Set<HulpNaam> {
  if (gedaan) return gedaan;
  try {
    gedaan = new Set(JSON.parse(localStorage.getItem(SLEUTEL) ?? '[]') as HulpNaam[]);
  } catch {
    gedaan = new Set();
  }
  return gedaan;
}

export function hulpGedaan(n: HulpNaam): boolean {
  return lees().has(n);
}

/** Hoeveel er al gedaan zijn (om opnieuw te tekenen). */
export function hulpTeller(): number {
  return lees().size;
}

export function markeerHulp(n: HulpNaam) {
  const s = lees();
  if (s.has(n)) return;
  s.add(n);
  try {
    localStorage.setItem(SLEUTEL, JSON.stringify([...s]));
  } catch {
    /* privémodus: dan alleen deze sessie */
  }
}
