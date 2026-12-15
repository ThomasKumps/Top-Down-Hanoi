import { useMemo } from 'react';
import { lampNiveau, type WorldSettings } from '../core/settings';
import { buildParts, type Layout } from './generate';
import { InstancedParts } from './InstancedParts';
import { StreetGround } from './StreetGround';
import { KeyBuildings } from './KeyBuildings';
import { setCutStreet } from './cutaway';
import { zijOpeningen } from './collision';
import { AlleyProps } from './AlleyProps';
import { EchteLichten, Glow } from './Glow';
import { nepLicht, sleutelLichten } from './glow';
import { weerspiegelingen } from './rain';
import { NgoWater, Plassen, Regen, Water } from './Rain';
import { tuning } from '../core/tuning';
import { DRUPPELS_LAAG, type Kwaliteit } from '../core/quality';
import { spandoeken } from './jubilee';
import { Banners } from './Banners';
import { Fireworks } from './Fireworks';
import { Meer } from './Meer';

export function World({ layout, settings, kwaliteit = 'hoog' }: { layout: Layout; settings: WorldSettings; kwaliteit?: Kwaliteit }) {
  useMemo(() => setCutStreet(layout.street.def.points, layout.street.frontage + 0.4), [layout]);
  const openingen = useMemo(() => zijOpeningen(layout), [layout]);
  const parts = useMemo(() => buildParts(layout, settings), [layout, settings]);
  const lampen = lampNiveau(settings);
  // Nep-licht: gloed en lichtvlekken per lampniveau; echte lichten volgen de speler
  const neplicht = useMemo(() => {
    const n = nepLicht(parts, lampen);
    const sleutel = sleutelLichten(layout.street, layout.keys);
    if (lampen >= 0.5) {
      for (const k of sleutel) {
        n.gloed.push({ x: k.x, y: k.y, z: k.z, r: 0.8, c: k.c });
        n.vlekken.push({ x: k.x, y: 0, z: k.z, r: 3, c: k.c });
      }
    }
    return { ...n, kandidaten: [...n.kandidaten, ...sleutel] };
  }, [parts, lampen, layout]);
  const spiegels = useMemo(() => weerspiegelingen(neplicht.gloed, layout.street, tuning.cameraHelling), [neplicht, layout]);
  const doeken = useMemo(() => spandoeken(layout.street, settings), [layout, settings]);
  return (
    <group>
      <Banners items={doeken} />
      <Fireworks seed={settings.seed} aan={settings.jubileum === 5 && lampen >= 0.7} />
      <Regen kwaliteit={kwaliteit === 'laag' ? DRUPPELS_LAAG : 1} />
      <Plassen layout={layout} />
      <Water street={layout.street} />
      <NgoWater street={layout.street} />
      {/* Laag: geen gloed en geen weerspiegelingen (6.1) */}
      {kwaliteit === 'hoog' && <Glow gloed={neplicht.gloed} vlekken={neplicht.vlekken} spiegels={spiegels} tijd={settings.tijd} />}
      <EchteLichten kandidaten={neplicht.kandidaten} extra={layout.street.def.soort === 'spoor' ? 1 : 0} tijd={settings.tijd} />
      <StreetGround street={layout.street} openingen={openingen} />
      {layout.street.def.meer && <Meer meer={layout.street.def.meer} />}
      <InstancedParts parts={parts} lampen={lampen} />
      <KeyBuildings street={layout.street} keys={layout.keys} nacht={settings.nacht} />
      {layout.street.def.soort === 'spoor' && <AlleyProps layout={layout} />}
    </group>
  );
}
