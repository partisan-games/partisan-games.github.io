# Sherman Firefly

[model.glb](model.glb) je Sherman Vc Firefly sa topom 17 pdr, STL za štampu 1:100 (`1-100 sherman vc firefly 1` i `… turret 1`, arhiva `1-100_sherman_vc_firefly_1.zip`). Kupola je spuštena čepom u rupu krova, nađenu zracima odozgo: `@3.2,11.3,14.56`. Cev je pre izrade izdvojena u `gun.stl#gun` (trouglovi sa sredinom u x 8,8–12, y 9,9–13,1, z od 32,5), gusenice sa točkovima isečene u `track` (|x| 9–13,7, y do 6,8). Skrivene strane: 86.649 → 83.553; decimacija (`--keep 150 --texels 1 --shading .45 --tolerance .02`): 42.000 isto, a cilj 21.000 granice zaustavljaju na 24.862, bez razlike na snimcima. Materijala 3, bez slike, 1,7 MB pre Draca. Napred je +z. Visina 2,74 m ([Wikipedia](https://en.wikipedia.org/wiki/Sherman_Firefly)); služio je u Italiji. U katalogu je zasebna stavka iz bazena, a nije u nivoima.

Oznake vojske iz [glb-decals.py](../../../../scripts/glb-decals.py), na ravnoj ploči izmerenoj zracima: bela zvezda na svakoj strani trupa (74 trougla).

Deo `track` je posle sabijen posebno (`--materials track --texels 1 --shading 3 --tolerance .02`. [AR-41](../../../../docs/PLAN.md#ar-41)) sa 7.759 na 2.714 trouglova (35 %). jer na 50 % i 35 % izgleda isto; model sada ima 19.891 trouglova. fajl 183 KB.
