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

// Ziekenhuisbezoek mei: De eerste envelop (verhaalbijbel, Mei 2010). Stap 4 zet het bezoek in de maand;
// stap 5 schrijft de scène uit (de vraag over het geld, Thanhs zinnen).
=== zh_mei ===
The state hospital. Evening.
# bed: gang
# boek: tas
The corridor hums. Somebody is cooking rice on a gas burner between the stretchers.
Thanh (calm): Did you bring my Kiều?
# boek: geef
Đức puts the book on the nightstand.
# arts
Doctor: A scan tomorrow. If the family understands.
{ envelop():
    # envelop: arts
    Đức slides the envelope across the blanket.
- else:
    Đức's hand stays empty. The doctor writes something down.
}
# arts: weg
The doctor walks on.
# boek: open
Thanh opens the book without looking.
-> kieu_vers ->
# boek: dicht
Thanh (calm): Enough poetry. Go and sleep, con.
# bed: uit
Outside, the city has not noticed anything.
-> END
