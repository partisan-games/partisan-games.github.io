# Mosin-Nagant

[model.glb](model.glb) je vlasnikov `low-poly_mosin_nagant.glb` (6. 12. 2026), sovjetska puška M1891/30 bez slike, sa sedam boja drveta i čelika. Materijali su prevedeni iz specular-glossiness, koji three.js ne čita, u metallic-roughness ([skript](../../../../scripts/glb-spec-gloss.py)), dva ista su spojena, a 43 dela u jedan.

Smanjen je [skriptom](../../../../scripts/glb-decimate.py) sa 2.489 na 1.294 trougla (`1300 --keep 40 --texels 1 --shading 3 --tolerance .01`, vlasnik), uz malo pojednostavljene ivice ploče magacina i branika okidača; na 996 podloška zatvarača postaje trougao, a branik okidača gubi oblik. Materijala 7, bez slike; fajl 21 KB.

U katalogu je zasebna stavka „Mosin-Nagant” u oružju, duga 1,232 m kao M1891/30 ([Wikipedia](https://en.wikipedia.org/wiki/Mosin%E2%80%93Nagant)); partizani je drže iz svog paketa oružja ([weaponModels](../../../../core3d/actor/weaponModels.js), [weaponPackages](../../../../core3d/actor/derived/ww2/weaponPackages.js)). Autor [TastyTony](https://sketchfab.com/TastyTony), [izvorna stranica](https://sketchfab.com/3d-models/low-poly-mosin-nagant-826c8cbd08ee49a08007be940c928c53).

Skrivene strane i naličja [model.glb](model.glb) skinuti su [glb-without-backfaces.py](../../../../scripts/glb-without-backfaces.py) i [glb-without-hidden.py](../../../../scripts/glb-without-hidden.py), sa 1.294 na 1.089 trouglova; delovi koji se pomeraju ostali su celi, a snimci iz osam uglova su isti.
