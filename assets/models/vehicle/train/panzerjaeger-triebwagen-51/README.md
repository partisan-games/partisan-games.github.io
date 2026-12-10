# Panzerjäger-Triebwagen 51

[model.glb](model.glb) je nemačka oklopna motorna kola iz 1944, sa po jednom kupolom Panzera IV H na svakom kraju, STL za štampu u razmeri 1:72 iz [3d-assets-history](https://github.com/mudroljub/3d-assets-history/tree/main/ww2/armored%20trains/Panzerj%C3%A4ger%20triebwagen%2051) (Skyfox3Ddesigns). Delovi stoje u koordinatama sklopa, a izvor daje samo jedno postolje, jednu kupolu i jedan top; drugi su postavljeni okretanjem za 180° oko uspravne ose kroz sredinu trupa. Poklopac kupole stoji odvojeno za štampu i nije uzet:

```
blender -b --factory-startup -P scripts/stl-to-glb.py -- "Lower_hull.stl;Upper_hull.stl;Bogie.stl#steel;Bogie.stl@789,0,-1556.5,0,180,0#steel;Pz.IV_H_turret_with_Shurzen.stl;Pz.IV_H_turret_with_Shurzen.stl@789,0,-1556.5,0,180,0;75mm_L_48_gun.stl;75mm_L_48_gun.stl@789,0,-1556.5,0,180,0" model.glb 20000
```

Na 15.000 trouglova kupole postaju uglaste, a na 10.000 blede vrata i javljaju se pruge senčenja. [Skrivene strane](../../../../../scripts/glb-without-hidden.py) su skinule 1.972 trougla. Trup je u boji *Dunkelgrau* (vlasnik), postolja u čeliku, iz [paint-vehicles.py](../../../../../scripts/paint-vehicles.py); krstovi su na kosim bokovima, između vrata ([glb-decals.py](../../../../../scripts/glb-decals.py)), pa senke u uglovima i Draco.

Ima 18.028 trouglova (od 62.082, sa krstovima), materijala 3, bez slike; fajl 151 KB. U [Train](../../../../../core3d/actor/derived/Train.js) je u razmeri 1:72 (`scale: .072`). U katalogu: Vozovi, Oklopni vozovi.

Vrata, poklopci i blokovi za osmatranje na bokovima su u materijalu `shade`, nijansu tamnije sivom od trupa (vlasnik, 2026-12-08).

Obe kupole (`turret`, `turret-2`) i njihove cevi (`gun`, `gun-2`, sa `muzzle` na kraju cevi) isečene su skriptom [glb-turret.py](../../../../../scripts/glb-turret.py); u katalogu se okreću strelicama, a topovi pucaju iz usta cevi u pravcu kupole i cevi.
