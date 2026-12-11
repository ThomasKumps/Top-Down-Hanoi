// Kernmissie mei: Bún chả en een envelop (verhaalbijbel; hoofdstuk 11.1).
// Het gegevensblok staat in src/missie/missies.ts (id bun_cha); het spel start deze knopen per stap.
// Meters per keuze uit de verhaalbijbel:
//   bij de bar: bia hơi NG +2, Geld −1 · binnen NG +2, Rep +1, Geld +2 · toilet NG +2, Rep −1
//   boodschapper: liegen OG −1, Ag +1 · negeren OG −2
//   mislukt (gezien): geen fooi, Rep −2, het hotel stuurt niemand meer; de envelop komt wel aan (NG +2).
// `# keuze:` zet waar Mark en Jodie bij de overdracht zijn (src/missie/opstelling.ts).

VAR bun_keuze = ""

=== bun_ophalen ===
Mark and Jodie are waiting outside their hotel, sunburnt and smiling.
Jodie: We want the real Hanoi. Not the hotel breakfast.
Đức (smile): Then we eat where the locals eat. Follow me, and stay close. # notitie: Mark and Jodie: lunch first, then Lâm's bar.
-> END

=== bun_rusteloos ===
Jodie: Đức? Wait for us!
-> END

=== bun_eten ===
Jodie: Is this where the locals eat? There's a man sleeping on his scooter.
Đức (smile): Best sign. If the cook is tired, the food is good.
Đức (smile): Dip the meat, then the noodles. Never the other way round.
Mark: And what's in the bag, mate? You're holding it like a baby.
* [Maps. Very old maps.]
    Đức (smile): Maps. Very old maps. Very precious.
    Mark: Ha. Fair enough.
* [Say nothing. Eat.]
    Đức (neutral): Eat, Mark. The meat gets cold.
    Mark looks at the bag a moment longer, then at his bowl. # wacht: 0.8
- Đức (neutral): Next stop: a street with music. Stay with me.
-> END

=== bun_karaoke ===
Neon in the afternoon. Lâm leans in the doorway of his bar.
Jodie: Karaoke! We have to!
* [The bia hơi corner. Best beer in town.]
    ~ bun_keuze = "bia"
    ~ verschuif("geld", -1)
    Đức (smile): First, the best beer in town. Over there, on the corner. I'll pay. # keuze: bia
    Jodie: You're a legend.
* [Take them in with you.]
    ~ bun_keuze = "binnen"
    Đức (smile): One song. Pick a song, I'll get the room. # keuze: binnen
    Mark: Oh no. Oh yes.
* [Leave them: "Toilet."]
    ~ bun_keuze = "toilet"
    Đức (neutral): Wait here one minute. Toilet. # keuze: toilet
    Jodie: In a karaoke bar?
- Lâm (smooth): Bảo's boy. Come here. # notitie: Lâm: hand over the envelope. Don't let them see.
-> END

=== bun_rusteloos_bar ===
{ bun_keuze:
- "binnen": Mark: Đức! Your song is next!
- else: Jodie: Đức? That's a long toilet.
}
-> END

=== bun_gezien ===
Jodie: Was that money? Đức, what was that?
Mark: We're going back to the hotel, mate. Don't follow us.
~ mislukt()
~ verschuif("rep", -2)
~ spoor("hotel")
Lâm takes the envelope anyway, without looking at them. # wacht: 0.8
~ verschuif("ng", 2)
Lâm (irritated): Next time, come alone.
Đức (guilty): No tip today. And that hotel will not send me anyone again.
-> END

=== bun_pakje ===
Lâm weighs the envelope in his hand without opening it.
~ verschuif("ng", 2)
Lâm (smooth): Bảo's boy. Quick. Take this back with you. Don't open it.
He presses a small packet into the canvas bag. # notitie: Lâm's packet for Bảo. Do not open it.
-> END

=== bun_boodschapper ===
Across the street, a thin man in a white shirt has been watching. Tùng.
Tùng: Karaoke at two in the afternoon, Đức?
* [Lie: "I brought tourists."]
    ~ verschuif("og", -1)
    ~ verschuif("ag", 1)
    Đức (smile): I brought tourists. They wanted to sing.
    Tùng: Of course they did.
* [Ignore him. Walk on.]
    ~ verschuif("og", -2)
    Đức does not look back.
    Tùng is already walking toward the silver shop. # wacht: 0.8
-
-> END

=== bun_fooi ===
{ bun_keuze:
- "bia":
    Mark: Best beer in town. You weren't lying.
    Jodie: Here. For lunch, and for the beer.
    Đức (smile): The tip pays for the beer. Almost.
- "binnen":
    ~ verschuif("rep", 1)
    ~ verschuif("geld", 2)
    Mark: I have never sung that badly in my life. Best day of the trip.
    Jodie: Take it. All of it. You earned it.
    Đức (smile): A big tip, and nobody saw a thing.
- else:
    ~ verschuif("rep", -1)
    Jodie: Thanks for lunch, Đức.
    She looks at the bar door once more, and counts out a small tip. # wacht: 0.8
    Đức (guilty): A small tip. And a woman who will remember the toilet.
}
-> END

=== bun_mislukt ===
The phone buzzes. Captain Bảo.
Bảo (cold): The envelope is still in your bag, em. Lâm waited all week.
~ verschuif("ng", -1)
-> END
