import { useFrame } from '@react-three/fiber';
import { useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { mix } from '../core/color';
import { speelKnal } from '../tafel/klanken';
import { PALETTE } from '../core/palette';
import { createRng } from '../core/rng';
import { focus, game } from '../game/state';

// Voorstel
const BUIEN = 3; // zoveel pijlen tegelijk in de lucht
const VONKEN = 40; // vonken per pijl
const DUUR = 1.9; // s
const PAUZE: [number, number] = [0.6, 2.4]; // s tussen twee pijlen per slot
const KLEUREN = [PALETTE.jubileum.hoofd, PALETTE.jubileum.accent, mix(PALETTE.jubileum.accent, PALETTE.westerlingen.hoofd, 0.6)];

type Pijl = { t: number; x: number; y: number; z: number; r: number; c: number };

/**
 * Vuurwerk (6.1, niveau 5): 's nachts barsten pijlen open boven de straat. Bollen die uitwaaieren,
 * zakken en uitdoven; één InstancedMesh, optellend licht, zonder echte lichtbronnen.
 */
export function Fireworks({ seed, aan }: { seed: number; aan: boolean }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  const rng = useMemo(() => createRng(seed).fork('vuurwerk'), [seed]);
  const richting = useMemo(() => {
    const r = createRng(seed).fork('vuurwerk-vonken');
    return Array.from({ length: VONKEN }, () => {
      const u = r.range(-1, 1), a = r.range(0, Math.PI * 2), s = Math.sqrt(1 - u * u);
      return new THREE.Vector3(s * Math.cos(a), u, s * Math.sin(a)).multiplyScalar(r.range(0.75, 1));
    });
  }, [seed]);
  const pijlen = useRef<Pijl[]>(Array.from({ length: BUIEN }, (_, i) => ({ t: -i * 0.9, x: 0, y: 0, z: 0, r: 0, c: 0 })));
  const mat = useMemo(
    () => new THREE.MeshBasicMaterial({ transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }),
    [],
  );
  useLayoutEffect(() => () => mat.dispose(), [mat]);
  const geo = useMemo(() => new THREE.SphereGeometry(1, 6, 4), []);
  useFrame((_, dt) => {
    const mesh = ref.current;
    if (!mesh) return;
    mesh.visible = aan && game.weer.regen < 0.3;
    if (!mesh.visible) return;
    const f = focus(game);
    const m = new THREE.Matrix4(), c = new THREE.Color(), p = new THREE.Vector3();
    let n = 0;
    for (const pl of pijlen.current) {
      pl.t += dt;
      if (pl.t > DUUR) {
        // Nieuwe pijl, ergens boven de straat in beeld
        pl.t = -rng.range(...PAUZE);
        pl.x = f.x + rng.range(-12, 12);
        // In een filmisch beeld (de koude opening, 15.1) lager en verder naar het noorden, zodat ze in beeld blijven
        const laag = !!game.cine;
        pl.y = laag ? rng.range(4.5, 6.5) : rng.range(8.5, 11);
        pl.z = f.z + (laag ? rng.range(-6, -2) : rng.range(-3, 1));
        pl.r = rng.range(2.4, 3.6);
        pl.c = Math.floor(rng.next() * KLEUREN.length);
      }
      if (pl.t < 0) continue;
      // Het openbarsten: een knal (tijdelijke klank, 1.9)
      if (pl.t - dt < 0) speelKnal(pl.r / 3.6);
      const u = pl.t / DUUR;
      const uit = 1 - Math.pow(1 - Math.min(1, u * 1.6), 3); // snel open, dan langzaam
      const zak = 1.2 * u * u;
      const grootte = 0.13 * (1 - u) + 0.02;
      c.set(KLEUREN[pl.c]).multiplyScalar(1 - u * 0.7);
      for (const d of richting) {
        p.set(pl.x + d.x * pl.r * uit, pl.y + d.y * pl.r * uit - zak, pl.z + d.z * pl.r * uit);
        m.makeScale(grootte, grootte, grootte).setPosition(p);
        mesh.setMatrixAt(n, m);
        mesh.setColorAt(n, c);
        n++;
      }
    }
    mesh.count = n;
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  });
  return (
    <instancedMesh
      ref={(el) => {
        ref.current = el;
        if (el && !el.instanceColor) el.setColorAt(0, new THREE.Color(1, 1, 1));
      }}
      args={[geo, mat, BUIEN * VONKEN]}
      frustumCulled={false}
      renderOrder={4}
    />
  );
}
