# Junkers Ju 88

[Model](model.glb) potiče od vlasnikovog `hand_painted_ww2_ju_88_bomber.glb`, sačuvanog 2026-11-26. Ima 10.110 trouglova, osam meševa sa izdvojenim elisama, šest materijala, 18 ugrađenih slika i nijednu animaciju.

Geometrija je [decimirana](../../../../scripts/glb-decimate.py) i bez naličja koja se nigde ne vide ([skript](../../../../scripts/glb-without-backfaces.py)); ugrađene slike su smanjene na najviše 512 px po strani [pripremom](../../../../scripts/shrink-glb-textures.py). Model posle zamene palete ima 0,90 MB, uz lossless WebP za četiri izmenjene slike. [Pregled](preview.png) prikazuje boje pod rasutim svetlom, bez metalnih odsjaja; materijali samog modela nisu menjani.

Ugrađeni metapodaci navode autora [Styx](https://sketchfab.com/588276), [izvornu stranicu](https://sketchfab.com/3d-models/hand-painted-ww2-ju-88-bomber-8cc655592e844009b40bb5bfb71c830d) i licencu CC BY 4.0.

U katalogu je kao lovac iz [bazena](../../../../core3d/aircraft/derived/ww2Aircraft.js), a nije u nivoima.

[Uzori za boje](../../../../docs/references/ww2-yu/ju-88/README.md): maketa za gornje površine, 3D prikaz donje strane, ratni snimci i šema bojenja. Njihove podvarijante, jedinice i godine razlikuju se; ne predstavljaju automatsku potvrdu tačnog identiteta ovog modela.

Po nalogu vlasnika 2026-12-05 zadržana je postojeća osnova: žućkasta boja motora zamenjena je maslinastozelenom, a plave donje površine trupa, krila i repa svetlijom sivoplavom. Ovo je tehnička promena palete, ne novo precrtavanje. [Izvornici, maske, postupak i provere](../../../images/sources/ju-88-colors/README.md) čuvaju poreklo i omogućavaju ponavljanje obrade. Oblici, UV, šara, oznake, elise, normalne i metalne mape ostali su isti. Poređeni su [četiri ugla](../../../images/sources/ju-88-colors/model-views.webp) u Blenderu; vlasnik je prihvatio izgled i zatvorio AR-32 2026-12-05.
