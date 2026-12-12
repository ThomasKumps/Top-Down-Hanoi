import { describe, expect, it } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import { PERSONAGES } from '../../dialog/personages';
import { GEWOON, tekeningVan, UITDRUKKINGEN, UITERLIJK, ZONDER_GEZICHT } from './portretten';

/** De getekende portretten (2.1): wie spreekt, heeft een gezicht, behalve wie bewust een silhouet houdt. */
describe('getekende portretten', () => {
  it('elk personage heeft een tekening, behalve de arts, de tussenpersoon en de stem aan de telefoon', () => {
    for (const p of PERSONAGES) {
      if ((ZONDER_GEZICHT as readonly string[]).includes(p.id)) expect(UITERLIJK[p.id], p.id).toBeUndefined();
      else expect(tekeningVan(p.id, null), p.id).not.toBeNull();
    }
  });

  it('de drie uitdrukkingen uit 2.1 zijn er voor elk hoofdpersonage, en verschillen', () => {
    for (const p of PERSONAGES.filter((x) => x.uitdrukkingen.length)) {
      const eigen = UITDRUKKINGEN[p.id];
      expect(Object.keys(eigen ?? {}).sort(), p.id).toEqual([...p.uitdrukkingen].sort());
      const vormen = new Set(Object.values(eigen).map((e) => JSON.stringify(e)));
      expect(vormen.size, p.id).toBe(3);
      for (const u of p.uitdrukkingen) expect(tekeningVan(p.id, u)!.e).toBe(eigen[u]);
    }
    // Wie geen portretten heeft, heeft ook geen eigen uitdrukkingen
    for (const id of Object.keys(GEWOON)) expect(UITDRUKKINGEN[id]).toBeUndefined();
  });

  it('elke spreker in Ink heeft een tekening of een bewust silhouet', () => {
    const tekst = readdirSync('ink').filter((f) => f.endsWith('.ink')).map((f) => readFileSync(`ink/${f}`, 'utf8')).join('\n');
    for (const p of PERSONAGES) {
      const spreekt = p.namen.some((n) => new RegExp(`^\\s*${n}( \\([a-z]+\\))?:`, 'm').test(tekst));
      if (spreekt && !(ZONDER_GEZICHT as readonly string[]).includes(p.id)) expect(UITERLIJK[p.id], p.id).toBeDefined();
    }
  });
});
