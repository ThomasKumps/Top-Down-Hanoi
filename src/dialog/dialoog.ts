import { useSyncExternalStore } from 'react';
import { game } from '../game/state';
import { buttons, joystick } from '../player/input';
import { bedBezig, beginSchudden, doeBedHandeling, doeHandeling, handelingBezig, openBed, openTafel, openTempel, schuddenBezig, sluitTafel, tafelNu } from '../tafel/tafel';
import { Gesprek, type Keuze, type Melding, type Regel, type Stap, type TafelActie } from './reader';
import { maakStory, spelWereld } from './story';
import { noteer } from '../missie/spel';
import { kies as kiesMissie } from '../missie/model';

/**
 * Het lopende gesprek (7.1), buiten React. Eén verhaalstand voor het hele spel. Het tekstvak
 * (ui/Dialoog.tsx) leest dit met `useDialoog` en roept `verder` en `kies` aan.
 *
 * Na elke regel leest de status één stap vooruit: zo verschijnen keuzes zodra de laatste zin
 * er staat, zonder extra tik (7.1).
 *
 * Acties aan tafel (8.1) spelen vóór de tekst van hun regel: zolang ze lopen is `bezig` waar en
 * wacht het tekstvak. Een regel zonder tekst (`stil`) gaat daarna vanzelf verder.
 */
export type DialoogToestand = {
  actief: boolean;
  knoop: string;
  regel: Regel | null;
  /** Keuzes bij de huidige regel (te tonen zodra die volledig staat), of null. */
  keuzes: { lijst: Keuze[]; tijd: number | null } | null;
  /** Een handeling of overgang aan tafel loopt; de tekst wacht. */
  bezig: boolean;
  /** Telt elke nieuwe regel of keuzeset, zodat het tekstvak weet wanneer het opnieuw begint. */
  teller: number;
};

const LEEG: DialoogToestand = { actief: false, knoop: '', regel: null, keuzes: null, bezig: false, teller: 0 };
/** Hoe vaak (ms) het gesprek kijkt of de handelingen klaar zijn. */
const WACHT_MS = 50;
let wachtTimer: ReturnType<typeof setTimeout> | undefined;
let toestand = LEEG;
let gesprek: Gesprek | null = null;
let vooruit: Stap | null = null;
let story: ReturnType<typeof maakStory> | null = null;
let jubileumBron = () => 0;
const luisteraars = new Set<() => void>();
/** Alle meldingen van de lezer (testpaneel; stap 6 maakt er tests van). */
export const meldingen: Melding[] = [];

function zet(t: Partial<DialoogToestand>) {
  toestand = { ...toestand, ...t };
  for (const f of luisteraars) f();
}

/** App geeft door welk jubileumniveau geldt (dat hangt af van de instellingen). */
export function zetJubileumBron(f: () => number) {
  jubileumBron = f;
}

/** Het jubileumniveau dat nu geldt (ook voor de agenten aan het meer, 16.1). */
export function jubileumNu(): number {
  return jubileumBron();
}

function verhaal() {
  story ??= maakStory(spelWereld(game, () => jubileumBron()));
  return story;
}

function lees(): Stap {
  const s = gesprek!.volgende();
  for (const m of gesprek!.meldingen.splice(0)) {
    meldingen.push(m);
    console.warn(`[ink] ${m.knoop}: ${m.tekst}`);
  }
  return s;
}

/** Zet de acties in gang. Geeft terug of er iets loopt waarop de tekst moet wachten. */
function voerUit(acties: readonly TafelActie[]): boolean {
  let iets = false;
  for (const a of acties) {
    if (a.soort === 'tafel') openTafel(a.plek, a.gastheer);
    else if (a.soort === 'tafel-uit') sluitTafel();
    else if (a.soort === 'tempel') openTempel(a.vraag);
    else if (a.soort === 'bed') openBed(a.plek);
    else if (a.soort === 'boek' || a.soort === 'arts' || a.soort === 'bed-envelop') doeBedHandeling(a);
    else if (a.soort === 'schud') beginSchudden();
    else if (tafelNu().open) doeHandeling(a);
    else {
      console.warn(`[ink] ${toestand.knoop}: ${a.soort} zonder tafelbeeld`);
      continue;
    }
    iets = true;
  }
  return iets;
}

/** Klaar als er geen handeling meer loopt en het beeld niet in een overgang zit. */
function tafelRustig() {
  return !handelingBezig() && !schuddenBezig() && !bedBezig() && !tafelNu().zwart;
}

/** Wacht tot de tafel rustig is; dan de tekst, of bij een stille regel meteen verder. */
function wacht() {
  clearTimeout(wachtTimer);
  wachtTimer = setTimeout(() => {
    if (!toestand.actief) return;
    if (!tafelRustig()) return wacht();
    zet({ bezig: false });
    if (toestand.regel?.soort === 'stil' && !toestand.keuzes) verder();
  }, WACHT_MS);
}

/** Toont stap `s` en leest na een regel één stap vooruit. */
function toon(s: Stap) {
  if (s.soort === 'einde') return sluit();
  if (s.soort === 'keuzes') {
    vooruit = null;
    return zet({ keuzes: { lijst: s.keuzes, tijd: s.tijd }, teller: toestand.teller + 1 });
  }
  const bezig = voerUit(s.regel.acties ?? []);
  // Hoofdstuk 11: `# notitie: tekst` schrijft in het notitieboek
  if (s.regel.tags.notitie) noteer(game, s.regel.tags.notitie);
  // `# keuze: waarde` bepaalt de opstelling van een latere missiestap (bún chả: bia, binnen, toilet)
  if (s.regel.tags.keuze) kiesMissie(game.missies, s.regel.tags.keuze);
  const na = lees();
  vooruit = na.soort === 'keuzes' ? null : na;
  zet({
    regel: s.regel,
    keuzes: na.soort === 'keuzes' ? { lijst: na.keuzes, tijd: na.tijd } : null,
    bezig,
    teller: toestand.teller + 1,
  });
  if (bezig) wacht();
  else if (s.regel.soort === 'stil' && !toestand.keuzes) verder();
}

export function startGesprek(knoop: string) {
  try {
    gesprek = new Gesprek(verhaal(), knoop);
  } catch (e) {
    console.warn(`[ink] ${knoop}: ${String(e)}`);
    return;
  }
  joystick.x = joystick.y = 0;
  buttons.action = buttons.horn = buttons.run = false;
  zet({ ...LEEG, actief: true, knoop, teller: toestand.teller + 1 });
  toon(lees());
}

/** Naar de volgende regel (tikken als de zin volledig staat). Niets bij openstaande keuzes. */
export function verder() {
  if (!toestand.actief || toestand.keuzes || toestand.bezig) return;
  if (!vooruit) return sluit();
  const s = vooruit;
  vooruit = null;
  toon(s);
}

export function kies(i: number) {
  if (!gesprek || !toestand.keuzes || toestand.bezig || i < 0 || i >= toestand.keuzes.lijst.length) return;
  gesprek.kies(i);
  zet({ keuzes: null });
  toon(lees());
}

/** De knoop van het laatst gesloten gesprek, tot het spel hem leest (missiestappen, hoofdstuk 11). */
let uitKnoop: string | null = null;
export function neemKnoopUit(): string | null {
  const k = uitKnoop;
  uitKnoop = null;
  return k;
}

export function sluit() {
  if (toestand.actief && toestand.knoop) uitKnoop = toestand.knoop;
  gesprek = null;
  vooruit = null;
  clearTimeout(wachtTimer);
  // Een gesprek laat de speler nooit aan tafel achter
  if (tafelNu().open) sluitTafel();
  zet({ ...LEEG, teller: toestand.teller + 1 });
}

/** Testpaneel: een nieuw verhaal, zonder bezoektellers of eerdere keuzes. Sluit een lopend gesprek. */
export function herstelVerhaal() {
  sluit();
  story = null;
}

/** Een Ink-variabele lezen (testpaneel); undefined als het verhaal haar niet kent. */
export function inkVar(naam: string): unknown {
  const v = verhaal().variablesState;
  return v.GlobalVariableExistsWithName(naam) ? v.$(naam) : undefined;
}

/** Een Ink-variabele zetten (testpaneel: `opening_fooi`, 13.5 nr. 5); gaat mee in de verhaalstand. */
export function zetInkVar(naam: string, waarde: boolean | number | string) {
  const v = verhaal().variablesState;
  if (v.GlobalVariableExistsWithName(naam)) v.$(naam, waarde);
}

/** De verhaalstand (variabelen, bezoektellers) als JSON, om te bewaren; null als er nog geen is. */
export function verhaalStand(): string | null {
  return story ? story.state.ToJson() : null;
}

/** Een bewaarde verhaalstand terugzetten. Past ze niet (Ink veranderd), dan een nieuw verhaal. */
export function laadVerhaal(json: string | undefined) {
  sluit();
  story = null;
  if (!json) return;
  try {
    verhaal().state.LoadJson(json);
  } catch (e) {
    console.warn(`[ink] bewaarde verhaalstand past niet: ${String(e)}`);
    story = null;
  }
}

export function dialoogNu(): DialoogToestand {
  return toestand;
}

export function useDialoog(): DialoogToestand {
  return useSyncExternalStore(
    (f) => {
      luisteraars.add(f);
      return () => luisteraars.delete(f);
    },
    () => toestand,
  );
}
