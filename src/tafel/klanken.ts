import { audio, uitgang } from '../game/horn';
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
  bron.connect(f).connect(g).connect(uitgang(a));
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
    o.connect(g).connect(uitgang(a));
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
  bron.connect(f).connect(g).connect(uitgang(a));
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
    o.connect(g).connect(uitgang(a));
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
  bron.connect(f).connect(g).connect(uitgang(a));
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
    o.connect(g).connect(uitgang(a));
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

/**
 * Het ziekenhuis (13.2, 1.9): het zoemen van de tl-buis, bij het raam regen tegen het glas, in de
 * gang het sissen van een gaspitje. Loopt tot `stop()`; zacht, onder de stemmen.
 */
export function startZiekenhuisGeluid(plek: 'gang' | 'raam'): () => void {
  const a = audio();
  if (!a) return () => {};
  const bronnen: AudioScheduledSourceNode[] = [];
  const uit = a.createGain();
  try {
    const t = a.currentTime + 0.01;
    uit.gain.setValueAtTime(0.0001, t);
    uit.gain.exponentialRampToValueAtTime(1, t + 0.8);
    uit.connect(uitgang(a));
    // Zoem: 100 Hz (twee keer de netfrequentie) met boventonen, gedempt
    for (const [freq, v] of [
      [100, 0.012],
      [200, 0.006],
      [300, 0.003],
    ] as const) {
      const o = a.createOscillator();
      o.type = 'sawtooth';
      o.frequency.value = freq;
      const f = a.createBiquadFilter();
      f.type = 'lowpass';
      f.frequency.value = 900;
      const g = a.createGain();
      g.gain.value = v;
      o.connect(f).connect(g).connect(uit);
      o.start(t);
      bronnen.push(o);
    }
    const lus = (filter: BiquadFilterType, freq: number, v: number) => {
      const b = ruis(a, 2.3);
      b.loop = true;
      const f = a.createBiquadFilter();
      f.type = filter;
      f.frequency.value = freq;
      const g = a.createGain();
      g.gain.value = v;
      b.connect(f).connect(g).connect(uit);
      b.start(t);
      bronnen.push(b);
    };
    if (plek === 'raam') lus('highpass', 1800, 0.05);
    else lus('bandpass', 3200, 0.012);
  } catch {
    /* geen geluid */
  }
  return () => {
    try {
      const t = a.currentTime;
      uit.gain.cancelScheduledValues(t);
      uit.gain.setValueAtTime(Math.max(uit.gain.value, 0.0001), t);
      uit.gain.exponentialRampToValueAtTime(0.0001, t + 0.4);
      for (const b of bronnen) b.stop(t + 0.45);
    } catch {
      /* al gestopt */
    }
  };
}

/** Een lus van gefilterde ruis die zacht opkomt; geeft een stopfunctie (zacht weg). */
function ruisLus(delen: { filter: BiquadFilterType; freq: number; v: number; golf?: number }[], opkomst = 0.8): () => void {
  const a = audio();
  if (!a) return () => {};
  const bronnen: AudioScheduledSourceNode[] = [];
  const uit = a.createGain();
  try {
    const t = a.currentTime + 0.01;
    uit.gain.setValueAtTime(0.0001, t);
    uit.gain.exponentialRampToValueAtTime(1, t + opkomst);
    uit.connect(uitgang(a));
    for (const d of delen) {
      const b = ruis(a, 2.3);
      b.loop = true;
      const f = a.createBiquadFilter();
      f.type = d.filter;
      f.frequency.value = d.freq;
      const g = a.createGain();
      g.gain.value = d.v;
      // Een trage golf in de sterkte (de ventilator die heen en weer kijkt)
      if (d.golf) {
        const lfo = a.createOscillator();
        lfo.frequency.value = d.golf;
        const diep = a.createGain();
        diep.gain.value = d.v * 0.45;
        lfo.connect(diep).connect(g.gain);
        lfo.start(t);
        bronnen.push(lfo);
      }
      b.connect(f).connect(g).connect(uit);
      b.start(t);
      bronnen.push(b);
    }
  } catch {
    /* geen geluid */
  }
  return () => {
    try {
      const t = a.currentTime;
      uit.gain.cancelScheduledValues(t);
      uit.gain.setValueAtTime(Math.max(uit.gain.value, 0.0001), t);
      uit.gain.exponentialRampToValueAtTime(0.0001, t + 0.4);
      for (const b of bronnen) b.stop(t + 0.45);
    } catch {
      /* al gestopt */
    }
  };
}

/** Het kantoor van Bảo (15.2): het zachte ruisen van de ventilator, dat aanzwelt als hij naar Đức kijkt. */
export function startKantoorGeluid(): () => void {
  return ruisLus([
    { filter: 'bandpass', freq: 420, v: 0.05, golf: 0.45 / (2 * Math.PI) },
    { filter: 'lowpass', freq: 160, v: 0.03 },
  ]);
}

/** Regen op straat (15.2, het slotbeeld): ruis hoog en laag, zonder melodie. */
export function startRegenGeluid(): () => void {
  return ruisLus(
    [
      { filter: 'highpass', freq: 2500, v: 0.07 },
      { filter: 'bandpass', freq: 900, v: 0.04 },
    ],
    1.5,
  );
}

/** Iemand verderop in de gang hoest: twee korte, doffe stoten. */
export function speelHoest() {
  const a = audio();
  if (!a) return;
  try {
    const t0 = a.currentTime + 0.01;
    for (const [dt, v] of [
      [0, 0.05],
      [0.32, 0.035],
    ] as const) {
      const t = t0 + dt;
      const bron = ruis(a, 0.22);
      const f = a.createBiquadFilter();
      f.type = 'bandpass';
      f.Q.value = 1.2;
      f.frequency.value = 420;
      const g = a.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(v, t + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.2);
      bron.connect(f).connect(g).connect(uitgang(a));
      bron.start(t);
    }
  } catch {
    /* geen geluid */
  }
}

/** Aan het bed (13.1): het boek neergelegd of dichtgeslagen, een bladzijde, voetstappen, de envelop. */
export function speelBedKlank(k: 'boek' | 'blad' | 'stap' | 'papier') {
  const a = audio();
  if (!a) return;
  try {
    const t = a.currentTime + 0.01;
    if (k === 'papier') return papier(a, t);
    if (k === 'boek' || k === 'stap') {
      // Dof: laag gefilterde ruis (een boek op karton of laken; een schoen op beton)
      const duur = k === 'boek' ? 0.12 : 0.09;
      const bron = ruis(a, duur);
      const f = a.createBiquadFilter();
      f.type = 'lowpass';
      f.frequency.value = k === 'boek' ? 380 : 650;
      const g = a.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(k === 'boek' ? 0.22 : 0.08, t + 0.006);
      g.gain.exponentialRampToValueAtTime(0.0001, t + duur);
      bron.connect(f).connect(g).connect(uitgang(a));
      bron.start(t);
      return;
    }
    // Een bladzijde: een korte, stijgende ruis
    const duur = 0.28;
    const bron = ruis(a, duur);
    const f = a.createBiquadFilter();
    f.type = 'bandpass';
    f.Q.value = 0.8;
    f.frequency.setValueAtTime(1800, t);
    f.frequency.linearRampToValueAtTime(4200, t + duur);
    const g = a.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.05, t + 0.05);
    g.gain.exponentialRampToValueAtTime(0.0001, t + duur);
    bron.connect(f).connect(g).connect(uitgang(a));
    bron.start(t);
  } catch {
    /* geen geluid */
  }
}

/** Vuurwerk (6.1, de koude opening): een doffe knal met een sissende staart. */
export function speelKnal(sterkte = 1) {
  const a = audio();
  if (!a || a.state !== 'running') return;
  try {
    const t = a.currentTime + 0.01;
    const b = ruis(a, 1.2);
    const f = a.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.setValueAtTime(1800, t);
    f.frequency.exponentialRampToValueAtTime(140, t + 0.5);
    const g = a.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.35 * sterkte, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 1.1);
    b.connect(f).connect(g).connect(uitgang(a));
    b.start(t);
    b.stop(t + 1.2);
  } catch {
    /* geen geluid */
  }
}

/** De menigte aan het meer (de koude opening): een brede, golvende ruis. Geeft een stopfunctie. */
export function startMenigteGeluid(): () => void {
  const a = audio();
  if (!a) return () => {};
  const uit = a.createGain();
  const bronnen: AudioScheduledSourceNode[] = [];
  try {
    const t = a.currentTime + 0.01;
    uit.gain.setValueAtTime(0.0001, t);
    uit.gain.exponentialRampToValueAtTime(1, t + 1.5);
    uit.connect(uitgang(a));
    const b = ruis(a, 3.1);
    b.loop = true;
    const f = a.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.value = 650;
    f.Q.value = 0.7;
    const g = a.createGain();
    g.gain.value = 0.05;
    // Golven: de menigte zwelt aan en neemt af
    const lfo = a.createOscillator();
    lfo.frequency.value = 0.23;
    const diepte = a.createGain();
    diepte.gain.value = 0.025;
    lfo.connect(diepte).connect(g.gain);
    b.connect(f).connect(g).connect(uit);
    b.start(t);
    lfo.start(t);
    bronnen.push(b, lfo);
  } catch {
    /* geen geluid */
  }
  return () => {
    try {
      const t = a.currentTime;
      uit.gain.cancelScheduledValues(t);
      uit.gain.setValueAtTime(Math.max(uit.gain.value, 0.0001), t);
      uit.gain.exponentialRampToValueAtTime(0.0001, t + 0.6);
      for (const b of bronnen) b.stop(t + 0.65);
    } catch {
      /* al gestopt */
    }
  };
}

/** De fluit van een verkeersagent (15.1): twee korte, scherpe tonen. */
export function speelFluit() {
  const a = audio();
  if (!a || a.state !== 'running') return;
  try {
    const t = a.currentTime + 0.01;
    for (const [van, duur] of [
      [0, 0.18],
      [0.26, 0.42],
    ] as const) {
      const o = a.createOscillator();
      o.type = 'triangle';
      o.frequency.setValueAtTime(2700, t + van);
      // Het balletje in de fluit: snelle trilling
      const lfo = a.createOscillator();
      lfo.frequency.value = 38;
      const diepte = a.createGain();
      diepte.gain.value = 140;
      lfo.connect(diepte).connect(o.frequency);
      const g = a.createGain();
      g.gain.setValueAtTime(0.0001, t + van);
      g.gain.exponentialRampToValueAtTime(0.12, t + van + 0.02);
      g.gain.setValueAtTime(0.12, t + van + duur - 0.04);
      g.gain.exponentialRampToValueAtTime(0.0001, t + van + duur);
      o.connect(g).connect(uitgang(a));
      o.start(t + van);
      lfo.start(t + van);
      o.stop(t + van + duur + 0.02);
      lfo.stop(t + van + duur + 0.02);
    }
  } catch {
    /* geen geluid */
  }
}

/** De telefoon van Đức trilt (15.1): drie korte, lage zoemstoten. */
export function speelTril() {
  const a = audio();
  if (!a || a.state !== 'running') return;
  try {
    const t = a.currentTime + 0.01;
    for (let i = 0; i < 3; i++) {
      const van = t + i * 0.42;
      const o = a.createOscillator();
      o.type = 'square';
      o.frequency.value = 140;
      const f = a.createBiquadFilter();
      f.type = 'lowpass';
      f.frequency.value = 420;
      const g = a.createGain();
      g.gain.setValueAtTime(0.0001, van);
      g.gain.exponentialRampToValueAtTime(0.09, van + 0.02);
      g.gain.setValueAtTime(0.09, van + 0.24);
      g.gain.exponentialRampToValueAtTime(0.0001, van + 0.28);
      o.connect(f).connect(g).connect(uitgang(a));
      o.start(van);
      o.stop(van + 0.3);
    }
  } catch {
    /* geen geluid */
  }
}
