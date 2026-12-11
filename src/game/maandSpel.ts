/**
 * De maandregels in het spel (9.1): houdt bij wat er deze maand gebeurde en sluit de maand af na
 * de laatste speldag. De regels zelf staan puur in maand.ts.
 */
import { bezoekVanzelf, dagVoorbij } from '../missie/spel';
import type { GameState } from './state';
import { DAGEN_PER_MAAND } from './clock';
import {
  betaalEnvelop,
  KLUSSEN,
  maandAfsluiting,
  nieuwVerloop,
  OKTOBER,
  SPOREN,
  type Logregel,
  type Maandverloop,
  type Sporen,
} from './maand';

export type MaandStand = {
  verloop: Maandverloop;
  sporen: Sporen;
  /** Hoe vaak Đức betrapt is (twee keer: "Niets over"). */
  betrapt: number;
  /** Aantal afgesloten maanden (0 = mei loopt nog); oktober sluit één keer af. */
  afgesloten: number;
  /** Logboek van de laatste afsluiting, voor het testpaneel (en later het maandscherm). */
  log: { maand: number; regels: Logregel[] } | null;
};

export function nieuweMaandStand(): MaandStand {
  return { verloop: nieuwVerloop(), sporen: {}, betrapt: 0, afgesloten: 0, log: null };
}

/** Uit een bewaard spel; wat ontbreekt of niet klopt, begint opnieuw. */
export function leesMaandStand(b: unknown): MaandStand {
  const s = nieuweMaandStand();
  if (!b || typeof b !== 'object') return s;
  const o = b as Partial<MaandStand>;
  const v = o.verloop;
  if (v && typeof v === 'object' && v.klussen) {
    s.verloop.klussen.og = !!v.klussen.og;
    s.verloop.klussen.ng = !!v.klussen.ng;
    s.verloop.klussen.laatste = v.klussen.laatste === 'og' || v.klussen.laatste === 'ng' ? v.klussen.laatste : null;
    s.verloop.envelop = !!v.envelop;
    s.verloop.betaald = !!v.betaald;
  }
  if (o.sporen && typeof o.sporen === 'object')
    for (const n of SPOREN) if ((o.sporen as Sporen)[n]) s.sporen[n] = true;
  if (typeof o.betrapt === 'number') s.betrapt = Math.max(0, Math.round(o.betrapt));
  if (typeof o.afgesloten === 'number') s.afgesloten = Math.max(0, Math.round(o.afgesloten));
  return s;
}

/** Ink: `klus(soort)`. Een onbekende klus is een schrijffout. */
export function meldKlus(g: GameState, soort: string) {
  if (!(KLUSSEN as readonly string[]).includes(soort)) throw new Error(`onbekende klus "${soort}" (bekend: ${KLUSSEN.join(', ')})`);
  if (soort === 'og' || soort === 'ng') {
    g.maandStand.verloop.klussen[soort] = true;
    g.maandStand.verloop.klussen.laatste = soort;
  }
}

/** Ink: `spoor(naam)`. */
export function zetSpoor(g: GameState, naam: string) {
  if (!(SPOREN as readonly string[]).includes(naam)) throw new Error(`onbekend spoor "${naam}" (bekend: ${SPOREN.join(', ')})`);
  g.maandStand.sporen[naam] = true;
}

/** De envelop in het ziekenhuis (het bezoek, hoofdstuk 13): één keer per maand. */
export function envelopNu(g: GameState, maand = g.clock.maand): Logregel[] {
  const s = g.maandStand;
  if (s.verloop.envelop) return [];
  s.verloop.envelop = true;
  const r = betaalEnvelop(g.meters, maand, s.sporen);
  s.verloop.betaald = r.betaald;
  return r.log;
}

/** Ink `envelop()` (13.1): betaalt de envelop van deze maand (één keer) en zegt of het lukte. */
export function envelopBezoek(g: GameState): boolean {
  envelopNu(g, g.maandWacht ?? g.clock.maand);
  return g.maandStand.verloop.betaald;
}

/** Sluit `maand` af: de envelop als die er nog niet was, dan de maandregels. */
export function sluitMaand(g: GameState, maand: number) {
  const s = g.maandStand;
  if (maand < s.afgesloten) return; // al gebeurd (oktober blijft oktober)
  const regels: Logregel[] = [];
  if (!s.verloop.envelop) regels.push(...betaalEnvelop(g.meters, maand, s.sporen).log);
  const r = maandAfsluiting(g.meters, maand, s.verloop, s.sporen, s.betrapt);
  regels.push(...r.log);
  s.betrapt = r.betrapt;
  s.afgesloten = maand + 1;
  s.verloop = nieuwVerloop();
  s.log = { maand, regels };
  if (maand < OKTOBER) g.maandWissel += 1;
}

/**
 * Na een stap van de klok. Was een speldag voorbij, dan mislukken de missies die hun deadline
 * haalden (11.1). Na de laatste speldag sluit de maand af, maar pas als hun mislukkingsknopen
 * gespeeld zijn (`maandWacht`; `wachtendeMaand` doet het daarna).
 */
export function naKlok(g: GameState, maandVoor: number, dagVoor: number) {
  const anders = g.clock.dag !== dagVoor || g.clock.maand !== maandVoor;
  if (!anders) return;
  const knopen = dagVoorbij(g, maandVoor, dagVoor);
  if (dagVoor !== DAGEN_PER_MAAND - 1) return;
  // Het ziekenhuisbezoek (13.1): ging Đức niet, dan gebeurt het nu, na de mislukkingsknopen
  if (bezoekVanzelf(g, maandVoor)) knopen.push('bezoek');
  if (knopen.length || g.missieRij.length) g.maandWacht = maandVoor;
  else sluitMaand(g, maandVoor);
}

/** Elk beeld: een maand die wacht op mislukkingsknopen sluit af zodra die gespeeld zijn en er geen gesprek loopt. */
export function wachtendeMaand(g: GameState, gesprek: boolean) {
  if (g.maandWacht === null || gesprek || g.missieRij.length) return;
  const m = g.maandWacht;
  g.maandWacht = null;
  sluitMaand(g, m);
}
