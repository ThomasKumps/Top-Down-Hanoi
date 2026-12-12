import { audio, uitgang } from '../game/horn';

/** Zacht tikje als een zin volledig staat (7.2); geen stemmen (1.9). */
export function tik() {
  const ctx = audio();
  if (!ctx) return;
  try {
    const t = ctx.currentTime;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.035, t + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.05);
    g.connect(uitgang(ctx));
    const o = ctx.createOscillator();
    o.type = 'sine';
    o.frequency.setValueAtTime(1900, t);
    o.frequency.exponentialRampToValueAtTime(1200, t + 0.05);
    o.connect(g);
    o.start(t);
    o.stop(t + 0.06);
  } catch {
    /* geen geluid */
  }
}
