/**
 * Proefscène "De overdracht" (hoofdstuk 10.4 stap 5; mei, *Bún chả en een envelop*). Puur.
 * Mark en Jodie eten aan een stalletje; Lâm staat verderop in een deuropening. Đức houdt de
 * actieknop 2 s vast bij Lâm: zolang telt dat als verdachte handeling voor wie kijkt (merken.ts).
 * Laat hij los voor het klaar is, dan begint het opnieuw.
 */
import type { Layout } from '../world/generate';
import { nieuweKijker, type InWereld } from './kijkers';
import { eetplekken, nieuweGroep, zetAanTafel, type Klantengroep } from './klanten';
import type { Vrij } from './zicht';

/** De knop zo lang vasthouden (10.4). */
export const OVERDRACHT_S = 2;
/** Zo dicht bij Lâm kan Đức de envelop geven. */
export const OVERDRACHT_AFSTAND = 1.6;
/** Lâm staat zoveel meter verderop dan het stalletje (voorstel): buiten de korte kegel van etende
 *  klanten, dichtbij genoeg dat rusteloze klanten (bereik 10 m) het binnen 2 s echt zien. */
export const LAM_VERDER = 5;

export type Overdracht = {
  lam: InWereld;
  /** Het stalletje waar Mark en Jodie eten. */
  tafel: { x: number; z: number };
  /** Hoe lang de knop nu al vastgehouden wordt (s). */
  vast: number;
  klaar: boolean;
  /** Wie de overdracht zag (stand gezien terwijl Đức de knop vasthield). */
  gezienDoor: string[];
};

export type Scene = { o: Overdracht; klanten: Klantengroep; duc: { x: number; z: number; yaw: number } };

const yawNaar = (a: { x: number; z: number }, b: { x: number; z: number }) => Math.atan2(b.x - a.x, b.z - a.z);

/**
 * Zet de scène neer bij het eetstalletje het dichtst bij (x, z): Mark en Jodie aan tafel,
 * Lâm in een deuropening `LAM_VERDER` m verder aan dezelfde kant, Đức naast de tafel.
 * Null als er geen stalletje met ruimte voor Lâm is.
 */
export function zetOverdracht(layout: Pick<Layout, 'street' | 'sidewalk'>, vrij: Vrij, bij: { x: number; z: number }, t: number): Scene | null {
  const st = layout.street;
  const plekken = eetplekken(layout).sort((a, b) => Math.hypot(a.x - bij.x, a.z - bij.z) - Math.hypot(b.x - bij.x, b.z - bij.z));
  for (const plek of plekken) {
    const { s: s0, d: d0 } = st.project(plek.x, plek.z);
    const kant = d0 >= 0 ? 1 : -1;
    for (const richting of [1, -1]) {
      const s1 = s0 + richting * LAM_VERDER;
      if (s1 < 2 || s1 > st.length - 2) continue;
      // De deuropening: zo dicht mogelijk bij de gevel, waar je nog kunt staan
      let lam: { x: number; z: number } | null = null;
      for (let d = st.frontage - 0.3; d > st.halfRoad + 0.5; d -= 0.2) {
        const [x, z] = st.pointAt(s1, kant * d);
        if (vrij(x, z)) {
          lam = { x, z };
          break;
        }
      }
      if (!lam) continue;
      const klanten = nieuweGroep(plek.x, plek.z, plek, 2);
      zetAanTafel(klanten, plek, t);
      klanten.leden[0].naam = 'Mark';
      klanten.leden[1].naam = 'Jodie';
      // Lâm kijkt uit naar Đức: richting het stalletje
      const l = nieuweKijker('contact', lam.x, lam.z, yawNaar(lam, plek));
      l.naam = 'Lâm';
      const [dx, dz] = st.pointAt(s0 + richting * 1.2, kant * (st.halfRoad + 0.4));
      const duc = { x: dx, z: dz, yaw: yawNaar({ x: dx, z: dz }, lam) };
      return { o: { lam: l, tafel: plek, vast: 0, klaar: false, gezienDoor: [] }, klanten, duc };
    }
  }
  return null;
}

/** Staat Đức bij Lâm en is de envelop nog niet over? */
export function bijLam(o: Overdracht | null, x: number, z: number): boolean {
  return !!o && !o.klaar && Math.hypot(o.lam.k.x - x, o.lam.k.z - z) < OVERDRACHT_AFSTAND;
}

/** Bezig met geven: de knop is ingedrukt bij Lâm (dit telt als verdachte handeling). */
export function geeft(o: Overdracht | null): boolean {
  return !!o && !o.klaar && o.vast > 0;
}

/**
 * Eén stap. `vast`: Đức houdt de knop vast bij Lâm. Loslaten zet de teller terug.
 * Geeft true op het moment dat de envelop over is.
 */
export function stapOverdracht(o: Overdracht, vast: boolean, dt: number): boolean {
  if (o.klaar) return false;
  if (!vast) {
    o.vast = 0;
    return false;
  }
  o.vast += dt;
  if (o.vast < OVERDRACHT_S) return false;
  o.klaar = true;
  o.vast = 0;
  return true;
}

/** Wie het zag: een kijker die tijdens het geven op gezien kwam. */
export function noteerGezien(o: Overdracht, naam: string) {
  if (!o.klaar && !o.gezienDoor.includes(naam)) o.gezienDoor.push(naam);
}
