# Panzer III Ausf. N

[model.glb](model.glb) je STL za štampu (trup `pz-iii-m 1` i kupola Ausf. N) iz arhive sa Telegrama. Kupola je na @5.75,8.2,16.5, top izdvojen pre izrade (z.min>31, |x−9,6|<1,4). Napravljen [skriptom](../../../../scripts/stl-to-glb.py), pa smanjen [skriptom](../../../../scripts/glb-decimate.py) sa `--texels 1 --shading 3 --tolerance .02` i `--keep` koji čuva top, bez Draca i senki.

Binarna pretraga od 78.228: 39.114 dobro, 19.557 loše, 29.336 dobro, 24.446 loše, 26.891 loše, 28.113 loše. Ima 23.031 trougao, 195 KB, materijali paint, track, gun. Gusenice su sabijene posebno (`--materials track`), binarnom pretragom sa 14.168: 10.626, 8.855 i 8.411 izgledaju isto, na 7.084 i 7.969 se gusenica i pogonski točak zaglađuju; ostaje 8.411. Visina 2,5 m ([Wikipedia](https://en.wikipedia.org/wiki/Panzer_III)). U Jugoslaviji: kao Ausf. L (vidi [enciklopedija](../../../../pages/enciklopedija.html#tenkovi)).

Gusenice ostaju originalne, bez [trake](../../../../docs/OBRADA-3D.md#delovi-koje-igra-okreće), jer traka ne prati ovu gusenicu (vlasnik: ne mora).
