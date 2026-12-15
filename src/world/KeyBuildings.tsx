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
    </group>
  );
}

/**
 * Het familiehuis aan het spoor (3.1): smal buisvormig huis. Beneden de bia hơi van Thanh met een
 * vat, glazen en gestapelde krukjes onder een kaal peertje; boven verbleekt blauwe luiken en een
 * roestig balkon met wasgoed. Kleurwereld familie: bia hơi-geel, verbleekt blauw, roest.
 */
function Familiehuis({ street, k, nacht }: { street: Street; k: KeyBuilding; nacht: boolean }) {
  const f = parcelFrame(street, k);
  const w = k.width - 0.08;
  const h = k.floors * H;
  const fam = PALETTE.familie;
  const gevel = mix(STAD.gevelBasis, fam.hoofd, 0.3);
  const binnen = nacht ? mix(fam.hoofd, fam.basis, 0.45) : mix(STAD.opening, fam.basis, 0.25);
  const peertje = mix(fam.hoofd, PALETTE.westerlingen.hoofd, 0.35);
  return (
    <group position={[f.x, 0, f.z]} rotation-y={f.yaw}>
      {/* Volume en dak met watertank */}
      <Box p={[0, h / 2, -k.depth / 2]} s={[w, h, k.depth]} color={gevel} />
      <Box p={[0, h + 0.06, -k.depth / 2]} s={[w - 0.15, 0.12, k.depth - 0.15]} color={STAD.dak} />
      <mesh position={[w / 2 - 0.8, h + 0.65, -1.5]} castShadow>
        <cylinderGeometry args={[0.45, 0.45, 1.1, 14]} />
        <meshStandardMaterial color={STAD.tank} />
      </mesh>
      {/* Gelijkvloers: open bia hơi, rolluik half opgetrokken */}
      <Box p={[0, 1.1, 0.02]} s={[w, 2.2, 0.06]} color={binnen} lit={nacht} />
      <Box p={[0, 2.18, 0.06]} s={[w, 0.12, 0.12]} color={mix(fam.basis, STAD.rolluik, 0.4)} />
      {/* Toog met het biervat en glazen */}
      <Box p={[-w / 2 + 0.75, 0.5, 0.35]} s={[1.3, 1.0, 0.55]} color={fam.accent} />
      <mesh position={[-w / 2 + 0.55, 1.35, 0.35]} castShadow>
        <cylinderGeometry args={[0.3, 0.3, 0.7, 14]} />
        <meshStandardMaterial color={fam.basis} roughness={0.5} />
      </mesh>
      {[0, 1, 2].map((i) => (
        <mesh key={i} position={[-w / 2 + 1.05 + (i % 2) * 0.13, 1.08 + Math.floor(i / 2) * 0.16, 0.35]}>
          <cylinderGeometry args={[0.05, 0.045, 0.15, 8]} />
          <meshStandardMaterial color={fam.hoofd} transparent opacity={0.85} />
        </mesh>
      ))}
      {/* Gestapelde krukjes binnen, tegen de muur */}
      {[0, 1, 2, 3].map((i) => (
        <mesh key={i} position={[w / 2 - 0.5, 0.15 + i * 0.09, 0.25]}>
          <cylinderGeometry args={[0.15, 0.13, 0.3, 10]} />
          <meshStandardMaterial color={STAD.kruk[i % 2]} />
        </mesh>
      ))}
      {/* Het kale peertje aan een draad: warm en zwak (1.3) */}
      <Box p={[0.2, 1.95, 0.45]} s={[0.02, 0.4, 0.02]} color={STAD.draad} />
      <mesh position={[0.2, 1.7, 0.45]}>
        <sphereGeometry args={[0.09, 10, 8]} />
        <Mat color={peertje} lit={nacht} />
      </mesh>
      {/* Bord met leesbare tekst: verbleekt blauw, gele letters; laag genoeg om onder het balkon uit te komen */}
      <Box p={[0, 2.6, 0.14]} s={[w - 0.2, 0.7, 0.12]} color={fam.accent} lit={nacht} />
      <Text font={fontUrl} position={[0, 2.6, 0.22]} fontSize={0.56} color={fam.hoofd} anchorX="center" anchorY="middle" letterSpacing={0.05}>
        {k.bord}
      </Text>
      <group position={[w / 2 - 0.25, 5.3, 0.5]}>
        <Box p={[0, 0, 0]} s={[0.12, 2.1, 0.7]} color={fam.hoofd} lit={nacht} />
        {[...k.bordVerticaal].map((ch, i) => (
          <Text key={i} font={fontUrl} position={[0.07, 0.65 - i * 0.65, 0]} rotation-y={Math.PI / 2} fontSize={0.52} color={fam.basis} anchorX="center" anchorY="middle">
            {ch}
          </Text>
        ))}
      </group>
      {/* Bovenverdiepingen: verbleekt blauwe luiken, roestig balkon met wasgoed en planten */}
      {Array.from({ length: k.floors - 1 }, (_, i) => {
        const y0 = (i + 1) * H;
        return (
          <group key={i}>
            <Box p={[0, y0 + 1.5, 0.03]} s={[w * 0.42, 1.7, 0.05]} color={nacht && i === 0 ? STAD.raamLicht : STAD.raam} lit={nacht && i === 0} />
            <Box p={[-w * 0.21 - 0.24, y0 + 1.5, 0.07]} s={[0.44, 1.8, 0.06]} color={fam.accent} />
            <Box p={[w * 0.21 + 0.24, y0 + 1.5, 0.07]} s={[0.44, 1.8, 0.06]} color={fam.accent} />
            {i === 0 && (
              <>
                <Box p={[0, y0 + 0.7, 0.35]} s={[w - 0.3, 0.12, 0.7]} color={STAD.balkon} />
                {[-1.6, -0.8, 0, 0.8, 1.6].map((x) => (
                  <Box key={x} p={[x * (w / 4.2), y0 + 1.15, 0.68]} s={[0.04, 0.8, 0.04]} color={fam.basis} />
                ))}
                <Box p={[0, y0 + 1.55, 0.68]} s={[w - 0.3, 0.05, 0.05]} color={fam.basis} />
                {/* Wasgoed aan de reling */}
                {[fam.accent, PALETTE.westerlingen.hoofd, fam.hoofd].map((c, j) => (
                  <Box key={j} p={[-0.9 + j * 0.7, y0 + 1.15, 0.72]} s={[0.5, 0.6, 0.03]} color={c} />
                ))}
                <mesh position={[w / 2 - 0.45, y0 + 1.0, 0.45]}>
                  <sphereGeometry args={[0.28, 10, 8]} />
                  <meshStandardMaterial color={STAD.plant} />
                </mesh>
              </>
            )}
          </group>
        );
      })}
      {/* 's Nachts geeft het peertje een zwak, warm licht: zie sleutelLichten (glow.ts) */}
    </group>
  );
}

/**
 * De apotheek achter de markt (17.1): smal, tl-wit, een glazen toonbank vol doosjes, een groen kruis
 * uit dozen boven de deur. Kleurwereld ziekenhuis: tl-groen, vergeeld wit, grijs.
 */
function Apotheek({ street, k, nacht }: { street: Street; k: KeyBuilding; nacht: boolean }) {
  const f = parcelFrame(street, k);
  const w = k.width - 0.08;
  const h = k.floors * H;
  const zh = PALETTE.ziekenhuis;
  const gevel = mix(STAD.gevelBasis, zh.accent, 0.5);
  const tl = mix(zh.accent, PALETTE.westerlingen.hoofd, 0.5);
  const binnen = nacht ? tl : mix(zh.accent, STAD.opening, 0.35);
  const kruis = PALETTE.westerlingen.basis;
  const doosjes = [zh.hoofd, PALETTE.westerlingen.hoofd, PALETTE.familie.accent, zh.accent, PALETTE.oudeGarde.accent];
  return (
    <group position={[f.x, 0, f.z]} rotation-y={f.yaw}>
      <Box p={[0, h / 2, -k.depth / 2]} s={[w, h, k.depth]} color={gevel} />
      <Box p={[0, h + 0.06, -k.depth / 2]} s={[w - 0.15, 0.12, k.depth - 0.15]} color={STAD.dak} />
      {/* Open pui met tl-licht en schappen vol doosjes */}
      <Box p={[0, 1.3, 0.02]} s={[w - 0.3, 2.6, 0.06]} color={binnen} lit={nacht} />
      {[0.7, 1.25, 1.8, 2.3].map((y, i) =>
        Array.from({ length: 6 }, (_, j) => (
          <Box key={`${i}-${j}`} p={[-w / 2 + 0.5 + j * ((w - 1) / 5), y, 0.08]} s={[0.4, 0.3, 0.06]} color={doosjes[(i * 2 + j) % doosjes.length]} />
        )),
      )}
      {/* Twee tl-buizen onder het plafond */}
      {[-0.7, 0.7].map((x) => (
        <Box key={x} p={[x, 2.55, 0.3]} s={[1.2, 0.06, 0.06]} color={tl} lit={nacht} />
      ))}
      {/* Glazen toonbank op de drempel */}
      <Box p={[0, 0.45, 0.6]} s={[w - 0.9, 0.9, 0.5]} color={mix(zh.basis, STAD.opening, 0.3)} />
      <Box p={[0, 0.95, 0.6]} s={[w - 0.9, 0.1, 0.52]} color={mix(zh.accent, PALETTE.familie.accent, 0.3)} lit={nacht} />
      {/* Hoofdbord en het groene kruis */}
      <Box p={[0, 3.2, 0.14]} s={[w - 0.1, 0.8, 0.12]} color={zh.hoofd} lit={nacht} />
      <Text font={fontUrl} position={[0, 3.2, 0.22]} fontSize={0.5} color={kruis} anchorX="center" anchorY="middle" letterSpacing={0.05}>
        {k.bord}
      </Text>
      <group position={[w / 2 - 0.35, 4.5, 0.6]}>
        <Box p={[0, 0, 0]} s={[0.9, 0.3, 0.12]} color={kruis} lit={nacht} />
        <Box p={[0, 0, 0]} s={[0.3, 0.9, 0.12]} color={kruis} lit={nacht} />
      </group>
      <group position={[-w / 2 + 0.25, 5.6, 0.55]}>
        <Box p={[0, 0, 0]} s={[0.14, 2.9, 0.8]} color={zh.accent} lit={nacht} />
        {[...k.bordVerticaal].map((ch, i) => (
          <Text key={i} font={fontUrl} position={[0.08, 1.05 - i * 0.55, 0]} rotation-y={Math.PI / 2} fontSize={0.48} color={kruis} anchorX="center" anchorY="middle">
            {ch}
          </Text>
        ))}
      </group>
      {/* Bovenverdiepingen: gewone ramen met traliewerk */}
      {Array.from({ length: k.floors - 1 }, (_, i) => {
        const y0 = (i + 1) * H;
        return (
          <group key={i}>
            <Box p={[0, y0 + 1.5, 0.03]} s={[w * 0.5, 1.6, 0.05]} color={nacht && i === 1 ? STAD.raamLicht : STAD.raam} lit={nacht && i === 1} />
            {[-1, 0, 1].map((j) => (
              <Box key={j} p={[j * w * 0.17, y0 + 1.5, 0.1]} s={[0.04, 1.7, 0.04]} color={STAD.reling} />
            ))}
          </group>
        );
      })}
    </group>
  );
}

export function KeyBuildings({ street, keys, nacht }: { street: Street; keys: readonly KeyBuilding[]; nacht: boolean }) {
  return (
    <>
      {keys.map((k) =>
        k.id === 'zilverwinkel' ? (
          <Zilverwinkel key={k.id} street={street} k={k} nacht={nacht} />
        ) : k.id === 'apotheek' ? (
          <Apotheek key={k.id} street={street} k={k} nacht={nacht} />
        ) : k.id === 'familiehuis' ? (
          <Familiehuis key={k.id} street={street} k={k} nacht={nacht} />
        ) : null,
      )}
    </>
  );
}
