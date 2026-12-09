/**
 * Toestand van de speler en zijn scooter. Eén veranderlijk object dat elk frame door de
 * simulatie (sim.ts) wordt bijgewerkt en door de tekencomponenten gelezen.
 */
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
  };
}

/** De gedeelde toestand van het spel. */
export const game = createGameState();

/** Positie waar camera en doorkijkgat op richten. */
export function focus(g: GameState): { x: number; z: number } {
  return g.mode === 'rijden' ? { x: g.scooter.x, z: g.scooter.z } : { x: g.duc.x, z: g.duc.z };
}
