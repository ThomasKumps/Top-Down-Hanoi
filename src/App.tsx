import { Canvas } from '@react-three/fiber';
import { useEffect, useMemo, useState } from 'react';
import { readSettingsFromUrl, writeSettingsToUrl } from './core/urlSettings';
import { WorldCamera } from './camera/WorldCamera';
import { World } from './world/World';
import { Lighting } from './world/Lighting';
import { jubileumNiveau } from './world/jubilee';
import { DPR, useKwaliteit } from './core/quality';
import { uur } from './game/clock';
import { lampenStap, lichtOp } from './world/sky';
import { generateLayout } from './world/generate';
import { HANG_BAC } from './world/hangBac';
import { SPOORSTEEG } from './world/spoorsteeg';
import { HO_GUOM } from './world/hoGuom';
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
import { Personen } from './npc/Personen';
import { Joystick } from './ui/Joystick';
import { Controls } from './ui/Controls';
import { DraaiMelding, OsmAttributie } from './ui/Overlay';
import { TestPanel } from './ui/TestPanel';
import { Hud } from './ui/Hud';
import { Kegels } from './npc/Kegels';
import { Agenten } from './npc/Agenten';
import { MaandScherm } from './ui/MaandScherm';
import { Titel } from './ui/Titel';
import { Opening } from './ui/Opening';
import { Menigte } from './opening/Menigte';
import { Omkoop } from './opening/Omkoop';
import { Hulp } from './ui/Hulp';
import { huidigeBeat, inOpening } from './opening/openingModus';
import { Bewaard } from './ui/Bewaard';
import { SprongLabel } from './ui/SprongMenu';
import { Notebook } from './ui/Notebook';
import { EdgeArrow, TargetMarker } from './player/TargetMarker';
import { useGameValue } from './ui/useGameValue';
import { Dialoog } from './ui/Dialoog';
import { TafelLaag } from './ui/TafelLaag';
import { Tafelbeeld } from './tafel/Tafelbeeld';
import { useTafel } from './tafel/tafel';
import { useDialoog, zetJubileumBron } from './dialog/dialoog';

export function App() {
  const [settings, setSettings] = useState(readSettingsFromUrl);
  useEffect(() => writeSettingsToUrl(settings), [settings]);
  const def = settings.plek === 'spoorsteeg' ? SPOORSTEEG : settings.plek === 'meer' ? HO_GUOM : HANG_BAC;
  const layout = useMemo(() => generateLayout(def, settings.seed), [def, settings.seed]);
  // Dag of nacht volgt de klok, tenzij vast gezet in het testpaneel
  // Lampen, ramen en borden gaan bij valavond een voor een aan (6.1), in stappen van 0,1
  const klokLampen = useGameValue((g) => lampenStap(lichtOp(uur(g.clock)).lampen));
  const lampen = settings.tijd === 'klok' ? klokLampen : settings.tijd === 'nacht' ? 1 : 0;
  const nacht = lampen >= 0.5;
  const maand = useGameValue((g) => g.clock.maand);
  // Versiering volgt de maand, tenzij vast gezet in het testpaneel (6.4 punt 7)
  const wereld = useMemo(
    () => ({ ...settings, nacht, lampen, maand, jubileum: jubileumNiveau(settings, maand) }),
    [settings, nacht, lampen, maand],
  );
  const kwaliteit = useKwaliteit();
  // De koude opening (15.1): de menigte aan het meer
  const [opening] = useState(() => inOpening());
  const [stroom] = useState(() => inOpening() && huidigeBeat()?.id === 2 && settings.plek === 'hangBac');
  const [koud] = useState(() => inOpening() && huidigeBeat()?.id === 0 && settings.plek === 'meer');
  useEffect(() => zetJubileumBron(() => wereld.jubileum), [wereld.jubileum]);
  // Tijdens een gesprek doet de joystick niets (7.1): joystick en knoppen verdwijnen
  const tafel = useTafel().open;
  const praat = useDialoog().actief || tafel;
  // Filmische beelden (de koude opening, het slotbeeld na het kantoor): geen joystick of knoppen
  const [film] = useState(() => inOpening() && (huidigeBeat()?.id === 0 || huidigeBeat()?.id === 5));
  const bediening = !praat && !film;
  return (
    <>
      <Canvas dpr={DPR[kwaliteit]} shadows>
        <Game layout={layout} />
        <WorldCamera />
        <Lighting tijd={settings.tijd} />
        <World layout={layout} settings={wereld} kwaliteit={kwaliteit} />
        <Duc />
        <Scooter />
        <HornRing />
        <Pedestrians />
        <Traffic nacht={nacht} />
        <Bubbles />
        <Owners />
        <Crowds />
        <Personen layout={layout} />
        <Agenten layout={layout} />
        <Kegels layout={layout} />
        {def.soort === 'spoor' && <Train street={layout.street} nacht={nacht} />}
        {koud && <Menigte layout={layout} />}
        {stroom && <Omkoop layout={layout} />}
        <TargetMarker />
        <Tafelbeeld />
      </Canvas>
      {bediening && <Joystick />}
      {bediening && <Controls />}
      {bediening && <Hulp />}
      <TafelLaag />
      <Dialoog />
      {!tafel && !opening && <Hud />}
      {!tafel && !koud && <EdgeArrow />}
      <MaandScherm />
      <Titel plek={layout.street.def.id} />
      <Notebook layout={layout} />
      <Bewaard />
      <SprongLabel />
      <Opening />
      <TestPanel settings={settings} onChange={setSettings} layout={layout} />
      <OsmAttributie />
      <DraaiMelding />
    </>
  );
}
