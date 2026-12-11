# Panzer III Ausf. L

[model.glb](model.glb) je STL za štampu (trup i kupola Ausf. L) iz arhive sa Telegrama. Kupola je postavljena na @5.87,8.2,14, top izdvojen pre izrade (`gun.stl#gun`, kupola z>31,5), a gusenica u `hullT.stl#track` bez bočnog otvora. Napravljen [skriptom](../../../../scripts/stl-to-glb.py), pa smanjen [skriptom](../../../../scripts/glb-decimate.py) sa `--texels 1 --shading 3 --tolerance .02` i `--keep` koji čuva top, bez Draca i senki.

Binarna pretraga od 76.776: 38.388 dobro, 19.194 loše, 28.791 dobro, 23.993 loše, 26.392 dobro, 25.192 dobro. Ima 20.825 trouglova, 178 KB, materijali paint, track, gun. Gusenice su sabijene posebno (`--materials track`), binarnom pretragom sa 12.384: 9.288 i 8.514 izgledaju isto, na 6.192 se gusenica i pogonski točak zaglađuju, a 7.740 i 8.126 skaču na isto odstupanje oblika (1,2 %) kao 6.192; ostaje 8.514. Visina 2,5 m ([Wikipedia](https://en.wikipedia.org/wiki/Panzer_III)). U Jugoslaviji: Aprilski rat i Armijska grupa E 1944 (vidi [enciklopedija](../../../../pages/enciklopedija.html#tenkovi)).

Gusenice ostaju originalne, bez [trake](../../../../docs/OBRADA-3D.md#delovi-koje-igra-okreće), jer traka ne prati ovu gusenicu (vlasnik: ne mora).
