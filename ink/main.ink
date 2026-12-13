// Hoofdbestand van het verhaal (hoofdstuk 7). Elke maand en elk personage krijgt een eigen
// bestand dat hier met INCLUDE wordt opgenomen. Het spel start een gesprek altijd met de
// naam van een knoop; de hoofdstroom zelf eindigt meteen.

// Functies die het spel aanbiedt (7.1, 9.1). Meters: th, ti, bu, og, ng, ag, geld, rep (en test).
// klus("og" | "ng" | "toerist") meldt een gedane klus; spoor(naam) een blijvend spoor (game/maand.ts).
EXTERNAL meter(naam)
EXTERNAL verschuif(naam, stap)
EXTERNAL maand()
EXTERNAL dag()
EXTERNAL uur()
EXTERNAL weer()
EXTERNAL jubileum()
EXTERNAL gestolen()
EXTERNAL klus(soort)
EXTERNAL spoor(naam)
// Hoofdstuk 11: bied(id) biedt een missie aan; gelukt() en mislukt() ronden de lopende af;
// missie(id) geeft haar stand ("verborgen", "aangeboden", "bezig", "gelukt", "mislukt").
EXTERNAL bied(id)
EXTERNAL gelukt()
EXTERNAL mislukt()
EXTERNAL missie(id)
// Hoofdstuk 12: lot("thanh" | "ti" | "huis") geeft "gunstig", "gemiddeld" of "ongunstig";
// kieu() de groep "rustig", "onrust_og", "onrust_ng", "gevaar_og" of "gevaar_ng". Verandert niets.
EXTERNAL lot(vraag)
EXTERNAL kieu()
// magLot(): mag Đức vandaag nog een vraag stellen in de tempel (één per speldag)?
EXTERNAL magLot()
// Hoofdstuk 13: envelop() betaalt de envelop van deze maand (één keer) en geeft terug of het lukte.
EXTERNAL envelop()
// Hoofdstuk 16: aanhouding() = waarom de agent Đức aanhoudt ("gestolen", "botsing", "eenrichting",
// "lading", "verdacht"); boete() = wat de envelop kost; inbeslag() neemt de scooter (en twee uur).
EXTERNAL aanhouding()
EXTERNAL boete()
EXTERNAL inbeslag()

INCLUDE test.ink
INCLUDE hanh.ink
INCLUDE gids.ink
INCLUDE proef.ink
INCLUDE bun_cha.ink
INCLUDE og.ink
INCLUDE xinxam.ink
INCLUDE kieu.ink
INCLUDE tempel.ink
INCLUDE tempel_meer.ink
INCLUDE ziekenhuis.ink
INCLUDE agent.ink

-> END
INCLUDE opening.ink
