import type { Ped } from './pedestrians';
import type { Traffic } from './traffic';
import type { Eigenaar } from './owners';
import type { Groepjes } from './crowds';
import type { Persoon } from './personen';
import type { InWereld } from './kijkers';
import type { Klantengroep } from './klanten';
import type { Overdracht } from './overdracht';
import type { Volgen } from './volgen';
import type { Agent } from './agenten';

/** Levende voetgangers en scooters; de spellus werkt ze bij, Pedestrians.tsx en Traffic.tsx tekenen ze. */
/** Een scheldwolkje boven iemands hoofd tot spelseconde `tot`. */
export type Wolkje = { x: number; z: number; van: number; tot: number };

export const npc: { peds: Ped[]; verkeer: Traffic | null; wolkjes: Wolkje[]; eigenaars: Eigenaar[]; groepjes: Groepjes | null; personen: Persoon[]; kijkers: InWereld[]; klanten: Klantengroep | null; overdracht: Overdracht | null; volgen: Volgen | null; agenten: Agent[]; controle: { s: number; bron: 'missie' | 'proef' } | null } = {
  peds: [],
  verkeer: null,
  wolkjes: [],
  eigenaars: [],
  groepjes: null,
  personen: [],
  kijkers: [],
  klanten: null,
  overdracht: null,
  volgen: null,
  agenten: [],
  controle: null,
};

export const MAX_WOLKJES = 8;

/** Scheldwolkje van spelseconde `van` gedurende `duur` seconden. */
export function scheld(x: number, z: number, van: number, duur: number) {
  npc.wolkjes = npc.wolkjes.filter((w) => w.tot > van - 5);
  if (npc.wolkjes.length < MAX_WOLKJES) npc.wolkjes.push({ x, z, van, tot: van + duur });
}
