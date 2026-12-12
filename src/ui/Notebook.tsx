import { useMemo, useState, type CSSProperties } from 'react';
import { PALETTE } from '../core/palette';
import { DAGEN, MAANDEN, formatTijd } from '../game/clock';
import { game, moetPauzeren } from '../game/state';
import type { Layout } from '../world/generate';
import { parcelFrame } from '../world/facades';
import { ZIJSTRAAT_DIEPTE } from '../world/collision';
import { useGameValue } from './useGameValue';
import { useKwaliteit, zetKwaliteit } from '../core/quality';
import { buildColliders } from '../world/collision';
import { MISSIES } from '../missie/missies';
import { missiePlekken } from '../missie/plekken';
import { bezoekNu, kanBezoeken, notitieRegel, stapDoel } from '../missie/spel';
import { dialoogNu } from '../dialog/dialoog';
import { useVolume, zetVolume } from '../core/volume';
import { herstelMaandbegin, maandbeginnen, saveGame, stopBewaren } from '../game/save';
import { herlaad } from './Titel';
import { inSprong, verlaatSprong } from '../game/sprongModus';

const P = PALETTE;

/** Plekken die je op de kaart kunt aanduiden: de sleutelpanden, net voor hun deur. */
function plekken(layout: Layout) {
  return layout.keys.map((k) => {
    const f = parcelFrame(layout.street, k);
    const [x, , z] = f.world(0, 0, 1.6);
    return { id: k.id, naam: k.naamEn, x, z };
  });
}

/**
 * Đứcs notitieboek (5.1): kalender (dag en uur) en een stadskaart waarop je een doel aanduidt.
 * Open = klok stil. De vormgeving volgt later; dit is de werkende versie.
 */
export function Notebook({ layout }: { layout: Layout }) {
  const [open, setOpen] = useState(false);
  const toggle = (v: boolean) => {
    setOpen(v);
    game.pauzeMenu = v;
    game.pauze = moetPauzeren(game);
  };
  return (
    <>
      <button
        aria-label="Notebook"
        style={{
          position: 'fixed',
          top: 'calc(8px + env(safe-area-inset-top))',
          right: 'calc(10px + env(safe-area-inset-right))',
          zIndex: 9,
          width: 48,
          height: 48,
          borderRadius: 10,
          border: `2px solid ${P.westerlingen.hoofd}55`,
          background: `${P.stad.basis}aa`,
          fontSize: 24,
          touchAction: 'manipulation',
        }}
        onPointerDown={(e) => e.stopPropagation()}
        onClick={() => toggle(!open)}
      >
        📓
      </button>
      {open && <Pages layout={layout} onClose={() => toggle(false)} />}
    </>
  );
}

const blad: CSSProperties = {
  background: P.westerlingen.hoofd,
  color: P.stad.basis,
  borderRadius: 8,
  padding: 12,
  boxSizing: 'border-box',
  height: '100%',
  overflow: 'hidden',
};

/**
 * Het tabblad Menu (14.1): Graphics, Sound, Restart month, Title screen. Geen apart pauzemenu:
 * het notitieboek zet de klok al stil.
 */
function MenuBlad({ layout }: { layout: Layout }) {
  const plek = layout.street.def.id;
  const volume = useVolume();
  const maand = useGameValue((g) => g.clock.maand);
  const [vraag, setVraag] = useState(false);
  const sprong = inSprong();
  const kanOpnieuw = useMemo(() => !sprong && maandbeginnen(plek).includes(maand), [plek, maand, sprong]);
  const opnieuw = () => {
    if (!herstelMaandbegin(plek, maand)) return;
    stopBewaren(); // anders bewaart pagehide het spel van nu er weer overheen
    herlaad('verder');
  };
  const naarTitel = () => {
    if (sprong) return verlaatSprong(); // uit de sprong: het titelscherm van het echte spel
    game.laatstBewaard = saveGame(game, layout.seed, game.doel, plek).savedAt;
    stopBewaren();
    location.reload(); // zonder startteken: het titelscherm, met Continue
  };
  return (
    <div style={{ flex: 1, overflowY: 'auto', fontSize: 14 }}>
      <Graphics />
      <div style={{ marginTop: 14 }}>
        <div style={{ fontSize: 13, marginBottom: 4 }}>Sound</div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <input
            type="range"
            min={0}
            max={100}
            step={5}
            value={Math.round(volume * 100)}
            onChange={(e) => zetVolume(Number(e.target.value) / 100)}
            style={{ flex: 1, accentColor: P.stad.basis }}
            aria-label="Sound"
          />
          <span style={{ width: 40, textAlign: 'right', fontSize: 13 }}>{Math.round(volume * 100)} %</span>
        </div>
      </div>
      <div style={{ display: 'flex', gap: 8, marginTop: 16, alignItems: 'center', flexWrap: 'wrap' }}>
        {vraag ? (
          <>
            <span style={{ fontSize: 13 }}>You lose everything since Thursday morning.</span>
            <button style={bezoekKnop} onClick={opnieuw}>
              Restart
            </button>
            <button style={{ ...bezoekKnop, background: 'transparent', color: P.stad.basis, textDecoration: 'underline' }} onClick={() => setVraag(false)}>
              Not yet
            </button>
          </>
        ) : (
          <>
            {kanOpnieuw && (
              <button style={bezoekKnop} onClick={() => setVraag(true)}>
                Restart month
              </button>
            )}
            <button style={bezoekKnop} onClick={naarTitel}>
              Title screen
            </button>
          </>
        )}
      </div>
    </div>
  );
}

/** Kwaliteit (6.1): de speler kiest; het spel schakelt nooit vanzelf. */
function Graphics() {
  const k = useKwaliteit();
  const knop = (aan: boolean): CSSProperties => ({
    flex: 1,
    height: 32,
    borderRadius: 6,
    border: `1px solid ${P.stad.basis}55`,
    background: aan ? P.stad.basis : 'transparent',
    color: aan ? P.westerlingen.hoofd : P.stad.basis,
    font: 'inherit',
    fontSize: 13,
  });
  return (
    <div style={{ marginTop: 4 }}>
      <div style={{ fontSize: 13, marginBottom: 4 }}>Graphics</div>
      <div style={{ display: 'flex', gap: 6 }}>
        <button style={knop(k === 'hoog')} onClick={() => zetKwaliteit('hoog')}>
          High
        </button>
        <button style={knop(k === 'laag')} onClick={() => zetKwaliteit('laag')}>
          Low
        </button>
      </div>
    </div>
  );
}

const bezoekKnop: CSSProperties = { height: 28, padding: '0 12px', borderRadius: 6, border: 'none', background: PALETTE.stad.basis, color: PALETTE.westerlingen.hoofd, font: 'inherit', fontSize: 13 };

function Pages({ layout, onClose }: { layout: Layout; onClose: () => void }) {
  const klok = useGameValue((g) => ({ ...g.clock }));
  const doel = useGameValue((g) => g.doel);
  const speler = useGameValue((g) => (g.mode === 'rijden' ? [g.scooter.x, g.scooter.z] : [g.duc.x, g.duc.z]).map((v) => Math.round(v)).join(','));
  const st = layout.street;
  const plaatsen = useMemo(() => plekken(layout), [layout]);
  const missiePlaatsen = useMemo(() => {
    const col = buildColliders(layout);
    return missiePlekken(layout, (x, z) => !col.clampToWalkable(x, z, 0).moved);
  }, [layout]);
  // Hoofdstuk 11: deze maand (missies en notities). Opnieuw lezen bij elke verandering.
  const maand = useGameValue((g) =>
    JSON.stringify({ m: MISSIES.map((d) => notitieRegel(g, d.id)), l: g.missies.lopend, s: g.missies.stap, n: g.notities }),
  );
  const { m: regels, n: notities } = JSON.parse(maand) as { m: (ReturnType<typeof notitieRegel>)[]; n: { maand: number; tekst: string }[] };
  const [blad2, setBlad2] = useState<'maand' | 'kaart' | 'menu'>('maand');
  // Het ziekenhuisbezoek (13.1): op de laatste speldag kan Đức zelf gaan; daarna eindigt de maand
  const bezoek = useGameValue((g) => (dialoogNu().actief ? null : kanBezoeken(g)));
  const [bevestig, setBevestig] = useState(false);
  const wijs = (i: number) => {
    // Tik op een missie: de lampion naar haar beginpunt, of naar de lopende stap
    const d = MISSIES[i];
    const p = game.missies.lopend === d.id ? stapDoel(game, missiePlaatsen) : missiePlaatsen[d.begin];
    if (p) game.doel = { x: p.x, z: p.z, naam: p.naam, missie: game.missies.lopend === d.id };
  };
  const beginpunten = MISSIES.map((d, i) => ({ d, r: regels[i] })).filter(({ r }) => r && !r.klaar && r.regel !== 'Now.');

  // Kaartvenster in wereldmeters
  const pts = st.def.points;
  const minX = Math.min(...pts.map((p) => p[0])) - 20;
  const maxX = Math.max(...pts.map((p) => p[0])) + 20;
  const minZ = Math.min(...pts.map((p) => p[1])) - 45;
  const maxZ = Math.max(...pts.map((p) => p[1])) + 45;
  const zijstraten = st.def.gaps
    .filter((g) => g.width >= 2)
    .map((g) => {
      const [ax, az] = st.pointAt(g.s, g.side * st.halfRoad);
      const [bx, bz] = st.pointAt(g.s, g.side * (st.frontage + ZIJSTRAAT_DIEPTE + 10));
      return { key: `${g.side}${g.s}`, ax, az, bx, bz, w: g.width, naam: g.name };
    });
  const [sx, sz] = speler.split(',').map(Number);

  const kies = (e: React.PointerEvent<SVGSVGElement>) => {
    const svg = e.currentTarget;
    const pt = svg.createSVGPoint();
    pt.x = e.clientX;
    pt.y = e.clientY;
    const m = svg.getScreenCTM();
    if (!m) return;
    const w = pt.matrixTransform(m.inverse());
    // Dichtbij een bekende plek? Dan die plek.
    const dichtst = plaatsen.reduce<{ p: (typeof plaatsen)[0] | null; d: number }>(
      (best, p) => {
        const d = Math.hypot(p.x - w.x, p.z - w.y);
        return d < best.d ? { p, d } : best;
      },
      { p: null, d: 20 },
    );
    if (dichtst.p) game.doel = { x: dichtst.p.x, z: dichtst.p.z, naam: dichtst.p.naam };
    else {
      const { s } = st.project(w.x, w.y);
      const [x, z] = st.pointAt(s, 0);
      game.doel = { x, z };
    }
  };

  return (
    <div
      style={{ position: 'fixed', inset: 0, zIndex: 30, background: `${P.stad.basis}cc`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
      onPointerDown={(e) => e.stopPropagation()}
    >
      <div style={{ display: 'flex', gap: 8, width: 'min(92vw, 760px)', height: 'min(84vh, 340px)' }}>
        {/* Linkerblad: kalender */}
        <div style={{ ...blad, width: 200, flex: 'none' }}>
          <div style={{ fontSize: 18, fontWeight: 600 }}>{MAANDEN[klok.maand]}</div>
          <div style={{ fontSize: 28, marginTop: 6 }}>{formatTijd(klok)}</div>
          <div style={{ marginTop: 10, display: 'flex', flexDirection: 'column', gap: 6 }}>
            {DAGEN.map((d, i) => (
              <div
                key={d}
                style={{
                  padding: '6px 8px',
                  borderRadius: 6,
                  background: i === klok.dag ? P.familie.hoofd : 'transparent',
                  textDecoration: i < klok.dag ? 'line-through' : undefined,
                  opacity: i < klok.dag ? 0.5 : 1,
                  border: `1px solid ${P.stad.basis}33`,
                }}
              >
                {d}
              </div>
            ))}
          </div>
          <button
            style={{ marginTop: 12, width: '100%', height: 36, borderRadius: 6, border: 'none', background: P.stad.basis, color: P.westerlingen.hoofd, font: 'inherit' }}
            onClick={onClose}
          >
            Close
          </button>
        </div>
        {/* Rechterblad: deze maand (11.1) of de stadskaart */}
        <div style={{ ...blad, flex: 1, display: 'flex', flexDirection: 'column' }}>
          <div style={{ display: 'flex', gap: 6, marginBottom: 6 }}>
            {(['maand', 'kaart', 'menu'] as const).map((b) => (
              <button
                key={b}
                onClick={() => setBlad2(b)}
                style={{
                  flex: 1,
                  height: 28,
                  borderRadius: 6,
                  border: `1px solid ${P.stad.basis}55`,
                  background: blad2 === b ? P.stad.basis : 'transparent',
                  color: blad2 === b ? P.westerlingen.hoofd : P.stad.basis,
                  font: 'inherit',
                  fontSize: 13,
                }}
              >
                {b === 'maand' ? 'This month' : b === 'kaart' ? 'Map' : 'Menu'}
              </button>
            ))}
          </div>
          {blad2 === 'menu' && <MenuBlad layout={layout} />}
          {blad2 === 'maand' && (
            <div style={{ flex: 1, overflowY: 'auto', fontSize: 14 }}>
              {regels.every((r) => !r) && <div style={{ opacity: 0.6 }}>Nothing yet. Somebody will call.</div>}
              {MISSIES.map((d, i) => {
                const r = regels[i];
                if (!r) return null;
                return (
                  <div key={d.id} onClick={() => !r.klaar && wijs(i)} style={{ padding: '4px 0', borderBottom: `1px solid ${P.stad.basis}22`, cursor: r.klaar ? 'default' : 'pointer' }}>
                    <div style={{ textDecoration: r.klaar ? 'line-through' : undefined, opacity: r.klaar ? 0.5 : 1 }}>{r.titel}</div>
                    {r.regel && <div style={{ fontSize: 12, opacity: 0.7 }}>{r.regel}</div>}
                    {bezoek === d.id && (
                      <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginTop: 4 }} onClick={(e) => e.stopPropagation()}>
                        {!bevestig ? (
                          <button style={bezoekKnop} onClick={() => setBevestig(true)}>
                            Visit Ba
                          </button>
                        ) : (
                          <>
                            <span style={{ fontSize: 12 }}>The month ends after this.</span>
                            <button
                              style={bezoekKnop}
                              onClick={() => {
                                setBevestig(false);
                                if (bezoekNu(game)) onClose();
                              }}
                            >
                              Go
                            </button>
                            <button style={{ ...bezoekKnop, background: 'none', color: P.stad.basis, textDecoration: 'underline' }} onClick={() => setBevestig(false)}>
                              Not yet
                            </button>
                          </>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
              {notities.length > 0 && (
                <>
                  <div style={{ fontSize: 12, marginTop: 10, opacity: 0.6 }}>Notes</div>
                  {[...notities].reverse().map((n) => (
                    <div key={n.tekst} style={{ fontSize: 13, padding: '2px 0' }}>
                      {n.tekst}
                    </div>
                  ))}
                </>
              )}
            </div>
          )}
          {blad2 === 'kaart' && (
          <>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 13 }}>
            <span>{doel ? `Target: ${doel.naam ?? 'marked spot'}` : 'Tap the map to mark a target'}</span>
            {doel && (
              <button style={{ border: 'none', background: 'none', font: 'inherit', textDecoration: 'underline', color: P.stad.basis }} onClick={() => (game.doel = null)}>
                Clear
              </button>
            )}
          </div>
          <svg viewBox={`${minX} ${minZ} ${maxX - minX} ${maxZ - minZ}`} style={{ flex: 1, width: '100%', touchAction: 'none' }} onPointerDown={kies}>
            {zijstraten.map((z) => (
              <g key={z.key}>
                <line x1={z.ax} y1={z.az} x2={z.bx} y2={z.bz} stroke={P.stad.hoofd} strokeWidth={z.w + 2} strokeLinecap="round" />
                {z.naam && z.naam !== 'steeg' && (
                  <text x={z.bx} y={z.bz + (z.bz > z.az ? 9 : -4)} fontSize={7} textAnchor="middle" fill={P.stad.basis}>
                    {z.naam}
                  </text>
                )}
              </g>
            ))}
            <polyline points={pts.map((p) => p.join(',')).join(' ')} fill="none" stroke={P.stad.hoofd} strokeWidth={st.frontage * 2} strokeLinejoin="round" />
            <polyline points={pts.map((p) => p.join(',')).join(' ')} fill="none" stroke={P.stad.basis} strokeWidth={st.def.roadWidth} strokeLinejoin="round" />
            <text x={pts[2][0] + 30} y={pts[2][1] + 3} fontSize={8} fill={P.westerlingen.hoofd}>
              {st.def.name}
            </text>
            {plaatsen.map((p) => (
              <g
                key={p.id}
                style={{ cursor: 'pointer' }}
                onPointerDown={(e) => {
                  e.stopPropagation();
                  game.doel = { x: p.x, z: p.z, naam: p.naam };
                }}
              >
                <rect x={p.x - 22} y={p.z - 20} width={44} height={18} fill="transparent" />
                <circle cx={p.x} cy={p.z - 6} r={3.5} fill={P.oudeGarde.accent} />
                <text x={p.x} y={p.z - 12} fontSize={7} textAnchor="middle" fill={P.oudeGarde.accent}>
                  {p.naam}
                </text>
              </g>
            ))}
            {doel && (
              <g>
                <circle cx={doel.x} cy={doel.z} r={5} fill="none" stroke={P.jubileum.hoofd} strokeWidth={1.5} />
                <circle cx={doel.x} cy={doel.z} r={1.6} fill={P.jubileum.hoofd} />
              </g>
            )}
            {beginpunten.map(({ d }) => {
              const p = missiePlaatsen[d.begin];
              if (!p) return null;
              return (
                <g
                  key={d.id}
                  style={{ cursor: 'pointer' }}
                  onPointerDown={(e) => {
                    e.stopPropagation();
                    game.doel = { x: p.x, z: p.z, naam: d.titel };
                  }}
                >
                  <rect x={p.x - 8} y={p.z - 8} width={16} height={16} fill="transparent" />
                  <circle cx={p.x} cy={p.z} r={3.5} fill={P.familie.hoofd} stroke={P.stad.basis} strokeWidth={0.8} />
                </g>
              );
            })}
            <circle cx={sx} cy={sz} r={3} fill={P.familie.accent} stroke={P.stad.basis} strokeWidth={1} />
          </svg>
          </>
          )}
          <div style={{ fontSize: 10, opacity: 0.6 }}>© OpenStreetMap-bijdragers</div>
        </div>
      </div>
    </div>
  );
}
