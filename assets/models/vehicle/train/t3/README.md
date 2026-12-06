# Lokomotiva T3

[model.glb](model.glb) je pruska parna tenk-lokomotiva T3. Izvor je STL za štampu `locomotive_T3_scale_0.stl` iz korena [3d-assets-history](https://github.com/mudroljub/3d-assets-history). [Skript](../../../../../scripts/stl-to-glb.py) je pravi sa `30000 Z`; na 15.000 trouglova dimnjača i dom postaju uglasti. Boja je crna, kakva je bila na parnim lokomotivama ([paint-vehicles.py](../../../../../scripts/paint-vehicles.py)). Posle bojenja dodaju se senke u uglovima i Draco.

Ima 19.999 trouglova (od 43.045), bez slike: gotov model je decimiran [skriptom](../../../../../scripts/glb-decimate.py) sa `20000 --keep 150 --texels 1 --shading 3 --tolerance .02`, bez razlike na snimcima; na 15.000 i 9.800 dom i dimnjača postaju uglasti. Fajl je 208 KB. Napred joj je +z. U [Train.js](../../../../../core3d/actor/derived/Train.js) je visoka 4 m, jer pogonski točkovi T3 imaju prečnik 1,1 m. U katalogu je u Vozovima.
