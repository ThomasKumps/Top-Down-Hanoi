import { describe, expect, it } from 'vitest';
import { DPR, DRUPPELS_LAAG, kwaliteitNu, zetKwaliteit } from './quality';

describe('kwaliteit (6.1)', () => {
  it('standaard hoog; de speler kiest, niets schakelt vanzelf', () => {
    expect(kwaliteitNu()).toBe('hoog');
    zetKwaliteit('laag');
    expect(kwaliteitNu()).toBe('laag');
    zetKwaliteit('hoog');
    expect(kwaliteitNu()).toBe('hoog');
  });
  it('laag: minder druppels en geen hoge pixeldichtheid', () => {
    expect(DRUPPELS_LAAG).toBeLessThan(0.5);
    expect(DPR.laag[1]).toBeLessThan(DPR.hoog[1]);
  });
});
