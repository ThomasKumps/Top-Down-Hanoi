import { useSyncExternalStore } from 'react';
import { game } from '../game/state';
import { buttons, joystick } from '../player/input';
import { schenkRegel, theetekens, verhoudingVan, type Theetekens } from './theetekens';
import { DUUR, naHandeling, type Handeling, type Tafelspel } from './handelingen';
import type { BedPlek, Voorwerp } from './sets';
import { isBedPlek, KANTOOR_PLEK } from './sets';
import { bedtekens, type Bedtekens } from './bedtekens';
import { bedDuur, naBedHandeling, nieuwBedSpel, type BedHandeling, type BedSpel } from './bedhandelingen';
import { waarde } from '../game/meters';
import { vraagNu, type Vraag } from '../lot/lot';
import { nieuwSchudden, stapSchudden, type SchudFase, type SchudKlank, type Schudden } from '../lot/schudden';

/**
 * Of het tafelbeeld open is (8.1), buiten React. `open` = de scène loopt (klok stil, Đức staat);
 * `toon` = wat getekend wordt (pas bij volledig zwart gewisseld); `zwart` = de overgang.
 */
export type TafelToestand = {
  open: boolean;
  toon: boolean;
  zwart: boolean;
  /** De theetafel (8.1), het tempelbeeld (12.1: altaar en koker) of het ziekenhuisbed (13.1). */
  set: 'tafel' | 'tempel' | 'bed';
  /** Tempelbeeld: de vraag van Đức, en het nummer van het gevallen stokje (in beeld, 12.2). */
  vraag: Vraag | null;
  stokje: number | null;
  /** Tempelbeeld: er wordt gewacht tot de speler schudt (de knop "Hold to shake" staat in beeld). */
  schudt: boolean;
  /** Tempelbeeld: het nummer staat even groot in beeld (daarna klein en grijs boven het versje). */
  groot: boolean;
  /** Plek (sleutelpand-id of vrije naam): bepaalt de wereld en dus hout en licht. Bij het bed: `gang` of `raam`. */
  plek: string;
  /** Personage-id van de gastheer. */
  gastheer: string;
};

/** Duur van het vervagen naar zwart, en terug (8.1, voorstel). */
export const OVERGANG_S = 0.4;

let toestand: TafelToestand = {
  open: false,
  toon: false,
  zwart: false,
  set: 'tafel',
  vraag: null,
  stokje: null,
  schudt: false,
  groot: false,
  plek: '',
  gastheer: '',
};
const luisteraars = new Set<() => void>();
let timer: ReturnType<typeof setTimeout> | undefined;

function zet(t: Partial<TafelToestand>) {
  toestand = { ...toestand, ...t };
  for (const f of luisteraars) f();
}

/** Vervaagt naar zwart, wisselt, en komt weer op. */
function wissel(na: Partial<TafelToestand>) {
  clearTimeout(timer);
  zet({ zwart: true });
  timer = setTimeout(() => {
    zet({ ...na, zwart: false });
  }, OVERGANG_S * 1000);
}

/**
 * Wat er op tafel ligt en welke handeling loopt. Veranderlijk, buiten React: Tafelbeeld.tsx leest
 * het elke frame en roept `stapHandelingen` aan.
 */
export const tafelSpel: {
  spel: Tafelspel;
  rij: Handeling[];
  nu: Handeling | null;
  /** Seconden sinds het begin van `nu`. */
  t: number;
  /** Hoe snel de handelingen lopen (1 = gewoon; 0 = stil, om een moment te bekijken in tests). */
  tempo: number;
  /** Alleen voor tests in de browser: een andere kijkhoek op de tafel (null = de gewone camera). */
  kijk: null | { positie: [number, number, number]; doel: [number, number, number] };
} = { spel: { kopjes: { duc: 0, gast: 0 }, envelop: 'weg' }, rij: [], nu: null, t: 0, tempo: 1, kijk: null };

/** De theetekens van de huidige gastheer (8.1): volgen zijn meter (9.1), ook terwijl de tafel open is. */
export function tekensNu(): Theetekens {
  return theetekens(verhoudingVan(toestand.gastheer, game));
}

/** Wat er op tafel ligt als alles in de rij gedaan is. */
function naRij(): Tafelspel {
  let spel = tafelSpel.spel;
  for (const h of [...(tafelSpel.nu ? [tafelSpel.nu] : []), ...tafelSpel.rij]) spel = naHandeling(spel, h);
  return spel;
}

/**
 * Zet een handeling in de rij; ze begint zodra de vorige klaar is. De gastheer voegt zijn
 * houding toe (theetekens: half vol, niet schenken, eerst voor Đức, bijschenken).
 */
export function doeHandeling(h: Handeling) {
  tafelSpel.rij.push(...schenkRegel(h, tekensNu(), naRij()));
}

/** Loopt er nog een handeling, of staat er een klaar? (Ink wacht hierop, stap 3.) */
export function handelingBezig(): boolean {
  return tafelSpel.nu !== null || tafelSpel.rij.length > 0;
}

/** Laat de tijd lopen. Geeft de handeling en de tijd vóór en na deze stap, voor de geluiden. */
export function stapHandelingen(dt: number): { h: Handeling; t0: number; t1: number } | null {
  const s = tafelSpel;
  if (!s.nu) {
    s.nu = s.rij.shift() ?? null;
    s.t = 0;
    if (!s.nu) return null;
  }
  const h = s.nu;
  const t0 = s.t;
  s.t += dt * s.tempo;
  if (s.t >= DUUR[h.soort]) {
    s.spel = naHandeling(s.spel, h);
    s.nu = null;
  }
  return { h, t0, t1: Math.min(s.t, DUUR[h.soort]) };
}

export function openTafel(plek: string, gastheer: string, spel: Partial<Tafelspel> = {}) {
  if (toestand.open) return;
  // In het kantoor heeft Bảo de envelop (15.1): ze ligt nog niet op tafel
  tafelSpel.spel = { kopjes: { duc: 0, gast: 0 }, envelop: plek === KANTOOR_PLEK ? 'weg' : 'duc', ...spel };
  tafelSpel.rij = [];
  tafelSpel.nu = null;
  joystick.x = joystick.y = 0;
  buttons.action = buttons.horn = buttons.run = false;
  zet({ open: true, set: 'tafel', vraag: null, stokje: null, schudt: false, groot: false, plek, gastheer });
  wissel({ toon: true });
}

/**
 * De tekens van het bed (13.1): Th zoals het was toen het bed in beeld kwam (`bedSpel.th`). Zo
 * springt Thanh niet midden in het bezoek naar een andere houding als de envelop Th verschuift; de
 * volgende maand ligt hij er anders bij. Het testpaneel zet `bedSpel.th` mee.
 */
export function bedTekensNu(): Bedtekens {
  return bedtekens(bedSpel.th, isBedPlek(toestand.plek) ? toestand.plek : 'gang');
}

/**
 * Het ziekenhuisbed (13.1): wat er op en rond het bed is en welke handeling loopt. Veranderlijk,
 * buiten React: Bedbeeld.tsx leest het elke frame en roept `stapBed` aan.
 */
export const bedSpel: { spel: BedSpel; rij: BedHandeling[]; nu: BedHandeling | null; t: number; th: number } = { spel: nieuwBedSpel(), rij: [], nu: null, t: 0, th: 6 };

/** Wat er aan het bed is als alles in de rij gedaan is. */
export function bedSpelNa(): BedSpel {
  let s = bedSpel.spel;
  for (const h of [...(bedSpel.nu ? [bedSpel.nu] : []), ...bedSpel.rij]) s = naBedHandeling(s, h);
  return s;
}

export function doeBedHandeling(h: BedHandeling) {
  bedSpel.rij.push(h);
}

export function bedBezig(): boolean {
  return bedSpel.nu !== null || bedSpel.rij.length > 0;
}

/** Laat de handelingen aan het bed lopen. Geeft de handeling en de tijd vóór en na deze stap (klanken). */
export function stapBed(dt: number): { h: BedHandeling; t0: number; t1: number; f: number } | null {
  const s = bedSpel;
  if (!s.nu) {
    s.nu = s.rij.shift() ?? null;
    s.t = 0;
    if (!s.nu) return null;
  }
  const h = s.nu;
  const duur = bedDuur(h);
  const t0 = s.t;
  s.t += dt * tafelSpel.tempo;
  const t1 = Math.min(s.t, duur);
  if (s.t >= duur) {
    s.spel = naBedHandeling(s.spel, h);
    s.nu = null;
  }
  return { h, t0, t1, f: duur > 0 ? t1 / duur : 1 };
}

/** Naar het ziekenhuisbed (13.1, `# bed: gang|raam`): de gastheer is Thanh. */
export function openBed(plek: BedPlek) {
  if (toestand.open) return;
  joystick.x = joystick.y = 0;
  buttons.action = buttons.horn = buttons.run = false;
  bedSpel.spel = nieuwBedSpel();
  bedSpel.rij = [];
  bedSpel.nu = null;
  bedSpel.th = waarde(game.meters, 'th');
  zet({ open: true, set: 'bed', vraag: null, stokje: null, schudt: false, groot: false, plek, gastheer: 'thanh' });
  wissel({ toon: true });
}

/**
 * Het tempelbeeld (12.1): veranderlijk, buiten React. `zaad` zet Game.tsx (de seed van de wereld);
 * `vast` = de speler houdt de knop vast (ui/TafelLaag.tsx, toetsen in ui/Dialoog.tsx).
 */
export const tempelSpel: { schud: Schudden | null; vast: boolean; zaad: number } = { schud: null, vast: false, zaad: 1 };

function zaadNu() {
  return { seed: tempelSpel.zaad, maand: game.clock.maand, dag: game.clock.dag };
}

/** Naar het tempelbeeld, met de vraag van Đức (`# tempel: vraag`). */
export function openTempel(vraag: Vraag, plek = 'ngocSon') {
  if (toestand.open) return;
  tempelSpel.schud = null;
  tempelSpel.vast = false;
  joystick.x = joystick.y = 0;
  buttons.action = buttons.horn = buttons.run = false;
  zet({ open: true, set: 'tempel', vraag, stokje: null, schudt: false, groot: false, plek, gastheer: '' });
  wissel({ toon: true });
}

/** `# schud`: de koker in Đứcs handen; de tekst wacht tot het stokje gevallen is. */
export function beginSchudden() {
  if (!toestand.open || toestand.set !== 'tempel' || !toestand.vraag) return;
  tempelSpel.schud = nieuwSchudden(zaadNu(), toestand.vraag);
  tempelSpel.vast = false;
  zet({ schudt: true, stokje: null });
}

/** Loopt het schudden nog (tot het nummer weer uit beeld is)? */
export function schuddenBezig(): boolean {
  const s = tempelSpel.schud;
  return !!s && s.fase !== 'klaar';
}

/** Laat het schudden lopen (Tempelbeeld.tsx, elke frame). Geeft de klanken van deze stap. */
export function stapTempel(dt: number): SchudKlank[] {
  const s = tempelSpel.schud;
  if (!s || s.fase === 'klaar') return [];
  const klanken = stapSchudden(s, tempelSpel.vast, dt, zaadNu());
  if (klanken.includes('val')) {
    // Đức heeft zijn vraag van vandaag gesteld (12.5: één per speldag; gaat mee in de save)
    vraagNu(game.lot, game.clock, s.vraag);
    tempelSpel.vast = false;
    zet({ schudt: false, stokje: s.nummer, groot: true });
  }
  if ((s.fase as SchudFase) === 'klaar' && toestand.groot) zet({ groot: false });
  return klanken;
}

export function sluitTafel() {
  if (!toestand.open) return;
  // `open` blijft waar tot het beeld terug is, zodat Đức niet al wegloopt in het zwart
  clearTimeout(timer);
  zet({ zwart: true });
  timer = setTimeout(() => zet({ toon: false, zwart: false, open: false, schudt: false, stokje: null, groot: false }), OVERGANG_S * 1000);
  tempelSpel.schud = null;
  tempelSpel.vast = false;
}

export function tafelNu(): TafelToestand {
  return toestand;
}

export function useTafel(): TafelToestand {
  return useSyncExternalStore(
    (f) => {
      luisteraars.add(f);
      return () => luisteraars.delete(f);
    },
    () => toestand,
  );
}

/**
 * Keuzes op voorwerpen (8.1). Het tekstvak zet `voorwerpen` zolang zulke keuzes in beeld zijn
 * (die pulseren dan); het tafelbeeld zet `scherm`: waar een voorwerp op het scherm staat, in
 * CSS-pixels van het venster, of null als het er niet is.
 */
export const tafelKeuze: {
  voorwerpen: Voorwerp[];
  scherm: ((v: Voorwerp) => { x: number; y: number } | null) | null;
} = { voorwerpen: [], scherm: null };
