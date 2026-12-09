import type { Ped } from './pedestrians';
import type { Traffic } from './traffic';
import type { Eigenaar } from './owners';
import type { Groepjes } from './crowds';

/** Levende voetgangers en scooters; de spellus werkt ze bij, Pedestrians.tsx en Traffic.tsx tekenen ze. */
/** Een scheldwolkje boven iemands hoofd tot spelseconde `tot`. */
export type Wolkje = { x: number; z: number; van: number; tot: number };

export const npc: { peds: Ped[]; verkeer: Traffic | null; wolkjes: Wolkje[]; eigenaars: Eigenaar[]; groepjes: Groepjes | null } = {
  peds: [],
  verkeer: null,
  wolkjes: [],
  eigenaars: [],
  groepjes: null,
};

export const MAX_WOLKJES = 8;

/** Scheldwolkje van spelseconde `van` gedurende `duur` seconden. */
export function scheld(x: number, z: number, van: number, duur: number) {
  npc.wolkjes = npc.wolkjes.filter((w) => w.tot > van - 5);
  if (npc.wolkjes.length < MAX_WOLKJES) npc.wolkjes.push({ x, z, van, tot: van + duur });
}
