// Gesprekken met Bà Hạnh die niet aan een maand vastzitten.

// Het kernmoment "De rente slaapt niet" (verhaalbijbel, mei, K2), als proef in haar winkel:
// de eerste ontmoeting, de thee, de vraag over de karaokebar en de opdracht (Cô Lan).
// Alleen de keuze over de karaokebar verschuift meters (9.4 stap 6); het ritueel kleurt de scène.
// Een tweede bezoek: alleen de thee, en de tafel leest OG (8.1, 9.1).
VAR hanh_k2 = false

=== hanh_praten ===
// K2 komt na de kernmissie (verhaalbijbel): zolang die loopt of open staat, stuurt ze hem weg
{ missie("bun_cha") == "aangeboden" or missie("bun_cha") == "bezig": -> nog_niet }
{ hanh_k2: -> opnieuw }
Bà Hạnh rubs a silver bracelet with a soft cloth. She does not look up.
Đức (neutral): Bà. I came about the debt.
Hạnh (polishing): Everyone comes about the debt. Nobody comes for the tea.
Hạnh (polite): Sit, cháu. You look like your father, back when he still had a stamp.
-> hanh_thee

= nog_niet
Bà Hạnh looks at the bag on his shoulder, then back at her bracelet.
Hạnh (polishing): You have work today, cháu. Come back when it is done.
-> END

= opnieuw
Bà Hạnh does not look up from the bracelet.
Hạnh (polishing): Back again. Then sit, and drink.
-> hanh_thee

// Het ritueel (8.1): schenken, drinken. Keuzes liggen op de voorwerpen.
// Wat de gastheer zelf doet (half vol, eerst voor Đức, bijschenken) volgt de theetekens (OG).
=== hanh_thee ===
# tafel: zilverwinkel, hanh
She clears a space between the trays of rings and sets down two cups.
Hạnh (polite): The pot is by your hand. # tijd: 10
+ [Pour for her #voorwerp: theepot]
    # schenk: duc
    She watches the cup fill. She lets him finish before she speaks.
    # schenk: hanh
+ [Wait #voorwerp: kopje]
    The silence lasts a little too long. # wacht: 1
    # schenk: hanh
    # schenk: hanh, hanh
- Hạnh (polishing): Drink. Tea is not for looking at.
+ [Drink it all #voorwerp: kopje]
    # drink: duc
    Hạnh (polite): Thirsty. Or nervous.
+ [Take a sip]
    # drink: duc, slok
    Hạnh (polishing): Good. Slowly.
+ [Leave it]
    The tea goes cold between them. # wacht: 1
- # drink: hanh
{ hanh_k2: -> rust }
~ hanh_k2 = true
Hạnh (polishing): Did you know your father once crossed my name off a list?
Hạnh (hard): A list of people who would lose their house. I never forget that.
Hạnh (hard): Not the kindness. And not the debt.
Hạnh (polishing): My mother read Kiều to me behind this counter. # wacht: 0.8
Trăm năm trong cõi người ta, chữ tài chữ mệnh khéo là ghét nhau. # vers
A hundred years in this world of ours: talent and fate love to quarrel. # vertaling
Hạnh (hard): You were seen at Lâm's karaoke. Karaoke at two in the afternoon.
+ [Lie: "Guide work."]
    ~ verschuif("ag", 1)
    Đức (smile): Guide work, bà. The tourists wanted to sing.
    She smiles, and says nothing at all. # wacht: 1.2
+ [Half the truth]
    ~ verschuif("og", 1)
    ~ verschuif("ag", 1)
    Đức (guilty): A policeman has my brother, bà.
    Hạnh (polite): You did not lie to me, cháu. I will remember that.
- Hạnh (polishing): Cô Lan at the night market owes me something.
~ bied("og_aflossing")
Hạnh (polite): What you collect from her comes off your father's interest.
Hạnh (polite): Whoever collects, is collected from less.
She sets the bracelet down and looks at him for the first time. # wacht: 0.8
Hạnh (hard): The interest does not sleep, cháu. Not even when your father sleeps. # notitie: Bà Hạnh: the interest does not sleep.
-> uit

= rust
Hạnh (polite): Cô Lan is still waiting for you. Go.
-> uit

= uit
She stands. The tea is over. # wacht: 0.6
# tafel: uit
Hàng Bạc is loud again. Behind him, she is already polishing.
-> END
