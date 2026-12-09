import { describe, expect, it } from 'vitest';
import { DEFAULT_SETTINGS, type WorldSettings } from '../core/settings';
import { buildParts, generateLayout } from './generate';
import { HANG_BAC } from './hangBac';
import { SPANDOEK_TEKST, spandoeken } from './jubilee';

const layout = generateLayout(HANG_BAC, 1010);
const tel = (j: WorldSettings['jubileum'], maand = 0) => {
  const p = buildParts(layout, { ...DEFAULT_SETTINGS, jubileum: j, maand });
  const n = (k: keyof typeof p) => (p[k] ?? []).length;
  return {
    vlag: n('vlag'),
    lampje: n('lampje'),
    lampion: n('lampion'),
    bloem: n('bloem'),
    vlaggetje: n('vlaggetje'),
    doek: spandoeken(layout.street, { ...DEFAULT_SETTINGS, jubileum: j, maand }).length,
  };
};

describe('jubileumversiering (6.1)', () => {
  const t = [0, 1, 2, 3, 4, 5].map((j) => tel(j as WorldSettings['jubileum']));

  it('niveau 0: niets; niveau 1: één vlag', () => {
    expect(Object.values(t[0]).every((v) => v === 0)).toBe(true);
    expect(t[1].vlag).toBe(1);
    expect(t[1].doek + t[1].lampje).toBe(0);
  });

  it('niveau 2: een vlag aan elke paar panden; spandoeken pas vanaf juli', () => {
    expect(t[2].vlag).toBeGreaterThan(5);
    expect(t[2].doek).toBe(0);
    expect(tel(2, 2).doek).toBeGreaterThan(0);
  });

  it('niveau 3: lampjessnoeren; 4: lampionnen en bloemstukken; 5: vlaggetjes langs elke gevel', () => {
    expect(t[3].lampje).toBeGreaterThan(50);
    expect(t[3].lampion).toBe(0);
    expect(t[4].lampion).toBeGreaterThan(0);
    expect(t[4].bloem).toBeGreaterThan(0);
    expect(t[5].vlaggetje).toBeGreaterThan(200);
  });

  it('elk niveau hangt duidelijk meer dan het vorige', () => {
    const som = (x: (typeof t)[number]) => Object.values(x).reduce((a, b) => a + b, 0);
    for (let j = 1; j <= 5; j++) expect(som(t[j])).toBeGreaterThan(som(t[j - 1]) * 1.3);
  });

  it('de tekst op de spandoeken', () => {
    expect(SPANDOEK_TEKST).toBe('Kỷ niệm 1000 năm Thăng Long – Hà Nội');
  });
});

describe('versiering volgt de maand (6.4 punt 7)', () => {
  it('mei 1, juni 2, juli 2, augustus 3, september 4, oktober 5; vast gezet wint', async () => {
    const { jubileumNiveau } = await import('./jubilee');
    const auto = { jubileum: 0 as const, jubileumVast: false };
    expect([0, 1, 2, 3, 4, 5].map((m) => jubileumNiveau(auto, m))).toEqual([1, 2, 2, 3, 4, 5]);
    expect(jubileumNiveau({ jubileum: 0, jubileumVast: true }, 5)).toBe(0);
  });
});
