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
/** Hoe ver het randlicht naast de vorm uitsteekt (eenheden van 100). */
const RAND = { x: 1.1, y: -0.5 };
/** Kadrering (2.1: het hoofd vult de bovenste helft): alles groter rond een punt onderaan, het hoofd nog iets meer. */
const KADER = { schaal: 1.18, rond: [52, 92] as [number, number], hoofd: 1.08, omlaag: 3.5 };
/** Draaipunt van het hoofd (de nek). */
const NEK: [number, number] = [51, 60];

const KADER_T = `translate(${KADER.rond[0]} ${KADER.rond[1] + KADER.omlaag}) scale(${KADER.schaal}) translate(${-KADER.rond[0]} ${-KADER.rond[1]})`;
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

/** Een oog: wit, iris, ooglid, wimperrand; `s` = breedte (het verre oog is smaller). */
function Oog({ cx, cy, s, e, huid, id }: { cx: number; cy: number; s: number; e: Uitdrukking; huid: string; id: string }) {
  const w = 2.6 * s;
  const iris = DONKER;
  const lid = schaduw(huid, 0.12);
  if (e.ogen === 'dicht')
    return <path d={`M ${cx - w} ${cy - 0.2} C ${cx - w / 2} ${cy + 1.3} ${cx + w / 2} ${cy + 1.3} ${cx + w} ${cy - 0.2} C ${cx + w / 2} ${cy + 0.7} ${cx - w / 2} ${cy + 0.7} ${cx - w} ${cy - 0.2} Z`} fill={iris} />;
  if (e.ogen === 'blij')
    return <path d={`M ${cx - w} ${cy + 0.6} C ${cx - w / 2} ${cy - 1.2} ${cx + w / 2} ${cy - 1.2} ${cx + w} ${cy + 0.6} C ${cx + w / 2} ${cy - 0.4} ${cx - w / 2} ${cy - 0.4} ${cx - w} ${cy + 0.6} Z`} fill={iris} />;
  const groot = e.ogen === 'wijd' ? 1.25 : 1;
  const h = 1.55 * groot;
  const ww = w * groot;
  const amandel = `M ${cx - ww} ${cy} C ${cx - ww / 2} ${cy - h} ${cx + ww / 2} ${cy - h} ${cx + ww} ${cy - 0.2} C ${cx + ww / 2} ${cy + h * 0.85} ${cx - ww / 2} ${cy + h * 0.85} ${cx - ww} ${cy} Z`;
  // Waar de iris kijkt: naar de tekst (rechts), naar de kijker, weg, of omlaag
  const kijk: Record<string, [number, number]> = { open: [0.5, 0], recht: [-0.5, 0], weg: [-1.1, 0.5], neer: [0.2, 0.7], zwaar: [0.3, 0.3], wijd: [0, 0], leeg: [-0.3, 0], zacht: [0.3, 0.4] };
  const [dx, dy] = kijk[e.ogen] ?? [0, 0];
  const r = (e.ogen === 'wijd' ? 1.05 : 1.3) * Math.min(1, 0.55 + s * 0.5);
  // Het bovenste ooglid zakt: half (zwaar, zacht), laag (neer)
  const zak = e.ogen === 'zwaar' ? 0.55 : e.ogen === 'neer' ? 0.75 : e.ogen === 'zacht' ? 0.45 : e.ogen === 'weg' ? 0.3 : 0;
  const lidY = cy - h + zak * h * 1.6;
  return (
    <g>
      <clipPath id={id}>
        <path d={amandel} />
      </clipPath>
      <path d={amandel} fill={WIT} />
      <g clipPath={`url(#${id})`}>
        <circle cx={cx + dx * s} cy={cy + dy} r={r} fill={iris} />
        {e.ogen !== 'leeg' && <circle cx={cx + dx * s + r * 0.35} cy={cy + dy - r * 0.4} r={r * 0.3} fill={WIT} />}
        {zak > 0 && <rect x={cx - ww - 1} y={cy - h - 2} width={ww * 2 + 2} height={lidY - (cy - h - 2)} fill={lid} />}
      </g>
      {/* De wimperrand: een donkere sikkel langs de bovenkant (of langs het gezakte lid) */}
      <path
        d={`M ${cx - ww - 0.3} ${zak ? lidY + 0.1 : cy + 0.1} C ${cx - ww / 2} ${zak ? lidY - 0.7 : cy - h - 0.5} ${cx + ww / 2} ${zak ? lidY - 0.7 : cy - h - 0.5} ${cx + ww + 0.4} ${zak ? lidY - 0.2 : cy - 0.4} C ${cx + ww / 2} ${zak ? lidY - 0.1 : cy - h + 0.35} ${cx - ww / 2} ${zak ? lidY - 0.1 : cy - h + 0.35} ${cx - ww - 0.3} ${zak ? lidY + 0.1 : cy + 0.1} Z`}
        fill={iris}
      />
    </g>
  );
}

/** Een wenkbrauw van (x1, y1) naar (x2, y2), dik d. */
function Brauw({ x1, y1, x2, y2, d, kleur }: { x1: number; y1: number; x2: number; y2: number; d: number; kleur: string }) {
  return <path d={`M ${x1} ${y1} L ${x2} ${y2} L ${x2} ${y2 + d * 0.7} L ${x1} ${y1 + d} Z`} fill={kleur} />;
}

function Wenkbrauwen({ e, kleur, dik }: { e: Uitdrukking; kleur: string; dik: number }) {
  // Het nabije oog links (binnenkant = rechts, naar de neus), het verre oog rechts (binnenkant = links)
  const op = e.brauw === 'op' ? -1.1 : 0;
  const binnen = e.brauw === 'frons' ? 1.3 : e.brauw === 'zorg' ? -1.2 : 0;
  const buiten = e.brauw === 'zorg' ? 0.6 : e.brauw === 'frons' ? -0.3 : 0;
  const scheef = e.brauw === 'scheef' ? -1.4 : 0;
  return (
    <>
      <Brauw x1={47.6} y1={36 + op + buiten} x2={55} y2={35.4 + op + binnen} d={dik} kleur={kleur} />
      <Brauw x1={58.8} y1={35.2 + op + binnen + scheef} x2={64.2} y2={35.6 + op + buiten + scheef} d={dik * 0.85} kleur={kleur} />
    </>
  );
}

function Mond({ e, huid }: { e: Uitdrukking; huid: string }) {
  const lip = mix(huid, P.oudeGarde.accent, 0.35);
  const binnen = DONKER;
  switch (e.mond) {
    case 'glimlach':
      return <path d="M 53 50.4 C 55.5 53.3 58.6 53.3 61.2 50 C 58.7 54.4 55.4 54.5 53 50.4 Z" fill={lip} />;
    case 'breed':
      return (
        <g>
          <path d="M 52.6 49.8 C 55.6 50.8 59 50.6 61.6 49.4 C 60.3 55.6 54.5 56.2 52.6 49.8 Z" fill={binnen} />
          <path d="M 53.1 50.2 C 55.8 51 58.9 50.9 61.1 49.9 L 60.7 51.3 C 58.6 52 55.8 52.1 53.6 51.4 Z" fill={WIT} />
        </g>
      );
    case 'neer':
      return <path d="M 53.5 52.6 C 55.5 50.8 58.6 50.8 60.6 52.4 C 58.6 51.7 55.5 51.7 53.5 52.6 Z" fill={lip} />;
    case 'smal':
      return <path d="M 54 51.4 C 56 51.8 58.5 51.8 60.3 51.2 L 60.3 51.8 C 58.5 52.3 56 52.3 54 51.9 Z" fill={schaduw(lip, 0.25)} />;
    case 'scheef':
      return <path d="M 53.4 51.6 C 55.6 52.2 58.4 51.8 61 49.9 C 59 53.4 55.6 53.4 53.4 51.6 Z" fill={lip} />;
    case 'open':
      return <ellipse cx={57} cy={52.2} rx={1.7} ry={2.3} fill={binnen} />;
    default:
      return <path d="M 53.6 51.4 C 55.6 51.9 58.5 51.9 60.6 51.1 C 58.6 52.7 55.6 52.8 53.6 51.4 Z" fill={lip} />;
  }
}

/** De kleren: de vorm van het lijf plus wat het herkenbaar maakt. */
function Kleren({ u, id }: { u: Uiterlijk; id: string }) {
  const k = u.kledingKleur;
  const a = u.kledingAccent ?? licht(k, 0.4);
  const sch = schaduw(k, 0.3);
  const lijf = u.kind ? LIJF_KIND : LIJF;
  // De schaduwkant: links (het licht komt van rechtsvoor)
  const schaduwKant = 'M 6 100 C 8 81 23 71 42 66.5 L 45 66.5 C 34 74 28 86 27 100 Z';
  const delen: ReactNode[] = [];
  const hals = (d: string) => delen.push(<path key={`hals${delen.length}`} d={d} fill={u.huid} />);
  const soort: Kleding = u.kleding;
  if (soort === 'windbreaker') {
    delen.push(<path key="glans" d="M 64 73 C 76 75 86 83 88 100 L 80 100 C 78 87 72 79 62 75 Z" fill={licht(k, 0.12)} />);
    delen.push(<path key="kraag1" d="M 41 61 L 45.5 71 L 51 68 L 46.5 60 Z" fill={licht(k, 0.06)} />);
    delen.push(<path key="kraag2" d="M 57 60.5 L 55 70.5 L 62.5 69 L 63.5 61 Z" fill={sch} />);
    delen.push(<path key="rits" d="M 51 68 L 52 68 L 55 100 L 53.8 100 Z" fill={licht(k, 0.3)} />);
  } else if (soort === 'pyjama') {
    hals('M 45 65 L 51 80 L 57.5 65 Z');
    delen.push(
      <g key="strepen" clipPath={`url(#${id}-lijf)`}>
        {Array.from({ length: 12 }, (_, i) => (
          <rect key={i} x={4 + i * 8} y={60} width={2.6} height={45} fill={a} transform={`rotate(4 50 80)`} />
        ))}
      </g>,
    );
    delen.push(<path key="revers1" d="M 43 66 L 51 80 L 46 82 L 39 69 Z" fill={licht(k, 0.2)} />);
    delen.push(<path key="revers2" d="M 58.5 66 L 51 80 L 56 82 L 63 69 Z" fill={schaduw(k, 0.12)} />);
  } else if (soort === 'aobaba') {
    hals('M 44.5 64 C 46 71.5 56 71.5 57.5 64 Z');
    delen.push(<path key="naad" d="M 52 71 L 53 71 L 55.5 100 L 54.4 100 Z" fill={sch} />);
    for (let i = 0; i < 3; i++) delen.push(<circle key={`k${i}`} cx={53.6 + i * 0.75} cy={76 + i * 8} r={0.9} fill={licht(k, 0.35)} />);
  } else if (soort === 'uniform') {
    hals('M 46 65 L 51 72 L 56.5 65 Z');
    delen.push(<path key="kraag1" d="M 42 64 L 51 72 L 46 75 L 38.5 68 Z" fill={licht(k, 0.1)} />);
    delen.push(<path key="kraag2" d="M 59 64 L 51 72 L 56 75 L 63.5 68 Z" fill={sch} />);
    delen.push(<path key="ep1" d="M 18 79 L 33 70.5 L 35.5 73.5 L 21 82.5 Z" fill={a} />);
    delen.push(<path key="ep2" d="M 66.5 71 L 81 77.5 L 79 81 L 65 74.5 Z" fill={schaduw(a, 0.15)} />);
    delen.push(<rect key="zak1" x={33} y={82} width={11} height={3} fill={sch} />);
    delen.push(<rect key="zak2" x={60} y={82} width={11} height={3} fill={sch} />);
    // Een verzonnen embleem (2.1: geen echte emblemen)
    delen.push(<circle key="emb" cx={66} cy={89} r={2.2} fill={a} />);
    delen.push(<circle key="emb2" cx={66} cy={89} r={1.1} fill={k} />);
  } else if (soort === 'pak' || soort === 'linnen') {
    hals('M 45.5 65 L 51 72 L 56.5 65 Z');
    delen.push(<path key="hemd" d="M 43 66 L 51 88 L 59 66 Z" fill={a} />);
    if (soort === 'pak') delen.push(<path key="das" d="M 50 70.5 L 52.2 70.5 L 53.3 85 L 51.1 88.5 L 49 85 Z" fill={mix(P.oudeGarde.accent, P.stad.basis, 0.35)} />);
    delen.push(<path key="revers1" d="M 41 66.5 L 51 88 L 47 92 L 35 71 Z" fill={schaduw(k, soort === 'pak' ? 0.15 : 0.08)} />);
    delen.push(<path key="revers2" d="M 61 66.5 L 51 88 L 55 92 L 67 71 Z" fill={schaduw(k, soort === 'pak' ? 0.3 : 0.15)} />);
    if (soort === 'linnen') delen.push(<path key="zakdoek" d="M 69 82 L 76 81 L 75 84.5 L 69.5 85 Z" fill={mix(P.oudeGarde.accent, P.westerlingen.hoofd, 0.35)} />);
  } else if (soort === 'glimhemd') {
    hals('M 45 65 L 51.5 79 L 58 65 Z');
    delen.push(<path key="kraag1" d="M 42 64.5 L 51.5 79 L 46 79.5 L 37.5 68 Z" fill={licht(k, 0.1)} />);
    delen.push(<path key="kraag2" d="M 60.5 64.5 L 51.5 79 L 57 79.5 L 65 68 Z" fill={sch} />);
    delen.push(<path key="glans1" d="M 66 76 C 72 80 76 88 77 100 L 74 100 C 73 90 70 83 64.5 78 Z" fill={licht(k, 0.35)} />);
    delen.push(<path key="glans2" d="M 30 80 C 28 86 27 93 27 100 L 25 100 C 25 92 26.5 85 29 79 Z" fill={licht(k, 0.2)} />);
  } else if (soort === 'voetbal') {
    hals('M 45.5 65 L 51 73 L 56.5 65 Z');
    delen.push(<path key="v" d="M 43.5 65.5 L 51 74.5 L 58.5 65.5 L 57 65.3 L 51 72 L 45 65.3 Z" fill={a} />);
    delen.push(<path key="streep" d="M 85 84 L 88 83 L 91.5 100 L 88.5 100 Z" fill={a} />);
  } else if (soort === 'tshirt' || soort === 'hemdje') {
    if (soort === 'hemdje') {
      // Een hemdje: blote schouders, smalle bandjes
      delen.push(<path key="schouders" d={lijf} fill={u.huid} />);
      delen.push(<path key="romp" d="M 30 100 C 31 86 34 77 37 71 L 41 71 C 43 76 59 76 62 71 L 66 71 C 69 78 71 88 72 100 Z" fill={k} />);
      delen.push(<path key="schaduw" d="M 6 100 C 8 81 23 71 42 66.5 L 45 66.5 C 34 74 28 86 27 100 Z" fill={schaduw(u.huid, 0.25)} />);
    } else hals('M 45 65 C 46.5 70 55.5 70 57 65 Z');
  } else if (soort === 'polo' || soort === 'hemd') {
    hals('M 45.5 65 L 51 73 L 56.5 65 Z');
    delen.push(<path key="kraag1" d="M 42.5 64 L 51 73 L 46 75.5 L 39 68 Z" fill={licht(k, 0.12)} />);
    delen.push(<path key="kraag2" d="M 59.5 64 L 51 73 L 56 75.5 L 63 68 Z" fill={sch} />);
    delen.push(<rect key="knopen" x={51.4} y={73} width={1.2} height={soort === 'polo' ? 9 : 27} fill={sch} />);
  } else if (soort === 'blouse') {
    hals('M 45 65 L 51 76 L 57 65 Z');
  } else if (soort === 'gewaad') {
    hals('M 46 65 L 56 65 L 56 68 L 46 68 Z');
    delen.push(<rect key="staande" x={44.5} y={64.5} width={13} height={4} rx={1} fill={licht(k, 0.15)} />);
    delen.push(<path key="voorpand" d="M 51 68.5 C 58 74 64 77 70 79 L 70 81 C 63 79 57 76 51 71 Z" fill={sch} />);
  }
  return (
    <g>
      <clipPath id={`${id}-lijf`}>
        <path d={lijf} />
      </clipPath>
      <path d={lijf} fill={k} />
      {soort !== 'hemdje' && <path d={schaduwKant} fill={sch} clipPath={`url(#${id}-lijf)`} />}
      {delen}
      {u.tasband && (
        <g>
          <path d="M 66 67.5 L 72.5 70 L 37 100 L 28.5 100 Z" fill={mix(P.stad.hoofd, P.oudeGarde.basis, 0.35)} />
          <path d="M 69.5 69 L 72.5 70 L 37 100 L 34 100 Z" fill={mix(P.stad.hoofd, P.oudeGarde.basis, 0.55)} />
        </g>
      )}
      {u.rugzak && (
        <g fill={mix(P.stad.basis, P.familie.accent, 0.35)}>
          <path d="M 29 73 L 35 70 L 34 100 L 27 100 Z" />
          <path d="M 68 70.5 L 74 72.5 L 75 100 L 68.5 100 Z" />
        </g>
      )}
      {u.ketting && <path d="M 46.5 66 C 47.5 73.5 55.5 74.5 57.5 66.2 C 56 73 48.5 72.5 47.6 66 Z" fill={P.macht.accent} />}
    </g>
  );
}

function Hoofddeksel({ u }: { u: Uiterlijk }) {
  const k = u.hoofddekselKleur ?? DONKER;
  switch (u.hoofddeksel) {
    case 'pet':
      return (
        <g>
          <path d="M 37 31.5 C 35.5 20 50 13 63 16.5 C 70 18.5 72 24 69.5 29.5 L 39 32.5 Z" fill={k} />
          <path d="M 37 31.5 C 35.5 20 41 15.5 48 14.5 C 43 18.5 41.5 24 41.5 32 Z" fill={schaduw(k, 0.25)} />
          <path d="M 38 29.5 L 69.8 27.5 L 69.5 30.6 L 38.5 33 Z" fill={schaduw(k, 0.45)} />
          <path d="M 53 31 C 61 29.5 70 30 75.5 33.2 C 67 35 58.5 34.5 53 33.2 Z" fill={DONKER} />
          {/* Een verzonnen, algemeen embleem (2.1) */}
          <circle cx={60} cy={23.5} r={2.6} fill={P.macht.accent} />
          <circle cx={60} cy={23.5} r={1.3} fill={schaduw(P.jubileum.hoofd, 0.2)} />
        </g>
      );
    case 'panama':
      return (
        <g>
          <path d="M 29 29.5 C 40 25.5 67 24.5 77 28.5 C 67 31.5 40 32.5 29 29.5 Z" fill={schaduw(k, 0.1)} />
          <path d="M 40.5 27 C 40 16 64 13.5 66 24.5 L 66.3 28.5 L 40.5 29.5 Z" fill={k} />
          <path d="M 40.5 25.5 L 66.2 24 L 66.3 27.3 L 40.5 28.6 Z" fill={DONKER} />
        </g>
      );
    case 'nonla':
      return (
        <g>
          <path d="M 27 31 L 52 7.5 L 78 30 C 62 34 44 34 27 31 Z" fill={k} />
          <path d="M 27 31 L 52 7.5 L 45 33 C 38 32.8 32 32 27 31 Z" fill={schaduw(k, 0.15)} />
        </g>
      );
    case 'petje':
      return (
        <g>
          <path d="M 38 30 C 37 19 50 14 60 16.5 C 67 18.5 69.5 23.5 68.5 29.5 Z" fill={k} />
          <path d="M 60 28 C 66 26.5 74 27.5 78 30.5 C 72 31.5 65 31.2 60 30.4 Z" fill={schaduw(k, 0.2)} />
        </g>
      );
    case 'sjaal':
      return (
        <g>
          <path d="M 38 40 C 35 22 49 14.5 59 16 C 66 17 69.5 24 68 31 C 64 28 57.5 27 51 28 C 46.5 29 44 33 43.5 40 Z" fill={k} />
          <path d="M 38 40 C 36 46 37 52 40.5 56 L 43 54 C 41.5 50 42 45 43.5 40 Z" fill={schaduw(k, 0.2)} />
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
  const hoofdSchaal = (u.kind ? 1.12 : 1) * KADER.hoofd;
  const hoofdT = `rotate(${kantel} ${NEK[0]} ${NEK[1]}) translate(${NEK[0]} ${NEK[1]}) scale(${hoofdSchaal}) translate(${-NEK[0]} ${-NEK[1]})`;
  const brauwKleur = u.grijs ?? u.haarKleur;
  const lijf = u.kind ? LIJF_KIND : LIJF;
  const metHaar = u.hoofddeksel !== 'nonla' && u.hoofddeksel !== 'sjaal';

  // De vormen die samen het silhouet maken: eerst als randlicht, iets naar rechts geschoven
  const silhouet = (kleur: string) => (
    <g fill={kleur}>
      <path d={lijf} />
      <g transform={hoofdT}>
        <path d={NEK_VORM} />
        {haar.achter.map((d, i) => (
          <path key={i} d={d} />
        ))}
        <path d={gezicht} />
        {metHaar && haar.voor.map((d, i) => <path key={i} d={d} />)}
      </g>
    </g>
  );

  return (
    <svg viewBox="0 0 100 100" width="100%" height="100%" style={{ display: 'block', background: ACHTER }}>
      <g transform={KADER_T}>
      <g transform={`translate(${RAND.x} ${RAND.y})`}>{silhouet(rand)}</g>
      <g transform={hoofdT}>
        {/* Achter het hoofd: knot, staart, vlechten; dan de nek */}
        {haar.achter.map((d, i) => (
          <path key={i} d={d} fill={u.haarKleur} />
        ))}
        <path d={NEK_VORM} fill={huidSch} />
      </g>
      <Kleren u={u} id={id} />
      <g transform={hoofdT}>
        <path d={gezicht} fill={huid} />
        <path d={GEZICHT_SCHADUW} fill={huidSch} />
        <ellipse cx={42} cy={42.5} rx={2.6} ry={4} fill={huidSch} />
        <ellipse cx={42.4} cy={42.5} rx={1.3} ry={2.4} fill={schaduw(huid, 0.35)} />
        {u.stoppels && <path d="M 44 48 C 46 55 50 58.5 53 58.8 C 59.5 58.5 64.5 53 66 46.5 C 63 52 58 55.5 53 55.5 C 49 55.5 46 52.5 44 48 Z" fill={u.grijs ?? u.haarKleur} opacity={0.45} />}
        {/* Rimpels: voorhoofd, en bij oud ook van neus naar mond */}
        {u.leeftijd >= 1 && (
          <g fill={schaduw(huid, 0.12)}>
            <rect x={51} y={30.6} width={10} height={0.55} rx={0.3} />
            {u.leeftijd >= 2 && <rect x={52} y={32.4} width={8} height={0.5} rx={0.3} />}
          </g>
        )}
        {u.leeftijd >= 2 && <path d="M 60 47.5 C 58.8 49.5 58.6 51.5 59.6 53.5 L 59.2 53.6 C 58 51.5 58.2 49.5 59.5 47.5 Z" fill={schaduw(huid, 0.18)} />}
        {u.mager && <path d="M 46 45 C 48 49 51 51 55 51.5 C 51 52.5 47.5 50 46 45 Z" fill={schaduw(huid, 0.15)} />}
        <path d={NEUS} fill={huidSch} />
        <Oog cx={51.2} cy={41.2} s={1} e={e} huid={huid} id={`${id}-o1`} />
        <Oog cx={61.6} cy={40.7} s={0.72} e={e} huid={huid} id={`${id}-o2`} />
        <Wenkbrauwen e={e} kleur={brauwKleur} dik={u.leeftijd >= 2 ? 1.1 : 1.3} />
        {u.snor && <path d="M 55 49.6 C 57 48.3 60 48.3 62.3 49.5 C 60.5 50.4 57 50.5 55 49.6 Z" fill={u.grijs ?? u.haarKleur} />}
        <Mond e={e} huid={huid} />
        {e.blos && (
          <g fill={P.jubileum.hoofd} opacity={0.28}>
            <ellipse cx={48.5} cy={47} rx={3} ry={1.8} />
            <ellipse cx={63} cy={46.2} rx={1.8} ry={1.4} />
          </g>
        )}
        {e.zweet && <path d="M 45 33 C 46 35 46.5 36 45.8 37 C 45 37.5 44.2 37 44.3 36 C 44.4 35 44.7 34 45 33 Z" fill={WIT} />}
        {u.bril && (
          <g fill="none" stroke={DONKER} strokeWidth={0.7}>
            <rect x={47} y={38.6} width={8.4} height={5.4} rx={1.8} />
            <rect x={58.6} y={38.4} width={6} height={5.2} rx={1.6} />
            <path d="M 55.4 40.6 L 58.6 40.5 M 47 40.8 L 42.5 40" />
          </g>
        )}
        {/* Het haar vóór het gezicht, met een lichtere streep (glans) en grijze strepen */}
        {metHaar &&
          haar.voor.map((d, i) => <path key={i} d={d} fill={u.haarKleur} />)}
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
      <g transform={KADER_T}>
        <g transform={`translate(${RAND.x} ${RAND.y})`} fill={rand}>
          <path d={LIJF} />
          <path d={NEK_VORM} />
          <path d={GEZICHT} />
        </g>
        <path d={LIJF} fill={k} />
        <path d={NEK_VORM} fill={h} />
        <path d={GEZICHT} fill={h} />
      </g>
    </svg>
  );
}
