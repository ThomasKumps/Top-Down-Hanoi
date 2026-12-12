import { useEffect, useState, type CSSProperties } from 'react';
import { PALETTE } from '../core/palette';
import { DAGEN, MAANDEN, formatTijd } from '../game/clock';
import { game, moetPauzeren } from '../game/state';
import { deleteSave, herstelMaandbegin, ladenUitkomst, maandbeginnen, stopBewaren } from '../game/save';
import { useGameValue } from './useGameValue';
import { SprongMenu } from './SprongMenu';
import { inSprong, wisSprong } from '../game/sprongModus';
import { hervatOpening, inOpening, openingStand, startOpening, wisOpening } from '../opening/openingModus';
import { BEATS } from '../opening/opening';

const P = PALETTE;

/** Hoe het spel na een herlaad begint (sessionStorage): meteen spelen, zonder titelscherm. */
const START_SLEUTEL = 'gta-hanoi:start';
/** Het uur achter het titelscherm zonder save: de avond (14.1, voorstel). */
export const TITEL_UUR_NIEUW = 19;
/** Het kaartje bij een nieuw spel: zwart, *May 2010.* (14.5 nr. 4), en de overgang (voorstel). */
export const KAART_S = 2;
export const KAART_FADE_S = 0.6;

function zetTitel(open: boolean) {
  game.titel = open;
  game.pauze = moetPauzeren(game);
}

/** Nieuw spel (ook uit het testpaneel): alles wissen en beginnen met de opening (hoofdstuk 15). */
export function nieuwSpel() {
  wisSprong();
  deleteSave();
  wisOpening();
  startOpening(0);
}

/** Nieuw spel zonder opening (testpaneel): donderdag 7:00 met de startwaarden en het kaartje. */
export function nieuwSpelZonderOpening() {
  wisSprong();
  deleteSave();
  wisOpening();
  herlaad('nieuw');
}

/** Herladen en meteen verder spelen (na Restart month). */
export function herlaad(start: 'nieuw' | 'verder') {
  try {
    sessionStorage.setItem(START_SLEUTEL, start);
  } catch {
    /* privémodus: dan maar weer het titelscherm */
  }
  location.reload();
}

/**
 * Het titelscherm (14.1): de stad stil en wazig erachter, de titel, Continue / New game. De eerste
 * tik geeft het geluid vrij (geluidVrijgeven luistert naar elke tik). Na New game of het herstel van
 * een maandbegin herlaadt de pagina en begint het spel meteen (sessionStorage).
 */
export function Titel({ plek }: { plek: string }) {
  // Eén keer lezen en wissen: zo begint alleen deze herlaad zonder titelscherm.
  const [start] = useState(() => {
    let st: string | null = null;
    try {
      st = sessionStorage.getItem(START_SLEUTEL);
      sessionStorage.removeItem(START_SLEUTEL);
    } catch {
      /* negeren */
    }
    // In een sprong (14.1) meteen verder: het titelscherm hoort bij het echte spel
    if (!st && (inSprong() || inOpening())) st = 'verder';
    if (st) zetTitel(false);
    return st;
  });
  const [open, setOpen] = useState(!start);
  const [kaart, setKaart] = useState<'uit' | 'in' | 'weg'>(start === 'nieuw' || start === 'opening' ? 'in' : 'uit');
  // Na de opening (15.1) begint het spel op donderdag; zonder opening met *May 2010.*
  const kaartTekst = start === 'opening' ? 'Thursday' : 'May 2010.';
  // Een afgebroken opening (15.1): Continue hervat haar bij het begin van die beat
  const [afgebroken] = useState(() => (inSprong() ? null : openingStand()));
  const [vraag, setVraag] = useState(false);
  const [springen, setSpringen] = useState(false);
  const uitkomst = useGameValue(() => ladenUitkomst());
  const waar = useGameValue((g) => `${MAANDEN[g.clock.maand]} · ${DAGEN[g.clock.dag]} · ${formatTijd(g.clock)}`);
  const [beginnen] = useState(() => maandbeginnen(plek));

  useEffect(() => {
    if (open) zetTitel(true);
  }, [open]);

  // Zonder save staat de stad 's avonds achter de titel; New game zet de ochtend terug.
  useEffect(() => {
    if (open && uitkomst !== 'nog' && uitkomst !== 'ok') game.clock.minuut = TITEL_UUR_NIEUW * 60;
  }, [open, uitkomst]);

  const toonKaart = () => {
    setKaart('in');
    setTimeout(() => setKaart('weg'), (KAART_FADE_S + KAART_S) * 1000);
    setTimeout(() => setKaart('uit'), (2 * KAART_FADE_S + KAART_S) * 1000);
  };
  // Na een herlaad voor een nieuw spel: het kaartje
  useEffect(() => {
    if (kaart === 'in' && !open) toonKaart();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const verder = () => {
    setOpen(false);
    zetTitel(false);
  };
  const nieuw = () => nieuwSpel();
  const vanMaandbegin = (m: number) => {
    if (!herstelMaandbegin(plek, m)) return;
    stopBewaren();
    herlaad('verder');
  };

  return (
    <>
      {open && uitkomst !== 'nog' && (
        <div style={scherm} onPointerDown={(e) => e.stopPropagation()}>
          <div style={{ fontSize: 52, fontWeight: 700, letterSpacing: 6 }}>GTA HANOI</div>
          <div style={{ height: 28 }} />
          {vraag ? (
            <>
              <div style={{ fontSize: 15, marginBottom: 12 }}>{uitkomst === 'ok' ? 'This replaces your saved game.' : 'This starts the opening again.'}</div>
              <div style={{ display: 'flex', gap: 12 }}>
                <button style={knop} onClick={nieuw}>
                  New game
                </button>
                <button style={{ ...knop, ...stil }} onClick={() => setVraag(false)}>
                  Back
                </button>
              </div>
            </>
          ) : (
            <>
              {uitkomst === 'kapot' && (
                <div style={{ fontSize: 14, opacity: 0.85, marginBottom: 12 }}>The saved game could not be read.</div>
              )}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10, alignItems: 'stretch', minWidth: 240 }}>
                {uitkomst !== 'ok' && afgebroken && (
                  <button style={knop} onClick={hervatOpening}>
                    Continue
                    <div style={{ fontSize: 12, fontWeight: 400, opacity: 0.7, marginTop: 2 }}>{`May 2010 · ${BEATS[afgebroken.beat].naam}`}</div>
                  </button>
                )}
                {uitkomst === 'ok' && (
                  <button style={knop} onClick={verder}>
                    Continue
                    <div style={{ fontSize: 12, fontWeight: 400, opacity: 0.7, marginTop: 2 }}>{waar}</div>
                  </button>
                )}
                {uitkomst === 'kapot' && beginnen.length > 0 && (
                  <button style={knop} onClick={() => vanMaandbegin(beginnen[beginnen.length - 1])}>
                    Start of {MAANDEN[beginnen[beginnen.length - 1]]}
                  </button>
                )}
                <button style={uitkomst === 'leeg' && !afgebroken ? knop : { ...knop, ...stil }} onClick={() => (uitkomst === 'leeg' && !afgebroken ? nieuw() : setVraag(true))}>
                  New game
                </button>
                <button style={{ ...knop, ...stil, minHeight: 36, fontSize: 14 }} onClick={() => setSpringen(true)}>
                  Jump
                </button>
              </div>
            </>
          )}
          {springen && <SprongMenu onClose={() => setSpringen(false)} />}
        </div>
      )}
      {kaart !== 'uit' && (
        <div style={{ ...zwart, opacity: kaart === 'in' ? 1 : 0 }}>
          <div style={{ fontSize: 30, fontWeight: 600 }}>{kaartTekst}</div>
        </div>
      )}
    </>
  );
}

const scherm: CSSProperties = {
  position: 'fixed',
  inset: 0,
  zIndex: 15, // onder de OSM-vermelding (16) en het testpaneel (20)
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  color: P.westerlingen.hoofd,
  background: `radial-gradient(ellipse at center, ${P.stad.basis}88 0%, ${P.stad.basis}ee 75%)`,
  backdropFilter: 'blur(6px)',
  WebkitBackdropFilter: 'blur(6px)',
  pointerEvents: 'auto',
};

const knop: CSSProperties = {
  minHeight: 46,
  padding: '8px 22px',
  borderRadius: 8,
  border: 'none',
  background: P.westerlingen.hoofd,
  color: P.stad.basis,
  fontFamily: 'inherit',
  fontSize: 17,
  fontWeight: 600,
  touchAction: 'manipulation',
};

const stil: CSSProperties = {
  background: 'transparent',
  color: P.westerlingen.hoofd,
  border: `1px solid ${P.westerlingen.hoofd}88`,
};

const zwart: CSSProperties = {
  position: 'fixed',
  inset: 0,
  zIndex: 30,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  background: P.stad.basis,
  color: P.westerlingen.hoofd,
  transition: `opacity ${KAART_FADE_S}s ease-in-out`,
  pointerEvents: 'none',
};
