import { useId, type ReactNode } from 'react';
import { mix } from '../../core/color';
import { PALETTE as P } from '../../core/palette';
import type { Haar, Kleding, Uitdrukking, Uiterlijk } from './portretten';

/**
 * Een getekend portret (2.1): borstbeeld in een vierkant van 100 × 100, het hoofd driekwart naar
 * rechts (naar de tekst), effen achtergrond, vlakke kleuren met een lichte en een schaduwtoon,
 * geen lijnen rond het gezicht, een dun randlicht aan de rechterkant in de kleur van het personage.
 */

const ACHTER = P.stad.basis;
const WIT = mix(P.westerlingen.hoofd, P.ziekenhuis.accent, 0.3);
const DONKER = mix(P.oudeGarde.basis, P.stad.basis, 0.55);
const ROOD = P.jubileum.hoofd;
const GOUD = P.macht.accent;
const STER = P.jubileum.accent;
/** Hoe ver het randlicht naast de vorm uitsteekt (eenheden van het beeld, 100 breed). */
const RAND = { x: 1.5, y: -0.6 };
/**
 * Kadrering: het hoofd groot (op vraag van Thomas, 13 dec. 2026: grotere gezichten). Het hoofd en het lijf
 * hebben elk een eigen schaal; het lijf is kleiner geschaald en sluit aan onder de kin, zodat kraag, schouders
 * en de bovenkant van de kleren nog in beeld zijn. `aan` = waar de halslijn van het lijf (y 66,5) op het hoofd valt.
 */
const KADER = { hoofd: 1.5, hoofdX: -30, hoofdY: -18.5, lijf: 0.98, aan: 62 };
/** Draaipunt van het hoofd (de nek), in de maat van het hoofd. */
const NEK: [number, number] = [51, 62];

const HOOFD_T = `translate(${KADER.hoofdX} ${KADER.hoofdY}) scale(${KADER.hoofd})`;
const LIJF_X = KADER.hoofdX + KADER.hoofd * 51 - KADER.lijf * 51;
const LIJF_Y = KADER.hoofdY + KADER.hoofd * KADER.aan - KADER.lijf * 66.5;
const LIJF_T = `translate(${LIJF_X} ${LIJF_Y}) scale(${KADER.lijf})`;
/** De handen (en wat ze vasthouden) liggen onderaan het beeld, vóór de borst. */
const HANDEN_T = 'translate(50 104) scale(1.2) translate(-50 -97)';
const schaduw = (k: string, f = 0.28) => mix(k, P.stad.basis, f);
const licht = (k: string, f = 0.18) => mix(k, P.westerlingen.hoofd, f);

// ——— Vormen ———
const GEZICHT = 'M 40 31 C 41 19 63 17 66 31 C 67.5 37 67 41 66.5 44 C 65 52 60 58.5 53 59 C 46.5 59 41.5 54 40.5 47 C 39.5 42 39.5 36 40 31 Z';
const GEZICHT_MAGER = 'M 40.5 31 C 41.5 19.5 62.5 17.5 65.5 31 C 67 37 66.5 41 66 44 C 64 52 59.5 58.5 53 58.8 C 47 58.8 42.5 53 41.5 47 C 40.5 42 40.2 36 40.5 31 Z';
const GEZICHT_SCHADUW = 'M 40 31 C 39.5 36 39.5 42 40.5 47 C 41.5 54 46.5 59 53 59 C 48 56.5 45.5 51 45 45 C 44.5 39 45 34 47 29 Z';
const NEUS = 'M 61.6 40 C 62.6 43.5 63.4 45.6 62.8 47.6 C 61.8 48.2 60.6 48 60 47.3 C 61 45 61.4 42.5 61.6 40 Z';
const NEK_VORM = 'M 45 53 L 44.5 67 L 57 67 L 57 55 Z';
const LIJF = 'M 6 100 C 8 81 23 71 42 66.5 L 58 66.5 C 78 69.5 91 79 94 100 Z';
const LIJF_KIND = 'M 16 100 C 17 84 28 74 43 69 L 57 69 C 72 72 83 82 85 100 Z';

/** Het haar op het hoofd (vóór het gezicht) en wat erachter valt (knot, staart, vlechten). */
function haarVormen(h: Haar): { voor: string[]; achter: string[] } {
  const kap = 'M 38.5 37 C 37 22 50 14.5 59 16 C 66 17.5 69 25 67.5 33 C 65.5 29.5 62 27.5 57.5 27.5 C 52 27.8 46.5 29.5 43.5 33.5 L 43.5 40 C 41.5 40.5 39.5 39.5 38.5 37 Z';
  switch (h) {
    case 'rommelig':
      return {
        voor: [kap, 'M 44 31 L 47 22.5 L 49.5 29 L 52.5 20.5 L 55 28 L 58.5 21 L 59.5 28.5 L 64 23.5 L 63.5 30 L 68 29 L 66.5 34.5 L 62.5 31 L 61 35 L 58 30.5 L 55 34 L 53.5 29.5 L 49 33.5 Z'],
        achter: [],
      };
    case 'stekel':
      return { voor: [kap, 'M 42 25 L 43.5 16 L 47.5 20.5 L 50 14 L 53.5 19 L 57.5 13.5 L 59.5 19.5 L 64.5 16 L 64 21.5 L 68.5 21.5 L 66.5 28 Z'], achter: [] };
    case 'kort':
      return { voor: [kap, 'M 46 28.5 C 52 25.5 60 25 66 29 C 61 26.5 53 26.5 46 28.5 Z'], achter: [] };
    case 'grijskort':
      return { voor: ['M 38.5 37 C 37.5 24 47 16.5 56 17 C 62 17.5 66 21.5 66.5 26.5 C 63 23.5 57.5 22.5 52 23.5 C 47.5 24.5 44.5 29 43.5 34 L 43.5 40 C 41.5 40.5 39.5 39.5 38.5 37 Z'], achter: [] };
    case 'gekamd':
      return { voor: [kap, 'M 44 33 C 46 27 53 24.5 60 25 C 64 25.3 67 27.5 67.5 31 C 63 27.5 55 27 48 30 Z'], achter: [] };
    case 'achterover':
      return { voor: ['M 38.5 37 C 37 23 47 15.5 57 15.5 C 64 15.8 68.5 21 68 28 C 64 23 56 21.5 50 23.5 C 46 25 44 29 43.5 34 L 43.5 40 C 41.5 40.5 39.5 39.5 38.5 37 Z'], achter: [] };
    case 'warrig':
      return {
        voor: [kap, 'M 42 28 C 38 24 40 18 45 18.5 C 45.5 14 51 13 53.5 16.5 C 56 12.5 62 13.5 62.5 18 C 67 17 70.5 21.5 68 25.5 C 70.5 28 69.5 33 66.5 33.5 C 65 31 62 30 59.5 32.5 C 58 29.5 54.5 29 52 31.5 C 49 29.5 45 29.5 42 28 Z'],
        achter: [],
      };
    case 'knot':
      return {
        voor: ['M 39 37.5 C 37.5 22 50 16 59 17.5 C 65.5 19 68 25 66.5 31 C 63 27.5 57 26 50.5 27 C 46 28 43.5 31 43 37.5 L 43 40.5 C 41 41 39.5 40 39 37.5 Z'],
        achter: ['M 37 31 C 30 31 28.5 22 34 19 C 39.5 16 44.5 21 43 27 C 42 30.5 40 31.2 37 31 Z'],
      };
    case 'staart':
      return {
        voor: [kap, 'M 46 29 C 52 25 61 24.5 67 29.5 C 61 27 53 27 46 29 Z'],
        achter: ['M 39 25 C 33 28 31 36 32 46 C 32.5 52 34 56 33 60 C 37 56 38 50 37.5 44 C 37 37 38.5 31 41.5 28 Z'],
      };
    case 'bob':
      return {
        voor: ['M 38 45 C 34 26 46 14 57 15.5 C 65 16.5 70 23 69 32 C 69 38 68.5 44 67.5 48 C 66.5 42 66.5 36 65.5 31 C 62 28 57.5 27.5 53 28 C 48 28.5 45 31 44 36 L 44.5 49 C 41.5 50 39 48.5 38 45 Z'],
        achter: [],
      };
    case 'vlechten':
      return {
        voor: [kap, 'M 46 29 C 52 25 61 24.5 67 29.5 C 61 27 53 27 46 29 Z'],
        achter: ['M 38 36 C 35 42 34 50 35 58 L 38.5 58 C 38 50 39 43 41.5 38 Z', 'M 64 42 C 66 48 66.5 54 66 59 L 69 59 C 69.5 53 68.5 47 66.5 41 Z'],
      };
    case 'kaal':
      return { voor: ['M 39 39 C 38 34 39 30 41.5 27.5 C 42.5 30 43 34 43.5 40 C 41.5 40.5 39.8 40.2 39 39 Z'], achter: [] };
  }
}

/** Een oog: wit, iris, oogleden, wimperrand; `s` = breedte (het verre oog is smaller). */
function Oog({ cx, cy, s, e, huid, id }: { cx: number; cy: number; s: number; e: Uitdrukking; huid: string; id: string }) {
  const w = 2.9 * s;
  const iris = DONKER;
  const lid = schaduw(huid, 0.14);
  if (e.ogen === 'dicht')
    return <path d={`M ${cx - w} ${cy - 0.4} C ${cx - w / 2} ${cy + 1.8} ${cx + w / 2} ${cy + 1.8} ${cx + w} ${cy - 0.4} C ${cx + w / 2} ${cy + 0.7} ${cx - w / 2} ${cy + 0.7} ${cx - w} ${cy - 0.4} Z`} fill={iris} />;
  if (e.ogen === 'blij')
    return <path d={`M ${cx - w} ${cy + 0.9} C ${cx - w / 2} ${cy - 1.9} ${cx + w / 2} ${cy - 1.9} ${cx + w} ${cy + 0.9} C ${cx + w / 2} ${cy - 0.6} ${cx - w / 2} ${cy - 0.6} ${cx - w} ${cy + 0.9} Z`} fill={iris} />;
  const groot = e.ogen === 'wijd' ? 1.35 : 1;
  const h = 1.7 * groot;
  const ww = w * groot;
  const amandel = `M ${cx - ww} ${cy} C ${cx - ww / 2} ${cy - h} ${cx + ww / 2} ${cy - h} ${cx + ww} ${cy - 0.2} C ${cx + ww / 2} ${cy + h * 0.85} ${cx - ww / 2} ${cy + h * 0.85} ${cx - ww} ${cy} Z`;
  // Waar de iris kijkt: naar de tekst (rechts), naar de kijker, weg, of omlaag
  const kijk: Record<string, [number, number]> = { open: [0.6, 0], recht: [-0.6, 0], weg: [-1.7, 0.7], neer: [0.3, 0.9], zwaar: [0.3, 0.4], wijd: [0, 0], leeg: [-0.3, 0.1], zacht: [0.3, 0.4] };
  const [dx, dy] = kijk[e.ogen] ?? [0, 0];
  const r = (e.ogen === 'wijd' ? 1.0 : 1.45) * Math.min(1, 0.55 + s * 0.5);
  // Het bovenste ooglid zakt (zwaar, neer, zacht, weg); bij een harde blik komt ook het onderste omhoog
  const zak = e.ogen === 'zwaar' ? 0.66 : e.ogen === 'neer' ? 0.82 : e.ogen === 'zacht' ? 0.5 : e.ogen === 'weg' ? 0.45 : e.ogen === 'recht' ? 0.32 : 0;
  const onder = e.ogen === 'recht' ? 0.3 : 0;
  const lidY = cy - h + zak * h * 1.6;
  const onderY = cy + h * 0.85 - onder * h * 1.6;
  return (
    <g>
      <clipPath id={id}>
        <path d={amandel} />
      </clipPath>
      <path d={amandel} fill={WIT} />
      <g clipPath={`url(#${id})`}>
        <circle cx={cx + dx * s} cy={cy + dy} r={r} fill={iris} />
        {e.ogen !== 'leeg' && <circle cx={cx + dx * s + r * 0.35} cy={cy + dy - r * 0.4} r={r * 0.32} fill={WIT} />}
        {zak > 0 && <rect x={cx - ww - 1} y={cy - h - 2} width={ww * 2 + 2} height={lidY - (cy - h - 2)} fill={lid} />}
        {onder > 0 && <rect x={cx - ww - 1} y={onderY} width={ww * 2 + 2} height={h * 2} fill={lid} />}
      </g>
      {/* De wimperrand: een donkere sikkel langs de bovenkant (of langs het gezakte lid) */}
      <path
        d={`M ${cx - ww - 0.4} ${zak ? lidY + 0.2 : cy + 0.1} C ${cx - ww / 2} ${zak ? lidY - 0.9 : cy - h - 0.7} ${cx + ww / 2} ${zak ? lidY - 0.9 : cy - h - 0.7} ${cx + ww + 0.6} ${zak ? lidY - 0.2 : cy - 0.5} C ${cx + ww / 2} ${zak ? lidY + 0.1 : cy - h + 0.45} ${cx - ww / 2} ${zak ? lidY + 0.1 : cy - h + 0.45} ${cx - ww - 0.4} ${zak ? lidY + 0.2 : cy + 0.1} Z`}
        fill={iris}
      />
      {onder > 0 && <path d={`M ${cx - ww * 0.8} ${onderY + 0.2} C ${cx - ww / 3} ${onderY - 0.5} ${cx + ww / 3} ${onderY - 0.5} ${cx + ww * 0.85} ${onderY - 0.1} L ${cx + ww * 0.85} ${onderY + 0.3} C ${cx + ww / 3} ${onderY} ${cx - ww / 3} ${onderY} ${cx - ww * 0.8} ${onderY + 0.6} Z`} fill={schaduw(huid, 0.35)} />}
    </g>
  );
}

/** Een wenkbrauw van buiten (x1, y1) naar binnen (x2, y2), aan de binnenkant dik d, met een boogje. */
function Brauw({ x1, y1, x2, y2, d, boog, kleur }: { x1: number; y1: number; x2: number; y2: number; d: number; boog: number; kleur: string }) {
  const mx = (x1 + x2) / 2;
  const my = (y1 + y2) / 2 - boog;
  return <path d={`M ${x1} ${y1} Q ${mx} ${my} ${x2} ${y2} L ${x2} ${y2 + d} Q ${mx} ${my + d * 0.8} ${x1} ${y1 + d * 0.45} Z`} fill={kleur} />;
}

function Wenkbrauwen({ e, kleur, dik, huid }: { e: Uitdrukking; kleur: string; dik: number; huid: string }) {
  // Het nabije oog links (binnenkant = rechts, naar de neus), het verre oog rechts (binnenkant = links)
  const op = e.brauw === 'op' ? -1.9 : 0;
  const binnen = e.brauw === 'frons' ? 2.3 : e.brauw === 'zorg' ? -2.3 : 0;
  const buiten = e.brauw === 'zorg' ? 1 : e.brauw === 'frons' ? -0.9 : 0;
  const scheef = e.brauw === 'scheef' ? -2.8 : 0;
  const boog = e.brauw === 'frons' ? 0.2 : e.brauw === 'op' ? 1.4 : 0.8;
  const plooi = schaduw(huid, 0.3);
  return (
    <>
      <Brauw x1={46.8} y1={36.2 + op + buiten} x2={55.2} y2={35.2 + op + binnen} d={dik} boog={boog} kleur={kleur} />
      <Brauw x1={65} y1={35.8 + op + buiten + scheef} x2={58.6} y2={35 + op + binnen + scheef * 0.6} d={dik * 0.85} boog={boog + (scheef ? 1 : 0)} kleur={kleur} />
      {/* Fronsrimpels tussen de brauwen; bij zorg schuine plooien op het voorhoofd */}
      {e.brauw === 'frons' && (
        <g fill={plooi}>
          <path d="M 56.3 35.6 C 56.7 37 56.8 38.2 56.5 39.4 L 56 39.4 C 56.2 38.2 56.1 37 55.7 35.8 Z" />
          <path d="M 58 35.5 C 58 36.8 57.9 38 57.6 39 L 57.2 38.9 C 57.4 38 57.5 36.8 57.5 35.6 Z" />
        </g>
      )}
      {e.brauw === 'zorg' && (
        <g fill={plooi}>
          <path d="M 51.5 31.8 C 54 30.6 56 30.4 57.5 31.2 L 57.4 31.7 C 56 31 54 31.2 51.6 32.4 Z" />
          <path d="M 58.5 31.2 C 60 30.6 61.5 30.8 62.6 31.6 L 62.4 32 C 61.4 31.3 60 31.2 58.6 31.7 Z" />
          <path d="M 53 33.4 C 54.6 32.7 56 32.6 57 33.1 L 56.9 33.5 C 56 33.1 54.6 33.2 53.1 33.9 Z" />
        </g>
      )}
    </>
  );
}

function Mond({ e, huid }: { e: Uitdrukking; huid: string }) {
  const lip = mix(huid, P.oudeGarde.accent, 0.4);
  const binnen = DONKER;
  const plooi = schaduw(huid, 0.3);
  // Lachplooien van neusvleugel naar mondhoek
  const lachplooi = (
    <g fill={plooi}>
      <path d="M 51 46 C 49.6 48 49.6 50.6 51.2 52.6 L 51.7 52.3 C 50.5 50.5 50.5 48.4 51.6 46.3 Z" />
      <path d="M 62.6 46.4 C 63.6 47.8 63.8 49.4 63 50.8 L 62.6 50.6 C 63.2 49.4 63 48 62.2 46.7 Z" />
    </g>
  );
  switch (e.mond) {
    case 'glimlach':
      return (
        <g>
          {lachplooi}
          <path d="M 52.4 49.4 C 55.2 53.6 59.2 53.4 62 48.8 C 59.6 55 54.6 55.2 52.4 49.4 Z" fill={lip} />
          <path d="M 53.4 50.4 C 56 52.4 59 52.2 61 50 C 59.2 53.2 55.6 53.4 53.4 50.4 Z" fill={schaduw(lip, 0.35)} />
        </g>
      );
    case 'breed':
      return (
        <g>
          {lachplooi}
          <path d="M 52 48.8 C 55.4 50.4 59 50.2 62.2 48.3 C 61 57.2 53.6 57.6 52 48.8 Z" fill={binnen} />
          <path d="M 52.6 49.3 C 55.6 50.8 59 50.6 61.6 48.9 L 61.1 50.9 C 58.6 52 55.6 52.1 53.2 51 Z" fill={WIT} />
          <path d="M 55 54.6 C 56.6 53.6 58.6 53.6 59.8 54.4 C 58.6 55.8 56.4 55.8 55 54.6 Z" fill={mix(lip, P.jubileum.hoofd, 0.3)} />
        </g>
      );
    case 'neer':
      return (
        <g>
          <path d="M 52.8 54 C 54.6 50.6 59.6 50.4 61.4 53.6 C 59.4 52.2 55 52.3 52.8 54 Z" fill={lip} />
          <path d="M 53 54.2 L 52.2 55.4 L 52.6 55.5 L 53.5 54.3 Z M 61.2 53.8 L 62 55 L 61.6 55.1 L 60.8 53.9 Z" fill={plooi} />
          <path d="M 55 56.8 C 56.4 56.2 58.2 56.2 59.4 56.7 C 58.2 57.4 56.4 57.4 55 56.8 Z" fill={plooi} />
        </g>
      );
    case 'smal':
      return (
        <g>
          <path d="M 53.4 51.6 C 56 52 58.6 51.9 61.2 51.3 L 61.2 52.1 C 58.6 52.6 56 52.7 53.4 52.3 Z" fill={schaduw(lip, 0.45)} />
          <path d="M 53.4 51.6 L 52.6 52.6 L 53.1 52.6 L 53.7 51.9 Z M 61.2 51.3 L 62 52.2 L 61.5 52.3 L 61 51.8 Z" fill={plooi} />
        </g>
      );
    case 'scheef':
      return (
        <g>
          <path d="M 62.6 46.2 C 63.8 47.8 63.9 49.6 63 51 L 62.5 50.8 C 63.2 49.5 63 48 62 46.6 Z" fill={plooi} />
          <path d="M 53 52.2 C 55.6 53 58.8 52.2 61.8 48.8 C 59.6 54.4 55.4 54.6 53 52.2 Z" fill={lip} />
          <circle cx={62.4} cy={50.4} r={0.5} fill={plooi} />
        </g>
      );
    case 'open':
      return (
        <g>
          <ellipse cx={57} cy={53} rx={2.3} ry={3.2} fill={binnen} />
          <path d="M 55 51 C 56.2 50.1 57.8 50.1 59 51 L 58.6 51.7 C 57.6 51.2 56.4 51.2 55.4 51.7 Z" fill={WIT} />
        </g>
      );
    case 'tanden':
      return (
        <g>
          <path d="M 52.8 53 C 55.4 50.8 59 50.6 61.6 52.4 C 60 55.4 54.8 55.8 52.8 53 Z" fill={lip} />
          <path d="M 53.6 52.8 C 55.6 51.6 58.8 51.4 60.8 52.4 C 59.4 54.2 55.4 54.4 53.6 52.8 Z" fill={WIT} />
          <path d="M 53.8 52.9 C 55.8 53.2 58.6 53 60.6 52.6 L 60.6 52.9 C 58.6 53.4 55.8 53.6 53.8 53.2 Z" fill={schaduw(WIT, 0.5)} />
          <path d="M 53 53.2 L 52.2 54.6 L 52.7 54.6 L 53.4 53.4 Z M 61.4 52.6 L 62.2 54 L 61.7 54 L 61 52.8 Z" fill={plooi} />
        </g>
      );
    default:
      return (
        <g>
          <path d="M 53.2 51.4 C 55.4 51.9 58.6 51.9 61 51 C 58.8 53.4 55.4 53.5 53.2 51.4 Z" fill={lip} />
          <path d="M 53.2 51.4 C 55.4 51.7 58.6 51.7 61 51 L 60.9 51.4 C 58.6 52 55.4 52.1 53.3 51.7 Z" fill={schaduw(lip, 0.4)} />
        </g>
      );
  }
}

/** Een ster met vijf punten rond (x, y), straal r. */
function Ster({ x, y, r, kleur }: { x: number; y: number; r: number; kleur: string }) {
  const pt = Array.from({ length: 10 }, (_, i) => {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rr = i % 2 ? r * 0.42 : r;
    return `${(x + Math.cos(a) * rr).toFixed(2)} ${(y + Math.sin(a) * rr).toFixed(2)}`;
  });
  return <path d={`M ${pt.join(' L ')} Z`} fill={kleur} />;
}

/** De kleren (in de maat van het lijf; in beeld is ongeveer y 66–82): de vorm van het lijf plus wat het herkenbaar maakt. */
function Kleren({ u, id }: { u: Uiterlijk; id: string }) {
  const k = u.kledingKleur;
  const a = u.kledingAccent ?? licht(k, 0.4);
  const sch = schaduw(k, 0.3);
  const lijf = u.kind ? LIJF_KIND : LIJF;
  // De schaduwkant: links (het licht komt van rechtsvoor)
  const schaduwKant = 'M 6 100 C 8 81 23 71 42 66.5 L 45 66.5 C 34 74 28 86 27 100 Z';
  const delen: ReactNode[] = [];
  const hals = (d: string) => delen.push(<path key={`hals${delen.length}`} d={d} fill={u.huid} />);
  const knopen = (x: number, y0: number, n: number, dy: number, kleur: string, r = 0.9) => {
    for (let i = 0; i < n; i++) delen.push(<circle key={`kn${delen.length}`} cx={x} cy={y0 + i * dy} r={r} fill={kleur} />);
  };
  const soort: Kleding = u.kleding;
  if (soort === 'windbreaker') {
    // Een sportief jack: opstaande kraag, contrastbiezen over de schouders, rits met trekker
    delen.push(<path key="glans" d="M 63 72 C 75 74 85 82 88 100 L 81 100 C 78 87 72 79 61 75 Z" fill={licht(k, 0.14)} />);
    delen.push(<path key="bies1" d="M 14 86 C 22 78 31 73 41 69.5 L 42 71.6 C 32 75 24 80 16.5 88 Z" fill={a} />);
    delen.push(<path key="bies2" d="M 61 69.6 C 71 71.5 80 76 86 84 L 84 86 C 78.5 78.5 70 74 60.5 71.8 Z" fill={schaduw(a, 0.12)} />);
    delen.push(<path key="kraag1" d="M 40 59.5 L 44.5 71.5 L 51.5 68.5 L 46.5 58.5 Z" fill={licht(k, 0.08)} />);
    delen.push(<path key="kraag1r" d="M 40 59.5 L 46.5 58.5 L 46.8 59.6 L 40.4 60.7 Z" fill={a} />);
    delen.push(<path key="kraag2" d="M 57.5 58.5 L 55.5 70.5 L 63.5 68.5 L 64.5 59.5 Z" fill={sch} />);
    delen.push(<path key="kraag2r" d="M 57.5 58.5 L 64.5 59.5 L 64.4 60.6 L 57.4 59.6 Z" fill={schaduw(a, 0.15)} />);
    delen.push(<path key="rits" d="M 51.2 68.5 L 52.6 68.5 L 55.4 100 L 54 100 Z" fill={licht(k, 0.45)} />);
    delen.push(<rect key="trekker" x={51.6} y={70} width={1.8} height={4} rx={0.6} fill={P.oudeGarde.hoofd} />);
  } else if (soort === 'pyjama') {
    // Ziekenhuispyjama: brede, duidelijke strepen, biezen langs de revers, een borstzakje
    hals('M 45 65 L 51 80 L 57.5 65 Z');
    delen.push(
      <g key="strepen" clipPath={`url(#${id}-lijf)`}>
        {Array.from({ length: 14 }, (_, i) => (
          <rect key={i} x={2 + i * 7} y={60} width={3.2} height={45} fill={a} transform="rotate(4 50 80)" />
        ))}
      </g>,
    );
    delen.push(<path key="zak" d="M 62 76 L 71 75.5 L 71.5 83 L 62.5 83.5 Z" fill={licht(k, 0.15)} />);
    delen.push(<rect key="zakrand" x={62} y={75.6} width={9.2} height={1.1} fill={a} transform="rotate(-3 66 76)" />);
    delen.push(<path key="revers1" d="M 43 66 L 51 80 L 46 82 L 38.5 69 Z" fill={licht(k, 0.3)} />);
    delen.push(<path key="bies1" d="M 43 66 L 51 80 L 50.2 80.4 L 42.2 66.4 Z" fill={a} />);
    delen.push(<path key="revers2" d="M 58.5 66 L 51 80 L 56 82 L 63.5 69 Z" fill={schaduw(k, 0.08)} />);
    delen.push(<path key="bies2" d="M 58.5 66 L 51 80 L 51.8 80.4 L 59.3 66.4 Z" fill={a} />);
    knopen(51.5, 85, 2, 8, a, 1);
  } else if (soort === 'aobaba') {
    // Áo bà ba: lage ronde hals, een duidelijke knoopsluiting, zakken met een rand
    hals('M 44.5 64 C 46 72 56 72 57.5 64 Z');
    delen.push(<path key="halsrand" d="M 44 64 C 45.5 73 56.5 73 58 64 L 57.4 64 C 56 72 46 72 44.6 64 Z" fill={schaduw(k, 0.35)} />);
    delen.push(<path key="naad" d="M 51.6 71.5 L 53.2 71.5 L 56 100 L 54.4 100 Z" fill={sch} />);
    for (let i = 0; i < 3; i++) {
      delen.push(<rect key={`lus${i}`} x={51.6 + i * 0.8} y={75.6 + i * 7} width={4.2} height={1.1} rx={0.5} fill={licht(k, 0.3)} />);
      delen.push(<circle key={`k${i}`} cx={53.3 + i * 0.8} cy={76.1 + i * 7} r={1.05} fill={a} />);
    }
    delen.push(<path key="zak" d="M 64 80 L 75 81 L 75 82.2 L 64 81.2 Z" fill={schaduw(k, 0.35)} />);
  } else if (soort === 'uniform') {
    // Een verzonnen uniform (2.1: geen echte emblemen): rode kraagspiegels met een gouden streep, gouden
    // schouderstukken met sterren, gouden knopen, een lintjesbalk, borstzakken met klep
    hals('M 46 64 L 51 70 L 56.5 64 Z');
    delen.push(<path key="glans" d="M 63 71 C 75 73 85 81 88 100 L 81 100 C 78 87 72 79 61 74 Z" fill={licht(k, 0.08)} />);
    delen.push(<path key="kraag1" d="M 42 62.5 L 51 70.5 L 45.5 75 L 37.5 67 Z" fill={licht(k, 0.1)} />);
    delen.push(<path key="kraag2" d="M 59.5 62.5 L 51 70.5 L 56.5 75 L 64 67 Z" fill={sch} />);
    delen.push(<path key="spiegel1" d="M 40.8 66.4 L 45.3 70.8 L 43.2 73.2 L 38.8 68.6 Z" fill={ROOD} />);
    delen.push(<path key="spiegel2" d="M 61.2 66.4 L 56.8 70.8 L 58.9 73.2 L 63.2 68.6 Z" fill={schaduw(ROOD, 0.15)} />);
    delen.push(<rect key="ks1" x={40.6} y={69} width={3} height={1.2} fill={GOUD} transform="rotate(45 42 69.6)" />);
    delen.push(<rect key="ks2" x={58.6} y={69} width={2.6} height={1.1} fill={GOUD} transform="rotate(-45 60 69.6)" />);
    delen.push(<path key="ep1" d="M 15 84 L 34 72 L 38 76.5 L 19.5 89 Z" fill={a} />);
    delen.push(<path key="ep1s" d="M 16.6 85.6 L 35.6 73.6 L 36.6 74.8 L 17.8 87.1 Z" fill={ROOD} />);
    delen.push(<Ster key="es1" x={25} y={81.5} r={1.4} kleur={P.westerlingen.hoofd} />);
    delen.push(<Ster key="es2" x={30} y={78.2} r={1.4} kleur={P.westerlingen.hoofd} />);
    delen.push(<path key="ep2" d="M 64 72.5 L 85 80 L 82.5 85 L 62 77 Z" fill={schaduw(a, 0.12)} />);
    delen.push(<path key="ep2s" d="M 63.6 74.6 L 84.2 82 L 83.7 83 L 63.1 75.6 Z" fill={schaduw(ROOD, 0.15)} />);
    delen.push(<Ster key="es3" x={72} y={78.4} r={1.3} kleur={licht(P.westerlingen.hoofd, 0)} />);
    knopen(51.8, 77.5, 3, 7, GOUD, 1.15);
    delen.push(<path key="klep1" d="M 32 83 L 45 83 L 44 87 L 38.5 88 L 33 87 Z" fill={sch} />);
    delen.push(<circle key="kk1" cx={38.5} cy={86} r={0.8} fill={GOUD} />);
    delen.push(<path key="klep2" d="M 58 83 L 71 83 L 70 87 L 64.5 88 L 59 87 Z" fill={sch} />);
    delen.push(<circle key="kk2" cx={64.5} cy={86} r={0.8} fill={GOUD} />);
    // Lintjesbalk boven de rechterzak (vanaf de kijker), verzonnen kleuren
    [ROOD, STER, P.familie.accent, ROOD].forEach((kl, i) => delen.push(<rect key={`lint${i}`} x={58.5 + i * 3.2} y={79.2} width={3.2} height={2.3} fill={kl} />));
  } else if (soort === 'pak' || soort === 'linnen') {
    hals('M 45.5 65 L 51 72 L 56.5 65 Z');
    delen.push(<path key="hemd" d="M 43 65.5 L 51 89 L 59 65.5 Z" fill={a} />);
    if (soort === 'pak') {
      delen.push(<path key="boord1" d="M 45 64.5 L 51 71 L 48 73 L 43.2 66.5 Z" fill={licht(a, 0.2)} />);
      delen.push(<path key="boord2" d="M 57 64.5 L 51 71 L 54 73 L 58.8 66.5 Z" fill={schaduw(a, 0.12)} />);
      delen.push(<path key="knoop" d="M 49.4 70 L 52.8 70 L 52.4 73 L 49.8 73 Z" fill={schaduw(ROOD, 0.4)} />);
      delen.push(<path key="das" d="M 49.8 73 L 52.4 73 L 54 86 L 51.1 89.5 L 48.4 86 Z" fill={schaduw(ROOD, 0.25)} />);
      delen.push(<path key="dasglans" d="M 51.6 73 L 52.4 73 L 53.6 85 L 52.6 86 Z" fill={schaduw(ROOD, 0.05)} />);
    } else {
      // Linnen: open kraag met een gekleurde zijden halsdoek
      delen.push(<path key="doek" d="M 45.5 65.5 C 48 69.5 54 69.5 56.5 65.5 L 57.5 67.5 C 55 72 52.5 73 51 73 C 49.5 73 47 72 44.5 67.5 Z" fill={P.macht.hoofd} />);
      delen.push(<path key="doek2" d="M 49.5 72 L 52.5 72 L 54 80 L 51 82 L 48.5 79 Z" fill={schaduw(P.macht.hoofd, 0.18)} />);
      delen.push(<path key="doekstip" d="M 50.5 75 L 51.8 75 L 51.6 76.2 L 50.6 76.2 Z" fill={WIT} />);
    }
    delen.push(<path key="revers1" d="M 41 66.5 L 51 89 L 47 93 L 34 70.5 Z" fill={schaduw(k, soort === 'pak' ? 0.2 : 0.1)} />);
    delen.push(<path key="revers2" d="M 61 66.5 L 51 89 L 55 93 L 68 70.5 Z" fill={schaduw(k, soort === 'pak' ? 0.38 : 0.2)} />);
    delen.push(<path key="naad1" d="M 34 70.5 L 37.5 72.5 L 36.8 73.4 L 33.4 71.4 Z" fill={schaduw(k, 0.45)} />);
    if (u.speld) {
      delen.push(<circle key="speld" cx={39.5} cy={75.5} r={1.7} fill={ROOD} />);
      delen.push(<Ster key="speldster" x={39.5} y={75.5} r={1} kleur={STER} />);
    }
    // Pochet in het borstzakje
    delen.push(
      <path key="pochet" d="M 66 79 L 74 78 L 73 81 L 71.5 79.8 L 70 81.4 L 68.5 80 L 67 81.6 Z" fill={soort === 'pak' ? WIT : P.macht.hoofd} />,
    );
    delen.push(<path key="zak" d="M 65.5 80.8 L 74.5 79.8 L 74.5 81.2 L 65.5 82.2 Z" fill={schaduw(k, 0.3)} />);
  } else if (soort === 'glimhemd') {
    // Lâm: zwart glimmend overhemd, wijd open kraag, sterke glans
    hals('M 44.5 64.5 L 51.5 82 L 58.5 64.5 Z');
    // Een opvallende opdruk: gouden krullen verspreid over het zwarte hemd
    for (let i = 0; i < 18; i++) {
      const x = 12 + (i % 6) * 14 + (Math.floor(i / 6) % 2) * 7;
      const y = 72 + Math.floor(i / 6) * 8;
      if (Math.abs(x - 51.5) < 9 && y < 84) continue;
      delen.push(<path key={`krul${i}`} d={`M ${x} ${y} c 1.6 -2.2 4 -1.4 3.6 0.6 c -0.3 1.4 -2 1.4 -2 0.3`} fill="none" stroke={mix(k, GOUD, 0.55)} strokeWidth={0.7} />);
    }
    delen.push(<path key="kraag1" d="M 41.5 63.5 L 51.5 82 L 45 82.5 L 35 68 Z" fill={licht(k, 0.14)} />);
    delen.push(<path key="kraag1g" d="M 41.5 63.5 L 44.5 69 L 39 70.8 L 35 68 Z" fill={licht(k, 0.3)} />);
    delen.push(<path key="kraag2" d="M 61 63.5 L 51.5 82 L 58 82.5 L 67.5 68 Z" fill={sch} />);
    delen.push(<path key="glans1" d="M 66 72 C 73 77 78 87 79 100 L 74.5 100 C 73.5 89 70 80 63.5 75 Z" fill={licht(k, 0.42)} />);
    delen.push(<path key="glans1b" d="M 70 74.5 C 75 79 78.5 86 80 94 L 78.5 94 C 77 86 73.5 80 68.6 75.6 Z" fill={licht(k, 0.62)} />);
    delen.push(<path key="glans2" d="M 30 77 C 27.5 84 26.5 92 26.5 100 L 23.5 100 C 23.5 91 25.5 83 28.5 76 Z" fill={licht(k, 0.26)} />);
  } else if (soort === 'voetbal') {
    // Danny: rood voetbalshirt, witte kraag, witte schouderbanen, een (verzonnen) clubwapen en een sponsorvlak
    hals('M 45.5 65 L 51 73 L 56.5 65 Z');
    delen.push(<path key="v" d="M 43 65 L 51 75 L 59 65 L 57.2 64.8 L 51 72.2 L 44.8 64.8 Z" fill={a} />);
    delen.push(<path key="schouder1" d="M 12 88 C 20 79 30 73 42 68 L 43 70.4 C 32 75 23 81 15 90.5 Z" fill={a} />);
    delen.push(<path key="schouder2" d="M 60 68 C 72 70.5 82 76.5 89 86 L 86.6 88 C 80.5 79.5 71 73.5 59.4 70.5 Z" fill={schaduw(a, 0.12)} />);
    delen.push(<path key="wapen" d="M 63 77 L 69 77 L 69 80.5 C 69 82.5 67 83.6 66 84 C 65 83.6 63 82.5 63 80.5 Z" fill={a} />);
    delen.push(<path key="wapen2" d="M 64.2 78 L 67.8 78 L 67.8 80.4 C 67.8 81.6 66.6 82.4 66 82.7 C 65.4 82.4 64.2 81.6 64.2 80.4 Z" fill={P.familie.accent} />);
    delen.push(<rect key="sponsor" x={36} y={84} width={22} height={5} rx={1} fill={a} />);
    delen.push(<rect key="sponsor2" x={38} y={85.6} width={18} height={1.8} fill={schaduw(k, 0.1)} />);
  } else if (soort === 'tshirt' || soort === 'hemdje') {
    if (soort === 'hemdje') {
      // Een hemdje: blote schouders, smalle bandjes
      delen.push(<path key="schouders" d={lijf} fill={u.huid} />);
      delen.push(<path key="romp" d="M 30 100 C 31 86 34 77 37 71 L 41 71 C 43 76 59 76 62 71 L 66 71 C 69 78 71 88 72 100 Z" fill={k} />);
      delen.push(<path key="schaduw" d="M 6 100 C 8 81 23 71 42 66.5 L 45 66.5 C 34 74 28 86 27 100 Z" fill={schaduw(u.huid, 0.25)} />);
    } else {
      hals('M 45 65 C 46.5 70 55.5 70 57 65 Z');
      delen.push(<path key="boord" d="M 44.4 64.8 C 46 71.4 56 71.4 57.6 64.8 L 57 64.8 C 55.6 70.2 46.4 70.2 45 64.8 Z" fill={a} />);
      // Een opdruk op de borst
      delen.push(<circle key="print" cx={53} cy={83} r={6.5} fill={a} />);
      delen.push(<Ster key="printster" x={53} y={83.4} r={4.2} kleur={u.kledingKleur} />);
    }
  } else if (soort === 'polo' || soort === 'hemd') {
    hals('M 45.5 65 L 51 73 L 56.5 65 Z');
    const kraag = soort === 'polo' ? a : licht(k, 0.12);
    delen.push(<path key="kraag1" d="M 42.5 63.5 L 51 73 L 45.5 76 L 38.5 68 Z" fill={kraag} />);
    delen.push(<path key="kraag2" d="M 59.5 63.5 L 51 73 L 56.5 76 L 63.5 68 Z" fill={schaduw(kraag, 0.25)} />);
    delen.push(<rect key="placket" x={50.6} y={73} width={2.4} height={soort === 'polo' ? 10 : 27} fill={schaduw(k, 0.12)} />);
    knopen(51.8, 76, soort === 'polo' ? 2 : 4, 4.5, licht(k, 0.5), 0.75);
    if (soort === 'polo') delen.push(<circle key="logo" cx={66} cy={79} r={1.6} fill={a} />);
    else {
      delen.push(<path key="zak" d="M 63 77 L 72 76.5 L 72.4 84 L 63.4 84.5 Z" fill={schaduw(k, 0.12)} />);
      delen.push(<rect key="zakrand" x={63} y={76.6} width={9} height={1} fill={schaduw(k, 0.3)} transform="rotate(-3 67 77)" />);
      if (u.pen) {
        delen.push(<rect key="pen" x={65} y={73.5} width={1.3} height={5.5} rx={0.5} fill={P.familie.accent} />);
        delen.push(<rect key="penclip" x={65.3} y={73.8} width={0.6} height={3} fill={P.oudeGarde.hoofd} />);
      }
    }
  } else if (soort === 'blouse') {
    hals('M 45 65 L 51 76 L 57 65 Z');
    delen.push(<path key="kraag1" d="M 43.5 64 L 51 76 L 44 77 L 37.5 68.5 Z" fill={licht(k, 0.35)} />);
    delen.push(<path key="kraag2" d="M 58.5 64 L 51 76 L 58 77 L 64.5 68.5 Z" fill={licht(k, 0.2)} />);
    knopen(51.3, 79, 3, 5, licht(k, 0.5), 0.8);
  } else if (soort === 'gewaad') {
    hals('M 46 65 L 56 65 L 56 68 L 46 68 Z');
    delen.push(<rect key="staande" x={44.5} y={64.5} width={13} height={4} rx={1} fill={licht(k, 0.15)} />);
    delen.push(<path key="voorpand" d="M 51 68.5 C 58 74 64 77 70 79 L 70 81 C 63 79 57 76 51 71 Z" fill={sch} />);
    delen.push(<path key="sjerp" d="M 20 84 C 35 76 55 80 82 90 L 80 95 C 55 85 36 82 22 89 Z" fill={P.familie.basis} />);
    knopen(68, 79.5, 1, 0, P.oudeGarde.accent, 1.2);
  }
  return (
    <g>
      <clipPath id={`${id}-lijf`}>
        <path d={lijf} />
      </clipPath>
      <path d={lijf} fill={k} />
      {soort !== 'hemdje' && <path d={schaduwKant} fill={sch} clipPath={`url(#${id}-lijf)`} />}
      <g clipPath={`url(#${id}-lijf)`}>{delen}</g>
      {u.tasband && (
        <g>
          <path d="M 64 66.5 L 72.5 69.5 L 37 100 L 26.5 100 Z" fill={mix(P.stad.hoofd, P.oudeGarde.basis, 0.3)} />
          <path d="M 68.5 68 L 72.5 69.5 L 37 100 L 33 100 Z" fill={mix(P.stad.hoofd, P.oudeGarde.basis, 0.55)} />
          {/* De gesp */}
          <path d="M 58 76.5 L 63.6 79.5 L 61.2 82.6 L 55.6 79.6 Z" fill={P.oudeGarde.hoofd} />
          <path d="M 58.4 78 L 62 80 L 60.8 81.4 L 57.2 79.4 Z" fill={mix(P.stad.hoofd, P.oudeGarde.basis, 0.3)} />
        </g>
      )}
      {u.rugzak && (
        <g fill={mix(P.stad.basis, P.familie.accent, 0.35)}>
          <path d="M 28 72 L 35 69.5 L 34 100 L 26 100 Z" />
          <path d="M 68 70 L 75 72 L 76 100 L 68.5 100 Z" />
          <rect x={28} y={82} width={7} height={2.4} fill={P.oudeGarde.hoofd} />
          <rect x={68.5} y={82} width={7} height={2.4} fill={P.oudeGarde.hoofd} />
        </g>
      )}
      {u.ketting && (
        <g>
          <path d="M 45.5 65.5 C 46.5 76 56.5 77.5 58.5 65.7 C 57 75.6 47.8 75 46.8 65.5 Z" fill={GOUD} />
          <path d="M 50.8 74.8 L 53.2 74.8 L 53.6 78.6 L 52 80 L 50.4 78.6 Z" fill={GOUD} />
          <path d="M 51.4 75.6 L 52.6 75.6 L 52.8 78 L 52 78.8 L 51.2 78 Z" fill={licht(GOUD, 0.45)} />
        </g>
      )}
    </g>
  );
}

function Hoofddeksel({ u }: { u: Uiterlijk }) {
  const k = u.hoofddekselKleur ?? DONKER;
  switch (u.hoofddeksel) {
    case 'pet':
      // Een hoge, stijve dienstpet: kroon, rode band, gouden koord, zwarte klep, groot verzonnen embleem
      return (
        <g>
          <path d="M 35.5 30 C 33 17 50 9.5 64 13.5 C 71.5 15.8 73.5 22 71 28.5 L 38 31.5 Z" fill={k} />
          <path d="M 35.5 30 C 33 17 41 12 49 11.5 C 43.5 15.5 41.5 22 41.5 31 Z" fill={schaduw(k, 0.25)} />
          <path d="M 58 12.6 C 65 13 70 16 71.2 21.5 C 68 17.5 63.5 15 58 14 Z" fill={licht(k, 0.15)} />
          <path d="M 37 27 L 71.3 24.6 L 71 30.4 L 37.6 32.6 Z" fill={ROOD} />
          <path d="M 37 27 L 46 26.4 L 46.4 32 L 37.6 32.6 Z" fill={schaduw(ROOD, 0.25)} />
          <path d="M 44 29.6 L 72 27.6 L 72 28.6 L 44 30.6 Z" fill={GOUD} />
          <path d="M 50 31.6 C 59 29.6 70.5 30 77 33.6 C 67 36 57.5 35.6 50 33.6 Z" fill={DONKER} />
          <path d="M 60 31 C 66 30.6 72 31.4 76 33.2 L 74.5 33.4 C 71 32 66 31.4 60.5 31.6 Z" fill={licht(DONKER, 0.25)} />
          {/* Een verzonnen embleem (2.1: geen echte emblemen): gouden vleugels rond een groen schild */}
          <path d="M 61 19 C 57 16.5 53 17 50.5 19.5 C 54 19.4 56.5 20.6 58 22.4 Z M 61 19 C 65 16.5 69 17 71.5 19.5 C 68 19.4 65.5 20.6 64 22.4 Z" fill={GOUD} />
          <path d="M 57.8 16.8 L 64.2 16.8 L 64.2 21 C 64.2 23.6 62 25 61 25.6 C 60 25 57.8 23.6 57.8 21 Z" fill={GOUD} />
          <path d="M 59 18 L 63 18 L 63 20.8 C 63 22.6 61.7 23.6 61 24 C 60.3 23.6 59 22.6 59 20.8 Z" fill={schaduw(k, 0.2)} />
          <rect x={59.6} y={19.6} width={2.8} height={0.9} fill={GOUD} />
        </g>
      );
    case 'panama':
      return (
        <g>
          <path d="M 27 29.5 C 40 24.5 68 23.5 79 28.5 C 68 32 40 33 27 29.5 Z" fill={schaduw(k, 0.1)} />
          <path d="M 40.5 27 C 40 15 64 12.5 66 24.5 L 66.3 28.5 L 40.5 29.5 Z" fill={k} />
          <path d="M 47 15.2 C 52 13.5 60 13.8 63 17 C 58 16 52 16.2 47.5 17.4 Z" fill={schaduw(k, 0.15)} />
          <path d="M 40.5 24.8 L 66.2 23.2 L 66.3 27.4 L 40.5 28.8 Z" fill={DONKER} />
          <path d="M 40.5 24.8 L 66.2 23.2 L 66.2 24 L 40.5 25.6 Z" fill={P.oudeGarde.accent} />
        </g>
      );
    case 'nonla':
      return (
        <g>
          <path d="M 25 31 L 52 6 L 80 30 C 63 34.5 43 34.5 25 31 Z" fill={k} />
          <path d="M 25 31 L 52 6 L 45 33.4 C 37.5 33.2 31 32.2 25 31 Z" fill={schaduw(k, 0.15)} />
          <path d="M 37 20 L 67 20.5 L 68.5 21.8 L 35.6 21.3 Z M 31 25.8 L 73 26.3 L 74.6 27.6 L 29.6 27.1 Z" fill={schaduw(k, 0.08)} />
        </g>
      );
    case 'petje':
      return (
        <g>
          <path d="M 38 30 C 37 18 50 13 60 15.5 C 67 17.5 69.5 23 68.5 29.5 Z" fill={k} />
          <path d="M 52 15 L 54 15 L 55 29.5 L 53 29.6 Z" fill={schaduw(k, 0.2)} />
          <path d="M 60 28 C 66 26.5 75 27.5 79 30.5 C 72.5 31.5 65 31.2 60 30.4 Z" fill={schaduw(k, 0.2)} />
          <circle cx={53} cy={15.5} r={1} fill={schaduw(k, 0.3)} />
        </g>
      );
    case 'sjaal':
      return (
        <g>
          <path d="M 38 40 C 35 22 49 14.5 59 16 C 66 17 69.5 24 68 31 C 64 28 57.5 27 51 28 C 46.5 29 44 33 43.5 40 Z" fill={k} />
          <path d="M 38 40 C 36 46 37 52 40.5 56 L 43 54 C 41.5 50 42 45 43.5 40 Z" fill={schaduw(k, 0.2)} />
          <path d="M 44 26 C 50 21.5 58 20.5 65 23.5 L 64.6 24.6 C 58 22 50.5 22.8 44.6 27 Z" fill={licht(k, 0.3)} />
        </g>
      );
    default:
      return null;
  }
}

function HandenMet({ e, u }: { e: Uitdrukking; u: Uiterlijk }) {
  const huid = u.huid;
  const hand = (x: number, y: number, r = 0) => (
    <g transform={`rotate(${r} ${x} ${y})`}>
      <ellipse cx={x} cy={y} rx={5.2} ry={3.6} fill={huid} />
      <ellipse cx={x - 1.5} cy={y + 1.2} rx={3.4} ry={1.8} fill={schaduw(huid, 0.15)} />
    </g>
  );
  if (e.handen === 'poetsen') {
    const zilver = P.oudeGarde.hoofd;
    return (
      <g>
        <path d="M 36 88 C 36 97 64 97 64 88 Z" fill={zilver} />
        <path d="M 36 88 C 36 92 44 95 50 95.5 C 43 93.5 39 91 38.5 88 Z" fill={schaduw(zilver, 0.2)} />
        <ellipse cx={50} cy={88} rx={14} ry={2.6} fill={licht(zilver, 0.35)} />
        <path d="M 52 91 L 55 90.6 L 54 93.4 Z" fill={WIT} />
        {/* Een doek in de rechterhand, de linker houdt de kom */}
        <path d="M 54 84 C 60 82 66 84 67 88 C 63 90 57 90 54 88 Z" fill={mix(P.ziekenhuis.accent, P.stad.hoofd, 0.3)} />
        {hand(62, 85.5, -15)}
        {hand(34.5, 92, 30)}
        {u.armband && <rect x={27} y={93} width={2.2} height={6} rx={1} fill={licht(zilver, 0.2)} transform="rotate(30 28 96)" />}
      </g>
    );
  }
  if (e.handen === 'geld') {
    const geld = mix(P.stad.accent, P.westerlingen.hoofd, 0.25);
    return (
      <g>
        {[-14, -4, 6].map((r, i) => (
          <rect key={i} x={42} y={80} width={17} height={9} fill={i === 1 ? schaduw(geld, 0.12) : geld} transform={`rotate(${r} 50 90)`} />
        ))}
        {hand(41, 91, 20)}
        {hand(60, 90, -20)}
        {/* Een gouden horloge */}
        <rect x={64} y={88} width={3} height={5} rx={1} fill={GOUD} transform="rotate(-20 65 90)" />
      </g>
    );
  }
  if (e.handen === 'boek') {
    const kaft = mix(P.oudeGarde.accent, P.oudeGarde.basis, 0.45);
    return (
      <g transform="rotate(-8 34 92)">
        <rect x={21} y={86} width={22} height={16} rx={1} fill={kaft} />
        <rect x={21} y={86} width={2.4} height={16} fill={schaduw(kaft, 0.3)} />
        <rect x={23.5} y={88.5} width={17} height={1} fill={mix(P.ziekenhuis.accent, kaft, 0.4)} />
        {hand(42, 93, -30)}
      </g>
    );
  }
  return null;
}

/** Een portret uit 2.1, getekend. `id` maakt de knipvormen uniek als er twee tegelijk in beeld zijn. */
export function Tekening({ u, e, rand }: { u: Uiterlijk; e: Uitdrukking; rand: string }) {
  const id = useId().replace(/:/g, '');
  const huid = u.huid;
  const huidSch = schaduw(huid, 0.22);
  const haar = haarVormen(u.haar);
  const gezicht = u.mager ? GEZICHT_MAGER : GEZICHT;
  const kantel = e.kantel ?? 0;
  // Het hoofd draait om de nek; een kind heeft een groter hoofd
  const hoofdT = `rotate(${kantel} ${NEK[0]} ${NEK[1]})${u.kind ? ` translate(${NEK[0]} ${NEK[1]}) scale(1.1) translate(${-NEK[0]} ${-NEK[1]})` : ''}`;
  const brauwKleur = u.grijs ?? u.haarKleur;
  const lijf = u.kind ? LIJF_KIND : LIJF;
  const metHaar = u.hoofddeksel !== 'nonla' && u.hoofddeksel !== 'sjaal';

  // De vormen die samen het silhouet maken: eerst als randlicht, iets naar rechts geschoven
  const randLijf = `translate(${RAND.x} ${RAND.y}) ${LIJF_T}`;
  const randHoofd = `translate(${RAND.x} ${RAND.y}) ${HOOFD_T}`;

  return (
    <svg viewBox="0 0 100 100" width="100%" height="100%" style={{ display: 'block', background: ACHTER }}>
      <g fill={rand}>
        <path d={lijf} transform={randLijf} />
        <g transform={randHoofd}>
          <g transform={hoofdT}>
            <path d={NEK_VORM} />
            {haar.achter.map((d, i) => (
              <path key={i} d={d} />
            ))}
            <path d={gezicht} />
            {metHaar && haar.voor.map((d, i) => <path key={i} d={d} />)}
          </g>
        </g>
      </g>
      <g transform={HOOFD_T}>
        <g transform={hoofdT}>
          {/* Achter het hoofd: knot, staart, vlechten; dan de nek */}
          {haar.achter.map((d, i) => (
            <path key={i} d={d} fill={u.haarKleur} />
          ))}
          <path d={NEK_VORM} fill={huidSch} />
        </g>
      </g>
      <g transform={LIJF_T}>
        <Kleren u={u} id={id} />
      </g>
      <g transform={HOOFD_T}>
        <g transform={hoofdT}>
          <path d={gezicht} fill={huid} />
          <path d={GEZICHT_SCHADUW} fill={huidSch} />
          <ellipse cx={42} cy={42.5} rx={2.6} ry={4} fill={huidSch} />
          <ellipse cx={42.4} cy={42.5} rx={1.3} ry={2.4} fill={schaduw(huid, 0.35)} />
          {u.oorbel && (
            <g>
              <circle cx={42.3} cy={47.6} r={1.5} fill={P.oudeGarde.hoofd} />
              <circle cx={42.3} cy={47.6} r={0.7} fill={huidSch} />
            </g>
          )}
          {u.stoppels && <path d="M 44 48 C 46 55 50 58.5 53 58.8 C 59.5 58.5 64.5 53 66 46.5 C 63 52 58 55.5 53 55.5 C 49 55.5 46 52.5 44 48 Z" fill={u.grijs ?? u.haarKleur} opacity={0.5} />}
          {/* Rimpels: voorhoofd, en bij oud ook van neus naar mond */}
          {u.leeftijd >= 1 && (
            <g fill={schaduw(huid, 0.14)}>
              <rect x={51} y={30.4} width={10} height={0.6} rx={0.3} />
              {u.leeftijd >= 2 && <rect x={52} y={32.3} width={8} height={0.55} rx={0.3} />}
            </g>
          )}
          {u.leeftijd >= 2 && <path d="M 60 47.5 C 58.8 49.5 58.6 51.5 59.6 53.5 L 59.2 53.6 C 58 51.5 58.2 49.5 59.5 47.5 Z" fill={schaduw(huid, 0.2)} />}
          {u.mager && <path d="M 46 45 C 48 49 51 51 55 51.5 C 51 52.5 47.5 50 46 45 Z" fill={schaduw(huid, 0.18)} />}
          {(e.wallen || u.mager) && (
            <g fill={schaduw(huid, 0.2)}>
              <path d="M 47.8 43.6 C 49.6 45.4 52.8 45.4 54.6 43.4 C 53 45.9 49.4 46 47.8 43.6 Z" />
              <path d="M 59.6 43 C 60.8 44.6 62.8 44.6 64 42.9 C 63 45 60.6 45.1 59.6 43 Z" />
            </g>
          )}
          <path d={NEUS} fill={huidSch} />
          <path d="M 60.4 47.4 C 61.2 47.9 62.2 47.9 62.8 47.5 L 62.6 48.1 C 61.8 48.5 60.9 48.4 60.3 47.9 Z" fill={schaduw(huid, 0.4)} />
          <Oog cx={51.2} cy={41.2} s={1} e={e} huid={huid} id={`${id}-o1`} />
          <Oog cx={61.6} cy={40.7} s={0.72} e={e} huid={huid} id={`${id}-o2`} />
          <Wenkbrauwen e={e} kleur={brauwKleur} dik={u.leeftijd >= 2 ? 1.5 : 1.8} huid={huid} />
          {u.snor && <path d="M 54.6 49.4 C 57 47.8 60.4 47.8 63 49.4 C 61 50.6 57 50.7 54.6 49.4 Z" fill={u.grijs ?? u.haarKleur} />}
          <Mond e={e} huid={huid} />
          {e.blos && (
            <g fill={P.jubileum.hoofd} opacity={0.45}>
              <ellipse cx={48} cy={47.2} rx={3.6} ry={2.2} />
              <ellipse cx={63.4} cy={46.4} rx={2} ry={1.6} />
              <ellipse cx={61} cy={45.6} rx={1.4} ry={1.2} />
            </g>
          )}
          {e.zweet && (
            <g fill={WIT}>
              <path d="M 45 31 C 46.2 33.4 46.8 34.6 46 35.8 C 45 36.4 44 35.8 44.1 34.6 C 44.2 33.4 44.6 32.2 45 31 Z" />
              <path d="M 64.5 34.5 C 65.3 36 65.7 36.8 65.2 37.6 C 64.6 38 63.9 37.6 64 36.8 C 64 36 64.2 35.3 64.5 34.5 Z" />
            </g>
          )}
          {u.bril && (
            <g fill="none" stroke={DONKER} strokeWidth={0.8}>
              <rect x={46.6} y={38.4} width={9} height={5.8} rx={1.8} />
              <rect x={58.4} y={38.2} width={6.4} height={5.4} rx={1.6} />
              <path d="M 55.6 40.6 L 58.4 40.5 M 46.6 40.8 L 42.5 40" />
            </g>
          )}
          {/* Het haar vóór het gezicht, met een lichtere streep (glans) en grijze strepen */}
          {metHaar && haar.voor.map((d, i) => <path key={i} d={d} fill={u.haarKleur} />)}
          {metHaar && u.haar !== 'kaal' && (
            <path d="M 49 19.5 C 54 17 61 17.5 64.5 21 C 60 19.5 54 19.5 49.5 21 Z" fill={licht(u.haarKleur, u.haar === 'achterover' ? 0.3 : 0.12)} />
          )}
          {u.grijs && u.haar === 'knot' && (
            <g fill={u.grijs}>
              <path d="M 42 34 C 44 26 51 21.5 58 21 C 52 23 46.5 27 43.5 34.5 Z" />
              <path d="M 47 27 C 51 23 57 21.8 63 23.5 C 57 23 52 24.5 48 28 Z" />
              <path d="M 34 21 C 37 19 40.5 20 42 23 C 39.5 21.5 37 21 34 21 Z" />
            </g>
          )}
          <Hoofddeksel u={u} />
        </g>
      </g>
      <g transform={HANDEN_T}>
        <HandenMet e={e} u={u} />
      </g>
    </svg>
  );
}

/** Het silhouet (1.6) als borstbeeld: wie geen gezicht krijgt, in de donkere kleur met het randlicht. */
export function SilhouetBuste({ lijf, hoofd, rand }: { lijf: string; hoofd: string; rand: string }) {
  const k = mix(lijf, P.stad.basis, 0.55);
  const h = mix(hoofd, P.stad.basis, 0.7);
  return (
    <svg viewBox="0 0 100 100" width="100%" height="100%" style={{ display: 'block', background: ACHTER }}>
      <g fill={rand}>
        <path d={LIJF} transform={`translate(${RAND.x} ${RAND.y}) ${LIJF_T}`} />
        <g transform={`translate(${RAND.x} ${RAND.y}) ${HOOFD_T}`}>
          <path d={NEK_VORM} />
          <path d={GEZICHT} />
        </g>
      </g>
      <path d={LIJF} fill={k} transform={LIJF_T} />
      <g transform={HOOFD_T}>
        <path d={NEK_VORM} fill={h} />
        <path d={GEZICHT} fill={h} />
      </g>
    </svg>
  );
}
