import { opVolume, volumeNu } from '../core/volume';
/** Hoe ver de claxon reikt (m, voorstel). */
export const CLAXON_BEREIK = 9;

/** Korte tweetonige claxon met WebAudio (tijdelijk; echt geluid volgt uit 4.2). */
let ctx: AudioContext | null = null;

/**
 * Geluid vrijgeven op iPhone (Safari): een audiocontext speelt pas als hij binnen een tik of
 * toetsdruk gestart (resume) is; daarom bij elke tik nog eens, ook na een onderbreking (oproep,
 * app op de achtergrond: toestand 'interrupted'). En `audioSession.type = 'playback'` laat het
 * geluid ook klinken als de stil-schakelaar aan staat (Safari 16.4+). Geeft een opruimfunctie.
 */
export function geluidVrijgeven(): () => void {
  const sessie = (navigator as Navigator & { audioSession?: { type: string } }).audioSession;
  if (sessie) {
    try {
      sessie.type = 'playback';
    } catch {
      /* niet ondersteund */
    }
  }
  const tik = () => {
    const a = audio();
    if (!a || a.state === 'running') return;
    // Een stil buffertje binnen de tik ontgrendelt oudere Safari-versies
    const b = a.createBufferSource();
    b.buffer = a.createBuffer(1, 1, 22050);
    b.connect(a.destination);
    b.start();
  };
  const soorten = ['pointerdown', 'touchend', 'keydown'] as const;
  for (const s of soorten) window.addEventListener(s, tik, { capture: true, passive: true });
  return () => {
    for (const s of soorten) window.removeEventListener(s, tik, { capture: true });
  };
}

/** Gedeelde audiocontext (ook voor de trein). Null als er geen geluid kan. */
export function audio(): AudioContext | null {
  try {
    ctx ??= new AudioContext();
    if (ctx.state !== 'running' && ctx.state !== 'closed') void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

let meester: GainNode | null = null;
/**
 * De uitgang van alle klanken (14.1): één versterker met het volume uit het menu. Alles wat
 * klinkt, verbindt hiermee en niet rechtstreeks met `destination`.
 */
export function uitgang(a: AudioContext): AudioNode {
  if (!meester || meester.context !== a) {
    meester = a.createGain();
    meester.gain.value = volumeNu();
    meester.connect(a.destination);
  }
  return meester;
}
opVolume(() => {
  if (meester) meester.gain.setTargetAtTime(volumeNu(), meester.context.currentTime, 0.05);
});

/** Volume van de omgeving tijdens een gesprek (7.1: zachter, niet weg; voorstel). */
export const OMGEVING_IN_GESPREK = 0.35;
/** Volume van de omgeving aan tafel (8.1 en 1.9: de stilte, bijna niets; voorstel). */
export const OMGEVING_AAN_TAFEL = 0.1;

/**
 * Hoe luid de stad klinkt (claxons, trein). Aan tafel blijft bijna niets over, behalve de
 * handelingen zelf (schenken, tik, papier), die niet via de omgevingsbus lopen.
 */
export function omgevingsNiveau(s: { gesprek: boolean; tafel: boolean }): number {
  return s.tafel ? OMGEVING_AAN_TAFEL : s.gesprek ? OMGEVING_IN_GESPREK : 1;
}
let bus: GainNode | null = null;

/**
 * Alle omgevingsgeluid (claxons, trein) loopt via deze bus, zodat een gesprek of het
 * theemoment de stad zachter kan zetten (1.9). Handelingen (tikjes, schenken) gaan er niet door.
 */
export function omgevingBus(a: AudioContext): AudioNode {
  if (!bus || bus.context !== a) {
    bus = a.createGain();
    bus.connect(uitgang(a));
  }
  return bus;
}

let busNiveau = 1;
/** Zet het omgevingsvolume (0–1), met een korte overgang. */
export function zetOmgeving(niveau: number) {
  if (niveau === busNiveau) return;
  busNiveau = niveau;
  const a = audio();
  if (!a) return;
  (omgevingBus(a) as GainNode).gain.setTargetAtTime(niveau, a.currentTime, 0.25);
}

/** `toon` schuift de toonhoogte, `volume` 0–1 (andere scooters verder weg klinken zachter). */
export function playHorn(toon = 1, volume = 1) {
  try {
    const a = audio();
    if (!a) return;
    const ctx = a;
    const t = ctx.currentTime;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(0.12 * volume + 0.0002, t + 0.02);
    gain.gain.setValueAtTime(0.12 * volume + 0.0002, t + 0.22);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.3);
    gain.connect(omgevingBus(ctx));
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
