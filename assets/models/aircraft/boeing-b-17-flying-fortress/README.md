# Boeing B-17 Flying Fortress

[Model](model.glb) je vlasnikov `airplane_b_17_heavy_bomber.glb` (7. 12. 2026), izvoz iz SketchUp-a, bombarder Ratweek-a i kataloga ([opis](../../../../core3d/aircraft/derived/FlyingFortress.js)). Nos mu je duž +z, a sredina u ishodištu.

Ima 8.258 trouglova (izvor 35.885), devet materijala (izvor 13), dve slike, 13 crtanja i 94 KB (izvor 1,3 MB). Oblik se nije menjao: otišle su SketchUp linije, naličja i [skrivene strane](../../../../scripts/glb-without-hidden.py) (26.575 na 10.174, uglavnom unutrašnje strane trupa i krila u SketchUp-ovoj podrazumevanoj boji), a pogled iz 96 pravaca pokriva isto po materijalima.

Elise nemaju lopatice, samo kapice, izdvojene u čvorove `Spinner_1` do `Spinner_4` ([skript](../../../../scripts/glb-pieces-apart.py)); svaka je uz vlasnikovo odobrenje [decimirana](../../../../scripts/glb-decimate.py) sama, labavim granicama (`--texels 1 --shading 3 --tolerance .01`), sa 744 na 200 trouglova, jer je trećina modela bila na kapicama od 37 cm; stroge granice ne daju nijedan. Na njima se okreću lopatice [elise B-24](../consolidated-b-24-liberator/propeller.glb). Stajni trap je spušten.

Odozgo je Olive Drab, odozdo Neutral Gray umesto autorove svetlosive ([paint-vehicles.py](../../../../scripts/paint-vehicles.py)); zvezda sa trakama je na gornjem levom i donjem desnom krilu i na oba boka trupa ([markings.json](../../../../data/markings.json)), a senke u uglovima daje [glb-bake-occlusion.py](../../../../scripts/glb-bake-occlusion.py).

Preostala četiri ravna materijala SketchUp izvoza (`material`, `Cristal_blanco_translcido`, `material_0`, `Green_ZincChromate`) imala su autorove sRGB vrednosti neposredno u linearnom polju. [Priprema materijala](../../../images/sources/aircraft/material-review/README.md) ih pretvara u ispravan zapis, sa istom alfom; već ispravljeni Olive Drab i Neutral Gray, slike, oznake, geometrija i UV ostaju isti. Model je proveren u istom kadru kataloga pre i posle, bez grešaka učitavanja.

Autor je [mudroljub](https://sketchfab.com/mudroljub), [izvorna stranica](https://sketchfab.com/3d-models/airplane-b-17-heavy-bomber-f41848d4f88740e0a3a7560b9e4c2f96).

Krilca, horizontalni stabilizator i kormilo su čvorovi `aileron-left`, `aileron-right`, `elevator` i `rudder` ([skript](../../../../scripts/glb-control-surfaces.py)), pa ih igra otklanja strelicama; pošto je nos duž −y, skript dobija `forward`. Kormilo je deo peraje iza njene ivice (y 357,4), kormilo visine traka iza ivice stabilizatora (y 310,6), a krilce deo krila iza linije temena po kojoj ga model već deli, od 370 do 532 od sredine: 8.118 → 8.234 trouglova (+1,4 %). Otklon je procena, jer ga nijedan izvor u dohvatu ne navodi: krilca 20 gore i 15 dole, kormilo visine 25 gore i 20 dole, kormilo 25 u obe strane. Zvezda na krilu ostaje nepomična.
