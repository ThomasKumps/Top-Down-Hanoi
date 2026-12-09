# GTA Hanoi – stijltest

Top-down 2D-spel (schuin van boven) in React + three.js. Ontwerp en stijl staan in
`docs/stijl-en-gdd.md`; dat document is leidend. Lees hoofdstuk 1 (Stijlbijbel) en het
hoofdstuk van de module waaraan je werkt voor je iets bouwt.

## Stack
- Vite + React + TypeScript (strict)
- @react-three/fiber (R3F) en @react-three/drei
- Vitest voor tests (`npm test`)
- Publicatie: GitHub Actions → GitHub Pages (`.github/workflows/pages.yml`), bij elke push
  naar `main` en `claude/**`. Doelplatform: Safari op iPhone, **liggend** scherm.

## Architectuur
```
src/
  core/      palette.ts (enige kleurbron), rng.ts (seedbare willekeur), settings (seed, jubileum, dag/nacht)
  world/     pure generatoren (geen React) + React-componenten die hun output tekenen
    hangBac.ts       tracé uit OpenStreetMap (vereenvoudigde lijn + breedte)
    street.ts        straatmodel: lijn → stukken met lokale assen
    facades.ts       gevelgenerator (percelen, verdiepingen, balkons, borden, …) – PUUR
    sidewalk.ts      stoepgenerator (scooters, krukjes, kraampjes) – PUUR
    keyBuildings.ts  handmatig vastgelegde sleutelpanden (zilverwinkel, …)
    *.tsx            tekenen met InstancedMesh
  player/    figuurtje + besturing (joystick, pijltjestoetsen)
  camera/    orthografische wereldcamera
  ui/        testpaneel, OSM-vermelding, joystick-overlay
```
Generatoren zijn **pure functies** `(seed, instellingen) → data`. Ze kennen three.js en React
niet, zodat ze in Node getest kunnen worden. Tekenen gebeurt in aparte `.tsx`-bestanden.

## Regels
1. **Geen texturen, geen sprites, geen afbeeldingen.** Alles is doos, cilinder, bol of capsule
   met een effen kleur (1.2).
2. **Alleen kleuren uit `src/core/palette.ts`** (tabel 1.3). Geen losse hexcodes in componenten.
   Variatie per pand mag alleen door licht te mengen tussen paletkleuren.
3. **Determinisme:** alle willekeur loopt via `createRng(seed)` uit `src/core/rng.ts`. Nooit
   `Math.random()` in de wereld. Dezelfde seed geeft exact dezelfde straat; een test bewaakt dat.
4. **InstancedMesh voor alles wat herhaald wordt** (gevels, balkons, airco's, scooters, krukjes…).
   Eén draw call per soort onderdeel, niet per pand.
5. **Schaal:** 1 eenheid = 1 meter. x = oost, −z = noord, y = omhoog. Het noorden blijft boven;
   de camera draait nooit.
6. **Sleutelpanden** worden niet gegenereerd maar staan in `src/world/keyBuildings.ts`. De
   generator laat hun perceel vrij.
7. **Knoppen voor later** bestaan vanaf het begin: jubileumniveau (0–5), jaar, dag/nacht.
8. **Vermelding "© OpenStreetMap-bijdragers"** staat altijd in beeld zolang OSM-data getoond wordt.
9. Waarden met "voorstel" in het document staan als benoemde constante bovenaan het bestand,
   zodat ze in de stijltest makkelijk bij te stellen zijn.
10. Werk in kleine stappen; na elke stap `npm test` en `npm run build`, dan pushen (publiceert).
11. Taal: code en identifiers mogen Engels of Nederlands zijn; tekst in het spel is Engels
    (beslissing 9 dec. 2026), behalve de verplichte OSM-vermelding en testtekst.

## Commando's
- `npm run dev` – lokale server
- `npm test` – tests (o.a. determinisme van de straat)
- `npm run build` – typecheck + productiebuild naar `dist/`
