// Hoofdstuk 16: aangehouden door een agent op straat (16.1). Het spel start agent_aanhouding als
// een agent Đức inhaalt. aanhouding() = de reden, boete() = wat de envelop kost (Geld, al verdubbeld
// als hij herkend werd), inbeslag() = de agent neemt de scooter ("gestolen", "eigen" of "geen") en
// Đức zit twee uur op het bureau. Twee aanhoudingen op één dag: de volgende ochtend agent_bao bij de
// bia hơi, of agent_bao_bon als Đức niet komt.

=== agent_aanhouding ===
~ temp prijs = boete()
{ aanhouding():
- "gestolen": Officer: Off the bike. That bike isn't yours, is it?
- "botsing": Officer: You put a man on the ground back there. Don't tell me you didn't see him.
- "eenrichting": Officer: One way. The sign is as big as your head.
- "lading": Officer: Stop there. What's in the boxes?
- else: Officer: You. Why the hurry?
}
Officer: Papers.
Đức (guilty): Officer, I'm just working. Tours. Tourists.
Officer: Everybody is just working.
+ {meter("geld") >= prijs} [Slide an envelope]
    Đức folds the notes inside his papers and hands them over.
    ~ verschuif("geld", -prijs)
    The officer looks at the traffic for a long moment. When he gives the papers back, they are thinner.
    Officer: Go. Slowly.
    -> END
+ {meter("ng") >= 6} [Say Captain Bảo's name]
    Đức (neutral): Captain Bảo knows me. You can call him.
    The officer looks at him for a long time. Then he turns his back and makes a call.
    Officer: Go.
    ~ verschuif("ng", -2)
    -> END
+ {meter("geld") < prijs} [I have nothing]
    Đức (guilty): I have nothing on me. Look.
    -> beslag
+ {meter("geld") >= prijs} [Refuse]
    Đức (neutral): I've done nothing wrong.
    Officer: Then you won't mind waiting.
    -> beslag

= beslag
~ temp wat = inbeslag()
{ wat:
- "gestolen": The officer takes the keys. The bike will go back to whoever it belongs to.
- "eigen": The officer takes the keys of Đức's own scooter. It stays at the station until morning.
- else: The officer writes Đức's name on his pad, slowly, letter by letter.
}
Two hours on a plastic chair at the station. The people at the stalls saw everything.
~ verschuif("rep", -1)
-> END

=== agent_bao ===
Captain Bảo sits at the bia hơi in uniform. A glass of beer in front of him. He hasn't touched it.
Bảo (cold): Twice in one day, em.
Bảo (cold): My men write everything down. And I read everything.
He stands up and leaves a receipt under the glass. One beer. Not paid.
~ verschuif("ng", -1)
~ verschuif("ag", 1)
-> END

=== agent_bao_bon ===
A receipt under the door this morning. Bia hơi, one glass, not paid. Captain Bảo's handwriting.
~ verschuif("ng", -1)
~ verschuif("ag", 1)
-> END
