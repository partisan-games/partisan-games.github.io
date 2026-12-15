# BA-20

[model.glb](model.glb) je sovjetska oklopna kola BA-20 sa mitraljezom DT, STL za štampu u razmeri 1:56 (Night Sky Miniatures, sa Telegrama): `Hull_No_Wheels.stl` i `Turret.stl`. Kupola je spuštena čepom u otvor krova, 7,03 mm ispod svog dna; trup bez točkova stoji 4,004 mm niže od celog trupa (`Hull.stl`), čiji su cilindri točkova uzeti samo da model stoji na tlu, dok ih [glb-wheel-reuse.mjs](../../../../../scripts/glb-wheel-reuse.mjs) ne zameni.

Trup je smanjen [stl-decimate.py](../../../../../scripts/stl-decimate.py) binarnom pretragom po snimcima: 34.614 u izvoru, 17.000 i 14.500 izgledaju isto, a na 13.250 i 12.000 se ulube prednji blatobrani, pa ostaje 14.500. Kupola ide sa 2.152 na 1.076 bez vidljive razlike.

Štampani točkovi (po 5.000 trouglova) zamenjeni su točkom BA-64 ([wheel.glb](wheel.glb), 576 trouglova, isečen iz [modela](../ba-64/model.glb), guma izvan poluprečnika 6,7), iste gume 7,00-16, smanjenim sa 20,94 na 14. Rezervni točak ostaje štampani: srastao je sa zadnjom pločom koja iza njega nema površinu, pa bi manji točak na njegovom mestu ostavio rupu; njegova guma je izdvojena po nagnutoj osi (zadnja ploča je nagnuta 10,5°) između 5,8 i 7,7 od osovine.

Kupola se okreće, a mitraljez diže od −10° do 30°, procena kao kod mitraljeza drugih oklopnih kola, jer izvor ne daje uglove ([glb-turret.py](../../../../../scripts/glb-turret.py)); točkovi se okreću, prednji skreću ([glb-wheels.py](../../../../../scripts/glb-wheels.py)). Boja je *Dunkelgrau*, kao kod [prvog BA-20](../ba-20-2/README.md), gume crne ([paint-vehicles.py](../../../../../scripts/paint-vehicles.py)); zatim senke u uglovima i Draco. Nemački krstovi (vlasnik) su [dodaci](../../../../../data/markings.json) na ravnoj zadnjoj bočnoj ploči, iza vrata i iznad blatobrana, sa obe strane, 7,5 mm (42 cm u stvarnosti).

Ima 17.925 trouglova (od 44.000 u izvoru), materijala 2, bez slike; fajl 151 KB. Napred je −z. U [bazenu vozila](../../../../../data/ww2Vehicles.json) je „BA-20”, a teži model sa ramnom antenom [„BA-20 (2)”](../ba-20-2/README.md); dobija pravu dužinu, 4,31 m, pa je visok 2,2 m.

Skrivene strane i naličja [wheel.glb](wheel.glb) skinuti su [glb-without-backfaces.py](../../../../../scripts/glb-without-backfaces.py) i [glb-without-hidden.py](../../../../../scripts/glb-without-hidden.py), sa 576 na 564 trouglova; delovi koji se pomeraju ostali su celi, a snimci iz osam uglova su isti.
