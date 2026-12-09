import { Canvas } from '@react-three/fiber';
import { useEffect, useMemo, useState } from 'react';
import { readSettingsFromUrl, writeSettingsToUrl } from './core/urlSettings';
import { WorldCamera } from './camera/WorldCamera';
import { World } from './world/World';
import { Lighting } from './world/Lighting';
import { generateLayout } from './world/generate';
import { HANG_BAC } from './world/hangBac';
import { SPOORSTEEG } from './world/spoorsteeg';
import { Train } from './world/Train';
import { Game } from './game/Game';
import { Duc } from './player/Duc';
import { Scooter } from './vehicle/Scooter';
import { HornRing } from './player/HornRing';
import { Pedestrians } from './npc/Pedestrians';
import { Traffic } from './npc/Traffic';
import { Bubbles } from './npc/Bubbles';
import { Owners } from './npc/Owners';
import { Crowds } from './npc/Crowds';
import { Joystick } from './ui/Joystick';
import { Controls } from './ui/Controls';
import { DraaiMelding, OsmAttributie } from './ui/Overlay';
import { TestPanel } from './ui/TestPanel';
import { Hud } from './ui/Hud';
import { Notebook } from './ui/Notebook';
import { EdgeArrow, TargetMarker } from './player/TargetMarker';
import { useGameValue } from './ui/useGameValue';
import { isNacht, uur } from './game/clock';

export function App() {
  const [settings, setSettings] = useState(readSettingsFromUrl);
  useEffect(() => writeSettingsToUrl(settings), [settings]);
  const def = settings.plek === 'spoorsteeg' ? SPOORSTEEG : HANG_BAC;
  const layout = useMemo(() => generateLayout(def, settings.seed), [def, settings.seed]);
  // Dag of nacht volgt de klok, tenzij vast gezet in het testpaneel
  const klokNacht = useGameValue((g) => isNacht(uur(g.clock)));
  const nacht = settings.tijd === 'klok' ? klokNacht : settings.tijd === 'nacht';
  const wereld = useMemo(() => ({ ...settings, nacht }), [settings, nacht]);
  return (
    <>
      <Canvas dpr={[1, 2]} shadows>
        <Game layout={layout} />
        <WorldCamera />
        <Lighting nacht={nacht} />
        <World layout={layout} settings={wereld} />
        <Duc />
        <Scooter />
        <HornRing />
        <Pedestrians />
        <Traffic nacht={nacht} />
        <Bubbles />
        <Owners />
        <Crowds />
        {def.soort === 'spoor' && <Train street={layout.street} nacht={nacht} />}
        <TargetMarker />
      </Canvas>
      <Joystick />
      <Controls />
      <Hud />
      <EdgeArrow />
      <Notebook layout={layout} />
      <TestPanel settings={settings} onChange={setSettings} />
      <OsmAttributie />
      <DraaiMelding />
    </>
  );
}
