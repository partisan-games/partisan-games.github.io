# Focke-Wulf Fw 189 Uhu

[model.glb](model.glb) je nemački dvotrupni izviđač Fw 189 iz STL-a za štampu u razmeri 1:200 iz paketa „Battle planes of WWII, Vol. 1” (203.312 trouglova, jedan komad, bez lopatica elisa). Nemačka eskadrila u Zagrebu imala ih je šest ([ghostbombers.com](https://ghostbombers.com/miscellany/zbv1.html)). [Smanjen je](../../../../scripts/stl-decimate.py) na 25.000 trouglova, prema snimcima izbliza: ispod toga se lome okviri ostakljene kabine. [Skript](../../../../scripts/stl-to-glb.py) ga je napravio sa `25000 Z`; nos mu je ka +z.

Dvokrake elise `Propeller_1` i `Propeller_2` su po jedna lopatica trokrake elise odbačenog He 111 iz istog paketa, ponovljena za pola kruga. Delove mu je dao [glb-aircraft-parts.py](../../../../scripts/glb-aircraft-parts.py) (ostakljena gondola u kutiji `-3.5,5.6,2:3.5,11.5,29.5`), boje RLM 71 odozgo, RLM 65 odozdo i RLM 70 na elisama [paint-vehicles.py](../../../../scripts/paint-vehicles.py), krstove na krilima [markings.json](../../../../data/markings.json), a senke u uglovima [glb-bake-occlusion.py](../../../../scripts/glb-bake-occlusion.py).

Ima 25.092 trougla, bez slike; fajl 188 KB. U [bazenu aviona](../../../../data/ww2Aircraft.json) ima pravi raspon krila, 18,4 m, i dva MG 17 u korenu krila.
