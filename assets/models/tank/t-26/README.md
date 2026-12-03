# T-26

[model.glb](model.glb) je vlasnikov `t-26_soviet_tank.glb` (3. 12. 2026). Sovjetski laki tenk iz 1933. Nije bio na jugoslovenskom ratištu, ali ga vlasnik zadržava u projektu. Senke su naslikane u slici, pa materijal ne prima svetlo scene (`KHR_materials_unlit`). Izmišljeni delovi, tri šiljka na prednjem kraju i mlazni nastavak na zadnjoj palubi, skinuti su [skriptom](../../../../scripts/glb-without-pieces.py):

```
python -B scripts/glb-without-pieces.py assets/models/tank/t-26/model.glb 1.6,-0.8,-0.8:2.7,-0.5,0.8 -1.95,-0.25,-0.4:-1.05,0.55,0.4
```

Crvene pruge u slici prebojene su u zaštitnu zelenu 4BO iste svetline, osim zvezde na kupoli ([paint-vehicles.py](../../../../scripts/paint-vehicles.py)).

Ima 2492 trougla, materijala 1, slika 1; fajl 0,51 MB. U katalogu je zasebna stavka „T-26” iz [bazena](../../../../core3d/actor/derived/ww2Vehicles.js), a nije u nivoima. Autor [Jorma Rysky](https://sketchfab.com/Rysky), [izvorna stranica](https://sketchfab.com/3d-models/t-26-soviet-tank-83a73cfe272747bfbb6447f3fbd9b76d).
