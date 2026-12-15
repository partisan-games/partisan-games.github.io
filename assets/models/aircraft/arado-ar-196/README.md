# Arado Ar 196

[model.glb](model.glb) je nemački izviđački hidroavion na plovcima, koji je 1943. leteo nad severnim Jadranom, iz GLB-a `arado_ar-196.glb` od 12.755 trouglova, bez slike. Igra mu daje podatke iz [statistike](../../../../data/modelStatistics.json).

[glb-decimate.py](../../../../scripts/glb-decimate.py) ga je sabio na 3.044 trougla; snimci pre i posle izgledaju isto. Elisu je izdvojio [glb-pieces-apart.py](../../../../scripts/glb-pieces-apart.py) u čvor `Propeller_1`, pa dolaze senke u uglovima ([glb-bake-occlusion.py](../../../../scripts/glb-bake-occlusion.py) sa `--moving=Propeller_1`) i Draco.

Fajl ima 54 KB. Nos mu je ka +z. U [bazenu aviona](../../../../data/ww2Aircraft.json) ima pravi raspon krila, 12,4 m.
