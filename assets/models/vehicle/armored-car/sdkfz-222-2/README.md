# Sd.Kfz. 222 (drugi)

[model.glb](model.glb) je vlasnikov `free_sd.kfz.222.glb` (8. 12. 2026). Nemačka laka oklopna kola sa topom od 2 cm, tamnosiva (*Dunkelgrau*); slike su smanjene na najviše 512 px. Materijal kupole je bio providan (`BLEND`) zbog mreže na vrhu, pa je postao isecanje (`MASK`, prag 0,5), bez promene izgleda na snimcima.

Skrivene strane su odnele 657 trouglova. [glb-decimate.py](../../../../../scripts/glb-decimate.py) sa `--keep 200 --texels 1 --shading 3 --tolerance .004`, binarnom pretragom: 6374 (dalo 7917) izgleda isto, a na 3960 (6888) i 7400 (7396) točkovi postaju uglasti, pa ostaje 7917. Strogim granicama skript nije skinuo ništa.

Ima 7917 trouglova (od 13.405 u izvoru), materijala 3, slika 9 (najviše 512 px, WebP); fajl 478 KB. Napred je +x, pa je ugao `right`. Razmera je po srednjoj razmeri dužine i širine (4,8 × 1,95 m, [Wikipedia](https://en.wikipedia.org/wiki/Leichter_Panzersp%C3%A4hwagen)), jer duga antena nadvisuje krov: `size` 3,11 m sa antenom. U katalogu je zasebna stavka „Sd.Kfz. 222” iz [bazena](../../../../../data/ww2Vehicles.json), a nije u nivoima. Autor [Ravrt](https://sketchfab.com/brzozaaa), [izvorna stranica](https://sketchfab.com/3d-models/free-sdkfz222-7aefaad84f8d4b6488117a66b97cbfe8).

Točkovi su zasebni delovi `wheel-<osovina>-<strana>` ([glb-wheels.py](../../../../../scripts/glb-wheels.py)), prednji skreću, a rezervni točak ostaje na trupu.
