# Henschel Hs 123

[model.glb](model.glb) je nemački jurišni dvokrilac Hs 123 A-1, koji je napadao Jugoslaviju u aprilu 1941. Izvor je STL za štampu `Hs_123A1.stl` iz [3d-assets-history](https://github.com/mudroljub/3d-assets-history/tree/main/ww1%20between%20ww2/aircraft). Tamo postoji i grublji `hs_123a.stl`, ali ovaj je izabran jer ima motor, elisu, bombe i zatege. [stl-decimate.py](../../../../scripts/stl-decimate.py) ga je sabio sa 189.677 na 16.000 trouglova, a [skript](../../../../scripts/stl-to-glb.py) pretvorio sa `999999 Z --smooth 60`: ispupčenja na haubi motora pri 30° izgledaju kao piramide, a sa 60° su obla kao u izvoru.

Elisa je čvor `Propeller_1`. U izvoru stoji 14° iskošeno prema osi motora, a posle sabijanja donji krak ima više trouglova od gornjeg, pa bi se u igri klatila. Zato je ispravljena i ponovo sastavljena od donjeg kraka, okrenutog oko ose glavčine; sitni delovi motora iza glavčine nisu uzeti:

```
python -B scripts/glb-pieces-apart.py assets/models/aircraft/henschel-hs-123/model.glb Propeller -0.1,0,2.58:0.1,3.3,3.3
blender -b --factory-startup -P scripts/glb-propeller-from-blade.py -- assets/models/aircraft/henschel-hs-123/model.glb Propeller 0,1.62,2.84 2 180 --behind 2.72
```

Ceo avion je u gornjoj zelenoj boji RLM 71, približno ([paint-vehicles.py](../../../../scripts/paint-vehicles.py)). Odozgo je RLM 71, odozdo RLM 65, a elisa RLM 70; delove mu je dao [glb-aircraft-parts.py](../../../../scripts/glb-aircraft-parts.py). Na bokovima trupa su krstovi ([markings.json](../../../../data/markings.json)). Posle toga dolaze senke u uglovima i Draco.

Ima 15.891 trougao, bez slike; fajl 158 KB. Nos mu je ka +z. U [bazenu aviona](../../../../data/ww2Aircraft.json) ima pravi raspon krila, 10,5 m. Naoružanje mu je 2 × MG 17 i 4 × SC 50 ([avioni](../../../../pages/avioni.html#avioni)). U katalogu je među avionima.

Skrivene strane i naličja skinuti su [glb-without-backfaces.py](../../../../scripts/glb-without-backfaces.py) i [glb-without-hidden.py](../../../../scripts/glb-without-hidden.py), sa 15.891 na 13.335 trouglova; elise i pokretni delovi ostali su celi, a snimci iz osam uglova su isti.
