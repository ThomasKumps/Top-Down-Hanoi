// Hoofdstuk 13: het ziekenhuisbezoek. Het bedbeeld opent met `# bed: gang` of `# bed: raam`
// (de betere plek, met de fooi uit de opening) of `# bed: th` (de plek volgt Th) en sluit met `# bed: uit`.

// Proef voor het bedbeeld (13.4 stap 1): de gang of het raam, zonder verhaal.
=== test_bed ===
Which spot in the corridor?
+ [The corridor] -> gang
+ [By the window] -> raam
+ [Wherever Th puts him] -> th

= gang
# bed: gang
The corridor hums. Somebody is cooking rice on a gas burner between the stretchers.
Thanh (calm): You came.
-> uit

= raam
# bed: raam
At the end of the corridor, by the window, it is almost quiet. Rain runs down the glass.
Thanh (calm): You came.
-> uit

= th
# bed: th
Đức finds him where his health has put him.
Thanh (calm): You came.
-> uit

= uit
Đức sits with him until he sleeps.
# bed: uit
Outside, the city has not noticed anything.
-> END
