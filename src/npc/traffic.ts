/**
 * Scooterstroom (5.1). Scooters volgen rijlijnen langs de straat, houden zich meestal aan het
 * eenrichtingsverkeer (een deel rijdt ertegenin), weven door elkaar op kruispunten en rond de
 * speler, en claxonneren als de speler in de weg staat. Pure simulatie zonder three.js.
 */
import { createRng, type Rng } from '../core/rng';
import { mix } from '../core/color';
import { PALETTE, STAD } from '../core/palette';
import type { Layout } from '../world/generate';
import type { Colliders } from '../world/collision';
import type { Gap } from '../world/street';

/** Grens voor de telefoon (5.1, voorstel): hooguit 60 rijdende scooters. */
export const MAX_SCOOTERS = 60;
export const TEGENLIGGERS = 0.12; // deel dat tegen het eenrichtingsverkeer in rijdt (beslist: "een deel")
export const SCOOTER_R = 0.45;
const BUITEN = 6; // m voorbij de uiteinden: daar verschijnen en verdwijnen ze
const ZIJ_DIEPTE = 15; // m de zijstraat in
const VERSCHIJN_AFSTAND = 22; // niet in beeld laten opduiken
/**
 * De stroom leeft in een venster rond de speler (voorstel): zo is de straat in beeld altijd vol,
 * ook al is ze 330 m lang. Buiten het venster verdwijnen scooters; nieuwe komen van stroomopwaarts.
 */
export const VENSTER = 65;

export type Lading = null | 'bloemen' | 'gasflessen' | 'dozen' | 'kooien';

export type Fase =
  | 'invoegen' // vanuit een zijstraat de straat op
  | 'straat' // langs de rijlijn
  | 'afslaan' // de straat uit, een zijstraat in
  | 'wachten' // xe ôm op een hoek
  | 'gevallen' // na een botsing
  | 'ruzie'
  | 'gestolen' // Đức rijdt erop
  | 'achtergelaten' // door Đức achtergelaten
  | 'weg'; // niet in gebruik

export type Bike = {
  id: number;
  x: number;
  z: number;
  yaw: number;
  speed: number;
  cruise: number;
  /** Gewenste zijdelingse positie op de rijweg. */
  lat: number;
  /** Rijrichting langs de straat: −1 = west (wettig op Hàng Bạc), +1 = oost. */
  dir: 1 | -1;
  fase: Fase;
  timer: number;
  /** Doelpunt bij invoegen of afslaan. */
  tx: number;
  tz: number;
  /** Na invoegen of na afslaan verdwijnen. */
  kleur: string;
  helmen: string[];
  shirts: string[];
  passagiers: number;
  lading: Lading;
  xeOm: boolean;
  lean: number;
  wheel: number;
  /** Tijd sinds de laatste claxon (s). */
  claxon: number;
  /** Rijdt tegen het eenrichtingsverkeer in (houdt zich aan de rechterrand). */
  tegen: boolean;
  /** Hoe lang al (bijna) stil terwijl hij wil rijden (s): daarna dringt hij langzaam voor. */
  vast: number;
  /** Mag Hàng Bạc uitrijden via een zijstraat. */
  afslaanBij: number | null;
};

export type TrafficEvent = { type: 'claxon' | 'ruzie'; x: number; z: number };

export type Traffic = { bikes: Bike[]; rng: Rng; volgnr: number };

const P = PALETTE;
const HELMEN = [STAD.helm, P.westerlingen.hoofd, P.familie.accent, P.jubileum.hoofd, P.familie.hoofd, P.stad.basis, P.macht.hoofd, P.ziekenhuis.hoofd];
const SHIRTS = [P.stad.hoofd, P.stad.accent, P.familie.accent, P.oudeGarde.basis, P.ziekenhuis.basis, P.westerlingen.hoofd, P.familie.basis, STAD.windbreaker];

export function createTraffic(seed: number): Traffic {
  const rng = createRng(seed).fork('verkeer');
  const bikes: Bike[] = Array.from({ length: MAX_SCOOTERS }, (_, id) => leeg(id));
  return { bikes, rng, volgnr: 0 };
}

function leeg(id: number): Bike {
  return {
    id, x: 0, z: -1e4, yaw: 0, speed: 0, cruise: 7, lat: 0, dir: -1, fase: 'weg', timer: 0, tx: 0, tz: 0,
    kleur: STAD.scooter[0], helmen: [], shirts: [], passagiers: 0, lading: null, xeOm: false,
    lean: 0, wheel: 0, claxon: 99, afslaanBij: null, tegen: false, vast: 0,
  };
}

/** Kleur, rijders en lading kiezen (5.1 en 5.2): kleuren uit het stadspalet, helmen in alle kleuren. */
function kleed(b: Bike, rng: Rng) {
  b.kleur = rng.pick([...STAD.scooter, mix(P.stad.hoofd, P.stad.basis, 0.3), P.stad.accent]);
  const r = rng.next();
  b.passagiers = r < 0.6 ? 0 : r < 0.88 ? 1 : 2; // alleen, met twee of met drie
  b.lading = rng.chance(0.22) ? rng.pick(['bloemen', 'gasflessen', 'dozen', 'kooien'] as const) : null;
  if (b.lading) b.passagiers = Math.min(b.passagiers, 1);
  b.helmen = Array.from({ length: 3 }, () => rng.pick(HELMEN));
  b.shirts = Array.from({ length: 3 }, () => rng.pick(SHIRTS));
  b.cruise = rng.range(5, 8.5) * (b.lading ? 0.8 : 1);
  b.xeOm = false;
  b.speed = b.cruise * 0.8;
  b.lean = 0;
  b.claxon = 99;
}

function pointExt(layout: Layout, s: number, d: number): [number, number] {
  const st = layout.street;
  const cs = Math.max(0, Math.min(st.length, s));
  const f = st.frameAt(cs);
  return [f.x + f.tx * (s - cs) + f.nx * d, f.z + f.tz * (s - cs) + f.nz * d];
}

/** Teken van de normaal aan de rechterkant van wie in richting `dir` rijdt. */
function rechts(layout: Layout, dir: number): number {
  const f = layout.street.frameAt(layout.street.length / 2);
  const ax = f.tx * dir, az = f.tz * dir;
  return Math.sign(-az * f.nx + ax * f.nz) || 1;
}

function headingAlong(layout: Layout, s: number, dir: number) {
  const f = layout.street.frameAt(Math.max(0, Math.min(layout.street.length, s)));
  return Math.atan2(f.tx * dir, f.tz * dir);
}

/** Een nieuwe scooter laten verschijnen buiten beeld. */
function spawn(t: Traffic, layout: Layout, sp: { x: number; z: number }): Bike | null {
  const st = layout.street;
  const vrij = t.bikes.find((b) => b.fase === 'weg');
  if (!vrij) return null;
  const rng = t.rng;
  const wettig = st.def.oneway ?? 0;
  const tegen = wettig !== 0 && rng.chance(TEGENLIGGERS);
  const dir = (wettig === 0 ? (rng.chance(0.5) ? 1 : -1) : tegen ? -wettig : wettig) as 1 | -1;
  const hr = st.halfRoad;
  // Bronnen: het begin van de rijrichting, of een zijstraat waar verkeer in komt
  const ps = st.project(sp.x, sp.z, true).s;
  const inZij = st.def.gaps
    .filter((g) => g.verkeer === 'in' || g.verkeer === 'beide')
    .filter((g) => g.s > 1 && g.s < st.length - 1 && Math.abs(g.s - ps) < VENSTER - 5);
  const b = vrij;
  kleed(b, rng);
  b.dir = dir;
  b.tegen = tegen;
  b.vast = 0;
  // Tegenliggers houden hun rechterkant (rechts verkeer); de rest kiest een lijn over de hele breedte
  b.lat = tegen ? rechts(layout, dir) * (hr - 0.8) : rng.range(-hr + 0.7, hr - 0.7);
  const uitZij = st.def.gaps.filter((g) => (g.verkeer === 'uit' || g.verkeer === 'beide') && g.s > 1 && g.s < st.length - 1);
  b.afslaanBij = !tegen && uitZij.length && rng.chance(0.3) ? rng.pick(uitZij).s : null;
  let x: number, z: number;
  if (!tegen && inZij.length && rng.chance(0.35)) {
    const g: Gap = rng.pick(inZij);
    [x, z] = pointExt(layout, g.s, g.side * (st.frontage + ZIJ_DIEPTE));
    const [tx, tz] = pointExt(layout, g.s + dir * 3, b.lat);
    b.fase = 'invoegen';
    b.tx = tx;
    b.tz = tz;
    b.yaw = Math.atan2(tx - x, tz - z);
  } else {
    // stroomopwaarts, net buiten beeld (of aan het uiteinde van de straat)
    const s = Math.max(-BUITEN, Math.min(st.length + BUITEN, ps - dir * rng.range(VERSCHIJN_AFSTAND + 4, VENSTER - 5)));
    [x, z] = pointExt(layout, s, b.lat);
    b.fase = 'straat';
    b.yaw = headingAlong(layout, s, dir);
  }
  // Niet in beeld laten opduiken, en niet bovenop een andere scooter
  const bezet = t.bikes.some((o) => o !== b && o.fase !== 'weg' && Math.abs(o.x - x) < 4 && Math.abs(o.z - z) < 4);
  if (bezet || Math.hypot(x - sp.x, z - sp.z) < VERSCHIJN_AFSTAND) {
    b.fase = 'weg';
    return null;
  }
  b.x = x;
  b.z = z;
  b.id = t.volgnr++;
  return b;
}

/** Bij de start staat de straat al vol: scooters op willekeurige plekken, buiten de buurt van de speler. */
export function fillTraffic(t: Traffic, layout: Layout, sp: { x: number; z: number }, n: number) {
  const st = layout.street;
  for (let i = 0, tries = 0; i < n && tries < n * 4; tries++) {
    const b = spawn(t, layout, { x: 1e5, z: 1e5 });
    if (!b) continue;
    const ps = st.project(sp.x, sp.z, true).s;
    const sv = Math.max(2, Math.min(st.length - 2, ps + t.rng.range(-VENSTER + 5, VENSTER - 5)));
    const [x, z] = pointExt(layout, sv, b.lat);
    if (Math.hypot(x - sp.x, z - sp.z) < 10) {
      b.fase = 'weg';
      b.z = -1e4;
      continue;
    }
    b.x = x;
    b.z = z;
    b.fase = 'straat';
    b.yaw = headingAlong(layout, sv, b.dir);
    i++;
  }
}

/** Xe ôm (motortaxi's) die wachten op een hoek (5.1). Vaste plekken bij de zijstraten. */
export function placeXeOm(t: Traffic, layout: Layout) {
  const st = layout.street;
  const hoeken = st.def.gaps.filter((g) => g.width >= 5 && g.s > 1 && g.s < st.length - 1);
  hoeken.forEach((g, i) => {
    const b = t.bikes[t.bikes.length - 1 - i];
    if (!b) return;
    kleed(b, t.rng);
    b.passagiers = 0;
    b.lading = null;
    b.xeOm = true;
    b.fase = 'wachten';
    b.speed = 0;
    const s = g.s + (g.width / 2 + 1.2) * (i % 2 === 0 ? 1 : -1);
    [b.x, b.z] = st.pointAt(s, g.side * (st.halfRoad + 0.9));
    const f = st.frameAt(s);
    b.yaw = Math.atan2(-g.side * f.nx, -g.side * f.nz); // neus naar de straat
    b.id = t.volgnr++;
  });
}

export type Obstakel = { x: number; z: number; r: number; speler?: boolean };

/**
 * Eén stap van de stroom. `doel` is het gewenste aantal rijdende scooters (drukte × maximum).
 * Geeft gebeurtenissen terug (claxons) voor geluid en beeld.
 */
export function stepTraffic(
  t: Traffic,
  dt: number,
  layout: Layout,
  col: Colliders,
  doel: number,
  sp: { x: number; z: number; r: number },
  voetgangers: readonly Obstakel[],
): TrafficEvent[] {
  const st = layout.street;
  const events: TrafficEvent[] = [];
  const rijdend = t.bikes.filter((b) => b.fase === 'straat' || b.fase === 'invoegen' || b.fase === 'afslaan');
  // Aanvullen tot het doel; hooguit één per stap zodat ze gespreid binnenkomen
  if (rijdend.length < doel && t.rng.chance(dt * 3)) spawn(t, layout, sp);

  const hr = st.halfRoad;
  const ps = st.project(sp.x, sp.z, true).s;
  type O = Obstakel & { b?: Bike; s: number; d: number };
  const obst: O[] = [];
  const voeg = (o: Obstakel & { b?: Bike }) => {
    const pr = st.project(o.x, o.z, true);
    if (Math.abs(pr.d) < hr + 1.2) obst.push({ ...o, s: pr.s, d: pr.d });
  };
  for (const b of t.bikes) if (b.fase !== 'weg' && b.fase !== 'gestolen') voeg({ x: b.x, z: b.z, r: SCOOTER_R, b });
  voeg({ x: sp.x, z: sp.z, r: sp.r, speler: true });
  for (const v of voetgangers) voeg(v);

  for (const b of t.bikes) {
    if (b.fase === 'weg' || b.fase === 'gestolen') continue;
    b.claxon += dt;
    if (b.fase === 'wachten' || b.fase === 'achtergelaten') {
      b.speed = 0;
      // Achtergelaten scooters ver buiten beeld ruimen we op
      if (b.fase === 'achtergelaten' && Math.abs(st.project(b.x, b.z, true).s - ps) > VENSTER) {
        b.fase = 'weg';
        b.z = -1e4;
      }
      continue;
    }
    if (b.fase === 'gevallen' || b.fase === 'ruzie') {
      b.timer -= dt;
      b.speed = 0;
      if (b.timer <= 0) {
        if (b.fase === 'gevallen') {
          b.fase = 'ruzie';
          b.timer = RUZIE_TIJD;
          events.push({ type: 'ruzie', x: b.x, z: b.z });
        } else {
          b.fase = 'straat';
          b.lean = 0;
        }
      }
      continue;
    }
    const fx = Math.sin(b.yaw), fz = Math.cos(b.yaw);
    let doelSnel = b.cruise;
    let wantYaw = b.yaw;

    if (b.fase === 'straat') {
      const { s } = st.project(b.x, b.z, true);
      // Uit beeld voorbij het einde: verdwijnen (of te veel scooters voor dit uur)
      const voorbij = (b.dir < 0 && s < -BUITEN) || (b.dir > 0 && s > st.length + BUITEN) || Math.abs(s - ps) > VENSTER;
      const teVeel = rijdend.length > doel + 1 && Math.hypot(b.x - sp.x, b.z - sp.z) > VERSCHIJN_AFSTAND + 6 && t.rng.chance(dt * 0.3);
      if (voorbij || teVeel) {
        b.fase = 'weg';
        b.z = -1e4;
        continue;
      }
      // Afslaan naar een zijstraat?
      if (b.afslaanBij !== null && Math.abs(s - b.afslaanBij) < 2 && b.dir === (st.def.oneway || b.dir)) {
        const g = st.def.gaps.find((gg) => gg.s === b.afslaanBij)!;
        [b.tx, b.tz] = pointExt(layout, g.s, g.side * (st.frontage + ZIJ_DIEPTE + 4));
        b.fase = 'afslaan';
      }
      // Rijlijn kiezen: welke zijdelingse positie heeft vooruit de meeste ruimte?
      const rand = rechts(layout, b.dir) * (hr - 0.8);
      const kandidaten = (b.tegen ? [b.lat, rand, rand * 0.6] : [b.lat, b.lat - 1.1, b.lat + 1.1, b.lat - 2.2, b.lat + 2.2]).map((l) => Math.max(-hr + 0.6, Math.min(hr - 0.6, l)));
      let best = { lat: b.lat, score: -99, ruimte: 12 };
      let eigen = { ruimte: 12, wie: null as null | O }; // de huidige lijn
      const voorIn: O[] = [];
      for (const o of obst) {
        const voor = (o.s - s) * b.dir;
        if (o.b !== b && voor > 0 && voor < 12) voorIn.push(o);
      }
      for (const [k, lat] of kandidaten.entries()) {
        let ruimte = 12;
        let wie: null | O = null;
        for (const o of voorIn) {
          const voor = (o.s - s) * b.dir;
          if (Math.abs(o.d - lat) < 0.75 + o.r) {
            const r = voor - o.r - SCOOTER_R;
            if (r < ruimte) {
              ruimte = r;
              wie = o;
            }
          }
        }
        if (k === 0) eigen = { ruimte, wie };
        const score = ruimte + (k === 0 ? 1.5 : 0) - Math.abs(lat - b.lat) * 0.3;
        if (score > best.score) best = { lat, score, ruimte };
      }
      b.lat += Math.sign(best.lat - b.lat) * Math.min(Math.abs(best.lat - b.lat), dt * 1.6);
      // Snelheid volgt de ruimte op de lijn waar hij nu rijdt (tijdens het uitwijken de kleinste)
      const ruimteVoor = Math.min(best.ruimte, eigen.ruimte + 1.2);
      doelSnel = Math.min(b.cruise, Math.max(0, (ruimteVoor - 0.8) * 1.3));
      // Claxon als de speler in de weg staat
      if (eigen.wie?.speler && eigen.ruimte < 7 && b.claxon > 2.5) {
        b.claxon = 0;
        events.push({ type: 'claxon', x: b.x, z: b.z });
      }
      // Sturen naar een punt 3 m verder op de gekozen lijn
      const [px, pz] = pointExt(layout, s + b.dir * 3, b.lat);
      wantYaw = Math.atan2(px - b.x, pz - b.z);
    } else {
      // invoegen of afslaan: rechtstreeks naar het doelpunt, voorzichtig
      const dx = b.tx - b.x, dz = b.tz - b.z;
      const dist = Math.hypot(dx, dz);
      wantYaw = Math.atan2(dx, dz);
      doelSnel = Math.min(b.cruise * 0.7, 2 + dist);
      for (const o of obst) {
        if (o.b === b) continue;
        const rx = o.x - b.x, rz = o.z - b.z;
        const voor = rx * fx + rz * fz;
        const zij = Math.abs(rx * fz - rz * fx);
        if (voor > 0 && voor < 4 && zij < 0.9) doelSnel = Math.min(doelSnel, Math.max(0, voor - 1.2));
      }
      if (dist < 1.2) {
        if (b.fase === 'afslaan') {
          b.fase = 'weg';
          b.z = -1e4;
          continue;
        }
        b.fase = 'straat';
      }
    }

    // Niemand blijft eeuwig staan: na een tijdje stil dringt hij stapvoets voor (zo gaat het in Hanoi)
    if (b.speed < 0.5) b.vast += dt;
    else b.vast = 0;
    if (b.vast > 1.5) doelSnel = Math.max(doelSnel, 1.3);
    // Snelheid en sturen
    const acc = doelSnel > b.speed ? 3 : 9;
    b.speed += Math.sign(doelSnel - b.speed) * Math.min(Math.abs(doelSnel - b.speed), acc * dt);
    const prev = b.yaw;
    let dy = Math.atan2(Math.sin(wantYaw - b.yaw), Math.cos(wantYaw - b.yaw));
    dy = Math.max(-2.4 * dt, Math.min(2.4 * dt, dy));
    b.yaw += dy;
    let nx = b.x + Math.sin(b.yaw) * b.speed * dt;
    let nz = b.z + Math.cos(b.yaw) * b.speed * dt;
    if (b.fase === 'straat') {
      const r = col.resolve(nx, nz, SCOOTER_R);
      nx = r.x;
      nz = r.z;
    }
    b.x = nx;
    b.z = nz;
    const rate = dt > 0 ? (b.yaw - prev) / dt : 0;
    b.lean += (Math.max(-0.4, Math.min(0.4, -rate * b.speed * 0.07)) - b.lean) * Math.min(1, dt * 6);
    b.wheel += (b.speed * dt) / 0.22;
  }

  // Niet door elkaar rijden: duw overlappende scooters uit elkaar
  const actief = t.bikes.filter((b) => b.fase !== 'weg' && b.fase !== 'gestolen');
  for (let i = 0; i < actief.length; i++) {
    for (let j = i + 1; j < actief.length; j++) {
      const a = actief[i], c = actief[j];
      const dx = c.x - a.x, dz = c.z - a.z;
      if (Math.abs(dx) > 1 || Math.abs(dz) > 1) continue;
      const dist = Math.hypot(dx, dz);
      const min = SCOOTER_R * 2;
      if (dist < min && dist > 1e-6) {
        const push = (min - dist) / 2;
        const aVast = a.fase === 'wachten' || a.fase === 'achtergelaten';
        const cVast = c.fase === 'wachten' || c.fase === 'achtergelaten';
        const ka = aVast ? 0 : cVast ? 2 : 1, kc = cVast ? 0 : aVast ? 2 : 1;
        a.x -= (dx / dist) * push * ka; a.z -= (dz / dist) * push * ka;
        c.x += (dx / dist) * push * kc; c.z += (dz / dist) * push * kc;
      }
    }
  }
  return events;
}

/** Boven dit snelheidsverschil (m/s) vallen beide scooters bij een botsing (5.4 punt 6, voorstel). */
export const BOTS_SNELHEID = 3;
export const VAL_TIJD = 1.3;
export const RUZIE_TIJD = 2.4;

export type SpelerRit = { x: number; z: number; r: number; vx: number; vz: number; rijdt: boolean };

/**
 * De speler tegen het verkeer. Rijdend en hard genoeg: beide vallen (de scooter gaat naar
 * 'gevallen', de aanroeper laat Đức vallen). Anders: niet door elkaar, de ander stopt.
 * Geeft de duw voor de speler terug en of er gebotst werd.
 */
export function spelerTegenVerkeer(t: Traffic, sp: SpelerRit): { dx: number; dz: number; bots: Bike | null } {
  let dx = 0, dz = 0;
  let bots: Bike | null = null;
  for (const b of t.bikes) {
    if (b.fase === 'weg' || b.fase === 'gestolen') continue;
    const rx = sp.x + dx - b.x, rz = sp.z + dz - b.z;
    if (Math.abs(rx) > 1.5 || Math.abs(rz) > 1.5) continue;
    const dist = Math.hypot(rx, rz);
    const min = sp.r + SCOOTER_R;
    if (dist >= min || dist < 1e-6) continue;
    const bvx = Math.sin(b.yaw) * b.speed, bvz = Math.cos(b.yaw) * b.speed;
    const rel = Math.hypot(sp.vx - bvx, sp.vz - bvz);
    const kan = b.fase !== 'gevallen' && b.fase !== 'ruzie';
    if (sp.rijdt && rel > BOTS_SNELHEID && kan && !bots) {
      bots = b;
      b.fase = 'gevallen';
      b.timer = VAL_TIJD;
      b.speed = 0;
      b.lean = rx * Math.cos(b.yaw) - rz * Math.sin(b.yaw) > 0 ? -1 : 1; // weg van de speler vallen
    } else if (kan) {
      b.speed = Math.min(b.speed, 0.5);
    }
    dx += (rx / dist) * (min - dist);
    dz += (rz / dist) * (min - dist);
  }
  return { dx, dz, bots };
}

export function activeCount(t: Traffic): number {
  return t.bikes.filter((b) => b.fase !== 'weg').length;
}
