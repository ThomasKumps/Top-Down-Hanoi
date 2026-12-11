// Proefmissie (hoofdstuk 11, stap 2): de overdracht uit het testpaneel als missiestap.
// Het spel start deze knopen zelf (src/missie/missies.ts); bied en missie komen uit Ink.

=== test_bied_proef ===
Đức: Lâm wants an envelope. A small one. A test.
~ bied("proef")
Đức: The test job is {missie("proef")}.
-> END

=== proef_begin ===
Đức: The stall first, then Lâm in the doorway. Hold the envelope low. # notitie: Lâm: one envelope, low and quick.
-> END

=== proef_argwanend ===
Đức: Mark is looking. Slow down.
-> END

=== proef_rusteloos ===
Đức (guilty): Jodie is bored. Bored eyes wander.
-> END

=== proef_gezien ===
Đức (guilty): They saw it. The test job is over.
~ mislukt()
-> END

=== proef_einde ===
Đức (smile): Envelope gone. Nobody saw a thing.
-> END

=== proef_mislukt ===
Đức: Too late for Lâm. The test job is gone.
-> END
