# Beaufighter · boja prednjih prstenova motora

Vlasnik je zatražio promenu upadljive crvene kod propelera i online reference za zamensku boju. [Reference i ograničenja](../../../../../docs/references/ww2-yu/beaufighter/README.md) podupiru prigušen tamni metalni, sivosmeđi/bronzani izgled. Ne menjaju se oznake ili istorijski identitet modela.

`export-uv.py` numerički izdvaja postojeće površine `Material_1` i `Material_96`, bez renderovanja. Zasićeno crveni pikseli njihovih slika 10 i 16 na modelu pokrivaju uski prednji prsten obe gondole: Blender Y približno −5851 do −5676, naspram ukupne dužine gondole do Y −1729. Time je deo identifikovan prema stvarnim UV površinama, ne prema nazivu materijala ili nasumičnoj crvenoj površini atlasa. Ostale crvene oznake, kokarde i svetla nisu obuhvaćeni.

`baseline-10.png` i `baseline-16.png` čuvaju izvorne piksele. `edit-target.png` ih spaja u gornju polovinu jednog lista od 1024 px radi jedne lokalne dorade ugrađenim `image_gen.imagegen`; druga ulazna slika je muzejska fotografska referenca. Stvarni prompt je `prompt.txt`, rezultat `generated.png`, a poreklo i hashovi su u `generation.json`.

Ponovljiva priprema: `python -B assets/images/sources/aircraft/beaufighter-collector/prepare.py`. Rezultat generatora poravnava se na 1024 px, a boja prenosi isključivo kroz maske izvorne crvene: `R > 80`, `R > 1.6G`, `R > 1.6B`. Granice originala, zelene/smeđe šare, spojevi i svi ostali pikseli ostaju potpuno isti. Mali pomeraji generisanog ruba popravljaju se unutar maske iz najbližeg odgovarajućeg tamnog metala; dorada metala svedena je na osam boja bez ditheringa. Srednji tonovi su približno sRGB `(67,63,53)` i `(69,65,55)`, likovno prilagođeni, bez tvrdnje o tačnoj ratnoj nijansi.

`mask-10.png` i `mask-16.png` čuvaju obim; `texture-10.webp` i `texture-16.webp` su lossless WebP sa `exact=True`. GLB menja samo dva pripadajuća slikovna payload-a; preostalih 24 slika, geometrija, UV, čvorovi, elise, stajni trap, materijali i animacije ostaju isti. Nema novih materijala, trouglova, slika ili poziva za iscrtavanje. `preparation.json` beleži broj piksela, hashove i nepromenjene binarne delove.

Pregledane su same 2D slike i muzejska referenca; render modela i pregledač nisu pokretani. Položaj je proveren numerički; izgled pod osvetljenjem kataloga nije vizuelno potvrđen. Testovi nisu pokretani.
