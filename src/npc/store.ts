import type { Ped } from './pedestrians';
import type { Traffic } from './traffic';

/** Levende voetgangers en scooters; de spellus werkt ze bij, Pedestrians.tsx en Traffic.tsx tekenen ze. */
export const npc: { peds: Ped[]; verkeer: Traffic | null } = { peds: [], verkeer: null };
