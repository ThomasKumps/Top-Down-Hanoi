# GTA Hanoi – Stijl- en gamedesigndocument (top-down 2D)

Dec 8, 2026 · @Thomas

Dit document beschrijft hoe GTA Hanoi eruitziet, klinkt en speelt als top-down 2D-spel in React met three.js. Het verhaal staat in de verhaalbijbel; dit document verwijst ernaar en herhaalt het niet. De modules worden in de volgorde van de mijlpalen uitgewerkt, zodat elk hoofdstuk meteen als bouwopdracht voor Claude Code kan dienen.

## 0. Spelerservaring

GTA Hanoi speelt als zes maanden van dezelfde cyclus: Đức werkt overdag als gids en 's nachts als fixer, betaalt het ziekenhuis, en ziet de meters verschuiven tot de eindkeuze in oktober.

Kernlus (één maand, zes keer herhaald): Kernmissie met theemoment (verplicht) → Vrije klussen (factieklussen en toeristenklus) → Ziekenhuisbezoek (envelop betalen, vers uit Kiều) → Maandafsluiting (meters verschuiven, Thanh −1) → volgende maand (mei tot oktober). Na oktober: eindkeuze bij Chính.

De volgorde binnen de vrije klussen kiest de speler zelf. Beide factieklussen in één maand doen verhoogt de argwaan (zie het tabblad Missies in de verhaalbijbel).

**Vier pijlers.** Elke module in dit document moet minstens één pijler dienen. Dient ze er geen, dan schrappen we ze.

1. **Twee lagen tegelijk.** Elke missie heeft een zichtbare gidslaag en een verborgen fixerlaag. De speler voelt altijd dat hij iets verbergt.
2. **Niets is gratis.** Elke keuze verschuift een meter. Er is nooit game over, wel altijd een prijs.
3. **Kijken in plaats van uitleggen.** De meters blijven verborgen, behalve Geld. De speler leest de stand af aan thee, Xin xăm en de verzen uit Kiều.
4. **De stad is de klok.** Regen, jubileumversiering, Đứcs vuiler wordende windbreaker en Thanhs verval tonen dat de tijd dringt.

**Speelritme (aanname):** één onderdeel duurt 4 tot 15 minuten, zodat het spel ook in korte sessies op een telefoon werkt.

## 1. Stijlbijbel

De stijl heet **neondiorama**: een miniatuur van de Oude Wijk in effen kleuren, schuin van bovenaf gezien, waarin licht en regen het werk doen. Er zijn geen texturen en geen getekende sprites. Alles wat je in de wereld ziet, maakt de code. Waarden met "voorstel" worden in de stijltest bijgesteld.

### 1.1 Camera en schaal

- **Wereldcamera:** orthografisch, 55° gekanteld (beslist na de stijltest), zodat je naast de daken ook de gevels ziet. De camera draait niet mee: het noorden blijft boven, zoals op een echte kaart van de Oude Wijk.
- **Zichtveld:** 30 meter straat in de breedte op een telefoon in liggende stand; op de scooter zoomt het beeld uit tot 40 meter (beslist na de stijltest).
- **Tafelbeeld:** een aparte camera met perspectief, dicht op een tafel of bed, met wazige randen. Wordt gebruikt bij theemomenten, ziekenhuisbezoeken en slotbeelden.
- **Schaal:** 1 eenheid is 1 meter. Een buishuis is 3 tot 5 m breed, 15 tot 30 m diep en 3 tot 5 verdiepingen hoog van elk 3 m. Een steeg is 1,5 tot 3 m breed, een straat 6 tot 10 m.

### 1.2 Vormtaal

- Elke vorm is terug te brengen tot een doos, cilinder, bol of capsule. Effen vlakken, licht afgeronde randen, geen texturen.
- **Detail door herhaling:** balkons, rolluiken, airco's, draadkluwens, uithangborden en plastic krukjes zijn kleine vormen in grote aantallen. Daardoor voelt een straat vol zonder dat iets getekend is.
- **Borden zonder tekst:** uithangborden zijn gekleurde vlakken met abstracte blokjes. Alleen sleutelplekken (de karaokebar, de zilverwinkel, het ziekenhuis) en de jubileumspandoeken (6.1) krijgen leesbare tekst.
- **Contour:** personages en alles waarmee je iets kunt doen, krijgen een dunne donkere rand. Zo vallen ze op tussen de drukte.

### 1.3 Kleuren

De stad zelf is gedempt; de kleurwerelden uit het tabblad Locaties van de verhaalbijbel geven elke factie haar eigen gebied. **Regel:** de accentkleur van een wereld verschijnt alleen waar die factie invloed heeft. Zo leest de speler zonder uitleg bij wie hij binnenstapt.

| Wereld | Hoofdkleur | Accent | Basis | Licht |
| --- | --- | --- | --- | --- |
| Stad (neutraal) | Pleisteroker #C9A66B | Verbleekt groen #8FA88A | Nachtasfalt #1C1F26 | Daglicht of straatlantaarns |
| Familie | Bia hơi-geel #E8B33A | Verbleekt blauw #7393A7 | Roest #9C4F2E | Een kaal peertje, warm en zwak |
| Oude garde | Zilver #C3C7CC | Wierookrood #9E2A2B | Donker hout #3A2417 | Kaarslicht en altaargloed |
| Nieuw geld | Neonroze #FF3EA5 | Tl-wit #E6F2EE | Olijfgroen #5A6B3B | Koude tl en karaokeneon |
| Ziekenhuiscircuit | Tl-groen #B5D3A0 | Gelig wit #ECE4C6 | Beton #85857F | Flikkerende tl-buizen |
| Westerlingen | Koloniaal wit #F3EEE2 | Messing #B5893C | Palmgroen #3F7A4E | Zacht, gefilterd |
| Macht (Chính) | Lotusroze #E9A6B8 | Goud #C9A23F | Zwart lak #151013 | Koel en egaal |
| Jubileum | Rood #DA251D | Geel #FFCD00 | – | Lampjes en vuurwerk |

De kleurcodes zijn bevestigd na de stijltest (beslist op 9 december 2026).

### 1.4 Licht en weer

- **Dag:** hard licht, korte schaduwen, stof in de lucht. **Nacht:** de lichtbronnen uit de tabel nemen het over, en neon kleurt de natte straat.
- **Regen van mei tot september:** vallende druppels, plassen die het neon weerspiegelen en scooterrijders in poncho's. De sterkte volgt de verhaalbijbel: licht in mei, het zwaarst in juli. Oktober is droog.
- **Jubileumversiering als klok:** in mei hangt er één vlag per straat, in oktober is de hele wijk rood en geel. Het aantal groeit elke maand.
- **Nabewerking:** een gloed rond neon en lichten, en licht donkere randen in het beeld. Op een trage telefoon gaat dat uit.

### 1.5 Jaarfilters voor de flashbacks

De flashbacks gebruiken dezelfde kaart met een filter per jaar. Kleurtinten zijn een voorstel; de details over voertuigen zijn een inschatting en moeten nog nagekeken worden.

| Jaar | Kleurtint | Neon | Op straat | Herkenningsteken |
| --- | --- | --- | --- | --- |
| 1993 | Warm sepia | Bijna geen | Fietsen, cyclo's, Honda Cubs | Stempels en dossiers op Thanhs bureau |
| 1997 | Verbleekt geelgroen | Eerste reclameborden | Meer Cubs | Een restaurant vol bouwmannen |
| 2001 | Koeler, iets blauwer | Meer neon | De eerste goedkope scooters | De zilverwinkel van Bà Hạnh, jonger |
| 2003 | Grijsblauw, regen | Zoals 2001 | Rustiger, nacht | De Rode Rivier en de Long Biên-brug |

### 1.6 Personages

Personages herken je aan **silhouet en kleur**, niet aan een gezicht. Elk personage is opgebouwd uit een capsule als lichaam, een bol als hoofd en enkele accessoires (helm, tas, hoed). Volwassenen zijn 1,6 tot 1,75 m, kinderen in de flashbacks kleiner. Kleding en kenmerken hieronder zijn een voorstel.

| Personage | Silhouet en kleding | Herkenningsteken |
| --- | --- | --- |
| Đức | Te grote donkerblauwe windbreaker, jeans, sneakers | Helm met stickers, canvas tas; de jas wordt elke maand vuiler |
| Thanh | Mager, blauw-wit gestreepte ziekenhuispyjama | Ligt of zit altijd; in flashbacks een wit hemd en een aktetas |
| Tí | Jonger en smaller dan Đức | Gezien in de cel en als kind in de flashbacks |
| Bà Hạnh | Donkerbruine áo bà ba, haar in een knot | Zilveren armband en poetsdoek |
| Kapitein Bảo | Olijfgroen uniform met pet; in burger een grijs hemd | De thermos |
| Ông Chính | Donker pak, wit hemd | Zit altijd, staat nooit op |
| Delacroix | Wit linnen pak | Panamahoed, porseleinen kopje |
| Lâm | Glanzend zwart hemd | Gouden ketting, staat bij de achterdeur |
| Tùng | Wit hemd, brommer | Staat altijd aan de overkant van de straat |
| Danny | Generiek voetbalshirt, korte broek, grote rugzak | Rood verbrand, altijd een flesje bier |

Toeristen en buurtbewoners maakt een generator: willekeurige lengte, kleding uit een palet per groep, met of zonder helm of rugzak.

**Bewegingen in code:** lopen, rijden, zitten, schenken, buigen en wijzen. Meer lichaamstaal is niet nodig, want de emotie zit in het tafelbeeld en de tekst.

### 1.7 Leesbaarheid

- De speler staat altijd in het midden van het beeld en heeft een iets dikkere contour.
- Alles waarmee je iets kunt doen, krijgt een zacht pulserende contour. Het missiedoel krijgt een klein lampionsymbool erboven.
- Zichtkegels (wie ziet wat) zijn zichtbaar als een zachte lichtvlek op de grond, omdat de speler ze nodig heeft om te spelen.
- Belangrijke personages tonen hun naam als je dichtbij komt.

### 1.8 Interface

- **Lettertype:** Be Vietnam Pro, voor alle tekst, met volledige Vietnamese tekens.
- **Op het scherm:** alleen Geld (zoals vastgelegd in de GDD), de maand en een icoon voor dag of nacht. Alle andere meters blijven verborgen.
- **Dialoog:** een tekstvak onderaan met links een portret (zie hoofdstuk 2), regieregels in cursief en 2 tot 3 keuzes als grote knoppen voor de duim.
- **Bediening:** een virtuele joystick links en een actieknop rechts op de telefoon; toetsen op de computer.

### 1.9 Geluid

Er zijn geen stemmen. Het geluid heeft drie lagen.

1. **Omgeving per plek:** regen op zeil, claxons en brommers, het geroezemoes van de nachtmarkt, karaoke gedempt door een muur, het zoemen van tl-buizen in het ziekenhuis, een gong bij de tempel.
2. **Muziek per wereld (voorstel):** de familie bijna stil, de oude garde traditionele snaren (đàn bầu), nieuw geld Vietnamese karaokepop, de macht enkel het zoemen van de airco.
3. **Handelingen:** een kopje dat op tafel tikt, schenken, de bamboestokjes van Xin xăm, een envelop die over tafel schuift.

**Stilte is een instrument.** Tijdens theemomenten valt de omgeving bijna weg, zodat elk tikje van een kopje telt.

## 2. Wie maakt wat

De code maakt de wereld, Gemini maakt alleen wat de code niet goed kan en wat nodig is om het verhaal te vertellen: gezichten en geluid. Alle tekst staat in Ink.

| Maker | Wat | Waarom daar |
| --- | --- | --- |
| Claude Code | Kaart, gevels, voertuigen, personages, rekwisieten, licht, regen, interface, alle spelregels | Herhaling en variatie zijn goedkoop in code, en alles blijft in één stijl |
| Gemini (beeld) | Ongeveer 24 portretten: 8 personages × 3 uitdrukkingen | Emotie zonder gezicht is het grootste risico (haalbaarheidsstudie, punt 2) |
| Gemini (geluid) | Omgevingsgeluid, enkele geluidseffecten, muziekfragmenten per wereld | Geen geluidsbibliotheek nodig, en het klinkt eigen |
| Ink (jij en Claude) | Alle dialogen, keuzes, regieregels en verzen | Tekst los van de code, zodat schrijven en bouwen niet in elkaars weg zitten |

### 2.1 Portretten

Schrijf de prompts in het Engels; beeldmodellen volgen dat het nauwkeurigst. Werkwijze voor een vaste stijl:

1. Maak eerst het **neutrale** portret van een personage.
2. Gebruik dat als referentiebeeld voor de twee andere uitdrukkingen, met de vraag om alleen de uitdrukking te veranderen.
3. Laat alle portretten in hetzelfde gesprek maken en bewaar de stijlregel bovenaan elke prompt.

**Stijlregel (altijd bovenaan):**

```text
Stylized bust portrait for a narrative video game set in Hanoi, Vietnam, in 2010. Flat illustrated style with simple shapes and a limited palette, soft cel shading with at most three tones per surface, minimal fabric folds, no brush strokes, no outlines on the face, no texture noise. Fixed framing for every character: head and shoulders, the head filling the upper half of the image, three-quarter view, hands out of frame unless the expression needs them, plain dark background (#1C1F26). A thin rim light in the accent colour given below. No text, no logos, no real emblems or insignia (badges must be fictional and generic), no watermark. Square 1:1. Consistent style across a set of characters.
```

**Per personage (voeg toe na de stijlregel):**

| Personage | Beschrijving (Engels) | Drie uitdrukkingen | Randlicht |
| --- | --- | --- | --- |
| Đức | Vietnamese man, about 25, lean, short messy black hair, oversized dark-blue nylon windbreaker, canvas strap across the chest | neutral and alert · charming tour-guide smile · guilty, avoiding eye contact | #7393A7 |
| Thanh | Vietnamese man, about 58, thin, tired yellowish skin, grey stubble, blue-and-white striped hospital pyjamas, old book in hand | calm, a former official · a tired, loving look · ashamed, eyes closed | #B5D3A0 |
| Bà Hạnh | Vietnamese woman, mid-sixties, clearly elderly, grey streaks in her hair, hair in a tight bun, dark brown áo bà ba blouse with a round collarless neckline, silver bracelet | polishing silver, not looking up · a polite, cold smile · looking straight at the viewer, hard | #9E2A2B |
| Kapitein Bảo | Vietnamese police captain, about 45, olive-green uniform and cap, heavy-lidded eyes | bored · friendly, fake · cold threat | #5A6B3B |
| Ông Chính | Vietnamese official, about 60, dark suit, white shirt, neatly combed grey hair | composed · a generous, fatherly smile · empty, calculating | #C9A23F |
| Delacroix | French man, about 60, white linen suit, panama hat | charming · amused · dismissive | #B5893C |
| Lâm | Vietnamese man, about 35, shiny black shirt, gold chain, slicked hair | smooth · counting money, pleased · irritated | #FF3EA5 |
| Danny | British man, about 24, sunburnt, generic football shirt with no club logo, backpack straps | excited · drunk and happy · scared | #E6F2EE |

**Voorbeeld van een volledige prompt:** de stijlregel, gevolgd door: *"Character: Vietnamese woman, mid-sixties, clearly elderly, grey streaks in her hair, hair in a tight bun, dark brown áo bà ba blouse with a round collarless neckline, silver bracelet. Expression: polishing silver, not looking up. Rim light colour: #9E2A2B."*

**Test van 8 december 2026** (Đức neutraal en schuldig, Bà Hạnh neutraal): de stijl, de effen achtergrond en het randlicht zijn consistent, en een andere uitdrukking via het referentiebeeld werkt goed. Bijgestuurd na de test: een vaste kadrering voor elk personage, minder detail in kleding en huid, en de leeftijd van Bà Hạnh explicieter.

**Beslist:** het poetsende portret van Bà Hạnh blijft als enige uitzondering op de vaste kadrering, omdat de handen daar de uitdrukking zijn. Đức mag jonger ogen dan 25.

**Tweede test (8 december 2026, Đức, Bà Hạnh, Bảo):** de stijl is vastgelegd. Kadrering, detail en randlicht zijn nu gelijk over de set. Twee nieuwe regels:

- **Eén vast referentieportret per personage.** Een nieuw gesprek maakt een ander gezicht. Het goedgekeurde neutrale portret wordt daarom bij elke volgende uitdrukking als referentiebeeld meegegeven, ook voor de poetsende versie van Bà Hạnh.
- **Geen echte emblemen.** Uniformen krijgen een verzonnen, algemeen embleem, zodat het spel geen echte instelling afbeeldt.

**Getekende portretten (13 dec. 2026, op vraag van Thomas).** Zolang de Gemini-portretten er niet zijn, tekent het spel ze zelf, volgens dezelfde stijlregel en de beschrijvingen hierboven en in de verhaalbijbel (`src/ui/portret/`): borstbeeld, driekwart naar rechts (naar de tekst), het hoofd in de bovenste helft, effen donkere achtergrond, vlakke kleuren met een licht- en een schaduwtoon, geen lijnen rond het gezicht, een dun randlicht in de kleur uit de tabel. Alles is vorm en kleur uit het palet; geen afbeeldingsbestanden. De acht hoofdpersonages hebben hun drie uitdrukkingen (ogen, wenkbrauwen, mond, het hoofd voorover of achterover; Bà Hạnh poetst zilver met de handen in beeld, Lâm telt geld, Thanh houdt zijn boek vast). Wie verder spreekt, krijgt één portret in zijn eigen kleren (Tí, Tùng, Mark, Jodie, Cô Lan, Khoa, de tempelwachter, Ingrid, Paul, Lotte en de naamloze rollen). De arts, de tussenpersoon (tot juni) en de stem aan de telefoon houden bewust een silhouet, nu als borstbeeld. Een webp-portret in `public/portretten/` gaat altijd voor op de tekening.

**Groter en uitgesprokener (13 dec. 2026, op vraag van Thomas).** Het hoofd vult nu ongeveer driekwart van het vak (hoofd en lijf hebben elk een eigen schaal, `KADER` in Tekening.tsx), zodat het hoofd niet meer alleen de bovenste helft vult. De uitdrukkingen zijn sterker: dikkere, verder verschoven wenkbrauwen met fronsrimpels of zorgplooien, een hard samengeknepen blik (ook het onderste ooglid), wallen bij schuld en schaamte, lachplooien, grotere monden (ook opeengeklemde tanden bij Lâm) en het hoofd verder voorover of achterover. De kleren zijn uitgesprokener: Bảo in een verzonnen uniform met rode kraagspiegels, gouden schouderstukken met sterren, gouden knopen, een lintjesbalk en een hoge pet met rode band en een verzonnen embleem (gouden vleugels rond een schild; 2.1: geen echte emblemen); Đức met biezen op zijn jack en de gesp van zijn tas; Thanh in brede strepen met biezen en een borstzakje; Bà Hạnh met knoopsluiting en zilveren oorbellen; Chính met rode das en een verzonnen speldje; Delacroix met een roze halsdoek en pochet; Lâm met een gouden opdruk en een zware ketting; Danny in een rood shirt met witte banen, clubwapen en sponsorvlak.

### 2.2 Geluid

Alleen de geluiden die een scène dragen. De rest (stappen, claxons, kliks) kan later.

```text
1. Ambient loop, 60 seconds: a narrow street in Hanoi's Old Quarter at night during monsoon rain. Rain on plastic awnings, distant scooter horns, water dripping, a muffled karaoke song behind a wall. No speech, seamless loop.
2. Ambient loop, 60 seconds: an overcrowded Vietnamese state hospital corridor at night. Humming and flickering fluorescent lights, a distant cough, a gas stove hissing, rain against windows. No clear speech, seamless loop.
3. Sound effects: Vietnamese green tea poured from a small clay teapot into a tiny porcelain cup, then the cup set down on a wooden table. Close, quiet, no music.
4. Sound effect: a bamboo cylinder of numbered fortune sticks shaken in a temple until one stick falls on a stone floor.
5. Music, 90 seconds, loopable: slow, sparse melody on a Vietnamese đàn bầu monochord over soft low drones, melancholic and dignified. No vocals.
```

## Hoofdstukken en volgorde

De modules worden uitgeschreven in de volgorde waarin ze gebouwd worden. Een hoofdstuk gaat pas naar Claude Code als het op "Goedgekeurd" staat.

| Nr | Hoofdstuk | Mijlpaal | Pijlers | Status |
| --- | --- | --- | --- | --- |
| 0 | Spelerservaring | – | alle | Goedgekeurd |
| 1 | Stijlbijbel | – | alle | Goedgekeurd |
| 2 | Wie maakt wat | – | 3 | Goedgekeurd |
| 3 | Kaart en gevelgenerator | 1. Stijltest | 4 | Goedgekeurd |
| 4 | Scooter en camera | 1. Stijltest | 4 | Goedgekeurd |
| 5 | Verkeer en drukte | 1. Stijltest | 4 | Goedgekeurd |
| 6 | Regen, licht en jubileumversiering | 1. Stijltest | 4 | Goedgekeurd |
| 7 | Dialoog en Ink | 2. Tafelbeeld | 2, 3 | Goedgekeurd |
| 8 | Tafelbeeld en theeritueel | 2. Tafelbeeld | 3 | Goedgekeurd |
| 9 | Meters en maandregels | 2. Tafelbeeld | 2 | Goedgekeurd |
| 10 | Zichtkegel en aandachtsmeter | 3. Missietest | 1 | Goedgekeurd |
| 11 | Missiesjabloon | 3. Missietest | 1, 2 | Goedgekeurd |
| 12 | Lotsysteem: Xin xăm en Bói Kiều | 4. Maand mei | 3 | Goedgekeurd |
| 13 | Ziekenhuisbezoek | 4. Maand mei | 2, 3 | Goedgekeurd |
| 14 | Opslaan, menu's en sprongmenu | 4. Maand mei | – | Goedgekeurd |
| 15 | De opening (Scène 1) | 4. Maand mei | 2, 3 | Gebouwd (12 dec. 2026) |
| 16 | Agenten op straat | Tussen 4 en 5 | 2, 4 | Gebouwd (13 dec. 2026) |
| 17 | Juni: Het lege bed en de koerier | 5. Maand juni | 1, 2, 3 | Goedgekeurd |

**Vast sjabloon per module:** doel en pijler · ontwerp (hoe het speelt) · stijl (hoe het eruitziet en klinkt) · klaar als (wat je op je telefoon moet kunnen zien of doen) · bouwopdracht voor Claude Code.

**Inschatting stijltest (hoofdstukken 3 tot 6):** 25 tot 35 uur werk, door de toevoeging van de klok, het spoorsteegje en de trein. Dit is een inschatting, geen meting.

## 3. Kaart en gevelgenerator

**Doel:** een herkenbare Oude Wijk zonder getekend beeld, opgebouwd uit echte straten en gevels die de code zelf maakt. **Pijler:** 4, de stad is de klok. **Mijlpaal:** 1, stijltest, met alleen Hàng Bạc.

### 3.1 Ontwerp

**Afbakening.** De volledige kaart bevat alleen de straten waar missies spelen: Hàng Bạc (zilverwinkel), Hàng Buồm (karaokebar), Tạ Hiện (barstraat), Hàng Mã (lampionnen), de route naar de markt van Đồng Xuân, het spoorsteegje bij de kruising van Phùng Hưng en Trần Phú (het familiehuis), en de noordoever van het Hoàn Kiếm-meer met de rode brug. Het ziekenhuis, het politiekantoor en het kantoor van Chính liggen buiten de wijk en zijn aparte scènes.

**Stratenplan uit echte data.** Het tracé van de straten komt uit OpenStreetMap, vereenvoudigd tot lijnen met een breedte. Dat is gratis, maar vraagt een vermelding in het spel ("© OpenStreetMap-bijdragers"). Zo klopt de ligging zonder dat iemand een kaart tekent.

**Percelen en gevels.** Langs elke straat verdeelt de generator de rand in percelen. Per perceel kiest hij met een vaste willekeursleutel (seed), zodat de straat bij elke start identiek is:

| Onderdeel | Regel (voorstel) |
| --- | --- |
| Breedte | 3 tot 5 m |
| Hoogte | 2 tot 5 verdiepingen van 3 m; soms een terugwijkende bovenste verdieping |
| Gelijkvloers | Open winkel, rolluik of eetstalletje; 's nachts gaan de meeste rolluiken dicht |
| Bovenverdiepingen | Kans op balkon, luiken, airco-units, planten, wasgoed |
| Kleur | Uit het stadspalet, licht gevarieerd per pand |
| Uithangbord | Een gekleurd vlak boven de winkel, soms een verticaal bord; 's nachts verlicht |
| Stoep | Geparkeerde scooters, plastic krukjes, kraampjes |
| Boven de straat | Draadkluwens tussen palen en gevels |

**Sleutelpanden.** De zilverwinkel, de karaokebar, het familiehuis en de bars in Tạ Hiện worden niet gegenereerd maar met de hand vastgelegd in een lijst met sleutelpanden. Ze vallen op door hun leesbare bord en hun kleurwereld.

**Het spoorsteegje (familiehuis).** Het familiehuis staat aan het spoor dat sinds 1902 door een smal woonsteegje loopt, vandaag bekend als Train Street. In 2010 is dat nog een rustig woonsteegje: wasgoed boven de rails, krukjes op het spoor, en een trein die enkele keren per dag op een armlengte van de huizen passeert. De café's en toeristen kwamen pas jaren later. De bia hơi van Thanh zet zijn krukjes dus letterlijk op de rails.

- **Treinmoment:** volgens een vast schema komt er een trein. Iedereen trekt krukjes en wasgoed binnen, ook Đức. Dat is een terugkerend beeld van thuis, en in achtervolgingen een obstakel dat de weg afsluit.
- **Stijl:** de trein bestaat uit eenvoudige blokken (locomotief en wagons) in verbleekt blauw en roest uit de kleurwereld van de familie, met een koplamp die 's nachts door het steegje schijnt.

**Invloed van facties.** Een apart bestand verdeelt de kaart in zones. In een zone verschijnt de accentkleur van die factie op borden, lampjes en rolluiken (zie de kleurregel in 1.3).

**Knoppen voor later.** De generator krijgt van bij de start drie instellingen, ook al worden ze pas later gebruikt: het jubileumniveau (0 tot 5, het aantal vlaggen en lampjes), het jaar (voor de flashbacks) en dag of nacht.

### 3.2 Stijl

Effen vlakken zonder texturen, licht afgeronde randen, en detail door herhaling (zie 1.2). Daken zijn plat of licht hellend, met watertanks en antennes. De straat is nachtasfalt; de stoep iets lichter. In de stijltest regent het niet; regen en licht komen in hoofdstuk 6.

### 3.3 Klaar als

Op je iPhone, in de browser:

- [ ] Je kunt Hàng Bạc van begin tot eind aflopen, en het voelt als een straat in de Oude Wijk.
- [ ] Na herladen ziet de straat er exact hetzelfde uit.
- [ ] In een testpaneel verander je de seed, het jubileumniveau en dag of nacht, en de straat past zich meteen aan.
- [ ] De zilverwinkel staat op een vaste plek en is herkenbaar tussen de gegenereerde panden.
- [ ] Het beeld loopt vlot, zonder haperen bij het lopen.
- [ ] De stoep is druk, met geparkeerde scooters, krukjes en kraampjes, en het beeld blijft vlot.

### 3.4 Bouwopdracht voor Claude Code

Claude Code kan dit document waarschijnlijk niet rechtstreeks openen. Exporteer het daarom als Markdown, zet het bestand in het project als docs/stijl-en-gdd.md, en plak dan deze opdracht.

```text
We bouwen de stijltest voor GTA Hanoi: een top-down 2D-spel in React met three.js. Lees eerst hoofdstuk 1 (Stijlbijbel) en hoofdstuk 3 (Kaart en gevelgenerator) van het stijl- en gamedesigndocument in docs/stijl-en-gdd.md.

Opdracht:
1. Zet een nieuw project op met Vite, React, TypeScript, @react-three/fiber en @react-three/drei. Maak een CLAUDE.md met de architectuur en de regels van dit project.
2. Publiceer automatisch via GitHub Pages, zodat ik elke versie op mijn iPhone in Safari kan openen.
3. Maak een orthografische camera zoals beschreven in 1.1 (ongeveer 55 graden gekanteld, noorden boven, ongeveer 30 meter zicht in de breedte, liggend scherm).
4. Bouw in de map src/world/ een gevelgenerator volgens de tabel in 3.1. Gebruik een seedbare willekeursgenerator, InstancedMesh voor alles wat herhaald wordt, geen texturen en alleen kleuren uit 1.3.
5. Neem het tracé van Hàng Bạc over uit OpenStreetMap, vereenvoudigd tot een lijn met een breedte, en zet de vermelding "© OpenStreetMap-bijdragers" in beeld.
6. Voeg de zilverwinkel toe als vast sleutelpand via een apart bestand met sleutelpanden. Vul de stoepen met geparkeerde scooters, plastic krukjes en kraampjes (zie de tabel in 3.1), met instancing zodat het vlot blijft.
7. Laat een eenvoudig figuurtje (capsule en bol, donkerblauw) door de straat lopen met een virtuele joystick op de telefoon en de pijltjestoetsen op de computer.
8. Voeg een testpaneel toe met seed, jubileumniveau (0 tot 5) en dag of nacht.
9. Schrijf een automatische test die bewijst dat dezelfde seed altijd dezelfde straat oplevert.

Werk in kleine stappen. Na elke stap: publiceer, geef me de link en zeg wat ik moet controleren.
```

## 4. Scooter en camera

**Doel:** lopen en rijden die vanzelf goed aanvoelen in smalle, drukke straten, met een camera die de speler nooit kwijtraakt. **Pijler:** 4, de stad is de klok, en de basis voor elke achtervolging (pijler 1). **Mijlpaal:** 1, stijltest.

### 4.1 Ontwerp

**Lopen.** Wandelen gaat ongeveer 1,5 m/s, rennen 4 m/s (voorstel). Đức botst tegen gevels, kraampjes en geparkeerde scooters, en wringt zich met lagere snelheid door een menigte.

**De scooter.** Đứcs eigen scooter is een oude, zuinige stadsscooter zonder merknaam. Opstappen doe je door ernaast te staan en op de actieknop te drukken. Het rijgedrag is arcade, geen simulatie:

| Eigenschap | Gedrag (voorstel) |
| --- | --- |
| Topsnelheid | ongeveer 40 km/u (11 m/s) |
| Optrekken | snel, van 0 tot top in ongeveer 3 seconden |
| Remmen | kort en krachtig |
| Draaien | kleine draaicirkel, de scooter helt over in de bocht |
| Stoep | toegelaten, zoals in Hanoi, maar trager door krukjes en mensen |
| Botsen | vertragen en even wankelen; geen schade en geen val in de stijltest; later wel een val bij een botsing aan hoge snelheid (beslist) |
| Claxon | voetgangers en scooters voor je gaan opzij |
| Nat wegdek | later, in hoofdstuk 6: iets langer remmen en wegglijden in bochten |

**De helm.** Đức zet automatisch zijn helm op als hij opstapt. Het idee voor later: zonder helm rijden valt op bij agenten, omdat de helmplicht sinds eind 2007 geldt (zie de verhaalbijbel).

**De camera.**

- Volgt de speler met een kleine vertraging, zodat bewegen vloeiend oogt.
- Kijkt op de scooter ongeveer 5 m vooruit in de rijrichting, zodat je ziet wat er komt.
- Zoomt licht uit bij hoge snelheid: van ongeveer 30 naar 40 m zicht in de breedte.
- Draait nooit mee; het noorden blijft boven (1.1).
- **Gevels worden doorzichtig** als ze de speler verbergen. Door de schuine blik kan een gevel aan de zuidkant van een smalle steeg Đức anders afdekken.

**Bediening.**

|  | Telefoon | Computer |
| --- | --- | --- |
| Bewegen | joystick links, die verschijnt waar je duim neerkomt | pijltjes of WASD |
| Actie (opstappen, praten) | grote knop rechts | E |
| Rennen of remmen | tweede knop rechts | Shift |
| Claxon | kleine knop rechts boven | spatiebalk |

### 4.2 Stijl

De scooter is opgebouwd uit dozen en cilinders in verbleekt blauw uit de kleurwereld van de familie, met een paar stickers als kleurvlakjes. Hij helt in bochten, de wielen draaien, en bij het optrekken komt er een wolkje uitlaatrook uit. Đức zit erop met zijn helm met stickers en zijn tas. Het motorgeluid wordt hoger naarmate je sneller rijdt.

**Gemini-prompt (geluid):**

```text
Engine sound loop for a small old 110cc Asian commuter scooter, recorded close: steady idle, then a separate loop at medium revs and one at high revs, so the pitch can be blended in a game. No music, no voices, no traffic, clean loops.
```

### 4.3 Klaar als

- [ ] Lopen en rijden voelen vanzelf goed aan; je denkt niet na over de bediening.
- [ ] Je rijdt Hàng Bạc heen en terug zonder vast te raken in gevels of op de stoep.
- [ ] De camera verliest Đức nooit, ook niet achter een gevel.
- [ ] Claxonneren laat voetgangers opzij gaan.
- [ ] Op- en afstappen werkt zonder te zoeken naar de juiste plek.

### 4.4 Bouwopdracht voor Claude Code

```text
Volgende stap van de stijltest. Lees hoofdstuk 4 (Scooter en camera) in docs/stijl-en-gdd.md.

Opdracht:
1. Vervang het eenvoudige figuurtje door Đức zoals beschreven in 1.6 (capsule, bol, donkerblauwe windbreaker, helm, tas) en geef hem lopen en rennen volgens 4.1.
2. Bouw de scooter volgens de tabel in 4.1, met arcadegedrag en eenvoudige botsingen tegen gevels, kraampjes en geparkeerde scooters. Geen fysica-bibliotheek tenzij nodig.
3. Op- en afstappen met de actieknop, met de helm die vanzelf opgaat.
4. De camera volgens 4.1: vloeiend volgen, vooruitkijken op de scooter, licht uitzoomen bij snelheid, en gevels doorzichtig maken die Đức verbergen.
5. De bediening volgens de tabel in 4.1, met grote knoppen voor de duim op de iPhone.
6. Voetgangers op de stoep die rondlopen en opzij gaan bij de claxon.
7. Zet de snelheden en de camerawaarden in het testpaneel, zodat ik ze kan bijstellen terwijl ik speel.

Werk in kleine stappen. Na elke stap: publiceer, geef me de link en zeg wat ik moet controleren.
```

## 5. Verkeer en drukte

**Doel:** een straat die leeft. De scooterstroom is het bekendste beeld van Hanoi, en de drukte is tegelijk dekmantel en obstakel. **Pijlers:** 4 (de stad is de klok) en 1 (twee lagen: wie opgaat in de massa, valt niet op; de regels daarvoor staan in hoofdstuk 10). **Mijlpaal:** 1, stijltest.

### 5.1 Ontwerp

**Tijd (beslist).** Er loopt een vrije klok, maar alleen terwijl je speelt. 30 minuten echte speeltijd is 12 uur in het spel: één echte minuut is 24 speelminuten, een volledige dag duurt een uur. De drukte volgt het uur volgens de tabel hieronder.

Gevolgen voor het ontwerp (beslist op 9 december 2026):

- **Tijdvensters.** Missies en klussen hebben een venster in plaats van een vast moment, bijvoorbeeld de nachtmarkt van 18 tot 23 uur. Buiten het venster staat het missiesymbool grijs.
- **Wachten.** Thuis of aan een trà đá-stalletje kun je de tijd laten verspringen naar het volgende venster, zodat je niet tot 25 echte minuten moet wachten. Wachten blijft binnen dezelfde dag; slapen sluit de dag af en bewaart het spel (beslist).
- **Klok stil tijdens scènes.** Tijdens dialogen, theemomenten en tussenfilmpjes staat de klok stil, zodat een gesprek de avond niet opeet.
- **De maand.** Elke maand heeft een vast aantal speldagen, met de deadline (zoals "eind van de maand" bij Bà Hạnh) op de laatste dag. Het ziekenhuisbezoek is het laatste wat je doet; heb je het tegen het einde van de laatste dag niet gedaan, dan gebeurt het vanzelf. Wat dan nog openstaat, mislukt volgens de missietabellen. Aantal dagen: 3 (beslist), zodat er ruimte is voor zijmissies en verkennen. De dag en het uur zie je als kalender in Đứcs notitieboek (beslist).
- **Einde van een speldag.** De dag eindigt als Đức thuis gaat slapen, of uiterlijk om 4 uur 's nachts. Slapen bewaart ook het spel. Daarnaast bewaart het spel vanzelf, om de paar minuten en telkens als je het verlaat, omdat Safari tabbladen op de achtergrond zonder waarschuwing sluit (beslist).
- **Weekdagen.** De drie speldagen van elke maand zijn een donderdag, vrijdag en zaterdag. Zo valt de weekendnachtmarkt en de klus op vrijdagavond uit de verhaalbijbel er altijd in.

**Rekensom voor de lengte van een maand.** Drie speldagen zijn 72 speluren, of 3 uur echte speeltijd zonder wachten. De verhaalbijbel vult daarvan 40 tot 64 minuten met verplichte en optionele onderdelen. De rest is ruimte voor verkennen en zijmissies, die nog niet bestaan en apart ontworpen moeten worden. Wie alleen het verhaal volgt, slaat die tijd over met wachten.

**Navigatie.** Er is geen kaart in beeld. Đứcs notitieboek bevat naast de kalender een stadskaart (de verhaalbijbel geeft hem al stadskaarten in zijn tas). Op die kaart duid je een missiedoel aan; in de wereld verschijnt dan een klein lampionsymbool boven het doel en een zachte pijl aan de rand van het beeld als het doel buiten zicht is.

**Scooterstroom.**

- Scooters volgen rijlijnen langs de straten. Op kruispunten stoppen ze niet maar weven ze door elkaar, met vertragen en uitwijken.
- Ze ontwijken Đức en claxonneren als hij in de weg staat.
- Soorten: alleen, met twee of drie op één scooter, met lading (bloemen, gasflessen, dozen, kooien), en motortaxi's (xe ôm) die wachten op een hoek.
- De meeste straten zijn eenrichtingsverkeer, en de meeste scooters houden zich daaraan. Een deel rijdt er gewoon tegenin (beslist). Hoeveel straten eenrichting zijn, wordt nog nagekeken op de kaart.

**Botsen met een andere scooter (beslist).** Beide rijders vallen. Er volgt een korte ruzie, en daarna stappen beiden weer op. Gevolgen voor de meters zijn er niet, tenzij een missie iets anders zegt.

**Een voetganger aanrijden (beslist).** Voetgangers springen opzij. Bij hoge snelheid vallen ze en schelden ze Đức uit, en dat kost reputatie bij gewone mensen. Er zijn geen gewonden of doden: dat past niet bij een gids die zijn buurt probeert te redden.

**Scooters nemen (beslist).** Đức kan elke scooter nemen en gebruiken, ook die van iemand anders. De eigenaar loopt boos achter hem aan en probeert zijn scooter terug te pakken tot Đức uit zicht is. Haalt hij Đức in, dan trekt hij hem van de scooter, volgt er een korte ruzie, en rijdt hij weg met zijn scooter. Het kost reputatie bij gewone mensen en levert reputatie op in de onderwereld (beslist). Hoe dat in de meters past, staat bij de afwijkingen; of het agenten aantrekt, is nog open.

**Đứcs eigen scooter (beslist).** Zijn eigen scooter staat altijd thuis aan het spoorsteegje of waar hij hem achterliet. Het is de snelste die hij heeft, en niemand eist hem terug. Daardoor heeft het verlies ervan in een missie gewicht.

**Voetgangers.** De stoep staat vol, dus voetgangers lopen vaak op straat. Er zijn buurtbewoners, groepjes toeristen met rugzak, en verkoopsters met een draagjuk die stilstaan bij klanten.

**Stilstaande drukte.** Geparkeerde scooters, groepjes eters op plastic krukjes, kraampjes en ouderen die op de stoep schaak spelen.

**Kleine levensdetails (later uit te breiden):** kinderen die met een pluimbal spelen (đá cầu), een man die slaapt op zijn scooter (zoals in de dialoog van mei), was die droogt aan een draad.

| Tijdstip | Scooters | Voetgangers | Stoep |
| --- | --- | --- | --- |
| Ochtend | Spits | Veel, op weg naar werk en markt | Ontbijt (phở) op krukjes |
| Middag | Rustiger | Weinig, het is heet | Rolluiken half dicht, mensen rusten |
| Avond | Piek | Veel, ook toeristen | Overal eten en bia hơi |
| Nacht | Weinig | Weinig, behalve in Tạ Hiện | Bijna leeg, de bars vol |

**Grenzen voor de telefoon (voorstel):** hooguit 60 rijdende scooters en 80 lopende figuren tegelijk rond de speler. Wat verder weg is, wordt eenvoudiger getekend of verdwijnt.

**De trein.**

1. Een trein komt volgens een vast ritme zolang Đức in de buurt van het spoorsteegje is, om de 2 uur speltijd, dat is om de 5 minuten echte speeltijd (beslist).
2. Ongeveer 30 seconden vooraf klinken een bel en een hoorn. Bewoners trekken krukjes, kinderen en wasgoed binnen.
3. De trein rijdt traag door het steegje, op een armlengte van de gevels.
4. Daarna komt alles terug: krukjes, wasgoed, mensen op de rails.
5. Staat Đức nog op het spoor, dan wordt hij opzij geduwd en valt hij. Nooit game over, wel tijdverlies.

### 5.2 Stijl

Scooters zijn gebouwd zoals die van Đức (hoofdstuk 4), in willekeurige kleuren uit het stadspalet, met helmen in alle kleuren. Lading is een extra blok of stapel vormen. Voetgangers komen uit de personagegenerator (1.6). 's Nachts hebben scooters een koplamp; die lichtkegels worden in hoofdstuk 6 uitgewerkt.

**Gemini-prompts (geluid):**

```text
1. Ambient loop, 60 seconds: daytime traffic in Hanoi's Old Quarter. A dense stream of small scooters, constant short horn beeps from many directions, a street vendor calling in the distance, no clear speech, seamless loop.
2. Sound effect, 25 seconds: an old diesel train slowly passing through a narrow residential alley, very close. First a warning bell and two long horn blasts in the distance, then rumbling, squealing wheels and rattling wagons right next to the listener, then fading away. No music, no speech.
```

### 5.3 Klaar als

- [ ] Hàng Bạc voelt druk en levend, en verschilt duidelijk tussen ochtend, middag, avond en nacht.
- [ ] Scooters weven door elkaar zonder vast te lopen of door elkaar heen te rijden.
- [ ] Je kunt met de scooter door de stroom laveren; scooters wijken uit en claxonneren.
- [ ] Het beeld haalt minstens 30 beelden per seconde op je iPhone, met de grenzen uit 5.1.
- [ ] De trein komt aan, iedereen ruimt op, de trein passeert, en alles komt terug.
- [ ] De klok loopt (een speldag duurt een echt uur), staat stil als je het spel verlaat, en de drukte verandert geleidelijk mee.
- [ ] Een botsing met een andere scooter: beiden vallen, korte ruzie, beiden stappen terug op.
- [ ] Je neemt een vreemde scooter; de eigenaar loopt je achterna tot je uit zicht bent.
- [ ] Je duidt de zilverwinkel aan op de kaart in het notitieboek en vindt hem met het lampionsymbool.
- [ ] Je sluit Safari midden in het spel en opent het opnieuw: je bent hooguit een paar minuten kwijt.
- [ ] Een voetganger aanrijden aan hoge snelheid: hij valt en scheldt, en de teller voor gewone mensen daalt.
- [ ] De eigenaar haalt je in en neemt zijn scooter terug.

### 5.4 Bouwopdracht voor Claude Code

**Deel A: klok, verkeer en voetgangers**

```text
Volgende stap van de stijltest. Lees hoofdstuk 5 (Verkeer en drukte) in docs/stijl-en-gdd.md.

Opdracht:
1. Bouw de klok uit 5.1: 1 echte minuut is 24 speelminuten, en de klok loopt alleen terwijl er gespeeld wordt. De speldag eindigt bij slapen of om 4 uur; elke maand heeft 3 speldagen (donderdag, vrijdag, zaterdag). Bewaar het spel bij slapen, automatisch om de paar minuten, en telkens als de pagina naar de achtergrond gaat.
2. Bouw een eenvoudig notitieboek dat met een knop opent, met de kalender (dag en uur) en een stadskaart waarop ik een doel kan aanduiden. Toon dan een lampionsymbool boven het doel en een pijl aan de rand van het beeld. De vormgeving volgt later.
3. Voeg in het testpaneel knoppen toe om de klok te versnellen of naar een uur te springen. De drukte volgt het uur volgens de tabel in 5.1, met geleidelijke overgangen.
4. Bouw een scooterstroom op rijlijnen, met eenrichtingsverkeer waar de meeste scooters zich aan houden en enkele niet, uitwijkgedrag op kruispunten en rond de speler, en een claxon als de speler in de weg staat. Gebruik InstancedMesh.
5. Voeg de soorten scooters en lading uit 5.1 toe, in kleuren uit het stadspalet.
6. Botsen met een andere scooter: beiden vallen, korte ruzie, beiden stappen weer op. Voetgangers springen opzij; bij hoge snelheid vallen ze en schelden ze, zonder gewonden.
7. Elke scooter kan genomen worden; de eigenaar loopt de speler achterna tot hij uit zicht is. Haalt hij hem in, dan trekt hij hem eraf, volgt een korte ruzie, en rijdt hij weg. Đứcs eigen scooter blijft staan waar hij hem achterliet en wordt nooit teruggeclaimd. Houd voorlopig twee tellers bij in het testpaneel: reputatie bij gewone mensen en reputatie in de onderwereld.
8. Voetgangers op de stoep en op straat, en stilstaande drukte (eters op krukjes, kraampjes, schakers).
9. Houd je aan de grenzen uit 5.1 en toon in het testpaneel het aantal actieve figuren en de beelden per seconde. Doel: minstens 30 op de iPhone.

Werk in kleine stappen. Na elke stap: publiceer, geef me de link en zeg wat ik moet controleren.
```

**Deel B: spoorsteegje en trein**

```text
Volgende stap van de stijltest. Lees hoofdstuk 3 (Het spoorsteegje) en hoofdstuk 5 (De trein) in docs/stijl-en-gdd.md.

Opdracht:
1. Bouw een stuk spoorsteegje van ongeveer 100 meter als tweede testplek, met gevels op een armlengte van het spoor, krukjes en wasgoed op de rails.
2. Bouw de trein volgens de vijf stappen in 5.1: om de 2 speluren, waarschuwing 30 seconden vooraf, opruimen, passeren, alles terug.
3. Staat Đức nog op het spoor, dan wordt hij opzij geduwd en valt hij.
4. Voeg in het testpaneel een knop toe om meteen een trein te laten komen.

Werk in kleine stappen. Na elke stap: publiceer, geef me de link en zeg wat ik moet controleren.
```

## 6. Regen, licht en jubileumversiering

**Doel:** de sfeer die van effen vlakken een stad maakt, en die zonder uitleg toont hoe ver het jaar gevorderd is. **Pijlers:** 4 (de stad is de klok) en 3 (kijken in plaats van uitleggen). **Mijlpaal:** 1, stijltest. Hiermee is de stijltest op papier compleet.

### 6.1 Ontwerp

**Dag en nacht.** Het licht volgt de klok uit hoofdstuk 5 en verloopt geleidelijk.

| Uren (voorstel) | Fase | Licht |
| --- | --- | --- |
| 5 tot 7 | Dageraad | Roze-grijs, lage zon, nevel boven het meer |
| 7 tot 17 | Dag | Hard en wit, korte schaduwen, stof in de lucht |
| 17 tot 19 | Schemer | Oranje, lange schaduwen; lampen en neon gaan een voor een aan |
| 19 tot 5 | Nacht | De lichtbronnen per wereld uit 1.3, neon, koplampen |

**Nep-licht in plaats van echt licht.** Een telefoon kan maar een handvol echte lichtbronnen tegelijk berekenen. De honderden lampjes, borden en ramen in een straat zijn daarom vlakken die zelf oplichten, met een gloed eromheen en een zachte lichtvlek op de grond. Alleen dicht bij de speler komen een paar echte lichtbronnen (voorstel: hooguit 6), bijvoorbeeld de koplamp van Đức en het bord van een sleutelpand. Het resultaat oogt hetzelfde, maar kost een fractie van de rekenkracht.

**Lichtbronnen 's nachts:** neonborden, oranje straatlantaarns, verlichte ramen (willekeurig aan of uit per pand), koplampen, en kleine wierookaltaren op de stoep met een rood puntje licht.

**Regen.** Buien komen en gaan: droog, bewolkt, bui, nadrogen. Hoe vaak en hoe zwaar hangt af van de maand. De tabel volgt het spelritme van de verhaalbijbel, niet het gemeten weer van 2010 (beslist):

| Maand | Kans op een bui per speldag | Zwaarte |
| --- | --- | --- |
| Mei | Klein | Licht, kort |
| Juni | Groot | Moessonbuien |
| Juli | Zeer groot | Het zwaarst; lage straten lopen onder water |
| Augustus | Groot | Zwaar |
| September | Middel | Afnemend |
| Oktober | Geen | Droog |

Wat regen verandert:

- **Beeld:** vallende strepen in beeld, een donkerder en glanzend wegdek dat neon en koplampen in lange verticale strepen weerspiegelt, en plassen die groeien tijdens een bui.
- **Overstroming:** in juli komt er een waterlaag op de laagste straten. Die is nodig voor de kernmissie van juli.
- **Mensen:** poncho's en paraplu's, minder mensen op straat, schuilen onder luifels, kraampjes die zeilen uitrollen.
- **Rijden:** langer remmen en wegglijden in bochten (hoofdstuk 4).
- **Geluid:** de regenlus uit 2.2 wordt luider met de zwaarte van de bui.

**Jubileumversiering.** Een niveau van 0 tot 5 per maand bepaalt wat er hangt:

| Maand | Niveau | Wat erbij komt |
| --- | --- | --- |
| Mei | 1 | Hier en daar een vlag |
| Juni | 2 | Een vlag aan elke paar panden |
| Juli | 2 | Eerste spandoeken over de straat |
| Augustus | 3 | Lampjessnoeren in de hoofdstraten |
| September | 4 | Lampionnen en bloemstukken bij het meer |
| Oktober | 5 | De hele wijk rood en geel; vuurwerk boven het meer tijdens de climax |

Vlaggen en spandoeken zijn effen vlakken in jubileumrood en -geel. Spandoeken zijn de uitzondering op de regel voor borden (1.2): ze dragen leesbaar "Kỷ niệm 1000 năm Thăng Long – Hà Nội", zodat de deadline zichtbaar wordt (beslist).

**Kwaliteit.** Er zijn twee niveaus. Hoog: gloed, weerspiegelingen en veel regendruppels. Laag: zonder gloed en weerspiegelingen, met minder druppels. De speler kiest het niveau met een knop in het menu (beslist); het spel schakelt niet vanzelf.

### 6.2 Stijl

Regendruppels zijn dunne, halfdoorzichtige blauwgrijze strepen. Weerspiegelingen zijn wazige, uitgerekte kopieën van de lichten, geen echte spiegeling. De nacht is nooit zwart maar diep blauwgrijs (nachtasfalt en regenlucht), zodat de effen vormen leesbaar blijven.

**Gemini-prompts (geluid):**

```text
1. Ambient loop, 60 seconds: a heavy tropical monsoon downpour in a narrow Hanoi street at night. Intense rain on tin roofs and plastic awnings, water gushing from gutters, occasional distant thunder, scooters splashing through puddles. No speech, seamless loop.
2. Ambient loop, 60 seconds: a huge festive crowd by a lake in Hanoi at night during a national celebration. Cheerful murmur, children laughing, distant drums and loudspeaker music, fireworks bursting overhead now and then. No clear speech, seamless loop.
```

### 6.3 Klaar als

- [ ] Een volledige speldag is herkenbaar: dageraad, dag, schemer en nacht, met lampen en neon die in de schemer aangaan.
- [ ] Een bui begint en stopt geleidelijk; de straat wordt nat, weerspiegelt het neon, en er vormen zich plassen.
- [ ] In het testpaneel kies je een maand, en regen en versiering passen zich aan.
- [ ] De vijf niveaus van jubileumversiering zijn duidelijk verschillend.
- [ ] In het zwaarste geval (nacht, zware regen, versiering 5) haalt de iPhone minstens 30 beelden per seconde, op zijn minst met de knop op lage kwaliteit.

### 6.4 Bouwopdracht voor Claude Code

```text
Laatste stap van de stijltest. Lees hoofdstuk 6 (Regen, licht en jubileumversiering) in docs/stijl-en-gdd.md.

Opdracht:
1. Koppel het licht aan de klok volgens de tabel in 6.1, met geleidelijke overgangen.
2. Bouw het nep-licht uit 6.1: oplichtende vlakken met gloed en lichtvlekken op de grond, en hooguit 6 echte lichtbronnen rond de speler.
3. Bouw het weer als reeks: droog, bewolkt, bui, nadrogen, met kans en zwaarte per maand volgens de tabel in 6.1.
4. Regen in beeld: strepen, een nat en glanzend wegdek met uitgerekte weerspiegelingen, en groeiende plassen. Voeg een waterlaag toe voor de laagste straten in juli.
5. Laat mensen reageren op regen: poncho's en paraplu's, minder volk, schuilen onder luifels.
6. Bouw de jubileumversiering met niveau 0 tot 5 volgens de tabel in 6.1, met de leesbare tekst op de spandoeken in het lettertype uit 1.8.
7. Voeg in het testpaneel een keuze voor de maand toe, plus aparte knoppen voor regen en versieringsniveau.
8. Bouw twee kwaliteitsniveaus (hoog en laag, zie 6.1) met een knop in het menu om te wisselen.

Werk in kleine stappen. Na elke stap: publiceer, geef me de link en zeg wat ik moet controleren.
```

## 7. Dialoog en Ink

**Doel:** gesprekken die lezen als een scène en niet als een menu, en keuzes die iets kosten zonder dat het spel zegt wat. **Pijlers:** 2 (niets is gratis: elke keuze kan een meter verschuiven) en 3 (kijken in plaats van uitleggen: de speler ziet nooit een getal na een keuze). **Mijlpaal:** 2, tafelbeeld. Dit hoofdstuk bouwt het gereedschap: het tekstvak, de koppeling met Ink en de afspraken voor het schrijven. Het theeritueel staat in hoofdstuk 8, de regels van de meters in hoofdstuk 9.

### 7.1 Ontwerp

**Wanneer er gepraat wordt.**

| Soort | Hoe het begint | Vorm |
| --- | --- | --- |
| Gesprek | Đức staat bij een personage met een naam en drukt op de actieknop | Tekstvak met portret en keuzes |
| Scène | Een missie of het theemoment start het zelf | Tekstvak; de camera kadert de sprekers |
| Straatpraat | Voorbijgangers, eigenaars van scooters, kraamhouders | Wolkjes boven het hoofd (zoals de scheldwolkjes uit hoofdstuk 5), geen tekstvak, geen keuzes |

Straatpraat blijft buiten Ink: korte zinnen uit een lijst per situatie. Alles met een keuze of een gevolg loopt via Ink.

**Tijdens een gesprek.** Đức staat stil en de joystick doet niets. De klok staat stil (voorstel), zodat lezen geen speltijd kost; een gesprek duurt toch hooguit een paar minuten. De stad loopt in beeld wel door: verkeer, regen en lampen. Het omgevingsgeluid wordt zachter, zoals bij het theemoment (1.9), maar valt niet weg.

**Het tekstvak (1.8).**

- Onderaan in beeld, over de volle breedte, hooguit een derde van de hoogte in liggende stand.
- Links het portret van wie spreekt, met de uitdrukking die bij de zin hoort. Personages zonder portret (toeristen, buurtbewoners) krijgen hun silhouet uit 1.6 in hun eigen kleuren.
- Boven de tekst de naam van wie spreekt.
- De tekst verschijnt snel letter voor letter (voorstel: 45 tekens per seconde). Tikken maakt de zin meteen af; nog eens tikken gaat naar de volgende zin.
- Regieregels (wat iemand doet, niet zegt) staan cursief en zonder naam.
- Keuzes verschijnen pas als de laatste zin er staat: 2 tot 3 grote knoppen voor de duim, rechts naast de tekst. Op de computer kies je met 1, 2, 3.
- Een keuze toont nooit wat ze kost. Na de keuze volgt geen getal, geen pijltje en geen geluidje dat "goed" of "fout" betekent. Het gevolg zie je later: aan de thee, aan Thanh, aan wie je nog groet (pijler 3).
- Geen tijdslimiet op keuzes, behalve waar een missie er uitdrukkelijk een vraagt (voorstel: een dunne balk die leegloopt; is hij leeg, dan kiest het verhaal de stilte).
- Terugbladeren kan niet in het tekstvak. Een samenvatting van afspraken en schulden staat in Đứcs notitieboek; dat vult hoofdstuk 11.

**Verzen uit Kiều.** Een vers krijgt geen portret en geen naam. Het staat gecentreerd in het midden van het beeld, in het Vietnamees met de Engelse vertaling eronder, en blijft staan tot de speler tikt. Wanneer welk vers komt, regelt hoofdstuk 12.

**Ink.** Alle tekst staat in Ink-bestanden, los van de code (hoofdstuk 2). Het spel draait ze met inkjs.

- **Bestanden:** `ink/main.ink` met `INCLUDE` per maand (`mei.ink`, `juni.ink` …) en per personage voor gesprekken die niet aan een maand vastzitten (`hanh.ink`, `bao.ink` …). Eén verhaalstand voor het hele spel; die wordt bewaard samen met het spel (hoofdstuk 14).
- **Namen van knopen:** `maand_personage_onderwerp`, in het Engels of Nederlands, bijvoorbeeld `mei_hanh_envelop`. Het spel start een gesprek altijd met de naam van een knoop.
- **Wie spreekt:** een zin begint met de naam en tussen haakjes de uitdrukking, daarna een dubbelepunt. Een zin zonder naam is een regieregel. Zo schrijf je zonder tags:

```ink
=== mei_hanh_envelop ===
Bà Hạnh polishes a bracelet. She does not look up.
Hạnh (polishing): You are late, cháu.
Đức (guilty): The traffic on Hàng Bạc…
* [Apologise]
    Đức (neutral): I'm sorry, bà.
    ~ verschuif("rep", 1)
* [Put the envelope on the counter]
    The envelope slides across the glass.
    ~ verschuif("geld", -1)
- Hạnh (hard): End of the month. Not a day later.
-> END
```

- **Uitdrukkingen:** per personage de drie uit 2.1, met vaste Engelse namen: Đức `neutral`, `smile`, `guilty`; Hạnh `polishing`, `polite`, `hard`; enzovoort. Zonder uitdrukking geldt de vorige, en bij de eerste zin de eerste van de drie.
- **Tags voor het spel** (alleen waar nodig): `# geluid: thee_schenken` speelt een geluid uit 2.2, `# wacht: 1.5` laat een stilte van anderhalve seconde (voor het theemoment), `# vers` maakt van de zin een vers, `# tijd: 8` zet een tijdslimiet op de keuzes die volgen. Hoofdstuk 8 voegt tags voor het tafelbeeld toe.
- **Meters:** Ink rekent niet zelf met meters. Een keuze verschuift een meter via de functie `verschuif(meter, stap)`, en Ink leest een meter met `meter(naam)`. Welke meters er zijn en hoe ver ze mogen verschuiven, staat in hoofdstuk 9; tot dan bestaan alleen Geld en enkele testmeters.
- **Wat Ink van de wereld weet:** maand, dag, uur, het weer (`droog`, `bui` …), het jubileumniveau, of Đức op een gestolen scooter rijdt. Ink leest dat; het verandert de wereld alleen via functies die het spel aanbiedt (bijvoorbeeld een missie starten, hoofdstuk 11).
- **Taal:** de speeltekst is Engels; Vietnamese woorden als cháu, bà, em en con blijven staan, met de juiste tekens (beslist, zie Open beslissingen).

**Leesbaarheid op de telefoon.** Een zin past in drie regels van het tekstvak (voorstel: hooguit 160 tekens). Een keuze is kort: hooguit 40 tekens, liefst een handeling tussen haken (`[Put the envelope on the counter]`) en niet de hele zin die Đức zegt.

### 7.2 Stijl

- **Tekstvak:** een effen vlak in nachtasfalt (`stad.basis`), licht doorzichtig, met bovenaan een dunne rand in de randlichtkleur van wie spreekt (tabel in 2.1). Zo kleurt het vak mee met de wereld van de spreker.
- **Tekst:** Be Vietnam Pro (1.8), in koloniaal wit (`westerlingen.hoofd`). Namen in de randlichtkleur. Regieregels cursief en iets gedimd.
- **Keuzeknoppen:** effen vlakken met afgeronde hoeken, minstens 44 punten hoog, met tussenruimte zodat je met de duim niet misdrukt.
- **Portret:** vierkant, links, zonder kader; de donkere achtergrond van het portret (#1C1F26) loopt over in het vak. Wisselt de uitdrukking, dan vervaagt het oude portret kort in het nieuwe (voorstel: 0,15 s).
- **De wereld:** tijdens een gesprek wordt de straat iets donkerder rond de randen, en de camera schuift zodat beide sprekers boven het tekstvak staan. De camera draait nooit (1.1).
- **Geluid:** geen stemmen (1.9). Een zacht tikje als een zin volledig staat, en het geluid uit de tag waar die er is.
- **Portretten** zijn de enige afbeeldingen in het spel (hoofdstuk 2). Ze komen alleen in het tekstvak, nooit in de wereld. Bestanden: `public/portretten/<personage>_<uitdrukking>.webp`, 512 × 512 pixels.

### 7.3 Klaar als

- [ ] Bij de zilverwinkel spreek je Bà Hạnh aan met de actieknop, en het proefgesprek loopt van begin tot einde op de iPhone.
- [ ] Portret, naam en uitdrukking wisselen per zin; een ontbrekend portret toont het silhouet in plaats van een fout.
- [ ] Regieregels staan cursief, keuzes zijn met de duim goed te raken, en een keuze toont nooit een getal.
- [ ] Een keuze verschuift een testmeter, en dat zie je alleen in het testpaneel.
- [ ] Een vers verschijnt gecentreerd in het Vietnamees met de vertaling.
- [ ] Een Ink-bestand aanpassen en pushen is genoeg om de nieuwe tekst in het spel te zien, zonder code te veranderen.
- [ ] Een fout in een Ink-bestand (een knoop die niet bestaat, een onbekend personage of portret, een te lange zin) laat de tests falen met een duidelijke melding.

### 7.4 Bouwopdracht voor Claude Code

```text
Eerste stap van mijlpaal 2 (tafelbeeld). Lees hoofdstuk 7 (Dialoog en Ink) in docs/stijl-en-gdd.md, plus 1.6, 1.8 en 2.1.

Opdracht:
1. Voeg inkjs toe. Ink-bestanden staan in ink/ en worden bij de build (en in npm run dev) gecompileerd naar JSON. Schrijf een test die elk bestand compileert en faalt bij een compileerfout.
2. Bouw de lezer: een laag tussen inkjs en het spel die een zin opsplitst in spreker, uitdrukking en tekst (of regieregel), de tags uit 7.1 leest, en de functies verschuif(meter, stap) en meter(naam) en de wereldwaarden uit 7.1 aanbiedt. Puur en getest, zonder React.
3. Bouw het tekstvak uit 7.1 en 7.2: portret of silhouet, naam, letter voor letter, tikken om af te maken en verder te gaan, 2 tot 3 keuzeknoppen, toetsen 1 tot 3 op de computer.
4. Gesprek in het spel: de actieknop bij een personage met een naam start zijn knoop; Đức staat stil, de klok staat stil, het omgevingsgeluid wordt zachter, de camera kadert de sprekers.
5. Schrijf een kort proefgesprek met Bà Hạnh bij de zilverwinkel (in het Engels, met één keuze die een testmeter verschuift en één vers), zodat alles uit 7.3 te zien is.
6. Controles als test: elke knoop is bereikbaar en eindigt, elk personage en elke uitdrukking bestaat, zinnen en keuzes blijven onder de lengtes uit 7.1.
7. Testpaneel: een keuzelijst met alle knopen om elk gesprek meteen te starten, en de testmeters met hun waarde.

Werk in kleine stappen. Na elke stap: publiceer, geef me de link en zeg wat ik moet controleren.
```

## 8. Tafelbeeld en theeritueel

**Doel:** het moment waarop de speler, zonder één getal, voelt hoe iemand over Đức denkt. De stad valt weg; er blijven een tafel, twee paar handen, een theepot en de stilte. **Pijler:** 3 (kijken in plaats van uitleggen). **Mijlpaal:** 2, tafelbeeld. Dit hoofdstuk bouwt het tafelbeeld (ook bruikbaar voor het ziekenhuisbed in hoofdstuk 13 en voor slotbeelden) en het theeritueel als eerste gebruik ervan. Welke meter de thee toont en hoe die verschuift, staat in hoofdstuk 9.

### 8.1 Ontwerp

**Wanneer.** Elke kernmissie heeft een theemoment (hoofdstuk 0). Een Ink-scène opent het tafelbeeld met een tag (zie onder); het spel zelf start het nooit. Een theemoment duurt 1 tot 3 minuten.

**Van straat naar tafel.** Het beeld vervaagt naar donker (0,4 s), het tafelbeeld komt op, en aan het einde gaat het andersom; Đức staat dan weer op dezelfde plek in de straat. De klok staat stil (5.1). De stad wordt niet getekend zolang het tafelbeeld open is: dat spaart de telefoon.

**Het tafelbeeld (1.1).** Een aparte camera met perspectief, schuin van boven, dicht op een laag theetafeltje. De tafel vult het bovenste twee derde van het beeld; onderaan blijft het tekstvak uit hoofdstuk 7. Gezichten zie je niet: aan de overkant liggen de handen van de gastheer (mouwen in zijn kleuren, de armband van Bà Hạnh), vooraan die van Đức (blauwe mouwen van de windbreaker). Wie spreekt, zie je in het portret.

**Sets.** Een set is een vaste schikking van voorwerpen, met de hand vastgelegd zoals de sleutelpanden:

| Set | Waar | Voorwerpen |
| --- | --- | --- |
| `tafel` | Winkels, huizen, het trà đá-stalletje | Laag houten tafeltje, theepot, twee tot vier kopjes, schaaltje, eventueel een envelop |
| `bed` | Ziekenhuis (hoofdstuk 13) | Bed met deken, nachtkastje, kom, boek |

Hoofdstuk 8 bouwt alleen `tafel`. De kleur van hout, porselein en licht volgt de wereld van de gastheer (1.3): bij de oude garde donker hout en kaarslicht.

**Het ritueel.** Wie jonger is, schenkt voor wie ouder is en biedt het kopje met twee handen aan (voorstel, cultureel na te kijken). Dat maakt de handelingen zelf tot keuzes:

- **Schenken:** Đức schenkt eerst voor de gastheer, of wacht tot de gastheer schenkt.
- **Aannemen:** met twee handen, of met één.
- **Drinken:** het kopje leeg, een slokje, of laten staan.
- **De envelop:** over tafel schuiven, of in de tas houden.

Zo'n keuze is een **voorwerp op tafel**: de theepot, een kopje of de envelop pulseert zacht (1.7), en tikken erop is de keuze. Gewone keuzeknoppen uit hoofdstuk 7 blijven mogelijk in dezelfde scène. Ook hier toont een keuze nooit wat ze kost.

**De thee als meter (pijler 3).** De gastheer laat zonder woorden zien hoe hij over Đức denkt. Het spel leest daarvoor één waarde, de **verhouding** met de gastheer, van −2 (vijandig) tot +2 (warm). Welke meter daarachter zit, beslist hoofdstuk 9; tot dan zet het testpaneel ze. De vijf tekens (voorstel):

| Teken | −2 | −1 | 0 | +1 | +2 |
| --- | --- | --- | --- | --- | --- |
| Kopje voor Đức | Gebarsten | Effen, iets te groot | Effen | Goed porselein | Het kopje van de familie |
| Schenken | Schenkt niet; Đức schenkt zelf | Half vol | Vol | Schenkt eerst voor Đức | Schenkt bij zonder te vragen |
| Thee | Bleek, de bladeren van gisteren | Lauw, geen damp | Warm, wat damp | Donker, veel damp | Donker, veel damp, verse bladeren in de pot |
| Schaaltje | Leeg | Weggeschoven | Zonnebloempitten | Gekonfijte gember | Gekonfijt lotuszaad (mứt sen) |
| Handen | Blijven bij de gastheer, plat op tafel | Bij de eigen kop | Rustig | Schuiven iets naar Đức toe | Raken het schaaltje aan, bieden aan |

De tekens volgen alleen de waarde, zonder toeval: dezelfde verhouding geeft altijd hetzelfde tafelbeeld. Het spel legt ze nooit uit. De speler leert ze door te kijken, en merkt het verschil tussen mei en oktober.

**Stilte (1.9).** In het tafelbeeld zakt het omgevingsgeluid tot bijna niets (voorstel: 10%). Wat overblijft: schenken, een kopje dat op tafel tikt, een envelop die schuift. Tot de geluiden uit 2.2 er zijn, gebruikt het spel tijdelijke geluiden.

**Ink.** Nieuwe tags, naast die van 7.1:

- `# tafel: zilverwinkel, hanh` opent het tafelbeeld met set `tafel` in de stijl van die plek, met die gastheer. `# tafel: uit` sluit het.
- `# schenk: hanh` of `# schenk: duc` laat die persoon schenken, voor de ander; `# schenk: hanh, hanh` schenkt voor zichzelf. `# drink: duc` heft en zet een kopje neer.
- `# envelop` schuift de envelop over tafel.
- Op een keuze: `# voorwerp: theepot`, `kopje` (dat van Đức) of `envelop` maakt van de keuze een tik op dat voorwerp. De tag staat **binnen de haken**: `* [Wait #voorwerp: kopje]`. Na de `]` hoort hij in Ink bij de tekst ná de keuze; de controle meldt dat.
- Een regel met alleen tags (zoals `# tafel: uit`) is een stille regel: de handeling speelt, daarna gaat het gesprek vanzelf verder. Eindigt een gesprek met de tafel nog open, dan meldt de controle het (het spel sluit ze toch).

Een handeling speelt af vóór de tekst van dezelfde regel, en de tekst wacht tot ze klaar is. Zo blijft de volgorde in Ink leesbaar:

```ink
=== hanh_thee ===
# tafel: zilverwinkel, hanh
She clears a space on the counter and sets down two cups.
* [Pour for her first #voorwerp: theepot]
    # schenk: duc
    ~ verschuif("test", 1)
    She watches the cup fill. She says nothing.
* [Wait #voorwerp: kopje]
    # schenk: hanh, hanh
    She pours. Her own cup first.
- # drink: duc
Hạnh (polite): Drink, before it gets cold.
# tafel: uit
-> END
```

### 8.2 Stijl

- **Vormen:** alles blijft doos, cilinder, bol en capsule in effen kleuren (1.2). De theepot is een bol met een cilinder als tuit en een torus als hengsel; een kopje is een korte cilinder; thee is een plat schijfje in barnsteen. Damp is een handvol kleine, halfdoorzichtige bolletjes die opstijgen en vervagen.
- **Handen:** capsule-vingers zijn te veel; een hand is een platte doos met een duim, aan een capsule als onderarm in de kleur van de mouw.
- **Licht:** één warme lichtbron boven de tafel in de lichtkleur van de wereld (1.3), de rest diep blauwgrijs zoals de nacht in 6.2.
- **Wazige randen:** zonder nabewerking: een donker vignet en nevel achter de tafel (voorstel). Echte scherptediepte alleen als de iPhone het haalt, en dan alleen op kwaliteit hoog (6.1).
- **Beweging:** traag en gewogen. Schenken duurt ongeveer 1,5 seconde, met een dun straaltje als cilinder; een kopje neerzetten eindigt met een klein tikje.

**Gemini-prompts (geluid):** de theegeluiden uit 2.2 (prompt 3) volstaan. Extra:

```text
1. Sound effect: a paper envelope pushed slowly across a smooth wooden table, then stopping. Close, quiet, no music.
2. Ambient loop, 30 seconds: almost silence in a small shop at night. A faint clock, a distant scooter far away, a candle flickering. No speech, seamless loop.
```

### 8.3 Klaar als

- [x] Uit het gesprek met Bà Hạnh gaat het beeld naar haar theetafel en na het theemoment terug naar de straat, zonder schok.
- [x] De tafel leest als tafel: theepot, kopjes, schaaltje, twee paar handen, warm licht en donkere randen.
- [x] Schenken, drinken en de envelop spelen af met geluid; tikken op de pulserende theepot of het kopje kiest.
- [x] In het testpaneel zet je de verhouding van −2 tot +2, en de vijf tekens veranderen zichtbaar.
- [x] De stad is stil tijdens het theemoment, op de handelingen na.
- [x] Het tafelbeeld haalt op de iPhone minstens 30 beelden per seconde (gemeten: 50–60, 10 dec. 2026).

### 8.4 Bouwopdracht voor Claude Code

```text
Tweede deel van mijlpaal 2 (tafelbeeld). Lees hoofdstuk 8 (Tafelbeeld en theeritueel) in docs/stijl-en-gdd.md, plus 1.1, 1.9 en hoofdstuk 7.

Opdracht:
1. Bouw het tafelbeeld: een aparte scène met perspectiefcamera, set `tafel` volgens 8.1 en 8.2, licht in de kleur van de wereld en wazige randen. Overgang van straat naar tafel en terug. Een knop in het testpaneel opent het.
2. Handen en handelingen: schenken, drinken en de envelop, met tijdelijke geluiden.
3. De Ink-tags uit 8.1: tafel, schenk, drink, envelop, en voorwerp op keuzes (pulserende voorwerpen om op te tikken). Breid de lezer en de controle uit hoofdstuk 7 uit.
4. De theetekens: een pure functie van verhouding (−2 tot +2) naar de vijf tekens uit de tabel, met tests. Testpaneel: een schuif voor de verhouding per gastheer.
5. Stilte: omgevingsgeluid op 10% in het tafelbeeld.
6. Schrijf een proef-theemoment met Bà Hạnh dat uit het proefgesprek volgt, met keuzes op voorwerpen.
7. Meet de beelden per seconde in het tafelbeeld en maak het lichter als het onder de 30 zakt.

Werk in kleine stappen. Na elke stap: publiceer, geef me de link en zeg wat ik moet controleren.
```

## 9. Meters en maandregels

> **Goedgekeurd op 10 dec. 2026**, met de voorstellen uit 9.5. De meters, startwaarden en maandregels komen uit de verhaalbijbel (tabblad Missies, legende en "Startwaarden en maandregels"; tabblad 1, "Eindes" en "Keuzeboom"). Dit hoofdstuk herhaalt ze niet als ontwerp maar legt vast hoe het spel ze uitvoert. Wat de verhaalbijbel openlaat, staat als voorstel aangeduid en verzameld in 9.5.

**Doel:** één plek waar elk gevolg van een keuze bewaard wordt, met de regels van de verhaalbijbel voor het einde van elke maand, zodat de eindes in oktober vanzelf volgen uit wat de speler deed. **Pijler:** 2 (niets is gratis). Pijler 3 blijft gelden: behalve Geld ziet de speler geen enkele meter. **Mijlpaal:** 2, tafelbeeld. Dit hoofdstuk beslist ook welke meter achter de thee zit (hoofdstuk 8) en hoe de twee reputaties passen (Open beslissingen).

### 9.1 Ontwerp

**De meters (verhaalbijbel).** Alle meters zijn gehele getallen en verborgen, behalve Geld. In Ink heten ze naar hun code in kleine letters.

| Code | Naam in Ink | Meter | Schaal | Start (mei) | Wat het betekent | Waar de speler het afleest |
| --- | --- | --- | --- | --- | --- | --- |
| Th | `th` | Thanh | 0–10, nooit boven 7 | 6 | Gezondheid en kansen van de vader | Het ziekenhuisbed (hoofdstuk 13), Xin xăm |
| Tí | `ti` | Tí | 0–10 | 2 | Kans dat de broer vrijkomt | Xin xăm |
| Bu | `bu` | Buurt | 0–10 | 4 | Kans dat het huizenblok blijft staan | Xin xăm, de buren in het spoorsteegje |
| OG | `og` | Vertrouwen oude garde | 0–10 | 3 | Wat Bà Hạnh van Đức denkt; voedt Bu | De thee bij Bà Hạnh |
| NG | `ng` | Vertrouwen nieuw geld | 0–10 | 1 | Wat kapitein Bảo van Đức denkt; voedt Tí | De thee bij Bảo |
| Ag | `ag` | Argwaan | 0–10 | 0 | Stijgt bij dubbelspel; vanaf 7 betrapt | Bói Kiều (hoofdstuk 13) |
| Geld | `geld` | Geld | munten, 0 en hoger | 2 | Betaalt schulden en enveloppen | Op het scherm (1.8), het enige getal |
| Rep | `rep` | Gidsreputatie | 0–10 | 5 | Bepaalt fooien en welke toeristen Đức krijgt | De fooien, het soort klanten |

**Geld in munten.** De verhaalbijbel rekent in munten (een envelop kost 2 of 3). Het spel rekent ook zo; alleen het scherm zet een munt om naar đồng (voorstel: 1 munt = 500.000 ₫), zodat de speler een echt bedrag ziet. Het voorbeeld in 7.1 rekent daarom ook in munten.

**Hoe ver een keuze duwt.** De missietabellen gebruiken stappen van 1 en 2 (bijvoorbeeld NG +2, OG −1, Ag +1), en −2 bij een mislukking. Het spel begrenst een stap in Ink op 3; groter meldt de controle uit hoofdstuk 7. Alleen de maandregels mogen meer (betrapt: vertrouwen naar 0). Binnen de maand mag een meter even buiten zijn schaal staan (zoals in de metersimulator); Ink en het tafelbeeld lezen altijd de begrensde waarde. Bij de envelop zakt Geld terug naar minstens 0 en bij de afsluiting komt alles terug binnen de schaal (verhaalbijbel: Geld nooit onder 0). Een keuze die meer kost dan Đức heeft, biedt Ink niet aan; de schrijver toetst daarvoor `meter("geld")` (voorstel).

**De envelop in het ziekenhuis.** Die hoort bij het ziekenhuisbezoek (hoofdstuk 13), niet bij de afsluiting: 2 Geld in mei en juni, 3 vanaf juli (2 vanaf augustus als verpleegster Hằng een bondgenoot is), en Th +1. Heeft Đức te weinig, dan is er geen envelop en Th −1 extra.

**De maandafsluiting.** Na het ziekenhuisbezoek (of aan het einde van de laatste speldag, 5.1) voert het spel de regels van de verhaalbijbel uit, altijd in deze volgorde. Dat is de volgorde van de metersimulator (versie 4), waarmee de balanstest van de verhaalbijbel is doorgerekend; een test speelt de vier routes van die balanstest maand per maand na (`src/game/maand.test.ts`). Is de envelop die maand nog niet afgehandeld, dan gebeurt dat eerst.

1. **De lading in juli** stelen én escorteren (sporen `escort` en `lading_gestolen`): Ag +2.
2. **De klok:** Th −1, ook in oktober.
3. **De oude garde betaalt:** OG 6 of hoger: Geld +2 (rente-uitstel). Dat klussen voor de oude garde vanaf juni Geld +1 opleveren, staat in Ink bij de klus zelf.
4. **Vertrouwen voedt de inzetten** (vanaf juni): NG ≥ 6: Tí +1; NG ≤ 2: Tí −1. OG ≥ 6: Bu +1; OG ≤ 2: Bu −1.
5. **Dubbelspel:** beide factieklussen in deze maand: Ag +1.
6. **De eigen arts van Bà Hạnh:** OG 7 of hoger eind september: Th +1.
7. **Terug binnen de schaal**, en het plafond: Th nooit boven 7.
8. **Genadegrens (alleen mei):** OG en NG niet onder 1.
9. **Betrapt:** bij Ag 7 of hoger ontdekt het kamp met het laagste vertrouwen (OG of NG) het dubbelspel. Dat vertrouwen zakt naar 0 en Ag naar 3. Bij gelijke stand: het kamp van de laatste factieklus (9.5). Het spel telt hoe vaak Đức betrapt werd.
10. **Volgende maand:** de klok gaat naar de eerste dag van de volgende maand (5.1) en het spel wordt bewaard. Na oktober volgt de eindkeuze; oktober sluit één keer af.

Wat de afsluiting doet, staat in een logboek (welke regel, welke meter, van hoeveel naar hoeveel), alleen zichtbaar in het testpaneel. Meters vallen nooit vanzelf terug: wat je doet, blijft (pijler 2).

**De eindes.** Een inzet (Th, Tí, Bu) is redbaar vanaf 6. Ông Chính biedt alleen de eindes aan waarvan beide inzetten redbaar zijn: *De nieuwe fixer* (Th en Tí), *Het huis blijft staan* (Tí en Bu), *De rekening* (Th en Bu). *Niets over* volgt als geen enkele combinatie haalbaar is, of als Đức twee keer betrapt werd. **De hefboom** (metersimulator): met het verborgen dossier (spoor `dossier`) én Chính die tekende of Thanhs schrift (`chinh` of `schrift`) is de zwakste inzet al redbaar vanaf 5. Het spel rekent dat uit met één pure functie; het testpaneel toont welke eindes nu binnen bereik liggen. Hoe de eindkeuze eruitziet, is voor een later hoofdstuk.

**De thee leest het vertrouwen.** Het tafelbeeld (8.1) leest de verhouding met de gastheer uit diens meter: bij Bà Hạnh OG, bij kapitein Bảo NG. De omzetting van de schaal 0–10 naar −2…+2 (voorstel):

| Meter | 0–1 | 2–3 | 4–5 | 6–7 | 8–10 |
| --- | --- | --- | --- | --- | --- |
| Verhouding (thee) | −2 | −1 | 0 | +1 | +2 |

De grenzen vallen samen met die van de maandregels: wie op 2 of lager staat ("laag" in de verhaalbijbel), krijgt koele thee; wie op 6 of hoger staat ("hoog"), krijgt goede thee. De eigen signalen per scène uit de verhaalbijbel (Bảo betaalt de ijsthee bij hoog NG, Bà Hạnh schenkt in of laat Đức staan) schrijft de schrijver in Ink met `meter("ng")` en `meter("og")`. Bij Delacroix en Chính volgt de thee de scène, niet een meter (9.5). Het testpaneel zet voortaan de meter, niet de verhouding.

**De twee reputaties (voorstel voor de open beslissing).** De verhaalbijbel kent alleen Rep (gidsreputatie); de onderwereldreputatie bestaat er als idee, de identiteitsas: "hoe hoger zijn reputatie in de onderwereld, hoe verder hij afdrijft van zijn buurt en familie". Voorstel, zonder de balans van de verhaalbijbel te raken:

- **Gewone mensen = Rep.** Een scooter nemen kost Rep −1, hooguit één keer per speldag (dus hooguit 3 per maand). Rep weegt niet mee in de eindes, dus de balanstest blijft gelden.
- **Onderwereld = geen nieuwe meter.** Wat de onderwereld van Đức vindt, is al NG en OG. Een scooter nemen raakt die niet: de facties belonen klussen, geen kruimeldiefstal.
- **De identiteitsas** wordt zichtbaar in wat er al is: hoe hoger NG en hoe lager Bu, hoe meer Đức de man van het systeem wordt. Ink kan dat lezen; er komt geen extra getal bij.

Daarmee vervalt het voorstel bij de afwijkingen (een nieuwe onderwereldmeter), tenzij je die toch wilt.

**Ink.** Er komen geen nieuwe functies; `meter(naam)` en `verschuif(naam, stap)` uit 7.1 kennen voortaan alle meters hierboven. Eén lijst in de code (`src/game/meters.ts`) is de enige bron: het spel, de controle en het testpaneel lezen ze daaruit. Een onbekende naam blijft een fout. Het spel houdt ook bij welke factieklussen in de maand gedaan zijn (voor regel 1); Ink meldt dat met een functie `klus(soort)` (`og`, `ng`, `toerist`). **Sporen** zijn blijvende feiten die regels raken; Ink zet ze met `spoor(naam)`: `foto`, `escort`, `lading_gestolen`, `verpleegster`, `schrift`, `chinh`, `video`, `sabotage`, `dossier` (de lijst van de metersimulator). Een onbekende klus of een onbekend spoor is een fout, net als een onbekende meter.

**Bewaren.** Het bewaarde spel bevat de meters, wat er deze maand gebeurde (klussen, envelop), de sporen, hoe vaak Đức betrapt werd, en Inks eigen stand (variabelen en bezoektellers). Zonder die laatste zou een scène na herladen opnieuw beginnen en de meters een tweede keer verschuiven.

**Het proefmoment bij Bà Hạnh** (9.4 stap 6) volgt het kernmoment *De rente slaapt niet* (verhaalbijbel, mei): eerst de thee, dan de vraag over de karaokebar. Alleen die vraag verschuift meters, zoals in de bijbel: liegen ("Guide work.") Ag +1; de halve waarheid ("A policeman has my brother.") OG +1 en Ag +1. De keuzes van het ritueel (schenken, drinken) kleuren de scène maar tellen niet, zodat de balans van mei klopt. Bij een tweede bezoek schenkt ze alleen thee, en de tafel leest de nieuwe OG.

### 9.2 Stijl

- Er verschijnt nooit een getal, balkje of pijltje voor een andere meter dan Geld, ook niet bij de maandafsluiting.
- Geld telt in een halve seconde op of af, zonder geluid dat "goed" of "slecht" betekent.
- **De maandafsluiting** is een zwart beeld met de naam van de nieuwe maand in Be Vietnam Pro (bijvoorbeeld *Tháng Sáu*, met *June* eronder), twee seconden, en daarna de stad in die maand: ander weer, andere versiering, een vuilere windbreaker (pijler 4). Wat er met de meters gebeurde, vertellen de thee, Xin xăm en Bói Kiều, niet het scherm.

### 9.3 Klaar als

- [x] Het testpaneel toont alle acht meters met hun schaal en startwaarde en laat ze verschuiven; de thee bij Bà Hạnh volgt OG.
- [x] In het proef-theemoment met Bà Hạnh verschuiven keuzes OG, en bij een tweede bezoek ziet de tafel er anders uit.
- [x] Een knop in het testpaneel sluit de maand af; het logboek toont welke regel welke meter verschoof, en de volgende maand begint.
- [x] Met de waarden van de balanstest uit de verhaalbijbel komt de afsluiting op dezelfde standen uit (een test speelt de vier routes na).
- [x] Het testpaneel toont welke eindes binnen bereik liggen.
- [x] Na herladen van de pagina staan alle meters nog zoals ze waren. Op het scherm staat alleen Geld, in đồng.

### 9.4 Bouwopdracht voor Claude Code

```text
Derde deel van mijlpaal 2. Lees hoofdstuk 9 (Meters en maandregels) in docs/stijl-en-gdd.md, plus 0, 5.1, 7.1 en 8.1.

Opdracht:
1. Meters: een pure module src/game/meters.ts met de acht meters uit 9.1 (naam, schaal, start), verschuiven met begrenzing (Th nooit boven 7, Geld nooit onder 0) en de stapgrens. Spel, Ink-functies, controle en testpaneel lezen hieruit. Tests.
2. Thee: de verhouding aan tafel volgt uit de meter van de gastheer volgens de tabel in 9.1 (Bà Hạnh: OG, Bảo: NG). Het testpaneel zet de meter in plaats van de verhouding.
3. Maandafsluiting: een pure functie met de regels uit 9.1 in die volgorde, die een logboek teruggeeft; klus(soort) voor Ink; een knop in het testpaneel. Een test speelt de vier routes van de balanstest uit de verhaalbijbel na.
4. Eindes: een pure functie die zegt welke eindes binnen bereik liggen; tonen in het testpaneel.
5. Scherm en bewaren: Geld in đồng op het scherm (1 munt = 500.000 ₫), het zwarte beeld met de nieuwe maand (9.2), en de meters in het bewaarde spel.
6. Laat de keuzes in hanh_praten en hanh_thee OG en Ag verschuiven zoals in het kernmoment "De rente slaapt niet" (verhaalbijbel, mei), en Rep −1 bij een gestolen scooter (hooguit één keer per speldag).

Werk in kleine stappen. Na elke stap: publiceer, geef me de link en zeg wat ik moet controleren.
```

### 9.5 Beslist op 10 december 2026

- [x] **Waarde van een munt** op het scherm: 500.000 ₫.
- [x] **Volgorde van de maandregels:** zoals in 9.1.
- [x] **Betrapt bij gelijke stand** van OG en NG: het kamp van de laatste factieklus.
- [x] **Thee bij Delacroix en Chính:** hun scène bepaalt de thee, niet een meter.
- [x] **De twee reputaties:** Rep voor gewone mensen (een scooter nemen: Rep −1, hooguit één keer per speldag), geen nieuwe onderwereldmeter.
- [x] **Keuzes die meer Geld kosten dan Đức heeft:** Ink biedt ze niet aan.

## 10. Zichtkegel en aandachtsmeter

> **Goedgekeurd op 10 dec. 2026**, met de voorstellen uit 10.5. Gebaseerd op de verhaalbijbel. Het systeem van aandacht komt uit de kernmissie van mei, *Bún chả en een envelop*, waar het wordt geïntroduceerd. Volgen komt uit juni (*Het lege bed*), zakkenrollen uit *De fotograaf* (juni) en de omgekeerde aandacht uit *Verkenning* (juli). De getallen staan in 10.5.

**Doel:** de fixerlaag speelbaar maken. De speler ziet wie kijkt en waarheen, en leert zich te verbergen achter zijn klanten, in de drukte en in de regen. **Pijler:** 1 (twee lagen tegelijk: de toeristen zijn de dekmantel, zonder dat ze het weten). Pijler 3 blijft gelden: er staat geen getal of balkje in beeld, alleen de lichtvlek van een blik. **Mijlpaal:** 3, missietest. Dit hoofdstuk bouwt het gereedschap. Hoofdstuk 11 (missiesjabloon) koppelt het aan Ink en aan de missietabellen.

### 10.1 Ontwerp

**Kijkers.** Niet iedereen kijkt. Een *kijker* is een figuur die in een missie iets mag merken. Gewone voetgangers en scooters zijn geen kijkers: dat houdt het beeld leesbaar en de telefoon snel. Een missie zet hooguit 6 kijkers tegelijk neer. De soorten komen uit de verhaalbijbel:

| Soort | Voorbeeld (verhaalbijbel) | Wat hij niet mag zien |
| --- | --- | --- |
| Klant | Mark en Jodie (mei), de toeristen bij de verkenning (juli) | Een handeling: de overdracht, tellen, stelen |
| Doelwit | Cò Lực die Đức volgt (juni) | Đức zelf, als die te dichtbij komt |
| Slachtoffer | Jonas en zijn camera (juni) | De hand in zijn tas |
| Bewaker | De mannen van de oude garde bij de opslagplaats (juli) | Đức die rondkijkt of telt waar hij niet hoort |
| Agent | De controlepost (juni) en later de straatagenten (Open beslissingen) | Wangedrag, lading, een gestolen scooter |
| Contact | Lâm bij de overdracht (mei) | Niets: de handeling is voor hem. Zijn kegel toont alleen waar hij uitkijkt (toegevoegd bij stap 5) |

**De zichtkegel.** Elke kijker kijkt in één richting, met een hoek en een bereik per soort (10.5). Gevels en eindpanden houden de blik tegen. De kegel wordt afgesneden waar de blik een gevel raakt, met dezelfde botsvormen als in `world/collision.ts`. Stilstaande drukte (eters, kraampjes) houdt de blik niet tegen, maar verbergt wel (zie *De massa*).

- **Regen** maakt het bereik korter: bij een bui tot 60% (voorstel), geleidelijk met `game.weer.regen`. Zo staat het in de verhaalbijbel: "In de regen is het zicht korter".
- **Nacht** maakt het bereik korter buiten het licht van lampen en neon: 70% (voorstel). Onder een lamp ziet iedereen alles.
- **Omdraaien.** Een kijker draait zijn hoofd niet in één ruk. Een nieuwe kijkrichting volgt met hooguit 120° per seconde (voorstel), zodat de speler een draai ziet aankomen.

**Wat een kijker merkt.** Iedere kijker heeft een verborgen *merken*-waarde van 0 tot 1. Zolang Đức in de kegel staat en iets doet wat deze kijker niet mag zien, stijgt ze. Daarbuiten zakt ze langzaam terug. Hoe snel ze stijgt, hangt af van:

- **Afstand en plek in de kegel:** dichtbij en midden in de blik gaat snel, aan de rand en ver weg traag.
- **Wat Đức doet:** een *verdachte handeling* (de overdracht, zakkenrollen, tellen) telt voluit. Rennen, claxonneren of op een gestolen scooter rijden telt half, alleen bij een agent of bewaker. Gewoon lopen telt alleen bij een doelwit, en dan pas op korte afstand.
- **De massa:** staat Đức in de drukte (`duc.crowded`, hoofdstuk 5), dan merken kijkers hem veel trager (40%, voorstel). Achter zijn eigen klanten telt hij voor bewakers ook als "in de massa" (juli: de toeristen zijn zijn dekmantel).

Drie standen, die de speler alleen afleest aan de kegel en aan het lichaam van de kijker:

1. **Rustig** (onder 0,5): de kijker doet zijn eigen ding.
2. **Argwanend** (vanaf 0,5): hij stopt, draait zich naar Đức en kijkt langer en verder (bereik +30%).
3. **Gezien** (bij 1): de missie krijgt een gebeurtenis en beslist wat er gebeurt, volgens de missietabel (mislukking: nooit game over, altijd een prijs). De kijker blijft daarna argwanend.

**De aandacht van klanten (mei).** De verhaalbijbel: "Tijdens fixeracties moet Đức zijn klanten bezighouden met verhalen, eten of een tussenstop. Loopt hun aandacht op, dan zien ze wat ze niet mogen zien." Elke klantengroep (meestal twee mensen) heeft één verborgen *aandacht* van 0 tot 1. Die bepaalt waar ze kijken.

- **Bezig** (aandacht laag): ze kijken naar wat Đức hun gaf, het eten, de gevel, de rivier. Hun kegel is kort en wijst daarheen.
- **Rusteloos** (aandacht hoog): ze kijken rond en zoeken Đức. Hun kegel wordt langer, draait mee met waar Đức is, en ze lopen hem achterna als hij te ver weggaat (meer dan 15 m, voorstel).
- **Wat de aandacht laat stijgen:** tijd zonder gids. Staat Đức verder dan 6 m van zijn klanten, dan stijgt ze van 0 naar 1 in 40 seconden (voorstel). Dichtbij stijgt ze niet.
- **Wat haar laat dalen** (de drie middelen uit de verhaalbijbel):
  - **Vertellen:** de actieknop bij de klanten start een kort gidsverhaal (Ink, 1 à 3 zinnen). De aandacht valt naar 0 en blijft 20 seconden laag.
  - **Eten:** Đức zet ze aan een kraampje of eetstalletje. Zolang ze eten (60 seconden, voorstel) blijft de aandacht laag en kijken ze naar hun bord.
  - **Een tussenstop:** ze ergens laten wachten of fotograferen, bijvoorbeeld bij de bia hơi. Wat dat kost (een rondje: Geld −1), staat in de missie en niet hier.
- Een missie kan de aandacht ook zelf zetten. Jodie die "Karaoke! We have to!" roept, is een scène in Ink die de aandacht naar 1 zet.

**Volgen (juni).** Het doelwit loopt of rijdt een route. Om de 6 tot 10 seconden kijkt hij om (seedbaar), 1,5 seconden lang: zijn kegel draait naar achter. Staat Đức dan binnen 5 m in zijn blik, dan merkt hij. Raakt Đức hem kwijt, dan mislukt het volgen: meer dan 25 m ver, of 6 seconden uit zicht achter gevels. De verhaalbijbel: "te dichtbij en Lực kijkt om, te ver en hij verdwijnt in een steeg". In de regen is het bereik van het doelwit korter, en Đức mag dan claxonneren zonder op te vallen ("het geluid van de scooters dekt Đức af").

**Zakkenrollen (juni)** gebruikt hetzelfde: het slachtoffer heeft een kegel. Đức leidt hem af met een gidsverhaal of een gebaar, zodat zijn blik wegdraait. In dat venster grijpt hij met de actieknop ("de juiste seconde"). Het moment zelf en de keuze staan in hoofdstuk 11.

**Wat Ink krijgt.** In dit hoofdstuk nog niets. Hoofdstuk 11 bepaalt hoe een missie kijkers neerzet en welke gebeurtenis (*argwanend*, *gezien*, *kwijt*) welke knoop start. Voor het testen komt er een proefscène in het testpaneel (10.4).

### 10.2 Stijl

- **De kegel is een lichtvlek op de grond** (1.7): een plat waaiervormig vlak zonder textuur, met een kleur uit het palet die naar de rand en naar het einde toe vervaagt. Hij hangt net boven het wegdek, zoals de lichtvlekken uit hoofdstuk 6, en wordt bij gevels afgesneden.
- **Kleur per stand** (voorstel): rustig in het warme stadsgoud (`stad.hoofd`) en heel zacht; argwanend in het familiegeel (`familie.hoofd`) en duidelijker; gezien kort in het rood van de oude garde (`oudeGarde.accent`), dan terug naar argwanend. Hoe hoog *merken* staat, toont de vlek alleen door helderder te worden. Er komt geen balkje en geen uitroepteken.
- **Alleen in een missie.** Buiten missies (en buiten de proefscène) zijn er geen kegels. Het testpaneel kan ze tonen of verbergen.
- **Het lichaam vertelt het ook:** een argwanende kijker stopt en draait zijn hoofd en schouders naar Đức. Rusteloze klanten kijken op van hun bord en zoeken om zich heen.
- **De speler in de massa:** staat Đức verborgen in de drukte, dan wordt zijn dikkere contour (1.7) iets zachter. Dat is het enige teken dat hij opgaat in de massa.
- **Geluid:** geen alarmtoon. Bij *argwanend* klinkt alleen de omgeving iets zachter (de stad houdt de adem in, via de bestaande omgevingsbus). Bij *gezien* beslist de missie.

### 10.3 Klaar als

- [ ] In de proefscène zie je de kegels van Mark, Jodie en Lâm op de grond; gevels snijden ze af.
- [ ] Doe je de overdracht in hun blik, dan kleurt de kegel van argwanend naar gezien en draait de kijker zich naar Đức. Buiten hun blik merkt niemand iets.
- [ ] In de drukte of achter je klanten duurt het merkbaar langer voor iemand je ziet.
- [ ] Laat je de klanten alleen, dan worden ze rusteloos en zoeken ze je. Een gidsverhaal of een eetstalletje maakt ze weer rustig.
- [ ] Bij een bui en 's nachts buiten de lampen zijn de kegels zichtbaar korter.
- [ ] Een doelwit volgen: kom je te dichtbij als hij omkijkt, dan merkt hij je; blijf je te ver, dan ben je hem kwijt.
- [ ] Met 6 kijkers in beeld haalt het spel nog 30 beelden per seconde op je iPhone.

### 10.4 Bouwopdracht voor Claude Code

```text
Eerste deel van mijlpaal 3 (missietest). Lees hoofdstuk 10 (Zichtkegel en aandachtsmeter) in docs/stijl-en-gdd.md, plus 1.7, 5.1 en 6.1.

Opdracht:
1. Zicht: een pure module src/npc/zicht.ts. Een kijker (soort, positie, kijkrichting, hoek, bereik) en een functie die zegt of een punt in de kegel ligt en hoe goed (afstand, plek in de blik), met gevels als blokkade (world/collision.ts), en bereik volgens regen en nacht. Tests.
2. Merken: per kijker de waarde 0–1 en de drie standen (rustig, argwanend, gezien), met de factoren uit 10.1 (handeling, rennen, massa) en het langzaam omdraaien. Pure stapfunctie en tests.
3. Tekenen: de kegels als lichtvlek op de grond, afgesneden door gevels, met de kleuren uit 10.2. Hooguit 6 kijkers; testpaneel: kegels tonen of verbergen.
4. Klanten: een klantengroep met aandacht (bezig, rusteloos), die volgt als Đức te ver gaat. Vertellen met de actieknop en eten aan een stalletje laten de aandacht zakken.
5. Proefscène in het testpaneel, "De overdracht" (mei): Mark en Jodie aan een bún chả-stalletje, Lâm in een deuropening verderop. De overdracht = de actieknop 2 seconden vasthouden bij Lâm. Het paneel toont merken en aandacht als getal (alleen daar).
6. Volgen: een doelwit dat een route loopt en omkijkt; merken bij te dichtbij, kwijt bij te ver of te lang uit zicht. Proefscène in het testpaneel.

Werk in kleine stappen. Na elke stap: publiceer, geef me de link en zeg wat ik moet controleren.
```

### 10.5 Beslist op 10 december 2026

| Onderwerp | Voorstel |
| --- | --- |
| Kegel per soort (hoek, bereik) | Klant 70°, 8 m · doelwit 90°, 7 m (alleen tijdens omkijken) · slachtoffer 60°, 4 m · bewaker 60°, 12 m · agent 70°, 14 m · contact 60°, 6 m (voorstel, stap 5) |
| Licht 's nachts | Een lichtvlek onder elke straatlamp (straal 4,5 m, volle kern tot 60%) en bij de sleutelpanden (3 m) heft het nachtbereik op; de kegel reikt daar verder (voorstel, bij stap 4) |
| Proefscène Volgen | Lực begint 8 m vóór Đức en loopt 1,2 m/s (Đức 1,5) langs de rand van de rijweg naar de dichtste zijstraat 40–120 m verder, en daar tot 12 m in. Hij blijft staan om om te kijken; zijn kegel is er alleen tijdens het omkijken (de draai van 180° duurt 1,5 s, daarna 1,5 s kijken). Haalt hij het einde zonder te merken: gelukt (voorstel) |
| Proefscène De overdracht | Lâm 5 m verder dan het stalletje, in een deuropening aan dezelfde kant: buiten de kegel van etende klanten; rusteloze klanten zien de overdracht binnen de 2 s (eerst 8 m: dan werden ze hooguit argwanend). De knop 2 s vasthouden binnen 1,6 m van Lâm; loslaten begint opnieuw (voorstel) |
| Snelheid van merken | Van 0 naar 1 in 1,5 s bij een verdachte handeling dichtbij en midden in de blik; aan de rand of ver weg 4 s; zakt 0,15 per seconde |
| De massa | Kijkers merken Đức in de drukte aan 40% van de snelheid |
| Regen en nacht | Bereik tot 60% bij een volle bui; 70% 's nachts buiten het licht van lampen |
| Aandacht van klanten | Stijgt van 0 naar 1 in 40 s als Đức verder dan 6 m weg is; vertellen zet ze op 0 voor 20 s; eten houdt ze 60 s laag; ze volgen vanaf 15 m |
| Volgen | Omkijken om de 6–10 s, 1,5 s lang; merken binnen 5 m; kwijt bij meer dan 25 m of 6 s uit zicht |
| Gewone voetgangers | Zijn geen kijkers. Een scooter nemen of iemand aanrijden blijft geregeld zoals in hoofdstuk 5 (Rep −1), zonder kegels |
| Hoeveel kijkers | Hooguit 6 tegelijk |

## 11. Missiesjabloon

> **Goedgekeurd op 11 dec. 2026**, met de voorstellen uit 11.5. Gebaseerd op de verhaalbijbel: het sjabloon per missie (tabblad Missies: kop, doel, verloop, gameplay, keuzes en gevolgen, mislukking, zaadjes), de volgorde van een maand (tabblad Mei 2010) en de kernmissie *Bún chả en een envelop*, die hier als eerste echte missie gebouwd wordt. Wat de verhaalbijbel openlaat, staat in 11.5.

**Doel:** één vorm waarin elke missie uit de verhaalbijbel past, zodat een missie schrijven neerkomt op een gegevensblok plus Ink, en niet op nieuwe code. Het sjabloon koppelt de gereedschappen uit hoofdstuk 10 (kijkers, klanten, overdracht, volgen) aan Ink en aan de meters uit hoofdstuk 9. **Pijlers:** 1 (elke missie heeft een gidslaag en een fixerlaag) en 2 (nooit game over, altijd een prijs). Pijler 3 blijft gelden: geen doelbalkje, geen score; de speler leest af in de wereld en in zijn notitieboek. **Mijlpaal:** 3, missietest. Klaar is de mijlpaal als *Bún chả en een envelop* van begin tot einde speelbaar is op de iPhone.

### 11.1 Ontwerp

**Wat een missie is.** Een missie bestaat uit twee delen:

- **Een gegevensblok** (TypeScript, puur) met de kop uit de verhaalbijbel: id, maand, soort, titel, moment en duur; wanneer ze beschikbaar is; waar ze begint; haar stappen; en welke Ink-knoop bij welke gebeurtenis hoort.
- **Ink** voor alles wat gezegd en gekozen wordt: de dialoog, de keuzes en de gevolgen voor de meters (`verschuif`, `klus`, `spoor` uit hoofdstuk 9). Het gegevensblok verandert zelf nooit een meter.

**Soorten** (verhaalbijbel): kernmissie, kernmoment, factieklus (oude garde of nieuw geld), toeristenklus, ziekenhuisbezoek. Later komen de zijmissies erbij (Open beslissingen), in dezelfde vorm.

**Levensloop van een missie.**

1. **Verborgen:** nog niet aan de beurt.
2. **Aangeboden:** iemand heeft de opdracht gegeven (een Ink-scène, een telefoontje). Ze staat in het notitieboek, met de deadline.
3. **Bezig:** de speler is bij het beginpunt geweest of heeft de eerste stap gezet. Er loopt hooguit één missie tegelijk (voorstel); de andere wachten.
4. **Afgerond:** gelukt of mislukt. Beide zijn een einde met een prijs; de missie komt niet terug. Er is geen opnieuw proberen: wat de speler deed, blijft staan (pijler 2).

**Volgorde in een maand** (verhaalbijbel, mei): de kernmissie eerst, dan het kernmoment, dan in vrije volgorde de twee factieklussen en de toeristenklus, en het ziekenhuisbezoek als laatste. Het gegevensblok zegt dit met `na` (welke missies eerst afgerond moeten zijn). De maand heeft drie speldagen (hoofdstuk 5); de deadline is de laatste dag. Wat dan nog openstaat, mislukt volgens de missietabel, vóór de maandafsluiting (hoofdstuk 9).

**Moment van de dag.** Een missie heeft een venster ("ochtend", "avond", "vrijdagavond nachtmarkt"). Buiten dat venster staat ze in het notitieboek met "tonight" of "tomorrow morning", en het beginpunt doet niets. Wachten kan door de tijd te laten lopen (de klok uit hoofdstuk 5), of met een bankje bij het bia hơi-zaakje dat de klok naar het volgende venster zet (voorstel).

**Stappen.** Het verloop uit de verhaalbijbel wordt een lijst stappen. Elke stap heeft één soort, met één ding dat hem afrondt:

| Soort stap | Wat de speler doet | Afgerond als | Gereedschap |
| --- | --- | --- | --- |
| `ga` | Naar een plek gaan | Đức is binnen 3 m van de plek (voorstel) | Lampion boven het doel (hoofdstuk 5) |
| `praat` | Een gesprek of keuze | De Ink-knoop is uit | Hoofdstuk 7 |
| `tafel` | Een theemoment | De Ink-knoop is uit | Hoofdstuk 8 |
| `begeleid` | Klanten meenemen naar een plek | De klanten zijn binnen 4 m van de plek (voorstel) | Klanten en aandacht (10.1) |
| `geef` | Een overdracht: de actieknop 2 s vasthouden bij iemand | Klaar | De overdracht (10.4 stap 5) |
| `volg` | Iemand volgen | Hij is aangekomen | Volgen (10.4 stap 6) |
| `wacht` | Wachten tot een uur | De klok is zover | Hoofdstuk 5 |

Een stap kan **kijkers** neerzetten (hooguit 6, hoofdstuk 10) en een eigen **opstelling**: wie waar staat (Mark en Jodie, Lâm, de boodschapper aan de overkant). Personages met een naam staan in de wereld zoals Bà Hạnh nu al (`personen.ts`).

**Gebeurtenissen naar Ink.** Hoofdstuk 10 geeft gebeurtenissen: *argwanend*, *gezien*, *kwijt*, *aangekomen*, en voor klanten *rusteloos* en *volgen*. Het gegevensblok zegt per stap welke gebeurtenis welke Ink-knoop start. Wat niet genoemd wordt, doet niets. Een knoop kan de missie laten mislukken (zie hieronder) of gewoon een zin zijn ("Jodie: Where did you go?").

**Ink en de missie.** Ink krijgt drie functies erbij (EXTERNAL, zoals in 7.1):

- `bied(id)`: de missie wordt aangeboden (Bà Hạnh geeft de opdracht in K2; Lâm belt).
- `gelukt()` en `mislukt()`: de lopende missie is afgerond. Een missie zonder `mislukt()` eindigt als gelukt na haar laatste stap.
- `missie(id)`: geeft de stand (`"verborgen"`, `"aangeboden"`, `"bezig"`, `"gelukt"`, `"mislukt"`), zodat latere scènes kunnen terugverwijzen ("Je werd gezien bij de karaoke van Lâm").

De controle uit hoofdstuk 7 (`verhaal.test.ts`) speelt ook de missieknopen langs alle keuzepaden en meldt een `bied`, `missie` of stap met een onbekende id.

**Mislukking (pijler 2).** Nooit game over. Elke missie heeft in haar gegevensblok een mislukkingsknoop met de prijs uit de verhaalbijbel (bijvoorbeeld *Bún chả*: geen fooi, Rep −2, de envelop komt wel aan). Mislukken kan op drie manieren: een gebeurtenis die de missietabel zo noemt (*gezien* door Mark en Jodie), een keuze in Ink, of de deadline. Na de mislukking loopt het verhaal gewoon door.

**Het notitieboek.** Het notitieboek (hoofdstuk 5) krijgt een bladzijde *This month*:

- de aangeboden en lopende missies, met hun titel in Đứcs woorden en de deadline ("Cô Lan, night market. Before Friday ends.");
- afspraken en schulden die Ink er met een tag in schrijft: `# notitie: Bà Hạnh: the interest does not sleep.` (dat vraagt hoofdstuk 7: terugbladeren kan niet in het tekstvak);
- afgeronde missies doorgestreept, zonder te zeggen of ze gelukt zijn.

Op de kaart staat het beginpunt van elke aangeboden missie; tik je erop, dan verschijnt de lampion (zoals nu bij de sleutelpanden). Tijdens een missie wijst de lampion vanzelf naar de volgende `ga`- of `begeleid`-plek.

**Opslaan.** De stand van elke missie, de lopende stap en de notities gaan mee in de save (zoals de Ink-stand in hoofdstuk 9). Een missie die bezig was bij het afsluiten, begint na het laden opnieuw bij haar huidige stap, met de kijkers opnieuw neergezet (voorstel; het volledige opslaan komt in hoofdstuk 14).

**De eerste missie: *Bún chả en een envelop* (mei).** Het verloop uit de verhaalbijbel, als stappen op onze kaart:

| Stap | Soort | Wat er gebeurt |
| --- | --- | --- |
| 1 | `praat` | Mark en Jodie ophalen bij hun hotel (een deur aan Hàng Bạc bij Mã Mây, voorstel). Het hotel is het beginpunt, dus de eerste stap is het gesprek daar |
| 2 | `begeleid` | Naar een bún chả-stalletje; aan tafel zetten zoals in hoofdstuk 10 (eten) |
| 3 | `praat` | Gidsdialoog bij het eten ("Dip the meat, then the noodles"), Mark vraagt naar de tas |
| 4 | `begeleid` | Naar de karaokebar van Lâm, met de envelop in de tas |
| 5 | `praat` | Jodie: "Karaoke! We have to!" De keuze uit de verhaalbijbel: afleiden naar een bia hơi-hoekje, meenemen naar binnen, of achterlaten met een smoes |
| 6 | `geef` | De overdracht bij Lâm. Mark en Jodie kijken mee afhankelijk van de keuze: aan het bia hơi-hoekje bezig, binnen vlakbij (riskant), achtergelaten met stijgende aandacht. *Gezien* door Mark of Jodie = mislukking |
| 7 | `praat` | Lâm geeft een pakje terug voor Bảo |
| 8 | `praat` | De boodschapper aan de overkant: "Karaoke at two in the afternoon, Đức?" Liegen of negeren |
| 9 | `praat` | Afsluiting van de rondleiding en de fooi |

De meters per keuze staan in de verhaalbijbel en worden in Ink geschreven. Na deze missie biedt K2 (Bà Hạnh, al gebouwd als proef in hoofdstuk 9) de eerste aflossing aan met `bied("og_aflossing")`.

### 11.2 Stijl

- **Geen missiescherm.** Geen titelkaart, geen "Mission complete", geen sterren. Een missie begint met een zin en eindigt met een zin. Alleen de titel staat in het notitieboek, in Đứcs handschrift (een gewone letter tot de vormgeving van het notitieboek er is).
- **De lampion** (hoofdstuk 5) is het enige teken in de wereld, en alleen als de speler hem aanzet of een missie loopt.
- **Mislukking klinkt niet als een fout.** Geen rood scherm of buzzer. De wereld reageert: Mark en Jodie lopen weg, het hotel stuurt niemand meer. De prijs merkt de speler later (minder fooi, een kille thee).
- **De kegels** uit hoofdstuk 10 zijn er alleen tijdens een stap met kijkers.
- **Tekst in het spel** is Engels (beslissing 9 dec.); de notities ook.

### 11.3 Klaar als

- [x] In het notitieboek staat onder *This month* de kernmissie met haar deadline; tik je op het beginpunt, dan wijst de lampion de weg.
- [x] *Bún chả en een envelop* is van begin tot einde speelbaar: ophalen, eten, naar de bar, de keuze bij de karaoke, de overdracht, de boodschapper, de fooi.
- [x] Elke keuze bij de bar geeft een andere overdracht: veilig bij het bia hơi-hoekje, riskant binnen, of klanten die rusteloos worden.
- [x] Zien Mark of Jodie de overdracht, dan breken ze de rondleiding af. Het verhaal loopt door; K2 volgt nog steeds.
- [x] Na K2 staat de klus van de oude garde in het notitieboek. Laat je ze liggen tot de laatste dag, dan mislukt ze volgens de tabel voor de maandafsluiting.
- [x] Opslaan en laden midden in de missie zet je terug bij de stap waar je was.
- [x] De controle uit hoofdstuk 7 speelt alle missieknopen en meldt een fout bij een onbekende missie.

### 11.4 Bouwopdracht voor Claude Code

```text
Tweede deel van mijlpaal 3 (missietest). Lees hoofdstuk 11 (Missiesjabloon) in docs/stijl-en-gdd.md, plus hoofdstuk 10, 9.1 en 7.1.

Opdracht:
1. Missiemodel: een pure module (src/missie/) met het gegevensblok, de levensloop (verborgen, aangeboden, bezig, afgerond), de stappen en hun afronding, `na` en de deadline. Tests.
2. Ink: EXTERNAL bied, gelukt, mislukt, missie. Gebeurtenissen uit hoofdstuk 10 starten de knopen uit het gegevensblok. De controle kent de missie-id's.
3. Notitieboek: de bladzijde This month (missies, deadlines, notities via # notitie:), beginpunten op de kaart, lampion volgt de lopende stap.
4. Bún chả en een envelop: gegevensblok en Ink (Engels), met de opstelling op Hàng Bạc. Van begin tot einde speelbaar.
5. Deadline en mislukking: open missies mislukken vóór de maandafsluiting; K2 biedt de eerste aflossing aan.
6. Opslaan: missiestand, stap en notities in de save.

Werk in kleine stappen. Na elke stap: publiceer, geef me de link en zeg wat ik moet controleren.
```

### 11.5 Beslist op 11 december 2026

| Onderwerp | Voorstel |
| --- | --- |
| Eén missie tegelijk | Er loopt hooguit één missie; een tweede kan pas starten als de eerste afgerond is |
| Afronden van een stap | `ga`: binnen 3 m van de plek · `begeleid`: de klanten binnen 4 m van de plek |
| Wachten | Een bankje bij het bia hơi-zaakje zet de klok naar het volgende venster van een aangeboden missie |
| Ligging op onze kaart | De kaart is alleen Hàng Bạc (en het spoorsteegje). Het hotel van Mark en Jodie, de karaokebar van Lâm en het bia hơi-hoekje komen aan Hàng Bạc, de bar bij de opening van Tạ Hiện (de barstraat uit de factieklus van nieuw geld). Zie *Afwijkingen*; de verhaalbijbel zegt Hàng Buồm |
| Na laden | Een lopende missie begint opnieuw bij haar huidige stap, met de kijkers opnieuw neergezet. In de save (stap 6): stand per missie, lopende stap, de keuze (`# keuze:`), de notities, de wachtende knopen en `maandWacht`. Een praat- of tafelstap begint haar gesprek opnieuw; Mark en Jodie staan bij een meeloopstap naast Đức |
| Mislukte missie | Komt niet terug; geen opnieuw proberen |
| Notities | Ink schrijft ze met `# notitie:`; het notitieboek toont de laatste 12 (voorstel) |
| Bún chả: ligging (stap 4, voorstel) | Hotel 5 m west van Mã Mây (noordkant); karaokebar 3 m oost van Tạ Hiện (noordkant); bia hơi-hoekje 3 m west van Đinh Liệt (zuidkant, schuin over de bar); het bún chả-stalletje is het eetplekje het dichtst bij 55% van de weg van de bar naar het hotel, minstens 20 m van beide |
| Bún chả: venster | Overdag, 7–19 u (het spel begint om 7:00) |
| Bún chả: meelopen | Bij een `begeleid`-stap lopen Mark en Jodie achter Đức aan (1,6 m, hooguit 1,7 m/s). Rent Đức weg, dan raken ze achter en stijgt hun aandacht |
| Bún chả: de keuze bij de bar | Ink zet `# keuze: bia`, `binnen` of `toilet`; de overdrachtsstap zet Mark en Jodie daarnaar neer. **Bia hơi**: aan het hoekje met bier (60 s rust), ver weg: veilig. **Binnen**: 3 m van Lâm, een liedje kiezen (4 s), opgewonden (aandacht begint op 0,3 en stijgt ook dichtbij): ongeveer 12 s om te geven. **Toilet**: ze wachten 3 m verder op de stoep, wantrouwig (aandacht stijgt meteen): ongeveer 20 s. Zien kan alleen dichtbij (merken in 2 s vraagt een blik midden en kort), dus het verschil zit in de tijd |
| Bún chả: argwanend | Geen zin bij *argwanend* tijdens de overdracht: een gesprek onderbreekt het vasthouden. De gele kegel waarschuwt; *rusteloos* geeft wel een zin ("That's a long toilet.") |
| Bún chả: deadline | Niet gedaan voor het einde van de maand: Bảo belt ("The envelope is still in your bag, em."), NG −1. De verhaalbijbel zegt hier niets over; voorstel volgens pijler 2 (altijd een prijs) |
| Deadline (stap 5) | Na elke speldag mislukt wat zijn deadline haalde (`deadline`). Na de laatste dag wacht de maandafsluiting (`maandWacht`) tot de mislukkingsknopen gespeeld zijn: eerst de prijs, dan het zwarte scherm van de nieuwe maand |
| K2 en de kernmissie | Zolang *Bún chả* aangeboden of bezig is, stuurt Bà Hạnh Đức weg ("Come back when it is done."). K2 biedt daarna `og_aflossing` aan en schrijft de notitie "the interest does not sleep" |
| OG mei: Cô Lan (voorstel) | Haar chè-kraampje staat aan het westeinde van Hàng Bạc, 6 m van de opening van Hàng Đào, waar de nachtmarkt begint (zie *Afwijkingen*). Venster vrijdag- en zaterdagavond 18–02 u. Stappen: gesprek met Cô Lan (Khoa knipoogt vanaf de overkant), naar de zilverwinkel, Tùng neemt het geld aan (de voordeur: de achterdeur bestaat nog niet). Elke keuze telt als gedane klus (`klus("og")`); uitstel geeft Tùngs "Soft hands" |
| Bún chả: mislukt | Gezien: Rep −2, geen fooi, spoor `hotel` (het hotel stuurt niemand meer), NG +2 (de envelop komt aan) |

## 12. Lotsysteem: Xin xăm en Bói Kiều

> **Goedgekeurd op 11 dec. 2026**, met de voorstellen uit 12.5; de tempel staat aan het meer, dat eerst als nieuwe testplek gebouwd wordt (`?plek=meer`). Gebaseerd op de verhaalbijbel: tabblad Verhaalbijbel (*Subtiele signalen*: Xin xăm en Bói Kiều; flashbacks met een Kiều-motief), Mei 2010 (*De tempel op het meer* en *De eerste envelop*, met de drie lotversjes van de tempelwachter en de ontwerpnotities), Juni tot Oktober (Bói Kiều bij elk ziekenhuisbezoek; vanaf juli opent het vers een flashback), Locaties (de koker met bamboestokjes, Hoàn Kiếm) en Productieoverzicht (beide systemen komen in mei). Wat de verhaalbijbel openlaat (grenzen, aantallen, de plek op onze kaart), staat als voorstel in 12.5.

**Doel:** de speler voelt hoe het met zijn inzetten staat zonder één getal te zien. Twee rituelen lezen de verborgen meters af: **Xin xăm** (een lotstokje in een tempel) voor Thanh, Tí en het huis, en **Bói Kiều** (een vers uit *Truyện Kiều* aan het ziekenbed) voor de argwaan. **Pijler:** 3 (kijken in plaats van uitleggen). **Mijlpaal:** 4, maand mei. Klaar is dit hoofdstuk als de speler in de tempel een stokje kan schudden en het versje klopt met de meter waarnaar hij vroeg, en als een Kiều-vers de argwaan en het wantrouwende kamp volgt.

### 12.1 Ontwerp

**Twee rituelen, twee soorten tekst.**

| | Xin xăm | Bói Kiều |
| --- | --- | --- |
| Waar | Een tempel: Đức schudt een koker met genummerde bamboestokjes tot er één uitvalt | Het ziekenbed: Thanh (vanaf juni Đức zelf) slaat *Truyện Kiều* willekeurig open en leest voor |
| Vraag | Đức kiest: Thanh, Tí of het huis | Geen vraag: het boek kiest |
| Leest af | De meter van die vraag: Th, Tí of Bu | Ag, en welk kamp Đức het minst vertrouwt (OG of NG) |
| Uitkomst | Gunstig, gemiddeld of ongunstig | Rustig, onrust, gevaar; bij onrust en gevaar een vers over het wantrouwende kamp |
| Tekst | Eigen versjes voor het spel, geen echte tempelteksten (ontwerpnotitie verhaalbijbel), in het Engels | Echte verzen uit *Truyện Kiều*: Vietnamees met de Engelse vertaling eronder (7.1), gekozen met een vertaler |
| Wanneer | De toeristenklus *De tempel op het meer* (mei) introduceert het; daarna kan Đức terugkomen | Elk ziekenhuisbezoek (hoofdstuk 13); vanaf juli opent het vers een flashback |

**Xin xăm, hoe het speelt.**

1. Đức spreekt de tempelwachter aan (actieknop). Hij koopt een wierookstokje (gratis, voorstel) en kiest zijn vraag: *How is my father?*, *Will Tí come home?*, *Will the house stand?*
2. Het beeld gaat via zwart naar het **tempelbeeld** (zoals het tafelbeeld, hoofdstuk 8): het altaar, de wierook, de koker in Đứcs handen. De speler **houdt de actieknop vast**: de koker schudt en ratelt; na 1,5 tot 3 s (voorstel, seedbaar) valt er één stokje uit. Loslaten is goed: dan schudt hij opnieuw.
3. Het nummer van het stokje (1–100) staat even groot in beeld. De tempelwachter neemt het en leest het versje voor; het versje staat gecentreerd zoals een vers (7.1), alleen in het Engels.
4. Đức zegt er hooguit één zin op. Geen uitleg, geen getal.

**Het versje volgt de meter**, niet het nummer: het nummer is versiering (seedbaar per maand, dag en vraag, zodat het niet verandert als de speler herlaadt). Drie banden per meter (voorstel 12.5): **ongunstig** 0–3, **gemiddeld** 4–5, **gunstig** 6–10, omdat een inzet in oktober redbaar is vanaf 6. Per vraag en band een handvol versjes; Ink kiest er één (shuffle), zodat dezelfde stand niet steeds dezelfde zin geeft. De drie versjes uit de verhaalbijbel horen bij Thanh:

| Band | Versje (tempelwachter, verhaalbijbel) | Engels in het spel |
| --- | --- | --- |
| Gunstig | De rivier keert terug naar haar bedding. | *The river returns to its bed.* |
| Gemiddeld | De boom staat nog, maar de wortels zijn ziek. | *The tree still stands, but the roots are sick.* |
| Ongunstig | Het blad is al geel, en het is nog geen herfst. | *The leaf is already yellow, and it is not yet autumn.* |

**Bói Kiều, hoe het speelt.** Het spel bepaalt een **groep** uit de meters; Ink kiest daarin een vers. Het vers verschijnt zoals in 7.1 (gecentreerd, Vietnamees, vertaling eronder, blijft staan tot een tik). Thanh legt de parallel met Kiều nooit uit.

| Groep | Wanneer (voorstel 12.5) | Soort vers |
| --- | --- | --- |
| Rustig | Ag 0–2 | Rust, het lot, geduld |
| Onrust, oude garde | Ag 3–4 en OG lager dan NG | Bedrog dat stil blijft, een vriendelijk gezicht dat onthoudt (Hoạn Thư) |
| Onrust, nieuw geld | Ag 3–4 en NG lager dan of gelijk aan OG | Wie redding belooft en verkoopt (Sở Khanh, Tú Bà) |
| Gevaar, oude garde | Ag 5 of hoger en OG lager | Zoals bij onrust, dreigender |
| Gevaar, nieuw geld | Ag 5 of hoger en NG lager of gelijk | Zoals bij onrust, dreigender |

Bij gelijke OG en NG telt het kamp van de laatste factieklus (zoals *betrapt* in 9.1). **Flashbacks** (juli tot oktober) openen met een vast vers bij hun Kiều-motief, niet met een groep: dat regelt het hoofdstuk over de flashbacks; dit hoofdstuk zorgt dat een vast vers op dezelfde manier getoond wordt.

**Ink.** Twee functies erbij (EXTERNAL, 7.1):

- `lot(vraag)` met `"thanh"`, `"ti"` of `"huis"` geeft `"gunstig"`, `"gemiddeld"` of `"ongunstig"`;
- `kieu()` geeft de groep: `"rustig"`, `"onrust_og"`, `"onrust_ng"`, `"gevaar_og"`, `"gevaar_ng"`.

De versjes en verzen staan in `ink/xinxam.ink` en `ink/kieu.ink`, één knoop per vraag of groep. Een scène (de toeristenklus, het ziekenhuis) springt erheen; de lotsystemen veranderen zelf nooit een meter. De controle (7.1) speelt elke band en groep en meldt een groep met minder dan twee versjes of verzen.

**De toeristenklus *De tempel op het meer* (mei).** Ze gebruikt het missiesjabloon (hoofdstuk 11): een klein gezelschap ophalen, meenemen naar de tempel, de legende vertellen, en in de tempel vraagt een toerist "What is he doing with the sticks?". Đức legt het uit en doet het zelf (de vraag over zijn vader ligt vast). De keuze bij het vertalen voor de toeristen: als goed nieuws (Rep +1, Geld +1) of eerlijk (Rep +1). Geen mislukking: het is een rustmissie. Daarna herkent de tempelwachter Đức (zaadje).

**Opslaan.** Wanneer Đức voor het laatst schudde (één vraag per speldag, voorstel) gaat mee in de save. De rest staat in Ink.

### 12.2 Stijl

- **Het tempelbeeld** is een set in de stijl van het tafelbeeld: rood gelakt altaar, goud alleen in de zone van de oude garde (de tempel ligt in de oude stad), wierook als dunne cilinders met een gloeiend puntje, rook als enkele grijze bollen die opstijgen en vervagen. De koker is een cilinder, de stokjes dunne dozen. Geen texturen (1.2), geen tekst op de stokjes behalve het nummer in de interface.
- **Geluid:** het ratelen van bamboe bij het schudden (sneller naarmate het langer duurt), één tik als het stokje valt, een gong bij het binnengaan (1.5: "een gong bij de tempel"). Eerst tijdelijke WebAudio-klanken, zoals in hoofdstuk 8.
- **Het versje** staat gecentreerd in Be Vietnam Pro, kleiner dan een Kiều-vers en zonder Vietnamese regel. Het nummer van het stokje staat erboven in grijs.
- **Een Kiều-vers** blijft zoals in 7.1: Vietnamees groot, Engels eronder. Geen naam, geen portret.
- **Geen meterwoorden.** Nergens staat "gunstig" of een kleur die goed of slecht betekent.

### 12.3 Klaar als

- [x] In de tempel kies je een vraag, houd je de knop vast tot er een stokje valt, en hoor en lees je het versje.
- [x] Met de meterschuiven in het testpaneel geeft elke band van Th, Tí en Bu een ander soort versje; dezelfde stand geeft niet steeds dezelfde zin.
- [x] Na herladen heeft hetzelfde stokje hetzelfde nummer; een tweede vraag op dezelfde dag kan niet.
- [x] Met Ag, OG en NG in het testpaneel geeft Bói Kiều een vers uit de juiste groep, in het Vietnamees met de vertaling.
- [x] *De tempel op het meer* is van begin tot einde speelbaar, met de keuze bij het vertalen.
- [x] De controle speelt alle versjes en verzen en meldt een lege groep.

### 12.4 Bouwopdracht voor Claude Code

```text
Eerste deel van mijlpaal 4 (maand mei). Lees hoofdstuk 12 (Lotsysteem) in docs/stijl-en-gdd.md, plus 7.1, 8.1 en 9.1.

Opdracht:
1. Het meer als nieuwe testplek (?plek=meer, zoals het spoorsteegje), uit OpenStreetMap:
   a. Đinh Tiên Hoàng langs de noordoosthoek van het meer: panden aan de stadskant, aan de meerkant een park met wandelpad, bomen, lantaarns en banken tot aan het water; het water houdt je tegen.
   b. De rode brug Thê Húc naar het eiland en Đền Ngọc Sơn, met Tháp Bút aan de oever.
2. Lotmodel: een pure module (src/lot/) met de banden voor Xin xăm (Th, Tí, Bu), de groep voor Bói Kiều (Ag, OG, NG, laatste klus), het seedbare stokjesnummer en één vraag per speldag. Tests.
3. Ink: EXTERNAL lot(vraag) en kieu(); ink/xinxam.ink en ink/kieu.ink; de controle speelt elke band en groep en meldt een groep met minder dan twee teksten.
4. Het tempelbeeld: een set in het tafelsysteem (altaar, wierook, koker), schudden door de knop vast te houden, het stokje valt, het nummer en het versje; tijdelijke klanken. **Gedaan (11 dec. 2026):** Ink-tags `# tempel: vraag`, `# schud`, `# tempel: uit`; de knop *Hold to shake* (of E/spatie vasthouden); het vallende stokje telt als de vraag van die dag. Proef: `test_tempel` (testpaneel, Lot).
5. De tempel Đền Ngọc Sơn met de tempelwachter: aanspreken, een vraag kiezen, schudden. **Gedaan (11 dec. 2026):** de wachter staat onder de veranda naast de deur (`TEMPEL_WACHTER`), knoop `wachter_praten` in `ink/tempel.ink`; wierook gratis, vier keuzes (drie vragen of *Not today*), Đức zegt na het versje één zin. Ink-functie `magLot()`: een tweede vraag op dezelfde dag weigert hij.
6. De toeristenklus De tempel op het meer: gegevensblok en Ink (Engels). **Gedaan (11 dec. 2026):** `tempel_meer` in missies.ts (vanzelf in mei, 8–18 u, begint aan het hotel aan Đinh Tiên Hoàng, `MEER_HOTEL`), `ink/tempel_meer.ink`: Ingrid, Paul en Lotte ophalen, begeleiden naar de brug (de legende van het teruggegeven zwaard), over de brug naar de tempel, Lotte vraagt naar de stokjes, Đức schudt (vraag over zijn vader) en vertaalt: goed nieuws Rep +1, Geld +1 of eerlijk Rep +1. Daarna `wachter_kent`: de wachter groet hem als gids. Nieuw in het model: `rust` (rustmissie: na de deadline verloopt ze stil, zonder mislukkingsknoop).
7. Bói Kiều-proef: een knop in het testpaneel die een vers uit de huidige groep toont (het ziekenhuis volgt in hoofdstuk 13). **Gedaan (11 dec. 2026):** *Speel Bói Kiều* speelt `test_kieu` als proef aan het ziekenbed (Thanh slaat het boek open, leest, legt niets uit); vijf knoppen zetten Ag, OG en NG op een stand per groep (`KIEU_PROEFSTANDEN` in lot.ts). Daarmee is hoofdstuk 12 gebouwd.

Werk in kleine stappen. Na elke stap: publiceer, geef me de link en zeg wat ik moet controleren.
```

### 12.5 Beslissingen (goedgekeurd op 11 dec. 2026)

| Onderwerp | Voorstel |
| --- | --- |
| De tempel op onze kaart | Beslissing: **eerst het meer als nieuwe testplek** (`?plek=meer`, src/world/hoGuom.ts uit OSM): Đinh Tiên Hoàng langs de noordoosthoek van Hoàn Kiếm, met het park aan de oever. De tempel is **Đền Ngọc Sơn** op het eiland, over de rode brug Thê Húc (stap 1b). Zie *Afwijkingen* |
| Hoe vaak | Eén vraag per speldag, overal na de toeristenklus; het wierookstokje is gratis |
| Banden Xin xăm | Ongunstig 0–3, gemiddeld 4–5, gunstig 6–10 (een inzet is redbaar vanaf 6). Begin mei: Th 6 gunstig, Tí 2 ongunstig, Bu 4 gemiddeld |
| Aantal versjes | Om te beginnen drie per vraag en band (27); de drie van de verhaalbijbel horen bij Thanh. Claude schrijft ze in het Engels, jij keurt ze |
| Groepen Bói Kiều | Ag 0–2 rustig, 3–4 onrust, 5 of hoger gevaar; bij onrust en gevaar het kamp met het laagste vertrouwen (gelijk: de laatste factieklus) |
| Verzen uit Kiều | Echte regels, met hun regelnummer. Claude stelt per groep twee verzen voor (10) met een Engelse vertaling; ze staan gemarkeerd als *na te kijken* tot een vertaler (of jij) ze bevestigt. Later zes tot acht per groep, zoals de ontwerpnotitie vraagt. **Stap 3 (11 dec. 2026):** in `ink/kieu.ink` staan er nu elf (rustig drie, de andere groepen twee), elk met regelnummer ("ca." waar het onzeker is) en vertaling, allemaal *na te kijken*; de 27 versjes van Xin xăm staan in `ink/xinxam.ink` |
| Schudden | Knop vasthouden; het stokje valt na 1,5 tot 3 s (seedbaar). Loslaten mag |
| Het nummer | 1–100, seedbaar per maand, dag en vraag, alleen versiering |

## 13. Ziekenhuisbezoek

> **Goedgekeurd op 11 dec. 2026**, met de voorstellen uit 13.5. Gebaseerd op de verhaalbijbel: tabblad Verhaalbijbel (het bezoek is verplicht en kost tijd; Thanhs meter; Bói Kiều aan het ziekenbed), Mei 2010 (*De eerste envelop*: verloop, kernzinnen, de keuze over het geld), Juni tot Oktober (één bezoek per maand, vanaf juli met een flashback), Locaties (Ziekenhuiscircuit: gangen vol brancards en matjes, twee patiënten per bed, familie die rijst kookt, tl-licht, regen tegen de ramen), Missies (de envelop en de klok van Th) en Productieoverzicht (zes bezoeken verplicht te zien; het ziekenhuis komt het vaakst terug: "investeer daar eerst in"). Wat de verhaalbijbel openlaat, staat als voorstel in 13.5.

**Doel:** elke maand eindigt aan het bed van Thanh. De speler ziet zonder getal hoe het met zijn vader gaat, betaalt de envelop (of kan het niet), en hoort een vers dat meer weet dan Thanh zegt. **Pijler:** 2 (elke keuze kost iets), met 3 (kijken in plaats van uitleggen) aan het bed. **Mijlpaal:** 4, maand mei. Klaar is dit hoofdstuk als *De eerste envelop* van begin tot einde speelbaar is, als laatste van de maand, en de maandafsluiting erna volgt.

### 13.1 Ontwerp

**Een aparte scène, geen plek op de kaart.** Het ziekenhuis ligt buiten de wijk (3.1). Đức loopt er niet heen: het bezoek opent het bedbeeld, een set in het tafelsysteem (8.1, set `bed`). De stad vervaagt naar zwart, een kaartje *The state hospital* (voorstel), dan het bed. Na het bezoek vervaagt het weer en volgt de maandafsluiting (9.1) met het maandscherm.

**Wanneer.** Het bezoek is het laatste wat je in een maand doet (5.1, 11.1):

- **Zelf gaan:** op de laatste speldag staat in het notitieboek de knop *Visit Ba*. Wie tikt, krijgt eerst één zin: *The month ends after this.* (voorstel). Daarna begint het bezoek; wat nog openstaat, mislukt erna volgens de missietabel.
- **Vanzelf:** heeft Đức het aan het einde van de laatste speldag niet gedaan, dan begint het vanzelf, vóór de maandafsluiting. Dat gebruikt de bestaande wachtrij (`maandWacht`): eerst de mislukkingsknopen, dan het bezoek, dan de afsluiting.
- **In het model:** een missie van soort `ziekenhuis`, één per maand, `verplicht: true` (nooit mislukt, nooit aangeboden: altijd open). Haar stappen zijn één praatstap: de Ink-knoop van die maand (`zh_mei`, later `zh_juni` …).

**Het verloop in mei** (*De eerste envelop*, 4–6 min):

1. Thanh ligt in de gang, op een brancard. Heeft Đức in de opening zijn fooi gegeven, dan ligt hij iets beter: aan het einde van de gang, bij het raam. (De opening bestaat nog niet; zie 13.5.)
2. Thanh vraagt naar zijn *Truyện Kiều*. Đức heeft het meegebracht en legt het op het nachtkastje. *"Did you bring my Kiều? Good. It's the only thing in this building that doesn't ask for money."*
3. Een arts blijft bij het bed staan. Je ziet alleen zijn witte mouwen en zijn handen; hij kijkt Đức niet aan. *"A scan tomorrow. If the family understands."* Đức schuift de envelop over de deken (`# envelop: arts`).
   - **Genoeg Geld (2 in mei):** de envelop gaat weg, Geld −2, Th +1 (`betaalEnvelop`, 9.1).
   - **Te weinig:** Đức heeft niets om te schuiven. De arts wacht één tel, schrijft iets en loopt door. Th −1 extra. Geen keuze: het spel beslist op het Geld.
4. Thanh heeft het gezien (alleen als er een envelop was): *"Where does that money come from, con?"*
   - **Liegen:** *"Tours. It's going well."* Thanh knikt, kijkt lang, vraagt niets meer. Geen meter; de leugen telt (`VAR thanh_leugens`, voor het morele spoor van later).
   - **De waarheid:** *"From a policeman. For Tí."* Thanh sluit zijn ogen: *"Then I already know which policeman. Careful with his tea."* Ag −1; het eerste teken van zijn verleden.
5. Thanh slaat het boek willekeurig open en leest voor: Bói Kiều (`-> kieu_vers ->`, hoofdstuk 12). Hij legt niets uit. *"Enough poetry. Go and sleep, con."*

Zonder envelop vervalt stap 4: Thanh vraagt dan niets, hij ziet dat Đức met lege handen staat (een eigen regel, voorstel: *"You look tired. Sit."*).

**Het bed als meter (pijler 3).** Zoals de thee de verhouding toont (8.1), toont het bed Th, zonder getal. Vijf standen (voorstel; banden zoals Xin xăm in 12.5):

| Teken | Th 0–1 | 2–3 | 4–5 | 6 | 7 |
| --- | --- | --- | --- | --- | --- |
| Waar | De gang, op een mat op de vloer | De gang, op een brancard | De gang bij het raam (of brancard) | Een bed, gedeeld met iemand anders | Een eigen bed bij het raam |
| Thanh | Ligt plat, ogen dicht tot hij spreekt | Ligt, hoofd opzij | Ligt, half overeind op een kussen | Zit overeind | Zit, benen over de rand |
| Infuus | Leeg zakje | Halfvol | Vol | Vol | Geen: hij heeft het niet meer nodig |
| Kom | Leeg | Een laagje rijstpap (cháo) | Rijstpap | Rijstpap met een ei | Fruit, gepeld |
| Handen | Blijven op de deken | Op de deken | Op het boek | Pakken het boek | Bladeren in het boek voor Đức er is |

De plek in mei is in de verhaalbijbel vast (de gang, of iets beter met de fooi); de tabel bepaalt de rest. Vanaf juni bepaalt het verhaal de plek (*Het lege bed*, verpleegster Hằng) en de tabel alleen Thanh, het infuus, de kom en zijn handen.

**De handelingen aan het bed** (zoals 8.1, Ink-tags):

| Tag | Wat je ziet |
| --- | --- |
| `# bed: gang` / `# bed: raam` / `# bed: uit` | Opent of sluit het bedbeeld; `raam` = de betere plek |
| `# boek: geef` | Đức legt het boek op het nachtkastje |
| `# boek: open` / `# boek: dicht` | Thanh (vanaf juni Đức) slaat het open; de bladzijden vallen; hij legt zijn hand erop |
| `# arts` / `# arts: weg` | De mouwen en handen van de arts komen van rechts in beeld en gaan weer |
| `# envelop: arts` | De envelop schuift over de deken naar de arts; zonder Geld blijft de hand van Đức leeg |

**Ink.** Eén nieuwe functie: `envelop()` betaalt de envelop van deze maand (`envelopNu`, één keer per maand) en geeft terug of het lukte. Een scène kiest daarop haar regels: `{ envelop(): … - else: … }`. De rest van de meters verschuift met `verschuif` zoals overal. De knopen staan in `ink/ziekenhuis.ink`; de controle speelt ze met en zonder Geld en met en zonder fooi.

**Vaste voorwerpen (zaadjes).** Het boek blijft vanaf mei op het nachtkastje, elke maand. Het nachtkastje heeft ruimte voor wat later komt: het glas water van Hằng (augustus), de karperlampion boven het bed (september).

**Later (niet in dit hoofdstuk):** de flashbacks die het vers vanaf juli opent (vier periodesets: een eigen hoofdstuk), de lopende gang en binnenplaats voor de kernmissie *Het lege bed* (juni, met Cò Lực en Ông Toàn), en de opening (scène 1).

### 13.2 Stijl

- **Het bedbeeld** volgt het tafelbeeld (8.2): perspectief, schuin van boven, vanaf de kant van Đức, wazige randen. Kleuren van het Ziekenhuiscircuit (1.3): tl-groen licht van boven, gelig wit beddengoed, betonnen muur en vloer. Thanh in de blauw-wit gestreepte pyjama (1.6), als handen, onderarmen en (vanaf de borst) een romp onder de deken; geen gezicht, dat staat in het portret.
- **De gang** achter het bed: een rij brancards en matjes die in de nevel verdwijnt, met donkere figuren (eenvoudige vormen, zoals de kijkers); één gaspitje met een pannetje waar damp vanaf komt. Bij `raam`: een raam met regenstrepen en de straatlantaarn erachter.
- **Licht:** één tl-buis boven het bed, die af en toe kort flikkert (seedbaar, niet storend). Bij nacht verder alleen het lampje van de gang.
- **De arts:** witte mouwen, een pen, de handen van iemand die haast heeft. Geen portret: in het tekstvak een silhouet met de naam *Doctor*.
- **Geluid** (1.9, tijdelijke WebAudio-klanken zoals in 8 en 12): het zoemen van de tl-buis, regen tegen het raam (bij `raam` of als het regent), een hoest verderop, het sissen van het gaspitje; het boek: bladzijden.
- **Geen meterwoorden**, zoals overal: geen "Th +1", geen kleur die goed of slecht betekent. Wat Geld kost, zie je aan de teller (ui/Geld.tsx).

### 13.3 Klaar als

- [x] Op de laatste speldag staat *Visit Ba* in het notitieboek; na één bevestiging opent het ziekenhuis.
- [x] Doet Đức het niet, dan begint het bezoek vanzelf aan het einde van de laatste dag, na de mislukkingsknopen en vóór de maandafsluiting.
- [x] *De eerste envelop* is van begin tot einde speelbaar: het boek, de arts, de envelop, de vraag over het geld, het vers.
- [x] Met Geld 2 of meer gaat de envelop weg en telt de Geld-teller af; met minder blijft de hand van Đức leeg en zegt Thanh iets anders.
- [x] Met de Th-schuif in het testpaneel verandert het bed (Thanh, infuus, kom, handen) zonder dat er een getal te zien is.
- [x] Na het bezoek volgt de maandafsluiting met het maandscherm, en de envelop wordt niet twee keer betaald.
- [x] Na herladen midden in de maand staat het bezoek nog open; na het bezoek is het gedaan.
- [x] De controle speelt `zh_mei` met en zonder Geld en met en zonder fooi.

### 13.4 Bouwopdracht voor Claude Code

```text
Tweede deel van mijlpaal 4 (maand mei). Lees hoofdstuk 13 (Ziekenhuisbezoek) in docs/stijl-en-gdd.md, plus 5.1, 8.1, 9.1, 11.1 en 12.

Opdracht:
1. Het bedbeeld: set `bed` in het tafelsysteem (sets.ts: bed, deken, nachtkastje, kom, infuus, boek; stijl Ziekenhuiscircuit), de gang of het raam erachter, de tl-buis die flikkert, tijdelijke klanken. Ink-tags `# bed: gang|raam|uit`. Proefknoop in het testpaneel. **Gedaan (11 dec. 2026):** `BED`, `BED_CAMERA`, `bedStijl` en `tlNiveau`/`hoestIn` (seedbaar flikkeren en hoesten) in sets.ts, `src/tafel/Bedbeeld.tsx`; Thanh ligt op een brancard, in de gang (andere brancards, een slaper op een mat, familie bij een gaspitje met damp) of bij het raam (regenstrepen, een lantaarn buiten). Klanken: zoem, regen of gaspitje, af en toe een hoest. Proef: `test_bed` in `ink/ziekenhuis.ink` (testpaneel, Lot: *Bedbeeld (ziekenhuis)*).
2. Het bed als meter: een pure module (zoals theetekens.ts) die Th omzet in de vijf standen; Thanhs handen en romp, het infuus, de kom. Testpaneel: Th-schuif. Tests. **Gedaan (11 dec. 2026):** `src/tafel/bedtekens.ts` (`bedStand`, `bedtekens(th, plek)`); Bedbeeld.tsx tekent per stand een houding (plat, hoofd opzij, half overeind met het boek op de deken, zittend met het boek in de handen, op de rand met het boek open op de knieën), het infuus (leeg, half, vol, geen), de kom (leeg, een laagje, rijstpap, met een ei, gepeld fruit). `# bed: th` laat ook de plek de tabel volgen: mat met een kartonnen doos, brancard, gedeeld bed (de buurman ligt andersom), eigen bed bij het raam; de camera zakt mee. Testpaneel (Lot): *Bed, Th* 0, 2, 4, 6, 7.
3. Handelingen aan het bed: `# boek: geef|open|dicht`, `# arts`, `# arts: weg`, `# envelop: arts`; Ink-functie `envelop()` (betaalt via envelopNu, één keer per maand). Tests. **Gedaan (11 dec. 2026):** `src/tafel/bedhandelingen.ts` (puur: waar het boek is, de arts, de envelop; duur en klanken), wachtrij `bedSpel` in tafel.ts; ook `# boek: tas` (het boek zit nog in Đứcs tas) en `# boek: open, duc` (Đức leest voor, vanaf juni). De arts schuift van rechts in beeld (witte mouwen, klembord) en neemt de envelop mee. Ink `envelop()` (`envelopBezoek` in maandSpel.ts, onthoudt of het betaald is). Het bed houdt de stand van Th van het moment dat het in beeld kwam: de envelop verandert Thanh pas bij het volgende bezoek. Personage `arts` (*Doctor*, silhouet). Proef: `test_bed` speelt plek, boek, arts, envelop en het vers.
4. De missie: soort `ziekenhuis` (verplicht, één per maand), de knop *Visit Ba* op de laatste speldag, vanzelf na de laatste dag (via maandWacht, na de mislukkingsknopen), daarna de maandafsluiting; in de save. **Gedaan (11 dec. 2026):** `MissieDef.verplicht` (wordt niet aangeboden of gemist, geen mislukkingsknoop) en `zh_mei` in missies.ts (proefscène in ink/ziekenhuis.ink; stap 5 schrijft haar uit). spel.ts: `kanBezoeken` (laatste speldag, geen andere missie bezig), `bezoekNu`, `bezoekVanzelf` (naKlok, na de mislukkingsknopen: een missie die nog liep mislukt), `naBezoek` (na het bezoek slaapt Đức, de maand sluit af). Notebook: de regel *Today. The month ends after it.* en de knop *Visit Ba* met bevestiging. De envelop wordt één keer betaald, ook als het bezoek vanzelf komt.
5. *De eerste envelop*: ink/ziekenhuis.ink `zh_mei` (Engels), met de Kiều-tunnel; personage `arts`; `VAR thanh_leugens`, `VAR opening_fooi` (testpaneel). De controle speelt alle paden. **Gedaan (11 dec. 2026):** `zh_mei` volgt 13.1: de plek (gang, of met `opening_fooi` het raam), het boek, de arts, de envelop; met Geld de geldvraag (*Tours* telt in `thanh_leugens`, *From a policeman* kost Ag −1 en geeft *Careful with his tea*), zonder Geld *You look tired. Sit.*; dan Thanh leest het vers en *Go and sleep, con.* De controle zet Ink-variabelen per wereld (`vars`: zonder en met fooi, met en zonder envelop); `zhmei.test.ts` speelt de vier combinaties en beide antwoorden. Testpaneel (Lot): *Speel De eerste envelop* en het vinkje `opening_fooi` (met de telling van de leugens).

Werk in kleine stappen. Na elke stap: publiceer, geef me de link en zeg wat ik moet controleren.
```

### 13.5 Beslissingen (goedgekeurd op 11 dec. 2026)

| Nr | Onderwerp | Voorstel |
| --- | --- | --- |
| 1 | Het ziekenhuis in beeld | Alleen het bedbeeld (set `bed`), geen lopende gang of plek op de kaart. De gang en binnenplaats komen met de kernmissie van juni |
| 2 | Hoe je erheen gaat | De knop *Visit Ba* in het notitieboek, alleen op de laatste speldag, met één bevestiging (*The month ends after this.*); anders vanzelf aan het einde van die dag |
| 3 | Na het bezoek | De maand sluit meteen af: wat nog open staat, mislukt eerst (mislukkingsknopen), dan de maandafsluiting. Wie het bezoek uitstelt, houdt dus tijd voor klussen |
| 4 | Naam en kaartje | *The state hospital*, zonder de echte naam van een ziekenhuis in Hanoi |
| 5 | De opening (fooi) | De opening bestaat nog niet. Tot dan zet `VAR opening_fooi` (standaard nee; schakelaar in het testpaneel) alleen de plek in mei (gang of raam); Th verschuift er nu niet door |
| 6 | Het bed als meter | Vijf standen op Th (0–1, 2–3, 4–5, 6, 7), zoals de tabel in 13.1: plek (alleen waar het verhaal niets vastlegt), houding, infuus, kom, handen |
| 7 | Te weinig Geld | Geen keuze: de arts loopt door, Th −1 extra (9.1), en Thanh stelt de geldvraag niet; een eigen zin in de plaats |
| 8 | De leugen | Geen meter; telt in `VAR thanh_leugens` voor het morele spoor (de eindes, later). De waarheid: Ag −1, zoals de verhaalbijbel |
| 9 | De arts | Personage *Doctor*, zonder portret (silhouet), alleen mouwen en handen in beeld |
| 10 | Wie het vers leest | In mei Thanh, vanaf juni Đức (verhaalbijbel); de flashbacks vanaf juli krijgen een eigen hoofdstuk, na de maand mei |

## 14. Opslaan, menu's en sprongmenu

> **Goedgekeurd op 12 dec. 2026**, met de voorstellen uit 14.5. De verhaalbijbel zegt niets over opslaan, menu's of een sprongmenu; dit hoofdstuk is daarom bijna helemaal voorstel (verzameld in 14.5). Wat er wel uit komt: het spel begint met de opening (Scène 1, beat 0: zwart, de titel **GTA HANOI**, dan *May 2010. Five months earlier.*), de startwaarden van de meters (tabblad Missies), en na een einde volgt alleen de titel en de aftiteling, zonder samenvatting (Scène 4). De vier routes van de balanstest (familie, oude garde, Bảo's man, dubbelspel; `src/game/balanstest.json`) geven de meterstanden voor het sprongmenu.

**Doel:** het spel als geheel bruikbaar maken op een telefoon: beginnen, verdergaan waar je was, een maand opnieuw doen, en (om te testen) meteen naar elk punt van het verhaal springen met geloofwaardige meters. **Pijler:** geen eigen pijler; het dient ze allemaal, en mag pijler 3 niet breken (geen meter in beeld, ook niet in een menu). **Mijlpaal:** 4, maand mei. Klaar is dit hoofdstuk als de speler het spel opent op een titelscherm, met *Continue* verdergaat waar hij was, en als de tester vanuit het sprongmenu in tien seconden bij elk onderdeel van mei staat.

### 14.1 Ontwerp

**Het titelscherm.** Bij het openen van de pagina, vóór de stad begint:

- Achter het scherm draait de stad al, stil (klok stil, geen speler), donker en wazig, op het uur van de save (of 's avonds bij een nieuw spel). Geen afbeelding: de titel **GTA HANOI** in Be Vietnam Pro.
- Knoppen: **Continue** (met eronder *May · Friday · 14:20*, uit de save), **New game**, en **Jump** (het sprongmenu, zie onder). Zonder save is er geen *Continue*.
- De eerste tik op het titelscherm geeft ook het geluid vrij (iPhone, `geluidVrijgeven`); daarom begint het spel nooit zonder een tik.
- **New game** met een bestaande save vraagt één keer: *This replaces your saved game.* (voorstel). Dan zwart, *May 2010.*, en Đức staat op donderdag om 7:00 voor het familiehuis met de startwaarden. Zolang de opening (Scène 1) niet bestaat, is dat het begin; daarna begint *New game* met de opening.

**Opslaan.** Wat er nu is (5.1, beslist), blijft: bewaren bij slapen, om de 2 minuten, en als de pagina naar de achtergrond gaat. Daarbij komt:

- **Eén spel, plus een begin per maand.** Er is één doorlopende save. Bij het begin van elke maand (na het maandscherm) wordt daarnaast een kopie bewaard: het **maandbegin**. Zo kan de speler een maand opnieuw doen zonder het hele spel opnieuw te beginnen. Geen vrije slots (voorstel).
- **Versie en omzetten.** De save krijgt versie 2 met één plek waar oudere versies worden omgezet. Kan een save niet gelezen worden, dan wordt ze niet weggegooid: ze blijft als kopie bewaard (`…:kapot`), het titelscherm zegt *The saved game could not be read.* en biedt het laatste maandbegin aan, of *New game*.
- **Teken van bewaren.** Bij slapen en bij het maandbegin verschijnt kort het notitieboekje met *Saved* (1 s, voorstel); het automatische bewaren is onzichtbaar.
- **Wat erin zit,** zoals nu: klok, plek en houding van Đức en de scooter, meters, maandstand, Ink-stand, missies, notities, lot. Gesprekken worden niet midden in een zin bewaard: wie tijdens een gesprek afsluit, begint het gesprek opnieuw (zoals een praatstap in 11.5).

**Het menu = het notitieboek.** Er komt geen apart pauzemenu: het notitieboek zet de klok al stil (5.1). Er komt een derde tabblad **Menu** naast *This month* en *Map*:

| Knop | Wat het doet |
| --- | --- |
| Graphics: High / Low | De kwaliteit (6.1); verhuist van de linkerkolom hierheen |
| Sound | Volume 0–100 % (één schuif voor alles, voorstel); bewaard op het toestel, niet in de save |
| Restart month | Terug naar het maandbegin van deze maand, na één bevestiging: *You lose everything since Thursday morning.* |
| Title screen | Bewaart en gaat naar het titelscherm |

**Het sprongmenu (Jump).** Om te testen en te bekijken, niet als onderdeel van het verhaal:

- **Waarheen:** een lijst per maand (mei tot oktober; alleen wat gebouwd is, staat erin), met per maand de punten: *Start of month*, het begin van elke missie (*Bún chả and an envelope*, *The lake temple*, *Cô Lan* …), *Last day* (zaterdagochtend) en *The hospital* (meteen het bezoek).
- **Met welke meters:** een profiel uit de balanstest: *Start values* (alleen in mei), *Family first*, *Old guard*, *Bảo's man*, *Double game*. De meters zijn die van die route bij het begin van die maand (zoals maand.test.ts ze narekent); bij een punt midden in de maand ook de keuzes die die route daarvoor maakte, voor zover het spel ze kent (missiestand, klussen). In het sprongmenu staan de profielnamen, nooit de getallen (pijler 3; het testpaneel toont ze wel).
- **Apart van het echte spel:** een sprong speelt in een eigen save (`…:sprong`) en raakt de doorlopende save niet. Bovenaan in beeld staat zolang een klein label *Jump* (voorstel); *Title screen* brengt je terug, en *Continue* gaat weer naar het echte spel.
- **Plek:** de sprong kiest de testplek die bij het punt hoort (het meer voor de tempel, Hàng Bạc voor de rest), net als `?plek=`.
- Het sprongmenu staat op het titelscherm zolang het spel in ontwikkeling is (voorstel: later alleen na een eerste einde, als *Chapters*), en in het testpaneel.

**Na oktober.** Valt buiten mijlpaal 4. Afspraak voor later (Scène 4): na het slotbeeld de titel en de aftiteling, dan het titelscherm; de save staat dan op het laatste maandbegin (oktober), zodat *Continue* de climax opnieuw laat spelen.

### 14.2 Stijl

- **Titelscherm:** de stad op de achtergrond met de nevel van 6.1 en een vignet zoals aan tafel (8.2); titel groot in Be Vietnam Pro, knoppen in de stijl van het notitieboek (licht papier, donkere letter). Geen logo, geen muziek tot de eerste tik; daarna de đàn bầu-melodie (2.2) zodra die er is.
- **Menu-tabblad:** dezelfde bladzijde als het notitieboek. Geen iconen voor instellingen, gewone woorden.
- **Sprongmenu:** een eenvoudige lijst op een donker vlak, testlook mag (zoals het testpaneel); het label *Jump* rechtsboven klein en gedempt.
- Alle tekst in het Engels (beslissing 9 dec.).

### 14.3 Klaar als

- [x] Het spel opent op een titelscherm; de eerste tik geeft geluid. *Continue* staat er alleen met een save en toont maand, dag en uur.
- [x] *New game* met een save vraagt één keer; daarna begint mei op donderdag 7:00 met de startwaarden.
- [x] Na slapen en na het maandscherm verschijnt kort *Saved*; Safari dichtgooien en opnieuw openen brengt je terug waar je was.
- [x] *Restart month* zet je terug op donderdagochtend van deze maand, met de meters, missies en Ink-stand van toen.
- [x] Een kapotte of oude save gooit het spel niet weg: oude versies worden omgezet, een onleesbare save wordt bewaard en het titelscherm zegt het.
- [x] Het sprongmenu brengt je in tien seconden bij elk punt van mei, met elk van de profielen; de echte save blijft onaangeroerd.
- [x] Graphics en Sound staan in het notitieboek en blijven bewaard op het toestel.

### 14.4 Bouwopdracht voor Claude Code

```text
Derde deel van mijlpaal 4 (maand mei). Lees hoofdstuk 14 (Opslaan, menu's en sprongmenu) in docs/stijl-en-gdd.md, plus 5.1, 6.1, 9.1 en 11.5.

Opdracht:
1. Opslaan versie 2: één module (save.ts) met versie en omzetten, slots `spel`, `maand:<n>` (maandbegin, na de maandafsluiting) en `sprong`; een onleesbare save blijft bewaard als `kapot`. Tests (omzetten, kapot, maandbegin terugzetten). **Gedaan (12 dec. 2026):** save.ts versie 2: `Slot` (`spel`, `maand:<n>`, `sprong`, `kapot`), `omzetten` (versie 1 → 2, weigert wat geen save is), `leesSave` (leeg/kapot/ok; onleesbaar → slot `kapot`, nooit weg), `bewaarMaandbegin` (Game.tsx: na het maandscherm, en bij een nieuw spel voor mei, niet als er al maandbeginnen zijn), `herstelMaandbegin`, `maandbeginnen`, `heeftKapot`; *Nieuw spel* wist alle plekken behalve de kapotte save. Testpaneel (Klok): *Maandbegin terug*, *Maak save kapot*, en welke maandbeginnen er zijn. Tests in save.test.ts.
2. Het titelscherm: stad stil en wazig erachter, Continue (maand, dag, uur), New game (met bevestiging), Jump; de eerste tik geeft het geluid vrij. Het testpaneel houdt zijn knop Nieuw spel. **Gedaan (12 dec. 2026):** `src/ui/Titel.tsx`: de stad stil (klok stil, `game.titel`, `moetPauzeren` in state.ts) en wazig achter de titel; zonder save om 19:00 (`TITEL_UUR_NIEUW`). *Continue* met maand, dag en uur; *New game* (met save: *This replaces your saved game.*, dan wissen en herladen) en het kaartje *May 2010.* (2 s); een onleesbare save: *The saved game could not be read.* met *Start of <maand>* (het laatste maandbegin). Na *New game*, *Restart month* en het herstel begint het spel na het herladen meteen (sessionStorage). Op het titelscherm wordt niet bewaard. *Jump* volgt in stap 4.
3. Het tabblad Menu in het notitieboek: Graphics, Sound (volume op het toestel), Restart month, Title screen; het teken *Saved*. **Gedaan (12 dec. 2026):** Notebook.tsx: derde tabblad *Menu* (`MenuBlad`): Graphics (verhuisd uit de linkerkolom), Sound (schuif 0–100 %, `src/core/volume.ts`, bewaard op het toestel; alle klanken lopen via `uitgang` in game/horn.ts), *Restart month* (alleen als het maandbegin er is; bevestiging *You lose everything since Thursday morning.*), *Title screen* (bewaart en herlaadt naar het titelscherm). `ui/Bewaard.tsx`: *Saved* naast het notitieboekje (1 s, `BEWAARD_S`) bij slapen en maandbegin (`game.bewaardTeken`), na het maandscherm.
4. Het sprongmenu: punten per maand uit MISSIES (start, missies, laatste dag, ziekenhuis), profielen uit balanstest.json (meters bij het begin van de maand), eigen slot, label Jump, juiste testplek. Ook in het testpaneel. Tests (elk punt en profiel geeft een geldige stand). **Gedaan (12 dec. 2026):** `src/game/sprong.ts` (puur): `PROFIELEN` (Start values, Family first, Old guard, Bảo's man, Double game), `routeStand(profiel, maand)` (de opening, mei-o1/o2, en elke eerdere maand volledig, zoals de metersimulator; getest tegen haar rijen), `sprongPunten` (per gebouwde maand: begin, elke missie behalve de proef, *Last day* za 9:00, *The hospital* za 18:00; de tempel aan het meer), `zetSprong`. `src/game/sprongModus.ts`: de sprong is een verzoek in sessionStorage dat na het herladen wordt toegepast (Game.tsx: Đức op het beginpunt, dus de missie begint meteen; of meteen het ziekenhuisbezoek); zolang speelt het spel in slot `sprong`, zonder titelscherm; `opening_fooi` volgt de route. `ui/SprongMenu.tsx`: het menu (titelscherm *Jump*, testpaneel *Sprongmenu*), het label *Jump · <profiel>*. Notebook → Menu → *Title screen* verlaat de sprong (terug naar de plek van voor de sprong, de echte save onaangeroerd); *Restart month* staat er niet in een sprong.
5. Afronden: alle stromen nagelopen op de iPhone (achtergrond, herladen, kapotte save, sprong en terug). **Gedaan (12 dec. 2026):** nagelopen in een nagebootste iPhone (Chromium, liggend; Safari zelf is hier niet beschikbaar): de pagina verlaten bewaart; herladen in een sprong houdt de sprong en begint het gesprek opnieuw; uit de sprong staat het echte spel er onaangeroerd; *Visit Ba*, herladen midden in het ziekenhuis (het bezoek begint opnieuw), uitspelen, maandscherm, juni met een maandbegin; de envelop één keer betaald; *Restart month* in juni; een save van versie 1 laadt. Verbeterd: na een sprong staat de scooter naast Đức; het sprongmenu ligt boven alles behalve de OSM-vermelding.

Werk in kleine stappen. Na elke stap: publiceer, geef me de link en zeg wat ik moet controleren.
```

### 14.5 Beslissingen (goedgekeurd op 12 dec. 2026)

| Nr | Onderwerp | Voorstel |
| --- | --- | --- |
| 1 | Aantal saves | Eén doorlopend spel, plus automatisch een maandbegin per maand; geen vrije slots |
| 2 | Pauzemenu | Geen apart menu: een tabblad *Menu* in het notitieboek (Graphics, Sound, Restart month, Title screen) |
| 3 | Titelscherm | De stad stil en wazig erachter, titel GTA HANOI, Continue / New game / Jump; de eerste tik geeft het geluid vrij |
| 4 | Begin zonder opening | Tot Scène 1 bestaat: zwart, *May 2010.*, dan donderdag 7:00 voor het familiehuis met de startwaarden; `opening_fooi` blijft nee |
| 5 | Teken van bewaren | Alleen bij slapen en maandbegin, kort *Saved* met het notitieboekje; het automatische bewaren is onzichtbaar |
| 6 | Kapotte save | Nooit weggooien: bewaren als kopie, melden op het titelscherm, het laatste maandbegin aanbieden |
| 7 | Sprongmenu: profielen | De vier routes van de balanstest plus de startwaarden; in het menu alleen de namen, geen getallen |
| 8 | Sprongmenu: punten | Per maand: begin, elke missie, laatste dag, het ziekenhuis; alleen wat gebouwd is |
| 9 | Sprongmenu: plaats | Op het titelscherm zolang het spel in ontwikkeling is (later *Chapters*, na een eerste einde), en in het testpaneel; een sprong raakt de echte save niet |
| 10 | Geluid | Eén volumeschuif voor alles, bewaard op het toestel (zoals de kwaliteit) |

## 15. De opening (Scène 1)

> **Goedgekeurd op 12 dec. 2026**, met de voorstellen uit 15.5. Gebaseerd op de verhaalbijbel: tabblad Scène 1: Opening (zes beats, de tekst, de keuzes en *Wat deze opening vastlegt*), Mei 2010 (de opening leidt direct naar de kernmissie), Missies (startwaarden; "7 met de fooi in de opening"; NG: "Bảo kent Đức pas sinds de openingsscène"), Tab 1 (het theeritueel: "Bảo schenkt zichzelf eerst in") en Productieoverzicht (Scène 1: koude opening plus tutorial, 5 minuten). De verhaalbijbel zegt niets over camera, muziek of hoe de opening over onze aparte testplekken loopt; dat staat als voorstel in 15.5.

**Doel:** de eerste vijf minuten. De speler ziet waar het verhaal heen gaat (een scooter met bloed op de windbreaker, in oktober), leert lopen, rijden en praten, ontmoet de familie, en eindigt met de envelop van kapitein Bảo in zijn tas. Daarna begint mei zoals het nu begint. **Pijlers:** 3 (kijken in plaats van uitleggen: de omkoping op het kruispunt staat in beeld zonder commentaar) en 2 (de eerste keuze tussen geld en tijd bij de vader). **Mijlpaal:** 4, maand mei. Klaar is dit hoofdstuk als *New game* met de opening begint en, na ongeveer vijf minuten, op donderdagochtend met de juiste meters bij *Bún chả en een envelop* uitkomt.

### 15.1 Ontwerp

**Zes beats, vijf plekken.** De verhaalbijbel speelt de opening op plekken die bij ons aparte testplekken of sets zijn. Elke beat gebruikt wat er al is:

| Beat | Verhaalbijbel | Bij ons | Duur | Wat de speler leert |
| --- | --- | --- | --- | --- |
| 0. Koude opening | Hoàn Kiếm-meer, oktober, nacht, vuurwerk | Testplek `meer`, jubileum 5, nacht, vuurwerk (6.1) | 0:40 | Toon en belofte |
| 1. Ochtend | Familiehuis en bia hơi | Testplek `spoor`, voor het familiehuis | 1:00 | Lopen, praten, de familie |
| 2. De stroom | Straten van de Oude Wijk | Hàng Bạc, van oost naar west (met de eenrichting mee) | 0:40 | Scooter rijden, toeteren |
| 3. Het meer | Hoàn Kiếm | Testplek `meer`, bij het meerhotel | 1:00 | Gidsen, dialoogkeuzes |
| 4. Het ziekenhuis | Staatsziekenhuis | Het bedbeeld (13, set `bed`, `gang`) | 0:50 | De eerste envelop |
| 5. De agent | Districtskantoor | Nieuwe set `kantoor` in het tafelsysteem (8) | 1:00 | Het aanbod |

**De opening als reeks.** Een plek wisselen betekent bij ons herladen (`?plek=`). De opening loopt daarom zoals het sprongmenu (14.1): een stand in sessionStorage (welke beat, welke keuzes) die na elk herladen verder gaat, achter zwart, zodat de speler het herladen niet ziet (voorstel). Tijdens de opening wordt niet bewaard. Na beat 5 schrijft de opening de echte save van Hàng Bạc: donderdag 7:00 met de startwaarden plus wat de opening verschoof, en de Ink-variabelen van de opening. Wie halverwege de pagina sluit, begint bij *Continue* aan het begin van die beat (voorstel).

**De klok.** De opening speelt op de woensdag vóór de maand en valt buiten de drie speldagen. De klok staat stil; elke beat heeft een vast uur: 0 = 21:00 (oktober), 1 = 7:30, 2 = 9:40, 3 = 10:00, 4 = 13:00, 5 = 20:00 met regen (voorstel). Na beat 5 volgt het kaartje met de missietitel, zwart, en donderdag 7:00 op Hàng Bạc, zoals nu.

**Beat 0, koude opening** (filmisch, de speler doet niets):

- Nacht aan het meer, jubileum 5: vuurwerk, vlaggen, een dichte menigte op de weg langs het water. Een scooter snijdt door de massa: Đức, met bloed op zijn windbreaker, iets onder zijn jas geklemd. Hij kijkt niet naar het vuurwerk. De camera volgt hem iets lager en dichterbij dan in het spel (voorstel).
- Thanh, als stem (tekstvak zonder portret, vers in het midden zoals 7.2): *Trăm năm trong cõi người ta, / chữ tài chữ mệnh khéo là ghét nhau…* **Niet vertaald** (verhaalbijbel; uitzondering op de Engelse speltaal, zoals de Kiều-verzen in 12).
- Zwart. Titel **GTA HANOI**. Dan *May 2010. Five months earlier.* Dit kaartje vervangt het kaartje *May 2010.* van 14.1.
- Lang op het scherm houden (1 s) slaat de koude opening over (voorstel); de rest van de opening niet, behalve via het sprongmenu.

**Beat 1, ochtend** (spelen): zwart, het geluid van plastic krukjes en glazen; dan Đức in de deur van het familiehuis. Thanh tapt bia hơi achter de toonbank in de deuropening (mager, een gele zweem in zijn ogen: in het portret, niet in beeld). Tí zit op een krukje met een telefoon. De lampion (11) wijst naar Thanh: de speler leert lopen door ernaartoe te gaan en praten met de actieknop.

- *Tí: "Look, the Wind is awake. Found your Westerners yet, anh?"* / *Đức: "Two Australians at ten. What are you doing here? Shouldn't you be working?"* / *Tí: "I've got something better. A friend of a friend. Real money."* / *Thanh (without looking up): "'A friend of a friend' is how every bad week starts."*
- Tùng komt aanlopen in een nette polo, bestelt niets, legt een papiertje op de toonbank. *"Bà Hạnh sends her greetings. She asks after your health. End of the month, chú."* Hij gaat. Thanh hoest, lang, en steekt het papiertje in zijn borstzak. *"Go to work. Tourists don't wait."*
- Keuzes zonder gevolg (alleen kennismaking): vraag Thanh naar het papiertje (hij ontwijkt), vraag Tí naar zijn vriend (hij lacht het weg), of ga. Daarna wijst de lampion naar de scooter: helm op, de beat eindigt bij het wegrijden.

**Beat 2, de stroom** (spelen, rijden): Đức rijdt op Hàng Bạc van het oosteinde naar het westeinde, met de eenrichting mee (de lampion staat aan het einde). Het gewone verkeer van 5. Halverwege, op het kruispunt met Đinh Liệt, staat een agent in olijfgroen uniform (een kijker van soort `agent`, zonder kegel in beeld). Een scooter vóór Đức wordt aan de kant gezet; de bestuurder schuift iets in de hand van de agent en rijdt door. **Zonder commentaar**: geen tekst, geen camerabeweging; het gebeurt als Đức ±15 m ervan is, zodat hij het ziet (voorstel). Aan het einde: zwart.

**Hulp bij de besturing.** Eén keer, klein en gedempt, bij het element zelf (voorstel): bij de joystick *Move*, bij de actieknop *Talk*, op de scooter *Horn* bij de claxon. Elk verdwijnt na het eerste gebruik en komt nooit terug (ook niet na herladen; bewaard op het toestel). Geen tekst midden in beeld.

**Beat 3, het meer** (spelen, de gidsdialoog): Mark en Jodie wachten bij het meerhotel met een reisgids. Đức praat in zijn gidsstem: *"Welcome to Hanoi! You see the little tower in the lake? Turtle Tower. Old story: a king, a magic sword, a turtle who takes it back. I tell you everything, but first: are you hungry?"*

- **De toon** (de basis van alle latere gidsmissies): *charming*, *honest* of *quick*. Geen meter (voorstel); de keuze wordt onthouden (`VAR gids_toon`) en kleurt de regels van Mark en Jodie in de kernmissie.
- **Danny Fletcher** botst met een bierflesje tegen Jodie aan: *"Sorry, sorry! You lot doing a tour? Is he good? Mate, are you good? I've been here three days. Well, three weeks. Is there anywhere real round here?"* Meenemen of afschepen; geen meter (voorstel), wel `VAR danny_mee`. Meegenomen loopt hij als vierde klant mee tot het telefoontje.
- **Het telefoontje.** Đứcs telefoon trilt (een korte klank, het tekstvak met *Tí*, geen telefoonscherm, voorstel). *"Anh, it's Ba. He just fell over behind the counter. They're taking him away. Come now."*
- **De eerste keuze tussen geld en tijd:**
  - *Leave them now.* Đức laat de toeristen staan. Rep −1 (een gids die wegloopt), geen fooi.
  - *Finish quickly.* Nog één zin bij het meer; Jodie drukt hem een fooi in de hand. Geen meter; Đức heeft nu de fooi die hij in beat 4 kan geven. Thanh merkt het later: *"You took your time."* (voorstel).
  - De fooi telt niet in Geld (voorstel): de verhaalbijbel geeft Đức 2 Geld in mei ("een paar fooien in zijn tas"), en deze fooi gaat in beat 4 meteen weer weg of blijft een fooi.

**Beat 4, het ziekenhuis** (het bedbeeld, `# bed: gang`): een overvolle gang (zoals 13.2). Thanh op een brancard; Tí is er niet meer.

- *Thanh (weak): "Where's your brother?"* / *Đức: "I thought he was here."* / *Thanh: "He said he'd 'sort it out'."*
- Een man in een gekreukt overhemd, geen witte jas: de tussenpersoon. In de verhaalbijbel is dat Cò Lực (Productieoverzicht); in het tekstvak heet hij nu *Middleman*, met silhouet; zijn naam hoort Đức pas in juni (voorstel). *"A bed by the window, a doctor who actually looks. Tomorrow already. You know how it works, em."* / *Đức: "How much?"* / *"More than a tour."*
- **De keuze** (balanstest `mei-o1`):
  - *Give him the tip* (alleen met de fooi uit beat 3): Th +1, `VAR opening_fooi = true` (in *De eerste envelop* ligt Thanh dan bij het raam, 13.1). De hand van Đức schuift de fooi over de deken (`# envelop: arts`, hergebruikt).
  - *Not now* (of zonder fooi): niets verschuift; Thanh blijft in de gang.
  - De verhaalbijbel: "in beide gevallen weet hij nu wat enveloppen kosten. De meter van Thanh verschuift ongezien."
- Het tweede telefoontje, onbekend nummer (*Unknown number*, silhouet): *"Lê Văn Đức? Your brother is with me. Come by, take your time. We'll drink tea."*

**Beat 5, de agent** (het tafelbeeld, set `kantoor`): een klein kantoor, een ventilator, een portret aan de muur (een donkere lijst, geen beeld), een thermos groene thee. Kapitein Bảo schenkt twee kopjes in, **zichzelf eerst** (Tab 1). De theetekens van Bảo volgen NG (8, 9: `GASTHEER_METER`); bij NG 1 is dat het koudste teken, zonder dat iemand het zegt.

- *Bảo: "Sit down, em. Your brother took a scooter that wasn't his. With a friend of a friend. He's lucky I'm here tonight."* / *Đức: "What do I have to do, anh?"* / *Bảo (smiles): "See, clever. Like your father. Thanh was once an important man in this district. People don't forget that."*
- Een vraag naar zijn vader mag (*"Ask him yourself. While he still talks."*) of niet.
- *"The jubilee is coming. A thousand years. The city has to be beautiful. And beautiful things take work. I need someone who knows every alley. Someone with tourists behind him. Nobody looks at a guide."* Hij schuift een dikke envelop over de tafel (`# envelop`, naar Đức toe). *"You have a tour tomorrow, right? Take this with you. A karaoke bar on Tạ Hiện, say Bảo sent you. Your brother sleeps here tonight. Tomorrow we'll see."* (De bar staat bij ons aan Tạ Hiện, zie *Afwijkingen*.)
- **De keuze zonder echte uitweg** (balanstest `mei-o2`):
  - *Take it.* Đức stopt de envelop in zijn canvas tas.
  - *Refuse.* Bảo blijft glimlachen: *"Of course. Take your time. Your brother has plenty of time."* Een stilte (de tijdsbalk van 7, leeg), dan neemt Đức hem toch. `VAR bao_geweigerd = true`. Geen meter (voorstel): NG staat op 1 en de genadegrens in mei houdt hem daar; Bảo onthoudt het in latere regels.
- **Slotbeeld:** Đức stapt naar buiten. Het regent. Hij zet zijn helm op, kijkt naar de envelop in zijn tas en rijdt de stroom in. Voorstel: dit beeld speelt op Hàng Bạc (regen, avond), filmisch, 6 s. Dan in beeld de missietitel **Bún chả and an envelope**, zwart, en het kaartje *Thursday* (voorstel); het spel begint om 7:00.

**Wat de opening achterlaat.** Meters: de startwaarden, plus Th +1 met de fooi en Rep −1 als Đức de toeristen liet staan. Ink: `opening_fooi`, `gids_toon`, `danny_mee`, `bao_geweigerd`, `opening_gezien`. Notitieboek: één notitie (*End of the month: Bà Hạnh.*) en de envelop als begin van de kernmissie, zoals nu. De balanstest kiest `mei-o1` = de fooi (dus de tour afmaken) en `mei-o2` = meteen nemen; dat klopt met deze opening.

**Het sprongmenu (14).** Mei krijgt een punt *Opening* (met de profielen alleen *Start values*) en per beat een punt, om elke beat apart te bekijken. De punten van mei zelf veranderen niet: de route zet de gevolgen van de opening zoals nu (`routeStand`).

### 15.2 Stijl

- **Koude opening:** het donkerste beeld van het spel, alleen het licht van vuurwerk, lantaarns en koplampen (6.1, Glow). De menigte dichter dan ooit in het spel (de grens van 80 lopers mag hier, alleen in deze beat, voorstel: zichtbare figuren in een strook langs de weg). Het bloed is een vlek in de rode tint van het palet (1.3), op de rug van de windbreaker; geen bloed elders.
- **Titel:** zoals het titelscherm (14.2), Be Vietnam Pro, wit op zwart; *May 2010. Five months earlier.* kleiner eronder.
- **Kantoor:** de set volgt het tafelbeeld (8.2): schuin van boven, vanaf de kant van Đức. Kleuren van de wereld van de macht (1.3): olijf, beige muur, groen tl-licht. De thermos en de kopjes zijn de enige glanzende dingen. Bảo als handen, mouwen met epauletten en een romp; het gezicht in het portret.
- **Geluid** (1.9, tijdelijke WebAudio-klanken): vuurwerk en menigte (beat 0); krukjes en glazen (beat 1); claxons (beat 2, bestaat); het trillen van een telefoon (beat 3 en 4); ventilator, thee in kopjes (beat 5); regen (slot). Geen muziek tot de đàn bầu er is (2.2).
- **Geen meterwoorden** en geen getal, ook niet bij de fooi.

### 15.3 Klaar als

- [x] *New game* begint met de koude opening; de titel en *May 2010. Five months earlier.* volgen; lang tikken slaat de koude opening over.
- [x] De zes beats volgen elkaar op over de testplekken heen, zonder dat het herladen te zien is (zwart, geen titelscherm tussendoor).
- [x] Beat 1 en 2 leren lopen, praten, rijden en toeteren met hooguit drie kleine hulpwoorden die na gebruik verdwijnen.
- [x] De agent op het kruispunt laat zich omkopen terwijl Đức het ziet, zonder tekst.
- [x] De toeristen laten staan kost Rep en de fooi; de tour afmaken geeft de fooi; de fooi in het ziekenhuis geeft Th +1 en het raam in *De eerste envelop*.
- [x] In het kantoor schenkt Bảo zichzelf eerst in; weigeren verandert niets aan de gebeurtenis maar wordt onthouden.
- [x] Na het slotbeeld staat Đức donderdag 7:00 op Hàng Bạc met de juiste meters en Ink-stand, en *Continue* gaat daarheen.
- [x] De controle speelt elk pad van de opening; de hele opening duurt 4–6 minuten op de iPhone (geschat ±5 min: ±650 woorden per pad plus rijden en zwart; headless, met tekst wegtikken en zonder lopen, 2:35; op de iPhone na te meten).

### 15.4 Bouwopdracht voor Claude Code

```text
Vierde deel van mijlpaal 4 (maand mei). Lees hoofdstuk 15 (De opening) in docs/stijl-en-gdd.md, plus 8.1, 11.1, 13.1 en 14.1.

Opdracht:
1. De opening als reeks: een pure module (beats, plek en uur per beat, keuzes) en een modus in sessionStorage zoals sprongModus.ts: herladen naar de plek van de beat achter zwart, niet bewaren tijdens de opening, aan het einde de echte save (donderdag 7:00, meters, Ink-variabelen). New game begint ermee. Sprongmenu en testpaneel: Opening en elke beat. Tests (de eindstand per keuzepad). **Gedaan (12 dec. 2026):** `src/opening/opening.ts` (puur: `BEATS` met plek, maand, uur, knoop en beginpunt; `OpeningVars`; `eindStand`: Th +1 met de fooi, Rep −1 bij weglopen; `kaartNa`: de titel na beat 0, de missietitel na beat 5). `src/opening/openingModus.ts`: de stand op het toestel (in een sprong alleen in de sessie), `startOpening`, `beatAf` (volgende plek, of de eindstand naar Hàng Bạc), `hervatOpening` (Continue: *May 2010 · <beat>*), `springNaarOpening`. `ui/Opening.tsx`: zwart, de knoop van de beat, zwart (met kaartje), door. Game.tsx: tijdens de opening niet laden of bewaren, klok stil op het uur van de beat, geen missies; daarna het verse spel met de eindstand en het maandbegin van mei. `ink/opening.ink`: de zes knopen met de tekst uit 15.1 (de beats zelf volgen in stap 2 tot 5). Personages *Middleman* en *Unknown number*. Titelscherm: na de opening het kaartje *Thursday*; New game begint altijd met de opening (het testpaneel heeft ook *Nieuw spel* zonder opening). Een eerste bezoek bewaart niets meer tot het spel echt begint. Tests: opening.test.ts (eindstand, balanstest, Ink-paden).
2. Beat 0: de koude opening aan het meer (nacht, jubileum 5, vuurwerk, menigte, Đức op de scooter langs een vast pad, camera), het vers zonder vertaling, de titel en het kaartje; lang tikken slaat over. **Gedaan (12 dec. 2026):** `src/opening/koud.ts` (puur: `koudPad`, de rit van s 262 naar 150 langs het water, 3,2 m/s; `menigte`: ±900 figuren in een strook langs de weg, gezicht naar het meer, met een vrije gang voor de scooter; `KOUD_CAMERA` 19 m breed, 42°, beeld 4 m zuidwaarts zodat Đức boven het tekstvak rijdt). `Menigte.tsx` (één InstancedMesh per deel: lijf, hoofd achterover, vlaggetjes; ze wiegen). Game.tsx: de scooter volgt het pad, geen verkeer of gewone voetgangers. `game.bloed` (Duc.tsx: bloed op de rug, iets onder de jas), `game.cine` (WorldCamera). Vuurwerk: in een filmisch beeld lager en noordelijker; elke pijl knalt (`speelKnal`); `startMenigteGeluid`. Opening.tsx: de tekst loopt vanzelf (2,4 s + 0,045 s per letter), 1 s vasthouden slaat over (*Hold to skip* na de eerste tik). Tijdens de opening geen Hud. Duur ±25 s plus de titel.
3. Beat 1 en 2: de ochtend voor het familiehuis (Thanh, Tí, Tùng; ink/opening.ink), de hulpwoorden bij de besturing, de rit over Hàng Bạc met de agent die zich laat omkopen. **Gedaan (12 dec. 2026):** `src/opening/ochtend.ts` (puur: `ochtendPersonen`: Thanh achter de toonbank en Tí op een krukje, aanspreekbaar met knoop `opening_ochtend`; Tùng stil, 8 m verderop; `loopNaar`; de stroom van s 312 naar 14). De beat begint pas als Đức iemand aanspreekt (de lampion wijst naar Thanh); Ink-tags `# regie: tung_komt` / `tung_weg` laten Tùng aan- en weglopen; daarna zijn ze uitgepraat en wijst de lampion naar de scooter; wegrijden (> 1,5 m/s) eindigt de beat. Beat 2: Đức op de scooter aan het oosteinde, de lampion aan het westeinde, aankomst (< 5 m) eindigt de beat. `src/opening/omkoop.ts` (puur): bij 42 m fluit de agent (olijfgroen, pet; een stil personage), een scooter gaat aan de kant, wacht tot Đức binnen 16 m is, de envelop gaat van hand tot hand, de scooter rijdt weg; het verkeer rijdt eromheen. `Omkoop.tsx`, `speelFluit`. Personen: `stil` (niet aanspreekbaar, geen naam), kleding voor Thanh, Tí, Tùng en de agent. `ui/hulp.ts` + `Hulp.tsx`: *Move*, *Talk*, *Horn*, elk tot het eerste gebruik (bewaard op het toestel). Afwijking: de rit gaat met de eenrichting mee (oost naar west), niet naar het meer toe.
4. Beat 3: Mark, Jodie en Danny bij het meerhotel; toon, Danny, het telefoontje, de keuze tussen weglopen en afmaken. **Gedaan (12 dec. 2026):** `src/opening/meerbeat.ts` (puur: `meerOpstelling`, `meerPersonen`, `meerDoelen`): Mark en Jodie op de stoep voor het hotel aan het meer, Đức 12 m verderop te voet naast zijn scooter; de lampion wijst naar hen (de pijl aan de rand van het beeld ook) en de beat begint als Đức hen aanspreekt. Danny (stil personage) komt bij `# regie: danny_komt` aanlopen en botst tegen Jodie op; meegenomen blijft hij staan, afgeschept loopt hij weg (`danny_weg`). `# regie: telefoon` laat de telefoon trillen (`speelTril`, ook in het ziekenhuis), `# regie: fooi` het papier ritselen. De regie in Opening.tsx is algemeen geworden: elke `<id>_<wat>` uit `regie.doelen` laat dat personage lopen. Kleding voor Mark, Jodie en Danny.
5. Beat 4 en 5: het bedbeeld met de tussenpersoon en de fooi; de set `kantoor` (bureau, ventilator, portretlijst, thermos, twee kopjes; Bảo schenkt zichzelf eerst), de envelop, weigeren; het slotbeeld in de regen en de overgang naar donderdag. **Gedaan (12 dec. 2026):** Beat 4: `# arts: middleman` zet de tussenpersoon op de plek van de arts (gekreukt hemd, geen klembord, `BedSpel.wie`); met de fooi schuift Đức haar over de deken in zijn hand (`# envelop: arts`), daarna `# arts: weg` en het telefoontje. Beat 5: `# tafel: kantoor, bao` opent het tafelbeeld met plek `kantoor` (sets.ts `KANTOOR`, `kantoorStijl`, `KANTOOR_CAMERA`: lager en verder dan aan de theetafel, zodat de muur met de donkere lijst en de romp van Bảo in olijf met epauletten erbij passen, zijn hoofd buiten beeld; bureau, thermos in plaats van de theepot, bureauventilator die draait en heen en weer kijkt, tl-licht; `startKantoorGeluid`). Bảo schenkt zichzelf eerst (`# schenk: bao, bao`); bij NG 1 schenkt hij daarna niet voor Đức, die zelf inschenkt (theetekens −2). De envelop kan nu ook van de gastheer naar Đức (`# envelop: bao`) en in zijn tas (`# envelop: tas`); *Take it* ligt op de envelop (`# voorwerp: envelop`). Het slotbeeld: `src/opening/slot.ts` (puur: `slotPad`, 6 s, met de eenrichting mee, `SLOT_CAMERA`), Ink `# regie: slot`, een bui die al loopt (`weerPlan`), regen (`startRegenGeluid`), de rijweg rond de rit leeg; geen joystick of knoppen in filmische beelden. Daarna de missietitel en donderdag 7:00 (met de fooi Th 7, zonder Th 6). Tests: kantoor.test.ts.
6. Afronden: de hele opening op de iPhone, elk pad in de controle, de balanstest (`mei-o1`, `mei-o2`) tegen de echte opening. **Gedaan (12 dec. 2026):** opening.test.ts speelt de opening in Ink voor elke route van de balanstest (alle vier kiezen `mei-o1` = de fooi, dus de tour afmaken, en `mei-o2` = meteen nemen) en vergelijkt de eindstand met `routeStand(route, 0)`; en elk pad door de hele opening (3 tonen × Danny × weglopen/afmaken × fooi × de vraag naar de vader × nemen/weigeren = 96 paden): de variabelen kloppen, er zijn precies drie uitkomsten (fooi: Th +1; geen fooi; weggelopen: Rep −1), en Ink verschuift zelf nooit een meter. In de browser van *New game* tot donderdag 7:00 langs beide uitersten (Th 7 / Rep 5 en Th 6 / Rep 4), daarna herladen en *Continue*: dezelfde donderdag en meters.

Werk in kleine stappen. Na elke stap: publiceer, geef me de link en zeg wat ik moet controleren.
```

### 15.5 Beslissingen (goedgekeurd op 12 dec. 2026)

| Nr | Onderwerp | Voorstel |
| --- | --- | --- |
| 1 | Plekken | Elke beat op een plek die er al is: koude opening en meer op `meer`, ochtend op `spoor`, de rit op Hàng Bạc, het ziekenhuis als bedbeeld, het kantoor als nieuwe tafelset. Geen nieuwe straten |
| 2 | Wisselen van plek | Herladen achter zwart, met de stand in sessionStorage (zoals het sprongmenu); tijdens de opening niet bewaren; afsluiten = die beat opnieuw |
| 3 | Klok | De opening speelt op woensdag, buiten de drie speldagen, met een vast uur per beat; daarna donderdag 7:00 zoals nu |
| 4 | Overslaan | Alleen de koude opening (1 s vasthouden); de rest via het sprongmenu |
| 5 | Hulp bij de besturing | Drie hulpwoorden bij het element zelf (*Move*, *Talk*, *Horn*), één keer, verdwijnen na gebruik; geen tekst midden in beeld |
| 6 | De toon van de gids | Geen meter; `VAR gids_toon` voor latere regels |
| 7 | Weglopen of afmaken | Weglopen: Rep −1, geen fooi. Afmaken: de fooi, die alleen in beat 4 telt (niet in Geld) |
| 8 | De fooi in het ziekenhuis | Th +1 en `opening_fooi` (het raam in *De eerste envelop*); zonder fooi of *Not now*: niets |
| 9 | De tussenpersoon | Cò Lực, maar in het tekstvak *Middleman* tot juni; silhouet, geen portret |
| 10 | Bảo weigeren | Geen meter (de genadegrens houdt NG in mei op 1); `VAR bao_geweigerd` voor latere regels |
| 11 | Telefoon | Het tekstvak met de naam (*Tí*, *Unknown number*) en een trilklank; geen telefoonscherm |
| 12 | Slotbeeld | Op Hàng Bạc in de regen, 6 s, dan de missietitel en *Thursday* |
| 13 | Taal | Alles Engels zoals afgesproken (ook wat Vietnamezen onderling zeggen), met *anh*, *em*, *chú*; het vers in beat 0 blijft Vietnamees zonder vertaling |

## 16. Agenten op straat

> **Goedgekeurd op 13 dec. 2026**, in de aangescherpte versie (op vraag van Thomas: "agressief"). Uitwerking van de beslissing van 9 december 2026 (Open beslissingen): "een licht systeem: een agent die wangedrag ziet, fluit en achtervolgt kort; ontsnappen of een envelop betalen". Gebaseerd op de verhaalbijbel: Tab 1 (het Hoàn Kiếm-meer als "toeristisch centrum en politiepatrouilles"; kapitein Bảo als het gezicht van de macht), Juni 2010 (*Koerier medicijnen*: de controlepost, "een envelop betalen (Geld −2) of de dozen verliezen (NG −2)"), Missies (legende van de meters) en de opening (beat 2: de agent op het kruispunt die zich laat omkopen). Hoofdstuk 10 gaf de agent al een kegel (70°, 14 m) en de regel dat rennen, claxonneren en een gestolen scooter bij hem half tellen. De verhaalbijbel zegt niets over straatagenten buiten de controlepost; alles hieronder is voorstel (16.5).

**Doel:** de straat heeft regels die iets kosten, zonder dat het spel een politiespel wordt. Wie een scooter steelt of iemand omverrijdt onder de ogen van een agent, hoort een fluitje en moet kiezen: wegwezen of betalen. Zo leert de speler in mei, op kleine schaal, wat de controlepost in juni en het hele systeem later betekent: alles is te koop, en het is nooit gratis. **Pijlers:** 2 (niets is gratis: ontsnappen kost tijd en risico, betalen kost geld) en 4 (de stad is de klok: agenten staan op vaste plekken en uren). Pijler 3 blijft gelden: geen sterren, geen balkje, geen getal; alleen de kegel, het fluitje en het lichaam van de agent. **Mijlpaal:** tussen 4 (mei) en 5 (juni); de controlepost uit juni bouwt erop.

### 16.1 Ontwerp

**Waar agenten staan.** Vaste posten, geen agenten die overal opduiken. Per testplek:

| Plek | Agenten | Wanneer |
| --- | --- | --- |
| Hàng Bạc | Een verkeersagent op het kruispunt met Đinh Liệt (dezelfde plek en figuur als in beat 2 van de opening), met een dienstscooter naast zich, plus een agent die te voet de straat op en neer loopt | 6:00–23:00 |
| Het meer | Twee agenten die samen het wandelpad op en neer lopen (de "politiepatrouilles" uit de verhaalbijbel), met een dienstscooter bij de brug | De hele dag en nacht; tijdens het jubileum (niveau 3–5) een derde bij de rode brug |
| Het spoorsteegje | Eén agent die 's avonds (19:00–22:00) een ronde loopt | Elke avond één ronde van 10 minuten |

Buiten die uren staat de post leeg. Hooguit 4 agenten tegelijk; ze tellen niet mee in de 6 kijkers van een missie en ook niet in de 80 lopers.

**Wat een agent merkt** (gebruikt hoofdstuk 10 zonder nieuwe regels: `zie`, `bereikNu`, `stapMerken` met soort `agent`):

| Wat Đức doet | Telt | Waarom |
| --- | --- | --- |
| Een scooter nemen (de handeling zelf) | Voluit | Diefstal op straat |
| Iemand omverrijden of een scooter laten vallen | Voluit, één keer | De botsing uit hoofdstuk 5 |
| Rijden op een gestolen scooter | Half | De eigenaar roept, de scooter past niet bij hem (al zo in 10.1) |
| Tegen de eenrichting in rijden | Voluit bij de verkeersagent, half bij de rest | Verkeersregel |
| Rennen | Half | Wie rent bij een agent, valt op |
| Claxonneren binnen 6 m van een agent | Half | Zo staat het in 10.1; verder weg telt het niet, want iedereen claxonneert |
| Op de stoep rijden | Half | Ook een verkeersregel |
| Lading van een missie | Volgens de missie (`MissieDef`) | Alleen bij de controlepost (juni) |

De massa, de regen, de nacht en het licht onder lampen werken zoals in hoofdstuk 10. Straatagenten kijken verder dan de agent uit 10.5: 80°, 18 m, en merken twee keer zo snel (van 0 naar 1 in 0,75 s dichtbij).

**Vier standen,** af te lezen aan de kegel en het lichaam:

1. **Rustig:** de verkeersagent kijkt naar het kruispunt en draait langzaam heen en weer; de patrouille kijkt in de looprichting.
2. **Argwanend** (merken vanaf 0,5): hij stopt, draait zich naar Đức, steekt een hand op. Wie nu stopt met wat hij deed, ziet de kegel weer zakken.
3. **Fluit** (merken 1): een scherp fluitje, de kegel kleurt rood, de agent komt op Đức af. Dit is het moment van de keuze: wegwezen of blijven staan.
4. **Achtervolging:** te voet 5 m/s, sneller dan rennen (4): te voet wordt Đức vrijwel altijd ingehaald, tenzij hij de drukte in duikt. Rijdt Đức, dan springt de agent op zijn dienstscooter (topsnelheid 10,5 m/s tegen 11 voor Đức): wie twijfelt, botst of de drukte in rijdt, wordt ingehaald. Andere agenten binnen 40 m horen het fluitje en komen er ook op af. De agent geeft pas op na 40 s, of als hij Đức 8 s niet ziet.

**Ontsnappen.** Geen meter, geen geld. Wel dingen die de stad onthoudt:
- **Alle agenten op die plek herkennen Đức** drie speldagen lang: ze merken hem twee keer zo snel, en een herkende Đức telt ook gewoon lopen binnen 8 m als half.
- **Een volgende aanhouding kost dubbel** zolang hij herkend wordt.
- **Wie ontsnapt op een gestolen scooter**, laat de eigenaar en de agent samen achter; de scooter van Đức zelf staat nog waar hij hem liet (hoofdstuk 5 regelt de eigen scooter al).

**Aangehouden** (de agent komt binnen 1 m, of Đức blijft staan): een kort gesprek in het tekstvak (Ink, knoop `agent_aanhouding`), klok stil zoals elk gesprek. De keuzes:

| Keuze | Gevolg | Meters |
| --- | --- | --- |
| Een envelop schuiven | De agent kijkt de andere kant op | Geld −2 (−3 met een gestolen scooter; dubbel als hij herkend werd) |
| Geen geld (te weinig Geld), of weigeren | De agent neemt de scooter in beslag: een gestolen scooter gaat terug, zijn eigen scooter staat tot de volgende ochtend op het bureau (Đức loopt de rest van de dag) en hij verliest twee uur | Rep −1 (de straat zag het) |
| De naam van kapitein Bảo noemen (alleen bij NG 6 of hoger) | De agent aarzelt, belt, en laat hem gaan. Bảo hoort het | NG −2 (Bảo houdt niet van wie zijn naam gebruikt) |

**Twee keer op één speldag aangehouden:** de agent belt het bureau. De volgende ochtend staat kapitein Bảo bij de bia hơi (Ink-knoop `agent_bao`): hij zegt weinig, drinkt niets, en laat een bonnetje liggen. NG −1, Ag +1. Dat is de enige manier waarop de straat bij Bảo komt; zijn dossiers onthouden alles.

De bestaande Rep −1 voor stelen of omverrijden (hoofdstuk 5, hooguit één keer per speldag) blijft daarnaast gelden. Nooit game over, nooit een cel: dat is Tí's lot, niet dat van Đức.

**De controlepost (juni).** Een missie kan een post neerzetten met een eigen regel (`MissieDef`): de agenten houden *iedereen* met lading aan die er langs rijdt, ook zonder merken. De omweg door de steegjes is de andere keuze. De kosten staan in de missie (koerier: Geld −2 of de dozen kwijt, NG −2). Dit hoofdstuk bouwt alleen de post als opstelling en een proef in het testpaneel; de koeriersmissie zelf komt met juni.

**Wanneer niet.** Tijdens een gesprek, aan tafel, in de opening, in een sprong naar een beat, en tijdens een missiestap die zelf kijkers neerzet (dan zijn alleen die kijkers er) staan de straatagenten stil en kijken niet.

**Wat Ink krijgt.** Knoop `agent_aanhouding` (ink/agent.ink) met de drie keuzes en per situatie een eigen eerste zin (gestolen scooter, omverrijden, eenrichting). Nieuwe Ink-functie `aanhouding()` geeft de reden (`gestolen`, `botsing`, `eenrichting`, `lading`). Personage *Officer* (agent): silhouet in het tekstvak, geen portret (net als de arts: het systeem heeft geen gezicht; alleen Bảo heeft er een).

### 16.2 Stijl

- **Figuur:** het olijfgroene uniform en de pet die er al zijn (Personen.tsx, `AGENT`), dezelfde als de agent in de opening. Een witte band om de pols en een fluitje (een kort lichtgrijs staafje) aan het koord. De patrouille aan het meer loopt met de handen op de rug.
- **De kegel:** de lichtvlek uit 10.2, maar altijd te zien zolang Đức binnen 25 m van de agent is (voorstel), zodat de speler de regel leert zonder uitleg. Rustig heel zacht in `stad.hoofd`, argwanend in `familie.hoofd`, fluit en achtervolging in `oudeGarde.accent`.
- **Lichaam:** argwanend = stilstaan, gezicht naar Đức, één arm omhoog; fluit = beide armen, de fluit aan de mond; achtervolging = rennen met de pet in de hand; opgeven = handen op de knieën, dan terug naar de post.
- **Geluid** (1.9, tijdelijke WebAudio-klanken): het fluitje (twee korte, één lange toon, scherp); tijdens de achtervolging een tweede fluitje als de agent Đức even weer ziet; geen sirene, geen muziek.
- **Geen tekst** in beeld tijdens het fluiten of de achtervolging. Pas bij een aanhouding het tekstvak.

### 16.3 Klaar als

- [ ] Op Hàng Bạc staat in de spits een verkeersagent op het kruispunt; aan het meer lopen er twee langs het water. Buiten hun uren zijn ze weg.
- [ ] Een scooter nemen, iemand omverrijden, tegen de eenrichting in of over de stoep rijden in zijn kegel: hij draait zich om, steekt een hand op, fluit.
- [ ] Buiten zijn kegel, achter een gevel of in de drukte merkt hij het niet (of trager).
- [ ] Te voet word je ingehaald tenzij je de drukte in duikt; op de scooter zit de agent je op zijn dienstscooter achterna en haalt je in als je botst of vastloopt. Andere agenten komen op het fluitje af.
- [ ] Aangehouden: de envelop kost Geld; zonder geld is je scooter tot morgen weg en twee uur kwijt; met de naam van Bảo kom je weg tegen een prijs die je niet ziet. Twee keer op een dag: de volgende ochtend staat Bảo bij de bia hơi.
- [ ] Na een ontsnapping zien de agenten op die plek je drie dagen lang sneller, en kost een aanhouding dubbel.
- [ ] In het testpaneel: een agent neerzetten, merken als getal (alleen daar), en de proef *Controlepost*.
- [ ] Met agenten in beeld haalt het spel nog 30 beelden per seconde op je iPhone.

### 16.4 Bouwopdracht voor Claude Code

```text
Hoofdstuk 16 (Agenten op straat). Lees hoofdstuk 16 in docs/stijl-en-gdd.md, plus 5.1, 10.1 en 11.1.

Opdracht:
1. Posten en standen: een pure module src/npc/agenten.ts. Posten per plek en uur (16.1), de standen rustig/argwanend/fluit/achtervolging/opgegeven/aangehouden, het geheugen per post per speldag. Gebruikt zicht.ts en merken.ts (soort agent) met de tabel uit 16.1 (wat telt). Tests. **Gedaan (13 dec. 2026):** `src/npc/agenten.ts` (puur: `postenVoor` per plek, `bezet` per uur en jubileum, de avondronde in het steegje seedbaar tussen 19:00 en 21:30 voor 30 speelminuten (voorstel: de 10 minuten uit 16.1 zijn te kort om het steegje te lopen); `teltStraat` = de tabel uit 16.1; een daad (stelen, omverrijden) blijft 2 s te zien; `stapAgent`: rustig → argwanend → fluit (0,8 s) → achtervolging (te voet 5 m/s, na 1,5 s op de dienstscooter 10,5 m/s) → aangehouden of opgegeven → terug naar de post; `hoortFluit`, `laatGaan`; geheugen `onthoud`/`herkend`/`telAanhouding`/`leesGeheugen`, in de save). `src/npc/agentenSpel.ts`: posten bezetten, `straatDoen` (wat Đức nu doet), meedoen op het fluitje, ontsnapt = herkend; tot stap 4 laat een aanhouding Đức meteen gaan. `game.straatDaad` (gezet door `repStraat`). Testpaneel *Agenten (16)*: stand en merken, *Daad*, *Herkend*, *Vergeet*. Tests: agenten.test.ts.
2. Tekenen en horen: de agenten als figuren (uniform, pet, fluitje), hun kegel binnen 25 m, het lichaam per stand, het fluitje. Testpaneel: agent neerzetten, merken tonen. **Gedaan (13 dec. 2026):** `src/npc/Agenten.tsx`: olijfgroen uniform met riem en gesp, gouden schouderstukken, rode kraagspiegels, pet met brede platte bol, rode band, klep en goud insigne, fluitje aan een wit koord, witte manchetten; de verkeersagent met een wit-rode stok. Houding per stand: rustig lopen (aan het meer en op de brug de handen op de rug; de verkeersagent wijst met de stok), argwanend wijzen, fluiten met de hand aan de mond, rennen (voorover, grote passen), aanhouden met de hand op, en na het opgeven 2,5 s uithijgen met de handen op de knieën (voorstel). De dienstscooter (wit met een olijfgroene baan en twee lampen op een kist achterop, voorstel) staat schuin bij de post en rijdt mee als hij opstapt; de agent zit erop. Kegels.tsx tekent ook de kegels van de straatagenten, altijd binnen 25 m (los van de schakelaar *Kegels*), met de kleur per stand (`kegelStand`) en over de laatste 4 m vervagend. Het fluitje (`src/npc/fluitje.ts`): erwtenfluitje van 2900 Hz met triller, twee kort en een lang bij het fluiten, één stoot als hij Đức na 1,5 s uit het zicht terugziet (`fluitMoment`), zachter tot stil op 60 m (voorstel). Testpaneel: *Agent hier* (loopt heen en weer, 8 m vóór Đức), *+ scooter* (verkeersagent met dienstscooter), *Weg*.
3. Achtervolging: te voet 5 m/s, op de dienstscooter 10,5 m/s door het verkeer, andere agenten binnen 40 m komen af op het fluitje, opgeven na 40 s of 8 s uit zicht, terug naar de post. Tests (pure stapfunctie). **Gedaan (13 dec. 2026):** de snelheden, het meedoen en het opgeven stonden al in stap 1; nu ook de straat zelf. `stapAgent` krijgt `beweeg` (botsing: gevels en obstakels via `Colliders.resolve`, en het verkeer: een scooter remt voor hem en hij gaat er niet doorheen, `spelerTegenVerkeer`) en `traag` (te voet de drukte zoals bij Đức, `menigteFactor`; op de dienstscooter een scooter binnen 1,8 m: × 0,5, voorstel). Hij jaagt op wat hij ziet; uit het zicht gaat hij naar waar hij Đức het laatst zag (`laatst`; wie het fluitje hoort, komt af op de plek waar Đức toen was) en kijkt daar rond. Zo is een zijstraat in duiken een echte ontsnapping. `koers`: is de rechte weg dicht, dan eerst langs de straat naar de monding van de zijstraat (of eerst de zijstraat uit). Na het opgeven hijgt hij 2,5 s uit en loopt dan terug, ook uit een zijstraat; komt hij na 40 s niet bij zijn post, dan staat hij er weer (voorstel). Te voet rent hij met de pet in de hand (16.2). Testpaneel: *Jaag* laat elke agent binnen 40 m de achtervolging inzetten. Tests: agenten.test.ts (de zijstraat in via de monding, nooit door een gevel; de laatste plek; rondkijken en opgeven; drukte; terug naar de post).
4. Aanhouding: ink/agent.ink (knopen agent_aanhouding en agent_bao, Ink-functie aanhouding()), de drie keuzes en hun kosten, de inbeslagname tot de volgende ochtend, het herkennen (drie speldagen, in de save). Personage Officer (silhouet). De controle speelt elk pad. **Gedaan (13 dec. 2026):** `ink/agent.ink`: `agent_aanhouding` met een eigen eerste zin per reden, dan *Slide an envelope* (genoeg Geld), *Say Captain Bảo's name* (NG ≥ 6, NG −2), *Refuse* (met Geld) of *I have nothing* (zonder): de laatste twee → `inbeslag()` en Rep −1; `agent_bao` (bij de bia hơi) en `agent_bao_bon` (wie niet komt, vindt een bonnetje; voorstel), beide NG −1, Ag +1. Nieuwe Ink-functies `aanhouding()`, `boete()` (de prijs van de envelop: 2, met een gestolen scooter 3, dubbel als hij herkend werd) en `inbeslag()` (geeft `gestolen`, `eigen` of `geen`). Afwijking: `aanhouding()` kent naast de vier redenen uit 16.1 ook `verdacht` (rennen, claxon, stoep); de reden is de zwaarste sinds een agent op zijn hoede was (`game.overtreding`, 10 s geheugen). `src/npc/aanhouding.ts` (puur: `redenNu`, `zwaarste`, `envelopPrijs`, `baoWacht`/`baoGemist`, `opHetBureau`); `src/npc/aanhoudingSpel.ts`: `neemInBeslag` (een gestolen scooter gaat uit de straat, de eigen scooter staat tot de volgende ochtend op het bureau en komt dan terug waar hij hem kwijtraakte, Đức te voet; te voet wordt niets meegenomen; altijd twee uur, nooit voorbij 4:00), `stapAanhouding` (het gesprek voorbij → de agenten laten hem gaan; Bảo als personage bij de bia hơi van 7:00 tot 11:00 de ochtend na twee aanhoudingen, voorstel). `houdAan` in agentenSpel.ts: het gesprek vooraan in de rij, wie meejoeg blijft staan; de camera kadert Đức en de agent. Het geheugen (herkend, aanhoudingen, `beslag`, `bao`) gaat mee in de save. Personage *Officer* (silhouet, `ZONDER_GEZICHT`); Bảo op straat in donker olijf met een gouden horloge. Testpaneel: *Aanhouden* (de dichtste agent), *Bảo vandaag*. Tests: aanhouding.test.ts (regels, inbeslag, Bảo, en elk pad door ink/agent.ink met en zonder Geld en NG); verhaal.test.ts speelt de knopen mee.
5. De controlepost: een opstelling die een missie kan neerzetten (houdt iedereen met lading aan), en een proef in het testpaneel. De koeriersmissie zelf komt met juni. **Gedaan (13 dec. 2026):** een missiestap kan nu `post: { plek }` (een controlepost) en `lading: true` (dozen op Đứcs scooter) hebben, en `bij.aangehouden` (een eigen knoop in plaats van `agent_aanhouding`; nieuwe gebeurtenis `aangehouden`). agenten.ts: rol `controle` (staat als de verkeersagent, met de stok), `controlePosten` (twee agenten aan weerszijden van de rijweg, 0,7 m buiten de rand), `postStopt` (rijdend + lading + binnen 3 m langs de post = aangehouden, zonder merken; voorstel). agentenSpel.ts: `zetControlepost`/`haalControlepostWeg` (`npc.controle`, bron missie of proef), `volgStap` (Game.tsx, bij elke nieuwe stap en na afloop van de missie: post en lading volgen de stap; een proefpost blijft staan), en ander verkeer met lading staat 4 s stil bij de post (voorstel). Agenten.tsx: twee rood-witte hekken die de rijweg tot een sluis versmallen, met een kegel (voorstel; ze houden niemand fysiek tegen); Scooter.tsx: twee dozen achterop zolang `game.lading`. De omweg door de steegjes is gewoon de wereld. Testpaneel: *Controlepost* (30 m vóór Đức in zijn rijrichting, met lading; nog eens = weg) en *Lading*. Tests: controlepost.test.ts.

Werk in kleine stappen. Na elke stap: publiceer, geef me de link en zeg wat ik moet controleren.
```

### 16.5 Beslissingen (goedgekeurd op 13 dec. 2026)

| Nr | Onderwerp | Voorstel |
| --- | --- | --- |
| 1 | Posten | Hàng Bạc: verkeersagent op het kruispunt van de opening plus een voetpatrouille, 6–23 uur, met een dienstscooter. Meer: twee agenten dag en nacht, een derde bij de brug vanaf jubileum 3. Spoorsteegje: één avondronde |
| 2 | Hoeveel | Hooguit 4 tegelijk; los van de 6 kijkers en de 80 lopers |
| 3 | Wat telt | Stelen, omverrijden en (bij de verkeersagent) tegen de eenrichting voluit; gestolen scooter, rennen, op de stoep rijden en claxonneren binnen 6 m half. Kegel 80°, 18 m; merken twee keer zo snel als in 10.5 |
| 4 | Achtervolging | Te voet 5 m/s; op de dienstscooter 10,5 m/s; andere agenten binnen 40 m komen af op het fluitje; opgeven na 40 s of 8 s uit zicht |
| 5 | Ontsnappen | Geen meter; alle agenten op die plek merken Đức drie speldagen lang 2× zo snel, en een aanhouding kost dan dubbel |
| 6 | Envelop | Geld −2, of −3 met een gestolen scooter; dubbel als hij herkend werd |
| 7 | Zonder geld of weigeren | Scooter in beslag tot de volgende ochtend (de eigen ook), twee uur kwijt, Rep −1 |
| 8 | De naam van Bảo | Alleen bij NG 6 of hoger; geen Geld maar NG −2 (onzichtbaar) |
| 8b | Twee keer op één dag | De volgende ochtend Bảo bij de bia hơi: NG −1, Ag +1 |
| 9 | Kegel | Altijd te zien binnen 25 m van een agent, ook buiten missies (afwijking van 10.2, dat kegels alleen in missies toont) |
| 10 | Gezicht | *Officer* als silhouet in het tekstvak; geen portret |
| 11 | Rep | Rep −1 bij inbeslagname; de bestaande Rep −1 (hoofdstuk 5) blijft daarnaast |
| 12 | Controlepost | Alleen als opstelling en proef; de kosten staan in de missie (juni) |

## 17. Juni: Het lege bed en de koerier

> **Goedgekeurd op 15 dec. 2026**, met de voorstellen uit 17.5. Begin van mijlpaal 5 (juni). Gebaseerd op de verhaalbijbel: Juni 2010 (*Het lege bed*, *IJsthee met Bảo*, *Koerier medicijnen*, *Thanhs eerste les*, de maandafsluiting en de balans), Locaties (ziekenhuiscircuit, de markt), Scène 1 (de tussenpersoon) en Productieoverzicht. Juni is groot; dit hoofdstuk bouwt de draad van Cò Lực en de medicijnen, die de maand opent en sluit. *De fotograaf* (zakkenrollen) en *Danny in een ruzie* (de nachtmarkt) volgen in hoofdstuk 18. Wat de verhaalbijbel openlaat (de plek op onze kaart, getallen, hoe het in beeld komt) staat als voorstel in 17.5.

**Doel:** de maand waarin Đức leert dat iedereen iets te verbergen heeft (morele trede: chantage). De speler volgt iemand door de regen, ziet wat hij niet had mogen zien, en moet kiezen of hij dat gebruikt, terwijl de prijs ervan in de gang naast zijn vader ligt. Daarna rijdt hij dezelfde medicijnen zelf rond voor Bảo, langs een controlepost. **Pijlers:** 1 (gezien worden: volgen, de controlepost), 2 (niets is gratis: kopen, chanteren of niets doen; de envelop of de dozen), 3 (de tekens: wie betaalt de ijsthee, waar ligt Thanh). **Mijlpaal:** 5 (juni).

### 17.1 Ontwerp

**Volgorde van de maand** (zoals de verhaalbijbel): de kernmissie opent juni en biedt zich vanzelf aan op de eerste ochtend. Het theemoment met Bảo volgt direct erna (verplicht, middag) en biedt de koerierklus aan. De koerierklus is vrij te kiezen binnen de maand. Het ziekenhuisbezoek sluit de maand af. De mei-missies verdwijnen; de proefmissie blijft in het testpaneel.

**Kaart: twee nieuwe plekken op Hàng Bạc** (de verhaalbijbel plaatst ze elders; onze kaart heeft alleen Hàng Bạc):
- **De apotheek "achter de markt":** aan het westeinde, waar de markt begint, een paar panden voorbij het kraampje van Cô Lan aan de noordkant (bij het bouwen verlegd van de monding van Hàng Bồ: de zuidgevels zijn opengewerkt en komen van achteren in beeld, de noordgevel kijkt naar de camera). Een smalle winkel met een groen kruis uit dozen boven de deur, een glazen toonbank (een lichte doos) en tl-licht. Plek `apotheek`.
- **De achtersteeg (ngõ):** onze zijstraten zijn doodlopende stompjes van 24 m; een omweg bestaat nog niet. Nieuw: een steeg van ±2 m breed achter de zuidrij panden, van Đinh Liệt naar een nieuw steegje dat bij s ≈ 95 op Hàng Bạc uitkomt (±55 m). Omdat de zuidpanden opengewerkt zijn (cutaway), is de steeg van boven goed te zien. Er staat van alles: een waslijn, een familie die kookt, krukjes, een scooter tegen de muur. Bij zware regen staat ze onder water: een trage zone (te voet en op de scooter), plassen en een waterlaag zoals in juli. Geen verkeer, geen agenten.

**K · Het lege bed** (kernmissie, `lege_bed`, ±12–15 min). Stappen:

1. **De gang** (dag, bedbeeld `gang`): Thanh op een brancard; het bed bij het raam is "verhuurd". Cò Lực komt erbij (hij heet nu zo, met gezicht): *"A bed isn't a house, em. It's a rent. And the rent went up."* De prijs is verdubbeld. Ông Toàn ligt in het bed bij het raam, nog niet herkenbaar.
2. **Wachten op de nacht** (`wacht` tot 21:00): Đức is vrij; het notitieboek zegt waar en wanneer (de oostkant van Hàng Bạc, waar Lực uit de richting van het ziekenhuis komt).
3. **Volgen** (`volg`, 's nachts, regen): eerst te voet door de straat (zoals 10.1: omkijken om de 6–10 s, kwijt op 25 m of 6 s achter gevels), dan stapt Lực op zijn scooter. Đức moet zijn eigen scooter pakken (hij staat in de buurt) of er een nemen, en rijdt hem achterna tot het westeinde. Op de scooter kijkt Lực in zijn spiegel: om de 8–12 s, 1 s lang, een smallere kegel naar achter; kwijt op 40 m of 6 s uit zicht. In de regen is zijn bereik korter, en claxonneren valt niet op (10.1).
4. **De apotheek** (`ga` tot binnen 12 m van de apotheek, dan een korte scène zonder tekstvak): Lực draagt dozen naar binnen; de apotheker telt. Đức ziet het (Ink-variabele `luc_gezien`).
5. **De binnenplaats** (de volgende ochtend; een nieuwe tafelplek `binnenplaats`: staand, regen, families die rijst koken, een frangipaniboom, natte scooters): de confrontatie, met de keuzes uit de verhaalbijbel:

| Keuze | Wanneer | Gevolg | Meters |
| --- | --- | --- | --- |
| Chanteren met wat hij zag | Alleen met `luc_gezien` | *"The pharmacy behind the market. Does the hospital know where its medicine goes?"* / lange stilte / *"What do you want?"*. Thanh krijgt het bed; Ông Toàn ligt in de gang | Th +2, Bu −1, Ag +1 |
| Het bed opnieuw kopen | Geld 3 of meer | Geen vijand, wel een lege tas | Th +1, Geld −3 |
| Niets doen | Altijd | Thanh blijft in de gang; Ông Toàn houdt zijn bed | Geen |

6. **Ông Toàn** (alleen bij chantage of kopen; bedbeeld `raam`): Đức ziet wie het bed moest afstaan. *"Little Đức. Are you here for your father too? Go on. I'm fine here."*

Raakt Đức Lực kwijt bij het volgen, dan mislukt de missie niet: ze gaat door naar de binnenplaats, zonder de chantage (de verhaalbijbel: "alleen kopen of niets doen blijft over"). De uitkomst onthoudt Ink (`VAR juni_bed` = `chantage`, `gekocht` of `niets`) voor het ziekenhuisbezoek en later.

**Thee · IJsthee met Bảo** (verplicht theemoment, `ijsthee`, ±3–4 min): na de kernmissie, 's middags. Bảo in burgerkleren (dezelfde figuur als bij de bia hơi) op een laag plastic krukje aan een trà đá-stalletje onder een afdak, aan de oostkant bij Mã Mây. Een nieuwe tafelplek `trada`: laag tafeltje, glazen ijsthee met ijsblokjes, een plastic kan, het afdak met een gordijn van regen. Het theesignaal uit de verhaalbijbel: vertrouwt Bảo Đức (NG 4 of meer), dan betaalt hij; anders laat hij het bonnetje bij Đức liggen (een papiertje op het tafeltje, het voorwerp van de laatste keuze). De drie keuzes over de schuldenboekjes van Bà Hạnh:

| Keuze | Gevolg | Meters |
| --- | --- | --- |
| *"Behind the altar."* (kleine informatie) | Bảo glimlacht en betaalt | NG +2, OG −1, Ag +1 |
| *"I don't know, anh."* (zwijgen) | Bảo laat het bonnetje liggen | NG −1 |
| Valse informatie | Bảo noteert het; als hij het nagaat, weet hij het | NG +1, Ag +2 |

Bij het weggaan: *"Tomorrow there'll be boxes waiting at Lâm's. Ride carefully. It's raining."* Dat biedt de koerierklus aan.

**NG · Koerier medicijnen** (factieklus, `koerier`, ±6–8 min): 's avonds (19:00–23:00), altijd in zware regen (de missie zet de bui voor haar duur, voorstel). Stappen:

1. **Bij Lâm** (bar, Tạ Hiện): *"Four boxes. Four. Not three, not five. Bảo counts."* Vier dozen onder een regenzeil op de scooter (`lading`).
2. **Naar de apotheek** met een **controlepost** op Hàng Bạc bij s ≈ 120, tussen de bar en het westeinde (hoofdstuk 16, stap 5). Twee wegen: erdoor (snel; de post houdt iedereen met lading aan) of door de achtersteeg (Đinh Liệt in, de ngõ door, bij s ≈ 95 terug: langer, traag door het water, de dozen kunnen nat worden).
3. **Een droge plek** (onder het afdak halverwege de steeg, of de luifel van de apotheek als hij erdoor reed): Đức ziet dat het merk op de dozen hetzelfde is als dat van Thanhs medicijnen. Hier de keuze: alles leveren, of een doos afromen voor Thanh.
4. **De apotheek**: Cò Lực komt net naar buiten. De apotheker telt en kijkt naar Đức: *"You're the bia hơi man's son? Your father takes these too, right?"*

| Keuze | Gevolg | Meters |
| --- | --- | --- |
| Alles leveren | Schoon werk | NG +2, Geld +2 |
| Een doos afromen voor Thanh | Lâm telt drie; Đức zegt dat er één nat werd (door de steeg geloofwaardiger: zie 17.5) | NG +1, Th +1, Ag +1 |
| Overslaan (de maand voorbij zonder de klus) | Bảo belt niet, en dat is erger | Geen |

**Aan de controlepost** (`bij.aangehouden` → `koerier_post`, in plaats van de gewone aanhouding): *"Stop there. What's in the boxes?"* Een envelop schuiven (Geld −2, de rit gaat door) of de dozen afgeven (NG −2, de missie mislukt). De naam van Bảo noemen kan hier niet: het zijn zijn dozen. Zonder genoeg Geld blijft alleen afgeven.

**Ziekenhuis · Thanhs eerste les** (verplicht bezoek, `zh_juni`, ±4–5 min, de laatste dag zoals in mei): het bedbeeld volgt de uitkomst van de kernmissie. Chantage: Thanh bij het raam, Ông Toàn op een brancard in de gang (door de open deur te zien); Thanh weet hoe zijn zoon aan het bed kwam: *"You found a file. I never wanted to teach you that. Now Toàn is lying there."* Gekocht: Thanh bij het raam, zonder Toàn. Niets: Thanh in de gang: *"You didn't find a file. Good. Then you're not like them yet."* Dan de envelop voor de arts (2 Geld, Th +1, zoals in mei), de les (*"Everyone has a file, con. The doctor, the heron, the officer. Find theirs before they find yours."*), de keuze *luisteren en doorvragen* (Ag −1) of *"I'm not you."* (geen meter), en Bói Kiều: Thanh geeft het boek, en **Đức leest voor** (`# boek: open, duc`). Daarna het maandscherm.

**De maandafsluiting** van juni staat al in `maand.ts` (hoofdstuk 9: vertrouwen voedt de inzetten vanaf juni); dit hoofdstuk controleert haar tegen de tabel van de verhaalbijbel en speelt de balanstest voor juni mee.

**Personages:**
- **Cò Lực** (`luc`): in de opening nog *Middleman* met silhouet; vanaf juni zijn naam en een getekend portret (2.1): lang en mager, de nek iets naar voren (de reiger), gekreukt lichtblauw overhemd, een plastic map onder de arm, een nepgouden horloge. Op straat dezelfde figuur. De drie uitdrukkingen: geduldig, schouderophalen, de lange stilte.
- **Ông Toàn** (`toan`): oude man, dun wit haar, een gestreept pyjamajasje van het ziekenhuis. Eén portret. In het bedbeeld als tweede patiënt (bed of brancard).
- **De apotheker** (`apotheker`): vrouw van middelbare leeftijd, witte stofjas over gewone kleren, leesbril aan een koord. Eén portret.

**Wat Ink krijgt:** `ink/lege_bed.ink`, `ink/ijsthee.ink`, `ink/koerier.ink`, en `zh_juni` in `ink/ziekenhuis.ink`. Variabelen `luc_gezien`, `juni_bed`, `koerier_afgeroomd` (voor juli: "zijn alle doosjes echt?"). Geen nieuwe Ink-functies nodig, behalve `lading()` (heeft Đức de dozen nog) voor de controle.

### 17.2 Stijl

- **Juni is nat.** De moessonbuien uit 6.1 (juni: groot) staan al in het weerplan; de koerier en de nacht van het volgen spelen in zware regen. Plassen en het natte wegdek dragen de stemming; geen nieuwe effecten behalve de overstroomde steeg (de waterlaag uit juli, alleen in de ngõ).
- **De apotheek** is het enige felle licht aan het westeinde 's nachts: tl-wit (`ziekenhuis.hoofd`-familie, gemengd), het groene kruis zacht gloeiend (de gloed uit 6.3). Zo vindt de speler haar terug in de koerierklus.
- **De achtersteeg** is donker en vol: geen lampen behalve een peertje boven een deur, glimmend water, de waslijn. Smal genoeg dat de scooter er traag doorheen moet.
- **De binnenplaats** (tafelplek): grijs ochtendlicht, regen die van een afdak loopt, een rij brancards tegen de muur, een pan rijst op een gasbrander. De camera staat op ooghoogte tussen Đức en Lực.
- **Het trà đá-stalletje:** blauwe plastic krukjes (de krukjes van de stoep, lager), glazen met lichtbruine thee en witte ijsblokjes (dozen), een groene kan. Het bonnetje is een klein wit vlak.
- **Lực volgen:** zijn kegel zie je alleen als hij omkijkt (zoals 10.4 stap 6). Op de scooter is zijn kegel smaller en wijst naar achter (de spiegel).
- **Geluid:** regen op het afdak (tafelplek), het tl-zoemen van de apotheek, het geplons van de scooter in de steeg (tijdelijke WebAudio-klanken).

### 17.3 Klaar als

- [ ] Na het maandscherm van juni begint op de eerste ochtend *The empty bed*: Thanh ligt op een brancard in de gang, Cò Lực heeft nu een naam en een gezicht.
- [ ] 's Nachts volg je Lực te voet en dan op de scooter door de regen; te dichtbij kijkt hij om, te ver raak je hem kwijt. Bij de apotheek zie je hem dozen binnendragen.
- [ ] Op de binnenplaats kun je chanteren (alleen als je hem niet kwijtraakte), het bed kopen (met genoeg geld) of niets doen; bij chanteren en kopen zie je daarna Ông Toàn.
- [ ] 's Middags zit Bảo aan de ijsthee; wie betaalt verraadt zijn vertrouwen. Hij biedt de koerierklus aan.
- [ ] De koerierklus: vier dozen bij Lâm, een controlepost op Hàng Bạc, en een overstroomde achtersteeg als omweg. Aan de post kost het een envelop of de dozen. Bij een droge plek kun je een doos afromen.
- [ ] Het ziekenhuisbezoek van juni volgt wat je deed (raam of gang, Ông Toàn in de gang of niet); Đức leest zelf het vers voor.
- [ ] Het sprongmenu kan naar het begin van juni en naar elke stap van deze missies.
- [ ] De controle speelt elk pad; de balanstest voor mei en juni slaagt.
- [ ] 30 beelden per seconde op je iPhone in de regen, ook in de steeg.

### 17.4 Bouwopdracht voor Claude Code

```text
Hoofdstuk 17 (Juni: Het lege bed en de koerier). Lees hoofdstuk 17 in docs/stijl-en-gdd.md, plus 10.1, 11.1, 13.1 en 16.1.

Opdracht:
1. De kaart: de achtersteeg (ngõ) achter de zuidrij van Hàng Bạc, van Đinh Liệt naar een nieuw steegje bij s ≈ 95 (botsing, grond, muren, aankleding, trage zone en waterlaag bij zware regen), en de apotheek in de monding van Hàng Bồ (gevel, groen kruis, licht). Plekken apotheek, trada, ngo. Tests (determinisme, de steeg is begaanbaar van eind tot eind). **Gedaan (15 dec. 2026):** `src/world/ngo.ts` (puur): `NGO` (s 95–144,6, 14 m achter de gevellijn, 2,4 m breed), `StreetDef.stegen` en `Gap.diepte` (het steegje bij s 95 is een opening van 15,2 m diep, zonder eindpand); de panden vóór de steeg worden ondieper (`maxDiepte`, de trekking blijft); botsing `inSteeg`/`klemInSteeg` in collision.ts, `Colliders.inNgo`. Langs de zuidkant een muur van 1 m, 1,6 m erfjes en lage schuurtjes met golfplaat (zo blijft de steeg van boven te zien); in de steeg waslijnen, krukjes (trage zone), een scooter, een kookplekje, emmers, om de 6–9 m afwisselend aan een kant (altijd 1,4 m vrij), een peertje boven een deur, ramen en airco's in de achtergevels. Water: `ngoPeil` (tot 14 cm, groeit met nat × zwaarte, elke maand) en `ngoRem` (vanaf 30% van de hoogste stand, tot × 0,6 te voet en × 0,4 op de scooter; sim.ts). De apotheek is een sleutelpand aan de noordkant (s 15, `apotheek`, *The pharmacy*): tl-pui met schappen vol doosjes, glazen toonbank, bord *NHÀ THUỐC*, groen kruis en een verticaal bord *THUỐC*, 's nachts tl-wit licht (glow.ts). Plekken `apotheek`, `trada` (oostkant van Mã Mây), `ngo`. Testpaneel *Juni (17)*: *To alley*, *To pharmacy*, *To tea stall*. Tests: ngo.test.ts.
2. De gezichten: personages luc, toan, apotheker (portretten, figuren op straat); het bedbeeld met een tweede patiënt (Ông Toàn in bed of op een brancard in de gang); de tafelplek binnenplaats.
3. Volgen op de scooter: volgen.ts krijgt een rijfase (Lực stapt op, rijdt mee in het verkeer, spiegel om de 8–12 s, kwijt op 40 m of 6 s), en een volgstap kan na kwijt doorgaan met een eigen knoop. Tests.
4. De kernmissie lege_bed (missies.ts, ink/lege_bed.ink): gang, wachten, volgen, apotheek, binnenplaats, Ông Toàn; VAR luc_gezien, juni_bed. Juni biedt haar vanzelf aan.
5. IJsthee met Bảo: tafelplek trada (glazen, ijs, kan, afdak), drinken uit een glas, het bonnetje als voorwerp; ink/ijsthee.ink; biedt koerier aan.
6. Koerier medicijnen: lading, controlepost met eigen knoop koerier_post, de bui voor de duur van de missie, de droge plek met de keuze, de apotheek; ink/koerier.ink; deadline zonder meters.
7. Het ziekenhuis van juni (zh_juni: plek volgt juni_bed, Đức leest voor), de maandafsluiting van juni nagekeken, het sprongmenu voor juni, de controle en de balanstest voor juni.

Werk in kleine stappen. Na elke stap: publiceer, geef me de link en zeg wat ik moet controleren.
```

### 17.5 Voorstellen (ter goedkeuring)

| Nr | Onderwerp | Voorstel |
| --- | --- | --- |
| 1 | Omvang | Dit hoofdstuk: kernmissie, ijsthee, koerier, ziekenhuis van juni. *De fotograaf* en *Danny* in hoofdstuk 18 |
| 2 | De apotheek | Aan het westeinde aan de noordkant, voorbij Cô Lan, waar de markt begint (bij het bouwen verlegd van de monding van Hàng Bồ, zie 17.1) |
| 3 | De achtersteeg | Een ngõ van ±55 m achter de zuidrij, van Đinh Liệt naar een nieuw steegje bij s ≈ 95; onder water bij zware regen (trage zone: te voet × 0,6, op de scooter × 0,4) |
| 4 | De controlepost | Op Hàng Bạc bij s ≈ 120, tussen de bar en de apotheek; alleen tijdens de koerierklus |
| 5 | Het ziekenhuis | Nog steeds geen lopend ziekenhuis: de gang en het raam zijn het bedbeeld, de binnenplaats is een tafelplek. Lực "komt uit het ziekenhuis" aan de oostkant van Hàng Bạc |
| 6 | Volgen op de scooter | Spiegel om de 8–12 s, 1 s lang, kegel 50° en 10 m naar achter; kwijt op 40 m of 6 s uit zicht; Lực rijdt 7 m/s |
| 7 | Kwijt bij het volgen | Geen mislukking: door naar de binnenplaats zonder chantage |
| 8 | Bed kopen | Alleen te kiezen met 3 Geld of meer |
| 9 | De bui | De koerierklus zet zware regen voor haar duur; de nacht van het volgen regent altijd |
| 10 | Afromen | Alleen bij de droge plek; wie door de steeg reed, zegt "one got wet" geloofwaardig (geen meter), wie door de post reed krijgt van Lâm een blik (Ag +1 extra) |
| 11 | Aan de post | Envelop Geld −2 en door, of de dozen kwijt (NG −2, mislukt); de naam van Bảo kan hier niet |
| 12 | Overslaan | Deadline aan het einde van de maand: één zin van Lâm (*"Bảo didn't call. That's worse."*), geen meters |
| 13 | Bảo's plek | Een trà đá-stalletje bij Mã Mây, 's middags (13:00–18:00) |
| 14 | Lực en Toàn | Lực krijgt een getekend portret met drie uitdrukkingen (de *Middleman* in de opening houdt zijn silhouet); Toàn en de apotheker elk één |

## Afwijkingen en aanvullingen op de verhaalbijbel

De verhaalbijbel blijft ongewijzigd. Waar dit project ervan afwijkt of iets toevoegt, staat het hier; bij een tegenstrijdigheid geldt voor dit project deze lijst.

| Onderwerp | Verhaalbijbel | In dit project | Hoofdstuk |
| --- | --- | --- | --- |
| Ligging familiehuis | Oude Wijk | Aan het spoorsteegje bij de kruising van Phùng Hưng en Trần Phú, net buiten de kern van de Oude Wijk | 3 |
| Treinmoment | Bestaat niet | Een trein volgens vast schema; iedereen ruimt krukjes en wasgoed op | 3 |
| Kernmissie juli, "Regen op de steegjes" | Scooterachtervolging met gestolen ziekenhuismedicijnen door overstroomde steegjes | De achtervolging loopt ook door het spoorsteegje. Een naderende trein sluit de weg af: net ervoor oversteken, of omrijden en tijd verliezen (voorstel) | 3, later 11 |
| Portretten | Geen | 8 personages × 3 uitdrukkingen, gemaakt met Gemini | 2 |
| Karaokebar van Lâm, hotel van Mark en Jodie, bia hơi-hoekje | Hàng Buồm en elders in de Oude Wijk | Aan Hàng Bạc; de bar bij de opening van Tạ Hiện, omdat onze kaart alleen Hàng Bạc (en het spoorsteegje) heeft | 11 |
| De nachtmarkt van Cô Lan | De weekendnachtmarkt van Đồng Xuân (Hàng Đào en verder) | Eén kraampje aan het westeinde van Hàng Bạc, bij de opening van Hàng Đào, waar de markt begint; de rest van de markt komt later | 11 |
| De tempel van Xin xăm (12.5) | De tempel op het eilandje in het Hoàn Kiếm-meer, over de rode brug | Đền Ngọc Sơn aan het meer, een aparte testplek (`?plek=meer`), nog niet aan Hàng Bạc vast. Van de weg rond het meer bouwen we alleen de noordoosthoek (Đinh Tiên Hoàng, ±290 m); de uiteinden blijven open, het parallelle baantje aan de noordkant is weggelaten en de rest van het meer is alleen water. De brug Thê Húc is vlak (in werkelijkheid een boog: Đức loopt op hoogte 0); de tempel is drie zalen achter elkaar met een binnenhof, de poorten en Tháp Bút zijn vereenvoudigd tot dozen | 12 |
| Helm | Helmplicht als tijdsgeest | Idee voor later: zonder helm rijden valt op bij agenten (voorstel) | 4 |
| Tijd en lengte van een maand | Geen klok; deadlines als "eind van de maand" | Vrije klok (30 echte minuten is 12 speluren) en een vast aantal speldagen per maand, met de deadline op de laatste dag | 5 |
| Twee reputaties | Rep is de gidsreputatie; de onderwereldreputatie bestaat alleen als idee (de identiteitsas) | Reputatie bij gewone mensen en reputatie in de onderwereld bewegen tegen elkaar in, onder meer door scooters te nemen. Beslist (hoofdstuk 9): gewone mensen = Rep (een scooter nemen: Rep −1, hooguit één keer per speldag); de onderwereld is het vertrouwen van de facties (OG en NG), zonder nieuwe meter | 5, 9 |
| Agenten op straat | Agenten alleen als personages in het verhaal (kapitein Bảo) | Ook een licht straatsysteem: agenten die wangedrag zien, fluiten en kort achtervolgen; ontsnappen of een envelop betalen | Open beslissingen |
| De opening (Scène 1) | Zes beats op zes plekken, Vietnamezen onderling in het Vietnamees (ondertiteld) | Over de testplekken heen (meer, spoorsteeg, Hàng Bạc, bedbeeld, kantoorset), met herladen achter zwart; alles in het Engels behalve het vers van de koude opening; de tussenpersoon heet *Middleman* tot juni; de bar van Bảo aan Tạ Hiện | 15 |
| Opening: gevolgen | Alleen de fooi (Th) en Bảo onthoudt een weigering | Ook: de toeristen laten staan kost Rep −1; de fooi bestaat alleen als Đức de tour afmaakt (voorstel) | 15 |
| Juni: de apotheek en de omweg | De apotheek achter de markt; de koerier kiest tussen de controlepost en de steegjes | De apotheek aan het westeinde van Hàng Bạc (noordkant, voorbij Cô Lan); de omweg is een nieuwe achtersteeg (ngõ) achter de zuidrij; het ziekenhuis blijft bedbeeld en tafelplek (binnenplaats) | 17 |
| Zijmissies | Geen; alleen kernmissies en factie- en toeristenklussen | Extra gidstours, koerierritten, buurtverhalen, verkennen en verzamelen, om de 3 speldagen per maand te vullen | Open beslissingen |

## Open beslissingen

**Beslist op 9 december 2026:**

| Onderwerp | Beslissing | Gevolg |
| --- | --- | --- |
| Platform | De browser (Safari op de iPhone); later eventueel ingepakt als app | Alle effecten uit hoofdstuk 6 zijn mogelijk; Expo Go valt af voor dit project |
| Scherm | Liggend | Camera en interface ontwerpen voor één stand |
| Speeltaal | Engels | Alle Ink-tekst in het Engels; Vietnamese woorden (cáu, em, con) blijven staan. De verhaalbijbel blijft Nederlands en wordt bij het schrijven vertaald |
| Portretten | 8 personages × 3 uitdrukkingen | 24 beelden, zoals in 2.1 |
| Zijmissies | Alle vier soorten: extra gidstours, koerierritten, buurtverhalen, verkennen en verzamelen | Samen te schrijven ná de maand mei, in het ritme van de verhaalbijbel |
| Agenten op straat | Licht systeem: een agent die wangedrag ziet, fluit en achtervolgt kort; ontsnappen of een envelop betalen | Uitgewerkt in hoofdstuk 16 (goedgekeurd 13 dec. 2026) |
| Kleurcodes | Tabel 1.3 blijft zoals ze is, na de stijltest | `src/core/palette.ts` is definitief; nieuwe kleuren alleen door mengen |
| Camera | 55° gekanteld, 30 m breed (40 m op de scooter) | Vaste standaard in `src/core/tuning.ts`; het testpaneel blijft voor proeven |

**Nog open:**

- [x] **Kleurcodes en camerahoek** bevestigen na de stijltest (zie hierboven).
- [x] **De twee reputaties in de meters** (gewone mensen en onderwereld): beslist in hoofdstuk 9 (10 dec. 2026): Rep voor gewone mensen, geen nieuwe onderwereldmeter; de onderwereld is OG en NG.
