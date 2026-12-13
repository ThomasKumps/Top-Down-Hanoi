import { PALETTE as P } from '../core/palette';

/**
 * Wie in Ink mag spreken (7.1). `namen` zijn de schrijfwijzen vóór de dubbelepunt; `naam` is
 * wat het tekstvak toont. Met `uitdrukkingen` heeft een personage portretten (2.1, de eerste is
 * de standaard); zonder krijgt het tekstvak een silhouet (1.6). `rand` is het randlicht uit 2.1.
 */
export type Personage = {
  id: string;
  naam: string;
  namen: string[];
  uitdrukkingen: string[];
  rand: string;
  /** Kleuren van het silhouet (lichaam, hoofd) als er geen portret is. */
  silhouet: [string, string];
};

const HUID = P.stad.hoofd;

export const PERSONAGES: Personage[] = [
  { id: 'duc', naam: 'Đức', namen: ['Đức', 'Duc'], uitdrukkingen: ['neutral', 'smile', 'guilty'], rand: P.familie.accent, silhouet: [P.familie.accent, HUID] },
  { id: 'thanh', naam: 'Thanh', namen: ['Thanh'], uitdrukkingen: ['calm', 'loving', 'ashamed'], rand: P.ziekenhuis.hoofd, silhouet: [P.ziekenhuis.accent, HUID] },
  { id: 'hanh', naam: 'Bà Hạnh', namen: ['Hạnh', 'Bà Hạnh', 'Hanh'], uitdrukkingen: ['polishing', 'polite', 'hard'], rand: P.oudeGarde.accent, silhouet: [P.oudeGarde.basis, HUID] },
  { id: 'bao', naam: 'Captain Bảo', namen: ['Bảo', 'Bao'], uitdrukkingen: ['bored', 'friendly', 'cold'], rand: P.nieuwGeld.basis, silhouet: [P.nieuwGeld.basis, HUID] },
  { id: 'chinh', naam: 'Ông Chính', namen: ['Chính', 'Ông Chính', 'Chinh'], uitdrukkingen: ['composed', 'fatherly', 'empty'], rand: P.macht.accent, silhouet: [P.macht.basis, HUID] },
  { id: 'delacroix', naam: 'Delacroix', namen: ['Delacroix'], uitdrukkingen: ['charming', 'amused', 'dismissive'], rand: P.westerlingen.accent, silhouet: [P.westerlingen.hoofd, HUID] },
  { id: 'lam', naam: 'Lâm', namen: ['Lâm', 'Lam'], uitdrukkingen: ['smooth', 'pleased', 'irritated'], rand: P.nieuwGeld.hoofd, silhouet: [P.macht.basis, HUID] },
  { id: 'danny', naam: 'Danny', namen: ['Danny'], uitdrukkingen: ['excited', 'drunk', 'scared'], rand: P.nieuwGeld.accent, silhouet: [P.jubileum.hoofd, HUID] },
  // Zonder portret (1.6 en de generator voor toeristen en buurtbewoners)
  { id: 'ti', naam: 'Tí', namen: ['Tí', 'Ti'], uitdrukkingen: [], rand: P.familie.hoofd, silhouet: [P.familie.basis, HUID] },
  { id: 'tung', naam: 'Tùng', namen: ['Tùng', 'Tung'], uitdrukkingen: [], rand: P.westerlingen.hoofd, silhouet: [P.westerlingen.hoofd, HUID] },
  // Mark en Jodie (mei, Bún chả en een envelop): toeristen, zonder portret
  { id: 'mark', naam: 'Mark', namen: ['Mark'], uitdrukkingen: [], rand: P.westerlingen.accent, silhouet: [P.westerlingen.basis, HUID] },
  { id: 'jodie', naam: 'Jodie', namen: ['Jodie'], uitdrukkingen: [], rand: P.westerlingen.accent, silhouet: [P.stad.accent, HUID] },
  // Oude garde, mei: Cô Lan (chè op de nachtmarkt) en Khoa (int voor Bà Hạnh), zonder portret
  { id: 'colan', naam: 'Cô Lan', namen: ['Cô Lan', 'Co Lan'], uitdrukkingen: [], rand: P.oudeGarde.accent, silhouet: [P.oudeGarde.basis, HUID] },
  { id: 'khoa', naam: 'Khoa', namen: ['Khoa'], uitdrukkingen: [], rand: P.oudeGarde.accent, silhouet: [P.familie.basis, HUID] },
  // De tempelwachter van Đền Ngọc Sơn (hoofdstuk 12): oude garde, zonder portret
  { id: 'wachter', naam: 'Temple keeper', namen: ['Temple keeper', 'Keeper'], uitdrukkingen: [], rand: P.oudeGarde.accent, silhouet: [P.oudeGarde.hoofd, HUID] },
  // De arts in het ziekenhuis (hoofdstuk 13): zonder portret, alleen mouwen en handen in beeld
  { id: 'arts', naam: 'Doctor', namen: ['Doctor'], uitdrukkingen: [], rand: P.ziekenhuis.hoofd, silhouet: [P.westerlingen.hoofd, HUID] },
  // De tempel op het meer (mei): een gezin uit Europa, zonder portret
  { id: 'ingrid', naam: 'Ingrid', namen: ['Ingrid'], uitdrukkingen: [], rand: P.westerlingen.accent, silhouet: [P.familie.accent, HUID] },
  { id: 'paul', naam: 'Paul', namen: ['Paul'], uitdrukkingen: [], rand: P.westerlingen.accent, silhouet: [P.westerlingen.basis, HUID] },
  { id: 'lotte', naam: 'Lotte', namen: ['Lotte'], uitdrukkingen: [], rand: P.westerlingen.accent, silhouet: [P.familie.hoofd, HUID] },
  // De opening (hoofdstuk 15): de tussenpersoon (Cò Lực; zijn naam pas in juni) en de stem aan de telefoon
  { id: 'middleman', naam: 'Middleman', namen: ['Middleman'], uitdrukkingen: [], rand: P.ziekenhuis.hoofd, silhouet: [P.stad.hoofd, HUID] },
  { id: 'onbekend', naam: 'Unknown number', namen: ['Unknown number'], uitdrukkingen: [], rand: P.nieuwGeld.basis, silhouet: [P.stad.basis, HUID] },
  // Hoofdstuk 16: de agent op straat. Geen gezicht, net als de arts: het systeem heeft er geen
  { id: 'officer', naam: 'Officer', namen: ['Officer'], uitdrukkingen: [], rand: P.nieuwGeld.basis, silhouet: [P.nieuwGeld.basis, HUID] },
  { id: 'toerist', naam: 'Tourist', namen: ['Tourist'], uitdrukkingen: [], rand: P.westerlingen.accent, silhouet: [P.stad.accent, HUID] },
  { id: 'verkoper', naam: 'Vendor', namen: ['Vendor'], uitdrukkingen: [], rand: P.stad.hoofd, silhouet: [P.familie.basis, HUID] },
  { id: 'buur', naam: 'Neighbour', namen: ['Neighbour', 'Neighbor'], uitdrukkingen: [], rand: P.stad.accent, silhouet: [P.stad.accent, HUID] },
];

const OP_NAAM = new Map<string, Personage>();
for (const p of PERSONAGES) for (const n of p.namen) OP_NAAM.set(n.toLowerCase(), p);

export function personageOpNaam(naam: string): Personage | undefined {
  return OP_NAAM.get(naam.trim().toLowerCase());
}

export function personage(id: string): Personage | undefined {
  return PERSONAGES.find((p) => p.id === id);
}
