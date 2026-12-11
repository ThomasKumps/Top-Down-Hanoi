/**
 * Zichtkegels (hoofdstuk 10). Puur: een kijker kijkt in één richting met een hoek en een bereik
 * per soort; gevels houden de blik tegen; regen en donker maken het bereik korter.
 * Richting zoals elders in het spel: yaw 0 kijkt naar +z, vooruit = (sin yaw, cos yaw).
 */

/** `contact`: wie de overdracht ontvangt (Lâm). Hij kijkt uit, maar merkt niets: de handeling is voor hem. */
export type KijkerSoort = 'klant' | 'doelwit' | 'slachtoffer' | 'bewaker' | 'agent' | 'contact';

/** Kegel per soort (10.5, beslist): volle hoek in graden en bereik in meter. */
export const KEGEL: Record<KijkerSoort, { hoek: number; bereik: number }> = {
  klant: { hoek: 70, bereik: 8 },
  doelwit: { hoek: 90, bereik: 7 },
  slachtoffer: { hoek: 60, bereik: 4 },
  bewaker: { hoek: 60, bereik: 12 },
  agent: { hoek: 70, bereik: 14 },
  contact: { hoek: 60, bereik: 6 }, // voorstel (proefscène De overdracht)
};

/** Bij een volle bui kijkt iedereen tot 60% ver; 's nachts buiten het lamplicht tot 70% (10.5). */
export const REGEN_BEREIK = 0.6;
export const NACHT_BEREIK = 0.7;
/** Argwanend kijkt verder (10.1). */
export const ARGWAAN_BEREIK = 1.3;
/** Kwaliteit van de blik aan de rand of aan het einde: 1,5 s / 4 s (10.5), zie `kwaliteit`. */
export const RAND_KWALITEIT = 1.5 / 4;
/** Stap (m) waarmee een blik langs de gevels wordt afgetast. */
export const TAST_STAP = 0.3;

export type Kijker = { soort: KijkerSoort; x: number; z: number; yaw: number; hoek: number; bereik: number };

export function maakKijker(soort: KijkerSoort, x: number, z: number, yaw: number): Kijker {
  return { soort, x, z, yaw, ...KEGEL[soort] };
}

/**
 * Het bereik nu: regen (0–1, `game.weer.regen`) en donker (0 = onder een lamp of overdag,
 * 1 = 's nachts buiten het licht) maken het korter, argwaan langer.
 */
export function bereikNu(basis: number, o: { regen?: number; donker?: number; argwanend?: boolean; licht?: number } = {}): number {
  const r = Math.max(0, Math.min(1, o.regen ?? 0));
  // Onder een lamp ziet iedereen alles (10.1): het licht daar heft het donker op
  const d = Math.max(0, Math.min(1, o.donker ?? 0)) * (1 - Math.max(0, Math.min(1, o.licht ?? 0)));
  return basis * (1 - (1 - REGEN_BEREIK) * r) * (1 - (1 - NACHT_BEREIK) * d) * (o.argwanend ? ARGWAAN_BEREIK : 1);
}

/** Waar de blik vrij is: binnen rijweg, stoepen en zijstraten (de gevels houden haar tegen). */
export type Vrij = (x: number, z: number) => boolean;

/** Hoe ver een blik vanuit (x, z) in richting yaw komt voor ze een gevel raakt (hooguit `max`). */
export function straal(x: number, z: number, yaw: number, max: number, vrij: Vrij): number {
  const dx = Math.sin(yaw), dz = Math.cos(yaw);
  for (let t = TAST_STAP; t < max; t += TAST_STAP) if (!vrij(x + dx * t, z + dz * t)) return t - TAST_STAP;
  return max;
}

/** Hoek tussen −π en π. */
export function hoekVerschil(a: number, b: number): number {
  return Math.atan2(Math.sin(a - b), Math.cos(a - b));
}

export type Blik = { ziet: boolean; afstand: number; /** 0 = in het midden, 1 = op de rand */ zijwaarts: number; kwaliteit: number };

/**
 * Ziet de kijker het punt (px, pz)? Ja als het binnen hoek en bereik ligt en geen gevel ertussen
 * staat. `kwaliteit` (RAND_KWALITEIT…1) zegt hoe goed: 1 dichtbij en midden in de blik, lager
 * naar de rand en het einde (merken gaat dan trager, 10.1).
 */
export function zie(k: Kijker, px: number, pz: number, bereik: number, vrij: Vrij): Blik {
  const dx = px - k.x, dz = pz - k.z;
  const afstand = Math.hypot(dx, dz);
  const zijwaarts = afstand < 1e-6 ? 0 : Math.abs(hoekVerschil(Math.atan2(dx, dz), k.yaw)) / ((k.hoek * Math.PI) / 360);
  const niet = { ziet: false, afstand, zijwaarts, kwaliteit: 0 };
  if (afstand > bereik || zijwaarts > 1) return niet;
  if (afstand > 1e-6 && straal(k.x, k.z, Math.atan2(dx, dz), afstand, vrij) < afstand - TAST_STAP) return niet;
  const ver = afstand / bereik;
  return { ziet: true, afstand, zijwaarts, kwaliteit: 1 - (1 - RAND_KWALITEIT) * Math.max(ver, zijwaarts) };
}

/**
 * De rand van de kegel voor het tekenen (10.2): `n` + 1 stralen van links naar rechts, elk zo
 * lang als de blik komt. Geeft [x, z] per straaleinde.
 */
export function kegelRand(k: Kijker, bereik: number, n: number, vrij: Vrij): [number, number][] {
  const half = (k.hoek * Math.PI) / 360;
  const uit: [number, number][] = [];
  for (let i = 0; i <= n; i++) {
    const a = k.yaw - half + (2 * half * i) / n;
    const l = straal(k.x, k.z, a, bereik, vrij);
    uit.push([k.x + Math.sin(a) * l, k.z + Math.cos(a) * l]);
  }
  return uit;
}
