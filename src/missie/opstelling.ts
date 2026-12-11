/**
 * Opstelling per missie en per stap (hoofdstuk 11): wie er staat, met de gereedschappen uit
 * hoofdstuk 10. Schrijft in `npc` (geen React). Game.tsx roept `zetStap` aan bij het begin van
 * elke stap (ook na laden: de stap zet haar opstelling opnieuw neer, 11.5).
 */
import { npc } from '../npc/store';
import { zetOverdracht, type Overdracht } from '../npc/overdracht';
import { midden, nieuweGroep, zetAanTafel, type Klantengroep } from '../npc/klanten';
import { nieuweKijker, type InWereld } from '../npc/kijkers';
import type { Vrij } from '../npc/zicht';
import type { Layout } from '../world/generate';
import { deurBij, stoepBij } from './plekken';

type P = { x: number; z: number };
export type StapContext = {
  layout: Pick<Layout, 'street' | 'sidewalk'>;
  vrij: Vrij;
  plekken: Record<string, P>;
  t: number;
  duc: P;
  /** `Missies.keuze`: een keuze in Ink die deze stap bepaalt. */
  keuze: string | null;
};

/**
 * Bún chả, de overdracht per keuze bij de bar (voorstel). Merken gaat pas snel genoeg (2 s vasthouden)
 * dichtbij en midden in de blik, dus wie kan zien, staat dichtbij; het verschil zit in de tijd.
 * Toilet: ze wachten 3 m verder op de stoep; hun aandacht stijgt meteen (Jodie wantrouwt het): ~20 s.
 * Binnen: 3 m van Lâm, eerst een liedje kiezen (4 s), opgewonden vanaf 0,3: ~12 s. Bia hơi: ver weg, veilig.
 */
export const TOILET_AFSTAND = 3;
export const BINNEN_AFSTAND = 3;
export const LIEDJE_S = 4;
export const BINNEN_AANDACHT = 0.3;

const yawNaar = (a: P, b: P) => Math.atan2(b.x - a.x, b.z - a.z);

/** Mark en Jodie (de klanten van mei) bij (x, z), kijkend naar `naar`. */
function markEnJodie(x: number, z: number, naar: P): Klantengroep {
  const g = nieuweGroep(x, z, naar, 2);
  g.leden[0].naam = 'Mark';
  g.leden[1].naam = 'Jodie';
  return g;
}

/** De groep die er is, of (na laden) een nieuwe naast Đức. */
function groep(c: StapContext): Klantengroep {
  if (!npc.klanten) npc.klanten = markEnJodie(c.duc.x + 1, c.duc.z, c.duc);
  return npc.klanten;
}

function lamBij(c: StapContext): InWereld | null {
  const bar = c.plekken.bar;
  if (!bar) return null;
  const l = nieuweKijker('contact', bar.x, bar.z, yawNaar(bar, c.duc));
  l.naam = 'Lâm';
  return l;
}

/** Zet klanten (en wie er nog meer kijkt) als kijkers neer. */
function kijkers(g: Klantengroep | null, ...anderen: (InWereld | null | undefined)[]) {
  npc.kijkers = [...(g?.leden ?? []), ...anderen.filter((w): w is InWereld => !!w)];
}

/** Lâm uit de huidige kijkers (hij blijft dezelfde tussen stappen). */
const lamNu = () => npc.kijkers.find((w) => w.naam === 'Lâm');

/** Waar de klanten staan bij de overdracht, per keuze bij de karaokebar (11.1 stap 6). */
function zetBijBar(g: Klantengroep, c: StapContext, lam: InWereld) {
  const st = c.layout.street;
  const { s, d } = st.project(lam.k.x, lam.k.z);
  const kant = d >= 0 ? 1 : -1;
  g.mee = false;
  g.volgen = false;
  g.onrustig = false;
  if (c.keuze === 'bia' && c.plekken.bia) {
    // Afleiden: aan het bia hơi-hoekje, bezig met hun bier
    zetAanTafel(g, c.plekken.bia, c.t);
    return;
  }
  const binnen = c.keuze === 'binnen';
  // Binnen: vlak bij Lâm, met een zangboek; anders (toilet) wachten ze verderop op de stoep
  // Oostwaarts: aan de westkant van de bar ligt de opening van Tạ Hiện
  const p = binnen ? deurBij(st, c.vrij, s + BINNEN_AFSTAND, kant) : stoepBij(st, c.vrij, s + TOILET_AFSTAND, kant);
  const plek = p ?? { x: lam.k.x - BINNEN_AFSTAND, z: lam.k.z };
  const [sx, sz] = st.pointAt(s + (binnen ? BINNEN_AFSTAND + 3 : TOILET_AFSTAND + 4), kant * st.halfRoad);
  g.leden.forEach((w, i) => {
    w.k.x = plek.x + (i - 0.5) * 0.7;
    w.k.z = plek.z;
  });
  g.eten = false;
  g.bezigMet = { x: sx, z: sz }; // het scherm binnen, of de straat
  g.rustTot = binnen ? c.t + LIEDJE_S : 0;
  g.aandacht = binnen ? BINNEN_AANDACHT : 0;
  g.onrustig = true; // binnen opgewonden, buiten wantrouwig: hun aandacht stijgt ook al is Đức dichtbij
}

type Zet = (stap: number, c: StapContext) => void;

const OPSTELLING: Record<string, Zet> = {
  // Proefmissie: Mark en Jodie aan het stalletje bij de zilverwinkel, Lâm in zijn deur
  proef: (stap, c) => {
    if (stap !== 0) return;
    const s = zetOverdracht(c.layout, c.vrij, (c.plekken.zilverwinkel as P) ?? { x: 0, z: 0 }, c.t);
    if (!s) return;
    npc.kijkers = [...s.klanten.leden, s.o.lam];
    npc.klanten = s.klanten;
    npc.overdracht = s.o;
    npc.volgen = null;
  },
  // Bún chả en een envelop (11.1): de stappen 1–9 zijn hier 0–8
  bun_cha: (stap, c) => {
    const { plekken: pl, t } = c;
    npc.volgen = null;
    switch (stap) {
      case 0: {
        // Mark en Jodie wachten voor hun hotel en kijken de straat in
        const h = pl.hotel ?? c.duc;
        const { s, d } = c.layout.street.project(h.x, h.z);
        const [sx, sz] = c.layout.street.pointAt(s, d * 0.2);
        const [gx, gz] = c.layout.street.pointAt(s + 1.5, d * 0.85);
        npc.klanten = markEnJodie(gx, gz, { x: sx, z: sz });
        npc.overdracht = null;
        kijkers(npc.klanten);
        return;
      }
      case 1:
      case 3: {
        // Meelopen: naar het stalletje, daarna naar de bar
        const g = groep(c);
        g.mee = true;
        g.eten = false;
        g.rustTot = 0;
        g.aandacht = 0;
        kijkers(g);
        return;
      }
      case 2: {
        // Aan tafel bij het stalletje
        const g = groep(c);
        g.mee = false;
        if (pl.buncha) zetAanTafel(g, pl.buncha, t);
        kijkers(g);
        return;
      }
      case 4: {
        // Voor de bar: Lâm staat in zijn deur
        const g = groep(c);
        g.mee = false;
        if (pl.bar) g.bezigMet = pl.bar;
        kijkers(g, lamBij(c));
        return;
      }
      case 5: {
        // De overdracht, met de klanten waar de keuze ze zette
        const g = groep(c);
        const lam = lamNu() ?? lamBij(c);
        if (!lam) return;
        zetBijBar(g, c, lam);
        const o: Overdracht = { lam, tafel: midden(g), vast: 0, klaar: false, gezienDoor: [] };
        npc.overdracht = o;
        kijkers(g, lam);
        return;
      }
      case 6: {
        // Lâm geeft het pakje terug; de klanten worden rustig (de overdracht is voorbij)
        if (npc.klanten) npc.klanten.onrustig = false;
        kijkers(npc.klanten, lamNu() ?? lamBij(c));
        return;
      }
      case 7: {
        // Tùng aan de overkant (zonder kegel: hij merkt het al)
        const bar = pl.bar;
        if (!bar) return;
        const st = c.layout.street;
        const { s, d } = st.project(bar.x, bar.z);
        const p = deurBij(st, c.vrij, s + 2, d >= 0 ? -1 : 1);
        if (!p) return;
        kijkers(npc.klanten, lamNu(), figuur('Tùng', p, bar));
        return;
      }
    }
  },
};

/** De opstelling van stap `stap` van missie `id` (bij het begin van die stap). */
export function zetStap(id: string, stap: number, c: StapContext) {
  OPSTELLING[id]?.(stap, c);
}

/** Iemand die er alleen staat (geen kegel: een figuur met een naam). */
function figuur(naam: string, p: P, naar: P): InWereld {
  const w = nieuweKijker('contact', p.x, p.z, yawNaar(p, naar));
  w.naam = naam;
  w.k.bereik = 0;
  return w;
}

/** De overkant van de straat, tegenover `p` (een deuropening), of null. */
function overkant(c: StapContext, p: P, ds = 0): P | null {
  const st = c.layout.street;
  const { s, d } = st.project(p.x, p.z);
  return deurBij(st, c.vrij, s + ds, d >= 0 ? -1 : 1);
}

OPSTELLING.og_aflossing = (stap, c) => {
  npc.klanten = null;
  npc.overdracht = null;
  npc.volgen = null;
  const lan = c.plekken.colan;
  const winkel = c.plekken.zilverwinkel;
  if (stap === 0 && lan) {
    // Cô Lan achter haar kraampje; Khoa knipoogt vanaf de overkant
    const khoa = overkant(c, lan, 3);
    npc.kijkers = [figuur('Cô Lan', lan, c.duc), ...(khoa ? [figuur('Khoa', khoa, lan)] : [])];
  } else if (stap >= 1 && winkel) {
    // Tùng wacht naast de zilverwinkel
    const st = c.layout.street;
    const { s, d } = st.project(winkel.x, winkel.z);
    const p = stoepBij(st, c.vrij, s + 3, d >= 0 ? 1 : -1);
    npc.kijkers = p ? [figuur('Tùng', p, winkel)] : [];
  }
};

/** De tempel op het meer (12.1): Ingrid, Paul en Lotte. */
function gezelschap(x: number, z: number, naar: P): Klantengroep {
  const g = nieuweGroep(x, z, naar, 3);
  ['Ingrid', 'Paul', 'Lotte'].forEach((n, i) => (g.leden[i].naam = n));
  return g;
}

OPSTELLING.tempel_meer = (stap, c) => {
  npc.overdracht = null;
  npc.volgen = null;
  const pl = c.plekken;
  if (stap === 0) {
    // Ze wachten vóór hun hotel, met hun gezicht naar het meer
    const h = pl.meerhotel ?? c.duc;
    const st = c.layout.street;
    const { s, d } = st.project(h.x, h.z);
    const [gx, gz] = st.pointAt(s + 1.5, d * 0.85);
    const [mx, mz] = st.pointAt(s, -st.halfRoad - 4);
    npc.klanten = gezelschap(gx, gz, { x: mx, z: mz });
    kijkers(npc.klanten);
    return;
  }
  if (!npc.klanten) npc.klanten = gezelschap(c.duc.x + 1, c.duc.z, c.duc);
  const g = npc.klanten;
  g.eten = false;
  g.rustTot = 0;
  if (stap === 1 || stap === 3) {
    // Meelopen: naar de brug, daarna over de brug naar de tempel
    g.mee = true;
    g.aandacht = 0;
  } else {
    // Ze staan stil en kijken: bij de brug naar het water en het torentje, in de tempel naar het altaar
    g.mee = false;
    g.bezigMet = stap === 2 ? (pl.tempel ?? c.duc) : c.duc;
  }
  kijkers(g);
};

/** Na de missie: haar kijkers, klanten en overdracht weg. */
export function ruimOp() {
  npc.kijkers = [];
  npc.klanten = null;
  npc.overdracht = null;
  npc.volgen = null;
}
