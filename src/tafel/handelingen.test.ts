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
    const { arm, pose, DUUR, HANDEN } = await import('./handelingen');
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
            const l = arm(k, i, pose(spel, h, t).handen[k][i]).lengte;
            expect(l / rust, `${k}${i} ${h.soort} t=${t.toFixed(1)}`).toBeLessThan(2);
            expect(l / rust).toBeGreaterThan(0.6);
          }
      }
  });
});

describe('drinken: de hand houdt het kopje vast zonder erdoor te gaan', () => {
  it('voor beide kanten, met een gewoon en een te groot kopje, op elk moment', async () => {
    const { handYaw, pose, DUUR, HAND_MAAT } = await import('./handelingen');
    const { SCHIKKING } = await import('./sets');
    const { GROOT_KOPJE } = await import('./theetekens');
    const spel = { kopjes: { duc: 1, gast: 1 }, envelop: 'duc' as const };
    for (const wie of ['duc', 'gast'] as const)
      for (const schaal of [1, GROOT_KOPJE]) {
        const r = SCHIKKING.kopje.r * schaal;
        const hoog = SCHIKKING.kopje.h * schaal;
        const kopjeR = { duc: wie === 'duc' ? r : SCHIKKING.kopje.r, gast: wie === 'gast' ? r : SCHIKKING.kopje.r };
        const i = wie === 'duc' ? 1 : 0;
        let vast = 0;
        for (let t = 0; t <= DUUR.drink + 1e-9; t += 0.02) {
          const p = pose(spel, { soort: 'drink', wie }, t, undefined, kopjeR);
          const hand = p.handen[wie][i];
          const kopje = p.kopjes[wie].p;
          const rol = p.rol[wie][i] * (Math.PI / 2);
          const yaw = handYaw(wie, i, hand, p.rol[wie][i]);
          // Halve maten van de (gedraaide) hand: horizontaal opzij, in de lengte, en in de hoogte
          const opzij = Math.abs(Math.cos(rol)) * (HAND_MAAT.breed / 2) + Math.abs(Math.sin(rol)) * (HAND_MAAT.dik / 2);
          const lengte = HAND_MAAT.lang / 2;
          const hoogte = Math.abs(Math.sin(rol)) * (HAND_MAAT.breed / 2) + Math.abs(Math.cos(rol)) * (HAND_MAAT.dik / 2);
          const dx = kopje[0] - hand[0];
          const dz = kopje[2] - hand[2];
          const d = Math.hypot(dx, dz) || 1;
          const ax = [Math.cos(yaw), -Math.sin(yaw)];
          const az = [Math.sin(yaw), Math.cos(yaw)];
          const reik = Math.abs((dx / d) * ax[0] + (dz / d) * ax[1]) * opzij + Math.abs((dx / d) * az[0] + (dz / d) * az[1]) * lengte;
          const ernaast = d >= r + reik - 1e-4;
          const erboven = hand[1] - hoogte >= kopje[1] + hoog;
          expect(ernaast || erboven, `${wie} ×${schaal} t=${t.toFixed(2)}: afstand ${d.toFixed(3)} < ${(r + reik).toFixed(3)}`).toBe(true);
          // Tijdens het heffen houdt de hand het kopje echt vast: vlak ernaast, niet ergens anders
          if (t > 0.6 && t < 2.4) {
            expect(d - (r + reik)).toBeLessThan(0.01);
            vast++;
          }
        }
        expect(vast).toBeGreaterThan(50);
      }
  });
});
