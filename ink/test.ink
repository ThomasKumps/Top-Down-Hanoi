// Testtekst voor de bouw van hoofdstuk 7; geen verhaal.
=== test_hallo ===
Đức (neutral): Testing, one, two.
-> END

=== test_lezer ===
A scooter horn, far away.
Hạnh: You are late, cháu.
Đức (guilty): The traffic on Hàng Bạc…
Hạnh (hard): It is always the traffic. # wacht: 1.5
{ weer() == "bui": Rain drums on the awning. }
Hạnh: Month {maand()}, day {dag()}. # geluid: thee_schenken
Đức: Yes, bà. # tijd: 8
* [Apologise]
    ~ verschuif("test", 1)
    Đức (smile): I'm sorry, bà.
* [Say nothing]
    ~ verschuif("test", -1)
- Trăm năm trong cõi người ta, # vers
A hundred years in this life of ours, # vertaling
The test meter reads {meter("test")}.
-> END

// Hoofdstuk 8 stap 3: alle tafeltags. Keuzes op een voorwerp: de tag staat binnen de haken.
=== test_tafel ===
# tafel: zilverwinkel, hanh
Hạnh (polite): Sit. The tea is still hot.
+ [Pour for her first #voorwerp: theepot]
    # schenk: duc
    ~ verschuif("test", 1)
    She watches the cup fill. She says nothing.
+ [Wait #voorwerp: kopje]
    # schenk: hanh, hanh
    She pours. Her own cup first.
+ [Say nothing]
    The silence stretches.
- # schenk: hanh
Hạnh: Drink, before it gets cold.
# drink: duc
# drink: hanh
+ [Slide the envelope across #voorwerp: envelop]
    # envelop
    She does not touch it. Not yet.
+ [Keep the envelope]
    Đức: Another time, bà.
- # tafel: uit
Back in the street. A scooter horn, far away.
-> END
