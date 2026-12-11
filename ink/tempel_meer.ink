// Toeristenklus mei: De tempel op het meer (hoofdstuk 12.1). Gegevensblok: src/missie/missies.ts
// (id tempel_meer). Ingrid, Paul en hun dochter Lotte; de legende bij de brug; in de tempel vraagt
// Lotte naar de stokjes, Đức doet het zelf (de vraag over zijn vader ligt vast) en vertaalt het versje.
// Meters (verhaalbijbel): vertalen als goed nieuws Rep +1, Geld +1 · eerlijk Rep +1.
// Een rustmissie: niets laat haar mislukken, alleen de deadline (dan zonder meters).
// Daarna herkent de tempelwachter Đức (VAR wachter_kent, ink/tempel.ink).

VAR wachter_kent = false

=== tempel_ophalen ===
A family waits outside the hotel: a mother with a guidebook, a father with a camera, a girl of fourteen.
Ingrid: You are Đức? The hotel says you know the temple on the lake.
Đức (smile): The red bridge, the turtle, the temple. Stay close; the crossing is the hard part. # notitie: Ingrid, Paul and Lotte: the bridge, then the temple.
-> END

=== tempel_rusteloos ===
Paul: Đức? Lotte wants a photo. Can we stop a minute?
-> END

=== tempel_legende ===
The bridge is red against the grey water. Halfway out, the small tower on its island.
Lotte: Why is it called the lake of the returned sword?
Đức (smile): Six hundred years ago a fisherman found a sword in his net. The blade went to a man called Lê Lợi.
Đức (smile): With it he drove out the Ming. Afterwards he was boating here, and a golden turtle rose and asked for it back.
Đức (neutral): So he gave it back. The turtle took it down, and the lake got its name.
Paul: And the turtles? Are they still here?
* [One. Very old. People say.]
    Đức (smile): One. Very old, very big. People say when it comes up, something is about to change.
    Lotte looks at the water for a long time. # wacht: 0.6
* [Only in the story.]
    Đức (neutral): Only in the story. But nobody here fishes in this lake.
- Đức (smile): Over the bridge now. Mind the steps.
-> END

=== tempel_stokjes ===
Inside, incense and murmuring. An old woman kneels and shakes a bamboo cup until one stick falls out.
Lotte: What is she doing with the sticks?
Đức (neutral): She asks a question. The stick that falls has a number; the number has a verse.
Ingrid: Show us. Please?
Đức (neutral): All right. One question.
The keeper nods at him as if he has been expecting this. He hands Đức the cup.
# tempel: thanh
Đức kneels. He does not say the question aloud. It is about his father.
# schud
Keeper: Let me see the number.
-> xinxam_thanh ->
Lotte: What does it say?
* [Tell them it is good news.]
    Đức (smile): It says the family will be healthy and the house will be full. Very good number.
    ~ verschuif("rep", 1)
    ~ verschuif("geld", 1)
    Ingrid: Oh, how lovely. Paul, give him something for the temple. And for him.
* [Tell them what it says.]
    Đức (neutral): It is a verse. It is about my father. It says what it says.
    ~ verschuif("rep", 1)
    Ingrid: Thank you for showing us. Really.
- # tempel: uit
~ wachter_kent = true
~ klus("toerist")
Outside, Lotte photographs the bridge. The keeper watches Đức go, and remembers his face.
-> END

=== tempel_mislukt ===
The family from the lake hotel found another guide. The hotel does not ask again.
-> END
