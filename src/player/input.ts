/**
 * Gedeelde invoer (4.1, bediening). Telefoon: joystick links, knoppen rechts.
 * Computer: pijltjes/WASD, E (actie), Shift (rennen of remmen), spatie (claxon).
 * Beweging in schermrichting: x = rechts (oost), y = omlaag (zuid). Lengte ≤ 1.
 */
export const joystick = { x: 0, y: 0 };

/** Knoppen op het scherm schrijven hierin; het toetsenbord ook. */
export const buttons = {
  /** Rennen (te voet) of remmen (op de scooter), zolang ingedrukt. */
  run: false,
  /** Eén keer gedrukt, nog niet verwerkt. */
  action: false,
  /** De actieknop is ingedrukt (vasthouden, bv. de overdracht: 10.4). */
  actionHeld: false,
  horn: false,
};

const keys = new Set<string>();

const KEYMAP: Record<string, [number, number]> = {
  ArrowUp: [0, -1], KeyW: [0, -1],
  ArrowDown: [0, 1], KeyS: [0, 1],
  ArrowLeft: [-1, 0], KeyA: [-1, 0],
  ArrowRight: [1, 0], KeyD: [1, 0],
};

function typing(e: KeyboardEvent) {
  const t = e.target as HTMLElement | null;
  return !!t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA');
}

export function attachKeyboard(): () => void {
  const down = (e: KeyboardEvent) => {
    if (typing(e)) return;
    if (e.code in KEYMAP) {
      keys.add(e.code);
      e.preventDefault();
    } else if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') {
      keys.add('Shift');
    } else if (e.code === 'KeyE' && !e.repeat) {
      buttons.action = true;
      buttons.actionHeld = true;
    } else if (e.code === 'Space') {
      e.preventDefault();
      if (!e.repeat) buttons.horn = true;
    }
  };
  const up = (e: KeyboardEvent) => {
    keys.delete(e.code);
    if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') keys.delete('Shift');
    if (e.code === 'KeyE') buttons.actionHeld = false;
  };
  const blur = () => {
    keys.clear();
    buttons.actionHeld = false;
  };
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
    const m = KEYMAP[k];
    if (m) {
      x += m[0];
      y += m[1];
    }
  }
  const len = Math.hypot(x, y);
  return len > 1 ? [x / len, y / len] : [x, y];
}

export function runHeld(): boolean {
  return buttons.run || keys.has('Shift');
}

/** Lees een eenmalige druk en wis hem. */
export function consume(b: 'action' | 'horn'): boolean {
  const v = buttons[b];
  buttons[b] = false;
  return v;
}
