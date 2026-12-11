import { describe, expect, it } from 'vitest';
import { nieuweKijker, stapKijkers } from './kijkers';
import { stand } from './merken';

const open = () => true;
const o = { regen: 0, donker: 0 };

describe('kijkers in de wereld', () => {
  it('een bewaker ziet de handeling, wordt argwanend, ziet, en draait zich naar Đức', () => {
    const w = nieuweKijker('bewaker', 0, 0, 0);
    const ev: string[] = [];
    for (let i = 0; i < 120; i++) ev.push(...stapKijkers([w], { x: 0.5, z: 3 }, { handeling: true }, o, open, 1 / 60).map((e) => e.wat));
    expect(ev).toEqual(['argwanend', 'gezien']);
    expect(w.k.yaw).toBeCloseTo(Math.atan2(0.5, 3), 2);
  });

  it('achter zijn rug merkt hij niets, en hij blijft in zijn eigen richting kijken', () => {
    const w = nieuweKijker('bewaker', 0, 0, 0);
    for (let i = 0; i < 300; i++) stapKijkers([w], { x: 0, z: -3 }, { handeling: true }, o, open, 1 / 60);
    expect(stand(w.m)).toBe('rustig');
    expect(w.k.yaw).toBe(0);
  });

  it('regen maakt het bereik korter: op 10 m ziet een bewaker niets bij een bui', () => {
    const w = nieuweKijker('bewaker', 0, 0, 0);
    for (let i = 0; i < 300; i++) stapKijkers([w], { x: 0, z: 10 }, { handeling: true }, { regen: 1, donker: 0 }, open, 1 / 60);
    expect(w.m.waarde).toBe(0);
  });
});
