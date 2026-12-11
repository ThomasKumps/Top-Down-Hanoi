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

INCLUDE test.ink
INCLUDE hanh.ink
INCLUDE gids.ink

-> END
