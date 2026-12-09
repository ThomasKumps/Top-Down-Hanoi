import { describe, expect, it } from 'vitest';
import { generateLayout } from '../world/generate';
import { HANG_BAC } from '../world/hangBac';
import { SPOORSTEEG } from '../world/spoorsteeg';
import { buildColliders } from '../world/collision';
import { DUC_STRAAL } from '../game/sim';
import { compileerInk } from '../dialog/inkCompile';
import { leesInkMap } from '../dialog/inkPlugin';
import { personage } from '../dialog/personages';
import { Story } from 'inkjs';
import { draaiNaar, plaatsPersonen, praatbaar, PRAAT_AFSTAND, yawNaar } from './personen';

const layout = generateLayout(HANG_BAC, 1010);
const personen = plaatsPersonen(layout);

describe('personages in de wereld', () => {
  it('Bà Hạnh staat in de deur van de zilverwinkel, alleen op Hàng Bạc', () => {
    expect(personen.map((p) => p.id)).toEqual(['hanh']);
    expect(plaatsPersonen(generateLayout(SPOORSTEEG, 1010))).toEqual([]);
  });

  it('elk personage bestaat en zijn knoop bestaat in Ink', () => {
    const story = new Story(compileerInk(leesInkMap('ink')).json!);
    for (const p of personen) {
      expect(personage(p.id)).toBeDefined();
      expect(story.mainContentContainer.namedContent.has(p.knoop)).toBe(true);
    }
  });

  it('Đức kan vóór haar staan en haar dan aanspreken, maar niet door haar heen lopen', () => {
    const h = personen[0];
    const col = buildColliders(layout);
    // Recht voor haar, op de stoep
    const vx = Math.sin(h.yaw), vz = Math.cos(h.yaw);
    const voor = col.resolve(h.x + vx * 1.2, h.z + vz * 1.2, DUC_STRAAL);
    expect(Math.hypot(voor.x - h.x - vx * 1.2, voor.z - h.z - vz * 1.2)).toBeLessThan(0.05);
    expect(praatbaar(personen, voor.x, voor.z)?.id).toBe('hanh');
    // Op haar plek wordt Đức weggeduwd
    const op = col.resolve(h.x, h.z, DUC_STRAAL);
    expect(Math.hypot(op.x - h.x, op.z - h.z)).toBeGreaterThan(0.2);
    // Te ver: niet
    expect(praatbaar(personen, h.x + vx * (PRAAT_AFSTAND + 0.5), h.z + vz * (PRAAT_AFSTAND + 0.5))).toBeNull();
  });

  it('draaien gaat de kortste weg en houdt op bij het doel', () => {
    expect(draaiNaar(3, -3, 10)).toBeCloseTo(-3 + 2 * Math.PI);
    expect(draaiNaar(0, 1, 0.1)).toBeCloseTo(0.1);
    expect(yawNaar(0, 0, 1, 0)).toBeCloseTo(Math.PI / 2);
  });
});
