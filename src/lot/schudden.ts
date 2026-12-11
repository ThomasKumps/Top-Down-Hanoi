/**
 * Het schudden in het tempelbeeld (12.1 stap 2–3), puur: de speler houdt de knop vast, de koker
 * ratelt steeds sneller, na `schudDuur` valt er één stokje. Loslaten mag: dan begint een nieuwe
 * poging met een nieuwe (seedbare) duur. Na de val staat het nummer even groot in beeld.
 */
import { schudDuur, stokje, type Vraag } from './lot';

/** Hoe lang het stokje valt en het nummer daarna groot in beeld staat, s (voorstel). */
export const VAL_S = 0.7;
export const NUMMER_S = 1.6;
/** Tijd tussen twee ratels: eerst traag, dan sneller (12.2: sneller naarmate het langer duurt; voorstel). */
export const RATEL_BEGIN = 0.16;
export const RATEL_EIND = 0.055;

export type SchudFase = 'wacht' | 'schud' | 'valt' | 'nummer' | 'klaar';

export type Schudden = {
  vraag: Vraag;
  /** Het nummer van het stokje dat zal vallen (1–100): versiering, vast per maand, dag en vraag. */
  nummer: number;
  fase: SchudFase;
  /** Hoeveelste poging (na elk loslaten één meer). */
  poging: number;
  /** Hoe lang deze poging moet duren. */
  duur: number;
  /** Seconden in de huidige fase. */
  t: number;
  /** Tijd tot de volgende ratel. */
  ratel: number;
};

export type Zaad = { seed: number; maand: number; dag: number };

export function nieuwSchudden(z: Zaad, vraag: Vraag): Schudden {
  return {
    vraag,
    nummer: stokje(z.seed, z.maand, z.dag, vraag),
    fase: 'wacht',
    poging: 0,
    duur: schudDuur(z.seed, z.maand, z.dag, vraag, 0),
    t: 0,
    ratel: 0,
  };
}

/** Hoe ver het schudden is (0–1): het ratelen versnelt ermee. */
export function voortgang(s: Schudden): number {
  return s.fase === 'schud' ? Math.min(1, s.t / s.duur) : s.fase === 'wacht' ? 0 : 1;
}

export type SchudKlank = 'ratel' | 'val';

/**
 * Eén stap. `vast` = de knop wordt vastgehouden. Geeft de klanken die in deze stap vallen.
 * Werkt `s` bij (veranderlijk, zoals de rest van de spelstatus).
 */
export function stapSchudden(s: Schudden, vast: boolean, dt: number, z: Zaad): SchudKlank[] {
  const uit: SchudKlank[] = [];
  if (s.fase === 'wacht') {
    if (!vast) return uit;
    s.fase = 'schud';
    s.t = 0;
    s.ratel = 0;
  }
  if (s.fase === 'schud') {
    if (!vast) {
      // Losgelaten voor het stokje viel: een nieuwe poging, met een nieuwe duur
      s.poging++;
      s.duur = schudDuur(z.seed, z.maand, z.dag, s.vraag, s.poging);
      s.fase = 'wacht';
      s.t = 0;
      return uit;
    }
    s.t += dt;
    s.ratel -= dt;
    while (s.ratel <= 0) {
      uit.push('ratel');
      s.ratel += RATEL_BEGIN + (RATEL_EIND - RATEL_BEGIN) * voortgang(s);
    }
    if (s.t >= s.duur) {
      s.fase = 'valt';
      s.t = 0;
      uit.push('val');
    }
    return uit;
  }
  s.t += dt;
  if (s.fase === 'valt' && s.t >= VAL_S) {
    s.fase = 'nummer';
    s.t = 0;
  } else if (s.fase === 'nummer' && s.t >= NUMMER_S) {
    s.fase = 'klaar';
    s.t = 0;
  }
  return uit;
}
