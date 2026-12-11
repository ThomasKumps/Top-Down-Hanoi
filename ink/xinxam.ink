// Xin xăm (hoofdstuk 12): het versje van de tempelwachter. Eén knoop per vraag; lot(vraag) geeft
// de band van de meter (gunstig 6–10, gemiddeld 4–5, ongunstig 0–3). Ink kiest per band één van
// drie versjes (shuffle), zodat dezelfde stand niet steeds dezelfde zin geeft. Eigen versjes, geen
// echte tempelteksten; de drie van Thanh in de eerste kolom komen uit de verhaalbijbel.
// Een scène roept ze aan als tunnel: -> xinxam_thanh -> ; het lot verandert nooit een meter.

=== xinxam_thanh ===
{ lot("thanh"):
- "gunstig": {~The river returns to its bed.|The lamp still has oil for many nights.|After the long rain, the old tree puts out a leaf.} # vers
- "gemiddeld": {~The tree still stands, but the roots are sick.|The boat holds, but the rower is tired.|Half the moon is hidden; half still gives light.} # vers
- else: {~The leaf is already yellow, and it is not yet autumn.|The candle is burning at both ends.|The tide goes out and does not say when it will return.} # vers
}
->->

=== xinxam_ti ===
{ lot("ti"):
- "gunstig": {~The swallow knows the way back to the eaves.|A kite on a long string still comes down to the hand.|The road that took him is the road that brings him.} # vers
- "gemiddeld": {~The swallow circles, but the eaves are far.|A letter is written, but not yet sent.|The door is open; nobody stands in it.} # vers
- else: {~The kite has cut its string.|Footprints in wet sand, and the sea coming in.|The bird has found another roof.} # vers
}
->->

=== xinxam_huis ===
{ lot("huis"):
- "gunstig": {~Old beams carry more than new ones.|Many hands, one roof.|The foundation is older than the storm.} # vers
- "gemiddeld": {~The roof holds, but the rain finds the cracks.|One pillar leans; the others hold it up.|The walls are strong; the neighbours are counting.} # vers
- else: {~Termites sing quietly in the beams.|The water is already climbing the steps.|A house sold room by room is no longer a house.} # vers
}
->->

// Proef: alle drie de vragen na elkaar (testpaneel, en de controle speelt hiermee elke band).
=== test_xinxam ===
-> xinxam_thanh ->
-> xinxam_ti ->
-> xinxam_huis ->
-> END

// Proef voor het tempelbeeld (12.4 stap 4): kies een vraag, schud de koker (knop vasthouden),
// het stokje valt, het nummer, dan het versje. Stap 5 laat de tempelwachter dit doen.
=== test_tempel ===
Đức kneels with the bamboo cup. Which question does he bring?
+ [How is my father?] -> thanh
+ [Will Tí come home?] -> ti
+ [Will the house stand?] -> huis

= thanh
# tempel: thanh
# schud
-> xinxam_thanh ->
-> uit

= ti
# tempel: ti
# schud
-> xinxam_ti ->
-> uit

= huis
# tempel: huis
# schud
-> xinxam_huis ->
-> uit

= uit
# tempel: uit
The smoke goes on rising. Outside, the lake is grey.
-> END
