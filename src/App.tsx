import { Canvas } from '@react-three/fiber';
import { useEffect, useMemo, useState } from 'react';
import { readSettingsFromUrl, writeSettingsToUrl } from './core/urlSettings';
import { WorldCamera } from './camera/WorldCamera';
import { World } from './world/World';
import { Lighting } from './world/Lighting';
import { generateLayout } from './world/generate';
import { HANG_BAC } from './world/hangBac';
import { Game } from './game/Game';
import { Duc } from './player/Duc';
import { Scooter } from './vehicle/Scooter';
import { HornRing } from './player/HornRing';
import { Pedestrians } from './npc/Pedestrians';
import { Joystick } from './ui/Joystick';
import { Controls } from './ui/Controls';
import { DraaiMelding, OsmAttributie } from './ui/Overlay';
import { TestPanel } from './ui/TestPanel';

export function App() {
  const [settings, setSettings] = useState(readSettingsFromUrl);
  useEffect(() => writeSettingsToUrl(settings), [settings]);
  const layout = useMemo(() => generateLayout(HANG_BAC, settings.seed), [settings.seed]);
  return (
    <>
      <Canvas dpr={[1, 2]} shadows>
        <Game layout={layout} />
        <WorldCamera />
        <Lighting nacht={settings.nacht} />
        <World layout={layout} settings={settings} />
        <Duc />
        <Scooter />
        <HornRing />
        <Pedestrians />
      </Canvas>
      <Joystick />
      <Controls />
      <TestPanel settings={settings} onChange={setSettings} />
      <OsmAttributie />
      <DraaiMelding />
    </>
  );
}
