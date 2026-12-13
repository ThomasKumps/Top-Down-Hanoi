/**
 * Agenten op straat (hoofdstuk 16, goedgekeurd 13 dec. 2026, de aangescherpte versie). Puur: vaste
 * posten per plek en uur, wat een agent merkt (16.1, "wat telt"), de standen rustig → argwanend →
 * fluit → achtervolging → aangehouden of opgegeven, en het geheugen (herkend op een plek, drie
 * speldagen; aanhoudingen per speldag). Zicht en draaien komen uit hoofdstuk 10 (zicht.ts, merken.ts).
 * Getallen: 16.5 (goedgekeurd); wat nieuw is staat als voorstel bovenaan.
 */
import type { Plek } from '../core/settings';
import { createRng } from '../core/rng';
import type { Street } from '../world/street';
import { THE_HUC } from '../world/ngocSon';
import { OMKOOP_S, AGENT_D } from '../opening/omkoop';
import { bereikNu, hoekVerschil, zie, type Kijker, type Vrij } from './zicht';
import { ARGWANEND_VANAF, MASSA_FACTOR, draai } from './merken';

/** De kegel van een straatagent (16.5 nr. 3): ruimer dan de agent uit 10.5. */
export const STRAAT_KEGEL = { hoek: 80, bereik: 18 };
/** Van 0 naar 1 in 0,75 s bij kwaliteit 1: twee keer zo snel als 10.5. */
export const STRAAT_MERKEN_S = 0.75;
/** Herkend (na een ontsnapping): nog eens twee keer zo snel (16.5 nr. 5). */
export const HERKEND_FACTOR = 2;
/** Zakt zolang hij niets ziet (zoals 10.5). */
export const STRAAT_ZAKT_PER_S = 0.15;
/** Claxonneren telt alleen zo dichtbij (m), en gewoon lopen alleen voor wie herkend is. */
export const CLAXON_M = 6;
export const HERKEND_LOPEN_M = 8;
/** Een daad die voluit telt (stelen, omverrijden) blijft zo lang "te zien" (s, voorstel). */
export const DAAD_NAKLANK = 2;
/** Fluiten, dan pas lopen (s, voorstel). */
export const FLUIT_S = 0.8;
/** Achtervolging (16.5 nr. 4): te voet, op de dienstscooter, opstappen (s, voorstel). */
export const TE_VOET = 5;
export const OP_SCOOTER = 10.5;
export const OPSTAP_S = 1.5;
/** Wie het fluitje hoort, komt mee (m). */
export const HOORT_M = 40;
/** Opgeven: na zo lang achtervolgen, of zo lang zonder Đức te zien (s). */
export const OPGEEF_NA = 40;
export const UIT_ZICHT_S = 8;
/** Bij een achtervolging ziet hij rondom tot zo ver (m), gevels houden de blik tegen. */
export const ACHTERVOLG_ZICHT = 30;
/** Ingehaald: zo dichtbij (m), te voet en op de scooter. */
export const INHAAL_TE_VOET = 1;
export const INHAAL_SCOOTER = 1.8;
/** Rustig lopen en teruglopen naar de post (m/s). */
export const PATROUILLE_SNELHEID = 1.1;
export const TERUG_SNELHEID = 1.4;
/** De verkeersagent zwaait zijn blik heen en weer: halve zwaai (rad) en periode (s). */
export const ZWAAI = 0.9;
export const ZWAAI_S = 7;
/** Herkend: drie speldagen (16.5 nr. 5). */
export const HERKEND_DAGEN = 3;
/** De avondronde in het spoorsteegje: begin tussen 19:00 en 21:30, 30 speelminuten (voorstel). */
export const RONDE_VAN = 19 * 60;
export const RONDE_TOT = 21.5 * 60;
export const RONDE_DUUR = 30;
/** Hooguit zoveel agenten tegelijk (16.5 nr. 2). */
export const MAX_AGENTEN = 4;
/** De controlepost (16.1): wie met lading binnen zoveel meter langs de post rijdt, wordt aangehouden (voorstel). */
export const CONTROLE_ZONE_S = 3;
/** Ander verkeer met lading staat zo lang stil bij de post (s, voorstel). */
export const CONTROLE_WACHT_S = 4;
/** De twee agenten staan zoveel meter buiten de rijweg (voorstel). */
export const CONTROLE_D = 0.7;
/** Hoe dichtbij Đức moet zijn om de kegel van een agent te zien (16.2): altijd, binnen 25 m. */
export const KEGEL_TOT = 25;
/** Na zoveel seconden uit het zicht fluit hij opnieuw als hij Đức weer ziet (16.2, voorstel). */
export const OPNIEUW_GEZIEN_S = 1.5;
/** Botsingsstraal van een agent: te voet en op de dienstscooter (zoals Đức). */
export const AGENT_STRAAL = 0.3;
export const AGENT_STRAAL_SCOOTER = 0.5;
/** Uit het zicht gaat hij naar waar hij Đức het laatst zag; daar kijkt hij rond (rad/s, voorstel). */
export const ZOEK_DRAAI = 1.6;
/** Na het opgeven hijgt hij eerst uit (handen op de knieën), dan loopt hij terug (s, voorstel). */
export const UITHIJGEN_S = 2.5;
/** Komt hij niet bij zijn post (iets staat in de weg), dan staat hij er na zoveel seconden gewoon weer (voorstel). */
export const TERUG_HOOGSTENS_S = 40;
/** Stapgrootte bij het nagaan of de rechte weg vrij is (m). */
const KOERS_STAP = 0.5;

/** `controle`: een controlepost die een missie neerzet (16.1); staat als de verkeersagent, met de stok. */
export type AgentRol = 'verkeer' | 'voet' | 'patrouille' | 'brug' | 'ronde' | 'controle';

/** Een post: waar en wanneer een agent staat of loopt. Positie langs de straat (s, d). */
export type Post = {
  id: string;
  rol: AgentRol;
  /** Vaste plek (verkeer, brug) of begin van de route. */
  s: number;
  d: number;
  /** Lopend: tot waar langs de straat (heen en weer). */
  s1?: number;
  /** Uren: speelminuten sinds middernacht (na middernacht > 24 × 60). */
  van: number;
  tot: number;
  /** Alleen vanaf dit jubileumniveau. */
  jubileumVanaf?: number;
  /** Waar de dienstscooter staat (de achtervolging op wielen), of geen. */
  scooter?: { s: number; d: number };
  /** Voor de brug: een vaste wereldpositie en kijkrichting. */
  wereld?: { x: number; z: number; yaw: number };
  /** Patrouille van twee: de tweede loopt een stukje opzij. */
  naast?: number;
};

/** De posten van een plek (16.1). */
export function postenVoor(plek: Plek, street: Street): Post[] {
  const L = street.length;
  const stoep = street.halfRoad + street.def.sidewalkWidth / 2;
  if (plek === 'hangBac') {
    return [
      { id: 'kruispunt', rol: 'verkeer', s: OMKOOP_S, d: AGENT_D, van: 6 * 60, tot: 23 * 60, scooter: { s: OMKOOP_S + 3.5, d: AGENT_D + 0.6 } },
      { id: 'hangbac_voet', rol: 'voet', s: 30, s1: L - 30, d: stoep, van: 6 * 60, tot: 23 * 60 },
    ];
  }
  if (plek === 'meer') {
    const [bx, bz] = THE_HUC.a;
    const yaw = Math.atan2(THE_HUC.b[0] - bx, THE_HUC.b[1] - bz);
    return [
      { id: 'meer_a', rol: 'patrouille', s: 20, s1: L - 20, d: -stoep, van: 0, tot: 28 * 60, scooter: { s: street.project(bx, bz).s + 4, d: -(street.halfRoad - 0.6) } },
      { id: 'meer_b', rol: 'patrouille', s: 20, s1: L - 20, d: -stoep, van: 0, tot: 28 * 60, naast: 0.9 },
      { id: 'brug', rol: 'brug', s: street.project(bx, bz).s, d: -stoep, van: 0, tot: 28 * 60, jubileumVanaf: 3, wereld: { x: bx - Math.sin(yaw) * 2, z: bz - Math.cos(yaw) * 2, yaw: yaw + Math.PI } },
    ];
  }
  return [{ id: 'steeg_ronde', rol: 'ronde', s: 4, s1: L - 4, d: 0, van: RONDE_VAN, tot: RONDE_TOT + RONDE_DUUR }];
}

/** Begin van de avondronde in het steegje op deze speldag (seedbaar). */
export function rondeBegin(seed: number, speldag: number): number {
  const r = createRng(seed).fork(`agent:ronde:${speldag}`);
  return Math.round(RONDE_VAN + r.next() * (RONDE_TOT - RONDE_VAN));
}

/** Staat deze post nu bezet? `minuut` = speelminuten van de speldag. */
export function bezet(p: Post, minuut: number, jubileum: number, seed: number, speldag: number): boolean {
  if (p.jubileumVanaf !== undefined && jubileum < p.jubileumVanaf) return false;
  if (p.rol === 'ronde') {
    const b = rondeBegin(seed, speldag);
    return minuut >= b && minuut < b + RONDE_DUUR;
  }
  return minuut >= p.van && minuut < p.tot;
}

// ——— Wat Đức doet ———

/** Wat een straatagent kan merken (16.1, tabel "wat telt"). */
export type StraatDoen = {
  /** Een daad die voluit telt: een scooter nemen, iemand omverrijden (blijft DAAD_NAKLANK te zien). */
  daad?: boolean;
  gestolen?: boolean;
  tegenrichting?: boolean;
  rennen?: boolean;
  claxon?: boolean;
  stoep?: boolean;
  /** Lading van een missie (alleen bij een controlepost, stap 5). */
  lading?: boolean;
  massa?: boolean;
};

/** Hoe zwaar het telt (0–1) voor een agent met deze rol, op deze afstand. */
export function teltStraat(rol: AgentRol, d: StraatDoen, afstand: number, herkend: boolean): number {
  let f = 0;
  if (d.daad) f = 1;
  if (d.tegenrichting) f = Math.max(f, rol === 'verkeer' || rol === 'controle' ? 1 : 0.5);
  if (d.gestolen || d.rennen || d.stoep) f = Math.max(f, 0.5);
  if (d.claxon && afstand <= CLAXON_M) f = Math.max(f, 0.5);
  if (herkend && afstand <= HERKEND_LOPEN_M) f = Math.max(f, 0.5);
  return d.massa ? f * MASSA_FACTOR : f;
}

// ——— Het geheugen ———

/** Wat de stad onthoudt (in de save): herkend tot en met welke speldag, en aanhoudingen per speldag. */
export type AgentGeheugen = {
  herkendTot: Partial<Record<Plek, number>>;
  aanhoudingen: { dag: number; n: number };
  /** Đứcs eigen scooter staat op het bureau t/m speldag `tot`; daarna weer op (x, z). */
  beslag: { tot: number; x: number; z: number; yaw: number } | null;
  /** Op deze speldag wacht kapitein Bảo 's ochtends bij de bia hơi (twee aanhoudingen de dag ervoor). */
  bao: number | null;
};

export function nieuwGeheugen(): AgentGeheugen {
  return { herkendTot: {}, aanhoudingen: { dag: -1, n: 0 }, beslag: null, bao: null };
}

export const speldagVan = (maand: number, dag: number) => maand * 3 + dag;

export function herkend(g: AgentGeheugen, plek: Plek, speldag: number): boolean {
  const t = g.herkendTot[plek];
  return t !== undefined && speldag <= t;
}

/** Na een ontsnapping: alle agenten op die plek herkennen Đức drie speldagen lang (vandaag meegeteld). */
export function onthoud(g: AgentGeheugen, plek: Plek, speldag: number) {
  g.herkendTot[plek] = speldag + HERKEND_DAGEN - 1;
}

/** Een aanhouding telt mee; geeft het aantal van vandaag (2 = de volgende ochtend staat Bảo er). */
export function telAanhouding(g: AgentGeheugen, speldag: number): number {
  if (g.aanhoudingen.dag !== speldag) g.aanhoudingen = { dag: speldag, n: 0 };
  g.aanhoudingen.n += 1;
  return g.aanhoudingen.n;
}

export function leesGeheugen(x: unknown): AgentGeheugen {
  const g = nieuwGeheugen();
  if (!x || typeof x !== 'object') return g;
  const o = x as Partial<AgentGeheugen>;
  if (o.herkendTot && typeof o.herkendTot === 'object')
    for (const k of ['hangBac', 'spoorsteeg', 'meer'] as Plek[]) {
      const v = (o.herkendTot as Record<string, unknown>)[k];
      if (typeof v === 'number' && Number.isFinite(v)) g.herkendTot[k] = v;
    }
  const a = o.aanhoudingen;
  if (a && typeof a.dag === 'number' && typeof a.n === 'number') g.aanhoudingen = { dag: a.dag, n: a.n };
  const b = o.beslag;
  if (b && [b.tot, b.x, b.z, b.yaw].every((v) => typeof v === 'number' && Number.isFinite(v))) g.beslag = { tot: b.tot, x: b.x, z: b.z, yaw: b.yaw };
  if (typeof o.bao === 'number' && Number.isFinite(o.bao)) g.bao = o.bao;
  return g;
}

// ——— Een agent in de wereld ———

export type AgentStand = 'rustig' | 'argwanend' | 'fluit' | 'achtervolging' | 'aangehouden' | 'opgegeven';

export type Agent = {
  post: Post;
  x: number;
  z: number;
  yaw: number;
  /** Positie langs de route (lopende rollen) en looprichting (+1/−1). */
  s: number;
  richting: 1 | -1;
  merken: number;
  stand: AgentStand;
  /** Seconden in deze stand. */
  t: number;
  /** Op de dienstscooter (tijdens een achtervolging). */
  opScooter: boolean;
  /** Seconden dat hij Đức niet zag tijdens de achtervolging. */
  zietNiet: number;
  /** Tijd sinds het begin, voor het zwaaien van de verkeersagent. */
  klok: number;
  /** Waar hij Đức het laatst zag (of waar het fluitje klonk); daar gaat hij heen als hij hem kwijt is. */
  laatst: { x: number; z: number } | null;
};

/** Waar een post begint, in de wereld. */
export function postPlek(p: Post, street: Street): { x: number; z: number; yaw: number } {
  if (p.wereld) return { ...p.wereld };
  const [x, z] = street.pointAt(p.s, p.d + (p.naast ?? 0));
  const f = street.frameAt(p.s);
  // De verkeersagent kijkt dwars over de straat naar het kruispunt; lopers in hun looprichting
  const yaw = p.rol === 'verkeer' || p.rol === 'controle' ? Math.atan2(-f.nx * Math.sign(p.d), -f.nz * Math.sign(p.d)) : Math.atan2(f.tx, f.tz);
  return { x, z, yaw };
}

export function nieuweAgent(p: Post, street: Street): Agent {
  const w = postPlek(p, street);
  return { post: p, ...w, s: p.s, richting: 1, merken: 0, stand: 'rustig', t: 0, opScooter: false, zietNiet: 0, klok: 0, laatst: null };
}

/** De kegel van de agent nu, als kijker uit hoofdstuk 10. */
export function alsKijker(a: Agent): Kijker {
  return { soort: 'agent', x: a.x, z: a.z, yaw: a.yaw, ...STRAAT_KEGEL };
}

/** Wat de agent nu met Đức doet, voor de spellus. */
export type AgentGebeurtenis = 'argwanend' | 'fluit' | 'aangehouden' | 'opgegeven';

export type DucNu = { x: number; z: number; rijdt: boolean; doen: StraatDoen };

export type Omstandigheden = {
  regen: number;
  donker: number;
  licht?: number;
  herkend: boolean;
  vrij: Vrij;
  /** Botsing (gevels, obstakels, verkeer): van (x, z) naar (nx, nz) met straal r; waar hij uitkomt. Zonder: recht door. */
  beweeg?: (x: number, z: number, nx: number, nz: number, r: number) => { x: number; z: number };
  /** Snelheidsfactor hier (0–1): drukte te voet, verkeer op de scooter. Zonder: 1. */
  traag?: (x: number, z: number, opScooter: boolean) => number;
};

function zet(a: Agent, s: AgentStand) {
  a.stand = s;
  a.t = 0;
}

/** Laat een agent (die het fluitje hoorde) meedoen aan de achtervolging; hij komt af op `waar` (Đức bij het fluiten). */
export function hoortFluit(a: Agent, waar?: { x: number; z: number }) {
  if (a.stand === 'rustig' || a.stand === 'argwanend') {
    a.merken = 1;
    a.laatst = waar ? { ...waar } : null;
    zet(a, 'achtervolging');
  }
}

/** Na de aanhouding (stap 4: het gesprek is voorbij): terug naar de post. */
export function laatGaan(a: Agent) {
  a.merken = 0;
  a.opScooter = false;
  a.laatst = null;
  zet(a, 'opgegeven');
}

/**
 * Beweeg naar (tx, tz) met hooguit `v·dt`, langs gevels en obstakels (`o.beweeg`); geeft de afstand
 * die overblijft.
 */
function naar(a: Agent, tx: number, tz: number, v: number, dt: number, o?: Omstandigheden): number {
  const dx = tx - a.x, dz = tz - a.z;
  const l = Math.hypot(dx, dz);
  if (l < 1e-6) return 0;
  const stap = Math.min(l, v * dt);
  const nx = a.x + (dx / l) * stap, nz = a.z + (dz / l) * stap;
  const p = o?.beweeg ? o.beweeg(a.x, a.z, nx, nz, a.opScooter ? AGENT_STRAAL_SCOOTER : AGENT_STRAAL) : { x: nx, z: nz };
  a.x = p.x;
  a.z = p.z;
  a.yaw = Math.atan2(dx, dz);
  return Math.hypot(tx - a.x, tz - a.z);
}

/** Is de rechte weg van a naar b vrij (binnen de begaanbare straat)? */
function rechtVrij(ax: number, az: number, bx: number, bz: number, vrij: Vrij): boolean {
  const l = Math.hypot(bx - ax, bz - az);
  const n = Math.ceil(l / KOERS_STAP);
  for (let i = 1; i < n; i++) if (!vrij(ax + ((bx - ax) * i) / n, az + ((bz - az) * i) / n)) return false;
  return true;
}

/**
 * Waar hij nu heen loopt om bij (tx, tz) te komen. Is de rechte weg vrij, dan recht; anders eerst
 * langs de straat naar de monding van de zijstraat (of uit de zijstraat terug naar de straat).
 */
export function koers(a: { x: number; z: number }, tx: number, tz: number, street: Street, vrij: Vrij): { x: number; z: number } {
  if (rechtVrij(a.x, a.z, tx, tz, vrij)) return { x: tx, z: tz };
  const A = street.project(a.x, a.z), T = street.project(tx, tz);
  const F = street.frontage - 0.5;
  const binnen = (d: number) => Math.max(-F, Math.min(F, d));
  if (Math.abs(A.d) > F + 0.5) {
    // Eerst de zijstraat uit
    const [x, z] = street.pointAt(A.s, binnen(T.d));
    return { x, z };
  }
  if (Math.abs(T.d) > F + 0.5) {
    // Langs de straat tot de monding
    const [x, z] = street.pointAt(T.s, binnen(A.d));
    return { x, z };
  }
  return { x: tx, z: tz };
}

/**
 * Eén stap. Verandert `a`; geeft wat er gebeurde. De spellus doet de gevolgen: het fluitje laten
 * klinken en andere agenten binnen HOORT_M laten meedoen (`hoortFluit`), bij `aangehouden` het gesprek,
 * bij `opgegeven` na een achtervolging het geheugen (`onthoud`).
 */
export function stapAgent(a: Agent, street: Street, duc: DucNu, o: Omstandigheden, dt: number): AgentGebeurtenis[] {
  const uit: AgentGebeurtenis[] = [];
  a.t += dt;
  a.klok += dt;
  const afstand = Math.hypot(duc.x - a.x, duc.z - a.z);
  const naarDuc = Math.atan2(duc.x - a.x, duc.z - a.z);

  if (a.stand === 'rustig' || a.stand === 'argwanend') {
    // Merken (hoofdstuk 10 met de straatregels van 16.1)
    const bereik = bereikNu(STRAAT_KEGEL.bereik, { regen: o.regen, donker: o.donker, licht: o.licht, argwanend: a.stand === 'argwanend' });
    const blik = zie(alsKijker(a), duc.x, duc.z, bereik, o.vrij);
    const f = blik.ziet ? teltStraat(a.post.rol, duc.doen, blik.afstand, o.herkend) : 0;
    const snel = o.herkend ? HERKEND_FACTOR : 1;
    if (f > 0) a.merken = Math.min(1, a.merken + (blik.kwaliteit * f * snel * dt) / STRAAT_MERKEN_S);
    else a.merken = Math.max(0, a.merken - STRAAT_ZAKT_PER_S * dt);
    if (a.merken >= 1) {
      zet(a, 'fluit');
      uit.push('fluit');
    } else if (a.stand === 'rustig' && a.merken >= ARGWANEND_VANAF) {
      zet(a, 'argwanend');
      uit.push('argwanend');
    } else if (a.stand === 'argwanend' && a.merken < ARGWANEND_VANAF) zet(a, 'rustig');
  }

  switch (a.stand) {
    case 'rustig':
      rustigLopen(a, street, dt);
      break;
    case 'argwanend':
      // Hij stopt en draait zich naar Đức
      a.yaw = draai(a.yaw, naarDuc, dt);
      break;
    case 'fluit':
      a.yaw = draai(a.yaw, naarDuc, dt, 360);
      a.laatst = { x: duc.x, z: duc.z };
      if (a.t >= FLUIT_S) zet(a, 'achtervolging');
      break;
    case 'achtervolging': {
      // Rijdt Đức weg, dan pakt de agent zijn dienstscooter (als zijn post er een heeft)
      if (duc.rijdt && !a.opScooter && a.post.scooter && a.t >= OPSTAP_S) a.opScooter = true;
      const ziet = afstand <= ACHTERVOLG_ZICHT && zie({ soort: 'agent', x: a.x, z: a.z, yaw: naarDuc, hoek: 360, bereik: ACHTERVOLG_ZICHT }, duc.x, duc.z, ACHTERVOLG_ZICHT, o.vrij).ziet;
      a.zietNiet = ziet ? 0 : a.zietNiet + dt;
      // Hij jaagt op wat hij ziet; anders op de plek waar hij Đức het laatst zag (of het fluitje hoorde)
      if (ziet || !a.laatst) a.laatst = { x: duc.x, z: duc.z };
      const doel = a.laatst;
      const v = (a.opScooter ? OP_SCOOTER : TE_VOET) * (o.traag ? o.traag(a.x, a.z, a.opScooter) : 1);
      if (Math.hypot(doel.x - a.x, doel.z - a.z) > 0.2) {
        const k = koers(a, doel.x, doel.z, street, o.vrij);
        naar(a, k.x, k.z, v, dt, o);
      } else if (!ziet) a.yaw += ZOEK_DRAAI * dt; // kwijt: rondkijken
      if (Math.hypot(duc.x - a.x, duc.z - a.z) <= (a.opScooter ? INHAAL_SCOOTER : INHAAL_TE_VOET)) {
        zet(a, 'aangehouden');
        uit.push('aangehouden');
      } else if (a.t >= OPGEEF_NA || a.zietNiet >= UIT_ZICHT_S) {
        a.merken = 0;
        a.opScooter = false;
        a.laatst = null;
        zet(a, 'opgegeven');
        uit.push('opgegeven');
      }
      break;
    }
    case 'aangehouden':
      a.yaw = naarDuc;
      break;
    case 'opgegeven': {
      // Terug naar de post (of het dichtste punt van zijn route)
      if (a.t < UITHIJGEN_S) break;
      const doel = terugPunt(a, street);
      const k = koers(a, doel.x, doel.z, street, o.vrij);
      naar(a, k.x, k.z, TERUG_SNELHEID, dt, o);
      if (Math.hypot(doel.x - a.x, doel.z - a.z) < 0.3 || a.t > TERUG_HOOGSTENS_S) {
        a.x = doel.x;
        a.z = doel.z;
        a.s = doel.s;
        zet(a, 'rustig');
      }
      break;
    }
  }
  return uit;
}

function terugPunt(a: Agent, street: Street): { x: number; z: number; s: number } {
  const p = a.post;
  if (p.wereld || p.rol === 'verkeer' || p.rol === 'controle') {
    const w = postPlek(p, street);
    return { x: w.x, z: w.z, s: p.s };
  }
  const lo = Math.min(p.s, p.s1 ?? p.s), hi = Math.max(p.s, p.s1 ?? p.s);
  const s = Math.max(lo, Math.min(hi, street.project(a.x, a.z).s));
  const [x, z] = street.pointAt(s, p.d + (p.naast ?? 0));
  return { x, z, s };
}

function rustigLopen(a: Agent, street: Street, dt: number) {
  const p = a.post;
  if (p.rol === 'verkeer' || p.rol === 'controle' || p.wereld) {
    // Op zijn plek; de verkeersagent kijkt heen en weer over het kruispunt
    const w = postPlek(p, street);
    a.x = w.x;
    a.z = w.z;
    const zwaai = p.rol === 'verkeer' || p.rol === 'controle' ? Math.sin((a.klok * 2 * Math.PI) / ZWAAI_S) * ZWAAI : 0;
    a.yaw = draai(a.yaw, w.yaw + zwaai, dt);
    return;
  }
  const lo = Math.min(p.s, p.s1 ?? p.s), hi = Math.max(p.s, p.s1 ?? p.s);
  a.s += a.richting * PATROUILLE_SNELHEID * dt;
  if (a.s > hi) {
    a.s = hi;
    a.richting = -1;
  } else if (a.s < lo) {
    a.s = lo;
    a.richting = 1;
  }
  const [x, z] = street.pointAt(a.s, p.d + (p.naast ?? 0));
  const f = street.frameAt(a.s);
  a.x = x;
  a.z = z;
  a.yaw = draai(a.yaw, Math.atan2(f.tx * a.richting, f.tz * a.richting), dt);
}

/** Beginpositie van een patrouille van twee: samen, de tweede iets opzij (`naast`). */
export function zelfdeTempo(a: Agent, b: Agent) {
  b.s = a.s;
  b.richting = a.richting;
}

/** Hoek die de agent nu af moet leggen naar Đức (voor het lichaam: argwanend draait hij mee). */
export function kijktNaar(a: Agent, x: number, z: number): number {
  return Math.abs(hoekVerschil(Math.atan2(x - a.x, z - a.z), a.yaw));
}

/** Kleur van de kegel (16.2): rustig, argwanend, of rood bij fluiten, achtervolgen en aanhouden. */
export function kegelStand(a: Agent): 'rustig' | 'argwanend' | 'gezien' {
  if (a.stand === 'argwanend') return 'argwanend';
  if (a.stand === 'fluit' || a.stand === 'achtervolging' || a.stand === 'aangehouden') return 'gezien';
  return 'rustig';
}

/**
 * Het fluitje (16.2): het lange signaal (twee kort, een lang) als hij gaat fluiten, en één
 * korte stoot als hij Đức tijdens de achtervolging terugziet na `OPNIEUW_GEZIEN_S` uit het zicht.
 */
export function fluitMoment(voor: { stand: AgentStand; zietNiet: number }, a: Agent): 'signaal' | 'stoot' | null {
  if (a.stand === 'fluit' && voor.stand !== 'fluit') return 'signaal';
  if (a.stand === 'achtervolging' && voor.stand === 'achtervolging' && voor.zietNiet >= OPNIEUW_GEZIEN_S && a.zietNiet === 0) return 'stoot';
  return null;
}

// ——— De controlepost (16.1, stap 5) ———

/** Twee posten aan weerszijden van de rijweg op `s`, altijd bezet zolang de post er staat. */
export function controlePosten(street: Street, s: number): Post[] {
  const d = street.halfRoad + CONTROLE_D;
  return [
    { id: 'controle_a', rol: 'controle', s, d: -d, van: 0, tot: 48 * 60 },
    { id: 'controle_b', rol: 'controle', s, d, van: 0, tot: 48 * 60 },
  ];
}

/** Rijdt wie hier is langs de post op `s` (binnen de zone, op de straat)? */
export function langsDePost(street: Street, s: number, x: number, z: number): boolean {
  const p = street.project(x, z);
  return Math.abs(p.s - s) < CONTROLE_ZONE_S && Math.abs(p.d) <= street.frontage;
}

/** De regel van de post: rijdend, met lading, langs de post = aanhouden, ook zonder merken. */
export function postStopt(street: Street, s: number, duc: { x: number; z: number; rijdt: boolean }, lading: boolean): boolean {
  return duc.rijdt && lading && langsDePost(street, s, duc.x, duc.z);
}
