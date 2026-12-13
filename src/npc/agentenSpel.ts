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
import { maakAanhouding, naTelling, redenNu, zwaarste } from './aanhouding';
import { AANHOUDING_KNOOP } from './aanhoudingSpel';
import { knoopBij } from '../missie/model';
import { MISSIES } from '../missie/missies';
import {
  controlePosten,
  CONTROLE_WACHT_S,
  langsDePost,
  postStopt,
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
  type Agent,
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
/** Zo lang onthoudt de straat een overtreding als geen agent op zijn hoede is (s, voorstel). */
export const OVERTREDING_S = 10;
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
    lading: rijdt && g.lading,
    claxon: g.hornAge < 0.5,
    stoep: rijdt && Math.abs(sc.speed) > 1 && Math.abs(d) > street.halfRoad + 0.3,
    tegenrichting: rijdt && een !== 0 && langs * een < -TEGEN_VANAF,
    massa: g.duc.crowded,
  };
}

/**
 * Agent `a` houdt Đức aan: het gesprek (ink/agent.ink) staat vooraan in de rij, de telling van
 * vandaag loopt op, en wie meejoeg blijft erbij staan tot het gesprek voorbij is.
 */
export function houdAan(g: GameState, a: Agent, isHerkend: boolean) {
  const dag = speldagVan(g.clock.maand, g.clock.dag);
  naTelling(g.agentGeheugen, telAanhouding(g.agentGeheugen, dag), dag);
  // Een missie kan haar eigen knoop hebben (de koerier aan de post, 16.1); anders het gewone gesprek
  const knoop = knoopBij(g.missies, MISSIES, 'aangehouden') ?? AANHOUDING_KNOOP;
  g.aanhouding = { ...maakAanhouding(g.overtreding, g.gestolen !== null, isHerkend, a.post.id), gestart: false, knoop };
  g.missieRij = [knoop, ...g.missieRij.filter((k) => k !== knoop)];
  a.stand = 'aangehouden';
  for (const b of npc.agenten) if (b.stand === 'achtervolging' || b.stand === 'fluit') b.stand = 'aangehouden';
  g.overtreding = null;
}

/** Zet een controlepost op `s` (16.1): twee agenten aan weerszijden van de rijweg. Een vorige post gaat weg. */
export function zetControlepost(street: Street, s: number, bron: 'missie' | 'proef') {
  haalControlepostWeg();
  npc.controle = { s, bron };
  for (const p of controlePosten(street, s)) {
    if (npc.agenten.length >= MAX_AGENTEN) npc.agenten.shift();
    npc.agenten.push(nieuweAgent(p, street));
  }
}

export function haalControlepostWeg() {
  npc.controle = null;
  npc.agenten = npc.agenten.filter((a) => a.post.rol !== 'controle');
  wachtBijPost.clear();
}

/** Ander verkeer met lading bij de post: hoe lang het nog stilstaat (id → s), of klaar (≤ 0). */
const wachtBijPost = new Map<number, number>();

/**
 * Na een missiestap (Game.tsx, met `zetStap`): een post uit de stap neerzetten of weghalen, en de
 * lading op Đứcs scooter. Een proefpost uit het testpaneel blijft staan.
 */
export function volgStap(g: GameState, street: Street, stap: { post?: { plek: string }; lading?: boolean } | null, plekken: Record<string, { x: number; z: number }>) {
  g.lading = !!stap?.lading;
  const plek = stap?.post ? plekken[stap.post.plek] : undefined;
  if (plek) {
    const s = street.project(plek.x, plek.z).s;
    if (!npc.controle || npc.controle.s !== s) zetControlepost(street, s, 'missie');
  } else if (npc.controle?.bron === 'missie') haalControlepostWeg();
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
  // Het gesprek van de aanhouding is voorbij: wie stond te wachten, laat hem gaan
  if (g.aanhouding === null) for (const a of npc.agenten) if (a.stand === 'aangehouden') laatGaan(a);
  const f = focus(g);
  const duc = { x: f.x, z: f.z, rijdt: g.mode === 'rijden', doen: straatDoen(g, street) };
  // De zwaarste overtreding sinds een agent op zijn hoede is (wat hij bij de aanhouding noemt)
  const opZijnHoede = npc.agenten.some((a) => a.stand === 'argwanend' || a.stand === 'fluit' || a.stand === 'achtervolging');
  const nu = redenNu(duc.doen);
  if (nu) {
    g.overtreding = zwaarste(g.overtreding, nu);
    g.overtredingT = g.time;
  } else if (!opZijnHoede && g.time - g.overtredingT > OVERTREDING_S) g.overtreding = null;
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
      if (wat === 'aangehouden' && g.aanhouding === null) houdAan(g, a, om.herkend);
    }
  }
  // De controlepost: wie met lading langs rijdt, wordt aangehouden; ander verkeer met lading wacht even
  const post = npc.controle;
  if (post) {
    const wacht = npc.agenten.find((a) => a.post.rol === 'controle' && (a.stand === 'rustig' || a.stand === 'argwanend'));
    if (wacht && g.aanhouding === null && postStopt(street, post.s, duc, g.lading)) {
      g.overtreding = 'lading';
      houdAan(g, wacht, om.herkend);
      uit.push({ id: wacht.post.id, wat: 'aangehouden' });
    }
    for (const b of npc.verkeer?.bikes ?? []) {
      if (!b.lading || b.fase !== 'straat') continue;
      const t = wachtBijPost.get(b.id);
      if (t === undefined && langsDePost(street, post.s, b.x, b.z)) wachtBijPost.set(b.id, CONTROLE_WACHT_S);
      else if (t !== undefined && t > 0) {
        wachtBijPost.set(b.id, t - dt);
        b.speed = 0;
      }
    }
  }
  return uit;
}
