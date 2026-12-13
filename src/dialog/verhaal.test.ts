import { AGENT_KNOPEN } from '../npc/aanhoudingSpel';
import { OPENING_KNOPEN } from '../opening/opening';
import { describe, expect, it } from 'vitest';
import { compileerInk } from './inkCompile';
import { leesInkMap } from './inkPlugin';
import { beschrijfFout, controleerLot, controleerVerhaal, MAX_KEUZE, MAX_ZIN, versregels } from './controle';
import { METERS } from './story';
import { PERSOON_KNOOP } from '../npc/personen';
import { GIDS_KNOOP } from '../npc/klanten';
import { MISSIE_IDS, MISSIES } from '../missie/missies';
import { knopenVan } from '../missie/model';

const EXTERN = 'EXTERNAL meter(n)\nEXTERNAL verschuif(n, s)\nEXTERNAL weer()\n';

function controleer(ink: string, startKnopen: string[] = ['start']) {
  const bronnen = { 'main.ink': EXTERN + ink };
  const r = compileerInk(bronnen);
  expect(r.fouten).toEqual([]);
  return controleerVerhaal(r.json!, { meters: METERS, startKnopen, bronnen, missies: ['proef'] }).map(beschrijfFout);
}

describe('het verhaal in ink/ (7.4 stap 6)', () => {
  it('elke knoop is bereikbaar en eindigt; sprekers, uitdrukkingen en lengtes kloppen', () => {
    const bronnen = leesInkMap('ink');
    const json = compileerInk(bronnen).json!;
    const startKnopen = [...Object.values(PERSOON_KNOOP), GIDS_KNOOP, ...MISSIES.flatMap(knopenVan), ...OPENING_KNOPEN, ...AGENT_KNOPEN];
    const fouten = controleerVerhaal(json, { meters: METERS, startKnopen, bronnen, missies: MISSIE_IDS });
    expect(fouten.map(beschrijfFout)).toEqual([]);
    // Speelt elk keuzepad van elke knoop in twee werelden: groeit met het verhaal (CI is trager dan lokaal)
  }, 60_000);
});

describe('de controle vangt elke soort fout', () => {
  it('een goed gesprek met keuzes en een tweede bezoek', () => {
    expect(controleer('=== start ===\n{ start > 1: Hạnh: Again. -> END }\nĐức: Hi.\n* [A] Đức: A.\n* [B]\n  ~ verschuif("test", 1)\n- -> END\n')).toEqual([]);
  });

  it('een onbekend personage', () => {
    expect(controleer('=== start ===\nNobody: Hello.\n-> END\n')).toEqual(['start (mei, droog, ochtend): onbekend personage "Nobody"']);
  });

  it('een onbekende uitdrukking, ook pas na een keuze', () => {
    const f = controleer('=== start ===\nĐức: Hi.\n* [A] -> END\n* [B]\n  Đức (angry): No.\n  -> END\n');
    expect(f).toEqual(['start (mei, droog, ochtend, keuzes 2): Đức heeft geen uitdrukking "angry"']);
  });

  it('een tak die alleen bij regen leest', () => {
    const f = controleer('=== start ===\n{ weer() == "bui": Stranger: Wet. }\n-> END\n');
    expect(f).toEqual(['start (oktober, bui, nacht): onbekend personage "Stranger"']);
  });

  it('een te lange zin en een te lange keuze', () => {
    const f = controleer(`=== start ===\nĐức: ${'a'.repeat(MAX_ZIN + 1)}\n+ [${'b'.repeat(MAX_KEUZE + 1)}] -> END\n`);
    expect(f).toHaveLength(2);
    expect(f[0]).toMatch(/zin langer dan 160/);
    expect(f[1]).toMatch(/keuze langer dan 40/);
  });

  it('een onbekende meter', () => {
    expect(controleer('=== start ===\nHi.\n~ verschuif("geluk", 1)\n-> END\n')[0]).toMatch(/onbekende meter "geluk"/);
    // 9.1: een keuze duwt hooguit 3
    expect(controleer('=== start ===\nHi.\n~ verschuif("og", -3)\n-> END\n')).toEqual([]);
    expect(controleer('=== start ===\nHi.\n~ verschuif("og", 4)\n-> END\n')[0]).toMatch(/hooguit 3/);
  });

  it('een gesprek dat niet eindigt', () => {
    expect(controleer('=== start ===\n- (rond) Again.\n-> rond\n')[0]).toMatch(/eindigt niet/);
  });

  it('een knoop die niemand start, en een startknoop die niet bestaat', () => {
    const f = controleer('=== start ===\nHi.\n-> END\n=== vergeten ===\nHi.\n-> END\n', ['start', 'bestaat_niet']);
    expect(f).toEqual([
      'vergeten: niemand start deze knoop en geen knoop verwijst ernaar',
      'bestaat_niet: het spel start deze knoop, maar hij bestaat niet in Ink',
    ]);
  });

  it('een gewone keuze die bij een tweede bezoek op is: het gesprek loopt dood', () => {
    expect(controleer('=== start ===\nHi.\n* [Once] -> END\n')[0]).toMatch(/bezoek 2.*ran out of content/);
  });

  it('een onbekende missie in bied of missie (hoofdstuk 11)', () => {
    const extern = 'EXTERNAL bied(id)\nEXTERNAL missie(id)\n';
    expect(controleer(`${extern}=== start ===\nHi.\n~ bied("proef")\n{ missie("proef") == "gelukt": Đức: Done. }\n-> END\n`)).toEqual([]);
    expect(controleer(`${extern}=== start ===\nHi.\n~ bied("karaoke")\n-> END\n`)[0]).toMatch(/onbekende missie "karaoke"/);
  });

  it('een knoop waarnaar verwezen wordt is wel bereikbaar', () => {
    expect(controleer('=== start ===\nHi.\n-> verder\n=== verder ===\nBye.\n-> END\n')).toEqual([]);
  });
});

describe('het lot in Ink (hoofdstuk 12, stap 3)', () => {
  const bronnen = leesInkMap('ink');
  const json = compileerInk(bronnen).json!;

  it('elke band van elke vraag en elke Kiều-groep heeft minstens twee teksten', () => {
    expect(controleerLot(json).map(beschrijfFout)).toEqual([]);
  });

  it('het versje volgt de band, niet het toeval', () => {
    const thanh = (band: string) => new Set(Array.from({ length: 20 }, (_, z) => versregels(json, 'test_xinxam', band, 'rustig', z + 1)[0]));
    expect([...thanh('gunstig')]).toContain('The river returns to its bed.');
    expect([...thanh('gemiddeld')]).toContain('The tree still stands, but the roots are sick.');
    expect([...thanh('ongunstig')]).toContain('The leaf is already yellow, and it is not yet autumn.');
    expect([...thanh('gunstig')].some((t) => thanh('ongunstig').has(t))).toBe(false);
    // Drie vragen, drie versjes, geen Vietnamees bij Xin xăm
    const r = versregels(json, 'test_xinxam', 'gemiddeld', 'rustig', 3);
    expect(r).toHaveLength(3);
    for (const t of r) expect(t).not.toContain(' / ');
  });

  it('een Kiều-vers is Vietnamees met de vertaling eronder, uit de juiste groep', () => {
    const r = versregels(json, 'test_kieu', 'gunstig', 'gevaar_og', 1);
    expect(r).toHaveLength(1);
    expect(r[0]).toMatch(/^(Làm cho|Ở đây).* \/ [A-Z]/);
  });

  it('de controle meldt een groep met één tekst', () => {
    const kapot = { ...bronnen, 'kieu.ink': bronnen['kieu.ink'].replace(/(=== kieu_rustig ===\n\{shuffle:\n)[\s\S]*?(\n\}\n->->)/, '$1- Một. # vers\n  One. # vertaling$2') };
    const j = compileerInk(kapot).json!;
    expect(controleerLot(j).map(beschrijfFout)).toEqual(['kieu_rustig (rustig): 1 vers(en), minstens 2']);
  });
});
