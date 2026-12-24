# Radnik

[model.fbx](model.fbx) je smanjen [skriptom](../../../../../scripts/fbx-decimate.py), sa celom glavom; manje se ne sme (vlasnik), jer se kvare lice i cipela.

Podaci FBX-a su dodatno pročišćeni skriptama `fbx-prune.py` i `fbx-lighten.py`: 1.336.451 → 626.274 B. Broj trouglova ostaje 9.921. Poređenje kroz `fbx-compare.mjs` potvrđuje geometriju, UV, normale, težine i položaje kostiju u tolerancijama postojećeg alata.
