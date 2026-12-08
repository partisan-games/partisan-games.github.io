# Opel Blitz Maultier

[model.glb](model.glb) je STL za štampu `opel-blitz-maultier-1` iz arhive sa Telegrama. Gusenica je izdvojena pre izrade (`hullT.stl#track`), a guma prednjeg točka je deo `--part tyre=ring:22.4,4.7,3.0,4.8,7.0`. Napravljen [skriptom](../../../../../scripts/stl-to-glb.py), pa smanjen [skriptom](../../../../../scripts/glb-decimate.py) sa `--keep 400 --texels 1 --shading 3 --tolerance .02`, bez Draca i senki.

Binarna pretraga od 69.248: 34.624 dobro, 17.312 loše, 25.968 loše (ugao haube, glavčina), 30.296 loše, 32.460 dobro. Ima 31.225 trouglova (posle skrivenih), 2209 KB, materijali paint, track, tyre. Model je visok 2,21. Na frontu: pretpostavka (Balkan, Italija), izvor tipa [Wikipedia](https://en.wikipedia.org/wiki/Maultier); potvrda za Jugoslaviju nije nađena.
