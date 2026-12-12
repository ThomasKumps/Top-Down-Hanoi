/**
 * De opening als reeks (15.1, 15.5 nr. 2): elke beat speelt op haar eigen testplek, dus tussen de
 * beats herlaadt de pagina achter zwart. De stand (welke beat, welke keuzes) staat op het toestel,
 * zodat Continue een afgebroken opening hervat bij het begin van die beat; in een sprong (14.1) alleen
 * in deze sessie. Tijdens de opening wordt niet bewaard. Na de laatste beat schrijft Game.tsx de echte
 * save (donderdag 7:00) met `neemOpeningEinde`.
 */
import { BEATS, beginVars, eindStand, leesVars, volgendeBeat, type BeatId, type OpeningVars } from './opening';
import { inSprong, zetSprongModus } from '../game/sprongModus';
import { bewaarNu, stopBewaren } from '../game/save';
import type { Plek } from '../core/settings';
import type { Meters } from '../game/meters';

const STAND = 'gta-hanoi:opening';
const NU = 'gta-hanoi:opening:nu';
const EINDE = 'gta-hanoi:opening:einde';
/** Zelfde sleutel als Titel.tsx: na het herladen meteen spelen, met het kaartje van donderdag. */
const START = 'gta-hanoi:start';

export type OpeningStand = { beat: BeatId; vars: OpeningVars };

function sessie(): Storage | null {
  try {
    return globalThis.sessionStorage ?? null;
  } catch {
    return null;
  }
}
function toestel(): Storage | null {
  try {
    return globalThis.localStorage ?? null;
  } catch {
    return null;
  }
}
/** Een opening in een sprong raakt de opening van het echte spel niet. */
const opslag = () => (inSprong() ? sessie() : toestel());
const sleutel = () => (inSprong() ? `${STAND}:sprong` : STAND);

/** De bewaarde stand van de opening, of null. */
export function openingStand(): OpeningStand | null {
  try {
    const o = JSON.parse(opslag()?.getItem(sleutel()) ?? 'null') as { beat?: unknown; vars?: unknown } | null;
    if (!o || typeof o.beat !== 'number' || !BEATS.some((b) => b.id === o.beat)) return null;
    return { beat: o.beat as BeatId, vars: leesVars(o.vars) };
  } catch {
    return null;
  }
}

/** Speelt deze pagina een beat van de opening? */
export function inOpening(): boolean {
  return sessie()?.getItem(NU) === '1' && openingStand() !== null;
}

/** De beat die nu speelt (of bewaard is). */
export function huidigeBeat() {
  const st = openingStand();
  return st ? BEATS[st.beat] : null;
}

/** URL-waarde van een testplek (zoals urlSettings.ts). */
export function naarPlek(plek: Plek) {
  const url = new URL(location.href);
  if (plek === 'meer') url.searchParams.set('plek', 'meer');
  else if (plek === 'spoorsteeg') url.searchParams.set('plek', 'spoor');
  else url.searchParams.delete('plek');
  if (url.href === location.href) location.reload();
  else location.href = url.href;
}

function schrijf(st: OpeningStand) {
  opslag()?.setItem(sleutel(), JSON.stringify(st));
}

/** De opening beginnen (New game, of een sprong naar een beat). */
export function startOpening(beat: BeatId = 0, vars: OpeningVars = beginVars()) {
  schrijf({ beat, vars });
  sessie()?.setItem(NU, '1');
  stopBewaren();
  naarPlek(BEATS[beat].plek);
}

/** Het sprongmenu (15.1): een beat van de opening bekijken, in een sprong (de echte save blijft). */
export function springNaarOpening(beat: BeatId) {
  bewaarNu(); // eerst het spel van nu, dan niets meer
  zetSprongModus('start');
  startOpening(beat);
}

/** Continue op het titelscherm met een afgebroken opening: dezelfde beat opnieuw. */
export function hervatOpening() {
  const st = openingStand();
  if (!st) return;
  sessie()?.setItem(NU, '1');
  stopBewaren();
  naarPlek(BEATS[st.beat].plek);
}

/** Een beat is af: door naar de volgende, of na de laatste naar donderdag op Hàng Bạc. */
export function beatAf(vars: OpeningVars) {
  const st = openingStand();
  if (!st) return;
  const volgende = volgendeBeat(st.beat);
  stopBewaren();
  if (volgende !== null) {
    schrijf({ beat: volgende, vars });
    naarPlek(BEATS[volgende].plek);
    return;
  }
  sessie()?.setItem(EINDE, JSON.stringify(eindStand(vars)));
  sessie()?.setItem(START, 'opening');
  opslag()?.removeItem(sleutel());
  sessie()?.removeItem(NU);
  naarPlek('hangBac');
}

/** Na het herladen: de eindstand van de opening (één keer lezen en wissen), of null. */
export function neemOpeningEinde(): { meters: Meters; vars: OpeningVars } | null {
  const s = sessie();
  const raw = s?.getItem(EINDE);
  if (!raw) return null;
  s?.removeItem(EINDE);
  try {
    const o = JSON.parse(raw) as { meters: Meters; vars: unknown };
    return { meters: o.meters, vars: leesVars(o.vars) };
  } catch {
    return null;
  }
}

/** De opening vergeten (New game zonder opening, een nieuw spel, uit een sprong). */
export function wisOpening(ookToestel = true) {
  sessie()?.removeItem(NU);
  sessie()?.removeItem(`${STAND}:sprong`);
  if (ookToestel) toestel()?.removeItem(STAND);
}

