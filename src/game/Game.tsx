import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo } from 'react';
import { tuning } from '../core/tuning';
import type { Layout } from '../world/generate';
import { buildColliders } from '../world/collision';
import { cutUniforms } from '../world/cutaway';
import { attachKeyboard, consume, moveVector, runHeld } from '../player/input';
import { game, focus } from './state';
import { stepMount, stepScooter, stepWalk } from './sim';
import { playHorn } from './horn';

/** Startplek: op de rijweg bij de noordelijke stoep, net voor de zilverwinkel. */
export const START_S = 106;

/**
 * De spellus: verwerkt invoer en simulatie vóór alles getekend wordt (prioriteit −1),
 * zodat camera en figuren dezelfde toestand zien.
 */
export function Game({ layout }: { layout: Layout }) {
  const colliders = useMemo(() => buildColliders(layout), [layout]);

  useEffect(() => attachKeyboard(), []);

  useEffect(() => {
    const [x, z] = layout.street.pointAt(START_S, 1.5);
    game.duc.x = x;
    game.duc.z = z;
    game.duc.yaw = Math.PI / 2; // kijkt naar het oosten
    game.mode = 'lopen';
    game.helm = 0;
    // Đứcs eigen scooter staat vlak naast hem op de rijweg, met de neus naar het oosten.
    const [sx, sz] = layout.street.pointAt(START_S - 1.4, 2.3);
    Object.assign(game.scooter, { x: sx, z: sz, yaw: Math.PI / 2 - 0.15, speed: 0, lean: 0, wobble: 0 });
  }, [layout]);

  useFrame((_, dtRaw) => {
    const dt = Math.min(dtRaw, 1 / 20);
    game.time += dt;
    const [mx, mz] = moveVector();
    game.hornAge += dt;
    if (consume('horn')) {
      game.hornAge = 0;
      playHorn();
    }
    stepMount(game, consume('action'), dt, colliders);
    if (game.mode === 'rijden') stepScooter(game, { mx, mz, run: false, brake: runHeld() }, dt, colliders, tuning);
    else stepWalk(game, { mx, mz, run: runHeld() }, dt, colliders, tuning);
    const f = focus(game);
    cutUniforms.uCutCenter.value.set(f.x, 0.9, f.z);
    cutUniforms.uCutRadius.value = tuning.doorkijkStraal;
  }, -1);

  return null;
}
