# GTA Hanoi – stijltest

Top-down 2D-spel (schuin van boven) in React + three.js. Ontwerp en stijl staan in
`docs/stijl-en-gdd.md`; dat document is leidend. Lees hoofdstuk 1 (Stijlbijbel) en het
hoofdstuk van de module waaraan je werkt voor je iets bouwt.

## Stack
- Vite + React + TypeScript (strict)
- @react-three/fiber (R3F) en @react-three/drei
- Vitest voor tests (`npm test`)
- Publicatie: GitHub Actions → GitHub Pages (`.github/workflows/pages.yml`), bij elke push
  naar `main` en `claude/**`. Doelplatform: Safari op iPhone, **liggend** scherm.

## Architectuur
```
src/
  core/      palette.ts   ENIGE kleurbron (1.3) + afgeleide stadskleuren (mengingen)
             rng.ts       seedbare willekeur (mulberry32) met fork() voor deelstromen
             settings.ts  seed, jubileum (0–5), nacht, jaar
             urlSettings.ts  instellingen in de URL (?seed=&jubileum=&nacht=)
             quality.ts   kwaliteit hoog/laag (6.1): keuze van de speler in het menu, bewaard op het toestel
  camera/    WorldCamera.tsx  orthografisch, 55°, noorden boven, 30 m breed
  world/     -- pure generatoren (geen React/three) --
             street.ts       straatmodel: lijn + breedte, frameAt/pointAt/project, zijstraten (gaps)
             hangBac.ts      tracé van Hàng Bạc uit OpenStreetMap (+ herkomst)
             spoorsteeg.ts   tweede testplek: 110 m spoorsteegje uit OSM (soort 'spoor'; ?plek=spoor)
             hoGuom.ts       derde testplek: Đinh Tiên Hoàng langs het Hoàn Kiếm-meer uit OSM (soort 'meer'; ?plek=meer);
                             `def.meer` = oeverlijn, eilanden, parkdiepte; panden alleen aan kant +1
             meer.ts + Meer.tsx  oever (puur): `inWater`/`uitHetWater` (botsing: clampToWalkable laat aan kant −1
                             het park toe tot het water), `meerIndeling` (wilgen, parkbomen, lantaarns, banken),
                             `meerParts`; Meer.tsx tekent water (eilanden als gat), stenen rand en wandelpad
             ngocSon.ts      vaste bouwwerken aan het meer (stap 1b): brug Thê Húc (`THE_HUC`, `def.meer.bruggen`),
                             poorten Đài Nghiên en Đắc Nguyệt, Đền Ngọc Sơn (drie zalen, veranda, `TEMPEL_DEUR`),
                             Đình Trấn Ba, Tháp Bút; `ngocSonParts`/`ngocSonBotsers`/`ngocSonVrij` (geen bomen).
                             Botsing: `opBrugOfEiland` (meer.ts) maakt brug en eiland begaanbaar
             facades.ts      gevelgenerator: percelen → onderdelen (tabel 3.1)
             sidewalk.ts     scooters, krukjes, kraampjes, palen, draden, lampionsnoeren
             keyBuildings.ts sleutelpanden (zilverwinkel, familiehuis, apotheek); generator laat hun perceel vrij
             zones.ts        invloedszones van facties (accentkleur alleen daar)
             parts.ts        Inst-type, PART_STYLE (één InstancedMesh per soort), wiskunde
             generate.ts     generateLayout(def, seed) → buildParts(layout, settings)
             -- tekenen --
             World.tsx, InstancedParts.tsx, StreetGround.tsx, KeyBuildings.tsx, Lighting.tsx
             AlleyProps.tsx  krukjes op de rails en waslijnen; volgen `game.trein.opgeruimd` (game/train.ts)
             Train.tsx       de trein (blokken, koplamp 's nachts); game/train.ts = schema en fasen,
                             game/trainSound.ts = bel, hoorn, gerommel
             sky.ts          licht per uur (6.1): zon, hemel, nevel, lampniveau; Lighting.tsx tekent het
             glow.ts + Glow.tsx  nep-licht: gloed (bollen) en lichtvlekken (vlakken) zonder textuur;
                             EchteLichten: vaste set van 6 echte lichten rond de speler (incl. koplamp)
             rain.ts + Rain.tsx  regenstrepen (vertex-shader), plassen, nat wegdek, weerspiegelingen, waterlaag (juli, `laag`)
             jubilee.ts      jubileumversiering 0–5 (spandoeken, lampjes, bloemstukken, vlaggetjes); Banners.tsx
                             (tekst in Be Vietnam Pro), Fireworks.tsx (vuurwerk op niveau 5 bij nacht)
             ngo.ts          achtersteeg (17.1): `NGO` achter de zuidrij van Hàng Bạc (`StreetDef.stegen`, `Gap.diepte`), ondiepere
                             panden ervoor (`maxDiepte`), botsing `inSteeg`/`Colliders.inNgo`, muur + schuurtjes + aankleding,
                             water bij zware regen (`ngoPeil`, `ngoRem` in sim.ts; `NgoWater` in Rain.tsx)
             eindpanden.ts   panden die kruispunten en zijstraten zichtbaar afsluiten (waar de botsing ligt)
             cutaway.ts      shader-patch: opengewerkte zuidgevels + doorkijkgat rond de speler
  core/tuning.ts  afstelbare waarden uit H4 (snelheden, camera); live via het testpaneel
  game/      state.ts (één veranderlijke spelstatus), sim.ts (pure stapfuncties: lopen,
             scooter, op/afstappen), Game.tsx (spellus, prioriteit −1), horn.ts (één audiocontext via
             `audio()`; `geluidVrijgeven`: resume bij elke tik, stil-schakelaar genegeerd voor iPhone)
  vehicle/   Scooter.tsx + scooterModel.ts (maten)
  npc/       pedestrians.ts (pure simulatie + claxon), Pedestrians.tsx (instancing), store.ts
             traffic.ts (scooterstroom: rijlijnen, eenrichting, venster rond de speler, xe ôm),
             Traffic.tsx (één InstancedMesh per vorm voor alle scooters, rijders en lading),
             Bubbles.tsx (scheldwolkjes); botsingen: spelerTegenVerkeer, scooterTussenVoetgangers
             owners.ts + Owners.tsx (eigenaar rent achter zijn gestolen scooter aan)
             personen.ts + Personen.tsx (personages met een naam: plek, Ink-knoop, naam boven het hoofd;
             actieknop binnen PRAAT_AFSTAND start het gesprek; nu Bà Hạnh in de zilverwinkel)
             zicht.ts (hoofdstuk 10, puur): kijkers met kegel per soort (`KEGEL`), `zie` (hoek, bereik, gevels via
             `Vrij` = binnen de begaanbare straat), `bereikNu` (regen, donker, argwaan; `licht` heft het donker op: onder een lamp ziet iedereen alles,
             `lichtplekken`/`inLicht`/`lichtVan` in glow.ts; `game.donker` zet Lighting.tsx, volgt ook dag/nacht vast), `kegelRand` om te tekenen
             merken.ts (puur): per kijker `Merken` 0–1, `stapMerken` (kwaliteit × `telt`: handeling, rennen/claxon
             bij agent/bewaker, doelwit dichtbij, massa 40%) → gebeurtenissen argwanend/gezien; `stand`, `draai` (120°/s)
             kijkers.ts: `npc.kijkers` (≤ 6), `stapKijkers` in Game.tsx (zicht + merken + draaien; `game.donker` = lampniveau);
             Kegels.tsx: alle kegels als één mesh (stralen × ringen, hoogte volgt rijweg/stoep, vertex-alfa, additief),
             kleur per stand; eenvoudige figuren (InstancedMesh). Testpaneel Zicht: kijkers neerzetten, `game.kegels`, `game.verdachtProef`.
             klanten.ts (puur, 10.1): `Klantengroep` met één aandacht 0–1 (stijgt > 6 m van Đức, rusteloos ≥ 0,5:
             kegel langer en naar Đức, volgen > 15 m); `vertel` (Ink `gids_verhaal`, ink/gids.ink) en `zetAanTafel`
             (`eetplekken`: krukjes met tafeltje) laten haar zakken; `dektDuc`: achter zijn klanten telt Đức voor
             anderen als massa. `npc.klanten`, `game.klantActie` → actieknop Tell/Eat (Controls.tsx).
             overdracht.ts (puur, 10.4 stap 5): proefscène De overdracht: `zetOverdracht` (Mark en Jodie aan het
             dichtste eetstalletje, Lâm als kijker `contact` (merkt nooit iets) 5 m verder in een deuropening),
             `stapOverdracht` (actieknop 2 s vasthouden: `buttons.actionHeld`, loslaten = opnieuw), `geeft` = verdachte
             handeling voor stapKijkers, `gezienDoor`. `npc.overdracht`; `game.klantActie` 'geef' → "Hold: hand over".
             volgen.ts (puur, 10.4 stap 6): doelwit Lực met route (`maakRoute`: langs de rijweg een zijstraat in),
             fasen lopen/omkijken/terug (om de 6–10 s, seedbaar; kegel alleen bij omkijken: `k.bereik` 0 anders),
             uitkomst gemerkt (gezien) / kwijt (> 25 m of 6 s achter gevels) / aangekomen. `npc.volgen`; testpaneel Volgen.
             agenten.ts (puur, hoofdstuk 16): posten per plek en uur, `teltStraat`, `stapAgent` (rustig → argwanend → fluit →
             achtervolging → aangehouden/opgegeven), geheugen (herkend 3 speldagen, aanhoudingen per dag; `game.agentGeheugen`, save);
             agentenSpel.ts: `stapStraatAgenten` elk frame (Game.tsx), `straatDoen`; `npc.agenten` (≤ 4). Testpaneel: Agenten (16).
             Agenten.tsx: de figuren (uniform, pet, fluitje, stok; houding per stand) en de dienstscooter; Kegels.tsx tekent hun kegel
             binnen `KEGEL_TOT` (25 m), kleur `kegelStand`; fluitje.ts: het fluitje (WebAudio via `uitgang`, `fluitMoment` in agenten.ts).
             Achtervolging: `stapAgent` met `beweeg` (gevels + verkeer) en `traag` (drukte, verkeer) uit agentenSpel.ts; `laatst` = laatst gezien,
             `koers` (via de monding van een zijstraat).
             Aanhouding (stap 4): aanhouding.ts (puur: reden, `envelopPrijs`, Bảo wacht/gemist, scooter op het bureau), aanhoudingSpel.ts
             (`neemInBeslag`, `stapAanhouding` elk beeld, `AGENT_KNOPEN`), `houdAan` in agentenSpel.ts; ink/agent.ink; Ink-functies
             `aanhouding()`/`boete()`/`inbeslag()` (Wereld); `game.aanhouding`, `game.overtreding`; personage `officer` (silhouet).
             Controlepost (stap 5): missiestap `post: { plek }`, `lading: true`, `bij.aangehouden`; rol `controle`, `controlePosten`, `postStopt`
             (agenten.ts); `zetControlepost`/`haalControlepostWeg`/`volgStap` (agentenSpel.ts, `npc.controle`); `game.lading` = dozen op de scooter.
             crowds.ts + Crowds.tsx (eters, schakers, kraamklanten uit de stoepindeling; volgen drukte.eters)
             Grenzen: 60 scooters, 80 lopers (eigenaars meegeteld); onder 30 fps daalt `game.stats.schaal`
  game/weather.ts  weer als reeks (droog, bewolkt, bui, nadrogen): plan per speldag, `game.weer` per minuut
  game/meters.ts  de meters (hoofdstuk 9, uit de verhaalbijbel): Th, Tí, Bu, OG, NG, Ag, Geld (munten), Rep
             + testmeter; enige lijst voor spel, Ink (`meter`/`verschuif`, story.ts), controle (stap ≤ 3)
             en testpaneel; begrenzing (Th ≤ 7, Geld ≥ 0), `geldTekst` (1 munt = 500.000 ₫), `leesMeters` (save).
             Binnen de maand ruw (mag buiten de schaal), `waarde` = begrensd; de afsluiting begrenst.
  game/maand.ts  maandregels (puur, volgorde van de metersimulator): `betaalEnvelop`, `maandAfsluiting`,
             `eindeOverzicht`/`bereikbareEindes` (+ hefboom, wat per einde ontbreekt); maand.test.ts speelt de balanstest na (balanstest.json).
             maandSpel.ts: `game.maandStand` (klussen, sporen, betrapt, log); Ink `klus()`/`spoor()`;
             `naKlok` sluit de maand af na de laatste speldag (Game.tsx); testpaneel: Maandregels.
             `game.maandWissel` telt overgangen: ui/MaandScherm.tsx (zwart, *Tháng Sáu* / June, 2 s, klok stil).
             ui/Geld.tsx: Geld in đồng in de Hud, telt in 0,5 s. dialoog.ts `verhaalStand`/`laadVerhaal`: Inks
             stand gaat mee in de save (anders telt een scène na herladen opnieuw).
  game/steal.ts  scooter pakken/achterlaten; `game.scooter` is wat Đức berijdt, `game.eigen` zijn eigen
             scooter zolang hij op een gestolen rijdt (`game.gestolen` = index in het verkeer); `repStraat`:
             scooter nemen of iemand omverrijden kost Rep −1, hooguit één keer per speldag
  world/collision.ts  cirkels tegen gevels/obstakels (gedraaide dozen) en trage zones
  player/    input.ts (joystick, knoppen, toetsen), Duc.tsx, HornRing.tsx
  dialog/    Ink (hoofdstuk 7): inkCompile.ts (pure compiler-aanroep), inkPlugin.ts (Vite-plugin:
             `virtual:ink-story` = gecompileerde JSON van ink/, fout breekt de build), story.ts (runtime).
             Alleen de plugin en tests laden de compiler (`inkjs/full`); de app laadt enkel `inkjs`.
             reader.ts: de lezer (puur): `Gesprek` geeft stappen (regel/keuzes/einde); een regel is
             `Naam (uitdrukking): tekst` of regie; tags wacht, geluid, vers, vertaling, tijd; Ink-functies
             via `Wereld` (meter, verschuif, maand, dag, uur, weer, jubileum, gestolen; EXTERNAL in main.ink).
             personages.ts: wie mag spreken, uitdrukkingen (2.1), randlicht. story.ts: `spelWereld(game)`.
             dialoog.ts: het lopende gesprek (één verhaalstand), `startGesprek(knoop)`, `verder`, `kies`,
             `useDialoog`; leest één stap vooruit zodat keuzes meteen bij de laatste zin staan.
             ui/Dialoog.tsx: tekstvak (portret of silhouet, letter voor letter, keuzes, tijdsbalk:
             leeg = laatste keuze, de stilte) en vers in het midden. Portretten:
             public/portretten/<id>_<uitdrukking>.webp; ontbreekt het bestand, dan het silhouet.
             Tijdens een gesprek (Game.tsx): klok stil, Đức staat en kijkt naar de spreker, omgeving
             zachter via `omgevingBus` (game/horn.ts), camera kadert beide (`game.gesprekMet`).
             controle.ts + verhaal.test.ts: speelt elke knoop langs alle keuzepaden (twee werelden,
             ook een tweede bezoek); faalt bij meldingen, zin > 160 / keuze > 40 tekens, geen einde,
             onbekende meter, of een knoop die niemand start (`PERSOON_KNOOP`, `-> knoop`, of test_*).
ink/         Ink-bestanden: main.ink met INCLUDE per maand en per personage
  tafel/     Tafelbeeld (hoofdstuk 8): sets.ts (puur: set `tafel`, schikking, camera, stijl per wereld),
             tafel.ts (open/toon/zwart, overgang via zwart), Tafelbeeld.tsx (eigen scène + perspectief-
             camera; useFrame prioriteit 1 tekent de tafel óf de stad), ui/TafelLaag.tsx (vignet, zwart).
             handelingen.ts (puur: schenk/drink/envelop, duur, houding van handen en pot per tijdstip,
             `naHandeling`; `arm`: onderarm van een vaste schouder buiten beeld naar de pols, uitgerekt; drinken: `greepDelen` = hand om het kopje (handpalm opzij, 3 vingers om de buitenwand, duim onder de rand), getekend als één InstancedMesh, arm naar `greepPols` (`armIn`); test bemonstert hand en arm tegen het kopje; `tafelSpel.tempo`/`kijk` om een moment te bevriezen en te bekijken); tafel.ts houdt de wachtrij (`tafelSpel`, `doeHandeling`); klanken.ts:
             tijdelijke WebAudio-geluiden (schenken, tik, papier).
             Ink-tags (8.1): de lezer maakt van `# tafel: plek, gastheer` / `uit`, `# schenk`, `# drink`,
             `# envelop` `acties` op een regel (een regel met alleen tags = soort `stil`); `# voorwerp:` staat
             binnen de haken van een keuze (`Keuze.voorwerp`). dialoog.ts voert acties uit en wacht (`bezig`);
             Dialoog.tsx kiest bij een tik op het voorwerp (`tafelKeuze` in tafel.ts), Tafelbeeld laat het pulseren.
             theetekens.ts (puur): verhouding −2…+2 → vijf tekens; `verhoudingVan`: Bà Hạnh volgt OG, Bảo NG
             (`GASTHEER_METER`, 0–1 → −2 … 8–10 → +2), anderen `game.verhouding` (de scène); (kopje,
             schenken, thee, schaaltje, handen); `schenkRegel` past gevraagde handelingen aan de gastheer aan
             (doeHandeling), `handenGast`/`schaalPlek`/`lekkernij` voor het tafelbeeld. Testpaneel: schuif voor de meter van de gastheer.
             Proef-theemoment: ink/hanh.ink `hanh_thee` volgt op `hanh_praten` (kernmoment K2 uit de
             verhaalbijbel: de karaokevraag verschuift Ag/OG; tweede bezoek alleen thee, `VAR hanh_k2`). Tijdens een gesprek of aan
             tafel duwt het verkeer Đức niet weg (Game.tsx), zodat hij na de thee op dezelfde plek staat.
             Prestaties aan tafel: `game.stats.tafelFps`/`tafelLaagste` (testpaneel); aan tafel past de stad
             `stats.schaal` niet aan; kwaliteit laag = tafel zonder schaduw (en pixeldichtheid 1).
  missie/    Missiesjabloon (hoofdstuk 11). model.ts (puur): `MissieDef` (gegevensblok: soort, titel, venster,
             vanzelf, na, deadlineDag, begin, stappen ga/praat/tafel/begeleid/geef/volg/wacht met kijkers en
             `bij` = gebeurtenis → Ink-knoop, mislukt-knoop), `Missies` (stand per id, lopend, stap; één tegelijk),
             `maandBegin`, `bied`, `start`, `stapMissie` (Waarneming → verder/gelukt), `knoopBij`, `rond`,
             `deadline` (open missies mislukken), `controleer`, `knopenVan`, `leesMissies` (save). Verandert nooit meters.
             missies.ts: `MISSIES` (alle gegevensblokken; nu de proefmissie `proef`, ink/proef.ink). spel.ts: Ink-functies
             `bied`/`gelukt`/`mislukt`/`missie` (EXTERNAL in main.ink, via spelWereld; controle kent `MISSIE_IDS`),
             `missieGebeurtenis` (argwanend/gezien/kwijt/aangekomen/rusteloos/volgen → knoop uit `bij`), `stapMissies`
             (elk frame in Game.tsx; `neemKnoopUit` uit dialoog.ts rondt praatstappen af, de overdracht een geefstap),
             `game.missieRij` = knopen die wachten tot er geen gesprek loopt. Testpaneel: Missies.
             plekken.ts: `missiePlekken` (sleutelpanden, `stalletje`, `deur` van Lâm); opstelling.ts: `zetOp` zet de kijkers
             van een missie neer, `ruimOp` na afloop. spel.ts: `beginBij` (aangeboden missie start binnen GA_AFSTAND van
             haar beginpunt), `volgLampion` (`game.doel` met `missie: true` volgt de stap), `notitieRegel` + `noteer`
             (Ink-tag `# notitie:` → `game.notities`, ≤ 12). Notebook.tsx: tabbladen This month / Map (beginpunten).
             Mei: `bun_cha` (Bún chả en een envelop, ink/bun_cha.ink, vanzelf aangeboden, begint aan het hotel).
             plekken.ts: `hotel`, `bar` (Tạ Hiện), `bia` (Đinh Liệt), `buncha`; `deurBij`/`stoepBij`. opstelling.ts:
             `zetStap(id, stap, ctx)` bij elke nieuwe stap (Game.tsx): klanten `mee` (begeleid), aan tafel, Lâm, Tùng;
             de overdracht volgt `Missies.keuze` (Ink-tag `# keuze:` → `kies`): bia / binnen / toilet (afstanden en
             tijden bovenaan opstelling.ts). Klanten: `mee` (lopen achter Đức) en `onrustig` (aandacht stijgt ook dichtbij).
             `tempel_meer` (hoofdstuk 12, ink/tempel_meer.ink; aan het meer: plekken `meerhotel`, `brug`, `tempel`; Ingrid,
             Paul en Lotte als klanten; `rust: true` = verloopt na de deadline zonder mislukkingsknoop).
             `og_aflossing` (Cô Lan, ink/og.ink; K2 in hanh.ink biedt haar aan, `venster.dagen` vr/za-avond).
             Deadline: `naKlok` → `dagVoorbij` (spel.ts) zet mislukkingsknopen in de rij; na de laatste dag wacht de
             maandafsluiting (`game.maandWacht`) tot ze gespeeld zijn (`wachtendeMaand`, Game.tsx).
             Save: `missieSave`/`laadMissies` (spel.ts) via save.ts `missie`; een praatstap zet haar knoop weer in de rij.
  lot/       Lotsysteem (hoofdstuk 12). lot.ts (puur): Xin xăm `lot(meters, vraag)` (thanh/ti/huis → Th/Tí/Bu,
             banden ongunstig 0–3 / gemiddeld 4–5 / gunstig 6–10), Bói Kiều `kieuGroep(meters, laatsteKlus)`
             (rustig / onrust_og|ng / gevaar_og|ng), `stokje` (1–100, seed+maand+dag+vraag), `schudDuur` (1,5–3 s),
             `LotStand` = één vraag per speldag (`kanVragen`/`vraagNu`, `game.lot`, in de save via `leesLot`).
             Verandert nooit een meter. Testpaneel: Lot (ook: Speel Xin xăm / Speel Bói Kiều; `KIEU_PROEFSTANDEN` = knoppen per groep).
             Ink: EXTERNAL `lot(vraag)` en `kieu()` (Wereld, spelWereld); ink/xinxam.ink (tunnels `xinxam_thanh|ti|huis`,
             3 versjes per band, shuffle) en ink/kieu.ink (`kieu_vers` → `kieu_<groep>`, Vietnamees + `# vertaling`,
             na te kijken). Scènes roepen ze aan als tunnel (`-> xinxam_thanh ->`). controle.ts: tunnelknopen spelen via
             hun test_-knoop (`test_xinxam`, `test_kieu`); `controleerLot` speelt elke band en groep met 30 zaden en
             meldt minder dan 2 teksten of een Kiều-vers zonder vertaling.
             Tempelbeeld (12.4 stap 4): schudden.ts (puur: `nieuwSchudden`, `stapSchudden` wacht/schud/valt/nummer/klaar,
             loslaten = nieuwe poging, ratel versnelt), tafel/Tempelbeeld.tsx (set `tempel` in het tafelsysteem: altaar,
             wierook met rook, koker; `TEMPEL`/`TEMPEL_CAMERA`/`tempelStijl` in sets.ts), tafel.ts `openTempel`/`beginSchudden`/
             `tempelSpel` (vast, zaad = seed van de wereld; de val roept `vraagNu`). Ink: `# tempel: vraag`, `# schud` (tekst
             wacht tot het stokje viel), `# tempel: uit`. TafelLaag: knop Hold to shake, groot nummer; Dialoog: versje kleiner,
             nummer in grijs erboven. Klanken: `speelTempelKlank` (gong, ratel, val). Proef `test_tempel` (xinxam.ink).
             Tempelwachter (stap 5): personage `wachter` op `TEMPEL_WACHTER` (ngocSon.ts, alleen aan het meer), knoop
             `wachter_praten` (ink/tempel.ink); EXTERNAL `magLot()` = `kanVragen` (één vraag per speldag). Personen.tsx: `Figuur` met `KLEDING` per id.
  Ziekenhuis (hoofdstuk 13): het bedbeeld is set `bed` in het tafelsysteem (Ink `# bed: gang|raam`, `# bed: uit`; tafel.ts `openBed`,
             gastheer thanh). sets.ts: `BED`, `BED_CAMERA`, `bedStijl`, `tlNiveau`/`hoestIn` (seedbaar); tafel/Bedbeeld.tsx: brancard, Thanh,
             nachtkastje (kom, boek), infuus, gang of raam; klanken.ts `startZiekenhuisGeluid`/`speelHoest`. Ink: ink/ziekenhuis.ink (`test_bed`).
             Het bed als meter: bedtekens.ts (puur, Th → 5 standen: ligplek, houding, infuus, kom, handen); `# bed: th` = ook de plek
             volgt Th; tafel.ts `bedTekensNu`; sets.ts `LIG`, `RAND_Z`, `bedCamera`; Bedbeeld.tsx `poseVan` (houdingen met de hand gezet).
             Aan het bed: bedhandelingen.ts (puur: boek tas/kastje/bij/open/dicht, lezer, arts, envelop); tafel.ts `bedSpel` (wachtrij,
             `th` = Th bij het openen), Ink `# boek: tas|geef|open[, duc]|dicht`, `# arts`, `# arts: weg`, `# envelop: arts`; EXTERNAL
             `envelop()` = `envelopBezoek` (maandSpel.ts). Personage `arts` (Doctor).
             Het bezoek als missie: `zh_mei` (soort `ziekenhuis`, `verplicht`: geen mislukt, geen deadline); spel.ts `kanBezoeken`/`bezoekNu`
             (Notebook: *Visit Ba* op de laatste dag), `bezoekVanzelf` (naKlok na de laatste dag), `naBezoek` → slapen → maandafsluiting.
             *De eerste envelop*: ink/ziekenhuis.ink `zh_mei` (`VAR opening_fooi` = plek gang/raam, `VAR thanh_leugens`); dialoog.ts
             `inkVar`/`zetInkVar` (testpaneel); controle.ts `Variant.vars` zet Ink-variabelen per wereld; zhmei.test.ts.
  Opslaan (hoofdstuk 14): game/save.ts versie 2: slots `spel`, `maand:<n>` (maandbegin, `bewaarMaandbegin` na het maandscherm),
             `sprong`, `kapot` (onleesbaar: nooit weg); `omzetten` (oude versies), `leesSave`, `herstelMaandbegin` (+ herladen, `stopBewaren`).
             ui/Titel.tsx: titelscherm (`game.titel`, `moetPauzeren`), Continue / New game / kapotte save; `nieuwSpel`, `herlaad('nieuw'|'verder')`
             (sessionStorage: na herladen meteen spelen, bij nieuw het kaartje *May 2010.*); `ladenUitkomst` in save.ts.
             Notebook-tabblad Menu (`MenuBlad`: Graphics, Sound, Restart month, Title screen); core/volume.ts + horn.ts `uitgang` (alle
             klanken via één versterker, nooit rechtstreeks naar `destination`); ui/Bewaard.tsx (*Saved*, `game.bewaardTeken`).
             Sprongmenu: game/sprong.ts (puur: `PROFIELEN`, `routeStand`, `sprongPunten`, `zetSprong`), game/sprongModus.ts (sessionStorage:
             `doeSprong`/`neemSprongVerzoek`/`inSprong`/`verlaatSprong`; Game.tsx past het verzoek toe, slot `sprong`), ui/SprongMenu.tsx (+ `SprongLabel`).
  opening/   De opening (hoofdstuk 15, Scène 1): opening.ts (puur: `BEATS` = zes beats met plek, maand, uur, Ink-knoop;
             `OpeningVars`, `eindStand` = meters van mei: Th +1 fooi, Rep −1 weglopen), openingModus.ts (stand op het toestel,
             in een sprong in de sessie; elke beat = herladen naar haar plek; `beatAf`, `hervatOpening`, `springNaarOpening`,
             `neemOpeningEinde` → Game.tsx schrijft donderdag 7:00). ui/Opening.tsx: zwart, knoop, zwart (kaartje), door.
             Beats: koud.ts + Menigte.tsx (0), ochtend.ts + omkoop.ts/Omkoop.tsx (1, 2), meerbeat.ts (3), slot.ts (5: slotbeeld in de regen);
             regie.ts (`# regie: <id>_<wat>` laat iemand lopen; `telefoon`, `fooi`, `slot`). Beat 4 = bedbeeld met `# arts: middleman`;
             beat 5 = tafelplek `kantoor` (sets.ts `KANTOOR`, eigen camera en stijl; `# envelop: bao` / `# envelop: tas`).
             Tijdens de opening: niet laden/bewaren, klok stil, geen missies. ink/opening.ink.
  ui/        TestPanel.tsx, Joystick.tsx, Controls.tsx, Overlay.tsx, useGameValue.ts
             portret/: getekende portretten voor het tekstvak (2.1): portretten.ts (puur: `UITERLIJK` per personage, `UITDRUKKINGEN`
             = de drie uit 2.1, `GEWOON` voor de rest, `ZONDER_GEZICHT` = arts, middleman, onbekend), Tekening.tsx (SVG uit vormen,
             palet, randlicht; `SilhouetBuste`). Dialoog.tsx: webp als het bestaat, anders de tekening.
```

**Spellus.** `Game.tsx` doet per frame: invoer → op/afstappen → lopen of rijden →
voetgangers → doorkijk-uniforms. Tekencomponenten lezen `game` en `npc` in hun eigen
`useFrame`; de camera ook. Geen React-state per frame; UI leest via `useGameValue`.
**Botsingen** zonder fysica-bibliotheek: alles is een cirkel tegen `Colliders`.
**Afstelwaarden** nooit hard coderen in sim/camera: lees ze uit `tuning`.
Generatoren zijn **pure functies**. `generateLayout` hangt alleen af van de seed (vorm);
`buildParts` past dag/nacht en jubileum toe zonder de vorm te veranderen: alle trekkingen
gebeuren altijd, de instellingen bepalen alleen hoe ze gebruikt worden.

**Opengewerkt diorama.** De camera kijkt vanuit het zuiden; gebouwen aan de zuidkant zouden de
straat bedekken. `cutaway.ts` laat elk gebouwfragment ten zuiden van de straatas weg waarvan de
kijkstraal ten noorden van de zuidrand van de straatstrook op de grond valt (ook nodig in smalle
steegjes, waar hoge zuidpanden anders de noordgevels bedekken). Onderdelen met `cut: true` in `PART_STYLE` doen hieraan mee.
Bij meerdere straten moet `setCutStreet` per straat (of per zone) uitgebreid worden.

## Regels
1. **Geen texturen, geen sprites, geen afbeeldingen.** Alles is doos, cilinder, bol of capsule
   met een effen kleur (1.2).
2. **Alleen kleuren uit `src/core/palette.ts`** (tabel 1.3). Geen losse hexcodes in componenten.
   Variatie per pand mag alleen door licht te mengen tussen paletkleuren.
3. **Determinisme:** alle willekeur loopt via `createRng(seed)` uit `src/core/rng.ts`. Nooit
   `Math.random()` in de wereld. Dezelfde seed geeft exact dezelfde straat; een test bewaakt dat.
4. **InstancedMesh voor alles wat herhaald wordt** (gevels, balkons, airco's, scooters, krukjes…).
   Eén draw call per soort onderdeel, niet per pand.
5. **Schaal:** 1 eenheid = 1 meter. x = oost, −z = noord, y = omhoog. Het noorden blijft boven;
   de camera draait nooit.
6. **Sleutelpanden** worden niet gegenereerd maar staan in `src/world/keyBuildings.ts`. De
   generator laat hun perceel vrij.
7. **Knoppen voor later** bestaan vanaf het begin: jubileumniveau (0–5), jaar, dag/nacht.
8. **Vermelding "© OpenStreetMap-bijdragers"** staat altijd in beeld zolang OSM-data getoond wordt.
9. Waarden met "voorstel" in het document staan als benoemde constante bovenaan het bestand,
   zodat ze in de stijltest makkelijk bij te stellen zijn.
10. Werk in kleine stappen; na elke stap `npm test` en `npm run build`, dan pushen (publiceert).
11. Taal: code en identifiers mogen Engels of Nederlands zijn; tekst in het spel is Engels
    (beslissing 9 dec. 2026), behalve de verplichte OSM-vermelding en testtekst.

## Publiceren
Elke push naar `main` of `claude/**` draait `.github/workflows/pages.yml`: tests, build, en
uitrol naar https://thomaskumps.github.io/Top-Down-Hanoi/. De omgeving `github-pages` moet die
branches toelaten (Settings → Environments → github-pages → Deployment branches).

## Commando's
- `npm run dev` – lokale server
- `npm test` – tests (o.a. determinisme van de straat)
- `npm run build` – typecheck + productiebuild naar `dist/`
