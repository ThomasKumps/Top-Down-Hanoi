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

/** Gong bij het binnengaan van de tempel (1.5): een paar trage, licht ontstemde boventonen. */
function gong(a: AudioContext, t: number) {
  for (const [freq, v, duur] of [
    [92, 0.16, 4.5],
    [181, 0.08, 3.5],
    [263, 0.05, 2.6],
    [411, 0.025, 1.8],
  ] as const) {
    const o = a.createOscillator();
    o.type = 'sine';
    o.frequency.setValueAtTime(freq * 1.01, t);
    o.frequency.exponentialRampToValueAtTime(freq, t + 0.6);
    const g = a.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(v, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t + duur);
    o.connect(g).connect(a.destination);
    o.start(t);
    o.stop(t + duur + 0.05);
  }
}

/** Eén ratel van bamboestokjes in de koker: een korte, droge klik. */
let ratelTeller = 0;
function ratel(a: AudioContext, t: number) {
  // Vaste reeks (geen Math.random): elke klik iets anders van toon
  ratelTeller = (ratelTeller + 1) % 7;
  const duur = 0.035;
  const bron = ruis(a, duur);
  const f = a.createBiquadFilter();
  f.type = 'bandpass';
  f.Q.value = 6;
  f.frequency.value = 1500 + ratelTeller * 230;
  const g = a.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(0.12, t + 0.002);
  g.gain.exponentialRampToValueAtTime(0.0001, t + duur);
  bron.connect(f).connect(g).connect(a.destination);
  bron.start(t);
}

/** Het stokje valt: één houten tik, lager dan porselein. */
function val(a: AudioContext, t: number) {
  for (const [freq, v] of [
    [620, 0.1],
    [1480, 0.035],
  ] as const) {
    const o = a.createOscillator();
    o.type = 'triangle';
    o.frequency.value = freq;
    const g = a.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(v, t + 0.003);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);
    o.connect(g).connect(a.destination);
    o.start(t);
    o.stop(t + 0.13);
  }
}

export type TempelKlank = 'gong' | 'ratel' | 'val';

export function speelTempelKlank(k: TempelKlank) {
  const a = audio();
  if (!a) return;
  try {
    const t = a.currentTime + 0.01;
    if (k === 'gong') gong(a, t);
    else if (k === 'ratel') ratel(a, t);
    else val(a, t);
  } catch {
    /* geen geluid */
  }
}
