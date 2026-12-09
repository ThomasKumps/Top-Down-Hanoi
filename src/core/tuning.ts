/**
 * Afstelbare waarden uit hoofdstuk 4 ("voorstel", behalve zichtMin, zichtMax en cameraHelling:
 * die zijn beslist na de stijltest, 9 dec. 2026). Dit object wordt elk frame gelezen,
 * dus een wijziging in het testpaneel werkt meteen. Het paneel bewaart wijzigingen lokaal
 * (localStorage), zodat ze een herlaadbeurt overleven.
 */
export const TUNING_DEFAULTS = {
  // Lopen (4.1)
  wandelen: 1.5, // m/s
  rennen: 4, // m/s
  menigteFactor: 0.55, // snelheid tussen mensen of krukjes
  // Scooter (4.1)
  topsnelheid: 11, // m/s (≈ 40 km/u)
  optrekTijd: 3, // s van 0 tot top
  remkracht: 16, // m/s²
  uitrollen: 2.5, // m/s² zonder gas
  draaicirkel: 2.6, // m, kleinste straal
  stoepFactor: 0.5, // topsnelheid op de stoep, als deel van de top
  // Camera (4.1)
  cameraVertraging: 0.18, // s, tijdconstante van het volgen
  vooruitkijken: 5, // m vooruit op de scooter bij topsnelheid
  zichtMin: 30, // m breed in stilstand (beslist)
  zichtMax: 40, // m breed bij topsnelheid (beslist)
  cameraHelling: 55, // graden tussen kijkrichting en grond (beslist)
  doorkijkStraal: 1.8, // m
} as const;

export type Tuning = { -readonly [K in keyof typeof TUNING_DEFAULTS]: number };

const KEY = 'gta-hanoi:tuning';

function load(): Tuning {
  const t: Tuning = { ...TUNING_DEFAULTS };
  try {
    const raw = typeof localStorage !== 'undefined' ? localStorage.getItem(KEY) : null;
    if (raw) {
      const saved = JSON.parse(raw) as Partial<Tuning>;
      for (const k of Object.keys(t) as (keyof Tuning)[]) {
        if (typeof saved[k] === 'number' && Number.isFinite(saved[k])) t[k] = saved[k]!;
      }
    }
  } catch {
    /* geen opslag beschikbaar: standaardwaarden */
  }
  return t;
}

export const tuning: Tuning = load();

export function saveTuning() {
  try {
    localStorage.setItem(KEY, JSON.stringify(tuning));
  } catch {
    /* negeren */
  }
}

export function resetTuning() {
  Object.assign(tuning, TUNING_DEFAULTS);
  saveTuning();
}
