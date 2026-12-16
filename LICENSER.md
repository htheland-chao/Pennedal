# Licenser for grafik, skrifttyper og pakker

- **Pixelify Sans** (overskrifter og navne): SIL Open Font License 1.1, via `@fontsource/pixelify-sans`.
- **Baggrundsmusik:** Komponeret til Pennedal og skrevet som noder i `src/lyd/musik/sange.ts`. Tonerne laves i browseren, så der er ingen lydfiler og ingen fremmed licens.
- **Grafik:** Al grafik er stadig pladsholdere tegnet med kode i projektet. Pixelgrafikken tegnes i `src/game/pixel/` ud fra tegnkort i `sprites.ts` (udendørs) og `inde.ts` (biblioteket og kælderen). Introen og Theland Studios' mærke (en fjerpen i et blækhus) tegnes i `src/game/pixel/intro.ts`, tingene i tasken i `src/game/pixel/ting.ts` minderne (tilbageblik) i `src/game/pixel/minder.ts` og Vims, Tomordet og Stummingen i `src/game/pixel/viskeskov.ts`. Avataren i menuerne tegnes i `src/components/avatarSvg.ts`. `src/game/tegn.ts` bruges kun til steder uden kort. Billeder i ordkort og opgaver er emoji, som computerens egen skrifttype tegner. De er også pladsholdere.
- **Billeder fra Gemini** (`public/minder/`, `public/baner/`, `public/kampfigurer/` og `public/menu/`): lavet af Henrik i den gratis Gemini-app ud fra spillets egne scenebeskrivelser i `docs/gemini-billeder.md` og farvet om til masterpaletten med `scripts/billede-til-palet.mjs` (tilladt fra 26. november 2026). Google gør ikke krav på det genererede indhold.
- **Ikonet i browserfanen** (`public/favicon.svg`): en gylden fjerpen over en blækklat, tegnet til Pennedal (13. november 2026).
- **Lydeffekter:** Laves med kode i browseren i `src/lyd/effekter.ts`. Ingen lydfiler og ingen fremmed licens.
- **Stemmer:** Lydklippene i `public/lyd` er lavet med Google Gemini TTS (model og stemmer står i `src/content/stemmer.json`). Google gør ikke krav på det genererede indhold, jf. Gemini API Additional Terms of Service. Klippene laves kun ud fra spillets egne tekster.
- **Atkinson Hyperlegible** (standardskrift): SIL Open Font License 1.1, via @fontsource.
- **OpenDyslexic** (ordblindevenlig skrift): SIL Open Font License 1.1, via @fontsource.
- **Phaser, React, Vite, qrcode:** MIT-licens.
- **Dansk ordbog til stavetjekket** (dictionary-da, Stavekontrolden): GPL-2.0, LGPL-2.1 eller MPL-1.1. Bruges kun under udvikling og kommer ikke med i spillet.

## Lånt grafik og lyd

Regel (krav 9, 19. november 2026): kun CC0, så længe repoet er offentligt. Hver pakke skrives her med navn, link og licens, før den bruges, og farves om til spillets palet.

- **Ninja Adventure** af Pixel-boy og AAA: https://pixel-boy.itch.io/ninja-adventure-asset-pack. Licens: CC0 1.0 (står i pakkens LICENSE.txt og README.md). Brugt fra 20. november 2026: strå, tuer, blomster, sten og en stub på jorden udendørs (`src/game/pixel/laant/ninja-skovbund.ts`), skåret ud af TilesetNature.png og TilesetFloor.png og farvet om til masterpaletten. (En prøve med pakkens runde træer blev fravalgt 19. november 2026.)
