# Junkers Ju 88

[Model](model.glb) je kopija vlasnikovog `hand_painted_ww2_ju_88_bomber.glb`, sačuvana 2026-11-26. Ima 10.110 trouglova, šest meševa i materijala, 18 ugrađenih slika i nijednu animaciju.

Geometrija je [decimirana](../../../../scripts/glb-decimate.py) i bez naličja koja se nigde ne vide ([skript](../../../../scripts/glb-without-backfaces.py)), a snimci pre i posle su isti; ugrađene slike su smanjene na najviše 512 px po strani [pripremom](../../../../scripts/shrink-glb-textures.py), pa model ima 0,67 MB. [Pregled](preview.png) prikazuje model.

Ugrađeni metapodaci navode autora [Styx](https://sketchfab.com/588276), [izvornu stranicu](https://sketchfab.com/3d-models/hand-painted-ww2-ju-88-bomber-8cc655592e844009b40bb5bfb71c830d) i licencu CC BY 4.0. Rezerva nije povezana sa katalogom ni sa igrama.

U katalogu je kao lovac iz [bazena](../../../../core3d/aircraft/derived/ww2Aircraft.js), a nije u nivoima.
