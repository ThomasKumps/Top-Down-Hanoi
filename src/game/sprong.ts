/**
 * Het sprongmenu (hoofdstuk 14): naar elk punt van het verhaal springen met de meters van een
 * route uit de balanstest. Puur: de profielen, de punten per maand en de stand die een sprong zet.
 * Het spel past een sprong toe na een herlaad (Game.tsx), in een eigen save (slot `sprong`).
 */
import balans from './balanstest.json';
import { betaalEnvelop, maandAfsluiting, nieuwVerloop, type Sporen } from './maand';
import { startMeters, verschuifMeter, type MeterNaam, type Meters } from './meters';
import type { GameState } from './state';
import { DAG_START } from './clock';
import { maandBegin, bied, nieuweMissies, type MissieDef } from '../missie/model';
import { MISSIES } from '../missie/missies';
import { nieuweMaandStand } from './maandSpel';

/** Code in de metersimulator → naam in het spel. */
const NAAM: Record<string, MeterNaam> = { Th: 'th', Ti: 'ti', Bu: 'bu', OG: 'og', NG: 'ng', Ag: 'ag', Geld: 'geld', Rep: 'rep' };

type Keuze = { k: string; e: Record<string, number>; flag: string | null; klus: 'og' | 'ng' | null; steal: boolean; escort: boolean };
type Route = { trace: { maand: string; keuzes: Keuze[] }[] };
const ROUTES = balans as unknown as Record<string, Route>;

export type ProfielId = 'start' | 'familie' | 'og' | 'ng' | 'dub';
/** De profielen (14.5 nr. 7): in het menu alleen de namen, nooit de getallen. */
export const PROFIELEN: { id: ProfielId; naam: string }[] = [
  { id: 'start', naam: 'Start values' },
  { id: 'familie', naam: 'Family first' },
  { id: 'og', naam: 'Old guard' },
  { id: 'ng', naam: "Bảo's man" },
  { id: 'dub', naam: 'Double game' },
];

/** Keuzes in de opening (Scène 1): mei-o1 (de fooi), mei-o2 (Bảo's envelop). */
const isOpening = (k: string) => /-o\d$/.test(k);

export type RouteStand = { meters: Meters; sporen: Sporen; betrapt: number; fooi: boolean };

/**
 * De stand van een route bij het begin van `maand` (0 = mei): de opening, en elke eerdere maand
 * helemaal (keuzes, envelop, maandafsluiting), zoals maand.test.ts de balanstest naspeelt.
 * Profiel `start`: de startwaarden, zonder opening (alleen voor mei).
 */
export function routeStand(profiel: ProfielId, maand: number): RouteStand {
  const meters = startMeters();
  const sporen: Sporen = {};
  if (profiel === 'start') return { meters, sporen, betrapt: 0, fooi: false };
  const route = ROUTES[profiel];
  let betrapt = 0;
  let fooi = false;
  const doe = (k: Keuze, v: ReturnType<typeof nieuwVerloop>) => {
    for (const [code, stap] of Object.entries(k.e)) verschuifMeter(meters, NAAM[code], stap);
    if (k.flag) sporen[k.flag] = true;
    if (k.steal) sporen.lading_gestolen = true;
    if (k.escort) sporen.escort = true;
    if (k.klus) {
      v.klussen[k.klus] = true;
      v.klussen.laatste = k.klus;
    }
  };
  // De opening gaat aan mei vooraf
  const opening = route.trace[0].keuzes.filter((k) => isOpening(k.k));
  for (const k of opening) {
    doe(k, nieuwVerloop());
    if (k.k.endsWith('-o1') && (k.e.Th ?? 0) > 0) fooi = true;
  }
  for (let i = 0; i < maand && i < route.trace.length; i++) {
    const v = nieuwVerloop();
    for (const k of route.trace[i].keuzes) if (!isOpening(k.k)) doe(k, v);
    betaalEnvelop(meters, i, sporen);
    betrapt = maandAfsluiting(meters, i, v, sporen, betrapt).betrapt;
  }
  return { meters, sporen, betrapt, fooi };
}

/** Testplekken (settings.plek) van de beginpunten die niet aan Hàng Bạc liggen. */
const PLEK_VAN_BEGIN: Record<string, 'meer'> = { meerhotel: 'meer', brug: 'meer', tempel: 'meer' };
/** Uren van de vaste punten (voorstel). */
export const LAATSTE_DAG_UUR = 9;
export const ZIEKENHUIS_UUR = 18;

export type SprongPunt = {
  id: string;
  maand: number;
  naam: string;
  soort: 'begin' | 'missie' | 'laatste' | 'ziekenhuis';
  missie?: string;
  dag: number;
  /** Speelminuten (zoals de klok). */
  minuut: number;
  /** Testplek (settings.plek). */
  plek: 'hangBac' | 'meer';
};

/**
 * De punten per maand (14.5 nr. 8): begin, elke missie (behalve de proef), de laatste dag en het
 * ziekenhuis; alleen maanden waarvoor missies gebouwd zijn.
 */
export function sprongPunten(defs: readonly MissieDef[] = MISSIES): SprongPunt[] {
  const uit: SprongPunt[] = [];
  const maanden = [...new Set(defs.filter((d) => d.id !== 'proef').map((d) => d.maand))].sort((a, b) => a - b);
  for (const m of maanden) {
    const van = defs.filter((d) => d.maand === m && d.id !== 'proef');
    uit.push({ id: `${m}:begin`, maand: m, naam: 'Start of month', soort: 'begin', dag: 0, minuut: DAG_START, plek: 'hangBac' });
    for (const d of van.filter((x) => !x.verplicht)) {
      const dag = d.venster?.dagen?.[0] ?? 0;
      const minuut = Math.max(DAG_START, (d.venster?.van ?? 9) * 60);
      uit.push({ id: `${m}:${d.id}`, maand: m, naam: d.titel, soort: 'missie', missie: d.id, dag, minuut, plek: PLEK_VAN_BEGIN[d.begin] ?? 'hangBac' });
    }
    uit.push({ id: `${m}:laatste`, maand: m, naam: 'Last day', soort: 'laatste', dag: 2, minuut: LAATSTE_DAG_UUR * 60, plek: 'hangBac' });
    if (van.some((d) => d.verplicht))
      uit.push({ id: `${m}:ziekenhuis`, maand: m, naam: 'The hospital', soort: 'ziekenhuis', dag: 2, minuut: ZIEKENHUIS_UUR * 60, plek: 'hangBac' });
  }
  return uit;
}

/**
 * Zet de spelstand voor een sprong (op een vers spel): klok, meters, maandstand, missies. Eerdere
 * maanden tellen als gespeeld (hun missies gelukt). De plek van Đức en het ziekenhuisbezoek zet Game.tsx.
 */
export function zetSprong(g: GameState, punt: SprongPunt, profiel: ProfielId, defs: readonly MissieDef[] = MISSIES) {
  const r = routeStand(profiel, punt.maand);
  g.clock = { maand: punt.maand, dag: punt.dag, minuut: punt.minuut };
  g.meters = r.meters;
  g.maandStand = nieuweMaandStand();
  g.maandStand.sporen = r.sporen;
  g.maandStand.betrapt = r.betrapt;
  g.maandStand.afgesloten = punt.maand;
  g.missies = nieuweMissies(defs);
  for (const d of defs) if (d.maand < punt.maand) g.missies.stand[d.id] = 'gelukt';
  maandBegin(g.missies, defs, punt.maand);
  if (punt.missie) {
    const d = defs.find((x) => x.id === punt.missie)!;
    for (const n of d.na ?? []) g.missies.stand[n] = 'gelukt';
    bied(g.missies, defs, d.id);
  }
  g.missieRij = [];
  g.notities = [];
  g.doel = null;
  return r;
}
