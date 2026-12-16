# Billeder fra Gemini

Henrik, 26. november 2026: Pennedal må bruge billeder, som Gemini har lavet, men det må ikke koste ekstra.
Derfor laves billederne i den gratis Gemini-app (gemini.google.com), ikke med API'et, der betales pr. billede.
Der er et dagligt loft, også på Henriks AI Plus, så det kan tage et par dage at nå dem alle.

Kun vores egne beskrivelser af scenerne sendes til Google. Aldrig noget om eleverne (krav 4).

## Sådan

1. **Stilark først.** Lav stilarket herunder én gang og gem det som `stilark.png`. Det sendes med som forbillede til
   alle andre billeder, så Skyggen, hæftet og ærmerne ligner hinanden.
2. **Ét minde ad gangen.** Åbn en ny chat i Gemini, vælg "Create image", vedhæft `stilark.png`, og indsæt
   STIL-teksten plus mindets tekst. Lav 2-3 udgaver, hvis loftet rækker.
3. **Gem som PNG** med mindets id som navn (fx `blaek.png`) i en mappe på computeren, som Claude har adgang til
   (i Claude-appen: + og "Add folder").
4. **Claude gør dem klar:** `node scripts/billede-til-palet.mjs ind.png public/minder/<id>.png` skærer til 16:9,
   skalerer ned til 320 x 180 og farver om til masterpaletten. Så skrives id'et i `src/game/pixel/minder/gemini.ts`.
   Testen `gemini.test.ts` tjekker størrelsen og farverne.
5. Claude vælger den bedste udgave og afviser billeder med forkerte hænder, bogstaver, ansigter på voksne eller
   en anden stil. Minder uden et godkendt billede bruger stadig de tegnede fra koden.

## STIL (sættes foran hvert minde)

```
16-bit pixel art illustration in the style of a SNES-era JRPG cutscene, wide 16:9 frame.
Low resolution with clearly visible square pixels, as if drawn at 320x180 and scaled up. Deliberate pixel clusters, clean dark outlines, no blur, no gradients except dithering.
Warm, faded colours like an old photograph: warm browns, cream paper, muted greens, dusty blues, soft lamplight from the left.
A quiet, gentle childhood memory seen from a child's point of view. Calm and a little melancholic, never scary.
Absolutely no text, letters, numbers or symbols anywhere. Writing on paper is shown only as short unreadable grey strokes.
No faces of adults: adults are only hands, sleeves or a dark silhouette. No logos, no watermark.
Keep the green notebook, the small shadow creature and the child's blue sleeves exactly as in the reference sheet, but only show the notebook or the shadow creature if the scene below names them. Pencil writing is only short straight grey dashes, never handwriting or loops. Hands and arms always come in from the edge of the picture or are attached to a visible body, never floating in the air, and always in correct size.
```

## Stilark (laves først, uden STIL foran)

```
16-bit pixel art character and prop reference sheet on a plain cream background, SNES style, clearly visible pixels, no text.
Show, spread out and not overlapping:
1. A small green school notebook, closed: soft green cover with a darker spine, cream page edges, and a small square cream label on the cover with a tiny hand-drawn picture of the shadow creature.
2. The same notebook lying open: two cream pages with short unreadable grey pencil strokes as writing.
3. The shadow creature: a small round, soft black blob like a little ghost with a wavy bottom edge, two big round white eyes with black pupils, no mouth, no arms. Friendly and shy.
4. A child's right hand holding a yellow pencil, with a blue knitted sweater sleeve.
5. A child's open left hand with the same blue sleeve.
6. An adult's hand with a grey-lilac cardigan sleeve.
```

## Minderne

**blaek** - Blæk og regn
```
Evening. Rain on a dark window on the left. A hanging lamp hums over a wooden table. On the table a sheet of paper with grey pencil strokes, a small ink bottle and a fresh ink blot. A child's hand grips the pencil so hard the knuckles are white. Seen from slightly above, close to the table.
```

**streger** - Røde streger
```
Top-down view of the open green notebook on a wooden table. The pages are full of unreadable grey pencil writing, and wavy red pen lines are drawn across the writing. In the bottom right corner a small child's hand lifts the corner of the page to turn it.
```

**koekkenbord** - Køkkenbordet
```
A kitchen table with a red and cream checked oilcloth, warm yellow light from a lamp above. The green notebook lies open: on the left page a pencil drawing of the shadow creature, on the right page a few lines of grey writing. A happy child's hand writes with a pencil. Cosy and warm.
```

**skaar3a** - Viskelæderet
```
Close-up of the open green notebook on a checked oilcloth. One spot on the right page is grey and thin because a word has been rubbed out many times; little eraser crumbs around it. A child's hand holds a pink and blue eraser. Next to the grey spot a new short word stroke.
```

**skaar3b** - Hæftet på gulvet
```
An empty classroom after school, afternoon light through a big window. Chairs are turned upside down on the desks. On the wooden floor under a desk lies the green notebook. A grown-up teacher crouches at the right side, a dark soft silhouette seen from behind with no face; the arm in a grey-lilac sleeve is clearly attached to the body and reaches down to pick up the notebook. The teacher is in correct proportion to the chairs and desks. Quiet and dusty.
```

**godnat** - Godnathistorien
```
A dark child's bedroom at night. A small lamp glows on the bedside table on the left. In the warm light an open book is held by two adult hands with grey-lilac sleeves, reading aloud. A blue duvet in front. In a small dream bubble in the dark corner, the shadow creature peeks out.
```

**skaar4a** - Skyggen i margenen
```
Top-down view of a squared maths notebook page on a wooden desk. Columns of small grey pencil marks like sums (not real numbers). Out in the margin a small pencil drawing of the shadow creature, and next to it a faint grey smudge where another drawing was rubbed out. A yellow pencil lies diagonally.
```

**skaar4b** - Døren på klem
```
A dark child's room in the evening. A door on the left stands ajar, warm light from the hallway falls in a long stripe across the wooden floor. In the gap of the door stands a dark adult silhouette, only an outline. The light stripe reaches a small desk with a closed drawer on the right.
```

**skyggen** - Skyggen bliver tegnet
```
Late evening at a wooden desk lit by a small desk lamp on the left. The closed green notebook lies in the lamplight. A child's hand carefully draws the shadow creature on the cream label on the cover with a pencil.
```

**skaar5a** - Fodnoten
```
Close-up of a cream notebook page full of unreadable grey writing. At the very bottom, under a thin line, a row of tiny writing like a footnote, and next to it a small yellow star drawn with pencil. A child's hand with a pencil has just finished the star.
```

**skaar5b** - Vindueskarmen
```
A child sits in a deep window seat on a rainy grey day, seen from the child's own point of view. Big window with rain streaks, grey sky. On the child's knees in blue trousers lies the closed green notebook, held shut by two small hands with blue sleeves.
```

**foldet** - Hjørnet bliver foldet
```
Night, top-down view of the open green notebook on a wooden desk in lamplight. The left page is full of grey writing, the right page has only a few lines. The top right corner of the right page is folded down, and a child's hand presses the fold flat.
```

**skaar6a** - Klatten på siden
```
Close-up of a lined cream page with a large black ink blot in the middle. Someone has drawn two thin legs and two small round white eyes on the blot, so it looks like a funny little creature. A few small ink splashes around it. A dark fountain pen lies next to it.
```

**skaar6b** - Kassen ved døren
```
A tidied-up child's room, afternoon light. A closed wooden door on the left. On the floor by the door stands an open cardboard box with old books to give away, and on top of the books lies the green notebook. On the right an empty desk drawer is pulled out.
```

**soeskendet** - Nogen ved skuffen
```
Afternoon. A wooden desk seen from the front with its drawer pulled all the way out. The drawer is full of loose papers and old drawings. Two hands with red sleeves, from someone older than a child, rummage through the papers, searching.
```

**skaar7a** - Kassen på biblioteket
```
A quiet library: tall bookshelves full of colourful books behind a wooden counter. On the counter stands a cardboard box of old donated books. A large, calm adult hand with a brown sleeve lifts the green notebook out of the box.
```

**skaar7b** - Skyggen på vejen
```
Many years later. View through a rainy bus window on a grey day. Outside a wet road with a row of dark green trees. On the road a small dark shadow glides along, the shadow creature, almost unnoticed. The bus window frame and the top of a blue seat in the foreground.
```

**skuffen** - Skuffen
```
Afternoon. A wooden desk seen from the front. A child's hand with a blue sleeve shoves the green notebook into the desk drawer so hard that the drawer slams; small motion lines show the bang.
```

## Levende minder (16. december 2026)

1. Åbn mindets billede i stor visning i den gamle chat, og skriv rettelsen i feltet "Beskriv din ændring". Gemini holder resten af billedet helt ens.
   Prompt: `Remove <the hand, the sleeve and the eraser> completely. Show <the page and the tablecloth> where they were. Keep everything else exactly the same, same pixel grid.`
   Til to øjeblikke: `The next moment: <...>. Keep everything else exactly the same, same pixel grid.`
2. Rettelsen erstatter billedet i chatten (fortryd-pilen giver det gamle). Hent den i 640 x 360: ét svar fra siden kan højst fylde 262.000 tegn.
3. `node scripts/billede-til-palet.mjs` på hver, gem som `<mappe>/<id>.png`, og kør `node scripts/minde-lag.mjs <mappe>`. Lagene og omridsene står i scriptet.
4. Skriv handlingen i `src/game/pixel/minder/liv.ts`. Se den billede for billede, før den afleveres.

Startmenuen og introen er lavet på samme måde med `node scripts/intro-lag.mjs <mappe>`. Filnavnene står i scriptet. Landets blyantstegning:
`Turn this exact picture into an unfinished pencil drawing: the same hills, town, river, lighthouse and trees in exactly the same places, but only as thin grey-brown pencil outlines on plain blank cream paper. No colours, no shading, no night sky, only light pencil lines. Same composition and same pixel grid.`
Den gøres klar med `--kontrast=3,0.88 --farver=f3ead2,d9d2bd,a99068,8a7656,7a7468,6b4a2b`, ellers forsvinder stregerne.

Skåret (`node scripts/minde-lag.mjs --skaar ark.png`) er ét ark med fire billeder på magenta, hvor Geminis felter er 10,5 pixel.

## Dialogportrætterne (8. december 2026)

Alle 24 figurer, der taler, har et portræt på 64 x 64 i `public/portraetter/`. Ti af dem har også glad, bange og vred
(`<figur>-glad.png` osv.). Listen står i `src/game/pixel/portraetter-gemini.ts`, og `portraetter-gemini.test.ts` tjekker filerne.

1. Portrættet bestilles på en **flad magenta baggrund** (#FF00FF), så baggrunden kan fjernes. Send PORTRÆT-STIL plus figurens tekst.
2. Udtrykkene laves som rettelser i samme chat lige efter portrættet med teksterne under UDTRYK. Figurer uden mund (Den Ufærdige)
   får tilføjet: "It has no mouth, so show it only with the eyes."
3. `node scripts/portraet-til-palet.mjs ind.png public/portraetter/<figur>.png` skærer til et kvadrat, fjerner magenta, skalerer ned
   til 64 x 64 (den farve, der fylder mest i hver blok, vinder, og mørke pixel tæller mere, så omrids og pupiller ikke forsvinder),
   farver om til masterpaletten (farvetonen vægtes højere, så lys grøn bliver grøn og ikke brun) og lægger et mørkt omrids om lyse kanter.
4. Afvis billeder med bogstaver, en anden stil eller en figur, der ikke ligner kortet (første udgave af Den Ufærdige var en mand).

Blink og tale (9.-10. december 2026): en rettelse, hvor Gemini selv skal finde det gamle billede, tegner en anden figur.
Det virker, når portrættet sættes på som fil (i den indbyggede browser: et `File` i billedfeltets `input[type=file]`), x8 (512 pixel) på magenta.
Prompt til blink: `Edit this exact pixel art image: close the eyes (blinking), change nothing else, keep the magenta background and the same pixel grid.`
Til tale det samme, men `open the mouth as if talking`. Gemini tegner stadig alle pixel på ny, så `scripts/portraet-flet.mjs` tager kun
de ændrede pixel, der ligger tæt sammen. Resultatet hedder `<figur>-blink.png` og `<figur>-tale.png` og gælder kun det faste portræt.

Værktøjet i `scripts/portraet-browser/` sparer meget tekst: `kode.mjs kod` laver portrættet om til en kort tekst (cirka 2.000 tegn),
`kerne.js` indsættes i Gemini-fanen og sætter portrættet på som fil (`P.vedhaeft`), gør Geminis svar til 64 x 64 i paletten (`P.konv`,
samme resultat som `portraet-til-palet.mjs`, tjekket) og sender kun de ændrede pixel tilbage (`P.diff`, formatet er indeks plus ét tegn).
`anvend.mjs <figur> <blink|tale> "<diff>" [ymin ymax]` fletter dem ind og laver et billede til at se før og efter. Brug ymin og ymax,
hvis Gemini har rørt andre steder end øjne eller mund. Gemini-fanens billeder i chatten kan læses igen efter en genindlæsning
(svarene er `blob:`), men ikke de vedhæftede (anden adresse).

Gemini-appen på AI Plus har også et loft: 8. december 2026 sagde den stop efter cirka 60 billeder på en dag.

**PORTRÆT-STIL**
```
New image, not an edit of earlier images. 16-bit pixel art character portrait for the dialogue box of a SNES-era JRPG, square 1:1 image. Head-and-shoulders bust seen from the front, centred, filling most of the frame. Drawn as if at 64x64 pixels and scaled up: large clearly visible square pixels, clean dark navy outline, soft light from the left, simple cel shading, no gradients except a little dithering. Cute, friendly children's game style. Bold simple shapes, thick dark outlines and clear big eyes so it still reads when shrunk to 64x64; few tiny details, no wrinkle lines. The background is one flat solid pure magenta colour (#FF00FF) and nothing else: no floor, no shadow, no frame, no border. Absolutely no text, letters, numbers or symbols anywhere.
```

**Figurerne**

- `holm`: An old kind librarian man: short grey-white hair, thick black rectangular glasses, warm tan skin, a calm knowing small smile, a brown tweed jacket over a white shirt and a dark red tie.
- `lanterne`: Mother Lantern, an old warm lighthouse keeper woman: white hair under a soft white headscarf, round rosy face with a big warm smile, a red-brown knitted sweater, holding a small glowing brass lantern with warm yellow light in her hand at the bottom right.
- `klatten`: Klatten, a small ink blot creature: a dark navy-black ink drop shape with a rounded body and a pointy top, two big round white eyes with black pupils, a small wobbly mouth, a few tiny ink splashes. Trying to look tough but actually cute.
- `aeseloere`: Aeseloere, a folded-down corner of a cream book page that has become a small paper bird, like origami: cream-white paper body and wings with a few faint grey ruled lines on the paper, one small black eye, a small yellow beak, a confident cheeky look, seen from the side facing right.
- `fortaeller`: The storyteller shown as an old open book seen from the front: two cream pages with only short unreadable grey strokes as writing, a brown leather cover, a red ribbon bookmark hanging from the top. No face.
- `portvagt`: A friendly town gate guard man: navy blue uniform cap with a brown visor, a big bushy brown moustache, tan skin, a blue uniform jacket with a yellow stripe down the front.
- `raaber`: A town crier man shouting with his mouth wide open: a wide brown hat with a green feather, tan skin, stubble, a red coat with gold buttons.
- `borgmester`: A pompous old mayor: tall black top hat with a purple band, grey beard and grey moustache, pale skin, a purple coat with a gold chain of office.
- `ufaerdige`: The Unfinished: a big version of the shadow creature from the reference sheet. A large soft black ghost-like blob, not human: no hair, no shoulders, no nose, no mouth. Its outer edges dissolve into loose unfinished dark purple pencil scribbles, as if nobody finished drawing it. Two small faint glowing pale blue eyes. Sad and mysterious, not scary.
- `vims`: Vims, a small worn rubber eraser creature standing upright: the top half pink with a little face (two black dot eyes with tiny white highlights, rosy cheeks, a small worried mouth), the bottom half blue with a few darker blue stripes, worn rounded corners, and a pale blue mushroom cap with white spots above him like a hat. Nervous and sweet.
- `fodnote`: Mrs Footnote, a tiny old lady with very big opinions: grey hair in a tall bun, very big round black glasses, pale skin, a navy blue dress with a white lace collar, a confident little smile.
- `prinsesse`: Princess Hilde from a fairy tale: long light brown hair, a small gold crown, pale skin with rosy cheeks, a purple dress with a gold brooch, a determined look.
- `lup`: Commissioner Lup, a detective: brown fedora hat, tan skin, a short dark beard, a brown trench coat with the collar up, holding a magnifying glass with a pale blue lens at the bottom right.
- `tvivl`: The Doubting Sentence, a standing sheet of paper with rounded corners, split vertically down the middle: the left half cream, the right half pale blue. Each half has one small black eye and a short grey line as a mouth, looking unsure in two directions. A dark navy outline.
- `snegl`: The Post Snail: a friendly grey snail with a big cream spiral shell, two little eye stalks, a small brown postbag with an orange wax seal on its side.
- `grumsen`: Grumsen, a fairy tale monster who has become scared: a round green monster with two small horns, big worried eyes, a wide mouth with small white teeth. Cute, not scary.
- `bip`: Bip, a little science fiction robot: a boxy silver-grey head with a dark screen face showing two light blue eyes and a light blue smile, a small red antenna light on top, grey robot shoulders.
- `skyggen`: The small shadow creature from the reference sheet, but dark indigo-purple: a small round soft blob like a little ghost with a wavy bottom edge, two big round white eyes with black pupils, a tiny shy smile. Friendly.
- `halvsaetning`: The Half Sentence, a small creature made of a sheet of cream paper whose right side is torn off with a ragged edge. Short unreadable grey strokes as writing on it, two small black eyes, tiny thin legs.
- `rimfod`: Rimfod, a big tired stone troll: grey stone skin with cracks and small patches of green moss, a heavy brow, tired half-closed eyes, a flat sad mouth, broad stone shoulders. Melancholic and a little silly.
- `ekko`: Ekko, an echo spirit: a round pale blue glowing bubble with a darker blue rim, two round black eyes and a round open black mouth like it is saying ooh.
- `halvfugl`: The Half Bird, a small white songbird with a yellow beak perched on a wooden branch, seen from the side facing right. Its tail and the back half of its body are faded and pale, as if partly rubbed out with an eraser.
- `tomordet`: The Empty Word, a big cream-white soft block-shaped ghost creature with no eyes, only a very wide grin full of small square teeth. Funny and odd, not scary.
- `stumming`: A Stumming, a silent creature: a round soft grey blob with two small black eyes and no mouth, only a small pale blue patch where the mouth should be.

**UDTRYK**

- `glad`: Edit the image you just made: keep exactly the same character, pose, colours, size, framing and the flat magenta background. Only change the facial expression to happy: smiling, eyes friendly or closed in joy.
- `bange`: Edit the first portrait of this character (the neutral one): keep exactly the same character, pose, colours, size, framing and the flat magenta background. Only change the facial expression to scared: wide eyes, raised worried brows, small open mouth.
- `vred`: Edit the first portrait of this character (the neutral one): keep exactly the same character, pose, colours, size, framing and the flat magenta background. Only change the facial expression to angry: frowning slanted brows, narrowed eyes, mouth turned down.

## Malede steder (8. december 2026, Henrik: "ombyg")

Kortet med felter på 16 x 16 bestemmer stadig, hvor man kan gå, og hvor tingene står. Kun udseendet males.
Koden står i `src/game/kort/maleri.ts`, og et sted bruger sit maleri, når dets id står i `MALEDE_STEDER`.

1. `node scripts/sted-referencer.mjs [sted ...]` gemmer alt det faste på stedet (jord, vand, træer, stolper, møbler)
   i kortets størrelse i `test-results/steder/<sted>.png`. Figurer, planker og lys er ikke med.
2. Referencen sættes på som fil i Gemini-appen (et `File` i billedfeltets `input[type=file]`) med STED-teksten herunder.
   Gemini kan ikke hente billeder fra GitHub (sidens CSP), så billedet skal lægges ind i siden som data, gerne i halv
   størrelse og med højst 64 farver, så det fylder lidt.
3. `node scripts/maleri-til-palet.mjs maleri.png test-results/steder/<sted>.png public/steder/<sted>.png` skalerer
   til kortets størrelse og farver om til masterpaletten. Skriv id'et i `MALEDE_STEDER`. `maleri.test.ts` tjekker
   størrelse og farver.
4. I spillet ligger maleriet nederst. Hver ting, man kan gå bag om (træer, stolper, fyrtårnet, springvandet,
   møblerne), klippes ud af maleriet med tingens egen form (en pixel bredere) og står med samme dybde som før.
   Udsnittene ligger på ét atlas (ét billede), så der ikke bliver hundredvis af små billeder.
   Afvis et maleri, hvor træer, vand eller huse er flyttet, for så passer det ikke med felterne.

**STED**
```
Repaint this attached top-down game map as a 16-bit SNES-era JRPG pixel art map, in the same style as the
portraits in this chat. Keep the layout exactly: every tree, path, water edge, house, wall, rock and object
must stay in exactly the same place and size, seen from the same top-down angle, with the same aspect ratio.
Only improve the drawing: richer textures, soft light from the left, soft shadows, small details on the ground.
White trees are paper fir trees: folded cream-white paper with crisp fold lines, not snow. Do not add any
buildings, huts, rocks or objects that are not in the map, and do not remove any. No characters, people or animals. Absolutely no text, letters, numbers or symbols anywhere.
```

Hent maleriet som JPEG i 2 gange kortets størrelse (passer under grænsen for svar fra den indbyggede browser).
Uden "paper fir trees" maler Gemini snedækkede graner, og uden forbuddet mod nye ting tilføjer den hytter på steder, man kan gå.

## Kampfigurer (12. og 15. december 2026)

Spilleren, holdet og væsnerne har en kampfigur hver, højst 64 x 64, vist i skala 1. Holdet kigger mod højre, væsnerne mod venstre.

1. Vælg "Opret billede" i Gemini, og vent, til siden er skiftet, før teksten skrives. Send KAMPFIGUR-teksten. Lav alle figurer i samme chat, så stilen holder.
2. Indsæt `scripts/portraet-browser/kerne.js` i fanen. `P.laesS(S, nr)` gør svarbillede nummer nr til S x S i paletten. Prøv flere S (54-62):
   et mindre S giver en mindre figur, og øjne og mund bliver tydeligere eller mere mudrede fra trin til trin. Se dem, og vælg.
3. Et svar på over cirka 100.000 tegn gemmes selv som en fil hos Claude. Læg derfor fyld efter svaret, så teksten ikke skal skrives af.
   `node scripts/portraet-browser/svar-til-png.mjs <fil> <mappe>` laver PNG-filerne (linjer med `<navn> <S>:<tekst>`).
4. Læg den valgte i `public/kampfigurer/<navn>.png`, og kør `node scripts/portraet-browser/kamp-til-ts.mjs --figurer <navn>`.
5. Bevægelserne i `kampbevaegelser.ts` bruger faste pixel (øjne, mund, hat), så de skal rettes, når en figur laves om. Se dem med `npm run grafik:ark`.

**KAMPFIGUR**
```
New image, not an edit. Same pixel size, outline and style as the images above. Detailed 16-bit pixel art, 64x64 pixels, full body battle sprite, square 1:1 image: <figuren>. Three-quarter view, body and eyes turned to the <RIGHT eller LEFT>, feet at the bottom edge, filling the frame. No weapons, large clearly visible square pixels, clean dark navy outline, light from the left, plain flat magenta background (#ff00ff) with no floor and no shadow, no text, no letters.
```
Tynde streger og mange små detaljer forsvinder, når billedet gøres mindre. Bed om tykke streger og et stort, frit ansigt.

### Stillinger (16. december 2026)

Åbn den gamle kampfigur i stor visning i chatten, og skriv i "Beskriv din ændring":
```
Make a battle sprite sheet of this exact same character: a square image with exactly four poses in a 2 x 2 grid, one pose centred in each quarter, all four at the same size and with the feet at the same height, not touching each other or the edges. Same colours, same thick dark outline, same light, same pixel art style, facing <RIGHT eller LEFT> in all four. Top left: <tung vejrtrækning, armene nede>. Top right: <tager tilløb, læner sig langt tilbage>. Bottom left: <slår, strækker sig langt frem>. Bottom right: hurt, knocked back, eyes squeezed shut, arms thrown out. Flat plain magenta background (#ff00ff), no floor, no shadow, no effects, no text, no lines between the poses.
```
Gem arkene som `<mappe>/<figur>.png`, og kør `node scripts/stillinger-til-png.mjs <mappe>`. Det virkede i første forsøg for alle 16 figurer.

**Mellembilleder** (17. december 2026): åbn arket med de fire stillinger i stor visning, og skriv samme tekst med "the four IN-BETWEEN animation frames that are missing here". Top left: i luften før slaget. Top right: lige efter slaget, armen halvt tilbage. Bottom left: et skridt baglæns. Bottom right: finder fodfæste efter et stød, det ene øje på vej op. Kør `node scripts/stillinger-til-png.mjs --mellem <mappe>`. Virkede også i første forsøg for alle 16.

## Kortets figurer (15. december 2026)

Figurerne på kortet er små (mennesker cirka 16 x 24). Gemini vælger selv en finere pixel, hvis arket ikke passer til det.

1. Lav et ark på **64 x 64 felter med fire figurer** (2 x 2, hver i 32 x 32) på magenta, og gør det 16 gange større (1024 x 1024). Så følger Gemini gitteret præcist.
   Ark på 88 x 88 og 128 x 128 felter gav pæne, men for store figurer (35 felter høje), som blev mudrede, når de blev gjort mindre.
2. Figurerne i arket skal allerede have den rigtige størrelse og de rigtige farver. De første kom fra de for store figurer gjort mindre med `P.laesS(88)`.
3. Brug en **ny chat** uden store figurer i, sæt arket på som fil (`P.vedhaeft(tekst, navn, 16)`), og send KORTFIGUR-teksten. Alle ark kan sendes i samme chat.
4. Læs svaret med S = 64, klip figurerne ud til `scripts/portraet-browser/kortark/<navn>.png`, skriv øjnenes pixel i `kort-til-ts.mjs`, og kør det.
   Se dem med `npm run grafik:ark` (gruppen kortfigurer, også med lukkede øjne).

**KORTFIGUR**
```
Edit this exact pixel art image and give me the edited image. It is a 64x64 pixel grid where every pixel is a 16x16 block. Keep the same 64x64 grid and the same big 16x16 blocks, never use smaller pixels. The 4 tiny SNES map sprites are already the right size, place and colours, only their faces and a few lines are broken. Change only the broken pixels: give each one a clear, simple, symmetrical face with two black eyes 1 block wide and 2 high and an unbroken dark navy 1-block outline. Top left: <figur>. Top right: <figur>. Bottom left: <figur>. Bottom right: <figur>. Flat magenta background, no text.
```

## Banernes baggrunde (16. december 2026)

Seks temaer, ét billede til hvert, 320 x 180. Billedet gentages spejlvendt langs banen og flytter sig med halv fart (`src/game/bane/baggrund.ts`).
Derfor: ingen måne, sol, skygge fra siden eller enkelt ting, man lægger mærke til, for den ville komme igen. Banens jord dækker cirka den nederste tredjedel.

1. Vælg "Opret billede" og formatet 16:9. Send BANE-STIL med temaets tekst i stedet for `<motiv>`. Alle i samme chat.
2. Åbn billedet i stor visning, og hent det som PNG. Kør `node scripts/billede-til-palet.mjs ind.png public/baner/<tema>.png` med valgene herunder. Uden dem bliver nat og tusmørke grå, og skyer og stjerner forsvinder.
3. Skriv temaet i `BANE_BILLEDER`. `baggrund.test.ts` tjekker størrelse, farver og listen.
4. Se banen i spillet. Afvis billedet, hvis hovedpersonen, plankerne eller de stiplede kanter er svære at se.

**BANE-STIL**
```
16-bit SNES-era pixel art, wide 16:9 parallax background for a side-scrolling platform level, as if drawn at 320x180 and scaled up, large clearly visible square pixels, clean pixel clusters, no blur. Pure side view with a straight, level horizon. <motiv>. Calm and far away: low contrast, muted colours, soft layers that get paler with distance, so a small character in front is easy to see. All interesting things are in the upper two thirds, the bottom third is plain and simple. Evenly spread from left to right, no single big object, no sun or moon, nothing cut off at the left and right edges, no path, no foreground, no platforms. No people, no animals, no text, no letters.
```

- **tage:** `Night over an old storybook town: rows of distant crooked houses with steep roofs and chimneys in dark blue and navy, a few small warm yellow windows, a deep blue starry sky`
- **viskesti:** `A very pale forest of white folded paper fir trees in three layers, half erased, fading into white mist, cream white and pale blue-grey, a blank cream sky`
- **rimbjerg:** `A cold high mountain range in three layers, blue-grey rock with snowy tops, thin bands of cloud between the layers, a clear pale blue sky`
- **arkiv:** `The inside of an enormous dark archive: endless rows of very tall distant bookshelves in near-black, navy and dark violet, tiny dim warm lamps far up, dust in the air`
- **blaeksoe:** `Dusk across a wide black ink lake: a low far shore with hills and trees only half drawn with thin pale pencil lines, violet and indigo sky, the black water plain and still at the bottom`
- **halve:** `An unfinished countryside in a storybook, in daylight, no town: wide, empty rolling hills in three layers with a few scattered round trees and only three or four tiny lonely farmhouses far apart. The hills on some stretches are painted in soft muted green and dusty blue, and on other stretches the paint stops and the same hills and trees continue only as thin pale grey pencil outlines on blank cream paper`

Valgene til de billeder, der er i spillet (7 billeder sendt, det første til halve var en tæt by og blev afvist):

```
tage      --prikker --kontrast=0.75,0.5 --farver=1a1e36,203a6b,28467c,245c99,4f6fa8,ffe9a8,f0c45a
viskesti  --farver=f4efe0,f3ead2,d9d2bd,c9dcf2,b9bfcf,a7aab8,f6d7c3
rimbjerg  --kontrast=1.2,0.6 --farver=f4efe0,c9dcf2,a7aab8,698fc1,4f6fa8,6a6487
arkiv     --kontrast=1.5,0.1 --farver=070912,1b1b24,1a1e36,2a2f48,3a3560,3a2a20,6b4a2b,c98d63,ffe9a8
blaeksoe  --kontrast=2,0.5 --farver=1b1b24,1a1e36,2a2f48,3a3560,6a6487,a7aab8
halve     --farver=f4efe0,f3ead2,d9d2bd,b9bfcf,a7aab8,c9dcf2,698fc1,5aa572,4f9467,e0c995,c4ab7c,a99068,8a7656,a96e48,8a8a8a,7a7468
```

## Menuerne (17. december 2026)

Tre ark i én chat: rammer, knapper og ikoner. Alle tre blev brugt i første forsøg. Gem dem som `rammer.png`, `knapper.png` og `ikoner.png`, og kør `node scripts/menu-til-png.mjs <mappe>`. Felterne i scriptet passer kun til netop de ark.

Det, der virkede: "a chunky 16-bit SNES pixel art UI kit for a cosy storybook fantasy game", hver ting set fladt forfra på magenta, pynt **kun i hjørnerne** og "straight plain edges between the corners", og tomme, flade midter. Ikoner: 16 ting i 4 x 4, "simple and easy to recognise at 24x24 pixels".
