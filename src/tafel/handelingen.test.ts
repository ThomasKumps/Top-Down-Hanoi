import { describe, expect, it } from 'vitest';
import { DUUR, HANDEN, KOPJE_PLEK, klankenTussen, naHandeling, pose, type Handeling, type Tafelspel } from './handelingen';
import { SCHIKKING, TAFEL } from './sets';
import { doeHandeling, handelingBezig, stapHandelingen, tafelSpel } from './tafel';

const leeg: Tafelspel = { kopjes: { duc: 0, gast: 0 }, envelop: 'duc' };
const afstand = (a: number[], b: number[]) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

describe('handelingen aan tafel (8.4 stap 2)', () => {
  const alle: Handeling[] = [
    { soort: 'schenk', wie: 'gast', voor: 'duc' },
    { soort: 'schenk', wie: 'duc', voor: 'gast' },
    { soort: 'drink', wie: 'duc' },
    { soort: 'drink', wie: 'gast' },
    { soort: 'envelop' },
  ];

  it('elke handeling begint en eindigt in rust: niets springt', () => {
    for (const h of alle) {
      const voor = pose(leeg, null, 0);
      const begin = pose(leeg, h, 0);
      const na = naHandeling(leeg, h);
      const eind = pose(leeg, h, DUUR[h.soort]);
      const rust = pose(na, null, 0);
      for (const k of ['duc', 'gast'] as const)
        for (const i of [0, 1]) {
          expect(afstand(begin.handen[k][i], voor.handen[k][i]), `${h.soort} begin`).toBeLessThan(1e-6);
          expect(afstand(eind.handen[k][i], rust.handen[k][i]), `${h.soort} eind`).toBeLessThan(1e-6);
        }
      expect(afstand(eind.pot.p, rust.pot.p)).toBeLessThan(1e-6);
      expect(eind.pot.kantel).toBeCloseTo(0);
    }
  });

  it('schenken vult het kopje, het straaltje valt in het kopje', () => {
    const h: Handeling = { soort: 'schenk', wie: 'gast', voor: 'duc' };
    let straal = 0;
    for (let t = 0; t <= DUUR.schenk; t += 0.05) {
      const p = pose(leeg, h, t);
      if (!p.straal) continue;
      straal++;
      const kopje = KOPJE_PLEK.duc;
      expect(Math.hypot(p.straal.naar[0] - kopje[0], p.straal.naar[2] - kopje[2])).toBeLessThan(SCHIKKING.kopje.r);
      expect(p.straal.naar[1]).toBeGreaterThan(TAFEL.hoogte);
    }
    expect(straal).toBeGreaterThan(10);
    expect(pose(leeg, h, DUUR.schenk).kopjes.duc.niveau).toBeCloseTo(1);
    expect(naHandeling(leeg, h).kopjes).toEqual({ duc: 1, gast: 0 });
  });

  it('drinken leegt het kopje; de envelop schuift naar de gastheer', () => {
    const vol: Tafelspel = { ...leeg, kopjes: { duc: 1, gast: 1 } };
    expect(pose(vol, { soort: 'drink', wie: 'duc' }, DUUR.drink).kopjes.duc.niveau).toBeCloseTo(0);
    expect(naHandeling(vol, { soort: 'drink', wie: 'duc' }).kopjes).toEqual({ duc: 0, gast: 1 });
    const e = pose(leeg, { soort: 'envelop' }, DUUR.envelop).envelop!;
    expect(e[2]).toBeLessThan(0); // aan de kant van de gastheer
    expect(naHandeling(leeg, { soort: 'envelop' }).envelop).toBe('gast');
  });

  it('de envelop schuift niet over het schaaltje of de kopjes', () => {
    const { b, d } = SCHIKKING.envelop;
    const rond = [{ ...SCHIKKING.schaaltje }, ...SCHIKKING.kopjes.map((k) => ({ ...k, r: SCHIKKING.kopje.r }))];
    for (let t = 0; t <= DUUR.envelop; t += 0.05) {
      const e = pose(leeg, { soort: 'envelop' }, t).envelop!;
      for (const c of rond) {
        // Dichtste punt van de rechthoek tot het midden van het ronde voorwerp
        const dx = Math.max(Math.abs(c.x - e[0]) - b / 2, 0);
        const dz = Math.max(Math.abs(c.z - e[2]) - d / 2, 0);
        expect(Math.hypot(dx, dz), `t=${t.toFixed(2)}`).toBeGreaterThan(c.r);
      }
    }
  });

  it('de handen blijven boven het tafelblad of erboven', () => {
    for (const h of alle)
      for (let t = 0; t <= DUUR[h.soort]; t += 0.1) {
        const p = pose(leeg, h, t);
        for (const k of ['duc', 'gast'] as const) for (const hand of p.handen[k]) expect(hand[1]).toBeGreaterThanOrEqual(HANDEN.duc[0][1] - 0.03);
      }
  });

  it('geluiden vallen één keer, op hun moment', () => {
    const h: Handeling = { soort: 'schenk', wie: 'gast', voor: 'duc' };
    const alleKlanken: string[] = [];
    for (let t = 0; t < DUUR.schenk; t += 0.1) alleKlanken.push(...klankenTussen(h, t, t + 0.1));
    expect(alleKlanken).toEqual(['schenk', 'tik']);
  });

  it('de rij speelt handelingen na elkaar af en past de tafel aan', () => {
    tafelSpel.spel = { ...leeg };
    doeHandeling({ soort: 'schenk', wie: 'gast', voor: 'duc' });
    doeHandeling({ soort: 'drink', wie: 'duc' });
    expect(handelingBezig()).toBe(true);
    let n = 0;
    while (handelingBezig() && n++ < 1000) stapHandelingen(0.05);
    expect(tafelSpel.spel.kopjes.duc).toBe(0);
    expect(n).toBeGreaterThan((DUUR.schenk + DUUR.drink) / 0.05 - 2);
  });
});

describe('slokje', () => {
  it('laat het kopje half vol, ook in de houding aan het einde', async () => {
    const { naHandeling, pose, DUUR, SLOK } = await import('./handelingen');
    const vol = { kopjes: { duc: 1, gast: 0 }, envelop: 'duc' as const };
    const h = { soort: 'drink' as const, wie: 'duc' as const, slok: true };
    expect(naHandeling(vol, h).kopjes.duc).toBe(1 - SLOK);
    expect(pose(vol, h, DUUR.drink).kopjes.duc.niveau).toBeCloseTo(1 - SLOK, 5);
  });
});

describe('armen van schouder naar hand', () => {
  it('de schouders liggen buiten beeld, ook op een smal of breed scherm', async () => {
    const THREE = await import('three');
    const { SCHOUDERS } = await import('./handelingen');
    const { TAFEL_CAMERA } = await import('./sets');
    for (const aspect of [844 / 390, 4 / 3, 21 / 9]) {
      const cam = new THREE.PerspectiveCamera(TAFEL_CAMERA.fov, aspect, 0.05, 20);
      cam.position.set(...TAFEL_CAMERA.positie);
      cam.lookAt(...TAFEL_CAMERA.doel);
      cam.updateMatrixWorld();
      for (const kant of ['duc', 'gast'] as const)
        for (const s of SCHOUDERS[kant]) {
          const p = new THREE.Vector3(...s).project(cam);
          expect(Math.abs(p.y) > 1 || Math.abs(p.x) > 1 || p.z > 1, `${kant} ${s} bij ${aspect.toFixed(2)}`).toBe(true);
        }
    }
  });

  // De arm wordt langer, niet dunner: zoals een echte arm die zich bij de elleboog strekt. Alleen
  // een absurde rek (de schouder te dichtbij gekozen) is een fout. De envelop over tafel schuiven is de langste reik (~1,8×).
  it('de onderarm wordt in geen enkele handeling meer dan twee keer zo lang', async () => {
    const { arm, armIn, pose, DUUR, HANDEN } = await import('./handelingen');
    const handelingen = [
      { soort: 'schenk', wie: 'gast', voor: 'duc' },
      { soort: 'schenk', wie: 'duc', voor: 'gast' },
      { soort: 'schenk', wie: 'duc', voor: 'duc' },
      { soort: 'drink', wie: 'duc' },
      { soort: 'drink', wie: 'gast' },
      { soort: 'envelop' },
    ] as const;
    const spel = { kopjes: { duc: 1, gast: 1 }, envelop: 'duc' as const };
    for (const k of ['duc', 'gast'] as const)
      for (const i of [0, 1] as const) {
        const rust = arm(k, i, HANDEN[k][i]).lengte;
        for (const h of handelingen)
          for (let t = 0; t <= DUUR[h.soort]; t += 0.1) {
            const l = armIn(pose(spel, h, t), k, i).lengte;
            expect(l / rust, `${k}${i} ${h.soort} t=${t.toFixed(1)}`).toBeLessThan(2);
            expect(l / rust).toBeGreaterThan(0.6);
          }
      }
  });
});

describe('drinken: de hand omvat het kopje zonder erin te komen', () => {
  // Elke doos van de hand (dicht bemonsterd), de pols en de onderarm blijven buiten het kopje, en
  // niets van de hand hangt boven de opening (de thee is heet). Tijdens het heffen raakt de hand de wand.
  it('voor beide kanten, met een gewoon en een te groot kopje, op elk moment', async () => {
    const { ARM_R, armIn, greepDelen, pose, wandStraal, DUUR } = await import('./handelingen');
    const { SCHIKKING } = await import('./sets');
    const { GROOT_KOPJE } = await import('./theetekens');
    const spel = { kopjes: { duc: 1, gast: 1 }, envelop: 'duc' as const };
    const N = 4;
    for (const wie of ['duc', 'gast'] as const)
      for (const schaal of [1, GROOT_KOPJE]) {
        const R = SCHIKKING.kopje.r * schaal;
        const H = SCHIKKING.kopje.h * schaal;
        const kopjeR = { duc: SCHIKKING.kopje.r, gast: SCHIKKING.kopje.r, [wie]: R };
        const i = wie === 'duc' ? 1 : 0;
        let raakt = 0;
        let fout: string | undefined;
        for (let t = 0; t <= DUUR.drink + 1e-9; t += 0.01) {
          const p = pose(spel, { soort: 'drink', wie }, t, undefined, kopjeR);
          const c = p.kopjes[wie].p;
          const g = p.greep[wie]!;
          const wat = `${wie} ×${schaal} t=${t.toFixed(2)}`;
          const straal = (x: number, z: number) => Math.hypot(x - c[0], z - c[2]);
          let dichtst = Infinity;
          for (const d of greepDelen(g)) {
            const cs = Math.cos(d.yaw), sn = Math.sin(d.yaw);
            for (let a = 0; a <= N; a++)
              for (let b = 0; b <= N; b++)
                for (let e = 0; e <= N; e++) {
                  const lx = (a / N - 0.5) * d.maat[0], ly = (b / N - 0.5) * d.maat[1], lz = (e / N - 0.5) * d.maat[2];
                  const x = d.c[0] + lx * cs + lz * sn, y = d.c[1] + ly, z = d.c[2] - lx * sn + lz * cs;
                  const rr = straal(x, z);
                  const wand = wandStraal(R, H, y - c[1]);
                  // Niet in het porselein of de thee, en ook niet erboven
                  if (y >= c[1] && rr < wand) fout ??= `${wat}: hand op ${rr.toFixed(4)} < ${wand.toFixed(4)} (y ${(y - c[1]).toFixed(3)})`;
                  if (y >= c[1] && y <= c[1] + H) dichtst = Math.min(dichtst, rr - wand);
                }
          }
          // De onderarm (met pols): een buis van ARM_R tot 1,15 ARM_R; blijft van het kopje weg
          const a = armIn(p, wie, i);
          for (let n = 0; n <= 40; n++) {
            const k = n / 40;
            const q = [0, 1, 2].map((j) => a.pols[j] + (a.schouder[j] - a.pols[j]) * k);
            const ra = ARM_R * (1 + 0.15 * k);
            const binnenHoogte = q[1] > c[1] - ra && q[1] < c[1] + H + ra;
            if (binnenHoogte && straal(q[0], q[2]) < R + ra) fout ??= `${wat}: arm op ${k.toFixed(2)}`;
          }
          if (g.open === 0) {
            expect(g.midden).toEqual(c);
            expect(dichtst, `${wat}: hand los van de wand`).toBeLessThan(0.004);
            raakt++;
          }
        }
        expect(fout).toBeUndefined();
        expect(raakt).toBeGreaterThan(150);
      }
  });
});
