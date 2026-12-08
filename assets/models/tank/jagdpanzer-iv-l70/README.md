# Jagdpanzer IV/70

[model.glb](model.glb) je STL za štampu `L70-late-openidler-1` iz arhive sa Telegrama. Napravljen [skriptom](../../../../scripts/stl-to-glb.py), pa smanjen [skriptom](../../../../scripts/glb-decimate.py) sa `--texels 1 --shading 3 --tolerance .02` i `--keep` koji čuva top, bez Draca i senki.

Binarna pretraga od 54.778: 27.389 loše, 41.084 dobro, 34.236 dobro, 30.812 dobro, 29.100 loše. Ima 22.481 trougao, 185 KB, materijali paint, track, gun. Gusenice su sabijene posebno (`--materials track`), binarnom pretragom sa 16.152: 8.076 izgleda isto, na 4.038, 6.057 i 7.066 zupci gusenice nestaju; ostaje 8.076. Visina 1,85 m ([Wikipedia](https://en.wikipedia.org/wiki/Jagdpanzer_IV)). Blizu Jugoslavije: Mađarska 1945 (vidi [TENKOVI](../../../../docs/TENKOVI.md)).
