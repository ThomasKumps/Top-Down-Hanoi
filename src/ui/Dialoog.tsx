import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { mix } from '../core/color';
import { PALETTE as P } from '../core/palette';
import { kies, useDialoog, verder } from '../dialog/dialoog';
import { tik } from '../dialog/klank';
import type { Personage } from '../dialog/personages';
import type { Regel } from '../dialog/reader';
import type { Voorwerp } from '../tafel/sets';
import { tafelKeuze, tafelNu, tempelSpel, useTafel } from '../tafel/tafel';
import { NUMMER_GRIJS } from './TafelLaag';
import { tekeningVan, ZONDER_GEZICHT } from './portret/portretten';
import { SilhouetBuste, Tekening } from './portret/Tekening';

/** Letters per seconde (7.1, voorstel). */
export const TEKENS_PER_SEC = 45;
/** Duur van de overgang tussen twee portretten, s (7.2, voorstel). */
export const PORTRET_WISSEL = 0.15;
/** Tik binnen deze afstand (px) van een voorwerp op tafel kiest het (8.1, voorstel: ruim voor de duim). */
export const RAAK_PX = 70;
/** Afstand (px) van het midden van een voorwerp tot zijn keuzelabel. */
const LABEL_AFSTAND: Record<Voorwerp, number> = { theepot: 58, kopje: 40, envelop: 64 };
/** Hoogte van het tekstvak: hooguit een derde van het scherm (7.1). */
const VAK_HOOGTE = 'min(32vh, 150px)';

const TEKST = P.westerlingen.hoofd;
const ACHTERGROND = 'rgba(28,31,38,0.9)'; // stad.basis, licht doorzichtig (7.2)
const KNOP_ACHTERGROND = mix(P.stad.basis, P.westerlingen.hoofd, 0.12);
const REGIE_RAND = mix(P.stad.basis, P.stad.hoofd, 0.5);

/** Ontbrekende portretbestanden: daarna alleen de tekening. */
const ontbreekt = new Set<string>();

function portretUrl(p: Personage, uitdrukking: string) {
  return `${import.meta.env.BASE_URL}portretten/${p.id}_${uitdrukking}.webp`;
}

/**
 * Het portret van wie spreekt (2.1, 7.2): een Gemini-portret (webp) als het bestaat, anders de tekening
 * (portret/Tekening.tsx). Wie bewust geen gezicht heeft, of geen tekening, krijgt het silhouet als borstbeeld.
 */
function Portret({ p, uitdrukking }: { p: Personage; uitdrukking: string | null }) {
  const [, herteken] = useState(0);
  const url = uitdrukking ? portretUrl(p, uitdrukking) : null;
  const stijl: CSSProperties = { position: 'absolute', inset: 0, animation: `dlg-fade ${PORTRET_WISSEL}s ease-out` };
  const t = (ZONDER_GEZICHT as readonly string[]).includes(p.id) ? null : tekeningVan(p.id, uitdrukking);
  return (
    <div key={`${p.id}-${uitdrukking ?? ''}`} style={stijl}>
      {t ? <Tekening u={t.u} e={t.e} rand={p.rand} /> : <SilhouetBuste lijf={p.silhouet[0]} hoofd={p.silhouet[1]} rand={p.rand} />}
      {url && !ontbreekt.has(url) && (
        <img
          src={url}
          alt=""
          draggable={false}
          style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }}
          onError={() => {
            ontbreekt.add(url);
            herteken((n) => n + 1);
          }}
        />
      )}
    </div>
  );
}

/** Het tekstvak (7.1, 7.2) en het vers in het midden van het beeld. */
export function Dialoog() {
  const d = useDialoog();
  const tafel = useTafel();
  const regel = d.regel;
  const tekens = regel ? Array.from(regel.tekst.normalize('NFC')) : [];
  const [getoond, setGetoond] = useState(0);
  const [wachten, setWachten] = useState(false);
  const [resterend, setResterend] = useState<number | null>(null);
  const klaar = !!regel && getoond >= tekens.length && !wachten && !d.bezig;
  const keuzesZichtbaar = klaar && !!d.keuzes;
  const opVoorwerp = keuzesZichtbaar && d.keuzes ? d.keuzes.lijst.flatMap((k, i) => (k.voorwerp ? [{ i, v: k.voorwerp, tekst: k.tekst }] : [])) : [];
  const voorwerpSleutel = opVoorwerp.map((k) => k.v).join(',');
  const [plekken, setPlekken] = useState<Partial<Record<Voorwerp, { x: number; y: number }>>>({});

  // Nieuwe regel: eerst de stilte uit `# wacht`, dan letter voor letter. Tikken zet `getoond`
  // meteen op het einde; de animatie verlaagt het nooit.
  useEffect(() => {
    if (!regel) return;
    // Eerst de handelingen aan tafel; de tekst wacht (8.1)
    if (d.bezig) {
      setGetoond(0);
      setWachten(true);
      return;
    }
    if (regel.soort === 'vers') {
      setGetoond(Infinity);
      setWachten(false);
      return;
    }
    const n = Array.from(regel.tekst.normalize('NFC')).length;
    setGetoond(0);
    let raf = 0;
    const begin = () => {
      setWachten(false);
      let vorige = performance.now();
      let k = 0;
      const stap = (nu: number) => {
        k = Math.min(n, k + ((nu - vorige) / 1000) * TEKENS_PER_SEC);
        vorige = nu;
        setGetoond((g) => Math.max(g, k));
        if (k < n) raf = requestAnimationFrame(stap);
      };
      raf = requestAnimationFrame(stap);
    };
    let t: ReturnType<typeof setTimeout> | undefined;
    if (regel.wacht) {
      setWachten(true);
      t = setTimeout(begin, regel.wacht * 1000);
    } else begin();
    return () => {
      clearTimeout(t);
      cancelAnimationFrame(raf);
    };
  }, [regel, d.bezig]);

  // Keuzes op voorwerpen: die pulseren in het tafelbeeld; hier volgen we waar ze op het scherm staan
  useEffect(() => {
    const lijst = voorwerpSleutel ? (voorwerpSleutel.split(',') as Voorwerp[]) : [];
    tafelKeuze.voorwerpen = lijst;
    if (!lijst.length) {
      setPlekken({});
      return;
    }
    let raf = 0;
    const stap = () => {
      const nieuw: Partial<Record<Voorwerp, { x: number; y: number }>> = {};
      for (const v of lijst) {
        const p = tafelKeuze.scherm?.(v);
        if (p) nieuw[v] = { x: Math.round(p.x), y: Math.round(p.y) };
      }
      setPlekken((oud) => (JSON.stringify(oud) === JSON.stringify(nieuw) ? oud : nieuw));
      raf = requestAnimationFrame(stap);
    };
    stap();
    return () => {
      cancelAnimationFrame(raf);
      tafelKeuze.voorwerpen = [];
    };
  }, [voorwerpSleutel]);

  // Tikje als de zin volledig staat
  const getikt = useRef<Regel | null>(null);
  useEffect(() => {
    if (klaar && regel && getikt.current !== regel && regel.soort !== 'vers' && regel.soort !== 'stil') {
      getikt.current = regel;
      tik();
    }
  }, [klaar, regel]);

  // Tijdslimiet op keuzes (7.1): loopt de balk leeg, dan de laatste keuze (de stilte)
  useEffect(() => {
    if (!keuzesZichtbaar || !d.keuzes?.tijd) {
      setResterend(null);
      return;
    }
    const totaal = d.keuzes.tijd;
    const lijst = d.keuzes.lijst;
    const begin = performance.now();
    let raf = 0;
    const stap = (nu: number) => {
      const r = Math.max(0, 1 - (nu - begin) / 1000 / totaal);
      setResterend(r);
      if (r > 0) raf = requestAnimationFrame(stap);
      else kies(lijst.length - 1);
    };
    raf = requestAnimationFrame(stap);
    return () => cancelAnimationFrame(raf);
  }, [keuzesZichtbaar, d.keuzes]);

  const tikken = () => {
    if (!regel || wachten || d.bezig) return;
    if (getoond < tekens.length) setGetoond(tekens.length);
    else if (!d.keuzes) verder();
  };

  // Toetsen: spatie, Enter of E = verder; 1–3 = keuze. Vangt ze af vóór de spelinvoer.
  const tikkenRef = useRef(tikken);
  tikkenRef.current = tikken;
  const keuzesRef = useRef(keuzesZichtbaar ? d.keuzes : null);
  keuzesRef.current = keuzesZichtbaar ? d.keuzes : null;
  useEffect(() => {
    if (!d.actief) return;
    const actieToets = (e: KeyboardEvent) => e.code === 'Space' || e.code === 'Enter' || e.code === 'KeyE';
    const toets = (e: KeyboardEvent) => {
      if (actieToets(e)) {
        e.preventDefault();
        e.stopImmediatePropagation();
        // In de tempel (12.1): de toets vasthouden is de knop vasthouden
        if (tafelNu().schudt) tempelSpel.vast = true;
        else if (!e.repeat) tikkenRef.current();
      } else if (/^Digit[1-3]$/.test(e.code) || /^Numpad[1-3]$/.test(e.code)) {
        e.stopImmediatePropagation();
        if (keuzesRef.current) kies(Number(e.code.slice(-1)) - 1);
      }
    };
    const los = (e: KeyboardEvent) => {
      if (actieToets(e)) tempelSpel.vast = false;
    };
    window.addEventListener('keydown', toets, { capture: true });
    window.addEventListener('keyup', los, { capture: true });
    return () => {
      window.removeEventListener('keydown', toets, { capture: true });
      window.removeEventListener('keyup', los, { capture: true });
    };
  }, [d.actief]);

  if (!d.actief || !regel) return null;

  /** Een tik op of vlak bij een pulserend voorwerp kiest het. */
  const raakVoorwerp = (x: number, y: number): boolean => {
    let beste: { i: number; afstand: number } | null = null;
    for (const k of opVoorwerp) {
      const p = plekken[k.v];
      if (!p) continue;
      const afstand = Math.hypot(p.x - x, p.y - y);
      if (afstand <= RAAK_PX && (!beste || afstand < beste.afstand)) beste = { i: k.i, afstand };
    }
    if (!beste) return false;
    kies(beste.i);
    return true;
  };

  const tekst = tekens.slice(0, Math.floor(getoond)).join('');
  const vakZichtbaar = regel.soort !== 'stil' && !d.bezig;
  const spreker = regel.soort === 'zin' ? regel.personage : null;
  const rand = spreker ? spreker.rand : REGIE_RAND;

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 15,
        // De straat wordt iets donkerder rond de randen (7.2)
        background: 'radial-gradient(ellipse 75% 70% at 50% 35%, rgba(28,31,38,0) 55%, rgba(28,31,38,0.55) 100%)',
        animation: 'dlg-fade 0.3s ease-out',
      }}
      onPointerDown={(e) => {
        e.stopPropagation();
        if (!raakVoorwerp(e.clientX, e.clientY)) tikken();
      }}
    >
      {!vakZichtbaar ? null : regel.soort === 'vers' ? (
        <div
          key={d.teller}
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            textAlign: 'center',
            background: 'rgba(28,31,38,0.55)',
            color: TEKST,
            padding: '0 12%',
            animation: 'dlg-fade 0.8s ease-out',
          }}
        >
          {/* Het versje van een lotstokje (12.2): kleiner, met het nummer erboven in grijs */}
          {tafel.set === 'tempel' && tafel.toon && tafel.stokje !== null && (
            <div style={{ fontSize: 15, color: NUMMER_GRIJS, marginBottom: 10, letterSpacing: 1 }}>{tafel.stokje}</div>
          )}
          <div style={{ fontSize: tafel.set === 'tempel' && tafel.toon ? 18 : 22, lineHeight: 1.4 }}>{regel.tekst}</div>
          {regel.vertaling && <div style={{ fontSize: 15, marginTop: 10, fontStyle: 'italic', opacity: 0.75 }}>{regel.vertaling}</div>}
        </div>
      ) : (
        <div
          style={{
            position: 'absolute',
            left: 'calc(8px + env(safe-area-inset-left))',
            right: 'calc(8px + env(safe-area-inset-right))',
            bottom: 'calc(8px + env(safe-area-inset-bottom))',
            height: VAK_HOOGTE,
            display: 'flex',
            background: ACHTERGROND,
            borderTop: `2px solid ${rand}`,
            borderRadius: 8,
            overflow: 'hidden',
            color: TEKST,
            transition: 'border-color 0.15s',
          }}
        >
          <div style={{ position: 'relative', height: '100%', aspectRatio: '1', flex: 'none', opacity: spreker ? 1 : 0, transition: `opacity ${PORTRET_WISSEL}s` }}>
            {spreker && <Portret p={spreker} uitdrukking={regel.soort === 'zin' ? regel.uitdrukking : null} />}
          </div>
          <div style={{ flex: 1, padding: '10px 16px', overflow: 'hidden' }}>
            {spreker && <div style={{ color: spreker.rand, fontSize: 14, marginBottom: 4 }}>{spreker.naam}</div>}
            <div
              style={{
                fontSize: 16,
                lineHeight: 1.4,
                fontStyle: regel.soort === 'regie' ? 'italic' : undefined,
                opacity: regel.soort === 'regie' ? 0.75 : 1,
                minHeight: '4.2em',
              }}
            >
              {wachten ? '' : tekst}
              {klaar && !d.keuzes && <span style={{ opacity: 0.5, marginLeft: 6, fontSize: 12 }}>▸</span>}
            </div>
          </div>
        </div>
      )}
      {keuzesZichtbaar && d.keuzes && (
        <div
          style={{
            position: 'absolute',
            // Met keuzes op voorwerpen staan de gewone knoppen links: rechts ligt de envelop (8.1)
            ...(opVoorwerp.length ? { left: 'calc(8px + env(safe-area-inset-left))' } : { right: 'calc(8px + env(safe-area-inset-right))' }),
            bottom: regel.soort === 'vers' ? 'calc(8px + env(safe-area-inset-bottom))' : `calc(${VAK_HOOGTE} + 16px + env(safe-area-inset-bottom))`,
            width: 'min(46vw, 340px)',
            display: 'flex',
            flexDirection: 'column',
            gap: 8,
          }}
        >
          {resterend !== null && (
            <div style={{ height: 3, background: 'rgba(243,238,226,0.15)', borderRadius: 2 }}>
              <div style={{ height: '100%', width: `${resterend * 100}%`, background: rand, borderRadius: 2 }} />
            </div>
          )}
          {d.keuzes.lijst.map((k, i) =>
            k.voorwerp ? null : (
            <button
              key={`${d.teller}-${i}`}
              onPointerDown={(e) => {
                e.stopPropagation();
                kies(i);
              }}
              style={{
                minHeight: 46,
                padding: '8px 14px',
                font: 'inherit',
                fontSize: 15,
                textAlign: 'left',
                color: TEKST,
                background: KNOP_ACHTERGROND,
                border: `1px solid ${mix(P.stad.basis, rand, 0.6)}`,
                borderRadius: 10,
                touchAction: 'manipulation',
                animation: 'dlg-fade 0.2s ease-out',
              }}
            >
              <span style={{ opacity: 0.5, marginRight: 8 }}>{i + 1}</span>
              {k.tekst}
            </button>
            ),
          )}
        </div>
      )}
      {/* Bij elk pulserend voorwerp staat de keuze eronder (8.1); tikken op het voorwerp kiest */}
      {opVoorwerp.map((k) => {
        const p = plekken[k.v];
        if (!p) return null;
        return (
          <div
            key={`${d.teller}-v${k.i}`}
            style={{
              position: 'absolute',
              left: p.x,
              top: p.y,
              // Naast het voorwerp, waar de tafel vrij is: de theepot links, kopje en envelop rechts (de knoppen staan dan links)
              transform: k.v === 'theepot' ? `translate(calc(-100% - ${LABEL_AFSTAND[k.v]}px), -50%)` : `translate(${LABEL_AFSTAND[k.v]}px, -50%)`,
              padding: '4px 10px',
              fontSize: 14,
              whiteSpace: 'nowrap',
              color: TEKST,
              background: 'rgba(28,31,38,0.7)',
              borderRadius: 8,
              pointerEvents: 'none',
              animation: 'dlg-fade 0.3s ease-out',
            }}
          >
            <span style={{ opacity: 0.5, marginRight: 6 }}>{k.i + 1}</span>
            {k.tekst}
          </div>
        );
      })}
    </div>
  );
}
