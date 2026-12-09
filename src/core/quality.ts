/**
 * Kwaliteit (6.1): twee niveaus. Hoog: gloed, weerspiegelingen en veel regendruppels. Laag: zonder
 * gloed en weerspiegelingen, met minder druppels (en een lagere pixeldichtheid). De speler kiest in
 * het menu (beslist); het spel schakelt nooit vanzelf. De keuze blijft bewaard op het toestel.
 */
import { useSyncExternalStore } from 'react';

export type Kwaliteit = 'hoog' | 'laag';

const SLEUTEL = 'gta-hanoi:kwaliteit';
/** Aandeel regendruppels op laag (voorstel). */
export const DRUPPELS_LAAG = 0.35;
/** Pixeldichtheid van het canvas: [min, max] (voorstel). */
export const DPR: Record<Kwaliteit, [number, number]> = { hoog: [1, 2], laag: [1, 1] };

function lees(): Kwaliteit {
  try {
    return localStorage.getItem(SLEUTEL) === 'laag' ? 'laag' : 'hoog';
  } catch {
    return 'hoog';
  }
}

let huidig: Kwaliteit = lees();
const luisteraars = new Set<() => void>();

export function zetKwaliteit(k: Kwaliteit) {
  huidig = k;
  try {
    localStorage.setItem(SLEUTEL, k);
  } catch {
    /* privémodus: dan alleen voor deze sessie */
  }
  luisteraars.forEach((f) => f());
}

export function kwaliteitNu(): Kwaliteit {
  return huidig;
}

export function useKwaliteit(): Kwaliteit {
  return useSyncExternalStore(
    (f) => {
      luisteraars.add(f);
      return () => luisteraars.delete(f);
    },
    () => huidig,
  );
}
