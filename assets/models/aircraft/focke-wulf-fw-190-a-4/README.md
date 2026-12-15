# Focke-Wulf Fw 190 A-4

[model.glb](model.glb) je Fw 190 A-4 iz STL-a za štampu „Battle planes of WWII” (razmera 1:200, jedan komad, sa uvučenim stajnim trapom). Igra mu daje podatke i naoružanje Fw 190 iz [statistike](../../../../data/modelStatistics.json).

[stl-decimate.py](../../../../scripts/stl-decimate.py) ga je sabio sa 99.028 na 3.000 trouglova; na 2.500 se kvari kabina. [Skript](../../../../scripts/stl-to-glb.py) ga je pretvorio sa `999999 Z`. Gornju i donju stranu i staklo kabine razdvojio je [glb-aircraft-parts.py](../../../../scripts/glb-aircraft-parts.py) sa `--glass=-1.6,6.6,-0.5:1.6,9.2,8`. Boje su RLM 71 odozgo i RLM 65 odozdo ([paint-vehicles.py](../../../../scripts/paint-vehicles.py)), a krstovi na krilima i trupu su u [markings.json](../../../../data/markings.json). Posle toga dolaze senke u uglovima i Draco.

Štampani model nema lopatice, pa elisu crta igra (`drawnPropeller`, tri lopatice, 3,3 m). Ima 3.000 trouglova, bez slike; fajl 32 KB. Nos mu je ka +z. U [bazenu aviona](../../../../data/ww2Aircraft.json) ima raspon Fw 190 A, 10,51 m.
