import { useMemo } from 'react';
import type { WorldSettings } from '../core/settings';
import { Street, type StreetDef } from './street';
import { facadeParts, generateParcels } from './facades';
import { InstancedParts } from './InstancedParts';
import { StreetGround } from './StreetGround';
import { setCutStreet } from './cutaway';

export function World({ def, settings }: { def: StreetDef; settings: WorldSettings }) {
  const street = useMemo(() => {
    const st = new Street(def);
    setCutStreet(def.points, st.frontage + 0.4);
    return st;
  }, [def]);
  const parcels = useMemo(() => generateParcels(street, settings.seed), [street, settings.seed]);
  const parts = useMemo(() => facadeParts(street, parcels, settings), [street, parcels, settings]);
  return (
    <group>
      <StreetGround street={street} />
      <InstancedParts parts={parts} nacht={settings.nacht} />
    </group>
  );
}
