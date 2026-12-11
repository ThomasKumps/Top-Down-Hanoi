// De tempelwachter van Đền Ngọc Sơn (hoofdstuk 12, stap 5). Đức krijgt een wierookstokje (gratis),
// kiest zijn vraag, schudt de koker (tempelbeeld), en de wachter leest het versje voor.
// Eén vraag per speldag: magLot(). Đức zegt er hooguit één zin op; geen uitleg, geen getal.

=== wachter_praten ===
{ not magLot():
    Keeper: You have asked today. The sticks do not like to be asked twice.
    -> END
}
{ wachter_kent:
    Keeper: The guide from the lake hotel. Without your foreigners today?
- else:
    Keeper: Incense is free. Take one.
}
The old man holds out a stick of incense. Đức lights it from the lamp. # wacht: 0.4
Keeper: One question. Ask it well.
+ [How is my father?] -> thanh
+ [Will Tí come home?] -> ti
+ [Will the house stand?] -> huis
+ [Not today.]
    Keeper: Then the incense was for the gods. That is not wasted.
    -> END

= thanh
# tempel: thanh
Đức kneels and asks about his father without saying it aloud.
# schud
Keeper: Let me see the number.
-> xinxam_thanh ->
-> na

= ti
# tempel: ti
Đức kneels and asks about Tí without saying it aloud.
# schud
Keeper: Let me see the number.
-> xinxam_ti ->
-> na

= huis
# tempel: huis
Đức kneels and asks about the house without saying it aloud.
# schud
Keeper: Let me see the number.
-> xinxam_huis ->
-> na

= na
Đức (neutral): Thank you, uncle.
# tempel: uit
The keeper puts the stick back in the cup without looking at it again.
-> END
