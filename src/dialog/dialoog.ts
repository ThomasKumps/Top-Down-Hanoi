import { useSyncExternalStore } from 'react';
import { game } from '../game/state';
import { buttons, joystick } from '../player/input';
import { Gesprek, type Melding, type Regel, type Stap } from './reader';
import { maakStory, spelWereld } from './story';

/**
 * Het lopende gesprek (7.1), buiten React. Eén verhaalstand voor het hele spel. Het tekstvak
 * (ui/Dialoog.tsx) leest dit met `useDialoog` en roept `verder` en `kies` aan.
 *
 * Na elke regel leest de status één stap vooruit: zo verschijnen keuzes zodra de laatste zin
 * er staat, zonder extra tik (7.1).
 */
export type DialoogToestand = {
  actief: boolean;
  knoop: string;
  regel: Regel | null;
  /** Keuzes bij de huidige regel (te tonen zodra die volledig staat), of null. */
  keuzes: { lijst: string[]; tijd: number | null } | null;
  /** Telt elke nieuwe regel of keuzeset, zodat het tekstvak weet wanneer het opnieuw begint. */
  teller: number;
};

const LEEG: DialoogToestand = { actief: false, knoop: '', regel: null, keuzes: null, teller: 0 };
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

/** Toont stap `s` en leest na een regel één stap vooruit. */
function toon(s: Stap) {
  if (s.soort === 'einde') return sluit();
  if (s.soort === 'keuzes') {
    vooruit = null;
    return zet({ keuzes: { lijst: s.keuzes, tijd: s.tijd }, teller: toestand.teller + 1 });
  }
  const na = lees();
  vooruit = na.soort === 'keuzes' ? null : na;
  zet({
    regel: s.regel,
    keuzes: na.soort === 'keuzes' ? { lijst: na.keuzes, tijd: na.tijd } : null,
    teller: toestand.teller + 1,
  });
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
  if (!toestand.actief || toestand.keuzes) return;
  if (!vooruit) return sluit();
  const s = vooruit;
  vooruit = null;
  toon(s);
}

export function kies(i: number) {
  if (!gesprek || !toestand.keuzes || i < 0 || i >= toestand.keuzes.lijst.length) return;
  gesprek.kies(i);
  zet({ keuzes: null });
  toon(lees());
}

export function sluit() {
  gesprek = null;
  vooruit = null;
  zet({ ...LEEG, teller: toestand.teller + 1 });
}

/** Testpaneel: een nieuw verhaal, zonder bezoektellers of eerdere keuzes. Sluit een lopend gesprek. */
export function herstelVerhaal() {
  sluit();
  story = null;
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
