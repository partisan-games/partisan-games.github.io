# Kübelwagen s krovom

[model.glb](model.glb) je Kübelwagen sa podignutim krovom, STL za štampu u razmeri 1:100 iz Telegram arhive `1-100_kubelwagen` (`1-100 kubelwagen-closed-1`), drugačiji izgled uz [FBX Kübelwagen](../kubelwagen/), koji je lakši (141 KB) i ostaje i koga fizička vožnja vozi sa pravim točkovima. Otvorena verzija iz iste arhive ima vozača saraslog sa sedištem, pa nije uzeta. [Skript](../../../../../scripts/stl-to-glb.py) je iz modela isekao gume oko osovina nađenih po donjoj polovini obrisa točka:

```
blender -b --factory-startup -P scripts/stl-to-glb.py -- closed.stl model.glb 9000 --part tyre=ring:-11.2,3.47,2.1,3.6,5.5 --part tyre=ring:13.2,3.47,2.1,3.6,5.5
```

Na 6.000 trouglova gume postaju uglaste, a na 4.000 se mrve rezervni točak i blatobrani. [Skrivene strane](../../../../../scripts/glb-without-hidden.py) su skinule 686 trouglova. Vozilo je u boji *Dunkelgrau* (vlasnik), gume u boji gume, iz [paint-vehicles.py](../../../../../scripts/paint-vehicles.py); rezervni točak leži koso na prednjem poklopcu, gde ga rez prstenom ne hvata, pa je u boji vozila. Bez oznaka, kao i FBX Kübelwagen; zatim senke u uglovima i Draco.

Ima 9.723 trougla (od 31.578), materijala 2, bez slike; fajl 94 KB. U [bazenu vozila](../../../../../data/ww2Vehicles.json) je visok 1,676 m, kao FBX Kübelwagen, a u katalogu je u Automobilima.
