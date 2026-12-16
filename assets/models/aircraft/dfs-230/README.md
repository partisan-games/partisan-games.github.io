# DFS 230

[Izvorni model](../../../images/sources/aircraft/dfs-230-optimize/model-source.glb) je [DFS 230](https://sketchfab.com/3d-models/dfs-230-f52-08db9640721144f29b723009586cf2d3) (mgg8, CC0-1.0), nemačka desantna jedrilica u RLM 70/71 odozgo i RLM 65 odozdo, sa točkovima za poletanje i skijom. Skrivene strane su uklonjene (83.189 → 76.628 trouglova), a smanjivanje [glb-decimate.py](../../../../scripts/glb-decimate.py) binarnom pretragom staje na 36.632 trougla (cilj 25.000; sa 15.000 skript zadržava više, 38.901); snimci pre i posle izgledaju isto. Slike su do 512 px, WebP, Draco, 286 KB.

Mere su prave (raspon 21,98 m, [Wikipedia](https://en.wikipedia.org/wiki/DFS_230)); nos je ka +z, pa `noseDeg` 180. Nema elisu ni oružje, a u katalogu je među bombarderima, kao C-47.

## Lakša verzija

[Lakši](../../../../pages/catalog.html#3d/avioni/dfs-230) koristi [light.glb](light.glb), sa 18.150 trouglova i 173.812 bajtova, prema 36.632 trougla i 293.680 bajtova izvornika. Broj materijala i primitiva ostaje osam. Lak?a verzija je jedini izgled u katalogu i koristi se u bazenu aviona. Izvorni model ?uva se uz pripremu.

Boje male palete na delu `Object_4` prenete su na temena, pa je ostatak tog sklopa smanjen sa 10.241 na 2.499 trouglova. Točkovi sa glavčinama zadržavaju svih 5.048 izvornih trouglova. Obojene površine krila, repa i trupa smanjene su zasebno, a staklo zadržava 2.607 trouglova. Prvi kandidat od 13.102 trougla imao je vidljivo uglastije točkove, pa je završna verzija veća.

U katalogu su upoređeni ceo model s boka, spreda, odozgo, odozdo i ukoso, zatim kabina, točkovi i skija izbliza. [Ponovljiva priprema](../../../images/sources/aircraft/dfs-230-optimize/prepare.py) i [mere sa hashovima](../../../images/sources/aircraft/dfs-230-optimize/preparation.json).
