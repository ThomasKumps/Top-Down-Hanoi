import { useEffect, useState } from 'react';
import { game, type GameState } from '../game/state';

/** Leest een waarde uit de spelstatus en tekent opnieuw als ze verandert. */
export function useGameValue<T>(pick: (g: GameState) => T): T {
  const [v, setV] = useState(() => pick(game));
  useEffect(() => {
    let raf = 0;
    const tick = () => {
      setV(pick(game));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return v;
}
