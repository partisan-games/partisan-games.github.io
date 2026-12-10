# Sovjetski oklopni vagon

[model.glb](model.glb) je sovjetski vagon oklopnog voza sa dve topovske kupole, STL `soviet-armoured-train-wagon-with-guns.stl` iz [3d-assets-history](https://github.com/mudroljub/3d-assets-history/tree/main/ww2/armored%20trains), izvezen iz Blendera, uspravno po z. Tačan tip nije poznat; uvezen je na vlasnikov zahtev. Postolja sa točkovima su izdvojena izborom trouglova (`pick`), jer rez kutijom na ovom STL-u obojio ceo trup:

```
blender -b --factory-startup -P scripts/stl-to-glb.py -- wagon.stl model.glb 30000 Z --part steel=pick:-0.7,0,-2.3:0.7,0.27,-0.85:5 --part steel=pick:-0.7,0,0.85:0.7,0.27,2.3:5
```

Na 22.000 trouglova blede zakivci, a na 15.000 nestaju zajedno sa ivicama puškarnica. [Skrivene strane](../../../../../scripts/glb-without-hidden.py) su skinule 7.516 trouglova. Trup je u boji 4BO, postolja u čeliku, iz [paint-vehicles.py](../../../../../scripts/paint-vehicles.py); crvena zvezda je na svakom boku ispred vrata ([glb-decals.py](../../../../../scripts/glb-decals.py)), pa senke u uglovima i Draco.

Ima 22.287 trouglova (od 320.163, sa zvezdama), materijala 4, bez slike; fajl 281 KB. Jedinice STL-a nisu poznate, pa je u [Train](../../../../../core3d/actor/derived/Train.js) uvećan 2,6 puta, tako da mu točkovi stoje na razmaku sovjetskog koloseka od 1,52 m; dug je oko 12,3 m. U katalogu: Vozovi, Oklopni vozovi.

Unutrašnje strane puškarnica na bokovima su nijansu tamnije zelene (vlasnik: suptilno), izdvojene u materijal `shade` po dubini iza bočne ploče.

Obe kupole (`turret`, `turret-2`) i njihove cevi (`gun`, `gun-2`, sa `muzzle` na kraju cevi) isečene su skriptom [glb-turret.py](../../../../../scripts/glb-turret.py); u katalogu se okreću strelicama, a topovi pucaju iz usta cevi u pravcu kupole i cevi.
