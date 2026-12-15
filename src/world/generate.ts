/**
 * Eén ingang voor de hele straat. `generateLayout` hangt alleen af van de seed (vorm van de
 * straat); `buildParts` past daarna dag/nacht en jubileum toe. Beide zijn pure functies.
 */
import type { WorldSettings } from '../core/settings';
import { Street, type StreetDef } from './street';
import { facadeParts, generateParcels, type Parcel } from './facades';
import { generateSidewalk, sidewalkParts, type Sidewalk } from './sidewalk';
import { keyBuildingsFor, reservedFor, type KeyBuilding } from './keyBuildings';
import { mergeParts, type PartSet } from './parts';
import { zijOpeningen } from './collision';
import { eindpanden, eindpandParts, type Eindpand } from './eindpanden';
import { jubileumParts } from './jubilee';
import { meerIndeling, meerParts, type MeerIndeling } from './meer';
import { ngoIndeling, ngoParts, type NgoIndeling } from './ngo';

export type Layout = {
  street: Street;
  seed: number;
  parcels: Parcel[];
  sidewalk: Sidewalk;
  keys: KeyBuilding[];
  /** Panden die de speelruimte zichtbaar afsluiten (kruispunten, einden van zijstraten). */
  eindpanden: Eindpand[];
  /** Oever en park van het meer (alleen bij soort 'meer'). */
  meer?: MeerIndeling;
  /** Achtersteegjes (ngõ, 17.1). */
  ngo?: NgoIndeling[];
};

export function generateLayout(def: StreetDef, seed: number): Layout {
  const street = new Street(def);
  const keys = keyBuildingsFor(def.id);
  const parcels = generateParcels(street, seed, reservedFor(def.id));
  const sidewalk = generateSidewalk(street, seed, parcels, keys);
  const openingen = zijOpeningen({ street, parcels, keys });
  const eind = eindpanden(street, openingen, seed);
  const meer = def.meer ? meerIndeling(street, seed) : undefined;
  // De steeg loopt tot de opening van de zijstraat aan haar oosteinde (voor Hàng Bạc: Đinh Liệt)
  const ngo = def.stegen?.map((n) => {
    const oost = openingen.find((o) => o.side === n.side && Math.abs(o.s - n.s1) < 1);
    return ngoIndeling(street, n, seed, oost ? oost.s0 : n.s1);
  });
  return { street, seed, parcels, sidewalk, keys, eindpanden: eind, meer, ngo };
}

export function buildParts(layout: Layout, settings: WorldSettings): PartSet {
  return mergeParts(
    facadeParts(layout.street, layout.parcels, settings),
    sidewalkParts(layout.street, layout.sidewalk, settings),
    eindpandParts(layout.eindpanden),
    jubileumParts(layout.street, layout.parcels, settings),
    layout.meer ? meerParts(layout.meer, layout.street.def.meer) : {},
    ...(layout.ngo ?? []).map((ind) => ngoParts(layout.street, ind)),
  );
}
