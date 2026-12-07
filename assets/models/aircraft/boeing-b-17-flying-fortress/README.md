# Boeing B-17 Flying Fortress

[Model](model.glb) je vlasnikov `airplane_b_17_heavy_bomber.glb` (7. 12. 2026), izvoz iz SketchUp-a, bombarder Ratweek-a i kataloga ([opis](../../../../core3d/aircraft/derived/FlyingFortress.js)). Nos mu je duž +z, a sredina u ishodištu.

Ima 8.258 trouglova (izvor 35.885), devet materijala (izvor 13), dve slike, 13 crtanja i 94 KB (izvor 1,3 MB). Oblik se nije menjao: otišle su SketchUp linije, naličja i [skrivene strane](../../../../scripts/glb-without-hidden.py) (26.575 na 10.174, uglavnom unutrašnje strane trupa i krila u SketchUp-ovoj podrazumevanoj boji), a pogled iz 96 pravaca pokriva isto po materijalima.

Elise nemaju lopatice, samo kapice, izdvojene u čvorove `Spinner_1` do `Spinner_4` ([skript](../../../../scripts/glb-pieces-apart.py)); svaka je uz vlasnikovo odobrenje [decimirana](../../../../scripts/glb-decimate.py) sama, labavim granicama (`--texels 1 --shading 3 --tolerance .01`), sa 744 na 200 trouglova, jer je trećina modela bila na kapicama od 37 cm; stroge granice ne daju nijedan. Na njima se okreću lopatice [elise B-24](../consolidated-b-24-liberator/propeller.glb). Stajni trap je spušten.

Odozgo je Olive Drab, odozdo Neutral Gray umesto autorove svetlosive ([paint-vehicles.py](../../../../scripts/paint-vehicles.py)); zvezda sa trakama je na gornjem levom i donjem desnom krilu i na oba boka trupa ([glb-decals.py](../../../../scripts/glb-decals.py)), a senke u uglovima daje [glb-bake-occlusion.py](../../../../scripts/glb-bake-occlusion.py). [Pregled](preview.png) prikazuje model.

Autor je [mudroljub](https://sketchfab.com/mudroljub), [izvorna stranica](https://sketchfab.com/3d-models/airplane-b-17-heavy-bomber-f41848d4f88740e0a3a7560b9e4c2f96).
