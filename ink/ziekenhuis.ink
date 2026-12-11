// Hoofdstuk 13: het ziekenhuisbezoek. Het bedbeeld opent met `# bed: gang` of `# bed: raam`
// (de betere plek, met de fooi uit de opening) of `# bed: th` (de plek volgt Th) en sluit met `# bed: uit`.
// Aan het bed: `# boek: tas|geef|open[, thanh|duc]|dicht`, `# arts`, `# arts: weg`, `# envelop: arts`.
// envelop() betaalt de envelop van deze maand (één keer) en zegt of er genoeg Geld was.

// Proef voor het bedbeeld (13.4 stappen 1 tot 3): de plek, het boek, de arts en de envelop.
=== test_bed ===
Which spot in the corridor?
+ [The corridor] -> gang
+ [By the window] -> raam
+ [Wherever Th puts him] -> th

= gang
# bed: gang
# boek: tas
The corridor hums. Somebody is cooking rice on a gas burner between the stretchers.
-> bezoek

= raam
# bed: raam
# boek: tas
At the end of the corridor, by the window, it is almost quiet. Rain runs down the glass.
-> bezoek

= th
# bed: th
# boek: tas
Đức finds him where his health has put him.
-> bezoek

= bezoek
Thanh (calm): Did you bring my Kiều?
# boek: geef
Đức puts the book on the nightstand.
# arts
A doctor stops at the foot of the bed. He reads his clipboard, not Đức.
Doctor: A scan tomorrow. If the family understands.
{ envelop():
    # envelop: arts
    Đức slides the envelope across the blanket.
- else:
    Đức's hand stays empty. The doctor writes something down.
}
# arts: weg
The doctor walks on.
Who reads?
+ [Thanh] 
    # boek: open
    Thanh opens the book without looking.
+ [Đức]
    # boek: open, duc
    Đức opens the book where it falls open.
- -> kieu_vers ->
# boek: dicht
Thanh (calm): Enough poetry. Go and sleep, con.
-> uit

= uit
# bed: uit
Outside, the city has not noticed anything.
-> END

// Ziekenhuisbezoek mei: De eerste envelop (verhaalbijbel, Mei 2010; hoofdstuk 13.1).
// De plek: de gang, of met de fooi uit de opening het raam (13.5 nr. 5; de opening bestaat nog niet,
// het testpaneel zet opening_fooi). Te weinig Geld: geen keuze, de arts loopt door (envelop() rekent
// Th −1 extra) en Thanh stelt de geldvraag niet. De leugen telt in thanh_leugens (geen meter);
// de waarheid kost Ag −1.
VAR opening_fooi = false
VAR thanh_leugens = 0

=== zh_mei ===
The state hospital. Evening.
{ opening_fooi:
    # bed: raam
    # boek: tas
    At the end of the corridor, by the window, it is almost quiet. Rain runs down the glass.
- else:
    # bed: gang
    # boek: tas
    The corridor hums. Somebody is cooking rice on a gas burner between the stretchers.
}
Thanh (calm): Did you bring my Kiều?
# boek: geef
Đức puts the book on the nightstand.
Thanh (calm): Good. It's the only thing in this building that doesn't ask for money.
# arts
A doctor stops at the foot of the bed. He reads his clipboard, not Đức.
Doctor: A scan tomorrow. If the family understands.
{ envelop():
    # envelop: arts
    Đức slides the envelope across the blanket.
    # arts: weg
    The doctor walks on. The envelope is gone.
    -> geldvraag
- else:
    Đức's hand stays empty. The doctor waits a moment, writes something down.
    # arts: weg
    He walks on.
    Thanh (calm): You look tired. Sit.
    -> vers
}

= geldvraag
Thanh (calm): Where does that money come from, con?
+ [Tours. It's going well.]
    Đức (guilty): Tours. It's going well.
    ~ thanh_leugens += 1
    Thanh nods. He looks at Đức for a long time, and asks nothing more.
+ [From a policeman. For Tí.]
    Đức: From a policeman. For Tí.
    ~ verschuif("ag", -1)
    Thanh closes his eyes.
    Thanh (calm): Then I already know which policeman. Careful with his tea.
- -> vers

= vers
# boek: open
Thanh opens the book without looking, where it falls open.
-> kieu_vers ->
# boek: dicht
Thanh lays his hand on the page. He explains nothing.
Thanh (loving): Enough poetry. Go and sleep, con.
# bed: uit
Outside, the city has not noticed anything.
-> END
