import { describe, expect, it } from 'vitest';
import { generateLayout } from '../world/generate';
import { SPOORSTEEG } from '../world/spoorsteeg';
import { newTrein, startTrein, stepTrein, treinGepland, treinOp, WAARSCHUWING_SEC, TREIN_INTERVAL_MIN } from './train';

const st = generateLayout(SPOORSTEEG, 1010).street;

describe('de trein', () => {
  it('komt om de 2 speluren, met 30 s (12 speelminuten) waarschuwing', () => {
    let n = 0;
    for (let m = 7 * 60; m < 19 * 60; m += 0.4) if (treinGepland(m, m + 0.4)) n++;
    expect(n).toBe((12 * 60) / TREIN_INTERVAL_MIN);
    // waarschuwing 12 speelminuten voor het even uur
    expect(treinGepland(9 * 60 + 47.9, 9 * 60 + 48.1)).toBe(true);
    // geen trein bij een sprong van de klok
    expect(treinGepland(8 * 60, 13 * 60)).toBe(false);
  });

  it('waarschuwing, opruimen, passeren, alles terug', () => {
    const tr = newTrein();
    const ev: string[] = [];
    const fasen = new Set<string>();
    ev.push(...stepTrein(tr, 0.1, st, true));
    expect(tr.fase).toBe('waarschuwing');
    let t = 0, opgeruimdBijBinnen = -1, overSteeg = false;
    while (t < 200 && !(tr.fase === 'rust' && t > WAARSCHUWING_SEC)) {
      ev.push(...stepTrein(tr, 0.1, st, false));
      fasen.add(tr.fase);
      if (tr.fase === 'rijden' && opgeruimdBijBinnen < 0) opgeruimdBijBinnen = tr.opgeruimd;
      if (treinOp(tr, st.length / 2)) overSteeg = true;
      t += 0.1;
    }
    expect([...fasen]).toEqual(['waarschuwing', 'rijden', 'terug', 'rust']);
    expect(opgeruimdBijBinnen).toBe(1);
    expect(overSteeg).toBe(true);
    expect(tr.opgeruimd).toBe(0);
    expect(ev).toContain('bel');
    expect(ev).toContain('hoorn');
    expect(ev).toContain('weg');
  });

  it('direct (testpaneel): binnen enkele seconden', () => {
    const tr = newTrein();
    startTrein(tr, true);
    for (let i = 0; i < 50; i++) stepTrein(tr, 0.1, st, false);
    expect(tr.fase).toBe('rijden');
  });
});
