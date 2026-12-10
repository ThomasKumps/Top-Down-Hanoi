import { useSyncExternalStore } from 'react';
import { buttons, joystick } from '../player/input';

/**
 * Of het tafelbeeld open is (8.1), buiten React. `open` = de scène loopt (klok stil, Đức staat);
 * `toon` = wat getekend wordt (pas bij volledig zwart gewisseld); `zwart` = de overgang.
 */
export type TafelToestand = {
  open: boolean;
  toon: boolean;
  zwart: boolean;
  set: 'tafel';
  /** Plek (sleutelpand-id of vrije naam): bepaalt de wereld en dus hout en licht. */
  plek: string;
  /** Personage-id van de gastheer. */
  gastheer: string;
};

/** Duur van het vervagen naar zwart, en terug (8.1, voorstel). */
export const OVERGANG_S = 0.4;

let toestand: TafelToestand = { open: false, toon: false, zwart: false, set: 'tafel', plek: '', gastheer: '' };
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

export function openTafel(plek: string, gastheer: string) {
  if (toestand.open) return;
  joystick.x = joystick.y = 0;
  buttons.action = buttons.horn = buttons.run = false;
  zet({ open: true, set: 'tafel', plek, gastheer });
  wissel({ toon: true });
}

export function sluitTafel() {
  if (!toestand.open) return;
  // `open` blijft waar tot het beeld terug is, zodat Đức niet al wegloopt in het zwart
  clearTimeout(timer);
  zet({ zwart: true });
  timer = setTimeout(() => zet({ toon: false, zwart: false, open: false }), OVERGANG_S * 1000);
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
