# North American P-51 Mustang

[Model](model.glb) je kopija vlasnikovog `p-51_mustang.glb`, sačuvana 2026-11-26. Ima 9.302 trouglova.

Ima 24 meša, a lopatice elisa su odvojeni čvorovi (`Prop`), pa mogu da se okreću; nosi i dve animacije. Pre ugradnje treba mu manje trouglova. Od dva preuzeta P-51 ovaj je bolji i lakši; drugi, „low poly“, ima 39.580 trouglova.

Geometrija je neizmenjena, a ugrađene slike su smanjene na najviše 512 px po strani [pripremom](../../../../scripts/shrink-glb-textures.py), pa model ima 1,1 MB. [Pregled](preview.png) prikazuje model.

Ugrađeni metapodaci navode autora [an.s055163](https://sketchfab.com/an.s055163), [izvornu stranicu](https://sketchfab.com/3d-models/p-51-mustang-dbb4a717a4c141f9bf0869bf1ce74529) i licencu CC BY 4.0. Rezerva nije povezana sa katalogom ni sa igrama.

U katalogu je kao lovac iz [bazena](../../../../core3d/aircraft/derived/ww2Aircraft.js), a nije u nivoima.

Elise su uz vlasnikovo odobrenje [decimirane](../../../../scripts/glb-decimate.py) same (`--only`, `--keep 0 --shading 3 --tolerance .01`, slika najviše .03), sa 828 na 412 trouglova; model sada ima 8.886.
