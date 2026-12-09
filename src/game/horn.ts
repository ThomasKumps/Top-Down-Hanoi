/** Hoe ver de claxon reikt (m, voorstel). */
export const CLAXON_BEREIK = 9;

/** Korte tweetonige claxon met WebAudio (tijdelijk; echt geluid volgt uit 4.2). */
let ctx: AudioContext | null = null;

/** Gedeelde audiocontext (ook voor de trein). Null als er geen geluid kan. */
export function audio(): AudioContext | null {
  try {
    ctx ??= new AudioContext();
    if (ctx.state === 'suspended') void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

/** `toon` schuift de toonhoogte, `volume` 0–1 (andere scooters verder weg klinken zachter). */
export function playHorn(toon = 1, volume = 1) {
  try {
    ctx ??= new AudioContext();
    if (ctx.state === 'suspended') void ctx.resume();
    const t = ctx.currentTime;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(0.12 * volume + 0.0002, t + 0.02);
    gain.gain.setValueAtTime(0.12 * volume + 0.0002, t + 0.22);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.3);
    gain.connect(ctx.destination);
    for (const f of [415, 494]) {
      const o = ctx.createOscillator();
      o.type = 'square';
      o.frequency.value = f * toon;
      o.connect(gain);
      o.start(t);
      o.stop(t + 0.32);
    }
  } catch {
    /* geen geluid beschikbaar */
  }
}
