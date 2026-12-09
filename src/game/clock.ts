/**
 * De klok uit 5.1 (beslist): 1 echte minuut = 24 speelminuten, alleen terwijl er gespeeld wordt.
 * Een speldag loopt van de ochtend tot slapen of uiterlijk 4 uur 's nachts. Elke maand heeft
 * 3 speldagen: donderdag, vrijdag en zaterdag. Pure functies.
 */
export const SPELMIN_PER_SEC = 24 / 60;
export const DAG_START = 7 * 60; // 07:00 (voorstel)
export const DAG_EINDE = 28 * 60; // 04:00 de volgende ochtend (beslist)
export const DAGEN_PER_MAAND = 3;

/** Speltekst is Engels (beslissing 9 december 2026). */
export const MAANDEN = ['May', 'June', 'July', 'August', 'September', 'October'] as const;
export const DAGEN = ['Thursday', 'Friday', 'Saturday'] as const;

export type Clock = {
  /** 0 = mei … 5 = oktober. */
  maand: number;
  /** 0 = donderdag, 1 = vrijdag, 2 = zaterdag. */
  dag: number;
  /** Speelminuten sinds middernacht van deze speldag (tot DAG_EINDE, dus voorbij 24:00). */
  minuut: number;
};

export function newClock(): Clock {
  return { maand: 0, dag: 0, minuut: DAG_START };
}

/** Laat de klok lopen. Geeft true als de speldag om 4 uur voorbij is. */
export function tick(c: Clock, echteSec: number, versnelling = 1): boolean {
  c.minuut += echteSec * SPELMIN_PER_SEC * versnelling;
  if (c.minuut >= DAG_EINDE) {
    endDay(c);
    return true;
  }
  return false;
}

/** Sluit de dag af (slapen of 4 uur) en begin de volgende; na zaterdag volgt de volgende maand. */
export function endDay(c: Clock) {
  c.dag += 1;
  if (c.dag >= DAGEN_PER_MAAND) {
    c.dag = 0;
    c.maand = Math.min(MAANDEN.length - 1, c.maand + 1);
  }
  c.minuut = DAG_START;
}

/** Spring naar een uur (0–24) op dezelfde speldag; vroege uren tellen als na middernacht. */
export function jumpTo(c: Clock, uur: number) {
  let m = uur * 60;
  if (m < 4 * 60) m += 24 * 60;
  if (m < DAG_START) m = DAG_START;
  c.minuut = Math.min(DAG_EINDE - 1, m);
}

/** Uur van de dag als kommagetal, 0–24. */
export function uur(c: Clock): number {
  return (c.minuut / 60) % 24;
}

export function formatTijd(c: Clock): string {
  const m = Math.floor(c.minuut) % (24 * 60);
  return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
}

export function isNacht(u: number): boolean {
  return u >= 18.5 || u < 5.5;
}

export type Drukte = { scooters: number; voetgangers: number; eters: number };

/**
 * Drukte per uur (tabel 5.1): ochtendspits met phở, rustige hete middag, piek 's avonds,
 * bijna leeg 's nachts. Waarden 0–1, lineair tussen de ankerpunten: geleidelijke overgangen.
 */
const ANKERS: [number, number, number, number][] = [
  [0, 0.12, 0.12, 0.05],
  [4, 0.05, 0.05, 0],
  [5.5, 0.2, 0.2, 0.2],
  [7, 0.9, 0.85, 0.8],
  [9, 0.8, 0.7, 0.5],
  [11, 0.5, 0.35, 0.2],
  [13, 0.35, 0.2, 0.15],
  [15, 0.45, 0.3, 0.15],
  [17, 0.8, 0.7, 0.5],
  [19, 1, 1, 1],
  [21, 0.85, 0.9, 0.95],
  [23, 0.35, 0.4, 0.45],
  [24, 0.12, 0.12, 0.05],
];

export function drukte(u: number): Drukte {
  const h = ((u % 24) + 24) % 24;
  for (let i = 1; i < ANKERS.length; i++) {
    const [h1, ...b] = ANKERS[i];
    const [h0, ...a] = ANKERS[i - 1];
    if (h <= h1) {
      const t = (h - h0) / (h1 - h0);
      const v = a.map((x, k) => x + (b[k] - x) * t);
      return { scooters: v[0], voetgangers: v[1], eters: v[2] };
    }
  }
  return { scooters: 0.12, voetgangers: 0.12, eters: 0.05 };
}
