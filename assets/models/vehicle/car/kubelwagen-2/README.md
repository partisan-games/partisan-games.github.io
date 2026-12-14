# Kübelwagen s krovom

[model.glb](model.glb) je Kübelwagen sa podignutim krovom, STL za štampu u razmeri 1:100 iz Telegram arhive `1-100_kubelwagen` (`1-100 kubelwagen-closed-1`, 7.894 trougla), lakša izrada istog STL-a od prethodne (9.723 trougla, zamenjena posle poređenja; vlasnik), uz [FBX Kübelwagen](../kubelwagen/), koga fizička vožnja vozi sa pravim točkovima.

Izvor je pre izrade smanjen [stl-decimate.py](../../../../../scripts/stl-decimate.py) binarnom pretragom po snimcima: 7.894, 6.000 i 5.500 izgledaju isto, a na 5.000 i 4.000 se spljošti glavčina rezervnog točka na prednjem poklopcu, pa ostaje 5.500. Gume je isekao rez prstenom ([skript](../../../../../scripts/stl-to-glb.py)), jer izbor trouglova po poluprečniku ostavlja zupce gaznog sloja u boji vozila ili hvata blatobrane:

```
blender -b --factory-startup -P scripts/stl-to-glb.py -- closed-5500.stl model.glb 9999999 --part tyre=ring:-11.2,3.47,2.1,3.6,5.5 --part tyre=ring:13.2,3.47,2.1,3.6,5.5
```

Rez je dodao 1.626 trouglova, a [skrivene strane](../../../../../scripts/glb-without-hidden.py) su skinule 748. Vozilo je u boji *Dunkelgrau* (vlasnik), gume u boji gume, iz [paint-vehicles.py](../../../../../scripts/paint-vehicles.py); rezervni točak je u boji vozila. Bez oznaka; zatim senke u uglovima i Draco.

Ima 6.378 trouglova, materijala 2, bez slike; fajl 52 KB. U [bazenu vozila](../../../../../data/ww2Vehicles.json) je visok 1,676 m, kao FBX Kübelwagen, a u katalogu je u Automobilima.
