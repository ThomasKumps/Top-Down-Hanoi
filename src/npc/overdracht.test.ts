import { describe, expect, it } from 'vitest';
import { HANG_BAC } from '../world/hangBac';
import { generateLayout } from '../world/generate';
import { buildColliders } from '../world/collision';
import { stapKijkers } from './kijkers';
import { stapGroep } from './klanten';
import { stand } from './merken';
import { bijLam, geeft, LAM_VERDER, noteerGezien, OVERDRACHT_S, stapOverdracht, zetOverdracht } from './overdracht';

const layout = generateLayout(HANG_BAC, 1010);
const col = buildColliders(layout);
const vrij = (x: number, z: number) => !col.clampToWalkable(x, z, 0).moved;
const rust = { handeling: false, rennen: false, claxon: false, gestolen: false, massa: false };

function scene() {
  const s = zetOverdracht(layout, vrij, { x: 0, z: 0 }, 0);
  expect(s).not.toBeNull();
  return s!;
}

/** Đức naast Lâm, aan de kant van de tafel. */
function bijDeDeur(s: ReturnType<typeof scene>) {
  const { lam } = s.o;
  const d = Math.hypot(s.o.tafel.x - lam.k.x, s.o.tafel.z - lam.k.z);
  return { x: lam.k.x + ((s.o.tafel.x - lam.k.x) / d) * 1, z: lam.k.z + ((s.o.tafel.z - lam.k.z) / d) * 1 };
}

/** Speel de overdracht: `n` s knop vast bij Lâm, met kijkers en klanten erbij. */
function geef(s: ReturnType<typeof scene>, n: number, t0: number) {
  const duc = bijDeDeur(s);
  const kijkers = [...s.klanten.leden, s.o.lam];
  const dt = 0.05;
  for (let t = 0; t < n; t += dt) {
    expect(bijLam(s.o, duc.x, duc.z)).toBe(s.o.klaar ? false : true);
    stapOverdracht(s.o, true, dt);
    stapGroep(s.klanten, duc, t0 + t, dt);
    const ev = stapKijkers(kijkers, duc, { ...rust, handeling: geeft(s.o) }, { regen: 0, donker: 0 }, vrij, dt);
    for (const e of ev) if (e.wat === 'gezien') noteerGezien(s.o, kijkers.find((w) => w.id === e.id)!.naam!);
  }
  return kijkers;
}

describe('proefscène De overdracht (10.4 stap 5)', () => {
  it('Mark en Jodie eten aan het stalletje, Lâm staat verderop in een deuropening', () => {
    const s = scene();
    expect(s.klanten.eten).toBe(true);
    expect(s.klanten.leden.map((w) => w.naam)).toEqual(['Mark', 'Jodie']);
    expect(s.o.lam.naam).toBe('Lâm');
    expect(s.o.lam.k.soort).toBe('contact');
    expect(vrij(s.o.lam.k.x, s.o.lam.k.z)).toBe(true);
    const { s: sl, d: dl } = layout.street.project(s.o.lam.k.x, s.o.lam.k.z);
    const { s: st, d: dt } = layout.street.project(s.o.tafel.x, s.o.tafel.z);
    expect(Math.abs(sl - st)).toBeCloseTo(LAM_VERDER, 5);
    expect(Math.sign(dl)).toBe(Math.sign(dt));
    expect(Math.abs(dl)).toBeGreaterThan(Math.abs(dt)); // dichter bij de gevel dan de tafel
    expect(Math.hypot(s.duc.x - s.o.tafel.x, s.duc.z - s.o.tafel.z)).toBeLessThan(3);
  });

  it('de knop 2 s vasthouden; loslaten begint opnieuw', () => {
    const s = scene();
    for (let t = 0; t < 1.5; t += 0.1) stapOverdracht(s.o, true, 0.1);
    expect(geeft(s.o)).toBe(true);
    stapOverdracht(s.o, false, 0.1);
    expect(s.o.vast).toBe(0);
    let klaar = 0;
    for (let t = 0; t < OVERDRACHT_S + 0.5; t += 0.1) if (stapOverdracht(s.o, true, 0.1)) klaar++;
    expect(klaar).toBe(1);
    expect(s.o.klaar).toBe(true);
    expect(geeft(s.o)).toBe(false);
  });

  it('terwijl ze eten ziet niemand het; Lâm merkt nooit iets', () => {
    const s = scene();
    const kijkers = geef(s, OVERDRACHT_S + 0.2, 1);
    expect(s.o.klaar).toBe(true);
    expect(s.o.gezienDoor).toEqual([]);
    for (const w of kijkers) expect(stand(w.m)).toBe('rustig');
  });

  it('rusteloze klanten kijken naar Đức en zien de overdracht', () => {
    const s = scene();
    s.klanten.rustTot = 0;
    s.klanten.eten = false;
    s.klanten.aandacht = 1;
    // Even laten omdraaien (120°/s) voor de knop ingedrukt wordt
    const duc = bijDeDeur(s);
    for (let t = 0; t < 2; t += 0.05) {
      stapGroep(s.klanten, duc, 100 + t, 0.05);
      stapKijkers(s.klanten.leden, duc, rust, { regen: 0, donker: 0 }, vrij, 0.05);
    }
    // Net niet klaar (1,9 s): hoe ver zijn ze dan met merken?
    geef(s, 1.9, 102);
    const voor = s.klanten.leden.map((w) => w.m.waarde);
    expect(Math.max(...voor)).toBeGreaterThan(0.5);
    expect(s.o.lam.m.waarde).toBe(0);
  });
});
