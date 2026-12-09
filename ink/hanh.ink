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
She picks up the bracelet again. The conversation is over.
-> END

= opnieuw
Hạnh (polishing): Still here? Buy something, or let a customer stand there.
-> END
