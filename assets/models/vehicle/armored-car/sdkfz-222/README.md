# Sd.Kfz. 222

Izvorni model je vlasnikov `sdkfz_222.glb`, nemačka laka oklopna kola. Autor [Applepie68905](https://sketchfab.com/Applepie68905), [izvorna stranica](https://sketchfab.com/3d-models/sdkfz-222-46f01fa8914b4b71bd4f381172fa4600). U katalogu je zasebna stavka iz [bazena](../../../../../data/ww2Vehicles.json), a nije u nivoima.

Izgledi: [german-dunkelgrau.glb](german-dunkelgrau.glb) je podrazumevan u bazenu, igrama i katalogu (vlasnik), sa teksturama po uzoru na [nemački Panhard 178](../panhard-178/README.md); „Original” su slike [original-body.webp](original-body.webp) i [original-wheels.webp](original-wheels.webp) na istom modelu. Katalog nudi prvo „Dunkelgrau”, zatim „Original”. Obrađen izvor je model-source.glb.

Kupola i top 2 cm KwK 30 su čvorovi `turret` i `gun` ([glb-turret.py](../../../../../scripts/glb-turret.py)); cev se podiže od −9,5° do +70°. Granice su procena: spuštanje je od topa KwK 30 ([Wikipedia](https://en.wikipedia.org/wiki/2_cm_KwK_30)), a podizanje od iste otvorene kupole Sd.Kfz. 234/1 ([Wikipedia](https://en.wikipedia.org/wiki/Sd.Kfz._234)), jer izvor za 222 nije nađen.

Oznake su [dodaci](../../../../../data/markings.json): krst na obe strane i napred, znak jedinice uz bočne krstove, tablica WH na zadnjoj ploči i partizanske zvezde na mestima krstova; mesta su izračunata iz UV-a, a [marking-pictures.py](../../../../../scripts/marking-pictures.py) seče znak i tablicu iz art-source/marked.glb.
