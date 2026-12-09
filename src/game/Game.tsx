import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import { tuning } from '../core/tuning';
import type { Layout } from '../world/generate';
import { buildColliders } from '../world/collision';
import { cutUniforms } from '../world/cutaway';
import { attachKeyboard, consume, moveVector, runHeld } from '../player/input';
import { game, focus } from './state';
import { stepMount, stepScooter, stepWalk } from './sim';
import { playHorn } from './horn';
import { createRng } from '../core/rng';
import { crowdNear, hornBlast, spawnPedestrians, stepPedestrians } from '../npc/pedestrians';
import { npc } from '../npc/store';
import { DUC_STRAAL } from './sim';
import { SCOOTER_STRAAL } from '../vehicle/scooterModel';

/** Startplek: op de rijweg bij de noordelijke stoep, net voor de zilverwinkel. */
export const START_S = 106;

/**
 * De spellus: verwerkt invoer en simulatie vóór alles getekend wordt (prioriteit −1),
 * zodat camera en figuren dezelfde toestand zien.
 */
export function Game({ layout }: { layout: Layout }) {
  const colliders = useMemo(() => buildColliders(layout), [layout]);
  const npcRng = useRef(createRng(1));

  useEffect(() => attachKeyboard(), []);

  useEffect(() => {
    const [x, z] = layout.street.pointAt(START_S, 1.5);
    game.duc.x = x;
    game.duc.z = z;
    game.duc.yaw = Math.PI / 2; // kijkt naar het oosten
    game.mode = 'lopen';
    npc.peds = spawnPedestrians(layout, layout.seed);
    npcRng.current = createRng(layout.seed).fork('voetgangers:gedrag');
    game.helm = 0;
    // Đứcs eigen scooter staat vlak naast hem op de rijweg, met de neus naar het oosten.
    const [sx, sz] = layout.street.pointAt(START_S - 1.4, 2.3);
    Object.assign(game.scooter, { x: sx, z: sz, yaw: Math.PI / 2 - 0.15, speed: 0, lean: 0, wobble: 0 });
  }, [layout]);

  useFrame((_, dtRaw) => {
    const dt = Math.min(dtRaw, 1 / 20);
    game.time += dt;
    const [mx, mz] = moveVector();
    const rijden = game.mode === 'rijden';
    const f0 = focus(game);
    const yaw = rijden ? game.scooter.yaw : game.duc.yaw;
    const speler = { x: f0.x, z: f0.z, fx: Math.sin(yaw), fz: Math.cos(yaw), straal: rijden ? SCOOTER_STRAAL : DUC_STRAAL };
    game.hornAge += dt;
    if (consume('horn')) {
      game.hornAge = 0;
      playHorn();
      hornBlast(npc.peds, layout, speler);
    }
    stepMount(game, consume('action'), dt, colliders);
    const druk = crowdNear(npc.peds, f0.x, f0.z, rijden ? 1.3 : 0.75);
    if (game.mode === 'rijden') stepScooter(game, { mx, mz, run: false, brake: runHeld() }, dt, colliders, tuning, druk);
    else stepWalk(game, { mx, mz, run: runHeld() }, dt, colliders, tuning, druk);
    const f = focus(game);
    speler.x = f.x;
    speler.z = f.z;
    stepPedestrians(npc.peds, dt, layout, colliders, npcRng.current, speler);
    cutUniforms.uCutCenter.value.set(f.x, 0.9, f.z);
    cutUniforms.uCutRadius.value = tuning.doorkijkStraal;
  }, -1);

  return null;
}
