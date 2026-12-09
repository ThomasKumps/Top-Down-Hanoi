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
