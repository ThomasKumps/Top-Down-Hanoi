import { describe, expect, it } from 'vitest';
import { createGameState } from './state';
import { laatScooterStaan, pakScooter, pakbareScooter, repStraat } from './steal';
import { waarde } from './meters';
import { createTraffic } from '../npc/traffic';
import { eigenaarErbij, nieuweEigenaars, stepEigenaars, UIT_ZICHT } from '../npc/owners';
import { generateLayout } from '../world/generate';
import { HANG_BAC } from '../world/hangBac';
import { buildColliders } from '../world/collision';

const layout = generateLayout(HANG_BAC, 1010);
const col = buildColliders(layout);
const st = layout.street;

function opzet() {
  const g = createGameState();
  const t = createTraffic(9);
  const b = t.bikes[0];
  const [x, z] = st.pointAt(150, 0);
  Object.assign(b, { fase: 'wachten', x, z, yaw: Math.PI / 2, speed: 0, passagiers: 0 });
  Object.assign(g.duc, { x: x + 1, z });
  const [ex, ez] = st.pointAt(120, 1);
  Object.assign(g.scooter, { x: ex, z: ez, yaw: 0 });
  return { g, t, b, eigen: { x: ex, z: ez } };
}

describe('scooter stelen', () => {
  it('een wachtende scooter is te pakken; stelen telt in de reputatie', () => {
    const { g, t, b } = opzet();
    expect(pakbareScooter(t, g, 2.2)).toBe(0);
    const r = pakScooter(g, t, 0);
    expect(r.eigenaar).not.toBeNull();
    expect(g.mode).toBe('rijden');
    expect(b.fase).toBe('gestolen');
    // 9.1: Rep −1 (startwaarde 5); de onderwereld is OG en NG en blijft ongemoeid
    expect(g.meters.rep).toBe(4);
    expect(g.meters.og).toBe(3);
    expect(g.meters.ng).toBe(1);
  });

  it('daden in de straat kosten hooguit één Rep per speldag', () => {
    const { g } = opzet();
    expect(repStraat(g)).toBe(true);
    expect(repStraat(g)).toBe(false);
    expect(g.meters.rep).toBe(4);
    g.clock.dag += 1;
    expect(repStraat(g)).toBe(true);
    expect(g.meters.rep).toBe(3);
    // Rep zakt niet onder 0 (wie de meter leest, ziet hem begrensd)
    for (let d = 0; d < 20; d++) {
      g.clock.maand = Math.floor(d / 3);
      g.clock.dag = d % 3;
      repStraat(g);
    }
    expect(waarde(g.meters, 'rep')).toBe(0);
  });

  it('afstappen: de gestolen scooter blijft staan, de eigen scooter staat nog waar hij was', () => {
    const { g, t, b, eigen } = opzet();
    pakScooter(g, t, 0);
    g.scooter.x += 10;
    laatScooterStaan(g, t);
    expect(b.fase).toBe('achtergelaten');
    expect(g.scooter.x).toBeCloseTo(eigen.x);
    expect(g.gestolen).toBeNull();
    // een achtergelaten scooter opnieuw pakken kost geen reputatie meer
    Object.assign(g.duc, { x: b.x + 1, z: b.z });
    expect(pakScooter(g, t, 0).eigenaar).toBeNull();
    expect(g.meters.rep).toBe(4);
  });

  it('de eigenaar haalt je in als je stilstaat, en geeft op als je wegrijdt', () => {
    const { g, t, b } = opzet();
    const r = pakScooter(g, t, 0);
    const list = nieuweEigenaars();
    const e = eigenaarErbij(list, r.eigenaar!.x + 3, r.eigenaar!.z, 0, '', '')!;
    let ev: string[] = [];
    for (let i = 0; i < 120 && !ev.length; i++)
      ev = stepEigenaars(list, 1 / 30, col, () => g.scooter, () => g.gestolen === 0, g.scooter).map((x) => x.type);
    expect(ev).toEqual(['ingehaald']);

    // Opnieuw, nu rijdt Đức ver weg
    Object.assign(e, { actief: true, fase: 'rennen', x: b.x, z: b.z, timer: 0, uitZicht: 0 });
    const [vx, vz] = st.pointAt(150 - UIT_ZICHT - 10, 0);
    Object.assign(g.scooter, { x: vx, z: vz });
    ev = [];
    for (let i = 0; i < 150 && !ev.length; i++)
      ev = stepEigenaars(list, 1 / 30, col, () => g.scooter, () => true, g.scooter).map((x) => x.type);
    expect(ev).toEqual(['opgegeven']);
  });
});
