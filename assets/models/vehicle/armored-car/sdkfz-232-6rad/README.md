# Sd.Kfz. 232 (6-Rad)

[model.glb](model.glb) je nemački šestotočkaš Sd.Kfz. 232 iz 1932, sa topom od 2 cm i ramnom antenom. Izvor su delovi za štampu iz [3d-assets-history](https://github.com/mudroljub/3d-assets-history/tree/main/ww2/armored%20cars/German%20armored%20cars) (`sdkfz232 Pusher-rad`: `sdkfz_232_hull_radio`, `sdkfz_232_radio`, `sdkfz_232_turret`, `sdkfz_232_wheel`). Svi delovi stoje u koordinatama sklopa. Točak postoji samo jednom, prednji desni. [Skript](../../../../../scripts/stl-to-glb.py) ga zato postavlja šest puta: na prednju osovinu, na zadnje osovine na x 10,5 i 23,5, i okrenutog za 180° na drugu stranu:

Točak je pre toga podeljen na gumu i felnu: trouglovi dalje od 2,58 od osovine, gde se obod felne spušta u bočnu stranu gume, idu u `sdkfz_232_wheel_tyre.stl`, ostali u `sdkfz_232_wheel_hub.stl`. Tako je crna samo guma (vlasnik):

```
W=sdkfz_232_wheel; S=""
for o in "" "@27.6,0,0" "@40.6,0,0" "@-34.2,0,21.35,0,180,0" "@-6.6,0,21.35,0,180,0" "@6.4,0,21.35,0,180,0"; do S="$S;${W}_hub.stl$o;${W}_tyre.stl$o#tyre"; done
```

Model je napravljen sa `20000 Y` i delovima `--part gun=pick:-23.2,19.3,-1.3:-14,20.45,-.1:1.3 --part gun=pick:-18.6,19.4,2.4:-14,20.2,3.2:1.3`, top i mitraljez, izabranim umesto isečenim, jer rez briše kupolu sa antenom; na 12.000 trouglova se gube poklopci i lome se ploče trupa, a decimacija do 9.800 i 15.000 briše letve rešetke hladnjaka, pa ostaje 20.000. Trup je *Dunkelgrau*, gume crne, felne u boji trupa, a top i mitraljez crni ([paint-vehicles.py](../../../../../scripts/paint-vehicles.py)). Krstovi stoje na bokovima, napred ([glb-decals.py](../../../../../scripts/glb-decals.py)). Posle toga dolaze senke u uglovima i Draco.

Ima 20.144 trougla (od 71.488, sa krstovima), bez slike; fajl 224 KB. Napred je −x. U [bazenu vozila](../../../../../core3d/actor/derived/ww2Vehicles.js) dobija pravu dužinu, 5,57 m, pa je sa antenom visok 2,89 m. Ispaljuje granatu od 20 mm. U katalogu je među oklopnim vozilima.
