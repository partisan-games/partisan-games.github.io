# Junkers Ju 87, drugi model

[model.glb](model.glb) je vlasnikov `low_poly_junkers_ju87__free_game_asset.glb` (3. 12. 2026), bez slika, samo u bojama autora. Drugi Ju 87 pored [OBJ modela](../junkers-ju-87-stuka/B6L6UIB83ZKUE6YOCT94DAHM3.obj). Materijali su bili `KHR_materials_unlit` bez naslikanih senki, pa ne bi primali svetlo scene; proširenje je uklonjeno. Elisa sa kapom je deo `Cylinder`.

Ima 2.023 trougla (8 oznake), materijala 8, slika 1; fajl 30 KB. Krst je na svakoj strani trupa, ispred crvene pruge, i na gornjoj strani svakog krila, iz [markings.json](../../../../data/markings.json). U katalogu je zasebna stavka „Ju 87 lowpoly” iz [bazena](../../../../data/ww2Aircraft.json), a nije u nivoima. Autor [Robin Butler](https://sketchfab.com/StarTrekGuy), [izvorna stranica](https://sketchfab.com/3d-models/low-poly-junkers-ju87-free-game-asset-43d0a937cbee4267b21629bc65bf66f6).

Skrivene strane i naličja skinuti su [glb-without-backfaces.py](../../../../scripts/glb-without-backfaces.py) i [glb-without-hidden.py](../../../../scripts/glb-without-hidden.py), sa 2.015 na 1.938 trouglova; elise i pokretni delovi ostali su celi, a snimci iz osam uglova su isti.

Materijal kabine `Windows` bio je beo, gotovo neproziran i sa podrazumevanom hrapavošću 1. Dobio je postojeću sivoplavu paletu stakla projekta, sRGB `(81,117,137)` pravilno pretvoren u linearni zapis, i hrapavost 0,28; alfa 0,99 ostaje ista. Menjan je samo taj materijal. [Izvornik, priprema i poređenje istog kadra](../../../images/sources/aircraft/material-review/README.md) čuvaju sve ostale boje, oblik i UV; u katalogu je sada jasno odvojena plava kabina, bez grešaka učitavanja. Ovo nije model `junkers-ju-87-lowpoly-2`, čiji prihvaćeni art nije menjan.
