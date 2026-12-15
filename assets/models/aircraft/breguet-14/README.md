# Breguet 14

[model.glb](model.glb) je francuski dvokrilac Breguet 14 iz STL-a `Breguet_14.stl`, sklopljenog sa zategama. Breguet 14 nije leteo u ovom ratu, ali liči na Breguet 19 Kraljevine i NDH, kojim je Rudi Čajavec 1942. preleteo partizanima, a za koji nemamo model; zato ga zamenjuje u igri i ima njegove podatke iz [statistike](../../../../data/modelStatistics.json) (vlasnik).

[stl-decimate.py](../../../../scripts/stl-decimate.py) ga je sabio sa 20.033 na 10.000 trouglova; krupni snimci kabine izgledaju kao izvor, a na 7.000 se ivice kabine lome. Izvor ima prazne bočne prozore iza kabine, koje igra crta kao rupe kroz trup, pa ih zatvara [stl-fill-holes.py](../../../../scripts/stl-fill-holes.py) sa `-7,-9.5,28.5:-4.8,1.5,35.5 4.8,-9.5,28.5:7,1.5,35.5`. [Skript](../../../../scripts/stl-to-glb.py) ga je pretvorio sa `999999 Z`. Elisa je čvor `Propeller_1`:

```
python -B scripts/glb-pieces-apart.py assets/models/aircraft/breguet-14/model.glb Propeller -5,4,63.5:5,53,68.5
```

Gornju i donju stranu je razdvojio [glb-aircraft-parts.py](../../../../scripts/glb-aircraft-parts.py). Boja je približna, jer je izvor ne daje: zelena kao Potez 25 odozgo, francuska plavosiva odozdo, crna elisa ([paint-vehicles.py](../../../../scripts/paint-vehicles.py)). Oznake NDH i partizana su na krilima i trupu ([markings.json](../../../../data/markings.json)). Posle toga dolaze senke u uglovima i Draco.

Ima 9.760 trouglova, bez slike; fajl 93 KB. Nos mu je ka +z. U [bazenu aviona](../../../../data/ww2Aircraft.json) ima raspon Breguet 14, 14,36 m.
