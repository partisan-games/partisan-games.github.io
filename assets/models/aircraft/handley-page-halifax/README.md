# Handley Page Halifax

[Izvorni model](../../../images/sources/aircraft/halifax-optimize/model-source.glb) je britanski četvoromotorni teški bombarder Halifax B Mk II Series IA, iz GLB-a `halifax.glb`; 148. eskadrila RAF-a njime je od 1944. iz Brindizija spuštala potrepštine partizanima ([avijacija](../../../../docs/references/ww2-yu/avijacija/README.md)). Model je u bazenu aviona i katalogu, a podaci su u [statistici](../../../../data/modelStatistics.json) (`halifax`).

Ugrađeni metapodaci navode autora [manilov.ap](https://sketchfab.com/manilov.ap), [izvornu stranicu](https://sketchfab.com/3d-models/halifax-2ecaec6695ae48e1b8b0335b8a2e87f0) i licencu CC BY 4.0.

Marka po izgledu: motori Merlin u šiljatim gondolama (Mk III ima radijalne Hercules), providan nos sa jednim Vickers K umesto prednje kupole, leđna kupola sa četiri mitraljeza i pravougaone peraje, pa je to Mk II Series IA ili isti Mk V, koji se razlikuje samo stajnim trapom; serijski broj na trupu je HR744/G, čiju pojedinačnu istoriju izvori na mreži ne daju.

## Obrada

Pre: 40.647 trouglova, 37 materijala, 106 crtanja, 26 slika, 3,1 MB. Posle: 32.664 trouglova, 29 materijala, 64 crtanja (29 u letu, kad je trap uvučen), 23 slike, 398 KB.

- Leđna i repna kupola bile su po dva puta, isti trouglovi u drugom materijalu (`Cylinder24`, `Sphere04`, jednobojne kopije `Cylinder01` i `Sphere01`), pa su se crtale jedna preko druge; kopije su skinute.
- Slike su smanjene na 512 px ([shrink-glb-textures.py](../../../../scripts/shrink-glb-textures.py)); tri slike jedne boje postale su boja materijala, a stalna boja temena (0,59 na svakom uglu) prešla je u materijale ([glb-constant-colours.py](../../../../scripts/glb-constant-colours.py)).
- Isti materijali su spojeni ([glb-merge-materials.py](../../../../scripts/glb-merge-materials.py)), nepokretni delovi u jedan deo po materijalu ([glb-merge-meshes.py](../../../../scripts/glb-merge-meshes.py)), a jednobojni materijali u jedan sa bojama temena ([glb-merge-flat-materials.mjs](../../../../scripts/glb-merge-flat-materials.mjs) `--static --keep "^Gear_1$"`); posle toga zavarena temena ([glb-weld.py](../../../../scripts/glb-weld.py)), naličja i skrivene strane ([glb-without-backfaces.py](../../../../scripts/glb-without-backfaces.py), [glb-without-hidden.py](../../../../scripts/glb-without-hidden.py)): 39.157 → 36.197 trouglova.
- Decimacija [glb-decimate.py](../../../../scripts/glb-decimate.py) sa `--only Body,Merged,Gear_1`, cilj 17.000 (pola), poređena EEVEE snimcima iz sedam uglova i izbliza (nos, kabina, gondola, leđna kupola, rep): stroge granice daju 32.956 i isti izgled; `--texels 1 --shading 3 --tolerance .01` (20.818) i `--texels .02 --shading .5 --tolerance .004` (27.761) cepaju sliku nosa i pokazuju zelenu unutrašnjost kroz trup; `--texels .008 --shading .25 --tolerance .003` (31.067, i 32.117 bez materijala trupa) kida zelenu ploču otvora iza leđne kupole. Zadržano je 32.664: iste granice, bez materijala trupa `fuzel-FACES` i jednobojnog `Flat` (`--materials`), snimci isti. Elise i kape se ne decimiraju.
- Slike u WebP ([glb-textures-webp.py](../../../../scripts/glb-textures-webp.py)), pa Draco; [glb-compare.mjs](../../../../scripts/glb-compare.mjs) potvrđuje isti model pre i posle Draca.

Elise su providni diskovi sa zamućenim lopaticama, kakvi su i u izvoru; svaki disk sa svojom kapom je čvor `Propeller_1` … `Propeller_4` ([glb-group-nodes.py](../../../../scripts/glb-group-nodes.py)), pa se okreće. Točkovi, noge, poklopci trapa i repni točak su pod čvorom `Gear_1`, koji igra prikazuje samo kad avion stoji ili sleće.

Nos je ka −z. Raspon modela je 29,95 m, pa `size` 6,909 daje pravi raspon Mk II, 30,12 m ([bazen aviona](../../../../data/ww2Aircraft.json)). Vickers K u nosu je na vrhu cevi modela; osam bombi u bazenu je procena.

## Lakša verzija

[Lakši](../../../../pages/catalog.html#3d/avioni/handley-page-halifax) koristi [light.glb](light.glb), sa 25.306 trouglova prema 32.664 u originalu, odnosno 22,5% manje. Fajl ima 370.848 bajtova prema 407.240. Broj materijala ostaje 29, a primitiva 64. Lakša verzija je jedini izgled u katalogu i koristi se u bazenu aviona. Izvorni model čuva se uz pripremu.

Smanjenje je ograničeno na odabrane materijale čvora `Body`. Trup `fuzel-FACES`, unutrašnji sklop `Flat`, providne površine, trap i elise zadržavaju izvornu geometriju. Pokušaj razdvajanja na povezane komponente i smanjenja `Flat` dao je 29.391 trougao, ali su se pri krupnom pregledu pojavili zeleni fragmenti kroz nos, pa je odbačen.

Upoređeni su ceo model iz pet uglova i krupni pogledi na nos, kabinu, leđnu kupolu, ploču iza nje, krila i rep. [Ponovljiva priprema](../../../images/sources/aircraft/halifax-optimize/prepare.py) i [mere sa hashovima](../../../images/sources/aircraft/halifax-optimize/preparation.json).

### Nove tehnike

Posle selektivne decimacije ostajalo je 30.480 trouglova. Pretriangulacija ravnih povezanih ploha uz očuvane granične tačke i interpolaciju nije donela uštedu. [Skript pokušaja](../../../images/sources/aircraft/halifax-optimize/remesh.py) i [izveštaj](../../../images/sources/aircraft/halifax-optimize/remesh-report.json).

Meshoptimizerov `simplifyWithAttributes` zatim je smanjio broj sa 30.480 na 25.306, odnosno još 17%. Menja se izbor trouglova uz očuvane postojeće vrednosti temena, težine normala i UV koordinata i zaključane otvorene granice `LockBorder`. Posle toga geometrija prolazi Draco. Unutrašnji `Flat` i trup `fuzel-FACES` izuzeti su iz ove faze jer njihovim smanjenjem nastaju vidljivi proboji oko kabine. [Skript](../../../images/sources/aircraft/halifax-optimize/meshopt.mjs), [mere po delovima](../../../images/sources/aircraft/halifax-optimize/meshopt-report.json) i [prethodna verzija](../../../images/sources/aircraft/halifax-optimize/previous-light.glb).
