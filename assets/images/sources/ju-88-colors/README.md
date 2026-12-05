# Ju 88 — promena boja

Vlasnik je 2026-12-05 zatražio samo promenu boje motora i stomaka postojećeg [modela](../../../models/aircraft/junkers-ju-88/model.glb), a zatim izričito odobrio tehničku obradu tekstura. Originalni autor je Styx, licenca CC BY 4.0; atribucija je u [opisu modela](../../../models/aircraft/junkers-ju-88/README.md).

Žućkasti poklopci motora postali su maslinastozeleni (osnova RGB 105, 110, 74, prema postojećoj zelenoj boji), a plave donje površine trupa, krila i repa svetlije sivoplave (160, 184, 190). To je promena palete, ne precrtavanje. [Sačuvani uzori](../../../../docs/references/ww2-yu/ju-88/README.md) daju izgled zelenih motora i svetle donje strane, sa RLM 70/71/65 kao smernicom; RGB vrednosti su likovni izbor, ne kalibrisane istorijske nijanse. Jedinica i mesto ovog primerka nisu utvrđeni; postojeće oznake nisu menjane niti preuzete sa referentnih modela.

## Ponovljiva priprema

[Metapodaci](generation.json) beleže indekse ugrađenih slika, hashove, maske i tačne palete. Četiri `original-*.webp` slike čuvaju izvorne piksele bez gubitka; istoimene numerisane `mask-*.png` slike određuju jedine dozvoljene promene. Za svaki kanal unutar maske primenjeno je `round(original * target / reference)`, ograničeno na 0–255. Izvan maski svi pikseli ostaju potpuno isti.

Maske donje strane (slike 3, 9 i 12) prepoznaju postojeću plavu: `B > R + 10`, `G > R + 15`, `abs(B - G) < 40`; izvorna osnova je RGB 117, 173, 191. Maska motora (slika 15) prepoznaje žućkastu boju: `G > B * 1.18`, `R > B * 1.18`, `R < G * 1.35`, `G > 65`; izvorna osnova je 211, 195, 124. Oznake upozorenja i neutralnosivi mehanički delovi ostaju van maske. Postojeće senke i detalji zadržani su skaliranjem izvornih vrednosti.

Obrađene slike sačuvane su kao lossless WebP (`exact=True`, `method=6`) i ugrađene na ista mesta u model preko postojećih [GLB alata](../../../../scripts/glb-textures-webp.py), bez novih skripti. Proverena je jednakost svih podataka geometrije, UV, čvorova, materijala i preostalih 14 slika; dekodirani WebP pikseli jednaki su završnim pikselima pre pakovanja. Raniji odbijeni pokušaj generatora ostaje zabeležen u metapodacima; nije dao sliku i nije korišćen u završnom artu.

## Pregled i trošak

[Četiri ugla](model-views.webp) prikazuju prednju gornju i donju stranu, bok i rep. Renderovano u Blenderu 4.5, Cycles CPU, 12 uzoraka, 800 × 600; za čitljivost boja u privremenoj sceni isključeni su metalni odsjaji, bez promene materijala u GLB-u. Agent nije pokretao pregled rada igre u pregledaču. Vlasnik je prihvatio izgled i naložio zatvaranje AR-32 2026-12-05.

Broj trouglova (10.110), delova (8), materijala (6), poziva iscrtavanja i dimenzije slika (najviše 512 px) nisu povećani. Lossless zamena četiri slike povećala je model sa 670.100 na 899.856 bajtova. Avion trenutno nije u nivoima; nema potvrđenog opterećenja koje bi opravdalo novu promenu geometrije ili materijala.
