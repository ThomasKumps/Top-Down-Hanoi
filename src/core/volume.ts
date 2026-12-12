/**
 * Geluid (14.1, 14.5 nr. 10): één volume voor alles, 0–1, bewaard op het toestel (zoals de
 * kwaliteit), niet in de save. game/horn.ts `uitgang` past het toe op alle klanken.
 */
import { useSyncExternalStore } from 'react';

const SLEUTEL = 'gta-hanoi:volume';
/** Standaardvolume (voorstel). */
export const VOLUME_START = 1;

function lees(): number {
  try {
    const v = Number(localStorage.getItem(SLEUTEL));
    return localStorage.getItem(SLEUTEL) !== null && Number.isFinite(v) ? Math.min(1, Math.max(0, v)) : VOLUME_START;
  } catch {
    return VOLUME_START;
  }
}

let huidig = lees();
const luisteraars = new Set<() => void>();

export function zetVolume(v: number) {
  huidig = Math.min(1, Math.max(0, v));
  try {
    localStorage.setItem(SLEUTEL, String(huidig));
  } catch {
    /* privémodus */
  }
  luisteraars.forEach((f) => f());
}

export const volumeNu = () => huidig;

export function opVolume(f: () => void): () => void {
  luisteraars.add(f);
  return () => luisteraars.delete(f);
}

export function useVolume(): number {
  return useSyncExternalStore(opVolume, () => huidig);
}
