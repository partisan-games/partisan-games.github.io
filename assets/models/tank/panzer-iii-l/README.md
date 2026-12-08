# Panzer III Ausf. L

[model.glb](model.glb) je STL za štampu (trup i kupola Ausf. L) iz arhive sa Telegrama. Kupola je postavljena na @5.87,8.2,14, top izdvojen pre izrade (`gun.stl#gun`, kupola z>31,5), a gusenica u `hullT.stl#track` bez bočnog otvora. Napravljen [skriptom](../../../../scripts/stl-to-glb.py), pa smanjen [skriptom](../../../../scripts/glb-decimate.py) sa `--texels 1 --shading 3 --tolerance .02` i `--keep` koji čuva top, bez Draca i senki.

Binarna pretraga od 76.776: 38.388 dobro, 19.194 loše, 28.791 dobro, 23.993 loše, 26.392 dobro, 25.192 dobro. Ima 24.695 trouglova, 1234 KB, materijali paint, track, gun. Visina 2,5 m ([Wikipedia](https://en.wikipedia.org/wiki/Panzer_III)). U Jugoslaviji: Aprilski rat i Armijska grupa E 1944 (vidi [TENKOVI](../../../../docs/TENKOVI.md)).
