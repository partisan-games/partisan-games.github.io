# Sd.Kfz. 232 (8-Rad)

[model.glb](model.glb) je nemački osmotočkaš Sd.Kfz. 232, sa topom od 2 cm i ramnom antenom. Izvor su delovi za štampu iz [3d-assets-history](https://github.com/mudroljub/3d-assets-history/tree/main/ww2/armored%20cars/German%20armored%20cars) (`sdkfz232 Pusher-rad`: `sdkfz_232_hull_radio`, `sdkfz_232_radio`, `sdkfz_232_turret`, `sdkfz_232_wheel`). Svi delovi stoje u koordinatama sklopa. Točak postoji samo jednom, prednji desni, pa ga [skript](../../../../../scripts/stl-to-glb.py) postavlja osam puta: na osovine na x −17,1, −4,1, 10,5 i 23,5, i okrenutog za 180° na drugu stranu. Model je ranije bio u projektu kao šestotočkaš, jer prednjoj grupi nije dodat drugi točak; trup je osmotočkaša.

Točak je pre toga podeljen na gumu i felnu: trouglovi dalje od 2,58 od osovine idu u `sdkfz_232_wheel_tyre.stl`, ostali u `sdkfz_232_wheel_hub.stl`. Tako je crna samo guma (vlasnik):

```
W=sdkfz_232_wheel; S="sdkfz_232_hull_radio.stl;sdkfz_232_radio.stl;sdkfz_232_turret.stl"
for o in "" "@13,0,0" "@27.6,0,0" "@40.6,0,0" "@-34.2,0,21.35,0,180,0" "@-21.2,0,21.35,0,180,0" "@-6.6,0,21.35,0,180,0" "@6.4,0,21.35,0,180,0"; do S="$S;${W}_hub.stl$o;${W}_tyre.stl$o#tyre"; done
```

Model je napravljen ceo, sa `999999 Y` i delovima `--part gun=pick:-23.2,19.3,-1.3:-14,20.45,-.1:1.3 --part gun=pick:-18.6,19.4,2.4:-14,20.2,3.2:1.3`, top i mitraljez, izabranim umesto isečenim, jer rez briše kupolu sa antenom. [glb-decimate.py](../../../../../scripts/glb-decimate.py) ga je smanjio binarnom pretragom sa `--keep 600 --texels 1 --shading 3 --tolerance .03`: 41.832 i 36.603 izgledaju isto, a na 35.296, 33.989, 31.374 i 20.916 nestaje reza poklopca na zadnjem blatobranu, pa ostaje 36.603. Trup je *Dunkelgrau*, gume crne, felne u boji trupa, a top i mitraljez crni ([paint-vehicles.py](../../../../../scripts/paint-vehicles.py)). Krstovi stoje na bokovima, napred ([markings.json](../../../../../data/markings.json)). Posle toga dolaze senke u uglovima i Draco.

Ima 31.666 trouglova (od 83.664, sa krstovima), materijala 4, bez slike; fajl 270 KB. Gume su sabijene posebno (`--materials tyre`), binarnom pretragom sa 13.538: 10.152 i 8.460 izgledaju isto, na 6.768 se šara gume zaglađuje, a 7.614 i 7.192 na slici izgledaju isto, ali im odstupanje senčenja skače kao na 6.768; ostaje 8.460. Napred je −x. U [bazenu vozila](../../../../../data/ww2Vehicles.json) dobija pravu dužinu, 5,9 m, pa je sa antenom visok 3,06 m. Ispaljuje granatu od 20 mm. U katalogu je među oklopnim vozilima.

Točkovi (guma i felna u boji trupa, 1546 trouglova po točku) su čvorovi `wheel-*` ([skript](../../../../../scripts/glb-wheels.py), točak se bira po obliku, jer je felna srasla sa trupom) i kotrljaju se; upravljaju dve prednje osovine, kao kod Sd.Kfz. 233 i 234, a pravi automobil je upravljao sa svih osam točkova ([izvor](https://en.wikipedia.org/wiki/Sd.Kfz._231_(8-Rad))), ali [wheelMotion](../../../../../core3d/actor/derived/wheelMotion.js) upravlja samo osovinama ispred nepokretnih. Broj trouglova je isti.

Skrivene strane i naličja [model.glb](model.glb) skinuti su [glb-without-backfaces.py](../../../../../scripts/glb-without-backfaces.py) i [glb-without-hidden.py](../../../../../scripts/glb-without-hidden.py), sa 31.301 na 30.452 trouglova; delovi koji se pomeraju ostali su celi, a snimci iz osam uglova su isti.
