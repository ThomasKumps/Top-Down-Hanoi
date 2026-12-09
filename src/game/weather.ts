/**
 * Het weer als reeks (6.1): droog → bewolkt → bui → nadrogen → droog. Kans en zwaarte per maand
 * volgen het spelritme van de verhaalbijbel (tabel 6.1), niet het gemeten weer van 2010.
 *
 * Per speldag wordt één plan getrokken uit de seed, de maand en de dag (deterministisch). Het weer op
 * een bepaald moment is een pure functie van dat plan en de speelminuut: vooruit- of terugspringen in
 * de tijd (testpaneel, slapen) geeft meteen het juiste weer, zonder opgebouwde toestand.
 */
import { createRng } from '../core/rng';
import { DAG_EINDE, type Drukte } from './clock';

export type WeerFase = 'droog' | 'bewolkt' | 'bui' | 'nadrogen';

/** Kans op een bui per speldag en zwaarte (0–1) per maand, mei … oktober (tabel 6.1, voorstel). */
export const WEER_PER_MAAND: { kans: number; zwaarte: number; duur: [number, number]; tweede: number }[] = [
  { kans: 0.3, zwaarte: 0.3, duur: [20, 40], tweede: 0 }, //    mei: klein, licht en kort
  { kans: 0.75, zwaarte: 0.7, duur: [45, 90], tweede: 0.3 }, // juni: groot, moessonbuien
  { kans: 0.92, zwaarte: 1.0, duur: [60, 120], tweede: 0.5 }, // juli: zeer groot, het zwaarst
  { kans: 0.75, zwaarte: 0.8, duur: [45, 90], tweede: 0.3 }, // augustus: groot, zwaar
  { kans: 0.45, zwaarte: 0.5, duur: [30, 60], tweede: 0.1 }, // september: middel, afnemend
  { kans: 0, zwaarte: 0, duur: [0, 0], tweede: 0 }, //          oktober: droog
];

// Duur van de overgangen in speelminuten (voorstel)
export const BEWOLKT_MIN = 40;
export const NADROGEN_MIN = 90;
/** Zo lang duurt het voor de regen op volle sterkte is (en weer weg is) aan het begin en einde van een bui. */
export const AANZWELLEN_MIN = 8;
/** Zo lang regent het voor de straat helemaal nat is. */
export const NAT_WORDEN_MIN = 15;

/** Eén bui: begin (speelminuut van de dag), duur en zwaarte. */
export type Bui = { start: number; duur: number; zwaarte: number };
export type WeerPlan = { maand: number; dag: number; buien: Bui[] };

export type Weer = {
  fase: WeerFase;
  /** Sterkte van de regen nu (0–1): zwaarte × aanzwellen/afnemen. */
  regen: number;
  /** Bewolking (0–1): maakt het licht grijzer en vlakker. */
  bewolking: number;
  /** Hoe nat de straat is (0–1): groeit tijdens een bui, droogt daarna op. */
  nat: number;
  /** Zwaarte van de huidige of laatste bui (voor plassen en de waterlaag in juli). */
  zwaarte: number;
};

export const DROOG: Weer = { fase: 'droog', regen: 0, bewolking: 0, nat: 0, zwaarte: 0 };

export function planDag(seed: number, maand: number, dag: number): WeerPlan {
  const rng = createRng(seed).fork(`weer:${maand}:${dag}`);
  const m = WEER_PER_MAAND[Math.max(0, Math.min(WEER_PER_MAAND.length - 1, maand))];
  // Alle trekkingen gebeuren altijd; de maand bepaalt alleen hoe ze gebruikt worden
  const r = [rng.next(), rng.next(), rng.next(), rng.next(), rng.next(), rng.next(), rng.next()];
  const buien: Bui[] = [];
  const duur = (t: number) => Math.round(m.duur[0] + (m.duur[1] - m.duur[0]) * t);
  const zwaarte = (t: number) => Math.max(0.15, Math.min(1, m.zwaarte * (0.8 + 0.4 * t)));
  if (r[0] < m.kans) {
    // Tussen 10:00 en 21:00, zodat er bewolking vooraf en opdrogen achteraf in de speldag past
    const start = 10 * 60 + r[1] * 11 * 60;
    buien.push({ start, duur: duur(r[2]), zwaarte: zwaarte(r[3]) });
    if (r[4] < m.tweede) {
      const eind = start + buien[0].duur + NADROGEN_MIN + BEWOLKT_MIN;
      const start2 = eind + r[5] * 4 * 60;
      if (start2 + duur(r[6]) < DAG_EINDE - 60) buien.push({ start: start2, duur: duur(r[6]), zwaarte: zwaarte(1 - r[3]) });
    }
  }
  return { maand, dag, buien };
}

const klem = (x: number) => Math.max(0, Math.min(1, x));

/** Het weer op speelminuut `minuut` (van DAG_START tot DAG_EINDE). */
export function weerOp(plan: WeerPlan, minuut: number): Weer {
  let w: Weer = DROOG;
  for (const b of plan.buien) {
    const eind = b.start + b.duur;
    const voor = b.start - BEWOLKT_MIN, na = eind + NADROGEN_MIN;
    if (minuut < voor || minuut > na) continue;
    let fase: WeerFase, regen = 0, bewolking: number, nat: number;
    // Natheid aan het einde van de bui: na NAT_WORDEN_MIN regen is de straat helemaal nat
    const natEind = klem(b.duur / NAT_WORDEN_MIN);
    if (minuut < b.start) {
      fase = 'bewolkt';
      bewolking = klem((minuut - voor) / BEWOLKT_MIN);
      nat = 0;
    } else if (minuut <= eind) {
      fase = 'bui';
      const aan = klem((minuut - b.start) / AANZWELLEN_MIN), af = klem((eind - minuut) / AANZWELLEN_MIN);
      regen = b.zwaarte * Math.min(aan, af);
      bewolking = 1;
      nat = klem((minuut - b.start) / NAT_WORDEN_MIN);
    } else {
      fase = 'nadrogen';
      const t = (minuut - eind) / NADROGEN_MIN;
      bewolking = klem(1 - t * 2);
      nat = natEind * klem(1 - t);
    }
    // Bij twee buien die elkaar raken: neem de natste toestand
    if (w === DROOG || nat > w.nat || regen > w.regen) w = { fase, regen, bewolking, nat, zwaarte: b.zwaarte };
  }
  return w;
}

/** Voeg een bui toe die nu begint (testpaneel); de rest van het plan blijft. */
export function buiNu(plan: WeerPlan, minuut: number, zwaarte: number, duur = 60): WeerPlan {
  return { ...plan, buien: [...plan.buien.filter((b) => b.start + b.duur < minuut - NADROGEN_MIN), { start: minuut, duur, zwaarte }] };
}

/** Haal alle buien weg (testpaneel). */
export function zonderRegen(plan: WeerPlan): WeerPlan {
  return { ...plan, buien: [] };
}


/** Minder volk bij regen (6.1, voorstel): wie kan, blijft binnen; buiten eten stopt bijna helemaal. */
export const REGEN_MINDER = { voetgangers: 0.55, eters: 0.8, scooters: 0.25 };

export function drukteBijRegen(d: Drukte, regen: number): Drukte {
  const r = Math.max(0, Math.min(1, regen));
  return {
    voetgangers: d.voetgangers * (1 - REGEN_MINDER.voetgangers * r),
    eters: d.eters * (1 - REGEN_MINDER.eters * r),
    scooters: d.scooters * (1 - REGEN_MINDER.scooters * r),
  };
}
