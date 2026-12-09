import { useMemo } from 'react';
import { lampNiveau, type WorldSettings } from '../core/settings';
import { buildParts, type Layout } from './generate';
import { InstancedParts } from './InstancedParts';
import { StreetGround } from './StreetGround';
import { KeyBuildings } from './KeyBuildings';
import { setCutStreet } from './cutaway';
import { zijOpeningen } from './collision';
import { AlleyProps } from './AlleyProps';

export function World({ layout, settings }: { layout: Layout; settings: WorldSettings }) {
  useMemo(() => setCutStreet(layout.street.def.points, layout.street.frontage + 0.4), [layout]);
  const openingen = useMemo(() => zijOpeningen(layout), [layout]);
  const parts = useMemo(() => buildParts(layout, settings), [layout, settings]);
  return (
    <group>
      <StreetGround street={layout.street} openingen={openingen} />
      <InstancedParts parts={parts} lampen={lampNiveau(settings)} />
      <KeyBuildings street={layout.street} keys={layout.keys} nacht={settings.nacht} />
      {layout.street.def.soort === 'spoor' && <AlleyProps layout={layout} />}
    </group>
  );
}
