import { describe, expect, it } from 'vitest';
import { HANG_BAC } from '../world/hangBac';
import { generateLayout } from '../world/generate';
import { buildColliders } from '../world/collision';
import { missiePlekken, STAL_MIN } from './plekken';
import { zetStap, ruimOp } from './opstelling';
import { npc } from '../npc/store';
import { midden, rusteloos, stapGroep } from '../npc/klanten';
import { stapKijkers } from '../npc/kijkers';
import { geeft, stapOverdracht, OVERDRACHT_AFSTAND } from '../npc/overdracht';
import { BEGELEID_AFSTAND, stapKlaar } from './model';
import { MISSIES } from './missies';

const layout = generateLayout(HANG_BAC, 1010);
const col = buildColliders(layout);
const vrij = (x: number, z: number) => !col.clampToWalkable(x, z, 0).moved;
const plekken = missiePlekken(layout, vrij);
const ver = (a: { x: number; z: number }, b: { x: number; z: number }) => Math.hypot(a.x - b.x, a.z - b.z);
const DEF = MISSIES.find((m) => m.id === 'bun_cha')!;

describe('Bún chả en een envelop (hoofdstuk 11, stap 4)', () => {
  it('de plekken liggen aan Hàng Bạc: hotel bij Mã Mây, bar aan de noordkant bij Tạ Hiện, bia hơi schuin over', () => {
    for (const seed of [1010, 1, 2, 3]) {
      const l = generateLayout(HANG_BAC, seed);
      const c = buildColliders(l);
      const p = missiePlekken(l, (x, z) => !c.clampToWalkable(x, z, 0).moved);
      for (const n of ['hotel', 'bar', 'bia', 'buncha']) expect(p[n], `${n} bij seed ${seed}`).toBeTruthy();
      const s = (n: string) => l.street.project(p[n].x, p[n].z);
      expect(s('bar').d).toBeGreaterThan(0); // noordkant
      expect(Math.abs(s('bar').s - 144.6)).toBeLessThan(10);
      expect(s('bia').d).toBeLessThan(0); // zuidkant, over de straat
      expect(Math.abs(s('hotel').s - 285)).toBeLessThan(12);
      expect(ver(p.buncha, p.bar)).toBeGreaterThanOrEqual(STAL_MIN);
      expect(ver(p.buncha, p.hotel)).toBeGreaterThanOrEqual(STAL_MIN);
    }
  });

  it('meelopen: Mark en Jodie lopen achter Đức aan naar het stalletje en de stap is af', () => {
    ruimOp();
    const duc = { ...plekken.hotel };
    const c = (_: number) => ({ layout, vrij, plekken, t: 0, duc, keuze: null });
    zetStap('bun_cha', 0, c(0));
    zetStap('bun_cha', 1, c(1));
    const g = npc.klanten!;
    expect(g.mee).toBe(true);
    const doel = plekken.buncha;
    const dt = 0.1;
    let t = 0;
    // Đức wandelt in een rechte lijn (1.5 m/s) naar het stalletje en wacht er even
    while (t < 200) {
      const d = ver(duc, doel);
      if (d > 0.5) {
        duc.x += ((doel.x - duc.x) / d) * 1.5 * dt;
        duc.z += ((doel.z - duc.z) / d) * 1.5 * dt;
      }
      stapGroep(g, duc, t, dt);
      t += dt;
      if (stapKlaar(DEF.stappen[1], { duc, klanten: midden(g), plek: (n) => plekken[n], uur: 10 })) break;
    }
    expect(ver(midden(g), doel)).toBeLessThanOrEqual(BEGELEID_AFSTAND);
    expect(rusteloos(g)).toBe(false);
    // Aan tafel bij de praatstap
    zetStap('bun_cha', 2, c(2));
    expect(g.eten).toBe(true);
    expect(g.mee).toBe(false);
  });

  /** De overdracht na een keuze bij de bar: Đức wacht `eerst` s, loopt naar Lâm en houdt 2 s vast. */
  function overdracht(keuze: string, eerst: number) {
    ruimOp();
    const duc = { ...plekken.bar };
    duc.z += 2.5; // voor de bar, op de stoep
    const c = (_: number) => ({ layout, vrij, plekken, t: 0, duc, keuze });
    for (const s of [0, 4, 5]) zetStap('bun_cha', s, c(s));
    // Na de karaokekeuze staan Mark en Jodie bij Đức voor de bar
    const g = npc.klanten!;
    g.leden.forEach((w, i) => { w.k.x = duc.x + i; w.k.z = duc.z + 0.5; });
    zetStap('bun_cha', 5, c(5));
    const o = npc.overdracht!;
    const dt = 0.1;
    let t = 0;
    let gezien = false;
    let klaar = false;
    while (t < eerst + 30 && !klaar && !gezien) {
      const d = ver(duc, o.lam.k);
      const bij = d < OVERDRACHT_AFSTAND * 0.8;
      if (t >= eerst && !bij) {
        duc.x += ((o.lam.k.x - duc.x) / d) * 1.5 * dt;
        duc.z += ((o.lam.k.z - duc.z) / d) * 1.5 * dt;
      }
      stapGroep(g, duc, t, dt);
      const ev = stapKijkers(npc.kijkers, duc, { handeling: geeft(o) }, { regen: 0, donker: 0 }, vrij, dt);
      if (ev.some((e) => e.soort === 'klant' && e.wat === 'gezien') && geeft(o)) gezien = true;
      klaar = stapOverdracht(o, t >= eerst && bij, dt);
      t += dt;
    }
    return { gezien, klaar, aandacht: g.aandacht };
  }

  it('bia hơi: veilig, ook als Đức even treuzelt', () => {
    expect(overdracht('bia', 20)).toMatchObject({ gezien: false, klaar: true });
  });

  it('binnen: snel is veilig; wie treuzelt, wordt gezien', () => {
    expect(overdracht('binnen', 0)).toMatchObject({ gezien: false, klaar: true });
    expect(overdracht('binnen', 25).gezien).toBe(true);
  });

  it('toilet: snel gaat, maar Jodie wordt ongeduldig en ziet het als het lang duurt', () => {
    expect(overdracht('toilet', 0)).toMatchObject({ gezien: false, klaar: true });
    expect(overdracht('toilet', 30).gezien).toBe(true);
  });
});
