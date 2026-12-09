import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo } from 'react';
import { tuning } from '../core/tuning';
import type { Layout } from '../world/generate';
import { buildColliders } from '../world/collision';
import { cutUniforms } from '../world/cutaway';
import { attachKeyboard, moveVector, runHeld } from '../player/input';
import { game, focus } from './state';
import { stepWalk } from './sim';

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
  }, [layout]);

  useFrame((_, dtRaw) => {
    const dt = Math.min(dtRaw, 1 / 20);
    game.time += dt;
    const [mx, mz] = moveVector();
    stepWalk(game, { mx, mz, run: runHeld() }, dt, colliders, tuning);
    const f = focus(game);
    cutUniforms.uCutCenter.value.set(f.x, 1, f.z);
  }, -1);

  return null;
}
