/**
 * Kleuren uit de stijlbijbel (1.3). Dit is de ENIGE bron van kleuren in het spel.
 * Voeg hier geen kleuren toe die niet in de tabel van 1.3 staan.
 */
export const PALETTE = {
  stad: { hoofd: '#C9A66B', accent: '#8FA88A', basis: '#1C1F26' },
  familie: { hoofd: '#E8B33A', accent: '#7393A7', basis: '#9C4F2E' },
  oudeGarde: { hoofd: '#C3C7CC', accent: '#9E2A2B', basis: '#3A2417' },
  nieuwGeld: { hoofd: '#FF3EA5', accent: '#E6F2EE', basis: '#5A6B3B' },
  ziekenhuis: { hoofd: '#B5D3A0', accent: '#ECE4C6', basis: '#85857F' },
  westerlingen: { hoofd: '#F3EEE2', accent: '#B5893C', basis: '#3F7A4E' },
  macht: { hoofd: '#E9A6B8', accent: '#C9A23F', basis: '#151013' },
  jubileum: { hoofd: '#DA251D', accent: '#FFCD00' },
} as const;

export type Wereld = keyof typeof PALETTE;
