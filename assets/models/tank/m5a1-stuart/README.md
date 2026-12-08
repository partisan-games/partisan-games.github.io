# M5A1 Stuart

[model.glb](model.glb) je američki laki tenk M5A1, STL za štampu 1:100 (`1-100 stuart-m5a1-1` i `stuart-m5a1-turret-1`, arhiva `1-100_stuart-m5-m5a1-1.zip`). Kupola: `@2.93,6.4,17.1` (čep u rupi krova). Cev izdvojena u `gun.stl#gun`, gusenice u `track` (|x| 8,3–11,6, y do 6,6; vrh pogonskog točka ostaje u boji trupa). Skrivene strane: 77.762 → 75.960; decimacija (`--keep 150 --texels 1 --shading .45 --tolerance .02`): 39.000 isto, cilj 19.500 granice zaustavljaju na 23.098, bez razlike. Materijala 3, bez slike, 1,5 MB pre Draca. Napred je +z. Visina 2,57 m sa protivavionskim mitraljezom ([Wikipedia](https://en.wikipedia.org/wiki/M3_Stuart)); M5 je bio u Italiji. U katalogu je zasebna stavka iz bazena, a nije u nivoima.

Oznake vojske iz [glb-decals.py](../../../../scripts/glb-decals.py), na ravnoj ploči izmerenoj zracima: bela zvezda na svakoj strani trupa (4 trougla).

Deo `track` je posle sabijen posebno (`--materials track --texels 1 --shading 3 --tolerance .02`. [AR-41](../../../../docs/PLAN.md#ar-41)) sa 7.197 na 3.598 trouglova (50 %). jer na 35 % točkovi postaju uglasti; model sada ima 19.503 trouglova. fajl 185 KB.
