# Panther A

[model.glb](model.glb) je Panther Ausf. A, STL za štampu u razmeri 1:100 iz Telegram arhive `1-100_panther` (`1-100 Panther A-1` i `1-100 Panther-A-turret-1`, bez Schürzen), lakša mogućnost uz teški [FBX Panther](../panther-a/) (vlasnik), koji ostaje. Kupola stoji uspravno, pa je [skript](../../../../scripts/stl-to-glb.py) samo spušta čepom u rupu na krovu, nađenu zracima odozgo; gusenice i točkovi su isečeni kutijom ispod kosih bočnih ploča:

```
blender -b --factory-startup -P scripts/stl-to-glb.py -- "hull.stl;turret.stl@4.6,11.6,21.475" model.glb 14000 --part track=box:-15.9,0,-45.6:-9.6,11.8,26.5 --part track=box:9.6,0,-45.6:15.9,11.8,26.5
```

Na 10.000 trouglova točkovi postaju uglasti i komandirska kupola se mrvi. [Skrivene strane](../../../../scripts/glb-without-hidden.py) su skinule 298 trouglova. Trup je u boji *Dunkelgrau* (vlasnik), gusenice i točkovi u boji `TRACK`, iz [paint-vehicles.py](../../../../scripts/paint-vehicles.py); krstovi su na sredini kosih bokova kupole ([glb-decals.py](../../../../scripts/glb-decals.py)), pa senke u uglovima i Draco.

Ima 14.053 trougla (od 98.694, sa krstovima), materijala 3, bez slike; fajl 167 KB. U [bazenu vozila](../../../../data/ww2Vehicles.json) je visok 2,99 m, kao FBX Panther; kao i on, nije u katalogu ([outOfWar](../../../../catalog/outOfWar.js)).
