# Opel Blitz Maultier

[model.glb](model.glb) je STL za štampu `opel-blitz-maultier-1` iz arhive sa Telegrama. Gusenica je izdvojena pre izrade (`hullT.stl#track`), a guma prednjeg točka je deo `--part tyre=ring:22.4,4.7,3.0,4.8,7.0`. Napravljen [skriptom](../../../../../scripts/stl-to-glb.py), pa smanjen [skriptom](../../../../../scripts/glb-decimate.py) sa `--keep 400 --texels 1 --shading 3 --tolerance .02`, bez Draca i senki.

Binarna pretraga od 69.248: 34.624 dobro, 17.312 loše, 25.968 loše (ugao haube, glavčina), 30.296 loše, 32.460 dobro. Ima 14.935 trouglova (posle skrivenih), 133 KB, materijali paint, track, tyre. Gusenice su sabijene posebno (`--materials track`), binarnom pretragom sa 22.661: 11.330, 8.497, 7.081 i 6.373 izgledaju isto, na 5.665 i 6.019 se muti pogonski točak; ostaje 6.373. Model je visok 2,21. Na frontu: pretpostavka (Balkan, Italija), izvor tipa [Wikipedia](https://en.wikipedia.org/wiki/Maultier); potvrda za Jugoslaviju nije nađena.

Oznake vojske iz [glb-decals.py](../../../../../scripts/glb-decals.py): krst na najširoj dasci svake strane sanduka, ceo između žlebova (144 trougla), jer bi veći prešao preko dasaka.
