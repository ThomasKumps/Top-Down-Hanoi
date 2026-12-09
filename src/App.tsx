import { Canvas } from '@react-three/fiber';
import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { readSettingsFromUrl, writeSettingsToUrl } from './core/urlSettings';
import { WorldCamera } from './camera/WorldCamera';
import { World } from './world/World';
import { Lighting } from './world/Lighting';
import { Street } from './world/street';
import { HANG_BAC } from './world/hangBac';
import { Player } from './player/Player';
import { Joystick } from './ui/Joystick';
import { DraaiMelding, OsmAttributie } from './ui/Overlay';
import { TestPanel } from './ui/TestPanel';

export function App() {
  const target = useRef(new THREE.Vector3());
  const street = useMemo(() => new Street(HANG_BAC), []);
  const [settings, setSettings] = useState(readSettingsFromUrl);
  useEffect(() => writeSettingsToUrl(settings), [settings]);
  return (
    <>
      <Canvas dpr={[1, 2]} shadows>
        <Player street={street} target={target} />
        <WorldCamera target={target} />
        <Lighting nacht={settings.nacht} target={target} />
        <World def={HANG_BAC} settings={settings} />
      </Canvas>
      <Joystick />
      <TestPanel settings={settings} onChange={setSettings} />
      <OsmAttributie />
      <DraaiMelding />
    </>
  );
}
