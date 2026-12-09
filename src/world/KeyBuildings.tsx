import { Text } from '@react-three/drei';
import { PALETTE, STAD } from '../core/palette';
import { mix } from '../core/color';
import type { Street } from './street';
import { parcelFrame, GEVEL } from './facades';
import type { KeyBuilding } from './keyBuildings';
import fontUrl from '../assets/BeVietnamPro-SemiBold.ttf?url';

const H = GEVEL.verdiepingHoogte;

/** Materiaal dat 's nachts licht geeft (onbelicht) en overdag gewoon belicht is. */
function Mat({ color, lit }: { color: string; lit?: boolean }) {
  return lit ? <meshBasicMaterial color={color} /> : <meshStandardMaterial color={color} roughness={0.85} />;
}

function Box({ p, s, color, lit }: { p: [number, number, number]; s: [number, number, number]; color: string; lit?: boolean }) {
  return (
    <mesh position={p} castShadow receiveShadow>
      <boxGeometry args={s} />
      <Mat color={color} lit={lit} />
    </mesh>
  );
}

/** De zilverwinkel van Bà Hạnh: kleurwereld oude garde (zilver, wierookrood, donker hout). */
function Zilverwinkel({ street, k, nacht }: { street: Street; k: KeyBuilding; nacht: boolean }) {
  const f = parcelFrame(street, k);
  const w = k.width - 0.08;
  const h = k.floors * H;
  const og = PALETTE.oudeGarde;
  const gevel = mix(STAD.gevelBasis, og.hoofd, 0.55);
  const binnen = nacht ? mix(PALETTE.familie.hoofd, og.accent, 0.25) : mix(og.basis, STAD.opening, 0.3);
  return (
    <group position={[f.x, 0, f.z]} rotation-y={f.yaw}>
      {/* Volume en dak */}
      <Box p={[0, h / 2, -k.depth / 2]} s={[w, h, k.depth]} color={gevel} />
      <Box p={[0, h + 0.06, -k.depth / 2]} s={[w - 0.15, 0.12, k.depth - 0.15]} color={STAD.dak} />
      {/* Gelijkvloers: donker houten pui met open winkel */}
      <Box p={[0, 1.4, 0.04]} s={[w, 2.8, 0.1]} color={og.basis} />
      <Box p={[0, 1.25, 0.1]} s={[w - 0.8, 2.3, 0.04]} color={binnen} lit={nacht} />
      {/* Vitrines met zilverwerk */}
      {[-1, 1].map((side) => (
        <group key={side} position={[side * (w / 2 - 1.1), 0, 0.55]}>
          <Box p={[0, 0.45, 0]} s={[1.5, 0.9, 0.7]} color={og.basis} />
          <Box p={[0, 1.0, 0]} s={[1.4, 0.2, 0.6]} color={mix(og.hoofd, PALETTE.westerlingen.hoofd, 0.4)} lit={nacht} />
          {[-0.45, -0.15, 0.15, 0.45].map((x) => (
            <mesh key={x} position={[x, 1.16, 0]}>
              <sphereGeometry args={[0.07, 10, 8]} />
              <meshStandardMaterial color={og.hoofd} metalness={0.9} roughness={0.25} />
            </mesh>
          ))}
        </group>
      ))}
      {/* Altaartje met wierook: 's nachts een warme gloed */}
      <Box p={[0, 2.3, 0.2]} s={[0.6, 0.35, 0.3]} color={og.accent} />
      <mesh position={[0, 2.6, 0.25]}>
        <sphereGeometry args={[0.09, 10, 8]} />
        <Mat color={PALETTE.familie.hoofd} lit={nacht} />
      </mesh>
      {/* Hoofdbord met leesbare tekst */}
      <Box p={[0, 3.55, 0.16]} s={[w - 0.1, 0.95, 0.14]} color={og.accent} lit={nacht} />
      <Text font={fontUrl} position={[0, 3.55, 0.25]} fontSize={0.62} color={og.hoofd} anchorX="center" anchorY="middle" letterSpacing={0.06}>
        {k.bord}
      </Text>
      {/* Verticaal bord */}
      <group position={[w / 2 - 0.25, 5.6, 0.55]}>
        <Box p={[0, 0, 0]} s={[0.14, 2.6, 0.8]} color={og.accent} lit={nacht} />
        {[...k.bordVerticaal].map((ch, i) => (
          <Text key={i} font={fontUrl} position={[0.08, 0.8 - i * 0.78, 0]} rotation-y={Math.PI / 2} fontSize={0.62} color={og.hoofd} anchorX="center" anchorY="middle">
            {ch}
          </Text>
        ))}
      </group>
      {/* Bovenverdiepingen: houten luiken en een balkon met wierookrode lampion */}
      {Array.from({ length: k.floors - 1 }, (_, i) => {
        const y0 = (i + 1) * H;
        return (
          <group key={i}>
            <Box p={[0, y0 + 1.5, 0.03]} s={[w * 0.45, 1.8, 0.05]} color={STAD.raam} />
            <Box p={[-w * 0.225 - 0.22, y0 + 1.5, 0.07]} s={[0.4, 1.9, 0.06]} color={og.basis} />
            <Box p={[w * 0.225 + 0.22, y0 + 1.5, 0.07]} s={[0.4, 1.9, 0.06]} color={og.basis} />
            {i === 1 && (
              <>
                <Box p={[0, y0 + 0.75, 0.45]} s={[w - 0.4, 0.2, 0.9]} color={og.basis} />
                <Box p={[0, y0 + 1.3, 0.88]} s={[w - 0.4, 0.9, 0.05]} color={og.basis} />
                <mesh position={[-w / 2 + 0.6, y0 + 2.4, 0.7]}>
                  <sphereGeometry args={[0.25, 12, 10]} />
                  <Mat color={og.accent} lit={nacht} />
                </mesh>
              </>
            )}
          </group>
        );
      })}
      {nacht && <pointLight position={[0, 2, 1.5]} intensity={6} distance={7} color={PALETTE.familie.hoofd} />}
    </group>
  );
}

export function KeyBuildings({ street, keys, nacht }: { street: Street; keys: readonly KeyBuilding[]; nacht: boolean }) {
  return (
    <>
      {keys.map((k) => (k.id === 'zilverwinkel' ? <Zilverwinkel key={k.id} street={street} k={k} nacht={nacht} /> : null))}
    </>
  );
}
