/**
 * Agenten op straat in het spel (hoofdstuk 16): welke posten nu bezet zijn, wat Đức nu doet in de
 * taal van 16.1, en de gevolgen van een stap (meedoen op het fluitje, het geheugen). De regels zelf
 * staan puur in agenten.ts. Elk frame vanuit Game.tsx.
 */
import type { Plek } from '../core/settings';
import type { Street } from '../world/street';
import type { Vrij } from './zicht';
import type { GameState } from '../game/state';
import { focus } from '../game/state';
import { npc } from './store';
import type { Colliders } from '../world/collision';
import { spelerTegenVerkeer } from './traffic';
import { crowdNear } from './pedestrians';
import {
  bezet,
  DAAD_NAKLANK,
  herkend,
  hoortFluit,
  HOORT_M,
  laatGaan,
  MAX_AGENTEN,
  nieuweAgent,
  onthoud,
  speldagVan,
  stapAgent,
  telAanhouding,
  zelfdeTempo,
  type AgentGebeurtenis,
  type Omstandigheden,
  type Post,
  type StraatDoen,
} from './agenten';

/** Rijdt Đức tegen de eenrichting in vanaf deze snelheid (m/s). */
export const TEGEN_VANAF = 1.5;
/** Op de dienstscooter: zoveel trager met een scooter vlak voor of naast hem (16.3 stap 3, voorstel). */
export const VERKEER_FACTOR = 0.5;
export const VERKEER_M = 1.8;
/** Hoe dichtbij mensen hem te voet ophouden (m), zoals bij Đức. */
const DRUKTE_M = 0.75;

export function plekVan(street: Street): Plek {
  const s = street.def.soort;
  return s === 'spoor' ? 'spoorsteeg' : s === 'meer' ? 'meer' : 'hangBac';
}

/** Wat Đức nu doet, zoals een straatagent het ziet (16.1). */
export function straatDoen(g: GameState, street: Street): StraatDoen {
  const rijdt = g.mode === 'rijden';
  const f = focus(g);
  const { d } = street.project(f.x, f.z);
  const sc = g.scooter;
  const fr = street.frameAt(street.project(f.x, f.z).s);
  const langs = (Math.sin(sc.yaw) * fr.tx + Math.cos(sc.yaw) * fr.tz) * sc.speed;
  const een = street.def.oneway ?? 0;
  return {
    daad: g.time - g.straatDaad < DAAD_NAKLANK,
    gestolen: g.gestolen !== null,
    rennen: !rijdt && g.duc.running,
    claxon: g.hornAge < 0.5,
    stoep: rijdt && Math.abs(sc.speed) > 1 && Math.abs(d) > street.halfRoad + 0.3,
    tegenrichting: rijdt && een !== 0 && langs * een < -TEGEN_VANAF,
    massa: g.duc.crowded,
  };
}

export type StraatUit = { id: string; wat: AgentGebeurtenis }[];

/** De laatste gebeurtenissen, voor het testpaneel. */
export const agentLog: string[] = [];

/**
 * Eén stap van alle straatagenten. `stil`: een gesprek, het tafelbeeld of een missie met eigen
 * kijkers; dan staan ze stil en kijken niet (16.1, "wanneer niet").
 */
export function stapStraatAgenten(
  g: GameState,
  street: Street,
  posten: Post[],
  o: { vrij: Vrij; licht: number; jubileum: number; seed: number; stil: boolean; col?: Colliders; menigte?: number },
  dt: number,
): StraatUit {
  const plek = plekVan(street);
  const dag = speldagVan(g.clock.maand, g.clock.dag);
  // Posten bezetten en verlaten (wie midden in een achtervolging zit, maakt die af)
  for (const p of posten) {
    const nu = bezet(p, g.clock.minuut, o.jubileum, o.seed, dag);
    const i = npc.agenten.findIndex((a) => a.post.id === p.id);
    if (nu && i < 0 && npc.agenten.length < MAX_AGENTEN) {
      const a = nieuweAgent(p, street);
      // Een patrouille van twee loopt samen
      const maat = p.naast !== undefined ? npc.agenten.find((b) => b.post.rol === p.rol && b.post.naast === undefined) : undefined;
      if (maat) {
        zelfdeTempo(maat, a);
        const [x, z] = street.pointAt(a.s, p.d + (p.naast ?? 0));
        a.x = x;
        a.z = z;
      }
      npc.agenten.push(a);
    } else if (!nu && i >= 0 && npc.agenten[i].stand === 'rustig') npc.agenten.splice(i, 1);
  }
  if (o.stil) return [];
  const f = focus(g);
  const duc = { x: f.x, z: f.z, rijdt: g.mode === 'rijden', doen: straatDoen(g, street) };
  const col = o.col;
  const menigte = o.menigte ?? 1;
  const om: Omstandigheden = { regen: g.weer.regen, donker: g.donker, licht: o.licht, herkend: herkend(g.agentGeheugen, plek, dag), vrij: o.vrij };
  if (col) {
    // Gevels en obstakels; het verkeer remt voor hem (en hij gaat er niet doorheen)
    om.beweeg = (_x, _z, nx, nz, r) => {
      let x = nx, z = nz;
      if (npc.verkeer) {
        const p = spelerTegenVerkeer(npc.verkeer, { x, z, r, vx: 0, vz: 0, rijdt: false });
        x += p.dx;
        z += p.dz;
      }
      const q = col.resolve(x, z, r);
      return { x: q.x, z: q.z };
    };
    // Te voet houdt de drukte hem op; op de scooter het verkeer
    om.traag = (x, z, opScooter) => {
      let f = col.inSlowZone(x, z) || (!opScooter && crowdNear(npc.peds, x, z, DRUKTE_M)) ? menigte : 1;
      if (opScooter && npc.verkeer?.bikes.some((b) => b.fase !== 'weg' && b.fase !== 'gestolen' && Math.hypot(b.x - x, b.z - z) < VERKEER_M)) f *= VERKEER_FACTOR;
      return f;
    };
  }
  const uit: StraatUit = [];
  for (const a of npc.agenten) {
    const wasAchter = a.stand === 'achtervolging';
    for (const wat of stapAgent(a, street, duc, om, dt)) {
      uit.push({ id: a.post.id, wat });
      agentLog.push(`${a.post.id}: ${wat}`);
      if (agentLog.length > 6) agentLog.shift();
      if (wat === 'fluit')
        for (const b of npc.agenten) if (b !== a && Math.hypot(b.x - a.x, b.z - a.z) <= HOORT_M) hoortFluit(b, duc);
      // Ontsnapt: de agenten op deze plek herkennen hem drie speldagen lang
      if (wat === 'opgegeven' && wasAchter) onthoud(g.agentGeheugen, plek, dag);
      if (wat === 'aangehouden') {
        telAanhouding(g.agentGeheugen, dag);
        // Tot stap 4 (het gesprek): de agent laat hem meteen gaan, en de anderen ook
        for (const b of npc.agenten) if (b.stand === 'achtervolging' || b.stand === 'fluit' || b === a) laatGaan(b);
      }
    }
  }
  return uit;
}
