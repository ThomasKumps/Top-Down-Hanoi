/**
 * Het missiemodel in het spel (hoofdstuk 11): de Ink-functies, gebeurtenissen die knopen starten,
 * en de wachtrij van knopen. Puur op `GameState` (geen React); Game.tsx roept dit elk frame aan.
 */
import type { GameState } from '../game/state';
import { MISSIES } from './missies';
import { DAGEN } from '../game/clock';
import { bied, deadline, GA_AFSTAND, leesMissies, knoopBij, LAATSTE_DAG, lopend, maandBegin, rond, start, stapMissie, waaromNiet, zoek, type MissieGebeurtenis, type Waarneming } from './model';

/** De functies die Ink krijgt (EXTERNAL bied, gelukt, mislukt, missie). Een onbekende id is een schrijffout. */
export function missieFuncties(g: GameState) {
  return {
    bied: (id: string) => bied(g.missies, MISSIES, id),
    gelukt: () => rond(g.missies, 'gelukt'),
    mislukt: () => rond(g.missies, 'mislukt'),
    missie: (id: string) => g.missies.stand[zoek(MISSIES, id).id],
  };
}

/** Zet de knoop van een praat- of tafelstap in de wachtrij (die stap begint met zijn gesprek). */
function begin(g: GameState) {
  const l = lopend(g.missies, MISSIES);
  if (l && (l.stap.soort === 'praat' || l.stap.soort === 'tafel')) g.missieRij.push(l.stap.knoop);
}

/** De missie begint (testpaneel nu; in stap 3 het beginpunt in de wereld). */
export function startMissie(g: GameState, id: string): boolean {
  const ok = start(g.missies, MISSIES, id, g.clock.minuut / 60, g.clock.dag);
  if (ok) begin(g);
  return ok;
}

/** Een gebeurtenis uit hoofdstuk 10: start de knoop die de lopende stap ervoor noemt. */
export function missieGebeurtenis(g: GameState, wat: MissieGebeurtenis) {
  const k = knoopBij(g.missies, MISSIES, wat);
  if (k && !g.missieRij.includes(k)) g.missieRij.push(k);
}

/** Elk frame: de maand (vanzelf aangeboden missies) en of de lopende stap af is. */
export function stapMissies(g: GameState, w: Omit<Waarneming, 'uur'>) {
  maandBegin(g.missies, MISSIES, g.clock.maand);
  const r = stapMissie(g.missies, MISSIES, { ...w, uur: g.clock.minuut / 60 });
  if (r && 'verder' in r) begin(g);
  return r;
}

/** De volgende knoop uit de wachtrij, als er geen gesprek loopt. */
export function volgendeKnoop(g: GameState): string | null {
  return g.missieRij.shift() ?? null;
}

type Plekken = Record<string, { x: number; z: number; naam: string }>;

/** Waar de lopende stap heen wijst (de lampion): ga/begeleid naar een plek, geef naar de persoon. */
export function stapDoel(g: GameState, plekken: Plekken): { x: number; z: number; naam: string } | null {
  const l = lopend(g.missies, MISSIES);
  if (!l) return null;
  const s = l.stap;
  if (s.soort === 'ga' || s.soort === 'begeleid') return plekken[s.plek] ?? null;
  if (s.soort === 'geef') {
    const wie = s.kijkers?.find((k) => k.id === s.aan);
    return wie ? (plekken[wie.plek] ?? null) : null;
  }
  return null;
}

/**
 * De lampion volgt de lopende stap (11.1): bij een nieuwe stap wijst hij naar haar doel. Een doel dat
 * de speler zelf aanduidde, blijft staan tot de missie er een nieuw zet. Na de missie verdwijnt het hare.
 */
export function volgLampion(g: GameState, plekken: Plekken) {
  const sleutel = g.missies.lopend ? `${g.missies.lopend}:${g.missies.stap}` : '';
  if (sleutel === g.missieDoelSleutel) return;
  g.missieDoelSleutel = sleutel;
  const d = stapDoel(g, plekken);
  if (d) g.doel = { x: d.x, z: d.z, naam: d.naam, missie: true };
  else if (g.doel?.missie) g.doel = null;
}

/** Staat Đức bij het beginpunt van een missie die kan beginnen? Dan begint ze. Geeft haar id. */
export function beginBij(g: GameState, plekken: Plekken, duc: { x: number; z: number }): string | null {
  if (g.missies.lopend) return null;
  for (const d of MISSIES) {
    const p = plekken[d.begin];
    if (!p || Math.hypot(p.x - duc.x, p.z - duc.z) > GA_AFSTAND) continue;
    if (startMissie(g, d.id)) return d.id;
  }
  return null;
}

/** Wat het notitieboek over een missie zegt (Engels, in Đứcs woorden). Null: niet tonen. */
export function notitieRegel(g: GameState, id: string): { titel: string; regel: string; klaar: boolean; begin: string } | null {
  const d = zoek(MISSIES, id);
  const s = g.missies.stand[id];
  if (d.maand !== g.clock.maand || s === 'verborgen') return null;
  const klaar = s === 'gelukt' || s === 'mislukt';
  const dag = DAGEN[d.deadlineDag ?? LAATSTE_DAG];
  let regel = `Before ${dag} ends.`;
  if (s === 'bezig') regel = 'Now.';
  else if (!klaar) {
    const w = waaromNiet(g.missies, MISSIES, d, g.clock.minuut / 60, g.clock.dag);
    if (w === 'later' && d.venster) {
      const van = `${String(d.venster.van % 24).padStart(2, '0')}:00`;
      const dagen = d.venster.dagen?.filter((x) => x >= g.clock.dag).map((x) => DAGEN[x]);
      regel = dagen?.length ? `${dagen.join(' or ')}, from ${van}. ${regel}` : `From ${van}. ${regel}`;
    }
    if (w === 'eerst') regel = `Later. ${regel}`;
  }
  return { titel: d.titel, regel: klaar ? '' : regel, klaar, begin: d.begin };
}

/** Ink `# notitie: tekst` (11.1): afspraken en schulden in het notitieboek; de laatste 12. */
export const NOTITIES_MAX = 12;
export function noteer(g: GameState, tekst: string) {
  const t = tekst.trim();
  if (!t || g.notities.some((n) => n.tekst === t)) return;
  g.notities.push({ maand: g.clock.maand, tekst: t });
  if (g.notities.length > NOTITIES_MAX) g.notities.splice(0, g.notities.length - NOTITIES_MAX);
}

/**
 * Een speldag is voorbij (11.1): wat in die maand zijn deadline haalde, mislukt. De mislukkingsknopen
 * gaan in de wachtrij; ze spelen vóór de maandafsluiting (maandSpel.ts wacht erop). Geeft ze terug.
 */
export function dagVoorbij(g: GameState, maand: number, dag: number): string[] {
  const knopen = deadline(g.missies, MISSIES, maand, dag);
  for (const k of knopen) if (!g.missieRij.includes(k)) g.missieRij.push(k);
  return knopen;
}

/** Wat van de missies in de save gaat (11.1 Opslaan). */
export type MissieSave = { missies: unknown; notities: unknown; rij: unknown; maandWacht: unknown };

export function missieSave(g: GameState): MissieSave {
  return { missies: { ...g.missies, stand: { ...g.missies.stand } }, notities: g.notities.map((n) => ({ ...n })), rij: [...g.missieRij], maandWacht: g.maandWacht };
}

/**
 * Lees de missies uit een save. Een lopende missie begint opnieuw bij haar huidige stap (11.5): de
 * opstelling zet Game.tsx neer (nieuwe stapsleutel), en het gesprek van een praat- of tafelstap
 * staat weer in de rij. Wachtende knopen (bijvoorbeeld een mislukking voor de maandafsluiting) blijven.
 */
export function laadMissies(g: GameState, raw: Partial<MissieSave> | undefined) {
  g.missies = leesMissies(raw?.missies, MISSIES);
  const n = Array.isArray(raw?.notities) ? raw.notities : [];
  g.notities = n
    .filter((x): x is { maand: number; tekst: string } => !!x && typeof x.tekst === 'string' && typeof x.maand === 'number')
    .slice(-NOTITIES_MAX)
    .map((x) => ({ maand: x.maand, tekst: x.tekst }));
  const bekend = new Set(MISSIES.flatMap((d) => [d.mislukt, ...d.stappen.flatMap((st) => [...(st.soort === 'praat' || st.soort === 'tafel' ? [st.knoop] : []), ...Object.values(st.bij ?? {})])]));
  g.missieRij = (Array.isArray(raw?.rij) ? raw.rij : []).filter((k): k is string => typeof k === 'string' && bekend.has(k));
  g.maandWacht = typeof raw?.maandWacht === 'number' ? raw.maandWacht : null;
  g.missieDoelSleutel = '';
  const l = lopend(g.missies, MISSIES);
  if (l && (l.stap.soort === 'praat' || l.stap.soort === 'tafel') && !g.missieRij.includes(l.stap.knoop)) g.missieRij.unshift(l.stap.knoop);
}
