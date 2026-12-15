# Junkers Ju 88

[Model](model.glb) potiče od vlasnikovog `hand_painted_ww2_ju_88_bomber.glb`, sačuvanog 2026-11-26. Ima 14.906 trouglova, koliko i original: sabijanje na 10.110 i 6.350 trouglova lomilo je okvire stakla kabine, pa se ne sabija (vlasnik). Ima osam meševa sa izdvojenim elisama, šest materijala, 18 ugrađenih slika i nijednu animaciju.

Elise je iz motora izdvojio [glb-pieces-apart.py](../../../../scripts/glb-pieces-apart.py). Slike, sa već odobrenom promenom palete, uzete su iz prethodnog modela, jer raspored slika ostaje isti; smanjene su na 512 px. Posle Draco model ima 526 KB.

Ugrađeni metapodaci navode autora [Styx](https://sketchfab.com/588276), [izvornu stranicu](https://sketchfab.com/3d-models/hand-painted-ww2-ju-88-bomber-8cc655592e844009b40bb5bfb71c830d) i licencu CC BY 4.0.

U katalogu je kao lovac iz [bazena](../../../../data/ww2Aircraft.json), a nije u nivoima.

Dve bočne oznake trupa pomerene su niže ka bokovima da se ne približavaju preko vrha pri pogledu odozgo. [Lokalna priprema i merenja](../../../images/sources/aircraft/ju-88-markings/README.md) čuvaju izvornu mapu i maske; ostali pikseli i svi podaci modela ostaju isti. Prikaz u katalogu nije pokretan.

[Uzori za boje](../../../../docs/references/ww2-yu/ju-88/README.md): maketa za gornje površine, 3D prikaz donje strane, ratni snimci i šema bojenja. Njihove podvarijante, jedinice i godine razlikuju se; ne predstavljaju automatsku potvrdu tačnog identiteta ovog modela.

Po nalogu vlasnika 2026-12-05 zadržana je postojeća osnova: žućkasta boja motora zamenjena je maslinastozelenom, a plave donje površine trupa, krila i repa svetlijom sivoplavom. Ovo je tehnička promena palete, ne novo precrtavanje. [Izvornici, maske, postupak i provere](../../../images/sources/ju-88-colors/README.md) čuvaju poreklo i omogućavaju ponavljanje obrade. Oblici, UV, šara, oznake, elise, normalne i metalne mape ostali su isti. Poređeni su [četiri ugla](../../../images/sources/ju-88-colors/model-views.webp) u Blenderu; vlasnik je prihvatio izgled i zatvorio AR-32 2026-12-05.

Pri proveri materijala 2026-12-15 ispravljen je naknadno ustanovljen propust: svih šest materijala izostavljalo je faktor metalnosti, pa je glTF koristio 1. Sada je metalnost izričito 0; četiri materijala bojenih površina imaju hrapavost 0,9 bez pakovane mape koja ih je činila presjajnim. Dva materijala kabine zadržavaju svoju mapu hrapavosti i boju. Sve ugrađene slike, kamuflaža, pomerene oznake, normalne i geometrija ostaju isti. [Izvornik, ponovljiva priprema i poređenje pre/posle](../../../images/sources/aircraft/material-review/README.md): u istom kadru kataloga uklonjen je metalni odsjaj trupa, bez grešaka učitavanja; ostali uglovi nisu snimani.
