import { nieuweMaandStand, meldKlus, envelopNu, sluitMaand } from '../game/maandSpel';
import { eindeOverzicht, envelopPrijs, OKTOBER, SPOREN } from '../game/maand';
import { PALETTE } from '../core/palette';
import { useState, type CSSProperties } from 'react';
import { resetTuning, saveTuning, tuning, TUNING_DEFAULTS, type Tuning } from '../core/tuning';
import { clampJubileum, type WorldSettings } from '../core/settings';
import { JUBILEUM_PER_MAAND, jubileumNiveau } from '../world/jubilee';
import { game, focus } from '../game/state';
import { npc } from '../npc/store';
import { MAX_KIJKERS, nieuweKijker } from '../npc/kijkers';
import { herkend, hoortFluit, HOORT_M, MAX_AGENTEN, nieuweAgent, nieuwGeheugen, onthoud, speldagVan, type Post } from '../npc/agenten';
import { agentLog, haalControlepostWeg, houdAan, plekVan, straatDoen, zetControlepost } from '../npc/agentenSpel';
import { nieuweGroep, RUSTELOOS_VANAF, rusteloos } from '../npc/klanten';
import { OVERDRACHT_S, zetOverdracht } from '../npc/overdracht';
import { nieuwVolgen } from '../npc/volgen';
import { MISSIES } from '../missie/missies';
import { bied, nieuweMissies, zoek } from '../missie/model';
import { missiePlekken } from '../missie/plekken';
import { ruimOp } from '../missie/opstelling';
import { createRng } from '../core/rng';
import { buildColliders } from '../world/collision';
import type { Layout } from '../world/generate';
import { stand as merkStand } from '../npc/merken';
import type { KijkerSoort } from '../npc/zicht';
import { MAX_SCOOTERS } from '../npc/traffic';
import { TREIN_INTERVAL_MIN } from '../game/train';
import { AANTAL_VOETGANGERS } from '../npc/pedestrians';
import { DAG_START, DAGEN, MAANDEN, formatTijd, jumpTo } from '../game/clock';
import { heeftKapot, stopBewaren, herstelMaandbegin, maandbeginnen } from '../game/save';
import { herlaad, nieuwSpel, nieuwSpelZonderOpening } from './Titel';
import { SprongMenu } from './SprongMenu';
import { inSprong, verlaatSprong } from '../game/sprongModus';
import { useGameValue } from './useGameValue';
import { knopen, maakStory, METERS, spelWereld } from '../dialog/story';
import { begrens, geldTekst, METER_DEFS, meterDef, startMeters, waarde } from '../game/meters';
import { Gesprek, type Regel } from '../dialog/reader';
import { bedSpel, doeHandeling, openTafel, sluitTafel, useTafel } from '../tafel/tafel';
import { GASTHEER_METER, theetekens, verhoudingVan } from '../tafel/theetekens';
import { PERSONAGES, personage } from '../dialog/personages';
import { herstelVerhaal, inkVar, meldingen, startGesprek, useDialoog, zetInkVar } from '../dialog/dialoog';
import { kanVragen, KIEU_PROEFSTANDEN, kieuGroep, lot, nieuwLot, stokje, vraagNu, VRAGEN } from '../lot/lot';

const paneel: CSSProperties = {
  position: 'fixed',
  top: 'calc(8px + env(safe-area-inset-top))',
  left: 'calc(8px + env(safe-area-inset-left))',
  zIndex: 20,
  background: 'rgba(28,31,38,0.85)',
  color: PALETTE.westerlingen.hoofd,
  borderRadius: 10,
  padding: '8px 10px',
  fontSize: 13,
  width: 236,
  boxSizing: 'border-box',
  maxHeight: '58vh',
  overflowY: 'auto',
  WebkitOverflowScrolling: 'touch',
  touchAction: 'pan-y',
};
const knop: CSSProperties = {
  font: 'inherit',
  fontSize: 14,
  minWidth: 36,
  height: 32,
  borderRadius: 6,
  border: '1px solid rgba(243,238,226,0.35)',
  background: 'rgba(243,238,226,0.1)',
  color: PALETTE.westerlingen.hoofd,
  touchAction: 'manipulation',
};
const rij: CSSProperties = { display: 'flex', alignItems: 'center', gap: 6, marginTop: 6 };

type Props = { settings: WorldSettings; onChange: (s: WorldSettings) => void; layout: Layout };

/** Testpaneel (3.3): seed, jubileumniveau en dag/nacht. Wijzigingen werken meteen. */
export function TestPanel({ settings, onChange, layout }: Props) {
  const [open, setOpen] = useState(() => localStorage.getItem('gta-hanoi:paneel') === 'open');
  const toggle = (v: boolean) => {
    setOpen(v);
    localStorage.setItem('gta-hanoi:paneel', v ? 'open' : 'dicht');
  };
  const set = (patch: Partial<WorldSettings>) => onChange({ ...settings, ...patch });

  if (!open) {
    return (
      <button style={{ ...paneel, width: 'auto', padding: '6px 12px', ...{ border: 'none', font: 'inherit', fontSize: 13 } }} onClick={() => toggle(true)}>
        Test ▾
      </button>
    );
  }
  return (
    <div style={paneel} onPointerDown={(e) => e.stopPropagation()}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <strong>Testpaneel</strong>
        <button style={{ ...knop, height: 26, minWidth: 30 }} onClick={() => toggle(false)} aria-label="Sluiten">
          ▴
        </button>
      </div>

      <div style={rij}>
        <span style={{ width: 62 }}>Seed</span>
        <button style={knop} onClick={() => set({ seed: Math.max(0, settings.seed - 1) })}>−</button>
        <input
          style={{ ...knop, width: 64, textAlign: 'center', fontSize: 16 }}
          type="number"
          inputMode="numeric"
          value={settings.seed}
          onChange={(e) => {
            const n = parseInt(e.target.value, 10);
            if (Number.isFinite(n) && n >= 0) set({ seed: n });
          }}
        />
        <button style={knop} onClick={() => set({ seed: settings.seed + 1 })}>+</button>
      </div>
      <div style={rij}>
        <span style={{ width: 62 }}></span>
        {/* Een nieuwe seed kiezen mag wel willekeurig: het is de seed zelf, niet de wereld. */}
        <button style={{ ...knop, flex: 1 }} onClick={() => set({ seed: Math.floor(Math.random() * 100000) })}>
          🎲 Willekeurig
        </button>
      </div>

      <MaandSectie settings={settings} set={set} />

      <div style={rij}>
        <span style={{ width: 62 }}>Plek</span>
        {(['hangBac', 'spoorsteeg', 'meer'] as const).map((pl) => (
          <button
            key={pl}
            style={{ ...knop, flex: 1, fontSize: 12, background: settings.plek === pl ? 'rgba(201,166,107,0.5)' : knop.background }}
            onClick={() => set({ plek: pl })}
          >
            {pl === 'hangBac' ? 'Hàng Bạc' : pl === 'spoorsteeg' ? 'Spoorsteeg' : 'Meer'}
          </button>
        ))}
      </div>

      <div style={rij}>
        <span style={{ width: 62 }}>Licht</span>
        {(['klok', 'dag', 'nacht'] as const).map((t) => (
          <button
            key={t}
            style={{ ...knop, flex: 1, fontSize: 12, background: settings.tijd === t ? 'rgba(201,166,107,0.5)' : knop.background }}
            onClick={() => set({ tijd: t })}
          >
            {t === 'klok' ? 'Klok' : t === 'dag' ? '☀ Dag' : '☾ Nacht'}
          </button>
        ))}
      </div>

      <KlokSectie plek={layout.street.def.id} />
      {settings.plek === 'spoorsteeg' && <TreinSectie />}
      <WeerSectie />
      <SpelSectie />
      <InkSectie settings={settings} layout={layout} />
      <TafelSectie />
      <Afstelling />
    </div>
  );
}

const MAAND_KORT = ['mei', 'jun', 'jul', 'aug', 'sep', 'okt'] as const;
const aan = (b: boolean): CSSProperties => ({ background: b ? 'rgba(201,166,107,0.5)' : knop.background });

/**
 * Maand, regen en versiering (6.4 punt 7). Een maand kiezen zet de klok in die maand: het weer
 * trekt dan het plan van die maand, de versiering volgt de tabel. Regen en versiering kun je
 * daarnaast los vast zetten.
 */
function MaandSectie({ settings, set }: { settings: WorldSettings; set: (p: Partial<WorldSettings>) => void }) {
  const maand = useGameValue((g) => g.clock.maand);
  const niveau = settings.jubileumVast ? settings.jubileum : JUBILEUM_PER_MAAND[maand];
  const klein: CSSProperties = { ...knop, flex: 1, minWidth: 0, fontSize: 12, padding: 0 };
  return (
    <div style={{ marginTop: 10, borderTop: '1px solid rgba(243,238,226,0.2)', paddingTop: 6 }}>
      <div style={{ fontWeight: 600 }}>Maand</div>
      <div style={{ ...rij, gap: 3 }}>
        {MAAND_KORT.map((m, i) => (
          <button key={m} style={{ ...klein, ...aan(maand === i) }} onClick={() => (game.clock.maand = i)}>
            {m}
          </button>
        ))}
      </div>
      <div style={{ ...rij, justifyContent: 'space-between' }}>
        <span style={{ fontWeight: 600 }}>Versiering</span>
        <span style={{ opacity: 0.8 }}>
          niveau {niveau}
          {settings.jubileumVast ? ' (vast)' : ' (volgt maand)'}
        </span>
      </div>
      <div style={{ ...rij, gap: 3 }}>
        <button style={{ ...klein, flex: 1.6, ...aan(!settings.jubileumVast) }} onClick={() => set({ jubileumVast: false })}>
          Maand
        </button>
        {[0, 1, 2, 3, 4, 5].map((j) => (
          <button
            key={j}
            style={{ ...klein, ...aan(settings.jubileumVast && settings.jubileum === j) }}
            onClick={() => set({ jubileumVast: true, jubileum: clampJubileum(j) })}
          >
            {j}
          </button>
        ))}
      </div>
    </div>
  );
}

const FASE_NL = { rust: 'geen trein', waarschuwing: 'waarschuwing', rijden: 'rijdt door het steegje', terug: 'alles komt terug' } as const;

/** De trein (5.4 deel B punt 4): meteen laten komen, met of zonder de 30 seconden waarschuwing. */
function TreinSectie() {
  const fase = useGameValue((g) => g.trein.fase);
  const volgende = useGameValue((g) => {
    const m = g.clock.minuut;
    const trein = Math.ceil((m + 0.01) / TREIN_INTERVAL_MIN) * TREIN_INTERVAL_MIN;
    return formatTijd({ ...g.clock, minuut: trein });
  });
  const bezig = fase === 'waarschuwing' || fase === 'rijden';
  return (
    <div style={{ marginTop: 10, borderTop: '1px solid rgba(243,238,226,0.2)', paddingTop: 6 }}>
      <div style={{ fontWeight: 600 }}>Trein</div>
      <div style={{ ...rij, opacity: 0.85 }}>
        {FASE_NL[fase]} · volgende om {volgende}
      </div>
      <div style={rij}>
        <button style={{ ...knop, flex: 1, opacity: bezig ? 0.4 : 1 }} disabled={bezig} onClick={() => (game.treinNu = 'waarschuwing')}>
          🔔 Over 30 s
        </button>
        <button style={{ ...knop, flex: 1, opacity: bezig ? 0.4 : 1 }} disabled={bezig} onClick={() => (game.treinNu = 'direct')}>
          Trein nu
        </button>
      </div>
    </div>
  );
}

const WEER_NL = { droog: 'droog', bewolkt: 'bewolkt', bui: 'bui', nadrogen: 'nadrogen' } as const;

/** Het weer (6.1): fase en sterkte; voorlopig een bui laten vallen of het droog maken. */
function WeerSectie() {
  const fase = useGameValue((g) => g.weer.fase);
  const regen = useGameValue((g) => Math.round(g.weer.regen * 100));
  const nat = useGameValue((g) => Math.round(g.weer.nat * 100));
  const buien = useGameValue((g) =>
    (g.weerPlan?.buien ?? []).map((b) => `${formatTijd({ ...g.clock, minuut: b.start })} (${Math.round(b.zwaarte * 100)}%)`).join(', '),
  );
  return (
    <div style={{ marginTop: 10, borderTop: '1px solid rgba(243,238,226,0.2)', paddingTop: 6 }}>
      <div style={{ fontWeight: 600 }}>Weer</div>
      <div style={{ ...rij, opacity: 0.85 }}>
        {WEER_NL[fase]} · regen {regen}% · nat {nat}%
      </div>
      <div style={{ ...rij, opacity: 0.7 }}>Buien vandaag: {buien || 'geen'}</div>
      <div style={rij}>
        <button style={{ ...knop, flex: 1, fontSize: 12, minWidth: 0 }} onClick={() => (game.weerNu = 'maand')}>
          Maand
        </button>
        <button style={{ ...knop, flex: 1, fontSize: 12, minWidth: 0 }} onClick={() => (game.weerNu = { bui: 0.35 })}>
          Lichte bui
        </button>
        <button style={{ ...knop, flex: 1, fontSize: 12, minWidth: 0 }} onClick={() => (game.weerNu = { bui: 1 })}>
          Zware bui
        </button>
        <button style={{ ...knop, flex: 1, fontSize: 12, minWidth: 0 }} onClick={() => (game.weerNu = 'droog')}>
          Droog
        </button>
      </div>
    </div>
  );
}

/** Reputatie (5.4 punt 7, voorlopig als tellers). */
function SpelSectie() {
  const gestolen = useGameValue((g) => g.gestolen !== null);
  const fps = useGameValue((g) => g.stats.fps);
  const scooters = useGameValue((g) => g.stats.scooters);
  const lopers = useGameValue((g) => g.stats.lopers);
  const zitters = useGameValue((g) => g.stats.zitters);
  const schaal = useGameValue((g) => g.stats.schaal);
  return (
    <div style={{ marginTop: 10, borderTop: '1px solid rgba(243,238,226,0.2)', paddingTop: 6 }}>
      <div style={{ fontWeight: 600 }}>Prestaties</div>
      <div style={rij}>
        <span style={{ flex: 1 }}>FPS (doel ≥ 30)</span>
        <b style={{ color: fps < 30 ? PALETTE.jubileum.hoofd : PALETTE.ziekenhuis.hoofd }}>{fps}</b>
      </div>
      <div style={rij}>
        <span style={{ flex: 1 }}>Scooters</span>
        <b>
          {scooters} / {MAX_SCOOTERS}
        </b>
      </div>
      <div style={rij}>
        <span style={{ flex: 1 }}>Lopers</span>
        <b>
          {lopers} / {AANTAL_VOETGANGERS}
        </b>
      </div>
      <div style={rij}>
        <span style={{ flex: 1 }}>Zittend / kraam</span>
        <b>{zitters}</b>
      </div>
      {schaal < 1 && (
        <div style={{ ...rij, opacity: 0.8 }}>Automatisch minder figuren: {Math.round(schaal * 100)}%</div>
      )}
      {gestolen && <div style={{ ...rij, opacity: 0.8 }}>Op een gestolen scooter</div>}
    </div>
  );
}

type Schuif = { key: keyof Tuning; label: string; min: number; max: number; step: number; eenheid: string };

/** Waarden uit hoofdstuk 4, live bij te stellen. */
const GROEPEN: { titel: string; schuiven: Schuif[] }[] = [
  {
    titel: 'Lopen',
    schuiven: [
      { key: 'wandelen', label: 'Wandelen', min: 0.5, max: 3, step: 0.1, eenheid: 'm/s' },
      { key: 'rennen', label: 'Rennen', min: 2, max: 8, step: 0.1, eenheid: 'm/s' },
      { key: 'menigteFactor', label: 'In menigte', min: 0.2, max: 1, step: 0.05, eenheid: '×' },
    ],
  },
  {
    titel: 'Scooter',
    schuiven: [
      { key: 'topsnelheid', label: 'Top', min: 4, max: 20, step: 0.5, eenheid: 'm/s' },
      { key: 'optrekTijd', label: 'Optrekken', min: 0.5, max: 8, step: 0.1, eenheid: 's' },
      { key: 'remkracht', label: 'Remmen', min: 4, max: 40, step: 1, eenheid: 'm/s²' },
      { key: 'uitrollen', label: 'Uitrollen', min: 0.5, max: 10, step: 0.5, eenheid: 'm/s²' },
      { key: 'draaicirkel', label: 'Draaicirkel', min: 1, max: 8, step: 0.1, eenheid: 'm' },
      { key: 'stoepFactor', label: 'Op de stoep', min: 0.2, max: 1, step: 0.05, eenheid: '×' },
    ],
  },
  {
    titel: 'Camera',
    schuiven: [
      { key: 'cameraVertraging', label: 'Vertraging', min: 0, max: 1, step: 0.02, eenheid: 's' },
      { key: 'vooruitkijken', label: 'Vooruit', min: 0, max: 12, step: 0.5, eenheid: 'm' },
      { key: 'zichtMin', label: 'Zicht stil', min: 15, max: 60, step: 1, eenheid: 'm' },
      { key: 'zichtMax', label: 'Zicht snel', min: 15, max: 70, step: 1, eenheid: 'm' },
      { key: 'cameraHelling', label: 'Helling', min: 35, max: 89, step: 1, eenheid: '°' },
      { key: 'doorkijkStraal', label: 'Doorkijk', min: 0.5, max: 5, step: 0.1, eenheid: 'm' },
    ],
  },
];

function Afstelling() {
  const [, rerender] = useState(0);
  const zet = (k: keyof Tuning, v: number) => {
    tuning[k] = v;
    saveTuning();
    rerender((n) => n + 1);
  };
  return (
    <>
      {GROEPEN.map((g) => (
        <div key={g.titel} style={{ marginTop: 10 }}>
          <div style={{ fontWeight: 600, opacity: 0.85 }}>{g.titel}</div>
          {g.schuiven.map((sch) => {
            const v = tuning[sch.key];
            const gewijzigd = v !== TUNING_DEFAULTS[sch.key];
            return (
              <div key={sch.key} style={{ ...rij, marginTop: 4 }}>
                <span style={{ width: 70, fontSize: 12 }}>{sch.label}</span>
                <input
                  style={{ flex: 1, minWidth: 0 }}
                  type="range"
                  min={sch.min}
                  max={sch.max}
                  step={sch.step}
                  value={v}
                  onChange={(e) => zet(sch.key, Number(e.target.value))}
                />
                <span style={{ width: 52, textAlign: 'right', fontSize: 12, color: gewijzigd ? PALETTE.familie.hoofd : undefined }}>
                  {Number(v.toFixed(2))} {sch.eenheid}
                </span>
              </div>
            );
          })}
        </div>
      ))}
      <div style={rij}>
        <button
          style={{ ...knop, flex: 1 }}
          onClick={() => {
            resetTuning();
            rerender((n) => n + 1);
          }}
        >
          Standaardwaarden
        </button>
      </div>
      <div style={{ fontSize: 11, opacity: 0.65, marginTop: 6 }}>
        Geel = afwijkend van het document. Wordt bewaard op dit toestel.
      </div>
    </>
  );
}

/** Klok (5.4 punt 1 en 3): versnellen, naar een uur springen, slapen en bewaren. */
function KlokSectie({ plek }: { plek: string }) {
  const tijd = useGameValue((g) => `${DAGEN[g.clock.dag]} ${g.clock.dag + 1}/3 · ${MAANDEN[g.clock.maand]} · ${formatTijd(g.clock)}`);
  const versnelling = useGameValue((g) => g.klokVersnelling);
  const bewaard = useGameValue((g) => Math.floor((Date.now() - g.laatstBewaard) / 1000));
  return (
    <div style={{ marginTop: 10 }}>
      <div style={{ fontWeight: 600, opacity: 0.85 }}>Klok</div>
      <div style={{ fontSize: 12, marginTop: 2 }}>{tijd}</div>
      <div style={rij}>
        <span style={{ width: 62, fontSize: 12 }}>Snelheid</span>
        {[1, 10, 60].map((v) => (
          <button
            key={v}
            style={{ ...knop, flex: 1, fontSize: 12, background: versnelling === v ? 'rgba(201,166,107,0.5)' : knop.background }}
            onClick={() => (game.klokVersnelling = v)}
          >
            ×{v}
          </button>
        ))}
      </div>
      <div style={rij}>
        <span style={{ width: 62, fontSize: 12 }}>Naar</span>
        {[7, 13, 19, 23, 2].map((u) => (
          <button key={u} style={{ ...knop, flex: 1, minWidth: 0, fontSize: 12, padding: 0 }} onClick={() => jumpTo(game.clock, u)}>
            {String(u).padStart(2, '0')}
          </button>
        ))}
      </div>
      <div style={rij}>
        <button style={{ ...knop, flex: 1, fontSize: 12 }} onClick={() => (game.verzoek.slapen = true)}>
          Slapen
        </button>
        <button style={{ ...knop, flex: 1, fontSize: 12 }} onClick={() => (game.verzoek.bewaren = true)}>
          Bewaar
        </button>
        <button
          style={{ ...knop, flex: 1, fontSize: 12 }}
          onClick={() => {
            if (!confirm('Bewaard spel wissen en opnieuw beginnen?')) return;
            nieuwSpelZonderOpening(); // wist, zet het bewaren uit en begint na het herladen meteen (zonder titelscherm)
          }}
        >
          Nieuw spel
        </button>
        <button
          style={{ ...knop, flex: 1, fontSize: 12 }}
          onClick={() => {
            if (!confirm('Bewaard spel wissen en beginnen met de opening?')) return;
            nieuwSpel();
          }}
        >
          Met opening
        </button>
      </div>
      <div style={{ fontSize: 11, opacity: 0.65, marginTop: 4 }}>
        {game.laatstBewaard > 0 ? `Bewaard ${bewaard} s geleden` : 'Nog niet bewaard'}
      </div>
      <SaveSectie plek={plek} />
    </div>
  );
}

/** Ink (7.4 stap 2–3): Start opent het tekstvak; Log toont een knoop stap voor stap door de lezer, met keuzes, meldingen en de testmeter. */
function InkSectie({ settings, layout }: { settings: WorldSettings; layout: Layout }) {
  const [lijst] = useState(() => knopen(maakStory()));
  const [knoop, setKnoop] = useState(lijst.includes('test_lezer') ? 'test_lezer' : (lijst[0] ?? ''));
  const [log, setLog] = useState<string[]>([]);
  const [keuzes, setKeuzes] = useState<string[]>([]);
  const [gesprek, setGesprek] = useState<Gesprek | null>(null);
  const d = useDialoog(); // hertekent bij elke stap, ook als er meldingen bijkomen

  const loop = (g: Gesprek, regels: string[]) => {
    for (;;) {
      const s = g.volgende();
      if (s.soort === 'regel') regels.push(beschrijf(s.regel));
      else {
        if (s.soort === 'keuzes') regels.push(`⟶ keuzes${s.tijd ? ` (${s.tijd} s)` : ''}`);
        else regels.push('— einde —');
        for (const m of g.meldingen.splice(0)) regels.push(`⚠ ${m.tekst}`);
        setKeuzes(s.soort === 'keuzes' ? s.keuzes.map((k) => (k.voorwerp ? `${k.tekst} (${k.voorwerp})` : k.tekst)) : []);
        setLog([...regels]);
        return;
      }
    }
  };
  const start = () => {
    const g = new Gesprek(maakStory(spelWereld(game, () => jubileumNiveau(settings, game.clock.maand))), knoop);
    setGesprek(g);
    loop(g, []);
  };
  const kies = (i: number) => {
    if (!gesprek) return;
    gesprek.kies(i);
    loop(gesprek, [...log, `[${keuzes[i]}]`]);
  };
  return (
    <div style={{ marginTop: 10, borderTop: '1px solid rgba(243,238,226,0.2)', paddingTop: 6 }}>
      <div style={{ fontWeight: 600 }}>Ink</div>
      <div style={{ ...rij, opacity: 0.85 }}>
        {lijst.length} knopen{d.actief ? ` · nu: ${d.knoop}` : ''}
      </div>
      <div style={rij}>
        <select value={knoop} onChange={(e) => setKnoop(e.target.value)} style={{ ...knop, flex: 1, minWidth: 0, fontSize: 12 }}>
          {lijst.map((k) => (
            <option key={k} value={k}>
              {k}
            </option>
          ))}
        </select>
        <button style={{ ...knop, fontSize: 12 }} onClick={() => startGesprek(knoop)}>
          Start
        </button>
        <button style={{ ...knop, fontSize: 12 }} onClick={start}>
          Log
        </button>
      </div>
      {log.map((r, i) => (
        <div key={i} style={{ marginTop: 3, fontSize: 11, opacity: 0.85, fontStyle: r.startsWith('(regie)') ? 'italic' : undefined }}>
          {r}
        </div>
      ))}
      {keuzes.map((k, i) => (
        <button key={i} style={{ ...knop, width: '100%', marginTop: 4, fontSize: 12 }} onClick={() => kies(i)}>
          {i + 1}. {k}
        </button>
      ))}
      <div style={rij}>
        <button style={{ ...knop, flex: 1, fontSize: 12 }} onClick={herstelVerhaal}>
          Verhaal opnieuw
        </button>
      </div>
      <div style={{ ...rij, opacity: 0.7, fontSize: 11 }}>Vergeet wie je al sprak (bezoektellers en keuzes).</div>
      <div style={{ ...rij, fontWeight: 600 }}>
        <span style={{ flex: 1 }}>Meldingen</span>
        {meldingen.length > 0 && (
          <button style={{ ...knop, height: 26, fontSize: 12 }} onClick={() => {
              meldingen.length = 0;
              setLog((l) => [...l]);
            }}>
            Wis
          </button>
        )}
      </div>
      {meldingen.length === 0 ? (
        <div style={{ ...rij, opacity: 0.7 }}>geen</div>
      ) : (
        meldingen.slice(-6).map((m, i) => (
          <div key={i} style={{ marginTop: 3, fontSize: 11, color: PALETTE.familie.hoofd }}>
            ⚠ {m.knoop}: {m.tekst}
          </div>
        ))
      )}
      <MeterSectie />
      <LotSectie seed={layout.seed} />
      <MaandregelSectie />
      <ZichtSectie layout={layout} />
      <AgentSectie layout={layout} />
      <MissieSectie layout={layout} />
      {layout.street.def.id === 'hangBac' && <JuniSectie layout={layout} />}
    </div>
  );
}

/** Eén regel zoals de lezer haar ziet, voor het testpaneel. */
function beschrijf(r: Regel): string {
  const acties = (r.acties ?? []).map((a) =>
    a.soort === 'tafel' ? `tafel ${a.plek}, ${a.gastheer}` : a.soort === 'tafel-uit' ? 'tafel uit' : a.soort === 'tempel' ? `tempel ${a.vraag}` : a.soort === 'schud' ? 'schud' : a.soort === 'bed' ? `bed ${a.plek}` : a.soort === 'boek' ? `boek ${a.wat}` : a.soort === 'arts' ? (a.weg ? 'arts weg' : 'arts') : a.soort === 'bed-envelop' ? 'envelop naar de arts' : a.soort === 'schenk' ? `${a.wie} schenkt voor ${a.voor}` : a.soort === 'drink' ? `${a.wie} drinkt` : 'envelop',
  );
  const extra = [...acties, r.wacht !== undefined && `wacht ${r.wacht}s`, r.geluid && `geluid ${r.geluid}`, ...Object.entries(r.tags).map(([k, v]) => `${k} ${v}`)]
    .filter(Boolean)
    .join(', ');
  const kop = r.soort === 'zin' ? `${r.personage.naam}${r.uitdrukking ? ` (${r.uitdrukking})` : ''}: ` : r.soort === 'vers' ? '(vers) ' : r.soort === 'stil' ? '(handeling) ' : '(regie) ';
  const tekst = r.soort === 'vers' && r.vertaling ? `${r.tekst} / ${r.vertaling}` : r.tekst;
  return kop + tekst + (extra ? `  [${extra}]` : '');
}

/** Meters (hoofdstuk 9). Verborgen in het spel (pijler 3), hier zichtbaar en te verschuiven. */
function MeterSectie() {
  const waarden = useGameValue((g) => METERS.map((m) => g.meters[m]).join(','));
  const w = spelWereld(game, () => 0);
  return (
    <>
      <div style={{ ...rij, fontWeight: 600, marginTop: 8 }}>
        <span style={{ flex: 1 }}>Meters</span>
        <button style={{ ...knop, height: 26, fontSize: 12 }} onClick={() => {
            Object.assign(game.meters, startMeters());
            game.maandStand = nieuweMaandStand();
          }}>
          Startwaarden (mei)
        </button>
      </div>
      {METER_DEFS.map((d) => (
        <div key={d.naam} style={rij} data-waarden={waarden}>
          <span style={{ flex: 1 }}>
            <b>{d.code}</b> {d.label !== d.code && d.label}
            <span style={{ opacity: 0.6, fontSize: 11 }}> {d.max === Infinity ? `≥ ${d.min}` : `${d.min}–${d.max}`}</span>
          </span>
          <button style={{ ...knop, height: 26, minWidth: 28 }} onClick={() => (game.meters[d.naam] = begrens(d.naam, w.meter(d.naam) - 1))}>
            −
          </button>
          <b style={{ minWidth: 28, textAlign: 'right' }}>{w.meter(d.naam)}</b>
          <button style={{ ...knop, height: 26, minWidth: 28 }} onClick={() => (game.meters[d.naam] = begrens(d.naam, w.meter(d.naam) + 1))}>
            +
          </button>
        </div>
      ))}
      <div style={{ ...rij, opacity: 0.7, fontSize: 12 }} data-waarden={waarden}>
        Geld op het scherm: {geldTekst(w.meter('geld'))}
      </div>
    </>
  );
}

/** Lotsysteem (hoofdstuk 12, stap 2): wat Xin xăm en Bói Kiều nu zouden zeggen. */
function LotSectie({ seed }: { seed: number }) {
  const stand = useGameValue((g) =>
    JSON.stringify([g.meters, g.clock.maand, g.clock.dag, g.lot, g.maandStand.verloop.klussen.laatste]),
  );
  const c = game.clock;
  const mag = kanVragen(game.lot, c);
  const l = game.lot.laatst;
  return (
    <div data-stand={stand}>
      <div style={{ ...rij, fontWeight: 600, marginTop: 8 }}>
        <span style={{ flex: 1 }}>Lot</span>
        <button style={{ ...knop, height: 26, fontSize: 12 }} onClick={() => (game.lot = nieuwLot())}>
          Vergeet vraag
        </button>
      </div>
      {VRAGEN.map((v) => (
        <div key={v} style={rij}>
          <span style={{ flex: 1 }}>
            Xin xăm <b>{v}</b>: {lot(game.meters, v)} <span style={{ opacity: 0.6 }}>· stokje {stokje(seed, c.maand, c.dag, v)}</span>
          </span>
          <button style={{ ...knop, height: 26, fontSize: 12, opacity: mag ? 1 : 0.4 }} onClick={() => vraagNu(game.lot, c, v)}>
            Vraag
          </button>
        </div>
      ))}
      <div style={{ ...rij, opacity: 0.8, fontSize: 12 }}>
        {mag ? 'Vandaag nog geen vraag' : `Vandaag al gevraagd${l ? ` (${l.vraag})` : ''}: morgen weer`}
      </div>
      <div style={rij}>
        <button style={{ ...knop, flex: 1, height: 28, fontSize: 12 }} onClick={() => startGesprek('test_xinxam')}>
          Speel Xin xăm (3 vragen)
        </button>
        <button style={{ ...knop, flex: 1, height: 28, fontSize: 12 }} onClick={() => startGesprek('test_kieu')}>
          Speel Bói Kiều
        </button>
      </div>
      <div style={rij}>
        <button style={{ ...knop, flex: 1, height: 28, fontSize: 12 }} onClick={() => startGesprek('test_tempel')}>
          Tempelbeeld: schud de koker
        </button>
        <button style={{ ...knop, flex: 1, height: 28, fontSize: 12 }} onClick={() => startGesprek('test_bed')}>
          Bedbeeld (ziekenhuis)
        </button>
      </div>
      <div style={rij}>
        <button style={{ ...knop, flex: 1, height: 28, fontSize: 12 }} onClick={() => startGesprek('zh_mei')}>
          Speel De eerste envelop
        </button>
        <OpeningFooi />
      </div>
      <div style={{ ...rij, gap: 4 }}>
        <span style={{ fontSize: 12, opacity: 0.8 }}>Bed, Th:</span>
        {[0, 2, 4, 6, 7].map((th) => (
          <button key={th} style={{ ...knop, height: 26, fontSize: 11, padding: '0 8px' }} onClick={() => (game.meters.th = bedSpel.th = th)}>
            {th}
          </button>
        ))}
      </div>
      <div style={{ ...rij, flexWrap: 'wrap', gap: 4 }}>
        {KIEU_PROEFSTANDEN.map(([groep, m]) => (
          <button key={groep} style={{ ...knop, height: 26, fontSize: 11, padding: '0 6px' }} onClick={() => Object.assign(game.meters, m)}>
            {groep}
          </button>
        ))}
      </div>
      <div style={rij}>
        Bói Kiều: <b>{kieuGroep(game.meters, game.maandStand.verloop.klussen.laatste)}</b>
        <span style={{ opacity: 0.6, fontSize: 12 }}>(laatste klus: {game.maandStand.verloop.klussen.laatste ?? 'geen'})</span>
      </div>
    </div>
  );
}

let volgTeller = 0;

/** Proefscène De overdracht (10.4 stap 5): bij het dichtste eetstalletje. Ook voor de proefmissie. */
function zetOverdrachtScene(layout: Layout) {
  if (game.mode !== 'lopen') return;
  const col = buildColliders(layout);
  const s = zetOverdracht(layout, (x, z) => !col.clampToWalkable(x, z, 0).moved, game.duc, game.time);
  if (!s) return;
  npc.kijkers = [...s.klanten.leden, s.o.lam];
  npc.volgen = null;
  npc.klanten = s.klanten;
  npc.overdracht = s.o;
  game.duc.x = s.duc.x;
  game.duc.z = s.duc.z;
  game.duc.yaw = s.duc.yaw;
  game.kegels = true;
  game.verdachtProef = false;
}

/** Missies (hoofdstuk 11, stap 2): de stand, en de proefmissie aanbieden en starten. */
function MissieSectie({ layout }: { layout: Layout }) {
  const info = useGameValue((g) =>
    MISSIES.map((d) => {
      const s = g.missies.stand[d.id];
      const stap = g.missies.lopend === d.id ? `, step ${g.missies.stap + 1}/${d.stappen.length} (${d.stappen[g.missies.stap].soort})` : '';
      return `${d.id}: ${s}${stap}`;
    }).join(' · ') + (g.missieRij.length ? ` | waiting: ${g.missieRij.join(', ')}` : ''),
  );
  const k = { ...knop, height: 26, fontSize: 12, flex: 1, minWidth: 0, padding: '0 4px' };
  return (
    <div style={{ marginTop: 10, borderTop: '1px solid rgba(243,238,226,0.2)', paddingTop: 6 }}>
      <div style={{ ...rij, fontWeight: 600 }}>Missies</div>
      <div style={rij}>
        <button style={k} onClick={() => startGesprek('test_bied_proef')}>
          Bied (Ink)
        </button>
        <button
          style={k}
          onClick={() => {
            // De proefmissie aanbieden en Đức naast haar beginpunt zetten: de wereld start haar
            if (game.mode !== 'lopen') return;
            bied(game.missies, MISSIES, 'proef');
            const col = buildColliders(layout);
            const p = missiePlekken(layout, (x, z) => !col.clampToWalkable(x, z, 0).moved)[zoek(MISSIES, 'proef').begin];
            if (!p) return;
            game.duc.x = p.x + 1.5;
            game.duc.z = p.z;
          }}
        >
          Start proef
        </button>
        <button
          style={k}
          onClick={() => {
            // Bún chả (mei): Đức naast het hotel van Mark en Jodie; de missie begint daar vanzelf (7–19 u)
            if (game.mode !== 'lopen') return;
            const col = buildColliders(layout);
            const p = missiePlekken(layout, (x, z) => !col.clampToWalkable(x, z, 0).moved).hotel;
            if (!p) return;
            game.duc.x = p.x + 1.5;
            game.duc.z = p.z + 1;
          }}
        >
          To hotel
        </button>
        <button
          style={k}
          onClick={() => {
            // Bún chả als gelukt markeren (zonder meters), om K2 bij Bà Hạnh te proeven
            if (game.missies.lopend === 'bun_cha') {
              game.missies.lopend = null;
              game.missies.stap = 0;
              ruimOp();
            }
            game.missies.stand.bun_cha = 'gelukt';
          }}
        >
          Bún chả done
        </button>
        <button
          style={k}
          onClick={() => {
            game.missies = nieuweMissies(MISSIES);
            game.missieRij = [];
            game.notities = [];
            ruimOp();
          }}
        >
          Reset
        </button>
      </div>
      <div style={{ fontSize: 11 }}>{info}</div>
    </div>
  );
}

/** Juni (hoofdstuk 17): naar de nieuwe plekken, met de eigen scooter ernaast. */
function JuniSectie({ layout }: { layout: Layout }) {
  const k = { ...knop, height: 26, fontSize: 12, flex: 1, minWidth: 0, padding: '0 4px' };
  const naar = (id: string) => {
    if (game.mode !== 'lopen') return;
    const col = buildColliders(layout);
    const p = missiePlekken(layout, (x, z) => !col.clampToWalkable(x, z, 0.3).moved)[id];
    if (!p) return;
    game.duc.x = p.x;
    game.duc.z = p.z;
    if (!game.eigen) {
      const q = col.resolve(p.x + 1.2, p.z, 0.45);
      game.scooter.x = q.x;
      game.scooter.z = q.z;
      game.scooter.speed = 0;
    }
  };
  return (
    <div style={{ marginTop: 10, borderTop: '1px solid rgba(243,238,226,0.2)', paddingTop: 6 }}>
      <div style={{ ...rij, fontWeight: 600 }}>Juni (17)</div>
      <div style={rij}>
        <button style={k} onClick={() => naar('ngo')}>To alley</button>
        <button style={k} onClick={() => naar('apotheek')}>To pharmacy</button>
        <button style={k} onClick={() => naar('trada')}>To tea stall</button>
      </div>
    </div>
  );
}

/** Zicht (hoofdstuk 10, stap 3): kijkers neerzetten om de kegels te proeven, tot de proefscène er is. */
const PROEF_KIJKERS: [KijkerSoort, string][] = [['klant', 'Klant'], ['bewaker', 'Bewaker'], ['agent', 'Agent'], ['doelwit', 'Doelwit']];
function ZichtSectie({ layout }: { layout: Layout }) {
  const info = useGameValue(() =>
    npc.kijkers.map((w) => `${w.naam ?? w.k.soort} ${merkStand(w.m)} ${w.m.waarde.toFixed(2)}`).join(' · ') +
      `|${game.kegels}|${game.verdachtProef}|` +
      (npc.klanten ? `Klanten: aandacht ${npc.klanten.aandacht.toFixed(2)}, ${npc.klanten.eten ? `eten (nog ${Math.max(0, npc.klanten.rustTot - game.time).toFixed(0)} s)` : rusteloos(npc.klanten) ? 'rusteloos' : 'bezig'}${npc.klanten.volgen ? ', volgen' : ''}` : '') +
      '|' +
      (npc.overdracht
        ? `Overdracht: ${npc.overdracht.klaar ? 'klaar' : npc.overdracht.vast > 0 ? `geven ${npc.overdracht.vast.toFixed(1)} / ${OVERDRACHT_S} s` : 'nog niet'}` +
          (npc.overdracht.gezienDoor.length ? `, gezien door ${npc.overdracht.gezienDoor.join(' en ')}` : npc.overdracht.klaar ? ', niemand zag het' : '')
        : '') +
      '|' +
      (npc.volgen
        ? `Following Lực to ${npc.volgen.naar}: ${npc.volgen.afstand.toFixed(0)} m, ` +
          (npc.volgen.uitkomst === 'gemerkt'
            ? 'HE SAW YOU'
            : npc.volgen.uitkomst === 'kwijt'
              ? `LOST (${npc.volgen.reden})`
              : npc.volgen.uitkomst === 'aangekomen'
                ? 'arrived: success'
                : `${npc.volgen.fase === 'lopen' ? `looks back in ${npc.volgen.klok.toFixed(1)} s` : 'looking back'}` +
                  (npc.volgen.uitZicht > 0 ? `, out of sight ${npc.volgen.uitZicht.toFixed(1)} s` : ''))
        : ''),
  );
  const volgen = () => {
    // Volgen (10.4 stap 6): Lực begint 8 m vóór Đức; elke klik een nieuwe (seedbare) reeks omkijkmomenten
    if (game.mode !== 'lopen') return;
    const col = buildColliders(layout);
    npc.volgen = nieuwVolgen(layout, (x, z) => !col.clampToWalkable(x, z, 0).moved, game.duc, createRng(layout.seed).fork(`volgen:${volgTeller++}`));
    npc.kijkers = [npc.volgen.doel];
    npc.klanten = null;
    npc.overdracht = null;
    game.kegels = true;
    game.verdachtProef = false;
  };
  const overdracht = () => zetOverdrachtScene(layout);
  const k = { ...knop, height: 26, fontSize: 12, flex: 1, minWidth: 0 };
  const aan = (b: boolean) => (b ? { background: 'rgba(243,238,226,0.35)' } : {});
  const zet = (soort: KijkerSoort) => {
    // 5 m vóór Đức, met het gezicht naar hem toe
    const f = focus(game);
    const yaw = game.mode === 'rijden' ? game.scooter.yaw : game.duc.yaw;
    const x = f.x + Math.sin(yaw) * 5, z = f.z + Math.cos(yaw) * 5;
    if (npc.kijkers.length >= MAX_KIJKERS) npc.kijkers.shift();
    npc.kijkers.push(nieuweKijker(soort, x, z, yaw + Math.PI));
  };
  const [lijst, , , klantInfo, overdrachtInfo, volgInfo] = info.split('|');
  const klanten = () => {
    // Twee klanten 3 m vóór Đức, kijkend naar een punt 3 m verder (een gevel, de etalage)
    const f = focus(game);
    const yaw = game.mode === 'rijden' ? game.scooter.yaw : game.duc.yaw;
    const g = nieuweGroep(f.x + Math.sin(yaw) * 3, f.z + Math.cos(yaw) * 3, { x: f.x + Math.sin(yaw) * 6, z: f.z + Math.cos(yaw) * 6 });
    npc.kijkers = npc.kijkers.filter((w) => !npc.klanten?.leden.includes(w)).slice(-(MAX_KIJKERS - g.leden.length));
    npc.kijkers.push(...g.leden);
    npc.klanten = g;
    npc.overdracht = null;
    npc.volgen = null;
  };
  return (
    <div style={{ marginTop: 10, borderTop: '1px solid rgba(243,238,226,0.2)', paddingTop: 6 }}>
      <div style={{ ...rij, fontWeight: 600 }}>Zicht (kijkers)</div>
      <div style={rij}>
        <button style={{ ...k, padding: '0 4px' }} onClick={klanten}>
          Klanten
        </button>
        {PROEF_KIJKERS.filter(([s]) => s !== 'klant').map(([soort, naam]) => (
          <button key={soort} style={{ ...k, padding: "0 4px" }} onClick={() => zet(soort)}>
            {naam}
          </button>
        ))}
      </div>
      <div style={rij}>
        <button style={{ ...k, ...aan(game.kegels) }} onClick={() => (game.kegels = !game.kegels)}>
          Kegels tonen
        </button>
        <button style={{ ...k, ...aan(game.verdachtProef) }} onClick={() => (game.verdachtProef = !game.verdachtProef)}>
          Verdacht doen
        </button>
        <button
          style={k}
          onClick={() => {
            npc.kijkers = [];
            npc.klanten = null;
            npc.overdracht = null;
            npc.volgen = null;
          }}
        >
          Weg
        </button>
      </div>
      <div style={rij}>
        <button style={{ ...k, padding: '0 4px' }} onClick={overdracht}>
          Overdracht
        </button>
        <button
          style={{ ...k, padding: '0 4px' }}
          onClick={() => {
            // Klanten meteen rusteloos: klaar met eten, aandacht net boven de grens
            const g = npc.klanten;
            if (!g) return;
            g.rustTot = 0;
            g.aandacht = Math.max(g.aandacht, RUSTELOOS_VANAF + 0.05);
          }}
        >
          Rusteloos
        </button>
        <button style={{ ...k, padding: '0 4px' }} onClick={volgen}>
          Volgen
        </button>
      </div>
      {volgInfo && <div style={{ fontSize: 11 }}>{volgInfo}</div>}
      {overdrachtInfo && <div style={{ fontSize: 11 }}>{overdrachtInfo}</div>}
      {klantInfo && <div style={{ fontSize: 11 }}>{klantInfo}</div>}
      <div style={{ fontSize: 11, opacity: 0.8 }}>{lijst || 'Geen kijkers. Ze komen 5 m vóór Đức te staan en kijken naar hem.'}</div>
    </div>
  );
}

/**
 * Een proefagent 8 m vóór Đức langs de straat, naar hem toe gekeerd (16.4 stap 2). `voet` loopt
 * heen en weer; `verkeer` staat stil met de stok en heeft een dienstscooter. Hij blijft tot Weg.
 */
function proefAgent(layout: Layout, rol: 'voet' | 'verkeer') {
  const st = layout.street;
  const f = focus(game);
  const { s, d } = st.project(f.x, f.z);
  const s0 = Math.min(st.length - 2, s + 8);
  const p: Post = { id: `proef_${rol}`, rol, s: s0, s1: rol === 'voet' ? Math.min(st.length - 2, s0 + 10) : undefined, d, van: 0, tot: 48 * 60 };
  if (rol === 'verkeer') p.scooter = { s: s0 + 2.5, d: d >= 0 ? d + 0.8 : d - 0.8 };
  const a = nieuweAgent(p, st);
  a.yaw = Math.atan2(f.x - a.x, f.z - a.z);
  npc.agenten = npc.agenten.filter((b) => b.post.id !== p.id);
  if (npc.agenten.length >= MAX_AGENTEN) npc.agenten.shift();
  npc.agenten.push(a);
}

/** Agenten op straat (hoofdstuk 16, stap 1): wie er staat, de stand en merken (alleen hier als getal). */
function AgentSectie({ layout }: { layout: Layout }) {
  const plek = plekVan(layout.street);
  const info = useGameValue(() => {
    const f = focus(game);
    const dag = speldagVan(game.clock.maand, game.clock.dag);
    const lijst = npc.agenten
      .map((a) => `${a.post.id}${a.opScooter ? ' (scooter)' : ''}: ${a.stand} ${a.merken.toFixed(2)}, ${Math.hypot(a.x - f.x, a.z - f.z).toFixed(0)} m`)
      .join(' · ');
    const h = game.agentGeheugen.herkendTot[plek];
    const herk = herkend(game.agentGeheugen, plek, dag) ? `herkend t/m speldag ${h} (nu ${dag})` : 'niet herkend';
    const a = game.agentGeheugen.aanhoudingen;
    const doen = straatDoen(game, layout.street);
    const wat = Object.entries(doen).filter(([, v]) => v).map(([k]) => k).join(', ');
    const m = game.agentGeheugen;
    const extra = `${m.beslag ? `; scooter op het bureau t/m speldag ${m.beslag.tot}` : ''}${m.bao !== null ? `; Bảo wacht op speldag ${m.bao}` : ''}${game.overtreding ? `; overtreding ${game.overtreding}` : ''}${npc.controle ? `; controlepost op ${npc.controle.s.toFixed(0)} m (${npc.controle.bron})` : ''}${game.lading ? '; lading' : ''}`;
    return `${lijst || 'Geen agent op deze plek, nu.'}|${herk}; aanhoudingen vandaag ${a.dag === dag ? a.n : 0}${extra}|Đức: ${wat || 'niets'}|${agentLog.join(' · ')}`;
  });
  const [lijst, herk, doen, log] = info.split('|');
  const k = { ...knop, height: 26, fontSize: 12, flex: 1, minWidth: 0, padding: '0 4px' };
  return (
    <div style={{ marginTop: 10, borderTop: '1px solid rgba(243,238,226,0.2)', paddingTop: 6 }}>
      <div style={{ ...rij, fontWeight: 600 }}>Agenten (16)</div>
      <div style={rij}>
        <button style={k} onClick={() => (game.straatDaad = game.time)}>
          Daad
        </button>
        <button style={k} onClick={() => onthoud(game.agentGeheugen, plek, speldagVan(game.clock.maand, game.clock.dag))}>
          Herkend
        </button>
        <button style={k} onClick={() => (game.agentGeheugen = nieuwGeheugen())}>
          Vergeet
        </button>
      </div>
      <div style={rij}>
        <button style={k} onClick={() => proefAgent(layout, 'voet')}>
          Agent hier
        </button>
        <button style={k} onClick={() => proefAgent(layout, 'verkeer')}>
          + scooter
        </button>
        <button style={k} onClick={() => (npc.agenten = npc.agenten.filter((a) => !a.post.id.startsWith('proef')))}>
          Weg
        </button>
        <button
          style={k}
          onClick={() => {
            const f = focus(game);
            for (const a of npc.agenten) if (Math.hypot(a.x - f.x, a.z - f.z) <= HOORT_M) hoortFluit(a, f);
          }}
        >
          Jaag
        </button>
      </div>
      <div style={rij}>
        <button
          style={k}
          onClick={() => {
            // De dichtste agent houdt Đức nu aan (het gesprek uit ink/agent.ink)
            const f = focus(game);
            const a = [...npc.agenten].sort((p, q) => Math.hypot(p.x - f.x, p.z - f.z) - Math.hypot(q.x - f.x, q.z - f.z))[0];
            if (a && !game.aanhouding) houdAan(game, a, herkend(game.agentGeheugen, plek, speldagVan(game.clock.maand, game.clock.dag)));
          }}
        >
          Aanhouden
        </button>
        <button style={k} onClick={() => (game.agentGeheugen.bao = speldagVan(game.clock.maand, game.clock.dag))}>
          Bảo vandaag
        </button>
      </div>
      <div style={rij}>
        <button
          style={k}
          onClick={() => {
            // De proef Controlepost (16.1): 30 m vóór Đức in zijn rijrichting, en dozen achterop
            if (npc.controle) return haalControlepostWeg();
            const st = layout.street;
            const f = focus(game);
            const yaw = game.mode === 'rijden' ? game.scooter.yaw : game.duc.yaw;
            const { s } = st.project(f.x, f.z);
            const fr = st.frameAt(s);
            const richting = Math.sin(yaw) * fr.tx + Math.cos(yaw) * fr.tz >= 0 ? 1 : -1;
            zetControlepost(st, Math.max(4, Math.min(st.length - 4, s + richting * 30)), 'proef');
            game.lading = true;
          }}
        >
          Controlepost
        </button>
        <button style={k} onClick={() => (game.lading = !game.lading)}>
          Lading
        </button>
      </div>
      <div style={{ fontSize: 11 }}>{lijst}</div>
      <div style={{ fontSize: 11, opacity: 0.8 }}>{herk}</div>
      <div style={{ fontSize: 11, opacity: 0.8 }}>{doen}</div>
      {log && <div style={{ fontSize: 11, opacity: 0.8 }}>{log}</div>}
    </div>
  );
}

/** Maandregels (9.1): klussen en sporen melden, de envelop, de maand afsluiten, het logboek. */
function MaandregelSectie() {
  const stand = useGameValue((g) => JSON.stringify([g.maandStand.verloop, g.maandStand.sporen, g.maandStand.betrapt, g.maandStand.afgesloten, g.clock.maand]));
  const log = useGameValue((g) => g.maandStand.log);
  const s = game.maandStand;
  const k = { ...knop, height: 26, fontSize: 12, flex: 1, minWidth: 0 };
  const aan = (b: boolean) => (b ? { background: 'rgba(243,238,226,0.35)' } : {});
  return (
    <div style={{ marginTop: 10, borderTop: '1px solid rgba(243,238,226,0.2)', paddingTop: 6 }} data-stand={stand}>
      <div style={{ ...rij, fontWeight: 600 }}>
        <span style={{ flex: 1 }}>Maand: {MAANDEN[game.clock.maand]}</span>
        <span style={{ fontWeight: 400, fontSize: 12 }}>betrapt {s.betrapt}×</span>
      </div>
      <div style={rij}>
        <button style={{ ...k, ...aan(s.verloop.klussen.og) }} onClick={() => meldKlus(game, 'og')}>Klus OG</button>
        <button style={{ ...k, ...aan(s.verloop.klussen.ng) }} onClick={() => meldKlus(game, 'ng')}>Klus NG</button>
        <button style={{ ...k, ...aan(s.verloop.envelop) }} disabled={s.verloop.envelop} onClick={() => envelopNu(game)}>
          Envelop ({envelopPrijs(game.clock.maand, s.sporen)})
        </button>
      </div>
      <div style={{ ...rij, flexWrap: 'wrap', gap: 4 }}>
        {SPOREN.map((n) => (
          <button key={n} style={{ ...knop, height: 24, fontSize: 11, padding: '0 6px', ...aan(!!s.sporen[n]) }} onClick={() => (s.sporen[n] = !s.sporen[n])}>
            {n}
          </button>
        ))}
      </div>
      <div style={rij}>
        <button
          style={{ ...k, flex: 'none', padding: '0 10px' }}
          onClick={() => {
            const c = game.clock;
            sluitMaand(game, c.maand);
            if (c.maand < OKTOBER) {
              c.maand += 1;
              c.dag = 0;
              c.minuut = DAG_START;
            }
          }}
        >
          Maand afsluiten
        </button>
      </div>
      <EindeLijst />
      {log && (
        <div style={{ fontSize: 11, opacity: 0.85, lineHeight: 1.35 }}>
          <div style={{ fontWeight: 600 }}>Afsluiting {MAANDEN[log.maand]}</div>
          {log.regels.map((r, i) => (
            <div key={i}>
              {r.regel}
              {r.meter && ` — ${r.meter.toUpperCase()} ${r.van} → ${r.naar}`}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/** Eindes (9.1): welke Chính nu zou aanbieden, en wat er per einde nog ontbreekt. */
const INZET_CODE = { th: 'Th', ti: 'Tí', bu: 'Bu' } as const;
function EindeLijst() {
  const sleutel = useGameValue((g) => JSON.stringify([g.meters.th, g.meters.ti, g.meters.bu, g.maandStand.betrapt, g.maandStand.sporen]));
  const o = eindeOverzicht(game.meters, game.maandStand.betrapt, game.maandStand.sporen);
  return (
    <div style={{ fontSize: 12, margin: '4px 0', lineHeight: 1.4 }} data-sleutel={sleutel}>
      <div style={{ fontWeight: 600 }}>
        Eindes nu
        <span style={{ fontWeight: 400, opacity: 0.7 }}>
          {' '}
          · redbaar vanaf {(['th', 'ti', 'bu'] as const).map((k) => `${INZET_CODE[k]} ${o.grens[k]}`).join(', ')}
          {o.hefboom && ' (hefboom)'}
        </span>
      </div>
      {o.eindes.map((e) => (
        <div key={e.einde.naam} style={{ opacity: e.bereikbaar ? 1 : 0.55 }}>
          {e.bereikbaar ? '✓' : '✗'} {e.einde.naam}
          <span style={{ opacity: 0.75 }}>
            {' '}
            ({e.einde.gered.map((k) => INZET_CODE[k]).join(' + ')})
            {e.tekort.length > 0 && ` — ${e.tekort.map((t) => `${INZET_CODE[t.inzet]} ${t.nu}/${t.nodig}`).join(', ')}`}
          </span>
        </div>
      ))}
      {o.nietsOver && (
        <div style={{ fontWeight: 600 }}>
          → Niets over {o.reden === 'betrapt' ? '(twee keer betrapt)' : '(geen twee inzetten redbaar)'}
        </div>
      )}
    </div>
  );
}

/** Tafelbeeld (8.4 stap 2): handelingen afspelen; ze komen in een rij en wachten op elkaar. */
/** Gastheren: de personages met portretten, behalve Đức. Plek bepaalt hout en licht. */
const GASTHEREN = PERSONAGES.filter((p) => p.id !== 'duc' && p.uitdrukkingen.length).map((p) => p.id);
const GAST_PLEK: Record<string, string> = { hanh: 'zilverwinkel', thanh: 'familiehuis' };
const TEKENS_NL = {
  kopje: { gebarsten: 'gebarsten', groot: 'te groot', effen: 'effen', goed: 'goed porselein', familie: 'van de familie' },
  schenken: { niet: 'schenkt niet', half: 'half vol', vol: 'vol', eerst: 'eerst voor Đức', bij: 'schenkt bij' },
  schaaltje: { leeg: 'leeg', weg: 'weggeschoven', pitten: 'pitten', gember: 'gember', lotus: 'lotuszaad' },
  handen: { plat: 'plat bij zich', eigenKop: 'bij eigen kop', rustig: 'rustig', naarDuc: 'naar Đức', aanbieden: 'biedt aan' },
} as const;

function TafelSectie() {
  const t = useTafel();
  const [gekozen, setGekozen] = useState('hanh');
  const gast = t.open ? t.gastheer : gekozen;
  // 9.1: Bà Hạnh en Bảo volgen hun meter (OG, NG); de anderen hun scène (verhouding)
  const meter = GASTHEER_METER[gast];
  const w = useGameValue((g) => (meter ? waarde(g.meters, meter) : (g.verhouding[gast] ?? 0)));
  const v = useGameValue((g) => verhoudingVan(gast, g));
  const tafelFps = useGameValue((g) => g.stats.tafelFps);
  const tafelLaagste = useGameValue((g) => g.stats.tafelLaagste);
  const tk = theetekens(v);
  const k = { ...knop, flex: 1, minWidth: 0, fontSize: 12 };
  return (
    <div style={{ marginTop: 10, borderTop: '1px solid rgba(243,238,226,0.2)', paddingTop: 6 }}>
      <div style={{ ...rij, fontWeight: 600 }}>
        <span style={{ flex: 1 }}>Tafelbeeld</span>
        <button style={{ ...knop, height: 26, fontSize: 12 }} onClick={() => (t.open ? sluitTafel() : openTafel(GAST_PLEK[gekozen] ?? 'thuis', gekozen))}>
          {t.open ? 'Sluiten' : 'Openen'}
        </button>
      </div>
      {/* 8.4 stap 7: beelden per seconde aan tafel (doel ≥ 30); de laagste sinds het openen */}
      <div style={rij}>
        <span style={{ flex: 1, fontSize: 12 }}>FPS aan tafel (laagste)</span>
        <b style={{ color: tafelLaagste && tafelLaagste < 30 ? PALETTE.jubileum.hoofd : PALETTE.ziekenhuis.hoofd }}>
          {tafelFps ? `${tafelFps} (${tafelLaagste})` : '–'}
        </b>
      </div>
      <div style={rij}>
        <span style={{ fontSize: 12 }}>Gastheer</span>
        <select value={gast} disabled={t.open} onChange={(e) => setGekozen(e.target.value)} style={{ ...knop, flex: 1, minWidth: 0, fontSize: 12 }}>
          {GASTHEREN.map((id) => (
            <option key={id} value={id}>
              {personage(id)!.naam}
            </option>
          ))}
        </select>
      </div>
      {/* De meter van de gastheer (9.1) of, zonder meter, de verhouding uit de scène; de tekens volgen meteen */}
      <div style={rij}>
        <span style={{ fontSize: 12, width: 70 }}>{meter ? meterDef(meter).code : 'Scène'}</span>
        <input
          type="range"
          min={meter ? 0 : -2}
          max={meter ? 10 : 2}
          step={1}
          value={w}
          onChange={(e) => {
            const x = Number(e.target.value);
            if (meter) game.meters[meter] = begrens(meter, x);
            else game.verhouding[gast] = x;
          }}
          style={{ flex: 1 }}
        />
        <span style={{ fontSize: 12, width: 64, textAlign: 'right', whiteSpace: 'nowrap' }}>
          {meter ? `${w} → ` : ''}
          {v > 0 ? `+${v}` : v}
        </span>
      </div>
      <div style={{ ...rij, fontSize: 11, opacity: 0.75, display: 'block' }}>
        Kopje {TEKENS_NL.kopje[tk.kopje]} · {TEKENS_NL.schenken[tk.schenken]} · thee {tk.thee.kleur < 0.3 ? 'bleek' : tk.thee.kleur > 0.7 ? 'donker' : 'gewoon'}
        {tk.thee.damp ? ', damp' : ', geen damp'}
        {tk.thee.verseBladeren ? ', verse bladeren' : ''} · schaaltje {TEKENS_NL.schaaltje[tk.schaaltje]} · handen {TEKENS_NL.handen[tk.handen]}
      </div>
      {t.open && (
        <>
          <div style={rij}>
            <button style={k} onClick={() => doeHandeling({ soort: 'schenk', wie: 'gast', voor: 'duc' })}>
              {personage(t.gastheer)?.naam ?? 'Gast'} schenkt
            </button>
            <button style={k} onClick={() => doeHandeling({ soort: 'schenk', wie: 'duc', voor: 'gast' })}>
              Đức schenkt
            </button>
          </div>
          <div style={rij}>
            <button style={k} onClick={() => doeHandeling({ soort: 'drink', wie: 'duc' })}>
              Đức drinkt
            </button>
            <button style={k} onClick={() => doeHandeling({ soort: 'drink', wie: 'gast' })}>
              {personage(t.gastheer)?.naam ?? 'Gast'} drinkt
            </button>
            <button style={k} onClick={() => doeHandeling({ soort: 'envelop' })}>
              Envelop
            </button>
          </div>
        </>
      )}
    </div>
  );
}

/** 13.5 nr. 5: de fooi uit de opening (die nog niet bestaat) zet Thanh in mei bij het raam. */
function OpeningFooi() {
  const [, ververs] = useState(0);
  const aan = inkVar('opening_fooi') === true;
  const leugens = Number(inkVar('thanh_leugens') ?? 0);
  return (
    <label style={{ fontSize: 12, display: 'flex', alignItems: 'center', gap: 4 }}>
      <input
        type="checkbox"
        checked={aan}
        onChange={(e) => {
          zetInkVar('opening_fooi', e.target.checked);
          ververs((n) => n + 1);
        }}
      />
      opening_fooi (leugens: {leugens})
    </label>
  );
}

/** Hoofdstuk 14 stap 1: maandbeginnen en een kapotte save, om te proberen. */
function SaveSectie({ plek }: { plek: string }) {
  const [springen, setSpringen] = useState(false);
  const bewaard = useGameValue(() => `${maandbeginnen(plek).map((m) => MAANDEN[m]).join(', ') || 'geen'}${heeftKapot(plek) ? ' · kapotte save bewaard' : ''}`);
  const sleutel = plek === 'hangBac' ? 'gta-hanoi:save' : `gta-hanoi:save:${plek}`;
  return (
    <>
      <div style={{ fontSize: 11, opacity: 0.65, marginTop: 2 }}>Maandbegin: {bewaard}</div>
      <div style={rij}>
        <button
          style={{ ...knop, flex: 1, fontSize: 12 }}
          onClick={() => {
            if (!confirm(`Terug naar het begin van ${MAANDEN[game.clock.maand]}?`)) return;
            if (herstelMaandbegin(plek, game.clock.maand)) {
              stopBewaren(); // anders bewaart pagehide het huidige spel er weer overheen
              herlaad('verder');
            } else alert('Geen maandbegin voor deze maand');
          }}
        >
          Maandbegin terug
        </button>
        <button
          style={{ ...knop, flex: 1, fontSize: 12 }}
          onClick={() => {
            if (!confirm('Save onleesbaar maken en herladen?')) return;
            localStorage.setItem(sleutel, '{"versie": 1, "clock": kapot');
            stopBewaren(); // anders bewaart pagehide het huidige spel er weer overheen
            location.reload();
          }}
        >
          Maak save kapot
        </button>
      </div>
      <div style={rij}>
        <button style={{ ...knop, flex: 1, fontSize: 12 }} onClick={() => setSpringen(true)}>
          Sprongmenu
        </button>
        {inSprong() && (
          <button style={{ ...knop, flex: 1, fontSize: 12 }} onClick={verlaatSprong}>
            Uit de sprong
          </button>
        )}
      </div>
      {springen && <SprongMenu onClose={() => setSpringen(false)} />}
    </>
  );
}

