/**
 * Sprongmodus (14.1): zolang deze browsersessie in een sprong speelt, laadt en bewaart het spel in
 * slot `sprong` en blijft de echte save onaangeroerd. Een sprong is een verzoek dat na het herladen
 * wordt toegepast (Game.tsx). Title screen in het menu verlaat de sprong.
 */
import type { ProfielId, SprongPunt } from './sprong';
import { bewaarNu, stopBewaren } from './save';

const MODUS = 'gta-hanoi:modus';
const VERZOEK = 'gta-hanoi:sprong';
const TERUG = 'gta-hanoi:terug';

export type SprongVerzoek = { punt: string; profiel: ProfielId };

function sessie(): Storage | null {
  try {
    return globalThis.sessionStorage ?? null;
  } catch {
    return null;
  }
}

/** Speelt deze sessie een sprong? */
export function inSprong(): boolean {
  return sessie()?.getItem(MODUS) === 'sprong';
}

/** Het profiel van de lopende sprong (voor het label), of null. */
export function sprongProfiel(): ProfielId | null {
  try {
    return (JSON.parse(sessie()?.getItem(`${MODUS}:profiel`) ?? 'null') as ProfielId | null) ?? null;
  } catch {
    return null;
  }
}

/** Het verzoek na het herladen: één keer lezen en wissen. */
export function neemSprongVerzoek(): SprongVerzoek | null {
  const s = sessie();
  const raw = s?.getItem(VERZOEK);
  if (!raw) return null;
  s?.removeItem(VERZOEK);
  try {
    return JSON.parse(raw) as SprongVerzoek;
  } catch {
    return null;
  }
}

/** De sprongmodus aanzetten (ook voor een sprong naar een beat van de opening, hoofdstuk 15). */
export function zetSprongModus(profiel: ProfielId) {
  const s = sessie();
  if (!s) return;
  if (!inSprong()) s.setItem(TERUG, location.href);
  s.setItem(MODUS, 'sprong');
  s.setItem(`${MODUS}:profiel`, JSON.stringify(profiel));
}

/** Springen: verzoek bewaren, naar de juiste testplek, herladen. Het echte spel is al bewaard. */
export function doeSprong(punt: SprongPunt, profiel: ProfielId) {
  const s = sessie();
  if (!s) return;
  zetSprongModus(profiel);
  s.setItem(VERZOEK, JSON.stringify({ punt: punt.id, profiel } satisfies SprongVerzoek));
  bewaarNu(); // eerst het spel van nu (echt of sprong), dan niets meer
  stopBewaren();
  const url = new URL(location.href);
  if (punt.plek === 'meer') url.searchParams.set('plek', 'meer');
  else url.searchParams.delete('plek');
  if (url.href === location.href) location.reload();
  else location.href = url.href;
}

/** Sprongmodus vergeten, zonder te herladen (Nieuw spel uit het testpaneel). */
export function wisSprong() {
  const s = sessie();
  s?.removeItem(MODUS);
  s?.removeItem(`${MODUS}:profiel`);
  s?.removeItem(TERUG);
  s?.removeItem(VERZOEK);
}

/** Uit de sprong, terug naar het titelscherm van het echte spel (op de plek van voor de sprong). */
export function verlaatSprong() {
  const s = sessie();
  const terug = s?.getItem(TERUG);
  s?.removeItem(MODUS);
  s?.removeItem(`${MODUS}:profiel`);
  s?.removeItem(TERUG);
  s?.removeItem('gta-hanoi:opening:nu'); // een opening in de sprong (hoofdstuk 15) houdt hier op
  s?.removeItem('gta-hanoi:opening:sprong');
  bewaarNu(); // de sprong zelf (slot sprong), dan niets meer
  stopBewaren();
  if (terug && terug !== location.href) location.href = terug;
  else location.reload();
}
