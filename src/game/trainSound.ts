/**
 * Geluid van de trein (tijdelijk, met WebAudio; het echte geluid volgt uit 2.2 en de prompt in 5.2):
 * een overwegbel, twee lange hoornstoten, en gerommel dat aanzwelt als de trein dichtbij is.
 */
import { audio, omgevingBus } from './horn';

export function bel(volume = 1) {
  const a = audio();
  if (!a) return;
  const t = a.currentTime;
  for (let i = 0; i < 6; i++) {
    const g = a.createGain();
    g.gain.setValueAtTime(0.0001, t + i * 0.28);
    g.gain.exponentialRampToValueAtTime(0.08 * volume + 0.0002, t + i * 0.28 + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + i * 0.28 + 0.25);
    g.connect(omgevingBus(a));
    const o = a.createOscillator();
    o.type = 'triangle';
    o.frequency.value = 1250;
    o.connect(g);
    o.start(t + i * 0.28);
    o.stop(t + i * 0.28 + 0.27);
  }
}

export function treinHoorn(volume = 1) {
  const a = audio();
  if (!a) return;
  const t = a.currentTime;
  for (const [start, len] of [[0, 1.1], [1.4, 1.6]]) {
    const g = a.createGain();
    g.gain.setValueAtTime(0.0001, t + start);
    g.gain.exponentialRampToValueAtTime(0.1 * volume + 0.0002, t + start + 0.08);
    g.gain.setValueAtTime(0.1 * volume + 0.0002, t + start + len - 0.15);
    g.gain.exponentialRampToValueAtTime(0.0001, t + start + len);
    g.connect(omgevingBus(a));
    for (const f of [233, 294]) {
      const o = a.createOscillator();
      o.type = 'sawtooth';
      o.frequency.value = f;
      o.connect(g);
      o.start(t + start);
      o.stop(t + start + len + 0.05);
    }
  }
}

let rommel: { gain: GainNode; bron: AudioBufferSourceNode } | null = null;

/** Gerommel van de rijdende trein; volume 0 zet het uit. */
export function treinRommel(volume: number) {
  const a = audio();
  if (!a) return;
  if (!rommel && volume > 0.01) {
    const len = a.sampleRate * 2;
    const buf = a.createBuffer(1, len, a.sampleRate);
    const d = buf.getChannelData(0);
    let v = 0;
    let x = 12345; // eigen kleine ruisgenerator: geen Math.random (regel 3)
    for (let i = 0; i < len; i++) {
      x = (x * 1103515245 + 12345) >>> 0;
      v = v * 0.97 + ((x / 4294967296) * 2 - 1) * 0.03; // bruine ruis
      d[i] = v * 6;
    }
    const bron = a.createBufferSource();
    bron.buffer = buf;
    bron.loop = true;
    const filter = a.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 260;
    const gain = a.createGain();
    gain.gain.value = 0;
    bron.connect(filter).connect(gain).connect(omgevingBus(a));
    bron.start();
    rommel = { gain, bron };
  }
  if (rommel) {
    rommel.gain.gain.setTargetAtTime(Math.min(0.5, volume * 0.5), a.currentTime, 0.15);
    if (volume <= 0.01) {
      const r = rommel;
      rommel = null;
      r.bron.stop(a.currentTime + 0.6);
    }
  }
}
