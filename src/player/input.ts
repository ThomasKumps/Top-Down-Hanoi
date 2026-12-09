/**
 * Gedeelde invoer: virtuele joystick (telefoon) en pijltjestoetsen/WASD (computer).
 * Beweging in schermrichting: x = rechts (oost), y = omlaag (zuid). Lengte ≤ 1.
 */
export const joystick = { x: 0, y: 0 };

const keys = new Set<string>();

const KEYMAP: Record<string, [number, number]> = {
  ArrowUp: [0, -1], KeyW: [0, -1],
  ArrowDown: [0, 1], KeyS: [0, 1],
  ArrowLeft: [-1, 0], KeyA: [-1, 0],
  ArrowRight: [1, 0], KeyD: [1, 0],
};

export function attachKeyboard(): () => void {
  const down = (e: KeyboardEvent) => {
    if (e.code in KEYMAP) {
      keys.add(e.code);
      e.preventDefault();
    }
  };
  const up = (e: KeyboardEvent) => keys.delete(e.code);
  const blur = () => keys.clear();
  window.addEventListener('keydown', down);
  window.addEventListener('keyup', up);
  window.addEventListener('blur', blur);
  return () => {
    window.removeEventListener('keydown', down);
    window.removeEventListener('keyup', up);
    window.removeEventListener('blur', blur);
  };
}

export function moveVector(): [number, number] {
  let x = joystick.x;
  let y = joystick.y;
  for (const k of keys) {
    x += KEYMAP[k][0];
    y += KEYMAP[k][1];
  }
  const len = Math.hypot(x, y);
  return len > 1 ? [x / len, y / len] : [x, y];
}
