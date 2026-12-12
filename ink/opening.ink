// Hoofdstuk 15: de opening (verhaalbijbel, Scène 1). Zes beats; het spel start elke knoop op de
// testplek van die beat (src/opening/opening.ts) en gaat na het einde door zwart naar de volgende.
// Geen meters hier: de opening onthoudt alleen keuzes, eindStand (opening.ts) maakt er de stand
// van mei van (Th +1 met de fooi, Rep −1 wie de toeristen liet staan). opening_fooi staat in ziekenhuis.ink.
VAR gids_toon = ""
VAR danny_mee = false
VAR weggelopen = false
VAR bao_geweigerd = false
VAR opening_gezien = false

// Beat 0: de koude opening, oktober, het meer bij nacht. Het vers blijft onvertaald (15.1).
=== opening_koud ===
Fireworks over the lake. Thousands of people, flags, a city that is a thousand years old tonight.
A scooter cuts through the crowd. Đức. Blood on his windbreaker, something pressed under his jacket.
He does not look at the fireworks.
# wacht: 1
Trăm năm trong cõi người ta, chữ tài chữ mệnh khéo là ghét nhau… # vers
-> END

// Beat 1: de ochtend voor het familiehuis. Keuzes zonder gevolg: alleen kennismaking.
=== opening_ochtend ===
Plastic stools scrape. Glasses clink. Thanh is pouring bia hơi; Tí sits on a stool with his phone.
Tí: Look, the Wind is awake. Found your Westerners yet, anh?
Đức (neutral): Two Australians at ten. What are you doing here? Shouldn't you be working?
Tí: I've got something better. A friend of a friend. Real money.
Thanh (calm): "A friend of a friend" is how every bad week starts.
A man in a neat polo shirt walks up. He orders nothing. He puts a folded note on the counter. # regie: tung_komt
Tùng: Bà Hạnh sends her greetings. She asks after your health. End of the month, chú.
# regie: tung_weg
He leaves. Thanh coughs, for a long time, and puts the note in his breast pocket without reading it.
-> vragen

= vragen
* [Ask Ba about the note]
    Đức (neutral): What was that, Ba?
    Thanh (calm): Paper. Old men get a lot of paper.
    -> vragen
* [Ask Tí about his friend]
    Đức (neutral): Which friend, Tí?
    Tí: You don't know him. That's the beauty of it.
    He laughs it away.
    -> vragen
+ [Go]
    -> weg

= weg
Thanh (calm): Go to work. Tourists don't wait.
-> END

// Beat 2: de stroom. Rijden over Hàng Bạc; de omkoping op het kruispunt komt zonder woorden (15.1).
=== opening_stroom ===
Đức puts on his helmet with the stickers and rides into the Old Quarter.
-> END

// Beat 3: het meer. De toon van de gids, Danny, het telefoontje, de eerste keuze tussen geld en tijd.
=== opening_meer ===
Jodie holds up a guidebook. Mark waves as if Đức might miss them.
Đức (smile): Welcome to Hanoi! You see the little tower in the lake? Turtle Tower.
Đức (smile): Old story: a king, a magic sword, a turtle who takes it back. I tell you everything, but first: are you hungry?
How does Đức guide them?
+ [Charming]
    ~ gids_toon = "charmant"
    Đức (smile): The best bún chả in Hanoi, and I know the lady. She likes me. She will like you more.
+ [Honest]
    ~ gids_toon = "eerlijk"
    Đức (neutral): The tower is from the nineteenth century. The turtle is older. The sword, nobody knows.
+ [Quick]
    ~ gids_toon = "snel"
    Đức (neutral): Lake, tower, temple, lunch. This way.
- A sweaty Brit with a beer bottle bumps into Jodie. # regie: danny_komt
Danny (drunk): Sorry, sorry! You lot doing a tour? Is he good? Mate, are you good?
Danny (excited): I've been here three days. Well, three weeks. Is there anywhere real round here?
+ [Take him along]
    ~ danny_mee = true
    Đức (smile): Everywhere is real. Come.
+ [Send him off]
    Đức (neutral): Another day, my friend.
    Danny (drunk): Fair enough. Fair enough. # regie: danny_weg
- Đức's phone buzzes. Tí. # regie: telefoon
Tí: Anh, it's Ba. He just fell over behind the counter. They're taking him away. Come now.
+ [Leave them now]
    ~ weggelopen = true
    Đức (guilty): I'm sorry. My father. I have to go.
    Mark and Jodie stand by the lake with their guidebook.
+ [Finish quickly]
    Đức (neutral): One more story, and then I have to go. I'm sorry.
    Jodie presses a folded tip into his hand. # regie: fooi
- -> END

// Beat 4: het ziekenhuis. De tussenpersoon (Cò Lực; in het tekstvak Middleman tot juni) en de fooi.
=== opening_ziekenhuis ===
# bed: gang
A crowded corridor. Two patients to a bed, families on mats, someone cooking rice on a gas burner.
Thanh (ashamed): Where's your brother?
Đức (neutral): I thought he was here.
Thanh (calm): He said he'd "sort it out".
A man in a creased shirt stops at the bed. No white coat. # arts: middleman
Middleman: A bed by the window, a doctor who actually looks. Tomorrow already. You know how it works, em.
Đức (neutral): How much?
Middleman: More than a tour.
+ {not weggelopen} [Give him the tip]
    -> fooi
+ [Not now]
    -> niet

= fooi
~ opening_fooi = true
Đức slides the tourists' tip across the blanket. The man counts it without looking down. # envelop: arts
Middleman: Tomorrow.
-> telefoon

= niet
Middleman: Of course. The corridor is free.
-> telefoon

= telefoon
The man is gone. # arts: weg
Đức's phone rings. Unknown number. # regie: telefoon
Unknown number: Lê Văn Đức? Your brother is with me. Come by, take your time. We'll drink tea.
# bed: uit
-> END

// Beat 5: het kantoor van kapitein Bảo. Bảo schenkt zichzelf eerst in; weigeren verandert niets
// aan wat er gebeurt, maar hij onthoudt het (bao_geweigerd).
=== opening_kantoor ===
# tafel: kantoor, bao
A small office. A fan, a portrait on the wall, a thermos of green tea. # wacht: 0.5
Captain Bảo pours. His own cup first. # schenk: bao, bao
# schenk: bao, duc
Bảo (friendly): Sit down, em. Your brother took a scooter that wasn't his. With a friend of a friend.
Bảo (friendly): He's lucky I'm here tonight.
Đức (neutral): What do I have to do, anh?
Bảo (friendly): See, clever. Like your father. Thanh was once an important man in this district. People don't forget that.
+ [Ask about his father]
    Đức (neutral): What was he, anh?
    Bảo (bored): Ask him yourself. While he still talks.
+ [Say nothing]
    Đức says nothing.
- Bảo (friendly): The jubilee is coming. A thousand years. The city has to be beautiful. And beautiful things take work.
Bảo (friendly): I need someone who knows every alley. Someone with tourists behind him. Nobody looks at a guide.
He slides a thick envelope across the table. # envelop: bao
Bảo (friendly): You have a tour tomorrow, right? Take this with you. A karaoke bar on Tạ Hiện. Say Bảo sent you.
Bảo (bored): Your brother sleeps here tonight. Tomorrow we'll see.
+ [Take it #voorwerp: envelop]
    Đức puts the envelope in his canvas bag. # envelop: tas
+ [Refuse]
    ~ bao_geweigerd = true
    Đức (guilty): I'm a guide, anh. Not a postman.
    Bảo (cold): Of course. Take your time. Your brother has plenty of time.
    # wacht: 2
    Đức takes the envelope anyway. # envelop: tas
- # tafel: uit
Outside it is raining. Đức puts on his helmet, looks at the envelope in his bag, and rides into the stream. # regie: slot
-> END
