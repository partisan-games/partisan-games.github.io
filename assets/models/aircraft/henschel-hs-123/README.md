# Henschel Hs 123

[model.glb](model.glb) je nemački jurišni dvokrilac Hs 123 A-1, koji je napadao Jugoslaviju u aprilu 1941. Izvor je STL za štampu `Hs_123A1.stl` iz [3d-assets-history](https://github.com/mudroljub/3d-assets-history/tree/main/ww1%20between%20ww2/aircraft). Tamo postoji i grublji `hs_123a.stl`, ali ovaj je izabran jer ima motor, elisu, bombe i zatege. [Skript](../../../../scripts/stl-to-glb.py) ga je napravio sa `12000 Z`. Na 20.000 trouglova se ne vidi razlika.

Dvokraka elisa je posebni čvor `Propeller_1`, da bi igra mogla da je okreće:

```
python -B scripts/glb-pieces-apart.py assets/models/aircraft/henschel-hs-123/model.glb Propeller -1.7,0,2.55:1.7,3.3,3.3
```

Ceo avion je u gornjoj zelenoj boji RLM 71, približno ([paint-vehicles.py](../../../../scripts/paint-vehicles.py)). Odozgo je RLM 71, odozdo RLM 65, a elisa RLM 70; delove mu je dao [glb-aircraft-parts.py](../../../../scripts/glb-aircraft-parts.py). Na bokovima trupa su krstovi ([markings.json](../../../../data/markings.json)). Posle toga dolaze senke u uglovima, izdvajanje elise i Draco.

Ima 11.369 trouglova (od 189.677), bez slike; fajl 140 KB. Nos mu je ka +z. U [bazenu aviona](../../../../data/ww2Aircraft.json) ima pravi raspon krila, 10,5 m. Naoružanje mu je 2 × MG 17 i 4 × SC 50 ([avioni](../../../../pages/avioni.html#avioni)). U katalogu je među avionima.
