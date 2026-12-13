/**
 * Toestand van de speler en zijn scooter. Eén veranderlijk object dat elk frame door de
 * simulatie (sim.ts) wordt bijgewerkt en door de tekencomponenten gelezen.
 */
import type { Aanhouding, Reden } from '../npc/aanhouding';
import { startMeters, type Meters } from './meters';
import { nieuweMaandStand, type MaandStand } from './maandSpel';
import { drukte, newClock, type Clock, type Drukte } from './clock';
import { newTrein, type TreinState } from './train';
import { DROOG, type Weer, type WeerPlan } from './weather';
import { nieuweMissies, type Missies } from '../missie/model';
import { MISSIES } from '../missie/missies';
import { nieuwLot, type LotStand } from '../lot/lot';
import { nieuwGeheugen, type AgentGeheugen } from '../npc/agenten';

export type Mode = 'lopen' | 'rijden';

export type DucState = {
  x: number;
  z: number;
  yaw: number;
  /** Werkelijke snelheid in m/s (voor de animatie). */
  speed: number;
  running: boolean;
  /** Fase van de loopanimatie in radialen. */
  phase: number;
  /** In een menigte of tussen krukjes: trager. */
  crowded: boolean;
};

export type ScooterState = {
  x: number;
  z: number;
  yaw: number;
  /** Snelheid langs de rijrichting, m/s (negatief = achteruit duwen). */
  speed: number;
  /** Draaisnelheid, rad/s (voor de helling). */
  yawRate: number;
  lean: number;
  /** Seconden wankelen na een botsing. */
  wobble: number;
  /** Hoek van de wielen (draaien). */
  wheel: number;
  /** Seconden sinds het laatste optrekken uit stilstand (voor het rookwolkje). */
  puff: number;
};

export type GameState = {
  mode: Mode;
  duc: DucState;
  scooter: ScooterState;
  /** 0 = helm aan de tas, 1 = helm op het hoofd (geanimeerd). */
  helm: number;
  /** Afstand tot de scooter is klein genoeg om op te stappen. */
  canMount: boolean;
  /** Afstappen gevraagd in volle vaart: eerst remmen, dan afstappen. */
  wilAfstappen: boolean;
  /** Tijd (s) sinds het laatste claxonsignaal; groot = lang geleden. */
  hornAge: number;
  time: number;
  clock: Clock;
  /** Versnelling van de klok (testpaneel). */
  klokVersnelling: number;
  /** Klok en wereld staan stil (notitieboek open, pagina verborgen). */
  pauze: boolean;
  /** Een menu (notitieboek) staat open. */
  pauzeMenu: boolean;
  /** Het titelscherm (14.1) staat open: klok stil, niet bewaren. */
  titel: boolean;
  /** De koude opening (15.1): bloed op de windbreaker, iets onder de jas. */
  bloed: boolean;
  /** Een filmisch camerabeeld (15.1): breedte (m) en helling (graden) in plaats van de spelcamera. */
  cine: null | { breedte: number; helling: number; zuid?: number };
  /** Telt de keren dat het spel zichtbaar bewaarde (slapen, maandbegin): ui/Bewaard.tsx toont *Saved* (14.1). */
  bewaardTeken: number;
  /** De meters (hoofdstuk 9, game/meters.ts); Ink leest en verschuift ze (7.1). */
  meters: Meters;
  /** Speldag (maand × 3 + dag) waarop een daad in de straat het laatst Rep kostte (9.1: hooguit één per dag). */
  repStraatDag: number;
  /** Spelseconde van de laatste daad die een agent voluit ziet: een scooter nemen, iemand omverrijden (16.1). */
  straatDaad: number;
  /** Hoofdstuk 16: herkend op een plek, aanhoudingen per speldag (in de save). */
  agentGeheugen: AgentGeheugen;
  /** De zwaarste overtreding die een agent nu kan hebben gezien (16.1), en wanneer het laatst iets telde. */
  overtreding: Reden | null;
  overtredingT: number;
  /** Een lopende aanhouding (16.1 stap 4): wat Ink leest; weg als het gesprek voorbij is. */
  aanhouding: (Aanhouding & { gestart: boolean; knoop: string }) | null;
  /** Đức heeft lading op zijn scooter (een missiestap, 16.1): de controlepost houdt hem aan. */
  lading: boolean;
  /** Wat er deze maand gebeurde, sporen en betrapt (9.1, game/maandSpel.ts). */
  maandStand: MaandStand;
  /** Hoofdstuk 11: de stand van elke missie, en knopen die wachten tot er geen gesprek loopt. */
  missies: Missies;
  missieRij: string[];
  /** Hoofdstuk 12: de laatste vraag in de tempel (één per speldag). */
  lot: LotStand;
  /** Welke missiestap de lampion het laatst kreeg (`missie:stap`). */
  missieDoelSleutel: string;
  /** Ink `# notitie:` (11.1): afspraken en schulden, de laatste 12. */
  notities: { maand: number; tekst: string }[];
  /** Telt elke overgang naar een nieuwe maand; het zwarte maandbeeld (9.2) luistert hiernaar. */
  maandWissel: number;
  /** Een afgelopen maand die wacht tot haar mislukkingsknopen gespeeld zijn (11.1), of null. */
  maandWacht: number | null;
  /** Hoofdstuk 10: zichtkegels tonen (testpaneel), en een verdachte handeling vastzetten om te proeven. */
  kegels: boolean;
  /** 0 overdag, 1 's nachts (lampniveau uit sky.ts): de blik reikt dan minder ver (10.1). */
  donker: number;
  verdachtProef: boolean;
  /** Wat de actieknop nu doet bij klanten (10.1: vertellen, aan tafel zetten) of bij Lâm (geven, vasthouden). */
  klantActie: null | 'vertel' | 'eten' | 'geef';
  /**
   * Verhouding (−2 … +2) met een gastheer zonder eigen meter (Delacroix, Chính): de scène bepaalt
   * ze (9.5). Bà Hạnh en Bảo volgen OG en NG (`verhoudingVan` in tafel/theetekens.ts).
   */
  verhouding: Record<string, number>;
  /** Doel aangeduid op de kaart in het notitieboek (5.1, navigatie). */
  /** De lampion (5.1); `missie`: gezet door de lopende missie (11.1). */
  doel: null | { x: number; z: number; naam?: string; missie?: boolean };
  /** Verzoeken uit de interface, verwerkt in de spellus. */
  verzoek: { slapen: boolean; bewaren: boolean };
  /** Tijdstip (echte ms) van de laatste bewaring, voor het testpaneel. */
  laatstBewaard: number;
  /** Drukte van het huidige uur (tabel 5.1). */
  drukte: Drukte;
  /** Na een botsing met een andere scooter: eerst vallen, dan ruzie, dan weer verder (5.4 punt 6). */
  val: { fase: 'geen' | 'gevallen' | 'ruzie'; timer: number; kant: number; zonderRuzie?: boolean };
  /**
   * Op een gestolen scooter (5.4 punt 7): index in het verkeer. `scooter` is dan die scooter;
   * Đứcs eigen scooter blijft staan op `eigen`.
   */
  gestolen: number | null;
  eigen: { x: number; z: number; yaw: number };
  /** Index van een scooter in het verkeer die Đức nu kan pakken, of null. */
  pakbaar: number | null;
  /** Personage (id) dat Đức nu kan aanspreken (7.1), of null. */
  praatbaar: string | null;
  /** Tijdens een gesprek: met wie (positie), voor de camera (7.2). */
  gesprekMet: null | { x: number; z: number };
  /** Voor het testpaneel (5.4 punt 9): beelden per seconde en actieve aantallen. */
  /** `schaal` daalt automatisch als de telefoon het niet bijhoudt (minder figuren, 5.4 punt 9). */
  stats: {
    fps: number;
    scooters: number;
    lopers: number;
    zitters: number;
    schaal: number;
    /** Beelden per seconde aan tafel (8.4 stap 7), en de laagste meting sinds de tafel openging; 0 = geen. */
    tafelFps: number;
    tafelLaagste: number;
  };
  /** De trein in het spoorsteegje (5.1). */
  trein: TreinState;
  /** Testpaneel: trein laten komen (met of zonder waarschuwing). */
  treinNu: null | 'waarschuwing' | 'direct';
  /** Het weer nu (6.1) en het plan van deze speldag. */
  weer: Weer;
  weerPlan: WeerPlan | null;
  /** Testpaneel: nu een bui (met zwaarte), het droog maken, of terug naar het weer van de maand. */
  weerNu: null | { bui: number } | 'droog' | 'maand';
};

export function createGameState(): GameState {
  return {
    mode: 'lopen',
    duc: { x: 0, z: 0, yaw: 0, speed: 0, running: false, phase: 0, crowded: false },
    scooter: { x: 0, z: 0, yaw: 0, speed: 0, yawRate: 0, lean: 0, wobble: 0, wheel: 0, puff: 10 },
    helm: 0,
    canMount: false,
    wilAfstappen: false,
    hornAge: 99,
    time: 0,
    clock: newClock(),
    klokVersnelling: 1,
    pauze: false,
    pauzeMenu: false,
    titel: true,
    bloed: false,
    cine: null,
    bewaardTeken: 0,
    meters: startMeters(),
    repStraatDag: -1,
    straatDaad: -99,
    agentGeheugen: nieuwGeheugen(),
    overtreding: null,
    overtredingT: -99,
    aanhouding: null,
    lading: false,
    maandStand: nieuweMaandStand(),
    missies: nieuweMissies(MISSIES),
    missieRij: [],
    lot: nieuwLot(),
    missieDoelSleutel: '',
    notities: [],
    maandWissel: 0,
    maandWacht: null,
    kegels: true,
    donker: 0,
    verdachtProef: false,
    klantActie: null,
    verhouding: {},
    doel: null,
    verzoek: { slapen: false, bewaren: false },
    laatstBewaard: 0,
    drukte: drukte(7),
    val: { fase: 'geen', timer: 0, kant: 1 },
    gestolen: null,
    eigen: { x: 0, z: 0, yaw: 0 },
    pakbaar: null,
    praatbaar: null,
    gesprekMet: null,
    stats: { fps: 0, scooters: 0, lopers: 0, zitters: 0, schaal: 1, tafelFps: 0, tafelLaagste: 0 },
    trein: newTrein(),
    treinNu: null,
    weer: DROOG,
    weerPlan: null,
    weerNu: null,
  };
}

/** De gedeelde toestand van het spel. */
export const game = createGameState();

/** Positie waar camera en doorkijkgat op richten. */
/** Moet de klok stilstaan? Menu, titelscherm of verborgen pagina (het maandscherm zet pauze zelf). */
export function moetPauzeren(g: GameState) {
  return g.pauzeMenu || g.titel || (typeof document !== 'undefined' && document.hidden);
}

export function focus(g: GameState): { x: number; z: number } {
  return g.mode === 'rijden' ? { x: g.scooter.x, z: g.scooter.z } : { x: g.duc.x, z: g.duc.z };
}
