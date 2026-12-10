/**
 * De thee als meter (8.1, pijler 3): de gastheer laat zonder woorden zien hoe hij over Đức denkt.
 * Puur: de verhouding (−2 vijandig … +2 warm) bepaalt vijf tekens, zonder toeval. Dezelfde
 * verhouding geeft altijd hetzelfde tafelbeeld. Het spel legt de tekens nooit uit.
 */
import type { Handeling, Tafelspel, Vec } from './handelingen';
import { SCHIKKING, TAFEL } from './sets';
import { waarde, type MeterNaam, type Meters } from '../game/meters';

export type Verhouding = -2 | -1 | 0 | 1 | 2;
export const VERHOUDINGEN: readonly Verhouding[] = [-2, -1, 0, 1, 2];

export type Theetekens = {
  verhouding: Verhouding;
  /** Het kopje voor Đức. */
  kopje: 'gebarsten' | 'groot' | 'effen' | 'goed' | 'familie';
  /** Hoe de gastheer schenkt (zie `schenkRegel`). */
  schenken: 'niet' | 'half' | 'vol' | 'eerst' | 'bij';
  /** Kleur 0 = bleek … 1 = donker; damp 0 … 1; verse bladeren naast de pot. */
  thee: { kleur: number; damp: number; verseBladeren: boolean };
  schaaltje: 'leeg' | 'weg' | 'pitten' | 'gember' | 'lotus';
  /** Waar de handen van de gastheer rusten. */
  handen: 'plat' | 'eigenKop' | 'rustig' | 'naarDuc' | 'aanbieden';
};

/** De tabel uit 8.1 (voorstel), van −2 tot +2. */
const TABEL = {
  kopje: ['gebarsten', 'groot', 'effen', 'goed', 'familie'],
  schenken: ['niet', 'half', 'vol', 'eerst', 'bij'],
  theeKleur: [0, 0.4, 0.5, 0.85, 0.85],
  damp: [0, 0, 0.4, 1, 1],
  schaaltje: ['leeg', 'weg', 'pitten', 'gember', 'lotus'],
  handen: ['plat', 'eigenKop', 'rustig', 'naarDuc', 'aanbieden'],
} as const;

/** Afgerond en begrensd: de meter achter de verhouding mag elk getal geven (hoofdstuk 9). */
export function naarVerhouding(x: number): Verhouding {
  if (!Number.isFinite(x)) return 0;
  return Math.max(-2, Math.min(2, Math.round(x))) as Verhouding;
}

/**
 * Welke meter achter de thee van een gastheer zit (9.1): Bà Hạnh toont het vertrouwen van de oude
 * garde, kapitein Bảo dat van nieuw geld. Wie hier niet staat (Delacroix, Chính), schenkt volgens
 * de scène: daar geldt `game.verhouding` (9.5, beslist).
 */
export const GASTHEER_METER: Partial<Record<string, MeterNaam>> = { hanh: 'og', bao: 'ng' };

/**
 * Van de schaal 0–10 naar −2…+2 (9.1): 0–1 → −2, 2–3 → −1, 4–5 → 0, 6–7 → +1, 8–10 → +2. De grenzen
 * vallen samen met "laag" (2 of minder) en "hoog" (6 of meer) uit de maandregels.
 */
export function meterNaarVerhouding(w: number): Verhouding {
  if (!Number.isFinite(w)) return 0;
  return naarVerhouding(Math.min(2, Math.floor(Math.max(0, w) / 2) - 2));
}

/** De verhouding met een gastheer: uit zijn meter, of (zonder meter) uit de scène. */
export function verhoudingVan(gastheer: string, g: { meters: Meters; verhouding: Record<string, number> }): Verhouding {
  const m = GASTHEER_METER[gastheer];
  return m ? meterNaarVerhouding(waarde(g.meters, m)) : naarVerhouding(g.verhouding[gastheer] ?? 0);
}

export function theetekens(x: number): Theetekens {
  const v = naarVerhouding(x);
  const i = v + 2;
  return {
    verhouding: v,
    kopje: TABEL.kopje[i],
    schenken: TABEL.schenken[i],
    thee: { kleur: TABEL.theeKleur[i], damp: TABEL.damp[i], verseBladeren: v === 2 },
    schaaltje: TABEL.schaaltje[i],
    handen: TABEL.handen[i],
  };
}

/** Hoe vol de gastheer het kopje van Đức schenkt. */
export function vulling(t: Theetekens): number {
  return t.schenken === 'half' ? 0.5 : 1;
}

/** Iets te groot (−1): zo veel groter is het kopje (voorstel). */
export const GROOT_KOPJE = 1.3;

/**
 * Wat er werkelijk gebeurt als Ink (of het testpaneel) een handeling vraagt, gegeven de tekens
 * en wat er op tafel ligt. Zo blijft het schrijven in Ink eenvoudig; de gastheer voegt zijn houding toe.
 * −2: schenkt niet voor Đức, Đức schenkt zelf. −1: half vol. +1: schenkt eerst voor Đức, dan
 * pas voor zichzelf. +2: schenkt bij zonder te vragen zodra Đức zijn kopje leegdrinkt.
 */
export function schenkRegel(h: Handeling, t: Theetekens, spel: Tafelspel): Handeling[] {
  if (h.soort === 'schenk' && h.wie === 'gast' && h.voor === 'duc') {
    if (t.schenken === 'niet') return [{ soort: 'schenk', wie: 'duc', voor: 'duc' }];
    if (t.schenken === 'half') return [{ ...h, vol: 0.5 }];
    return [h];
  }
  if (h.soort === 'schenk' && h.wie === 'gast' && h.voor === 'gast' && t.schenken === 'eerst' && spel.kopjes.duc < 1)
    return [{ soort: 'schenk', wie: 'gast', voor: 'duc' }, h];
  if (h.soort === 'drink' && h.wie === 'duc' && t.schenken === 'bij') return [h, { soort: 'schenk', wie: 'gast', voor: 'duc' }];
  return [h];
}

const HAND_Y = TAFEL.hoogte + 0.025;

/** Rustplaats van de handen van de gastheer (index 0 = kant van de theepot), per teken (voorstel). */
export function handenGast(t: Theetekens): [Vec, Vec] {
  switch (t.handen) {
    case 'plat': // dicht bij zich, plat op tafel
      return [
        [-0.13, HAND_Y - 0.008, -0.29],
        [0.12, HAND_Y - 0.008, -0.29],
      ];
    case 'eigenKop': // één hand bij de eigen kop
      return [
        [-0.15, HAND_Y, -0.25],
        // links van de eigen kop: rechts ervan eindigt de envelop
        [SCHIKKING.kopjes[1].x - 0.08, HAND_Y, SCHIKKING.kopjes[1].z - 0.05],
      ];
    case 'naarDuc': // iets naar Đức toe geschoven
      return [
        [-0.14, HAND_Y, -0.19],
        [0.15, HAND_Y, -0.2],
      ];
    case 'aanbieden': {
      // De rechterhand raakt het schaaltje aan en biedt het aan
      const s = schaalPlek(t);
      return [
        [-0.14, HAND_Y, -0.2],
        [s.x - 0.01, HAND_Y + 0.008, s.z - s.r - 0.035],
      ];
    }
    default:
      return [
        [-0.15, HAND_Y, -0.25],
        [0.16, HAND_Y, -0.26],
      ];
  }
}

/** Waar het schaaltje staat: weggeschoven naar de gastheer (−1), naar Đức toe geboden (+2). */
export function schaalPlek(t: Theetekens): { x: number; z: number; r: number } {
  const s = SCHIKKING.schaaltje;
  if (t.schaaltje === 'weg') return { x: 0.34, z: -0.2, r: s.r };
  if (t.handen === 'aanbieden') return { x: s.x, z: s.z + 0.05, r: s.r };
  return { x: s.x, z: s.z, r: s.r };
}

/** Wat er in het schaaltje ligt, of niets. */
export function lekkernij(t: Theetekens): null | 'pitten' | 'gember' | 'lotus' {
  return t.schaaltje === 'leeg' ? null : t.schaaltje === 'weg' ? 'pitten' : t.schaaltje;
}
