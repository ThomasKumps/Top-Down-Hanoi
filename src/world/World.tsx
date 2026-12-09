import { useMemo } from 'react';
import type { WorldSettings } from '../core/settings';
import type { StreetDef } from './street';
import { buildParts, generateLayout } from './generate';
import { InstancedParts } from './InstancedParts';
import { StreetGround } from './StreetGround';
import { KeyBuildings } from './KeyBuildings';
import { setCutStreet } from './cutaway';

export function World({ def, settings }: { def: StreetDef; settings: WorldSettings }) {
  const layout = useMemo(() => {
    const l = generateLayout(def, settings.seed);
    setCutStreet(def.points, l.street.frontage + 0.4);
    return l;
  }, [def, settings.seed]);
  const parts = useMemo(() => buildParts(layout, settings), [layout, settings]);
  return (
    <group>
      <StreetGround street={layout.street} />
      <InstancedParts parts={parts} nacht={settings.nacht} />
      <KeyBuildings street={layout.street} keys={layout.keys} nacht={settings.nacht} />
    </group>
  );
}
