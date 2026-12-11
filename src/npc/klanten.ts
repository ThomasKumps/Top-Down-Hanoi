/**
 * De aandacht van klanten (hoofdstuk 10.1, mei). Puur: een klantengroep (meestal twee toeristen)
 * heeft één verborgen aandacht 0–1. Laag: ze kijken naar wat Đức hun gaf (bezig, korte kegel).
 * Hoog: ze zoeken Đức (rusteloos, langere kegel naar hem toe) en lopen hem achterna als hij te
 * ver weg is. Vertellen en eten laten haar zakken. Getallen uit 10.5 (beslist).
 */
import type { Layout } from '../world/generate';
import { curbFrame } from '../world/sidewalk';
import { nieuweKijker, type InWereld } from './kijkers';

/** De Ink-knoop met korte gidsverhalen (vertellen). */
export const GIDS_KNOOP = 'gids_verhaal';

/** Verder dan 6 m van zijn klanten: hun aandacht stijgt van 0 naar 1 in 40 s. */
export const GIDS_AFSTAND = 6;
export const AANDACHT_S = 40;
/** Vertellen zet de aandacht op 0 en houdt ze 20 s laag; eten houdt ze 60 s laag. */
export const VERTEL_RUST_S = 20;
export const ETEN_S = 60;
/** Rusteloze klanten lopen Đức achterna vanaf 15 m, tot ze weer bij hem zijn. */
export const VOLG_VANAF = 15;
export const VOLG_TOT = 3;
export const LOOPSNELHEID = 1.3;
export const RUSTELOOS_VANAF = 0.5;
/** Hoe ver klanten kijken: bezig de helft van hun kegel, rusteloos tot 125% (10.1: kort ↔ langer). */
export const BEREIK_BEZIG = 0.5;
export const BEREIK_RUSTELOOS = 1.25;
/** Binnen deze afstand kan Đức vertellen of zijn klanten aan een tafel zetten (actieknop). */
export const VERTEL_AFSTAND = 2.5;
/** Een eetplek binnen deze afstand van Đức: zijn klanten gaan zitten. */
export const EETPLEK_AFSTAND = 3;
/** Achter zijn eigen klanten telt Đức voor anderen als "in de massa" (juli: zijn dekmantel). */
export const DEKKING_AFSTAND = 2.5;
/** Meelopen (11.1, `begeleid`): ze lopen achter Đức tot zo dicht (m) en hooguit zo snel (m/s, iets boven wandelen). */
export const MEE_AFSTAND = 1.6;
export const MEE_SNELHEID = 1.7;

export type Klantengroep = {
  leden: InWereld[];
  aandacht: number;
  /** Tot deze speltijd (s) blijft de aandacht laag (vertellen, eten). */
  rustTot: number;
  /** Waar ze naar kijken als ze bezig zijn (een gevel, het eten). */
  bezigMet: { x: number; z: number };
  /** Ze zitten aan een eetplek (en lopen dan niet weg). */
  eten: boolean;
  /** Ze lopen Đức achterna. */
  volgen: boolean;
  /** De volle kegel van een klant, om bezig/rusteloos van af te leiden. */
  basisBereik: number;
  /** Ze lopen met Đức mee (een `begeleid`-stap): ze zoeken hem niet, ze volgen hem. */
  mee: boolean;
  /** Hun aandacht stijgt ook als Đức dichtbij is (opgewonden, de karaokebar binnen). */
  onrustig: boolean;
};

/** Een groep van `n` klanten rond (x, z), kijkend naar `bezigMet`. */
export function nieuweGroep(x: number, z: number, bezigMet: { x: number; z: number }, n = 2): Klantengroep {
  const leden = Array.from({ length: n }, (_, i) => {
    const off = (i - (n - 1) / 2) * 0.7;
    const yaw = Math.atan2(bezigMet.x - x, bezigMet.z - z);
    return nieuweKijker('klant', x + Math.cos(yaw) * off, z - Math.sin(yaw) * off, yaw);
  });
  return { leden, aandacht: 0, rustTot: 0, bezigMet, eten: false, volgen: false, basisBereik: leden[0].k.bereik, mee: false, onrustig: false };
}

export function rusteloos(g: Klantengroep): boolean {
  return g.aandacht >= RUSTELOOS_VANAF;
}

/** Midden van de groep. */
export function midden(g: Klantengroep): { x: number; z: number } {
  const x = g.leden.reduce((a, w) => a + w.k.x, 0) / g.leden.length;
  const z = g.leden.reduce((a, w) => a + w.k.z, 0) / g.leden.length;
  return { x, z };
}

/** Vertellen (gidsverhaal): de aandacht naar 0 en 20 s rust. Ze staan op als ze aten. */
export function vertel(g: Klantengroep, t: number) {
  g.aandacht = 0;
  g.rustTot = Math.max(g.rustTot, t + VERTEL_RUST_S);
  g.volgen = false;
}

/** Aan een eetplek zetten: ze zitten, kijken naar hun bord, 60 s rust. */
export function zetAanTafel(g: Klantengroep, plek: { x: number; z: number }, t: number) {
  g.leden.forEach((w, i) => {
    const a = (i / g.leden.length) * Math.PI * 2;
    w.k.x = plek.x + Math.sin(a) * 0.6;
    w.k.z = plek.z + Math.cos(a) * 0.6;
  });
  g.bezigMet = plek;
  g.eten = true;
  g.volgen = false;
  g.aandacht = 0;
  g.rustTot = t + ETEN_S;
}

/** Waar je kunt eten: krukjes met een tafeltje op de stoep (hoofdstuk 5). */
export function eetplekken(layout: Pick<Layout, 'street' | 'sidewalk'>): { x: number; z: number }[] {
  const uit: { x: number; z: number }[] = [];
  for (const it of layout.sidewalk.items) {
    if (it.type !== 'krukjes' || !it.tafel) continue;
    const f = curbFrame(layout.street, it.side, it.s, it.d);
    uit.push({ x: f.x, z: f.z });
  }
  return uit;
}

/** Staat Đức vlak achter (bij) zijn klanten? Dan dekken ze hem voor andere kijkers. */
export function dektDuc(g: Klantengroep | null, x: number, z: number): boolean {
  return !!g && g.leden.some((w) => Math.hypot(w.k.x - x, w.k.z - z) < DEKKING_AFSTAND);
}

/**
 * Eén stap: aandacht, waar ze kijken (via `eigenYaw`; argwaan gaat daarboven, kijkers.ts), hoe
 * ver, en achter Đức aan lopen. `houdBinnen` houdt hen op straat (botsingen van het spel).
 */
export function stapGroep(
  g: Klantengroep,
  duc: { x: number; z: number },
  t: number,
  dt: number,
  houdBinnen: (x: number, z: number) => { x: number; z: number } = (x, z) => ({ x, z }),
) {
  const m = midden(g);
  const afstand = Math.hypot(duc.x - m.x, duc.z - m.z);
  if (t < g.rustTot) g.aandacht = 0;
  else {
    if (g.eten) g.eten = false; // klaar met eten
    if (afstand > GIDS_AFSTAND || g.onrustig) g.aandacht = Math.min(1, g.aandacht + dt / AANDACHT_S);
  }
  const rust = rusteloos(g);
  if (rust && !g.eten && !g.mee && afstand > VOLG_VANAF) g.volgen = true;
  if (g.volgen && (afstand <= VOLG_TOT || !rust)) g.volgen = false;
  const f = BEREIK_BEZIG + (BEREIK_RUSTELOOS - BEREIK_BEZIG) * g.aandacht;
  g.leden.forEach((w, i) => {
    w.k.bereik = g.basisBereik * f;
    const naar = rust || g.mee ? duc : g.bezigMet;
    w.eigenYaw = Math.atan2(naar.x - w.k.x, naar.z - w.k.z);
    if (g.mee) {
      // Achter Đức aan, elk een eigen afstand zodat ze niet op elkaar lopen
      const dx = duc.x - w.k.x, dz = duc.z - w.k.z, d = Math.hypot(dx, dz) || 1;
      const stap = Math.min(MEE_SNELHEID * dt, d - (MEE_AFSTAND + i * 0.7));
      if (stap > 0) {
        const p = houdBinnen(w.k.x + (dx / d) * stap, w.k.z + (dz / d) * stap);
        w.k.x = p.x;
        w.k.z = p.z;
      }
    } else if (g.volgen) {
      const dx = duc.x - w.k.x, dz = duc.z - w.k.z, d = Math.hypot(dx, dz) || 1;
      const p = houdBinnen(w.k.x + (dx / d) * LOOPSNELHEID * dt, w.k.z + (dz / d) * LOOPSNELHEID * dt);
      w.k.x = p.x;
      w.k.z = p.z;
    }
  });
}
