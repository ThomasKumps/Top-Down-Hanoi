// Hoofdbestand van het verhaal (hoofdstuk 7). Elke maand en elk personage krijgt een eigen
// bestand dat hier met INCLUDE wordt opgenomen. Het spel start een gesprek altijd met de
// naam van een knoop; de hoofdstroom zelf eindigt meteen.

// Functies die het spel aanbiedt (7.1). Meters: geld, test, gewoon, onderwereld.
EXTERNAL meter(naam)
EXTERNAL verschuif(naam, stap)
EXTERNAL maand()
EXTERNAL dag()
EXTERNAL uur()
EXTERNAL weer()
EXTERNAL jubileum()
EXTERNAL gestolen()

INCLUDE test.ink
INCLUDE hanh.ink

-> END
