# Sd.Kfz. 222

[model.glb](model.glb) je vlasnikov `sdkfz_222.glb` (3. 12. 2026), sa slikama smanjenim na najviše 512 px. Trup i točkovi su odvojeni delovi.

Ima 4330 trouglova, materijala 2, slika 2; fajl 0,3 MB. U katalogu je zasebna stavka „Sd.Kfz. 222” iz [bazena](../../../../../data/ww2Vehicles.json), a nije u nivoima. Autor [Applepie68905](https://sketchfab.com/Applepie68905), [izvorna stranica](https://sketchfab.com/3d-models/sdkfz-222-46f01fa8914b4b71bd4f381172fa4600).

Kupola (otvorena odozgo, sa kosim bokovima i rešetkom) i top 2 cm KwK 30 sa nosačem su svoji čvorovi `turret` i `gun` ([glb-turret.py](../../../../../scripts/glb-turret.py)): kupola se okreće, cev se podiže od −9,5° do +70°. Granice su procena: spuštanje je od topa KwK 30 ([Wikipedia](https://en.wikipedia.org/wiki/2_cm_KwK_30)), a podizanje od iste otvorene kupole Sd.Kfz. 234/1 ([Wikipedia](https://en.wikipedia.org/wiki/Sd.Kfz._234)), jer izvor za 222 nije nađen.

Bez slike je u boji vozila iz bazena (Dunkelgrau), mat kao ostala vozila. Gume su odsečene od felni po poluprečniku, od oboda felne (dve trećine poluprečnika) naviše, u materijal `tyre` sa istom slikom, a bez slike gumene boje (`BARE_COLOURS` u [paint-vehicles.py](../../../../../scripts/paint-vehicles.py)); felne su u boji trupa. Normale trupa, kupole i topa su bile izvrnute i nasumične, pa je goli model bio ravna tamna mrlja: računate su iznova iz lica (Blender, glatko do 40°), bez novih trouglova.

Oznake su [dodaci](../../../../../data/markings.json), tačno one koje je slika imala: krst na obe strane i napred, znak jedinice uz bočne krstove i tablica WH na obe strane zadnje ploče; uz nemačke su i partizanske zvezde na mestima krstova. Iz slike su obrisane, a mesta su im izračunata iz UV-a. Podrazumevano nosi pixel art ([pixel-models.py](../../../../../scripts/pixel-models.py)), nacrtan iz očišćenih slika u [art-source/model.glb](art-source/model.glb), koje katalog nudi kao „Osnovna”. Model sa oznakama u slici je [art-source/marked.glb](art-source/marked.glb), iz kog [marking-pictures.py](../../../../../scripts/marking-pictures.py) seče znak i tablicu.
