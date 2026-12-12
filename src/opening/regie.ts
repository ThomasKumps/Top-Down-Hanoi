/** Wat de opening in de wereld neerzet (15.1): gedeeld door Game.tsx (stappen) en de tekencomponenten. */
import type { Omkoop } from './omkoop';
import type { Layout } from '../world/generate';

/** `doelen`: waar de regie (Ink `# regie: <id>_<wat>`) iemand heen laat lopen in deze beat. */
export const regie: { omkoop: Omkoop | null; doelen: Record<string, { x: number; z: number }> } = { omkoop: null, doelen: {} };

/** De wereld van deze pagina (Game.tsx zet haar), voor de regie buiten de spellus. */
let layoutNu: Layout | null = null;
export function zetLopendeLayout(l: Layout) {
  layoutNu = l;
}
export function lopendeLayout(): Layout | null {
  return layoutNu;
}
