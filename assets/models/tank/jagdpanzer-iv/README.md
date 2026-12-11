# Jagdpanzer IV (L/48)

[model.glb](model.glb) je STL za štampu `jagdpz-iv-openidler-1` iz arhive sa Telegrama. Napravljen [skriptom](../../../../scripts/stl-to-glb.py), pa smanjen [skriptom](../../../../scripts/glb-decimate.py) sa `--texels 1 --shading 3 --tolerance .02` i `--keep` koji čuva top, bez Draca i senki.

Binarna pretraga od 51.890: 25.945 loše (ivice maske topa), 12.973 loše, 19.459 loše, 22.702 loše, 38.918 dobro, 32.432 dobro, 29.188 loše, 30.810 dobro. Ima 20.550 trouglova, 171 KB, materijali paint, track, gun. Gusenice su sabijene posebno (`--materials track`), binarnom pretragom sa 17.339: 8.670, 7.586 i 7.315 izgledaju isto, na 4.335, 6.502 i 7.044 zupci gusenice nestaju; ostaje 7.315. Visina 1,85 m ([Wikipedia](https://en.wikipedia.org/wiki/Jagdpanzer_IV)). Blizu Jugoslavije: 4. SS policijska divizija u Mađarskoj (vidi [enciklopedija](../../../../pages/enciklopedija.html#tenkovi)).
