/**
 * De trein door het spoorsteegje (5.1). Toestand en pure stapfunctie; Train.tsx tekent hem.
 * `opgeruimd` (0–1) zegt hoever krukjes, wasgoed en mensen van de rails zijn.
 */
export type TreinFase = 'rust' | 'waarschuwing' | 'rijden' | 'terug';

export type TreinState = {
  fase: TreinFase;
  /** Seconden in de huidige fase. */
  t: number;
  /** 0 = alles op de rails, 1 = alles opgeruimd. */
  opgeruimd: number;
  /** Positie van de kop langs het spoor (m) en rijrichting. */
  s: number;
  dir: 1 | -1;
};

export function newTrein(): TreinState {
  return { fase: 'rust', t: 0, opgeruimd: 0, s: -999, dir: 1 };
}

/** De ene trein van de testplek (gelezen door de tekencomponenten). */
export const trein: TreinState = newTrein();
