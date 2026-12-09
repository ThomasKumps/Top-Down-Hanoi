import type { Story } from 'inkjs';
import { personageOpNaam, type Personage } from './personages';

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
};

/** Ink-functies die de schrijver moet declareren met EXTERNAL (zie ink/main.ink). */
export const EXTERNE_FUNCTIES = ['meter', 'verschuif', 'maand', 'dag', 'uur', 'weer', 'jubileum', 'gestolen'] as const;

export type Opmaak = {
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
  | ({ soort: 'vers'; tekst: string; vertaling: string | null } & Opmaak);

export type Stap =
  | { soort: 'regel'; regel: Regel }
  | { soort: 'keuzes'; keuzes: string[]; /** seconden, of null zonder limiet */ tijd: number | null }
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
    else if (k !== 'vers' && k !== 'vertaling' && k !== 'tijd') opmaak.tags[k] = v;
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
      if (!ruw.trim()) continue;
      if ('vertaling' in tags) {
        this.meld(`vertaling zonder vers ervoor: "${ruw.trim()}"`);
        return { soort: 'regie', tekst: ruw.trim(), tags: {} };
      }
      return ontleed(ruw, tags, this.vorige, this.meld);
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
        else if (na.trim()) this.wacht = ontleed(na, tags, this.vorige, this.meld);
      }
      return { soort: 'regel', regel };
    }
    const keuzes = this.story.currentChoices;
    if (keuzes.length && !this.kapot) {
      const tijd = this.tijd;
      this.tijd = null;
      return { soort: 'keuzes', keuzes: keuzes.map((k) => k.text), tijd };
    }
    return { soort: 'einde' };
  }

  kies(i: number) {
    this.story.ChooseChoiceIndex(i);
  }
}
