import { describe, expect, it } from 'vitest';
import { Story } from 'inkjs';
import { compileerInk } from './inkCompile';
import { leesInkMap } from './inkPlugin';
import { koppel } from './reader';

describe('Ink', () => {
  it('alle bestanden in ink/ compileren zonder fouten', () => {
    const r = compileerInk(leesInkMap('ink'));
    expect(r.fouten).toEqual([]);
    expect(r.json).toBeTruthy();
  });

  it('de runtime kan een knoop afspelen', () => {
    const story = new Story(compileerInk(leesInkMap('ink')).json!);
    koppel(story, { meter: () => 0, verschuif: () => {}, maand: () => 1, dag: () => 1, uur: () => 9, weer: () => 'droog', jubileum: () => 1, gestolen: () => false, klus: () => {}, spoor: () => {}, bied: () => {}, gelukt: () => {}, mislukt: () => {}, missie: () => 'verborgen', lot: () => 'gunstig', kieu: () => 'rustig', magLot: () => true, envelop: () => true, aanhouding: () => 'gestolen', boete: () => 2, inbeslag: () => 'geen' });
    story.ChoosePathString('test_hallo');
    expect(story.ContinueMaximally()).toContain('Testing');
  });

  it('een fout geeft een melding met bestand en regel', () => {
    const r = compileerInk({ 'main.ink': 'INCLUDE x.ink\n-> nergens\n', 'x.ink': '' });
    expect(r.json).toBeNull();
    expect(r.fouten.join('\n')).toMatch(/nergens/);
  });
});

describe('knopen', () => {
  it('somt de knopen op', async () => {
    const { knopen } = await import('./story');
    const story = new Story(compileerInk(leesInkMap('ink')).json!);
    expect(knopen(story)).toContain('test_hallo');
  });
});
