import type { Story } from 'inkjs';
import type { Handeling, Kant } from '../tafel/handelingen';
import { BED_PLEKKEN, isBedPlek, VOORWERPEN, type BedPlek, type Voorwerp } from '../tafel/sets';
import { isVraag, VRAGEN, type Vraag } from '../lot/lot';
import type { BedHandeling } from '../tafel/bedhandelingen';
import { personage, personageOpNaam, type Personage } from './personages';

/**
 * De lezer (7.4 stap 2): een laag tussen inkjs en het spel. Ze splitst elke zin in spreker,
 * uitdrukking en tekst (of regieregel), leest de tags uit 7.1 en biedt de functies aan die
 * Ink mag aanroepen. Puur: de wereld komt binnen als `Wereld`, zonder React of three.
 */

/** Wat Ink van de wereld mag lezen en veranderen (7.1). */
export type Wereld = {
  meter(naam: string): number;
  verschuif(naam: string, stap: number): void;
  /** 1 = mei … 6 = oktober. */
  maand(): number;
  /** 1 = donderdag … 3 = zaterdag. */
  dag(): number;
  /** Heel uur, 0–27 (na middernacht loopt de speldag door). */
  uur(): number;
  /** 'droog', 'bewolkt', 'bui' of 'nadrogen'. */
  weer(): string;
  jubileum(): number;
  gestolen(): boolean;
  /** Een factieklus of de toeristenklus is gedaan deze maand (9.1): 'og', 'ng' of 'toerist'. */
  klus(soort: string): void;
  /** Een blijvend spoor uit het verhaal (9.1, `SPOREN` in game/maand.ts), bijvoorbeeld 'dossier'. */
  spoor(naam: string): void;
  /** Hoofdstuk 11: een missie aanbieden (`MISSIES` in src/missie/missies.ts). */
  bied(id: string): void;
  /** De lopende missie is afgerond. */
  gelukt(): void;
  mislukt(): void;
  /** Stand van een missie: 'verborgen', 'aangeboden', 'bezig', 'gelukt' of 'mislukt'. */
  missie(id: string): string;
  /** Hoofdstuk 12, Xin xăm: de band van de meter achter een vraag ('thanh', 'ti', 'huis'). */
  lot(vraag: string): string;
  /** Hoofdstuk 12, Bói Kiều: de groep uit Ag en het minst vertrouwde kamp. */
  kieu(): string;
  /** Hoofdstuk 12: mag Đức vandaag nog een vraag stellen in de tempel (één per speldag)? */
  magLot(): boolean;
  /** Hoofdstuk 13: betaalt de envelop van deze maand (één keer) en zegt of er genoeg Geld was. */
  envelop(): boolean;
  /** Hoofdstuk 16: waarom de agent Đức aanhoudt ('gestolen', 'botsing', 'eenrichting', 'lading', 'verdacht'). */
  aanhouding(): string;
  /** Wat de envelop voor de agent kost (Geld), al verdubbeld als Đức herkend werd. */
  boete(): number;
  /** De agent neemt de scooter: 'gestolen' (gaat terug), 'eigen' (tot morgen op het bureau) of 'geen'; twee uur weg. */
  inbeslag(): string;
};

/** Ink-functies die de schrijver moet declareren met EXTERNAL (zie ink/main.ink). */
export const EXTERNE_FUNCTIES = ['meter', 'verschuif', 'maand', 'dag', 'uur', 'weer', 'jubileum', 'gestolen', 'klus', 'spoor', 'bied', 'gelukt', 'mislukt', 'missie', 'lot', 'kieu', 'magLot', 'envelop', 'aanhouding', 'boete', 'inbeslag'] as const;

/**
 * Wat een regel aan tafel laat gebeuren (8.1), vóór de tekst van die regel:
 * `# tafel: plek, gastheer`, `# tafel: uit`, `# schenk: wie[, voor wie]`, `# drink: wie[, slok]`, `# envelop`.
 */
export type TafelActie =
  | { soort: 'tafel'; plek: string; gastheer: string }
  | { soort: 'tafel-uit' }
  /** Het tempelbeeld (12.1): `# tempel: vraag` (thanh, ti, huis), `# schud`, `# tempel: uit`. */
  | { soort: 'tempel'; vraag: Vraag }
  | { soort: 'schud' }
  /** Het ziekenhuisbed (13.1): `# bed: gang|raam`, `# bed: uit`. */
  | { soort: 'bed'; plek: BedPlek }
  /** Aan het bed (13.1): `# boek: geef|open[, thanh|duc]|dicht|tas`, `# arts`, `# arts: middleman`, `# arts: weg`, `# envelop: arts`. */
  | BedHandeling
  | Handeling;

/** Tags die een handeling aan tafel zijn; ze komen in `acties`, niet in `tags`. */
const ACTIE_TAGS = new Set(['tafel', 'schenk', 'drink', 'envelop', 'tempel', 'schud', 'bed', 'boek', 'arts']);

export type Opmaak = {
  /** Handelingen aan tafel, in de volgorde van de tags. */
  acties?: TafelActie[];
  /** Seconden stilte vóór de regel (`# wacht: 1.5`). */
  wacht?: number;
  /** Geluid uit 2.2 (`# geluid: thee_schenken`). */
  geluid?: string;
  /** Overige tags (voor hoofdstuk 8 en later), naam → waarde ('' zonder waarde). */
  tags: Record<string, string>;
};

export type Regel =
  | ({ soort: 'zin'; personage: Personage; uitdrukking: string | null; tekst: string } & Opmaak)
  | ({ soort: 'regie'; tekst: string } & Opmaak)
  | ({ soort: 'vers'; tekst: string; vertaling: string | null } & Opmaak)
  /** Een regel zonder tekst, alleen met acties (bijvoorbeeld `# tafel: uit` op een eigen regel). */
  | ({ soort: 'stil'; tekst: '' } & Opmaak);

/** Een keuze: tekst, en eventueel het voorwerp op tafel waarop je tikt (8.1). */
export type Keuze = { tekst: string; voorwerp: Voorwerp | null };

export type Stap =
  | { soort: 'regel'; regel: Regel }
  | { soort: 'keuzes'; keuzes: Keuze[]; /** seconden, of null zonder limiet */ tijd: number | null }
  | { soort: 'einde' };

export type Melding = { knoop: string; tekst: string };

/** "Naam (uitdrukking): tekst". De naam mag geen dubbelepunt of haakjes bevatten. */
const ZIN = /^([^():]{1,30}?)\s*(?:\(([^()]*)\))?\s*:\s+(.+)$/;

export function leesTags(tags: readonly string[]): Record<string, string> {
  const uit: Record<string, string> = {};
  for (const t of tags) {
    const i = t.indexOf(':');
    const naam = (i < 0 ? t : t.slice(0, i)).trim().toLowerCase();
    if (naam) uit[naam] = i < 0 ? '' : t.slice(i + 1).trim();
  }
  return uit;
}

/**
 * Eén regel tekst met zijn tags. `vorige` onthoudt per personage de laatste uitdrukking.
 * Een naam die geen personage is, wordt een regieregel met een melding.
 */
export function ontleed(
  ruw: string,
  tags: Record<string, string>,
  vorige: Map<string, string>,
  meld: (tekst: string) => void = () => {},
): Regel {
  const tekst = ruw.trim();
  const opmaak: Opmaak = { tags: {} };
  for (const [k, v] of Object.entries(tags)) {
    if (k === 'wacht') {
      const s = parseFloat(v);
      if (Number.isFinite(s) && s >= 0) opmaak.wacht = s;
      else meld(`wacht zonder geldig getal: "${v}"`);
    } else if (k === 'geluid') opmaak.geluid = v;
    else if (k !== 'vers' && k !== 'vertaling' && k !== 'tijd' && !ACTIE_TAGS.has(k)) opmaak.tags[k] = v;
  }
  if ('vers' in tags) return { soort: 'vers', tekst, vertaling: null, ...opmaak };

  const m = ZIN.exec(tekst);
  if (!m) return { soort: 'regie', tekst, ...opmaak };
  const p = personageOpNaam(m[1]);
  if (!p) {
    meld(`onbekend personage "${m[1].trim()}"`);
    return { soort: 'regie', tekst, ...opmaak };
  }
  let uitdrukking: string | null = null;
  if (p.uitdrukkingen.length) {
    const gevraagd = m[2]?.trim().toLowerCase();
    if (gevraagd && !p.uitdrukkingen.includes(gevraagd)) meld(`${p.naam} heeft geen uitdrukking "${gevraagd}"`);
    uitdrukking = gevraagd && p.uitdrukkingen.includes(gevraagd) ? gevraagd : (vorige.get(p.id) ?? p.uitdrukkingen[0]);
    vorige.set(p.id, uitdrukking);
  } else if (m[2]) meld(`${p.naam} heeft geen portretten; uitdrukking "${m[2]}" genegeerd`);
  return { soort: 'zin', personage: p, uitdrukking, tekst: m[3].trim(), ...opmaak };
}

/** Of het tafelbeeld open is, en met wie: de lezer houdt het bij om fouten in Ink te vinden. */
export type TafelStand = { open: boolean; gastheer: string; tempel?: boolean; bed?: boolean; arts?: boolean };

/** Personage-id uit een tag (id of naam). */
function persoonId(x: string): string | null {
  return (personage(x.trim().toLowerCase()) ?? personageOpNaam(x))?.id ?? null;
}

/**
 * De acties uit de tags van één regel (8.1). Werkt `stand` bij; wat niet klopt, wordt een melding
 * en geen actie (een handeling zonder tafel, een onbekende persoon, iemand die niet aan tafel zit).
 */
export function leesActies(ruweTags: readonly string[], stand: TafelStand, meld: (tekst: string) => void): TafelActie[] {
  const uit: TafelActie[] = [];
  const kant = (x: string): Kant | null => {
    const id = persoonId(x);
    if (!id) {
      meld(`onbekend personage "${x.trim()}" aan tafel`);
      return null;
    }
    if (id === 'duc') return 'duc';
    if (id === stand.gastheer) return 'gast';
    meld(`${personage(id)!.naam} zit niet aan tafel`);
    return null;
  };
  for (const t of ruweTags) {
    const i = t.indexOf(':');
    const naam = (i < 0 ? t : t.slice(0, i)).trim().toLowerCase();
    if (!ACTIE_TAGS.has(naam)) continue;
    const delen = (i < 0 ? '' : t.slice(i + 1)).split(',').map((d) => d.trim()).filter(Boolean);
    if (naam === 'tempel') {
      const w = (delen[0] ?? '').toLowerCase();
      if (delen.length === 1 && w === 'uit') {
        if (!stand.open || !stand.tempel) meld('# tempel: uit, maar het tempelbeeld is niet open');
        else uit.push({ soort: 'tafel-uit' });
        stand.open = false;
        stand.tempel = false;
      } else if (delen.length !== 1 || !isVraag(w)) meld(`# tempel verwacht een vraag (${VRAGEN.join(', ')}) of "uit", niet "${delen.join(', ')}"`);
      else {
        if (stand.open) meld('# tempel, maar het tafelbeeld is al open');
        else uit.push({ soort: 'tempel', vraag: w });
        stand.open = true;
        stand.tempel = true;
        stand.gastheer = '';
      }
      continue;
    }
    if (naam === 'bed') {
      const w = (delen[0] ?? '').toLowerCase();
      if (delen.length === 1 && w === 'uit') {
        if (!stand.open || !stand.bed) meld('# bed: uit, maar het bedbeeld is niet open');
        else uit.push({ soort: 'tafel-uit' });
        stand.open = false;
        stand.bed = false;
        stand.arts = false;
      } else if (delen.length !== 1 || !isBedPlek(w)) meld(`# bed verwacht een plek (${BED_PLEKKEN.join(', ')}) of "uit", niet "${delen.join(', ')}"`);
      else {
        if (stand.open) meld('# bed, maar het tafelbeeld is al open');
        else uit.push({ soort: 'bed', plek: w });
        stand.open = true;
        stand.bed = true;
        stand.gastheer = 'thanh';
      }
      continue;
    }
    if (naam === 'schud') {
      if (!stand.open || !stand.tempel) meld('# schud zonder tempelbeeld (eerst # tempel: vraag)');
      else uit.push({ soort: 'schud' });
      continue;
    }
    if (naam === 'boek' || naam === 'arts' || (naam === 'envelop' && stand.bed)) {
      if (!stand.open || !stand.bed) {
        meld(`# ${naam} zonder bedbeeld (eerst # bed: gang, raam of th)`);
        continue;
      }
      const w = (delen[0] ?? '').toLowerCase();
      if (naam === 'boek') {
        const wie = delen[1]?.toLowerCase();
        if (!['geef', 'open', 'dicht', 'tas'].includes(w) || delen.length > 2 || (wie !== undefined && (w !== 'open' || (wie !== 'thanh' && wie !== 'duc'))))
          meld(`# boek verwacht geef, open[, thanh of duc], dicht of tas, niet "${delen.join(', ')}"`);
        else if (w === 'open') uit.push({ soort: 'boek', wat: 'open', wie: wie === 'duc' ? 'duc' : 'thanh' });
        else uit.push({ soort: 'boek', wat: w as 'geef' | 'dicht' | 'tas' });
      } else if (naam === 'arts') {
        const weg = w === 'weg';
        const middleman = w === 'middleman';
        if (delen.length > 1 || (delen.length === 1 && !weg && !middleman)) meld(`# arts verwacht niets, "middleman" of "weg", niet "${delen.join(', ')}"`);
        else if (weg !== !!stand.arts) meld(weg ? '# arts: weg, maar de arts is er niet' : '# arts, maar de arts is er al');
        else {
          uit.push(middleman ? { soort: 'arts', weg, wie: 'middleman' } : { soort: 'arts', weg });
          stand.arts = !weg;
        }
      } else if (delen.length !== 1 || w !== 'arts') meld('# envelop aan het bed is "# envelop: arts"');
      else if (!stand.arts) meld('# envelop: arts, maar de arts is er niet (eerst # arts)');
      else uit.push({ soort: 'bed-envelop' });
      continue;
    }
    if (stand.tempel || stand.bed) {
      meld(`# ${naam} in het ${stand.bed ? 'bedbeeld' : 'tempelbeeld'}`);
      continue;
    }
    if (naam === 'tafel') {
      if (delen.length === 1 && delen[0].toLowerCase() === 'uit') {
        if (!stand.open) meld('# tafel: uit, maar het tafelbeeld is niet open');
        else uit.push({ soort: 'tafel-uit' });
        stand.open = false;
        continue;
      }
      if (delen.length !== 2) {
        meld(`# tafel verwacht "plek, gastheer" of "uit", niet "${delen.join(', ')}"`);
        continue;
      }
      const gast = persoonId(delen[1]);
      if (!gast || gast === 'duc') {
        meld(`onbekende gastheer "${delen[1]}"`);
        continue;
      }
      if (stand.open) meld('# tafel, maar het tafelbeeld is al open');
      else uit.push({ soort: 'tafel', plek: delen[0], gastheer: gast });
      stand.open = true;
      stand.gastheer = gast;
      continue;
    }
    if (!stand.open) {
      meld(`# ${naam} zonder tafelbeeld (eerst # tafel: plek, gastheer)`);
      continue;
    }
    if (naam === 'envelop') {
      // `# envelop` = Đức schuift ze naar de gastheer; `# envelop: bao` = de gastheer naar Đức; `# envelop: tas` = in Đứcs tas
      const w = (delen[0] ?? '').toLowerCase();
      if (!delen.length) uit.push({ soort: 'envelop' });
      else if (delen.length === 1 && w === 'tas') uit.push({ soort: 'envelop', van: 'duc', naar: 'weg' });
      else if (delen.length === 1 && kant(delen[0]) === 'gast') uit.push({ soort: 'envelop', van: 'gast' });
      else meld(`# envelop verwacht niets, de gastheer of "tas", niet "${delen.join(', ')}"`);
      continue;
    }
    if (delen.length < 1 || delen.length > 2) {
      meld(`# ${naam}: verkeerd aantal personen "${delen.join(', ')}"`);
      continue;
    }
    const wie = kant(delen[0]);
    if (!wie) continue;
    if (naam === 'drink') {
      // `# drink: duc, slok`: alleen een slokje
      const slok = delen[1]?.toLowerCase() === 'slok';
      if (delen[1] && !slok) meld(`# drink: tweede waarde moet "slok" zijn, niet "${delen[1]}"`);
      else uit.push(slok ? { soort: 'drink', wie, slok: true } : { soort: 'drink', wie });
      continue;
    }
    // Zonder tweede naam schenkt men voor de ander
    const voor = delen[1] ? kant(delen[1]) : wie === 'duc' ? 'gast' : 'duc';
    if (voor) uit.push({ soort: 'schenk', wie, voor });
  }
  return uit;
}

/** Leest `# voorwerp:` op een keuze. */
function leesVoorwerp(tags: readonly string[], stand: TafelStand, meld: (tekst: string) => void): Voorwerp | null {
  const v = leesTags(tags).voorwerp;
  if (v === undefined) return null;
  const naam = v.trim().toLowerCase();
  if (!(VOORWERPEN as readonly string[]).includes(naam)) {
    meld(`onbekend voorwerp "${v}" (${VOORWERPEN.join(', ')})`);
    return null;
  }
  if (!stand.open || stand.tempel || stand.bed) {
    meld(`keuze op voorwerp "${naam}" zonder tafelbeeld`);
    return null;
  }
  return naam as Voorwerp;
}

/** Koppelt de functies uit `Wereld` aan een verhaal. Eén keer per Story. */
export function koppel(story: Story, wereld: Wereld) {
  story.BindExternalFunction('meter', (n: string) => wereld.meter(n), true);
  story.BindExternalFunction('verschuif', (n: string, s: number) => wereld.verschuif(n, s), false);
  story.BindExternalFunction('maand', () => wereld.maand(), true);
  story.BindExternalFunction('dag', () => wereld.dag(), true);
  story.BindExternalFunction('uur', () => wereld.uur(), true);
  story.BindExternalFunction('weer', () => wereld.weer(), true);
  story.BindExternalFunction('jubileum', () => wereld.jubileum(), true);
  story.BindExternalFunction('gestolen', () => wereld.gestolen(), true);
  story.BindExternalFunction('klus', (s: string) => wereld.klus(s), false);
  story.BindExternalFunction('spoor', (n: string) => wereld.spoor(n), false);
  story.BindExternalFunction('bied', (id: string) => wereld.bied(id), false);
  story.BindExternalFunction('gelukt', () => wereld.gelukt(), false);
  story.BindExternalFunction('mislukt', () => wereld.mislukt(), false);
  story.BindExternalFunction('missie', (id: string) => wereld.missie(id), true);
  story.BindExternalFunction('lot', (v: string) => wereld.lot(v), true);
  story.BindExternalFunction('kieu', () => wereld.kieu(), true);
  story.BindExternalFunction('magLot', () => wereld.magLot(), true);
  story.BindExternalFunction('envelop', () => wereld.envelop(), false);
  story.BindExternalFunction('aanhouding', () => wereld.aanhouding(), true);
  story.BindExternalFunction('boete', () => wereld.boete(), true);
  story.BindExternalFunction('inbeslag', () => wereld.inbeslag(), false);
}

/**
 * Een gesprek: begint bij een knoop en geeft stap voor stap regels, keuzes en het einde.
 * Een vers met een volgende regel `# vertaling` wordt één stap.
 */
export class Gesprek {
  readonly meldingen: Melding[] = [];
  private vorige = new Map<string, string>();
  private tijd: number | null = null;
  private wacht: Regel | null = null;
  private kapot = false;
  /** Het tafelbeeld zoals Ink het tot hier opent en sluit. */
  readonly tafel: TafelStand = { open: false, gastheer: '' };

  constructor(
    private story: Story,
    readonly knoop: string,
  ) {
    story.ChoosePathString(knoop);
  }

  private meld = (tekst: string) => this.meldingen.push({ knoop: this.knoop, tekst });

  /** De volgende regel uit Ink, of null als er geen tekst meer komt vóór keuzes of het einde. */
  private leesRegel(): Regel | null {
    while (this.story.canContinue) {
      let ruw: string;
      try {
        ruw = this.story.Continue() ?? '';
      } catch (e) {
        // Een fout in Ink of in een functie (bijvoorbeeld een onbekende meter) beëindigt het gesprek
        this.meld(e instanceof Error ? e.message : String(e));
        this.kapot = true;
        return null;
      }
      const tags = leesTags(this.story.currentTags ?? []);
      if ('tijd' in tags) {
        const s = parseFloat(tags.tijd);
        if (Number.isFinite(s) && s > 0) this.tijd = s;
        else this.meld(`tijd zonder geldig getal: "${tags.tijd}"`);
      }
      const ruweTags = this.story.currentTags ?? [];
      if ('voorwerp' in tags) this.meld(`# voorwerp hoort binnen de haken van een keuze: * [Tekst # voorwerp: ${tags.voorwerp}]`);
      const acties = leesActies(ruweTags, this.tafel, this.meld);
      if (!ruw.trim()) {
        if (acties.length) return { soort: 'stil', tekst: '', acties, tags: {} };
        continue;
      }
      if ('vertaling' in tags) {
        this.meld(`vertaling zonder vers ervoor: "${ruw.trim()}"`);
        return { soort: 'regie', tekst: ruw.trim(), tags: {} };
      }
      const r = ontleed(ruw, tags, this.vorige, this.meld);
      if (acties.length) r.acties = acties;
      return r;
    }
    return null;
  }

  volgende(): Stap {
    const regel = this.wacht ?? this.leesRegel();
    this.wacht = null;
    if (regel) {
      if (regel.soort === 'vers' && this.story.canContinue) {
        const na = this.story.Continue() ?? '';
        const tags = leesTags(this.story.currentTags ?? []);
        if ('vertaling' in tags) regel.vertaling = na.trim();
        else if (na.trim()) {
          this.wacht = ontleed(na, tags, this.vorige, this.meld);
          const acties = leesActies(this.story.currentTags ?? [], this.tafel, this.meld);
          if (acties.length) this.wacht.acties = acties;
        }
      }
      return { soort: 'regel', regel };
    }
    const keuzes = this.story.currentChoices;
    if (keuzes.length && !this.kapot) {
      const tijd = this.tijd;
      this.tijd = null;
      const lijst = keuzes.map((k) => ({ tekst: k.text, voorwerp: leesVoorwerp(k.tags ?? [], this.tafel, this.meld) }));
      const dubbel = lijst.map((k) => k.voorwerp).filter((v, i, a) => v && a.indexOf(v) !== i);
      for (const v of new Set(dubbel)) this.meld(`twee keuzes op hetzelfde voorwerp "${v}"`);
      return { soort: 'keuzes', keuzes: lijst, tijd };
    }
    if (this.tafel.open && !this.kapot) {
      this.meld('het gesprek eindigt met het tafelbeeld nog open (# tafel: uit ontbreekt)');
      this.tafel.open = false;
    }
    return { soort: 'einde' };
  }

  kies(i: number) {
    this.story.ChooseChoiceIndex(i);
  }
}
