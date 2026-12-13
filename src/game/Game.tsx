import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import { tuning } from '../core/tuning';
import type { Layout } from '../world/generate';
import { buildColliders } from '../world/collision';
import { cutUniforms } from '../world/cutaway';
import { attachKeyboard, buttons, consume, moveVector, runHeld } from '../player/input';
import { bijLam, geeft, noteerGezien, stapOverdracht } from '../npc/overdracht';
import { gemerkt, stapVolgen } from '../npc/volgen';
import { speelKlank } from '../tafel/klanken';
import { game, focus, moetPauzeren } from './state';
import { OPSTAP_AFSTAND, stepMount, stepScooter, stepWalk } from './sim';
import { MAX_EIGENAARS, eigenaarErbij, nieuweEigenaars, stepEigenaars } from '../npc/owners';
import { AANTAL_VOETGANGERS } from '../npc/pedestrians';
import { duwWeg, generateCrowds, ruimSpoorOp } from '../npc/crowds';
import { TREIN_VAL_TIJD, duwVanSpoor, newTrein, startTrein, stepTrein, treinDelen, treinGepland } from './train';
import { bel, treinHoorn, treinRommel } from './trainSound';
import { pakScooter, laatScooterStaan, pakbareScooter, repStraat } from './steal';
import { leesMeters } from './meters';
import { leesMaandStand, naKlok, wachtendeMaand } from './maandSpel';
import { leesLot } from '../lot/lot';
import { geluidVrijgeven, omgevingsNiveau, playHorn, zetOmgeving } from './horn';
import { dialoogNu, laadVerhaal, neemKnoopUit, startGesprek, zetInkVar } from '../dialog/dialoog';
import { beginBij, bezoekNu, laadMissies, missieGebeurtenis, naBezoek, stapMissies, volgendeKnoop, volgLampion } from '../missie/spel';
import { missiePlekken } from '../missie/plekken';
import { ruimOp, zetStap } from '../missie/opstelling';
import { tafelNu, tafelSpel, tempelSpel } from '../tafel/tafel';
import { draaiNaar, plaatsPersonen, praatbaar, yawNaar, type Persoon } from '../npc/personen';
import { drukte, endDay, tick, uur } from './clock';
import { buiNu, drukteBijRegen, planDag, weerOp, zonderRegen } from './weather';
import { AUTOSAVE_SEC, bewaarMaandbegin, loadGame, maandbeginnen, saveGame, stopBewaren, zetBewaarder } from './save';
import { inSprong, neemSprongVerzoek } from './sprongModus';
import { huidigeBeat, inOpening, neemOpeningEinde, openingStand } from '../opening/openingModus';
import { VAR_NAMEN } from '../opening/opening';
import { KOUD_CAMERA, koudPad } from '../opening/koud';
import { STROOM_D, STROOM_S0, STROOM_S1, ochtendPersonen, tungToonbank, tungWeg } from '../opening/ochtend';
import { meerDoelen, meerOpstelling, meerPersonen } from '../opening/meerbeat';
import { agentPlek, nieuweOmkoop, stapOmkoop } from '../opening/omkoop';
import { regie, zetLopendeLayout } from '../opening/regie';
import { SLOT_CAMERA, SLOT_REGEN, SLOT_S0, SLOT_VRIJ, slotPad } from '../opening/slot';
import { speelFluit } from '../tafel/klanken';
import { markeerHulp } from '../ui/hulp';
import { sprongPunten, zetSprong } from './sprong';
import { MISSIES } from '../missie/missies';
import { lopend } from '../missie/model';
import { createRng } from '../core/rng';
import { crowdNear, hornBlast, scooterTussenVoetgangers, spawnPedestrians, stepPedestrians } from '../npc/pedestrians';
import { npc, scheld } from '../npc/store';
import { stapKijkers } from '../npc/kijkers';
import { leesGeheugen, postenVoor } from '../npc/agenten';
import { plekVan, stapStraatAgenten, volgStap } from '../npc/agentenSpel';
import { stapAanhouding } from '../npc/aanhoudingSpel';
import { jubileumNu } from '../dialog/dialoog';
import { dektDuc, midden, rusteloos, eetplekken, EETPLEK_AFSTAND, GIDS_KNOOP, stapGroep, VERTEL_AFSTAND, vertel, zetAanTafel } from '../npc/klanten';
import { lichtplekken, lichtVan } from '../world/glow';
import { MAX_SCOOTERS, RUZIE_TIJD, VAL_TIJD, createTraffic, fillTraffic, placeXeOm, spelerTegenVerkeer, stepTraffic } from '../npc/traffic';
import { DUC_STRAAL } from './sim';
import { SCOOTER_STRAAL } from '../vehicle/scooterModel';

/** Prestatiedoel (5.4 punt 9) en hoe ver we hooguit terugschalen (voorstel). */
const MIN_FPS = 30;
const MIN_SCHAAL = 0.5;
/** Het steegje is een rustig woonsteegje (3.1): minder voetgangers dan Hàng Bạc (voorstel). */
const STEEG_DRUKTE = 0.4;

/** Startplek: op de rijweg bij de noordelijke stoep, net voor de zilverwinkel. */
export const START_S = 106;

/**
 * De spellus: verwerkt invoer en simulatie vóór alles getekend wordt (prioriteit −1),
 * zodat camera en figuren dezelfde toestand zien.
 */
export function Game({ layout }: { layout: Layout }) {
  const colliders = useMemo(() => buildColliders(layout), [layout]);
  const eten = useMemo(() => eetplekken(layout), [layout]);
  const lichten = useMemo(() => lichtplekken(layout.street, layout.sidewalk.poles, layout.keys), [layout]);
  const plekken = useMemo(() => missiePlekken(layout, (x, z) => !colliders.clampToWalkable(x, z, 0).moved), [layout, colliders]);
  // In welk slot het spel bewaart: het echte spel, of een sprong (14.1)
  const slot = inSprong() ? 'sprong' : 'spel';
  // Speelt deze pagina een beat van de opening (hoofdstuk 15)? Dan niet laden of bewaren, en geen missies
  const opening = useMemo(() => inOpening(), []);
  // De koude opening (beat 0): een vaste rit door de menigte, de speler doet niets
  const koud = useMemo(() => opening && huidigeBeat()?.id === 0, [opening]);
  const koudT = useRef(0);
  const vrij = useMemo(() => (x: number, z: number) => !colliders.clampToWalkable(x, z, 0).moved, [colliders]);
  // Waar Bảo wacht na twee aanhoudingen (16.1): de bia hơi op Hàng Bạc, met zijn gezicht naar de straat
  const biaPlek = useMemo(() => {
    const b = plekken.bia;
    if (!b) return null;
    const { s, d } = layout.street.project(b.x, b.z);
    const fr = layout.street.frameAt(s);
    const k = d >= 0 ? 1 : -1;
    return { x: b.x, z: b.z, yaw: Math.atan2(-fr.nx * k, -fr.nz * k) };
  }, [plekken, layout]);
  // Agenten op straat (hoofdstuk 16): de posten van deze plek
  const posten = useMemo(() => postenVoor(plekVan(layout.street), layout.street), [layout]);
  // Tijdens het renderen, zodat Personen.tsx (later in de boom) ze meteen ziet
  useMemo(() => {
    npc.personen = plaatsPersonen(layout);
    zetLopendeLayout(layout);
    // De opening (15.1): Thanh, Tí en Tùng voor het familiehuis; de agent op het kruispunt
    const b = inOpening() ? huidigeBeat() : null;
    if (b?.id === 1 && layout.street.def.soort === 'spoor') {
      npc.personen.push(...ochtendPersonen(layout, b.knoop));
      regie.doelen = { tung_komt: tungToonbank(layout), tung_weg: tungWeg(layout) };
    }
    // Het meer (beat 3): Mark en Jodie bij het hotel, Danny verderop
    const hotel = plekken.meerhotel;
    if (b?.id === 3 && hotel) {
      npc.personen.push(...meerPersonen(layout.street, hotel, b.knoop));
      regie.doelen = meerDoelen(layout.street, hotel);
    }
    if (b?.id === 2 && layout.street.def.id === 'hangBac') {
      const a = agentPlek(layout.street);
      npc.personen.push({ id: 'agent', knoop: '', ...a, rustYaw: a.yaw, stil: true });
    }
  }, [layout, plekken]);
  const npcRng = useRef(createRng(1));

  useEffect(() => attachKeyboard(), []);
  // Het stokje in de tempel (12.1) is seedbaar met de seed van de wereld
  useEffect(() => {
    tempelSpel.zaad = layout.seed;
  }, [layout.seed]);
  useEffect(() => geluidVrijgeven(), []);
  // Voor tests in de browser: toestand bekijken via window.__hanoi
  useEffect(() => {
    (window as unknown as { __hanoi: unknown }).__hanoi = { game, npc, tafelSpel, tempelSpel, dialoog: dialoogNu, tafel: tafelNu, plekken, regie, street: layout.street };
  }, []);

  // Bewaren telkens als de pagina naar de achtergrond gaat of gesloten wordt (5.1).
  useEffect(() => {
    const bewaar = () => {
      if (game.titel) return; // op het titelscherm is er niets nieuws te bewaren
      game.laatstBewaard = saveGame(game, layout.seed, game.doel, layout.street.def.id, slot).savedAt;
    };
    zetBewaarder(bewaar);
    const zicht = () => {
      game.pauze = moetPauzeren(game);
      if (document.hidden) bewaar();
    };
    document.addEventListener('visibilitychange', zicht);
    window.addEventListener('pagehide', bewaar);
    return () => {
      document.removeEventListener('visibilitychange', zicht);
      window.removeEventListener('pagehide', bewaar);
    };
  }, [layout]);
  const sindsBewaard = useRef(0);

  useEffect(() => {
    const start = layout.street.def.startS ?? START_S;
    const spoor = layout.street.def.soort === 'spoor';
    const [x, z] = layout.street.pointAt(start, spoor ? 2.1 : 1.5);
    game.duc.x = x;
    game.duc.z = z;
    game.duc.yaw = Math.PI / 2; // kijkt naar het oosten
    game.mode = 'lopen';
    // Hooguit 80 lopende figuren, de eigenaars die achter hun scooter aan rennen meegeteld (5.4 punt 9)
    npc.peds = spawnPedestrians(layout, layout.seed, AANTAL_VOETGANGERS - MAX_EIGENAARS);
    npcRng.current = createRng(layout.seed).fork('voetgangers:gedrag');
    npc.verkeer = createTraffic(layout.seed);
    npc.eigenaars = nieuweEigenaars();
    npc.groepjes = generateCrowds(layout, layout.seed);
    game.trein = newTrein();
    treinRommel(0);
    game.gestolen = null;
    if (!spoor) placeXeOm(npc.verkeer, layout);
    // Een bewaard spel voor deze seed gaat voor: je bent hooguit een paar minuten kwijt.
    // Een sprong (14.1) begint vers en speelt in slot `sprong`.
    const verzoek = opening ? null : neemSprongVerzoek();
    // Na de laatste beat van de opening (15.1): een vers spel met haar eindstand
    const einde = opening || verzoek ? null : neemOpeningEinde();
    const save = verzoek || opening || einde ? null : loadGame(layout.seed, layout.street.def.id, slot);
    if (save) {
      game.clock = { ...save.clock };
      Object.assign(game.duc, save.duc);
      Object.assign(game.scooter, save.scooter, { speed: 0, lean: 0, wobble: 0 });
      game.mode = save.mode;
      game.helm = save.mode === 'rijden' ? 1 : 0;
      game.meters = leesMeters(save.meters);
      game.repStraatDag = save.repStraatDag ?? -1;
      game.agentGeheugen = leesGeheugen(save.agenten);
      game.maandStand = leesMaandStand(save.maandStand);
      laadVerhaal(save.verhaal);
      laadMissies(game, save.missie);
      game.lot = leesLot(save.lot);
      game.doel = save.doel;
      game.laatstBewaard = save.savedAt;
    }
    game.helm = 0;
    // Đứcs eigen scooter staat vlak naast hem op de rijweg, met de neus naar het oosten.
    // In het steegje staat de scooter thuis, op de strook voor de deur (5.1)
    const [sx, sz] = layout.street.pointAt(start - 1.4, spoor ? 2.3 : 2.3);
    Object.assign(game.scooter, { x: sx, z: sz, yaw: Math.PI / 2 - 0.15, speed: 0, lean: 0, wobble: 0 });
    const f = focus(game);
    if (!spoor && !koud) fillTraffic(npc.verkeer, layout, f, Math.round(drukte(uur(game.clock)).scooters * MAX_SCOOTERS * 0.8));
    claxonKlaar.current = 0;
    wisselGezien.current = game.maandWissel;
    // De opening (15.1): de beat op haar uur, de klok stil, de keuzes van de vorige beats in Ink
    const beat = opening ? huidigeBeat() : null;
    if (beat) {
      stopBewaren();
      game.clock = { maand: beat.maand, dag: 0, minuut: beat.minuut };
      const p = beat.begin ? plekken[beat.begin] : null;
      if (p) {
        game.duc.x = p.x;
        game.duc.z = p.z;
      }
      if (beat.id === 0) {
        game.mode = 'rijden';
        game.helm = 1;
        game.bloed = true;
        game.cine = KOUD_CAMERA;
        koudT.current = 0;
        const k = koudPad(layout.street, 0);
        Object.assign(game.scooter, { x: k.x, z: k.z, yaw: k.yaw, speed: 0, lean: 0, wobble: 0 });
      }
      if (beat.id === 3 && plekken.meerhotel) {
        // Te voet, een eind van het hotel, de scooter naast hem geparkeerd
        const o = meerOpstelling(layout.street, plekken.meerhotel);
        Object.assign(game.duc, { x: o.duc.x, z: o.duc.z, yaw: o.ducYaw });
        Object.assign(game.scooter, { x: o.scooter.x, z: o.scooter.z, yaw: o.ducYaw, speed: 0, lean: 0, wobble: 0 });
      }
      if (beat.id === 2) {
        // De stroom: op de scooter aan het oosteinde, de lampion aan het westeinde (met de eenrichting mee)
        game.mode = 'rijden';
        game.helm = 1;
        const [x, z] = layout.street.pointAt(STROOM_S0, STROOM_D);
        const fr = layout.street.frameAt(STROOM_S0);
        Object.assign(game.scooter, { x, z, yaw: Math.atan2(-fr.tx, -fr.tz), speed: 0, lean: 0, wobble: 0 });
        const [ex, ez] = layout.street.pointAt(STROOM_S1, 0);
        game.doel = { x: ex, z: ez };
        regie.omkoop = nieuweOmkoop();
      }
      if (beat.id === 5) {
        // Het kantoor, daarna het slotbeeld: Đức staat buiten op zijn scooter, in een bui die al loopt
        game.mode = 'rijden';
        game.helm = 1;
        game.doel = null;
        regie.slot = null;
        const k = slotPad(layout.street, 0);
        Object.assign(game.scooter, { x: k.x, z: k.z, yaw: k.yaw, speed: 0, lean: 0, wobble: 0 });
        Object.assign(game.duc, { x: k.x, z: k.z, yaw: k.yaw });
        game.weerPlan = { maand: beat.maand, dag: 0, buien: [{ start: beat.minuut - 40, duur: 120, zwaarte: SLOT_REGEN }] };
      }
      const vars = openingStand()?.vars;
      if (vars) for (const n of VAR_NAMEN) zetInkVar(n, vars[n]);
    }
    if (einde) {
      game.meters = einde.meters;
      for (const n of VAR_NAMEN) zetInkVar(n, einde.vars[n]);
      if (slot === 'sprong') game.laatstBewaard = saveGame(game, layout.seed, game.doel, layout.street.def.id, 'sprong').savedAt;
    }
    // Een nieuw spel (14.1): meteen het maandbegin van mei, zodat Restart month er altijd is. Niet als er
    // al maandbeginnen zijn (een kapotte save): die blijven voor het titelscherm (14.5 nr. 6).
    // Alleen als het spel echt begint (geen titelscherm meer: na de opening of New game zonder opening)
    if (!verzoek && !opening && !game.titel && slot === 'spel' && !save && game.clock.maand === 0 && game.clock.dag === 0 && maandbeginnen(layout.street.def.id).length === 0)
      game.laatstBewaard = bewaarMaandbegin(game, layout.seed, game.doel, layout.street.def.id).savedAt;
    // De sprong (14.1): stand van het profiel, Đức bij het beginpunt van de missie, of meteen het ziekenhuis
    const punt = verzoek && sprongPunten().find((p) => p.id === verzoek.punt);
    if (verzoek && punt) {
      const r = zetSprong(game, punt, verzoek.profiel);
      zetInkVar('opening_fooi', r.fooi);
      const d = punt.missie ? MISSIES.find((m) => m.id === punt.missie) : null;
      const p = d ? plekken[d.begin] : null;
      if (p) {
        game.duc.x = p.x;
        game.duc.z = p.z;
        // Zijn scooter staat vlak bij hem aan de rand van de rijweg, zoals bij het begin van het spel
        const { s: ps, d: pd } = layout.street.project(p.x, p.z);
        const [qx, qz] = layout.street.pointAt(ps - 1.4, (pd < 0 ? -1 : 1) * 2.3);
        Object.assign(game.scooter, { x: qx, z: qz, yaw: Math.PI / 2 - 0.15, speed: 0, lean: 0, wobble: 0 });
      }
      if (punt.soort === 'ziekenhuis') bezoekNu(game);
      game.laatstBewaard = saveGame(game, layout.seed, game.doel, layout.street.def.id, 'sprong').savedAt;
    }
  }, [layout]);
  const wisselGezien = useRef(0);
  const claxonKlaar = useRef(0);
  const praatMet = useRef<Persoon | null>(null);
  const vorigeMissie = useRef<string | null>(null);
  const vorigeStap = useRef('');

  const meting = useRef({ beelden: 0, tijd: 0, traag: 0, aanTafel: 0 });
  const isSpoor = layout.street.def.soort === 'spoor';
  useFrame((_, dtRaw) => {
    // Beelden per seconde en actieve aantallen, twee keer per seconde (testpaneel)
    const mt = meting.current;
    mt.beelden++;
    mt.tijd += dtRaw;
    if (mt.tijd >= 0.5) {
      game.stats.fps = Math.round(mt.beelden / mt.tijd);
      // Aan tafel (8.4 stap 7): apart meten, zonder de overgang via zwart; de eerste halve seconde telt niet
      const tf = tafelNu();
      const aanTafel = tf.toon && !tf.zwart;
      mt.aanTafel = aanTafel ? mt.aanTafel + 1 : 0;
      if (mt.aanTafel === 1) game.stats.tafelLaagste = 0;
      if (mt.aanTafel >= 2 && !document.hidden) {
        game.stats.tafelFps = game.stats.fps;
        game.stats.tafelLaagste = game.stats.tafelLaagste ? Math.min(game.stats.tafelLaagste, game.stats.fps) : game.stats.fps;
      }
      // Te traag (doel ≥ 30 fps): minder figuren; weer ruim genoeg: geleidelijk terug.
      // Niet aan tafel: dan wordt de stad niet getekend en zegt de meting niets over haar.
      if (!game.pauze && !document.hidden && game.time > 5 && !tf.open) {
        if (game.stats.fps < MIN_FPS) mt.traag++;
        else mt.traag = 0;
        if (mt.traag >= 3) {
          game.stats.schaal = Math.max(MIN_SCHAAL, game.stats.schaal - 0.1);
          mt.traag = 0;
        } else if (game.stats.fps > 50) game.stats.schaal = Math.min(1, game.stats.schaal + 0.02);
      }
      mt.beelden = 0;
      mt.tijd = 0;
      game.stats.scooters = npc.verkeer ? npc.verkeer.bikes.filter((b) => b.fase !== 'weg').length : 0;
      game.stats.lopers = npc.peds.filter((p) => p.actief).length + npc.eigenaars.filter((e) => e.actief).length;
      game.stats.zitters = npc.groepjes ? npc.groepjes.mensen.filter((m) => m.rol < game.drukte.eters).length : 0;
    }
    const dt = Math.min(dtRaw, 1 / 20);
    if (game.pauze) {
      treinRommel(0);
      return;
    }
    game.time += dt;
    // Klok (5.1): loopt alleen terwijl er gespeeld wordt
    const minVoor = game.clock.minuut;
    // Tijdens een gesprek staat de klok stil en wordt de stad zachter (7.1); de wereld beweegt door
    // Een gesprek of het tafelbeeld (8.1): de scène loopt, de straat wacht
    const aanTafel = tafelNu().open;
    const praat = dialoogNu().actief || aanTafel;
    if (!praat) praatMet.current = null;
    // Aan tafel de stilte (8.1): de stad op 10%, de handelingen blijven hoorbaar
    zetOmgeving(omgevingsNiveau({ gesprek: praat, tafel: aanTafel }));
    const maandVoor = game.clock.maand, dagVoor = game.clock.dag;
    if (!praat && !opening) tick(game.clock, dt, game.klokVersnelling);
    // De trein (5.1): om de 2 speluren, zolang Đức bij het spoorsteegje is
    if (isSpoor) {
      const tr = game.trein;
      if (game.treinNu) {
        startTrein(tr, game.treinNu === 'direct');
        if (game.treinNu === 'waarschuwing') bel();
        game.treinNu = null;
      }
      for (const e of stepTrein(tr, dt, layout.street, treinGepland(minVoor, game.clock.minuut))) {
        if (e === 'bel') bel(0.8);
        if (e === 'hoorn') treinHoorn(tr.fase === 'rijden' ? 1 : 0.5);
      }
      // Gerommel: luider naarmate de dichtste wagen dichterbij is
      const fs = focus(game);
      const ps = layout.street.project(fs.x, fs.z, true).s;
      let afst = Infinity;
      for (const d of treinDelen(tr)) {
        const a = Math.min(d.kop, d.staart), b = Math.max(d.kop, d.staart);
        afst = Math.min(afst, ps < a ? a - ps : ps > b ? ps - b : 0);
      }
      treinRommel(afst === Infinity ? 0 : Math.max(0, 1 - afst / 45));
      if (npc.groepjes) ruimSpoorOp(npc.groepjes, tr.opgeruimd);
    }
    // Het weer (6.1): één plan per speldag, het weer zelf volgt de speelminuut
    const c = game.clock;
    if (!game.weerPlan || game.weerPlan.maand !== c.maand || game.weerPlan.dag !== c.dag) {
      game.weerPlan = planDag(layout.seed, c.maand, c.dag);
    }
    if (game.weerNu) {
      game.weerPlan =
        game.weerNu === 'droog'
          ? zonderRegen(game.weerPlan)
          : game.weerNu === 'maand'
            ? planDag(layout.seed, c.maand, c.dag)
            : buiNu(game.weerPlan, c.minuut, game.weerNu.bui);
      game.weerNu = null;
    }
    game.weer = weerOp(game.weerPlan, c.minuut);
    if (game.verzoek.slapen) {
      game.verzoek.slapen = false;
      endDay(game.clock);
      game.verzoek.bewaren = true;
      game.bewaardTeken += 1; // slapen bewaart, en zegt het (14.1)
    }
    // Na de laatste speldag: de maandregels (9.1)
    naKlok(game, maandVoor, dagVoor);
    // Na het maandscherm (14.1): het maandbegin van de nieuwe maand, en het spel zelf
    if (game.maandWissel !== wisselGezien.current) {
      wisselGezien.current = game.maandWissel;
      game.verzoek.bewaren = false;
      sindsBewaard.current = 0;
      game.laatstBewaard = bewaarMaandbegin(game, layout.seed, game.doel, layout.street.def.id, slot).savedAt;
      game.bewaardTeken += 1;
    }
    sindsBewaard.current += dt;
    if (game.verzoek.bewaren || sindsBewaard.current > AUTOSAVE_SEC) {
      game.verzoek.bewaren = false;
      sindsBewaard.current = 0;
      game.laatstBewaard = saveGame(game, layout.seed, game.doel, layout.street.def.id, slot).savedAt;
    }
    const [mx, mz] = moveVector();
    if (mx || mz) markeerHulp('move');
    const rijden = game.mode === 'rijden';
    const f0 = focus(game);
    const yaw = rijden ? game.scooter.yaw : game.duc.yaw;
    const speler = { x: f0.x, z: f0.z, fx: Math.sin(yaw), fz: Math.cos(yaw), straal: rijden ? SCOOTER_STRAAL : DUC_STRAAL };
    game.hornAge += dt;
    if (consume('horn') && !praat) {
      markeerHulp('horn');
      game.hornAge = 0;
      playHorn();
      hornBlast(npc.peds, layout, speler);
    }
    // Actie: op de eigen scooter, of een andere scooter pakken (5.4 punt 7)
    let actie = consume('action') && game.val.fase === 'geen' && !praat;
    // Aanspreken (7.1): een personage met een naam binnen bereik gaat voor op scooters
    const pers = game.mode === 'lopen' && !praat ? praatbaar(npc.personen, game.duc.x, game.duc.z) : null;
    game.praatbaar = pers?.id ?? null;
    if (actie && pers) {
      startGesprek(pers.knoop);
      markeerHulp('talk');
      if (dialoogNu().actief) praatMet.current = pers;
      actie = false;
    }
    // De overdracht (10.4 stap 5): bij Lâm houdt Đức de actieknop 2 s vast
    const od = npc.overdracht;
    const bijL = game.mode === 'lopen' && !praat && !pers && bijLam(od, game.duc.x, game.duc.z);
    if (bijL) actie = false;
    let gegeven: string | null = null;
    if (od && stapOverdracht(od, bijL && buttons.actionHeld, dt)) {
      speelKlank('papier');
      gegeven = 'lam';
    }
    // Klanten (10.1): vertellen, of aan een eetplek zetten als er een vlakbij is
    const kg = npc.klanten;
    const bijKlanten = !!kg && game.mode === 'lopen' && !praat && !pers && !bijL && kg.leden.some((w) => Math.hypot(w.k.x - game.duc.x, w.k.z - game.duc.z) < VERTEL_AFSTAND);
    const plek = bijKlanten && !kg!.eten ? eten.find((p) => Math.hypot(p.x - game.duc.x, p.z - game.duc.z) < EETPLEK_AFSTAND) : undefined;
    game.klantActie = bijL ? 'geef' : !bijKlanten ? null : plek ? 'eten' : 'vertel';
    if (actie && kg && bijKlanten) {
      if (plek) zetAanTafel(kg, plek, game.time);
      else {
        vertel(kg, game.time);
        startGesprek(GIDS_KNOOP);
      }
      actie = false;
    }
    const t = npc.verkeer;
    game.pakbaar = t && game.mode === 'lopen' ? pakbareScooter(t, game, OPSTAP_AFSTAND) : null;
    if (actie && t && game.pakbaar !== null) {
      const b = t.bikes[game.pakbaar];
      const eigenDichter = Math.hypot(game.duc.x - game.scooter.x, game.duc.z - game.scooter.z) < Math.hypot(game.duc.x - b.x, game.duc.z - b.z);
      if (!eigenDichter) {
        const r = pakScooter(game, t, game.pakbaar);
        if (r.eigenaar) eigenaarErbij(npc.eigenaars, r.eigenaar.x, r.eigenaar.z, game.gestolen!, b.shirts[0], b.helmen[0]);
        actie = false;
      }
    }
    const wasRijden = game.mode === 'rijden';
    stepMount(game, actie, dt, colliders);
    if (t && wasRijden && game.mode === 'lopen' && game.gestolen !== null) laatScooterStaan(game, t);
    const druk = crowdNear(npc.peds, f0.x, f0.z, rijden ? 1.3 : 0.75);
    const v = game.val;
    if (v.fase !== 'geen') {
      // Na een botsing (5.4 punt 6): Đức ligt even met zijn scooter, maakt ruzie en rijdt verder
      v.timer -= dt;
      const sc = game.scooter;
      if (game.mode === 'rijden') {
        sc.speed = 0;
        const doelHelling = v.fase === 'gevallen' ? 1.3 * v.kant : 0;
        sc.lean += (doelHelling - sc.lean) * Math.min(1, dt * 10);
      } else game.duc.speed = 0;
      if (v.timer <= 0) {
        if (v.fase === 'gevallen' && v.zonderRuzie) v.fase = 'geen';
        else if (v.fase === 'gevallen') {
          v.fase = 'ruzie';
          v.timer = RUZIE_TIJD;
          scheld(sc.x, sc.z, game.time, RUZIE_TIJD);
        } else v.fase = 'geen';
      }
    } else if (praat) {
      // Đức staat stil (de joystick doet niets) en kijkt naar wie hij spreekt
      if (game.mode === 'rijden') stepScooter(game, { mx: 0, mz: 0, run: false, brake: true }, dt, colliders, tuning, druk);
      else stepWalk(game, { mx: 0, mz: 0, run: false }, dt, colliders, tuning, druk);
      const p = praatMet.current;
      if (p && game.mode === 'lopen') game.duc.yaw = draaiNaar(game.duc.yaw, yawNaar(game.duc.x, game.duc.z, p.x, p.z), dt * 6);
    } else if (game.mode === 'rijden') stepScooter(game, { mx, mz, run: false, brake: runHeld() }, dt, colliders, tuning, druk);
    else stepWalk(game, { mx, mz, run: runHeld() }, dt, colliders, tuning, druk);
    // De omkoping op het kruispunt (15.1, beat 2): begint als Đức nadert
    const om = regie.omkoop;
    if (om && om.fase !== 'klaar') {
      const ff = focus(game);
      if (stapOmkoop(om, layout.street.project(ff.x, ff.z).s, dt) === 'fluit') speelFluit();
    }
    // De koude opening (15.1): de scooter volgt het vaste pad, wat de speler ook doet
    if (koud) {
      koudT.current += dt;
      const k = koudPad(layout.street, koudT.current);
      const sc = game.scooter;
      Object.assign(sc, { x: k.x, z: k.z, yaw: k.yaw, speed: k.snelheid, lean: Math.sin(koudT.current * 0.9) * 0.03, wobble: 0 });
      game.mode = 'rijden';
      game.helm = 1;
      game.duc.x = k.x;
      game.duc.z = k.z;
      game.duc.yaw = k.yaw;
    }
    // Het slotbeeld van de opening (15.1, beat 5): hij rijdt de stroom in, de camera volgt filmisch
    if (regie.slot !== null) {
      // Bij het begin: de rijweg rond zijn rit leeg, zodat niemand door hem heen rijdt
      if (regie.slot === 0 && npc.verkeer)
        for (const b of npc.verkeer.bikes) {
          const ps = layout.street.project(b.x, b.z, true).s;
          if (b.fase === 'straat' && ps > SLOT_S0 - SLOT_VRIJ[0] && ps < SLOT_S0 + SLOT_VRIJ[1]) {
            b.fase = 'weg';
            b.z = -1e4;
          }
        }
      regie.slot += dt;
      const k = slotPad(layout.street, regie.slot);
      const sc = game.scooter;
      Object.assign(sc, { x: k.x, z: k.z, yaw: k.yaw, speed: k.snelheid, lean: 0, wobble: 0 });
      game.mode = 'rijden';
      game.helm = 1;
      game.duc.x = k.x;
      game.duc.z = k.z;
      game.duc.yaw = k.yaw;
      game.cine = SLOT_CAMERA;
    }
    // Personages kijken naar Đức zolang hij met hen praat, daarna terug naar hun rustrichting
    for (const p of npc.personen) {
      const doel = p === praatMet.current ? yawNaar(p.x, p.z, game.duc.x, game.duc.z) : p.rustYaw;
      p.yaw = draaiNaar(p.yaw, doel, dt * 4);
    }
    const pm = praatMet.current;
    game.gesprekMet = praat && pm ? { x: pm.x, z: pm.z } : null;
    // Aangehouden (16.1): de camera kadert Đức en de agent, Đức kijkt naar hem
    const ah = praat && game.aanhouding ? npc.agenten.find((a) => a.post.id === game.aanhouding!.agent) : undefined;
    if (ah) {
      game.gesprekMet = { x: ah.x, z: ah.z };
      if (game.mode === 'lopen') game.duc.yaw = draaiNaar(game.duc.yaw, yawNaar(game.duc.x, game.duc.z, ah.x, ah.z), dt * 6);
    }
    // De trein (5.1 stap 5): wie nog op het spoor staat, wordt opzij geduwd en valt. Nooit game over.
    if (isSpoor && game.trein.fase === 'rijden') {
      const fs = focus(game);
      const r = game.mode === 'rijden' ? SCOOTER_STRAAL : DUC_STRAAL;
      const duw = duwVanSpoor(game.trein, layout.street, fs.x, fs.z, r);
      if (duw) {
        if (game.mode === 'rijden') Object.assign(game.scooter, { x: duw.x, z: duw.z, speed: 0 });
        else Object.assign(game.duc, { x: duw.x, z: duw.z });
        if (game.val.fase === 'geen') {
          game.val = { fase: 'gevallen', timer: TREIN_VAL_TIJD, kant: duw.kant, zonderRuzie: true };
          game.wilAfstappen = false;
          treinHoorn(1);
        }
      }
    }
    // Niet door zittende eters en schakers lopen
    if (npc.groepjes && game.mode === 'lopen') [game.duc.x, game.duc.z] = duwWeg(npc.groepjes, game.drukte.eters, game.duc.x, game.duc.z, DUC_STRAAL);
    const f = focus(game);
    speler.x = f.x;
    speler.z = f.z;
    game.drukte = drukteBijRegen(drukte(uur(game.clock)), game.weer.regen);
    // Voetgangers springen opzij voor een rijdende scooter; in volle vaart vallen ze om (en schelden)
    if (game.mode === 'rijden' && v.fase === 'geen') {
      const sc = game.scooter;
      const omver = scooterTussenVoetgangers(npc.peds, { ...speler, fx: Math.sin(sc.yaw), fz: Math.cos(sc.yaw), speed: sc.speed });
      for (const p of omver) {
        repStraat(game);
        scheld(p.x, p.z, game.time + 1.6, 2.4);
        sc.speed *= 0.6;
        sc.wobble = 0.7;
      }
    }
    // Kijkers (hoofdstuk 10): wat ze zien van wat Đức doet. Gebeurtenissen zijn voor hoofdstuk 11.
    // `game.donker` zet Lighting.tsx (volgt dag/nacht uit het testpaneel); onder een lamp telt het niet
    if (npc.klanten) {
      // Hoofdstuk 11: rusteloos worden en gaan volgen zijn gebeurtenissen voor de missie
      const was = { rust: rusteloos(npc.klanten), volgen: npc.klanten.volgen };
      stapGroep(npc.klanten, f, game.time, dt, (x, z) => colliders.resolve(x, z, 0.25));
      if (!was.rust && rusteloos(npc.klanten)) missieGebeurtenis(game, 'rusteloos');
      if (!was.volgen && npc.klanten.volgen) missieGebeurtenis(game, 'volgen');
    }
    // Volgen (10.1): het doelwit loopt of kijkt om; zet zijn kijkrichting en kegel voor stapKijkers
    let aangekomen: string | null = null;
    if (npc.volgen) {
      const u = stapVolgen(npc.volgen, f, vrij, dt);
      if (u === 'kwijt' || u === 'aangekomen') missieGebeurtenis(game, u);
      if (u === 'aangekomen') aangekomen = 'luc';
    }
    if (npc.kijkers.length) {
      const gebeurd = stapKijkers(
        npc.kijkers,
        f,
        { handeling: game.verdachtProef || geeft(npc.overdracht), rennen: game.mode === 'lopen' && game.duc.running, claxon: game.hornAge < 0.5, gestolen: game.gestolen !== null, massa: game.duc.crowded },
        { regen: game.weer.regen, donker: game.donker, licht: lichtVan(lichten, game.donker, f.x, f.z) },
        vrij,
        dt,
        dektDuc(npc.klanten, f.x, f.z),
      );
      const v = npc.volgen;
      if (v) for (const e of gebeurd) if (e.id === v.doel.id && e.wat === 'gezien') gemerkt(v);
      for (const e of gebeurd) missieGebeurtenis(game, e.wat);
      const o = npc.overdracht;
      if (o && geeft(o))
        for (const e of gebeurd) if (e.wat === 'gezien') noteerGezien(o, npc.kijkers.find((w) => w.id === e.id)?.naam ?? e.soort);
    }
    // Agenten op straat (hoofdstuk 16): niet in de opening; stil tijdens een gesprek, aan tafel of als een missie eigen kijkers heeft
    if (!opening)
      stapStraatAgenten(game, layout.street, posten, { vrij, licht: lichtVan(lichten, game.donker, f.x, f.z), jubileum: jubileumNu(), seed: layout.seed, stil: praat || npc.kijkers.length > 0, col: colliders, menigte: tuning.menigteFactor }, dt);
    // Missies (hoofdstuk 11): is de lopende stap af? Wachtende knopen starten als er geen gesprek loopt.
    if (game.mode === 'lopen' && !praat && !opening) {
      // Bij het beginpunt van een aangeboden missie: ze begint, met haar opstelling
      beginBij(game, plekken, f);
    }
    const missieUit = opening ? null : stapMissies(game, {
      duc: f,
      klanten: npc.klanten ? midden(npc.klanten) : null,
      plek: (n) => plekken[n],
      knoopUit: neemKnoopUit(),
      gegevenAan: gegeven,
      aangekomen,
    });
    // Ging Đức zelf naar het ziekenhuis (13.1), dan eindigen de dag en de maand: de volgende frame slaapt hij
    if (missieUit && 'gelukt' in missieUit && naBezoek(game, missieUit.gelukt)) game.verzoek.slapen = true;
    // Afgerond (gelukt of mislukt, ook via Ink tussen twee beelden): de opstelling weg
    if (vorigeMissie.current && !game.missies.lopend) {
      ruimOp();
      volgStap(game, layout.street, null, plekken);
    }
    vorigeMissie.current = game.missies.lopend;
    // Elke nieuwe stap (ook de eerste, en na laden) zet haar opstelling neer
    const stapSleutel = game.missies.lopend ? `${game.missies.lopend}:${game.missies.stap}` : '';
    if (stapSleutel !== vorigeStap.current && game.missies.lopend) {
      zetStap(game.missies.lopend, game.missies.stap, { layout, vrij, plekken, t: game.time, duc: f, keuze: game.missies.keuze });
      // Een controlepost en lading uit de stap (16.1)
      volgStap(game, layout.street, lopend(game.missies, MISSIES)?.stap ?? null, plekken);
    }
    vorigeStap.current = stapSleutel;
    volgLampion(game, plekken);
    // Na de aanhouding (16.1): de scooter terug in de ochtend, Bảo bij de bia hơi of het bonnetje
    if (!opening) stapAanhouding(game, dialoogNu().actief ? dialoogNu().knoop : null, biaPlek);
    if (!praat && !dialoogNu().actief) {
      const k = volgendeKnoop(game);
      if (k) startGesprek(k);
    }
    // Een maand die wachtte op mislukkingsknopen (11.1) sluit nu af
    wachtendeMaand(game, praat || dialoogNu().actief);
    stepPedestrians(npc.peds, dt, layout, colliders, npcRng.current, speler, (koud ? 0 : game.drukte.voetgangers) * game.stats.schaal * (isSpoor ? STEEG_DRUKTE : 1), isSpoor && game.trein.opgeruimd > 0, game.weer.regen);
    // Scooterstroom (5.1): aantal volgt het uur; claxons van anderen klinken als ze dichtbij zijn
    if (npc.verkeer) {
      // In het spoorsteegje rijdt geen scooterstroom (te smal; Đức kan er wel door)
      const doel = isSpoor || koud ? 0 : Math.round(game.drukte.scooters * MAX_SCOOTERS * game.stats.schaal);
      const vg = npc.peds.filter((pd) => pd.actief).map((pd) => ({ x: pd.x, z: pd.z, r: 0.25 }));
      if (game.mode !== 'rijden') vg.push({ x: game.scooter.x, z: game.scooter.z, r: 0.6 }); // geparkeerde eigen scooter
      // De scooter die aan de kant gezet wordt (15.1): het verkeer rijdt eromheen
      if (om && om.fase !== 'wacht' && om.fase !== 'klaar') {
        const [ox, oz] = layout.street.pointAt(om.s, om.d);
        vg.push({ x: ox, z: oz, r: 0.7 });
      }
      const ev = stepTraffic(npc.verkeer, dt, layout, colliders, doel, { x: f.x, z: f.z, r: speler.straal }, vg);
      claxonKlaar.current -= dt;
      // De speler tegen het verkeer: niet door elkaar; hard genoeg en beiden vallen
      const sc = game.scooter;
      const rijdt = game.mode === 'rijden';
      const botsing = spelerTegenVerkeer(npc.verkeer, {
        x: f.x, z: f.z, r: speler.straal, rijdt: rijdt && v.fase === 'geen',
        vx: rijdt ? Math.sin(sc.yaw) * sc.speed : 0, vz: rijdt ? Math.cos(sc.yaw) * sc.speed : 0,
      });
      // Tijdens een gesprek of aan tafel blijft Đức staan waar hij staat (8.1): geen duw, geen val
      if (!praat && (botsing.dx || botsing.dz)) {
        const r = colliders.resolve(f.x + botsing.dx, f.z + botsing.dz, speler.straal);
        if (rijdt) { sc.x = r.x; sc.z = r.z; sc.speed *= 0.5; }
        else { game.duc.x = r.x; game.duc.z = r.z; }
      }
      if (!praat && botsing.bots) {
        const b = botsing.bots;
        // Đức valt weg van de ander
        const lx = Math.cos(sc.yaw), lz = -Math.sin(sc.yaw);
        game.val = { fase: 'gevallen', timer: VAL_TIJD, kant: (b.x - sc.x) * lx + (b.z - sc.z) * lz > 0 ? 1 : -1 };
        game.wilAfstappen = false;
        playHorn(0.7, 0.8);
      }
      // De gestolen scooter volgt Đức; de eigenaar rent erachteraan
      const vk = npc.verkeer;
      if (game.gestolen !== null) {
        const b = vk.bikes[game.gestolen];
        Object.assign(b, { x: sc.x, z: sc.z, yaw: sc.yaw, lean: sc.lean, wheel: sc.wheel, speed: sc.speed });
      }
      for (const e of npc.eigenaars) if (e.actief && vk.bikes[e.fiets].fase === 'weg') e.actief = false;
      const eev = stepEigenaars(
        npc.eigenaars, dt, colliders,
        (i) => vk.bikes[i],
        (i) => game.gestolen === i,
        f,
      );
      for (const { type, e } of eev) {
        const b = vk.bikes[e.fiets];
        if (type === 'ingehaald') {
          // Van de scooter getrokken: ruzie, en hij rijdt weg met zijn scooter
          laatScooterStaan(game, vk);
          const lx = Math.cos(b.yaw), lz = -Math.sin(b.yaw);
          const r = colliders.resolve(b.x + lx * 0.8, b.z + lz * 0.8, DUC_STRAAL);
          game.duc.x = r.x;
          game.duc.z = r.z;
          game.helm = 0;
          game.val = { fase: 'ruzie', timer: RUZIE_TIJD, kant: 1 };
          scheld(game.duc.x, game.duc.z, game.time, RUZIE_TIJD);
          scheld(e.x, e.z, game.time + 0.3, RUZIE_TIJD - 0.3);
          b.fase = 'achtergelaten';
        } else if (type === 'teruggepakt' || type === 'klaar') {
          // Weer op zijn eigen scooter en verder
          b.fase = 'straat';
          b.speed = 0;
          b.vast = 0;
        }
      }
      for (const e of ev) {
        if (e.type === 'ruzie') {
          scheld(e.x, e.z, game.time, RUZIE_TIJD);
          continue;
        }
        const afst = Math.hypot(e.x - f.x, e.z - f.z);
        if (afst < 16 && claxonKlaar.current <= 0) {
          claxonKlaar.current = 0.6;
          playHorn(1.15 + (Math.abs(e.x * 7) % 1) * 0.35, Math.max(0.15, 1 - afst / 16));
        }
      }
    }
    cutUniforms.uCutCenter.value.set(f.x, 0.9, f.z);
    cutUniforms.uCutRadius.value = tuning.doorkijkStraal;
  }, -1);

  return null;
}
