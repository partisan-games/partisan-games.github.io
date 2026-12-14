# Kettenkrad

[model.glb](model.glb) je nemački motocikl na gusenicama Sd.Kfz. 2 Kettenkrad, iz Telegram arhive `RKX Miniatures Fallschirmjager Kettenkrad` (`Kettenkrad_combined_.obj`, 568.940 trouglova, bez vozača). To je isti model kao prethodni (17.999 trouglova, zamenjen posle poređenja; vlasnik), ali iz detaljnijeg izvora, pa podnosi jače sabijanje.

Izvor je pre izrade smanjen [stl-decimate.py](../../../../scripts/stl-decimate.py) binarnom pretragom po snimcima: 12.000 izgleda kao prethodni model, na 10.500 se na prednjem kraju gusenice javljaju šiljci, a na 9.000 i 7.000 papuče gusenica postaju zupci, pa ostaje 12.000. Posle smanjenja podeljen je po odvojenim komadima: telo je najveći komad, gusenice sa točkovima svi ostali komadi bar 5,5 od sredine po širini, a guma prednjeg točka trouglovi tela do 1,6 od sredine i između 4,8 i 7,05 od osovine (x −21,9, z 6,9). [Skript](../../../../scripts/stl-to-glb.py) ga je napravio od tri fajla (`hull.stl;track.stl#track;tyre.stl#tyre`, `9999999 Z`), a [skrivene strane](../../../../scripts/glb-without-hidden.py) su skinule 2.080 trouglova.

Telo je *Dunkelgrau*, gusenice sa točkovima čelične, a guma prednjeg točka gumena ([paint-vehicles.py](../../../../scripts/paint-vehicles.py)); zatim senke u uglovima i Draco.

Ima 9.920 trouglova, materijala 3, bez slike; fajl 102 KB. Napred, gde je točak motocikla, je −x. U [bazenu vozila](../../../../data/ww2Vehicles.json) dobija pravu dužinu, 3 m. U katalogu je među automobilima.
