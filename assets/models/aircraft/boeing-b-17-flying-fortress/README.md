# Boeing B-17 Flying Fortress

[model.glb](model.glb) je bombarder Ratweek-a i kataloga ([opis](../../../../core3d/aircraft/derived/FlyingFortress.js)), vlasnikov `airplane_b_17_heavy_bomber.glb`, izvoz iz SketchUp-a. Autor je [mudroljub](https://sketchfab.com/mudroljub), [izvorna stranica](https://sketchfab.com/3d-models/airplane-b-17-heavy-bomber-f41848d4f88740e0a3a7560b9e4c2f96).

Lopatice elise su iz [propeller.glb](../consolidated-b-24-liberator/propeller.glb) modela B-24; na modelu su samo kapice.

Smanjen je [skriptom](../../../../scripts/glb-decimate.py) sa 8.071 na 4.451 trougla, samo u čvoru `Body` (`--only Body --texels 1 --shading 3 --tolerance .01`); kapice elisa ostaju cele, jer se okreću oko proseka svojih uglova. Manje od toga lomi gondole motora i trup.
