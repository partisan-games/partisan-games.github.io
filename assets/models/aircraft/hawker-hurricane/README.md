# Hawker Hurricane

[model.glb](model.glb) je britanski lovac, koji su imali Kraljevina 1941. i partizanske eskadrile 1944–1945, iz GLB-a `hurricane.glb` od 32.087 trouglova. Igra mu daje podatke iz [statistike](../../../../data/modelStatistics.json).

Na 14.656 trouglova sabio ga je [glb-decimate.py](../../../../scripts/glb-decimate.py) sa `--texels 1 --shading 3 --tolerance .01`; krupni snimci kabine i nosa pre i posle izgledaju isto, a sa manje trouglova lomi se staklo kabine. Slike su smanjene na 512 px ([shrink-glb-textures.py](../../../../scripts/shrink-glb-textures.py)) i pretvorene u WebP ([glb-textures-webp.py](../../../../scripts/glb-textures-webp.py)), pa Draco.

Izvor je imao elisu kao prozirni disk; disk je izbačen, kapa elise je `Propeller_1`, a lopatice crta igra (`drawnPropeller`, tri lopatice, 3,4 m). Fajl ima 301 KB. Nos mu je ka +z. U [bazenu aviona](../../../../data/ww2Aircraft.json) ima pravi raspon krila, 12,19 m.
