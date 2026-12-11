/**
 * Kijkers in de wereld (hoofdstuk 10): kegel, merken en de eigen kijkrichting per kijker.
 * Puur: `stapKijkers` krijgt waar Đức is, wat hij doet en hoe ver je ziet, en geeft gebeurtenissen.
 */
import { draai, kijkDoel, nieuwMerken, stapMerken, stand, type Doen, type Gebeurtenis, type Merken } from './merken';
import { bereikNu, maakKijker, zie, type Kijker, type KijkerSoort, type Vrij } from './zicht';

/** Hooguit zoveel kijkers tegelijk (10.5). */
export const MAX_KIJKERS = 6;

export type InWereld = { id: number; k: Kijker; m: Merken; /** waar hij uit zichzelf naar kijkt */ eigenYaw: number; /** naam in het testpaneel */ naam?: string };

let volgend = 1;
export function nieuweKijker(soort: KijkerSoort, x: number, z: number, yaw: number): InWereld {
  return { id: volgend++, k: maakKijker(soort, x, z, yaw), m: nieuwMerken(), eigenYaw: yaw };
}

/** Het bereik van deze kijker nu (regen, donker, argwaan). */
export function bereikVan(w: InWereld, o: { regen: number; donker: number; licht?: number }): number {
  return bereikNu(w.k.bereik, { ...o, argwanend: stand(w.m) !== 'rustig' });
}

export function stapKijkers(
  lijst: InWereld[],
  duc: { x: number; z: number },
  doen: Doen,
  /** `licht`: hoe verlicht Đức staat (onder een lamp telt het donker niet) */
  o: { regen: number; donker: number; licht?: number },
  vrij: Vrij,
  dt: number,
  /** Đức staat achter zijn eigen klanten: voor andere kijkers in de massa (10.1). */
  dekking = false,
): { id: number; soort: KijkerSoort; wat: Gebeurtenis }[] {
  const uit: { id: number; soort: KijkerSoort; wat: Gebeurtenis }[] = [];
  for (const w of lijst) {
    const blik = zie(w.k, duc.x, duc.z, bereikVan(w, o), vrij);
    const d = dekking && w.k.soort !== 'klant' ? { ...doen, massa: true } : doen;
    for (const wat of stapMerken(w.m, w.k.soort, blik, d, dt)) uit.push({ id: w.id, soort: w.k.soort, wat });
    w.k.yaw = draai(w.k.yaw, kijkDoel(w.k, w.m, duc.x, duc.z, w.eigenYaw), dt);
  }
  return uit;
}
