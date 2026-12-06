# Oklopni vagon

[model.glb](model.glb) je vagon nemačkog oklopnog voza sa kupolom Panzera IV i protivavionskom kupolom Ostwind sa topom 3,7 cm, STL za štampu u razmeri 1:72 iz [3d-assets-history](https://github.com/mudroljub/3d-assets-history/tree/main/ww2/armored%20trains/1_72_BP_45_Artillery_AA_command_cars) (Skyfox3Ddesigns, „BP 45”). [Skript](../../../../../scripts/stl-to-glb.py) spaja `Lower_hull`, `AT_AA_gun_upper_hull`, `Pz.IV_H_turret_with_Shurzen`, `75mm_L_48_gun`, `Ostwind_turret` i `37mm_Falk_43`, koji stoje u koordinatama sklopa, i dva puta `Bogie`, pomereno za `@0,0,-664.5` i `@0,0,-538` pod osovine donjeg trupa; sa `13000`, pa je sabijen Dracom. Na 10.000 trouglova po bokovima se vide pruge.

Ima 12.998 trouglova (od 50.508), jedan materijal, bez slike; fajl 58 KB. U [Train](../../../../../core3d/actor/derived/Train.js) je u razmeri 0,072. U katalogu: Vozovi.
