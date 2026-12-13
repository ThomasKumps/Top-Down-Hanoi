/**
 * Het fluitje van de agent (16.2): een erwtenfluitje, hoog met een snelle triller. Het signaal is
 * twee korte stoten en een lange; tijdens de achtervolging één stoot. Tijdelijk WebAudio, via de
 * uitgang (14.1); zachter met de afstand.
 */
import { audio, uitgang } from '../game/horn';

/** Toonhoogte en triller (voorstel). */
export const FLUIT_HZ = 2900;
export const TRILLER_HZ = 32;
/** Volle sterkte tot hier, stil vanaf `FLUIT_STIL_M` (voorstel). */
export const FLUIT_VOL_M = 8;
export const FLUIT_STIL_M = 60;

/** Sterkte 0–1 op deze afstand. */
export function fluitSterkte(afstand: number): number {
  if (afstand <= FLUIT_VOL_M) return 1;
  return Math.max(0, 1 - (afstand - FLUIT_VOL_M) / (FLUIT_STIL_M - FLUIT_VOL_M));
}

/** Stoten van het signaal: [begin, duur] in seconden. */
export const SIGNAAL: [number, number][] = [[0, 0.14], [0.22, 0.14], [0.44, 0.75]];
export const STOOT: [number, number][] = [[0, 0.4]];

export function speelFluitje(soort: 'signaal' | 'stoot', afstand: number) {
  const sterk = fluitSterkte(afstand);
  if (sterk <= 0) return;
  try {
    const a = audio();
    if (!a) return;
    const t0 = a.currentTime + 0.01;
    const uit = uitgang(a);
    for (const [b, d] of soort === 'signaal' ? SIGNAAL : STOOT) {
      const t = t0 + b;
      const g = a.createGain();
      const v = 0.09 * sterk;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(v, t + 0.015);
      g.gain.setValueAtTime(v, t + d - 0.04);
      g.gain.exponentialRampToValueAtTime(0.0001, t + d);
      g.connect(uit);
      const o = a.createOscillator();
      o.type = 'sine';
      o.frequency.value = FLUIT_HZ;
      // De triller: het balletje in het fluitje
      const lfo = a.createOscillator();
      lfo.frequency.value = TRILLER_HZ;
      const diep = a.createGain();
      diep.gain.value = 260;
      lfo.connect(diep).connect(o.frequency);
      // Een tweede, zachtere boventoon maakt hem schel
      const o2 = a.createOscillator();
      o2.type = 'triangle';
      o2.frequency.value = FLUIT_HZ * 1.5;
      const g2 = a.createGain();
      g2.gain.value = 0.25;
      diep.connect(o2.frequency);
      o.connect(g);
      o2.connect(g2).connect(g);
      for (const x of [o, o2, lfo]) {
        x.start(t);
        x.stop(t + d + 0.02);
      }
    }
  } catch {
    /* geen geluid beschikbaar */
  }
}
