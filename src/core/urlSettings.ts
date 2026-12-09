import { clampJubileum, DEFAULT_SETTINGS, type WorldSettings } from './settings';

/** Instellingen staan in de URL, zodat herladen of delen exact dezelfde straat geeft. */
export function readSettingsFromUrl(): WorldSettings {
  const q = new URLSearchParams(window.location.search);
  const seed = parseInt(q.get('seed') ?? '', 10);
  const jub = parseInt(q.get('jubileum') ?? '', 10);
  return {
    ...DEFAULT_SETTINGS,
    seed: Number.isFinite(seed) && seed >= 0 ? seed : DEFAULT_SETTINGS.seed,
    jubileum: Number.isFinite(jub) ? clampJubileum(jub) : DEFAULT_SETTINGS.jubileum,
    nacht: q.get('nacht') === '1',
    tijd: q.get('nacht') === '1' ? 'nacht' : q.get('nacht') === '0' ? 'dag' : 'klok',
    plek: q.get('plek') === 'spoor' ? 'spoorsteeg' : 'hangBac',
  };
}

export function writeSettingsToUrl(s: WorldSettings) {
  const q = new URLSearchParams(window.location.search);
  q.set('seed', String(s.seed));
  q.set('jubileum', String(s.jubileum));
  if (s.plek === 'spoorsteeg') q.set('plek', 'spoor');
  else q.delete('plek');
  if (s.tijd === 'klok') q.delete('nacht');
  else q.set('nacht', s.tijd === 'nacht' ? '1' : '0');
  window.history.replaceState(null, '', `${window.location.pathname}?${q.toString()}`);
}
