/**
 * Het missiemodel (hoofdstuk 11, beslist 11 dec. 2026). Puur: geen React, geen three, geen Ink.
 * Een missie is een gegevensblok (`MissieDef`) met stappen; haar stand staat in `Missies`.
 * Levensloop: verborgen → aangeboden → bezig → gelukt of mislukt. Er loopt hooguit één missie.
 * Het model verandert nooit een meter: dat doet Ink (hoofdstuk 9).
 */

/** Soorten uit de verhaalbijbel. */
export type MissieSoort = 'kern' | 'kernmoment' | 'oudeGarde' | 'nieuwGeld' | 'toerist' | 'ziekenhuis';

/** Gebeurtenissen uit hoofdstuk 10 die een Ink-knoop kunnen starten. */
/** `aangehouden` (16.1): een straatagent of de controlepost hield Đức aan; de knoop vervangt dan agent_aanhouding. */
export type MissieGebeurtenis = 'argwanend' | 'gezien' | 'kwijt' | 'aangekomen' | 'rusteloos' | 'volgen' | 'aangehouden';

/** Wie er in een stap kijkt (hoofdstuk 10): de wereldlaag zet ze neer. */
export type Opstelling = { id: string; soort: 'klant' | 'doelwit' | 'slachtoffer' | 'bewaker' | 'agent' | 'contact'; plek: string };

/** Eén stap van het verloop, met één ding dat hem afrondt (11.1). Plekken en personen zijn namen; de wereld kent hun ligging. */
export type Stap = (
  | { soort: 'ga'; plek: string }
  | { soort: 'praat'; knoop: string }
  | { soort: 'tafel'; knoop: string }
  | { soort: 'begeleid'; plek: string }
  | { soort: 'geef'; aan: string }
  | { soort: 'volg'; doel: string }
  | { soort: 'wacht'; uur: number }
) & {
  /** Kijkers in deze stap (hooguit 6). */
  kijkers?: Opstelling[];
  /** Welke Ink-knoop bij welke gebeurtenis hoort; wat niet genoemd wordt, doet niets. */
  bij?: Partial<Record<MissieGebeurtenis, string>>;
  /** Een controlepost (16.1) op deze plek: de agenten houden iedereen met lading aan die er langs rijdt. */
  post?: { plek: string };
  /** Đức heeft lading op zijn scooter (dozen) in deze stap. */
  lading?: boolean;
};

export type MissieDef = {
  id: string;
  /** 0 = mei … 5 = oktober. */
  maand: number;
  soort: MissieSoort;
  /** Titel in het notitieboek, Engels, in Đứcs woorden. */
  titel: string;
  /** Uren (0–28, zoals de klok) waarin ze kan beginnen, en eventueel op welke speldagen (0–2); leeg = altijd. */
  venster?: { van: number; tot: number; dagen?: number[] };
  /** Vanzelf aangeboden bij het begin van de maand (de kernmissie); anders via Ink `bied`. */
  vanzelf?: boolean;
  /** Deze missies moeten eerst afgerond zijn. */
  na?: string[];
  /** Laatste speldag (0–2); standaard de laatste dag van de maand. */
  deadlineDag?: number;
  /** Waar ze begint (een plek in de wereld). */
  begin: string;
  stappen: Stap[];
  /** Een rustmissie (12.1, de toeristenklus): na de deadline verloopt ze stil, zonder mislukkingsknoop. */
  rust?: boolean;
  /** De Ink-knoop met de prijs als ze mislukt (deadline, of een gebeurtenis die mislukt() aanroept). Niet bij `verplicht`. */
  mislukt?: string;
  /**
   * Verplicht (13.1, het ziekenhuisbezoek): mislukt nooit en heeft geen beginpunt in de wereld. Đức gaat
   * op de laatste speldag zelf (notitieboek, *Visit Ba*); anders begint ze vanzelf aan het einde van die dag.
   */
  verplicht?: boolean;
};

export type MissieStand = 'verborgen' | 'aangeboden' | 'bezig' | 'gelukt' | 'mislukt';

export type Missies = {
  stand: Record<string, MissieStand>;
  /** Welke stap de lopende missie doet. */
  stap: number;
  lopend: string | null;
  /** Een keuze in Ink die de opstelling van een latere stap bepaalt (`# keuze: bia`); per lopende missie. */
  keuze: string | null;
};

/** Afronden van een stap (11.5, beslist). */
export const GA_AFSTAND = 3;
export const BEGELEID_AFSTAND = 4;
/** Laatste speldag van een maand (hoofdstuk 5: 3 dagen). */
export const LAATSTE_DAG = 2;

export function nieuweMissies(defs: readonly MissieDef[]): Missies {
  const stand: Record<string, MissieStand> = {};
  for (const d of defs) stand[d.id] = 'verborgen';
  return { stand, stap: 0, lopend: null, keuze: null };
}

export function zoek(defs: readonly MissieDef[], id: string): MissieDef {
  const d = defs.find((m) => m.id === id);
  if (!d) throw new Error(`onbekende missie "${id}" (bekend: ${defs.map((m) => m.id).join(', ')})`);
  return d;
}

export const afgerond = (s: MissieStand | undefined) => s === 'gelukt' || s === 'mislukt';

/** Begin van een maand: de missies met `vanzelf` worden aangeboden. */
export function maandBegin(st: Missies, defs: readonly MissieDef[], maand: number) {
  for (const d of defs) if (d.maand === maand && d.vanzelf && st.stand[d.id] === 'verborgen') st.stand[d.id] = 'aangeboden';
}

/** Ink `bied(id)`: iemand geeft de opdracht. Een missie die al verder is, blijft wat ze is. */
export function bied(st: Missies, defs: readonly MissieDef[], id: string) {
  zoek(defs, id);
  if (st.stand[id] === 'verborgen') st.stand[id] = 'aangeboden';
}

/** Ligt het uur (en de speldag, als die gegeven is) in het venster? */
export function inVenster(d: MissieDef, uur: number, dag?: number): boolean {
  const v = d.venster;
  if (!v) return true;
  if (v.dagen && dag !== undefined && !v.dagen.includes(dag)) return false;
  return uur >= v.van && uur < v.tot;
}

/** Wat het notitieboek over een aangeboden missie zegt als ze nu niet kan (en anders null). */
export function waaromNiet(st: Missies, defs: readonly MissieDef[], d: MissieDef, uur: number, dag?: number): null | 'bezig' | 'eerst' | 'later' | 'niet' {
  if (st.stand[d.id] !== 'aangeboden') return 'niet';
  if (st.lopend) return 'bezig';
  if ((d.na ?? []).some((id) => !afgerond(st.stand[zoek(defs, id).id]))) return 'eerst';
  if (!inVenster(d, uur, dag)) return 'later';
  return null;
}

export function kanStarten(st: Missies, defs: readonly MissieDef[], id: string, uur: number, dag?: number): boolean {
  return waaromNiet(st, defs, zoek(defs, id), uur, dag) === null;
}

/**
 * Een verplichte missie begint (13.1): zonder venster, `na` of beginpunt. Een andere lopende missie
 * houdt haar tegen (die moet eerst af); de deadline heeft die aan het einde van de dag al afgerond.
 */
export function startVerplicht(st: Missies, defs: readonly MissieDef[], id: string): boolean {
  const d = zoek(defs, id);
  if (!d.verplicht || st.lopend || afgerond(st.stand[id])) return false;
  st.stand[id] = 'bezig';
  st.lopend = id;
  st.stap = 0;
  st.keuze = null;
  return true;
}

/** De verplichte missie (het ziekenhuisbezoek) van een maand, of null. */
export function verplichteVan(defs: readonly MissieDef[], maand: number): MissieDef | null {
  return defs.find((d) => d.verplicht && d.maand === maand) ?? null;
}

/** De missie begint (Đức is bij het beginpunt in het venster). */
export function start(st: Missies, defs: readonly MissieDef[], id: string, uur: number, dag?: number): boolean {
  if (!kanStarten(st, defs, id, uur, dag)) return false;
  st.stand[id] = 'bezig';
  st.lopend = id;
  st.stap = 0;
  st.keuze = null;
  return true;
}

/** De lopende missie en haar stap, of null. */
export function lopend(st: Missies, defs: readonly MissieDef[]): { def: MissieDef; stap: Stap; index: number } | null {
  if (!st.lopend) return null;
  const def = zoek(defs, st.lopend);
  return { def, stap: def.stappen[st.stap], index: st.stap };
}

/** Wat de wereld nu ziet, om te beslissen of een stap af is. */
export type Waarneming = {
  duc: { x: number; z: number };
  /** Midden van de klanten van deze missie, als ze er zijn. */
  klanten?: { x: number; z: number } | null;
  /** Ligging van een plek op naam. */
  plek: (naam: string) => { x: number; z: number } | undefined;
  uur: number;
  /** Deze Ink-knoop is net uit. */
  knoopUit?: string | null;
  /** De overdracht aan deze persoon is net klaar. */
  gegevenAan?: string | null;
  /** Het doelwit met deze naam is aangekomen. */
  aangekomen?: string | null;
};

const dicht = (a: { x: number; z: number } | null | undefined, b: { x: number; z: number } | undefined, r: number) =>
  !!a && !!b && Math.hypot(a.x - b.x, a.z - b.z) <= r;

/** Is deze stap af? */
export function stapKlaar(s: Stap, w: Waarneming): boolean {
  switch (s.soort) {
    case 'ga':
      return dicht(w.duc, w.plek(s.plek), GA_AFSTAND);
    case 'begeleid':
      return dicht(w.klanten, w.plek(s.plek), BEGELEID_AFSTAND);
    case 'praat':
    case 'tafel':
      return w.knoopUit === s.knoop;
    case 'geef':
      return w.gegevenAan === s.aan;
    case 'volg':
      return w.aangekomen === s.doel;
    case 'wacht':
      return w.uur >= s.uur;
  }
}

/**
 * Eén stap van het model: is de lopende stap af, dan de volgende; na de laatste is de missie
 * gelukt. Geeft wat er gebeurde (voor de wereld: kijkers neerzetten, een knoop starten).
 */
export function stapMissie(st: Missies, defs: readonly MissieDef[], w: Waarneming): null | { verder: number } | { gelukt: string } {
  const l = lopend(st, defs);
  if (!l || !stapKlaar(l.stap, w)) return null;
  st.stap++;
  if (st.stap < l.def.stappen.length) return { verder: st.stap };
  rond(st, 'gelukt');
  return { gelukt: l.def.id };
}

/** De Ink-knoop voor een gebeurtenis in de lopende stap, of null. */
export function knoopBij(st: Missies, defs: readonly MissieDef[], g: MissieGebeurtenis): string | null {
  return lopend(st, defs)?.stap.bij?.[g] ?? null;
}

/** Ink `gelukt()` / `mislukt()`: de lopende missie is afgerond. */
export function rond(st: Missies, uitkomst: 'gelukt' | 'mislukt') {
  if (!st.lopend) return;
  st.stand[st.lopend] = uitkomst;
  st.lopend = null;
  st.stap = 0;
  st.keuze = null;
}

/** Ink-tag `# keuze: waarde` tijdens de lopende missie (zonder missie: niets). */
export function kies(st: Missies, waarde: string) {
  if (st.lopend) st.keuze = waarde.trim() || null;
}

/**
 * De deadline (11.1): wat in deze maand na de deadlinedag nog aangeboden of bezig is, mislukt.
 * `dag` is de dag die nu voorbij is. Geeft de mislukkingsknopen om af te spelen, in volgorde.
 */
export function deadline(st: Missies, defs: readonly MissieDef[], maand: number, dag: number): string[] {
  const knopen: string[] = [];
  for (const d of defs) {
    if (d.maand !== maand) continue;
    const s = st.stand[d.id];
    if (d.verplicht) continue;
    if ((s === 'aangeboden' || s === 'bezig') && dag >= (d.deadlineDag ?? LAATSTE_DAG)) {
      if (st.lopend === d.id) rond(st, 'mislukt');
      else st.stand[d.id] = 'mislukt';
      if (!d.rust && d.mislukt) knopen.push(d.mislukt);
    }
  }
  return knopen;
}

/** Controle van de gegevensblokken: id's uniek, `na` bestaat, stappen niet leeg, hooguit 6 kijkers. */
export function controleer(defs: readonly MissieDef[]): string[] {
  const fout: string[] = [];
  const ids = new Set<string>();
  for (const d of defs) {
    if (ids.has(d.id)) fout.push(`dubbele missie ${d.id}`);
    ids.add(d.id);
  }
  for (const d of defs) {
    if (!d.stappen.length) fout.push(`${d.id}: geen stappen`);
    if (!d.verplicht && !d.mislukt) fout.push(`${d.id}: geen mislukkingsknoop`);
    for (const n of d.na ?? []) if (!ids.has(n)) fout.push(`${d.id}: na onbekende missie ${n}`);
    d.stappen.forEach((s, i) => {
      if ((s.kijkers?.length ?? 0) > 6) fout.push(`${d.id} stap ${i + 1}: meer dan 6 kijkers`);
    });
    if (d.venster && !(d.venster.van < d.venster.tot)) fout.push(`${d.id}: leeg venster`);
    if (d.venster?.dagen?.some((x) => x < 0 || x > LAATSTE_DAG)) fout.push(`${d.id}: onbekende speldag`);
    if (d.venster?.dagen && Math.min(...d.venster.dagen) > (d.deadlineDag ?? LAATSTE_DAG)) fout.push(`${d.id}: venster na de deadline`);
  }
  return fout;
}

/** Alle Ink-knopen die een missie noemt (voor de controle van hoofdstuk 7). */
export function knopenVan(d: MissieDef): string[] {
  const k = new Set<string>(d.mislukt ? [d.mislukt] : []);
  for (const s of d.stappen) {
    if (s.soort === 'praat' || s.soort === 'tafel') k.add(s.knoop);
    for (const v of Object.values(s.bij ?? {})) if (v) k.add(v);
  }
  return [...k];
}

/** Lees een bewaarde stand terug (save); onbekende of foute waarden vallen terug op het begin. */
export function leesMissies(raw: unknown, defs: readonly MissieDef[]): Missies {
  const st = nieuweMissies(defs);
  if (!raw || typeof raw !== 'object') return st;
  const r = raw as Partial<Missies>;
  const geldig: MissieStand[] = ['verborgen', 'aangeboden', 'bezig', 'gelukt', 'mislukt'];
  for (const d of defs) {
    const s = r.stand?.[d.id];
    if (s && geldig.includes(s)) st.stand[d.id] = s;
  }
  const l = typeof r.lopend === 'string' && st.stand[r.lopend] === 'bezig' ? r.lopend : null;
  st.lopend = l;
  st.stap = l && typeof r.stap === 'number' ? Math.max(0, Math.min(zoek(defs, l).stappen.length - 1, Math.floor(r.stap))) : 0;
  st.keuze = l && typeof r.keuze === 'string' ? r.keuze : null;
  // Een missie die bezig was maar niet lopend is, kan niet: terug naar aangeboden
  for (const d of defs) if (st.stand[d.id] === 'bezig' && st.lopend !== d.id) st.stand[d.id] = 'aangeboden';
  return st;
}
