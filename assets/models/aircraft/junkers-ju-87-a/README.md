# Junkers Ju 87 A

[model.glb](model.glb) je Ju 87 A iz STL-a za štampu `200-junkers-ju87a.stl` (razmera 1:200, jedan komad). Ju 87 A nije leteo kod nas, ali liči na Ju 87 B iz Aprilskog rata, pa ga zamenjuje u igri (vlasnik); zato ima podatke i naoružanje Ju 87 iz [statistike](../../../../data/modelStatistics.json).

[stl-decimate.py](../../../../scripts/stl-decimate.py) ga je sabio sa 105.532 na 8.000 trouglova; na 5.000 se raspadaju okviri kabine. [Skript](../../../../scripts/stl-to-glb.py) ga je pretvorio sa `999999 Z`. Gornju i donju stranu i staklo kabine razdvojio je [glb-aircraft-parts.py](../../../../scripts/glb-aircraft-parts.py) sa `--glass=-2.2,14.6,-1:2.2,17.6,13.5`; okviri kabine su u boji stakla. Boje su RLM 71 odozgo i RLM 65 odozdo ([paint-vehicles.py](../../../../scripts/paint-vehicles.py)), a krstovi i crvene zvezde na krilima i trupu su u [markings.json](../../../../data/markings.json). Posle toga dolaze senke u uglovima i Draco.

Štampani model nema lopatice, pa elisu crta igra (`drawnPropeller`, tri lopatice, 3,3 m). Ima 8.000 trouglova, bez slike; fajl 73 KB. Nos mu je ka +z. U [bazenu aviona](../../../../data/ww2Aircraft.json) ima raspon Ju 87 A, 13,8 m.
