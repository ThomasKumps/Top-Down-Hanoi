/**
 * Straatmodel: een vereenvoudigde lijn met een breedte (3.1).
 * Assen: x = oost, z = zuid (dus −z = noord), y = omhoog. 1 eenheid = 1 meter.
 * Kant +1 = links van de looprichting van de lijn, kant −1 = rechts.
 * De lijnen lopen van west naar oost, dus kant +1 is de noordkant.
 */
export type Side = 1 | -1;

export type Gap = {
  /** Kant waar de zijstraat of steeg vertrekt. */
  side: Side;
  /** Positie langs de straat (meter vanaf het begin), midden van de opening. */
  s: number;
  /** Breedte van de opening in meter. */
  width: number;
  name?: string;
  /** Verkeer: rijden scooters hier de straat in, eruit, beide, of niet (steeg). */
  verkeer?: 'in' | 'uit' | 'beide';
  /** Hoe ver je erin kunt (m vanaf de gevellijn); standaard ZIJSTRAAT_DIEPTE (collision.ts). Een steegje naar een achtersteeg. */
  diepte?: number;
};

/**
 * Een achtersteeg (ngõ, 17.1): een smalle gang achter een rij panden, evenwijdig aan de straat, van
 * s0 tot s1 aan kant `side`. `diepte` = afstand van de gevellijn tot het midden van de steeg.
 * De panden ervoor worden ondieper; begaanbaar via de zijstraten die haar raken.
 */
export type Achtersteeg = { naam: string; side: Side; s0: number; s1: number; diepte: number; breedte: number };

export type StreetDef = {
  id: string;
  name: string;
  /** Punten [x, z] in meter. */
  points: readonly (readonly [number, number])[];
  /** Breedte van de rijweg. */
  roadWidth: number;
  /** Breedte van elke stoep. */
  sidewalkWidth: number;
  /** Zijstraten en steegjes waar geen gevels staan. */
  gaps: readonly Gap[];
  /** Eenrichtingsverkeer: −1 = naar dalende s (west), +1 = naar stijgende s, 0 = beide. */
  oneway?: -1 | 0 | 1;
  /** 'spoor': een woonsteegje met rails in plaats van een rijweg (het spoorsteegje, 3.1). */
  soort?: 'straat' | 'spoor' | 'meer';
  /** 'meer': aan kant −1 geen gevels maar een park tot aan het water (hoGuom.ts, meer.ts). */
  meer?: Meer;
  /** Waar Đức begint (meter langs de lijn). */
  startS?: number;
  /** Een van de laagste straten: loopt in juli onder water bij zware regen (6.1). */
  laag?: boolean;
  /** Achtersteegjes (ngõ) achter de panden (17.1). */
  stegen?: readonly Achtersteeg[];
};

export type Ring = readonly (readonly [number, number])[];

export type Meer = {
  /** Oeverlijn van het meer [x, z]. */
  water: Ring;
  /** Eilanden in het meer: geen water. */
  eilanden: readonly Ring[];
  /** Hoe ver het park achter de stoep aan kant −1 reikt (m). */
  oever: number;
  /** Bruggen over het water naar de eilanden: begaanbaar, van a (oever) naar b (eiland). */
  bruggen: readonly { a: readonly [number, number]; b: readonly [number, number]; breedte: number }[];
  /** Đền Ngọc Sơn, de brug Thê Húc en Tháp Bút (ngocSon.ts) staan hier. */
  ngocSon?: boolean;
};

export type Frame = {
  x: number;
  z: number;
  /** Eenheidsvector langs de straat. */
  tx: number;
  tz: number;
  /** Eenheidsvector naar kant +1. */
  nx: number;
  nz: number;
};

export class Street {
  readonly def: StreetDef;
  readonly length: number;
  private readonly cum: number[];

  constructor(def: StreetDef) {
    this.def = def;
    this.cum = [0];
    for (let i = 1; i < def.points.length; i++) {
      const [ax, az] = def.points[i - 1];
      const [bx, bz] = def.points[i];
      this.cum.push(this.cum[i - 1] + Math.hypot(bx - ax, bz - az));
    }
    this.length = this.cum[this.cum.length - 1];
  }

  get halfRoad() {
    return this.def.roadWidth / 2;
  }

  /** Afstand van de as tot de gevellijn. */
  get frontage() {
    return this.def.roadWidth / 2 + this.def.sidewalkWidth;
  }

  /** Punt en lokale assen op afstand s langs de straat (geklemd tot de lijn). */
  frameAt(s: number): Frame {
    const pts = this.def.points;
    let i = 1;
    while (i < pts.length - 1 && this.cum[i] < s) i++;
    const [ax, az] = pts[i - 1];
    const [bx, bz] = pts[i];
    const len = this.cum[i] - this.cum[i - 1];
    const tx = (bx - ax) / len;
    const tz = (bz - az) / len;
    const u = s - this.cum[i - 1];
    // Links van (tx, tz) in een x/z-vlak waarin −z noord is: (tz, −tx).
    return { x: ax + tx * u, z: az + tz * u, tx, tz, nx: tz, nz: -tx };
  }

  /** Punt op afstand s, verschoven over d meter naar kant +1 (negatief: kant −1). */
  pointAt(s: number, d: number): [number, number] {
    const f = this.frameAt(s);
    return [f.x + f.nx * d, f.z + f.nz * d];
  }

  /**
   * Dichtstbijzijnde punt op de lijn: s langs de straat en d zijdelings (+ = kant +1).
   * Met `extend` loopt de lijn voorbij de uiteinden door (s < 0 of s > lengte).
   */
  project(x: number, z: number, extend = false): { s: number; d: number } {
    const pts = this.def.points;
    let best = { dist: Infinity, s: 0, d: 0 };
    for (let i = 1; i < pts.length; i++) {
      const [ax, az] = pts[i - 1];
      const [bx, bz] = pts[i];
      const len = this.cum[i] - this.cum[i - 1];
      const tx = (bx - ax) / len;
      const tz = (bz - az) / len;
      const raw = (x - ax) * tx + (z - az) * tz;
      const lo = extend && i === 1 ? -Infinity : 0;
      const hi = extend && i === pts.length - 1 ? Infinity : len;
      const u = Math.max(lo, Math.min(hi, raw));
      const px = ax + tx * u;
      const pz = az + tz * u;
      const dist = Math.hypot(x - px, z - pz);
      if (dist < best.dist) {
        // Teken van d: projectie op de linkernormaal (tz, −tx).
        const d = (x - px) * tz + (z - pz) * -tx;
        best = { dist, s: this.cum[i - 1] + u, d };
      }
    }
    return { s: best.s, d: best.d };
  }

  /** Ligt het stuk [s0, s1] aan kant `side` vrij van zijstraten? */
  isFree(side: Side, s0: number, s1: number, margin = 0.3): boolean {
    return !this.def.gaps.some(
      (g) => g.side === side && s1 > g.s - g.width / 2 - margin && s0 < g.s + g.width / 2 + margin,
    );
  }
}
