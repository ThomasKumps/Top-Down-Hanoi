import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { PALETTE } from '../core/palette';
import { dialoogNu, inkVar, sluit, startGesprek, verder } from '../dialog/dialoog';
import { tafelNu } from '../tafel/tafel';
import { focus, game } from '../game/state';
import { npc } from '../npc/store';
import { AANKOMST_M, TUNG_SNELHEID, loopNaar } from '../opening/ochtend';
import { DANNY_SNELHEID } from '../opening/meerbeat';
import { regie } from '../opening/regie';
import { speelKlank, speelTril, startMenigteGeluid, startRegenGeluid } from '../tafel/klanken';
import { SLOT_S } from '../opening/slot';
import { kaartNa, leesVars, VAR_NAMEN } from '../opening/opening';
import { beatAf, huidigeBeat, inOpening } from '../opening/openingModus';

const P = PALETTE;
/** Zwart na het laden, voor de wereld verschijnt (s, voorstel). */
export const OPENING_ZWART_S = 1.0;
/** De overgang naar en uit het zwart (s). */
export const OPENING_FADE_S = 0.6;
/** Hoe lang een kaartje in het zwart blijft (s, voorstel). */
export const OPENING_KAART_S = 2.8;
/** De koude opening loopt vanzelf (15.1): zo lang blijft een regel staan, plus per letter (s). */
export const KOUD_REGEL_S = 2.4;
export const KOUD_LETTER_S = 0.045;
/** Zo lang vasthouden slaat de koude opening over (15.5 nr. 4). */
export const OVERSLAAN_S = 1;
/** Zo hard rijdt Đức weg als beat 1 eindigt (m/s). */
export const WEGRIJDEN_MS = 1.5;
const LOOP_SNELHEID: Record<string, number> = { tung: TUNG_SNELHEID, danny: DANNY_SNELHEID };

/**
 * De regie van de opening (hoofdstuk 15): elke beat begint in het zwart, de wereld verschijnt, de
 * knoop van de beat speelt; als ze klaar is, wordt het weer zwart (met een kaartje na de koude
 * opening en na het kantoor) en gaat het spel door naar de volgende beat.
 */
export function Opening() {
  const [actief] = useState(() => inOpening());
  const [zwart, setZwart] = useState(true);
  const [kaart, setKaart] = useState<{ titel: string; onder?: string } | null>(null);
  const fase = useRef<'wacht' | 'speelt' | 'af'>('wacht');
  const [koud] = useState(() => actief && huidigeBeat()?.id === 0);
  const [hint, setHint] = useState(false);

  // De koude opening: de menigte klinkt, de tekst loopt vanzelf, vasthouden slaat over
  useEffect(() => {
    if (!koud) return;
    const stop = startMenigteGeluid();
    let teller = -1;
    let sinds = 0;
    let vorig = performance.now();
    let vast: number | null = null;
    let raf = 0;
    const stap = (nu: number) => {
      raf = requestAnimationFrame(stap);
      const dt = (nu - vorig) / 1000;
      vorig = nu;
      if (fase.current !== 'speelt' || game.pauze) return;
      const d = dialoogNu();
      if (d.teller !== teller) {
        teller = d.teller;
        sinds = 0;
      }
      sinds += dt;
      const tekst = d.regel?.tekst ?? '';
      if (d.actief && !d.keuzes && !d.bezig && sinds > KOUD_REGEL_S + tekst.length * KOUD_LETTER_S) verder();
      if (vast !== null && nu - vast > OVERSLAAN_S * 1000) {
        vast = null;
        sluit();
      }
    };
    raf = requestAnimationFrame(stap);
    const neer = () => {
      vast = performance.now();
      setHint(true);
    };
    const op = () => (vast = null);
    window.addEventListener('pointerdown', neer, true);
    window.addEventListener('pointerup', op, true);
    window.addEventListener('pointercancel', op, true);
    return () => {
      stop();
      cancelAnimationFrame(raf);
      window.removeEventListener('pointerdown', neer, true);
      window.removeEventListener('pointerup', op, true);
      window.removeEventListener('pointercancel', op, true);
    };
  }, [koud]);

  useEffect(() => {
    if (!actief) return;
    const beat = huidigeBeat();
    if (!beat) return;
    const t = setTimeout(() => {
      setZwart(false);
      // Beat 1 begint pas als Đức iemand aanspreekt (de lampion wijst naar Thanh)
      if (beat.start === 'knoop') startGesprek(beat.knoop);
      else {
        const th = npc.personen.find((p) => p.knoop === beat.knoop && !p.stil);
        if (th) game.doel = { x: th.x, z: th.z };
      }
      fase.current = 'speelt';
    }, OPENING_ZWART_S * 1000);
    let raf = 0;
    let gezien = false;
    let vorig = performance.now();
    // Wie loopt waarheen (Ink `# regie: <id>_<wat>`, doelen uit regie.doelen), en welke regel al gespeeld is
    const lopend: Record<string, string> = {};
    let regelGezien = -1;
    let regenStop: (() => void) | null = null;
    const kijk = (nu: number) => {
      raf = requestAnimationFrame(kijk);
      const dt = Math.min(0.1, (nu - vorig) / 1000);
      vorig = nu;
      if (fase.current !== 'speelt' || game.pauze) return;
      const d = dialoogNu();
      const loopt = d.actief || tafelNu().open;
      const r = d.regel?.tags?.regie;
      if (r && d.teller !== regelGezien) {
        regelGezien = d.teller;
        if (r in regie.doelen) lopend[r.split('_')[0]] = r;
        else if (r === 'telefoon') speelTril();
        else if (r === 'fooi') speelKlank('papier');
        else if (r === 'slot') regie.slot ??= 0;
      }
      // Het slotbeeld (beat 5): de regen klinkt zodra Đức buiten staat
      if (regie.slot !== null && !regenStop) regenStop = startRegenGeluid();
      // De spellus (in de Canvas) zet personen en doelen pas na dit effect: elk beeld opnieuw zoeken
      for (const [id, wat] of Object.entries(lopend)) {
        const p = npc.personen.find((x) => x.id === id);
        const doel = regie.doelen[wat];
        if (p && doel) loopNaar(p, doel, LOOP_SNELHEID[id] ?? 1.6, dt);
      }
      let af = false;
      if (loopt) gezien = true;
      else if (gezien && beat.start === 'praten')
        // Na het gesprek zijn ze uitgepraat: niemand begint het opnieuw
        for (const p of npc.personen) if (p.knoop === beat.knoop) p.stil = true;
      if (loopt) {
        /* het gesprek loopt */
      } else if (beat.einde === 'gesprek') af = gezien;
      else if (beat.einde === 'wegrijden' && gezien) {
        // Na het gesprek wijst de lampion naar de scooter; de beat is af bij het wegrijden
        if (game.mode !== 'rijden') game.doel = { x: game.scooter.x, z: game.scooter.z };
        else game.doel = null;
        af = game.mode === 'rijden' && game.scooter.speed > WEGRIJDEN_MS;
      } else if (beat.einde === 'aankomst' && gezien) {
        const f = focus(game);
        af = !!game.doel && Math.hypot(game.doel.x - f.x, game.doel.z - f.z) < AANKOMST_M;
      } else if (beat.einde === 'slot' && gezien) {
        // Na het kantoor het slotbeeld: ook als Ink het niet startte, begint het nu
        regie.slot ??= 0;
        af = regie.slot >= SLOT_S;
      }
      if (af) {
        // De beat is af: de keuzes uit Ink, dan zwart en verder
        fase.current = 'af';
        const vars = leesVars(Object.fromEntries(VAR_NAMEN.map((n) => [n, inkVar(n)])));
        setZwart(true);
        const k = kaartNa(beat.id);
        const naZwart = OPENING_FADE_S * 1000;
        setTimeout(() => {
          setKaart(k);
          regenStop?.();
        }, naZwart);
        setTimeout(() => beatAf(vars), naZwart + (k ? (OPENING_KAART_S + OPENING_FADE_S) * 1000 : 200));
      }
    };
    raf = requestAnimationFrame(kijk);
    return () => {
      clearTimeout(t);
      cancelAnimationFrame(raf);
      regenStop?.();
    };
  }, [actief]);

  if (!actief) return null;
  return (
    <>
    {koud && hint && !zwart && <div style={overslaan}>Hold to skip</div>}
    <div style={{ ...vlak, opacity: zwart ? 1 : 0 }}>
      {kaart && (
        <div style={{ textAlign: 'center', animation: `openingKaart ${OPENING_FADE_S}s ease-in` }}>
          <div style={{ fontSize: kaart.onder ? 52 : 30, fontWeight: kaart.onder ? 700 : 600, letterSpacing: kaart.onder ? 6 : 0 }}>{kaart.titel}</div>
          {kaart.onder && <div style={{ fontSize: 20, marginTop: 18, opacity: 0.85 }}>{kaart.onder}</div>}
        </div>
      )}
      <style>{'@keyframes openingKaart { from { opacity: 0 } to { opacity: 1 } }'}</style>
    </div>
    </>
  );
}

const overslaan: CSSProperties = {
  position: 'fixed',
  top: 'calc(12px + env(safe-area-inset-top))',
  right: 'calc(14px + env(safe-area-inset-right))',
  zIndex: 31,
  fontSize: 12,
  color: P.westerlingen.hoofd,
  opacity: 0.6,
  pointerEvents: 'none',
};

const vlak: CSSProperties = {
  position: 'fixed',
  inset: 0,
  zIndex: 30,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  background: P.stad.basis,
  color: P.westerlingen.hoofd,
  transition: `opacity ${OPENING_FADE_S}s ease-in-out`,
  pointerEvents: 'none',
};
