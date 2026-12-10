// Gesprekken met Bà Hạnh die niet aan een maand vastzitten.

// Aanspreken in haar winkel. Proefgesprek voor hoofdstuk 7 (7.4 stap 5): verzonnen testtekst,
// te vervangen door een echte scène uit de verhaalbijbel.
=== hanh_praten ===
{ hanh_praten > 1: -> opnieuw }
Bà Hạnh rubs a silver bracelet with a soft cloth. She does not look up.
Hạnh (polishing): Đức. You walk past my shop every day, and you never come in.
Đức (smile): I bring you tourists, bà. Half of Hàng Bạc sells silver because of me.
Hạnh (polite): Tourists buy rings for a week. My customers buy for their grandchildren.
She sets the bracelet down. The cloth stays in her hand. # wacht: 1
Hạnh (hard): People say you do other work at night. Work that pays.
Đức (guilty): People say a lot of things on this street.
* [Laugh it off]
    ~ verschuif("test", 1)
    Đức (smile): If I had money, bà, would I still ride that scooter?
    Hạnh (polite): A clever boy always has an answer. That is what worries me.
* [Tell her the truth]
    ~ verschuif("test", -1)
    Đức (neutral): Sometimes. The hospital does not wait for the tourist season.
    Hạnh (polishing): No. It never does.
- Hạnh (polishing): My mother read Kiều to me behind this counter. # wacht: 0.8
Trăm năm trong cõi người ta, chữ tài chữ mệnh khéo là ghét nhau. # vers
A hundred years in this world of ours: talent and fate love to quarrel. # vertaling
Hạnh (hard): Talent and fate, cháu. Be careful which one you are spending.
She looks at him for a long time. Then she folds the cloth and puts it away. # wacht: 0.8
Hạnh (polite): Sit. Since you are here, you can drink my tea.
-> hanh_thee

= opnieuw
Hạnh (polishing): Still here? Buy something, or let a customer stand there.
-> END

// Proef-theemoment (8.4 stap 6): volgt uit het proefgesprek. Verzonnen testtekst, net als hierboven.
// Het ritueel (8.1): schenken, drinken, de envelop. Keuzes liggen op de voorwerpen.
// Wat de gastheer zelf doet (half vol, eerst voor Đức, bijschenken) volgt de theetekens.
=== hanh_thee ===
# tafel: zilverwinkel, hanh
She clears a space between the trays of rings and sets down two cups.
Hạnh (polite): The pot is by your hand. # tijd: 10
+ [Pour for her #voorwerp: theepot]
    # schenk: duc
    ~ verschuif("test", 1)
    She watches the cup fill. She lets him finish before she speaks.
    Hạnh (polite): Someone taught you something, at least.
    # schenk: hanh
+ [Wait #voorwerp: kopje]
    ~ verschuif("test", -1)
    The silence lasts a little too long. # wacht: 1
    Hạnh (hard): Young people wait to be served now. Fine.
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
    ~ verschuif("test", -1)
    The tea goes cold between them. # wacht: 1
- # drink: hanh
Hạnh (hard): You have something for me in that bag. I can tell by the way you sit. # tijd: 12
+ [Slide it across #voorwerp: envelop]
    # envelop
    ~ verschuif("test", 1)
    She does not open it. She does not need to.
    Hạnh (polite): Tell your family I said thank you. Only that.
+ [Keep it in the bag]
    ~ verschuif("test", -1)
    Đức (guilty): Next week, bà.
    Hạnh (hard): Next week, then. I am old, cháu. I count weeks.
- She stands. The tea is over. # wacht: 0.6
# tafel: uit
Hàng Bạc is loud again. Behind him, she is already polishing.
-> END
