# Pennedal - regler for Claude

Danskfagligt fantasy-læringsspil til en 5. klasse. Ejer: Henrik (klasselærer og dansklærer). Spillet kører i Chrome på skolens Chromebooks (Lenovo 500e Gen 2-4) og hjemme.

## Kommunikation med Henrik

- Skriv på dansk, kort og konkret. Brug bindestreg (-), aldrig tankestreg.
- Beslut selv, og skriv dine antagelser kort i opsummeringen, så Henrik kan rette bagefter. Spørg ikke om hans mening til noget, du selv kan vurdere.
- Spørg kun om det, kun Henrik ved (elever, hans smag, hans budget), eller før noget, der ikke kan fortrydes eller koster penge. Undersøg selv først, om du kan finde svaret.
- Tænk gerne over, hvordan en løsning kan gå galt, men skriv det ikke ud som en særskilt analyse. Giv beslutningen og højst én linje om risikoen.
- Mind ikke Henrik om at teste - han tester løbende. Fortsæt med de næste skridt.
- Påstå aldrig, at noget virker, uden at have kørt og tjekket det. Sig tydeligt, hvad der ikke er testet.

## Start her

Læs `docs/status.md` først: hvad findes, hvad er besluttet, hvad mangler og hvad der ikke er testet. Den er kort med vilje.
- `docs/logbog.md` har detaljerne om, hvad der er lavet hvornår og hvorfor. Læs kun det afsnit, opgaven handler om.
- I hver pull request, der ændrer noget: skriv en kort linje i `docs/status.md`, hvis den ændrer, hvad der findes, er besluttet, mangler eller ikke er testet. Skriv detaljerne øverst i `docs/logbog.md`.
- Faste fremgangsmåder ligger som skills i `.claude/skills/`: `verify` (tjek før commit) og `ny-grafik` (ny pixelgrafik).
- `AGENTS.md` peger andre AI-værktøjer (fx Codex) hertil, så reglerne kun står ét sted.

## Stak (versioner er låst i package.json)

TypeScript, Vite, React (kun HTML-laget: menuer, dialog, opgaver, al tekst), Phaser 4 (kun grafik på canvas). Vitest til enhedstests, Playwright til gennemspil i Chrome. Node 22.

Opdatér kun en version efter at have slået den op i npm og kørt alle tests.

## Kommandoer

- `npm test` - enhedstests og stavetjek af al dansk tekst. Skal være grøn før hver pull request.
- `npm run test:e2e` - spiller kapitel 1 igennem i Chrome.
- `npm run typecheck`, `npm run build`, `npm run korrektur`.
- Billedtest: `e2e/billeder.spec.ts` sammenligner spillets grafik på 6 steder med faste billeder. Billederne laves kun af GitHub-jobbet Billeder (`.github/workflows/billeder.yml`), aldrig lokalt. Ændrer en pull request grafikken med vilje: kør Billeder på grenen, se de nye billeder, og skriv i pull requesten, hvilke der er ændret.
- `npm run grafik:ark` - tegner alle pixelfigurer på ét ark og gemmer billeder i `test-results/ark/`. Se dem selv, før grafik afleveres.
- Gemini er betalt (31. oktober 2026). Lydjobbet laver op til 300 klip pr. kørsel.
- `npm run lyd:status` - opdaterer `public/lyd/manifest.json`. Selve lydklippene laves kun af GitHub-jobbet Lyd (`.github/workflows/lyd.yml`), fordi Googles API er blokeret i Claudes miljø.

## Ufravigelige krav

1. **Al tekst, eleven skal læse, er rigtig HTML** i React-laget. Aldrig tekst tegnet på canvas, ellers kan AppWriter og IntoWords ikke læse den op.
2. **Al dansk tekst ligger i `src/content/`** (`tekster/da.json`, kapitler, ordlister), aldrig direkte i koden. En test fejler, hvis der står tekst i JSX.
3. **Dansk tekst skal være fejlfri.** Kør stavetjekket. Bevidste fejl (Klattens fejl, Og-ormens tekster) markeres `bevidstFejl`. Nye rigtige ord, som ordbogen ikke kender, skrives i `scripts/egne-ord.txt` efter tjek i Retskrivningsordbogen.
4. **Ingen elevdata på en server.** Version 1 gemmer kun i elevens browser. Login, lobby og lærerpanel på en server kræver skriftlig godkendelse fra kommunens databeskyttelsesrådgiver. Gem aldrig navne, e-mail, diagnoser eller elevtekster. Send aldrig elevtekster til eksterne tjenester.
5. **Belønn aldrig fart.** Ingen tidsgrænser i læse- og staveopgaver.
6. **Feedback forklarer altid** med en regel og et eksempel. Skriv aldrig bare "forkert".
7. **Alt kan styres med tastatur og touch.** Synligt fokus. Indstillingen "Mindre uhygge" respekteres.
8. **Chromebook-budget:** højst 1366 x 768, mål 60 og aldrig under 30 billeder pr. sekund på Gen 2 med 4 GB RAM, første indlæsning under 10 MB.
9. **Eget univers, lånt grafik tilladt** (Henrik, 19. november 2026). Navne, figurernes navne og historien er vores egne. Grafik og lyd må lånes, men kun under CC0, så længe repoet er offentligt (pakker, der forbyder videredeling, kan ikke ligge her). Hver pakke står i `LICENSER.md` med navn, link og licens, og farves om til spillets palet, før den bruges. Ingen genkendelige figurer fra andre spil, film eller bøger. Billeder lavet af Gemini er også tilladt (Henrik, 26. november 2026), men kun i Gemini-appen på Henriks AI Plus-abonnement (8. december 2026), aldrig billeder via det betalte API eller andet, der koster ekstra. Fremgangsmåden står i `docs/gemini-billeder.md`.
10. **Ingen fritekst mellem elever**, heller ikke senere i en lobby.

## Indhold og opbygning

- `src/engine/` - ren logik (færdigheder, tilpasning, kapitler, tasken). Ingen React eller Phaser her.
- `src/data/` - gemning og indlæsning (gemt spil, gemmekode, bestiariet, Blækdybets rekorder). Kun i elevens browser (krav 4). Ingen React eller Phaser her.
- `src/pages/` - skærmene (titelskærm, intro, udseende, verdenen, Blækdybet, samlingen, lærerkiggen). En skærms egne små dele står i en mappe med skærmens navn (fx `pages/verden/`).
- `src/components/` - de delte React-dele og vinduerne (dialog, kamp, opgaver, tasken, indstillinger). En dels egne små dele står i en mappe med dens navn (fx `components/kamp/`).
- `src/lyd/` - oplæsning, lydeffekter, rumklang og musik. Ingen React her.
- `src/mechanics/` - logikken i læringsmekanikkerne. `src/app/App.tsx` styrer skærmene. `src/game/` - Phaser.
- Færdigheder har faste id'er i `src/engine/faerdigheder.ts`. Rækkefølgen bruges i gemmekoden: tilføj kun til sidst.
- Historien, twists, hjælpere, tilbageblik, tasken og kampe står i `docs/historie.md`. Nye kapitler følger den.
- Koblingen til Fælles Mål ligger kun i `src/content/maal.json`, så den kan skiftes, når fagplanerne træder i kraft 1. august 2027.

## Rules for this app

Keep this app organized so a beginner can read it.

- Screens go in `pages/`.
- Shared pieces go in `components/`.
- Saving and loading goes in `data/`.
- One job per file.
- No file over 500 lines.
- Before writing anything new, check if it already exists.

## Lyd

- Stemmer og stil pr. figur står i `src/content/stemmer.json` (Gemini TTS). Nøglen til et klip afhænger af tekst, stemme, stil og model, så et ændret ord giver et nyt klip.
- Kun tekster fra `scripts/lydtekster.mjs` sendes til Google. Tilføj aldrig elevtekster eller noget, eleven skriver.
- Nye steder med oplæsning: giv `LaesOpKnap` en `figur` og tilføj teksten i `scripts/lydtekster.mjs`.
- Al tale vises også som tekst.
- Baggrundsmusik: én original sang pr. tema i `src/lyd/musik/sange.ts` (noder, ingen lydfiler). Nye steder skal have en sang (en test tjekker det). Musikken dæmpes under dialog og oplæsning med `daempMusik`.

## Grafik

16-bit pixelgrafik set skråt oppefra, hvor man går frit (valgt 30. oktober 2026). Mål, palet og lys står i `docs/grafik.md` og gælder for al ny grafik. Ingen bogstaver i grafikken. Pixelskrift må kun bruges til navne og overskrifter. Brødtekst står altid i Atkinson Hyperlegible eller den skrift, eleven har valgt.

## Arbejdsform

- Arbejd på en gren og lav en pull request.
- Underagenter: Brug gerne underagenter på Sonnet eller Haiku til rutinearbejde (søgning i mange filer, mekaniske rettelser på tværs af filer), når opgaven er stor nok til, at det kan betale sig. Beslutninger og gennemgang bliver hos hovedmodellen. Små rettelser laver du selv.
- Automatisk merge (Henrik, 31. oktober 2026, udvidet 27. november 2026, gælder indtil han siger andet): Claude merger pull requests i Pennedal, også dem fra Henriks andre Claude-samtaler, når testene på GitHub er grønne og der ikke er konflikter. Store ændringer i udseendet vises stadig for Henrik først (skill `ny-grafik`). Lydjobbet merger sine egne lyd-PR'er efter typecheck og test. Rød test eller konflikt: ret fejlen, merge aldrig rødt.
- Hver leverance: tests skrevet og kørt, resultatet rapporteret ærligt, pladsholdere og manglende grafik eller lyd tydeligt markeret, korrekturliste opdateret.
