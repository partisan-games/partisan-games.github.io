# Yakovlev Yak-1

[model.glb](model.glb) je sovjetski lovac Vitrukove grupe i partizanskog 111. lovačkog puka 1944–1945, iz GLB-a `yak1.glb` od 22.135 trouglova. Igra mu daje podatke iz [statistike](../../../../data/modelStatistics.json).

Na 10.003 trouglova sabio ga je [glb-decimate.py](../../../../scripts/glb-decimate.py) sa `--texels 1 --shading 3 --tolerance .01`; krupni snimci kabine i nosa pre i posle izgledaju isto, a sa manje trouglova lomi se staklo kabine. Slike su smanjene na 512 px ([shrink-glb-textures.py](../../../../scripts/shrink-glb-textures.py)) i pretvorene u WebP ([glb-textures-webp.py](../../../../scripts/glb-textures-webp.py)), pa Draco.

Tri lopatice i kapa elise su pod čvorom `Propeller_1`, pa se okreću zajedno. Fajl ima 260 KB. Nos mu je ka +z. U [bazenu aviona](../../../../data/ww2Aircraft.json) ima pravi raspon krila, 10 m.

Skrivene strane i naličja skinuti su [glb-without-backfaces.py](../../../../scripts/glb-without-backfaces.py) i [glb-without-hidden.py](../../../../scripts/glb-without-hidden.py), sa 10.003 na 9.172 trouglova; elise i pokretni delovi ostali su celi, a snimci iz osam uglova su isti.
