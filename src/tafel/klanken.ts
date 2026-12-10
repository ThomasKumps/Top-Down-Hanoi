import { audio } from '../game/horn';
import type { Klank } from './handelingen';

/**
 * Tijdelijke geluiden voor de handelingen aan tafel (8.1), met WebAudio tot de geluiden uit 2.2
 * er zijn. Ze gaan rechtstreeks naar de uitgang, niet via de omgevingsbus: in de stilte van het
 * tafelbeeld moeten juist zij te horen zijn (1.9).
 */
function ruis(a: AudioContext, duur: number): AudioBufferSourceNode {
  const buf = a.createBuffer(1, Math.ceil(a.sampleRate * duur), a.sampleRate);
  const d = buf.getChannelData(0);
  // Vaste ruis (geen Math.random): een eenvoudige lineaire congruente reeks
  let x = 12345;
  for (let i = 0; i < d.length; i++) {
    x = (x * 1103515245 + 12345) & 0x7fffffff;
    d[i] = (x / 0x7fffffff) * 2 - 1;
  }
  const bron = a.createBufferSource();
  bron.buffer = buf;
  return bron;
}

function schenk(a: AudioContext, t: number) {
  const duur = 1.35;
  const bron = ruis(a, duur);
  const f = a.createBiquadFilter();
  f.type = 'bandpass';
  f.Q.value = 3;
  // De toon stijgt naarmate het kopje volloopt
  f.frequency.setValueAtTime(700, t);
  f.frequency.linearRampToValueAtTime(1500, t + duur);
  const g = a.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(0.09, t + 0.08);
  g.gain.setValueAtTime(0.09, t + duur - 0.2);
  g.gain.exponentialRampToValueAtTime(0.0001, t + duur);
  bron.connect(f).connect(g).connect(a.destination);
  bron.start(t);
}

function tik(a: AudioContext, t: number) {
  // Porselein op hout: kort en hol
  for (const [freq, v] of [
    [1250, 0.06],
    [2900, 0.025],
  ] as const) {
    const o = a.createOscillator();
    o.type = 'sine';
    o.frequency.value = freq;
    const g = a.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(v, t + 0.003);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.09);
    o.connect(g).connect(a.destination);
    o.start(t);
    o.stop(t + 0.1);
  }
}

function papier(a: AudioContext, t: number) {
  const duur = 1.3;
  const bron = ruis(a, duur);
  const f = a.createBiquadFilter();
  f.type = 'highpass';
  f.frequency.value = 2200;
  const g = a.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(0.03, t + 0.15);
  g.gain.setValueAtTime(0.03, t + duur - 0.3);
  g.gain.exponentialRampToValueAtTime(0.0001, t + duur);
  bron.connect(f).connect(g).connect(a.destination);
  bron.start(t);
}

export function speelKlank(k: Klank) {
  const a = audio();
  if (!a) return;
  try {
    const t = a.currentTime + 0.01;
    if (k === 'schenk') schenk(a, t);
    else if (k === 'tik') tik(a, t);
    else papier(a, t);
  } catch {
    /* geen geluid */
  }
}
