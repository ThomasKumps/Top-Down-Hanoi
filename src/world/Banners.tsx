import { Text } from '@react-three/drei';
import { PALETTE } from '../core/palette';
import { SPANDOEK, SPANDOEK_TEKST, type Spandoek } from './jubilee';
import fontUrl from '../assets/BeVietnamPro-SemiBold.ttf?url';

/**
 * Spandoeken (6.1): een effen rood doek met de leesbare gele tekst in Be Vietnam Pro (1.8).
 * Licht naar de camera gekanteld, zoals een doek dat in de wind bolt; anders is het vanuit het
 * zuiden te plat om te lezen.
 */
export function Banners({ items }: { items: readonly Spandoek[] }) {
  return (
    <>
      {items.map((b, i) => (
        <group key={i} position={[b.x, b.y, b.z]} rotation={[-SPANDOEK.kantel, b.yaw, 0, 'YXZ']}>
          <mesh castShadow>
            <boxGeometry args={[b.lengte, b.hoogte, 0.04]} />
            <meshStandardMaterial color={PALETTE.jubileum.hoofd} roughness={0.7} />
          </mesh>
          <Text
            font={fontUrl}
            position={[0, 0, 0.03]}
            fontSize={b.hoogte * 0.48}
            maxWidth={b.lengte - 0.6}
            color={PALETTE.jubileum.accent}
            anchorX="center"
            anchorY="middle"
          >
            {SPANDOEK_TEKST}
          </Text>
        </group>
      ))}
    </>
  );
}
