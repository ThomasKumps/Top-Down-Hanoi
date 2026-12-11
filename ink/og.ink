// Factieklus oude garde, mei: Eerste aflossing (verhaalbijbel; hoofdstuk 11, stap 5).
// Bà Hạnh biedt haar aan in K2 (hanh.ink, bied("og_aflossing")). Gegevensblok: src/missie/missies.ts.
// Meters uit de verhaalbijbel: dreigen OG +2, Bu −1 · bijleggen OG +1, Bu +1, Geld −2 · uitstel OG −1, Bu +1.
// Mislukt (niet gedaan voor het einde van de maand): Tùng neemt de kassa mee, OG −2, Geld −2.

VAR og_keuze = ""

=== og_lan ===
The chè stall smells of coconut and pandan. An old woman ladles beans into glasses.
Cô Lan: Đức? Little Đức who always came begging for chè? Look how tall you are.
Đức (neutral): Cô, I didn't come for chè.
Her smile fades.
Cô Lan: No. I can see that. I have half. The rain keeps the customers away.
Across the street, Khoa leans on a scooter and winks. He collects for Bà Hạnh too. # wacht: 0.8
* [Threaten her.]
    ~ og_keuze = "dreigen"
    ~ verschuif("og", 2)
    ~ verschuif("bu", -1)
    Đức (neutral): Bà Hạnh does not wait for the sun, cô.
    She empties the tin into his hand. All of it. Tomorrow her stall will stay shut. # wacht: 0.8
* [Pay the rest yourself.]
    ~ og_keuze = "bijleggen"
    ~ verschuif("og", 1)
    ~ verschuif("bu", 1)
    ~ verschuif("geld", -2)
    Đức (guilty): Give me what you have. The rest is on me.
    Cô Lan: You were always a good boy, Đức.
* [Give her until next Friday.]
    ~ og_keuze = "uitstel"
    ~ verschuif("og", -1)
    ~ verschuif("bu", 1)
    Đức (smile): Next Friday. I'll say the market was quiet.
    Cô Lan: Next Friday. I won't forget.
- ~ klus("og")
Đức (neutral): Now Tùng, behind the silver shop. # notitie: Bà Hạnh's money: to Tùng, at the silver shop.
-> END

=== og_afleveren ===
Tùng waits beside the silver shop, hands in his pockets.
{ og_keuze == "uitstel":
    Tùng: Half? And a promise? # wacht: 0.6
    Tùng: Soft hands, Đức. Soft hands don't pay interest.
- else:
    Tùng counts the notes with his thumb, twice.
    Tùng: It's all there. She'll be pleased.
}
Inside the shop, the polishing stops for a moment, then goes on.
-> END

=== og_mislukt ===
In the morning, Tùng walks into the bia hơi stall without a word.
~ verschuif("og", -2)
~ verschuif("geld", -2)
He takes the cash box from under the counter and walks out again. # wacht: 0.8
Đức (guilty): Bà Hạnh doesn't wait for me either.
-> END
