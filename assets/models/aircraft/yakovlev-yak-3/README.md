# Yakovlev Yak-3

[model.glb](model.glb) je sovjetski lovac koji je 1944–1945 leteo nad Jugoslavijom i krajem rata stigao partizanima, iz GLB-a `yak3.glb` od 26.647 trouglova. Igra mu daje podatke iz [statistike](../../../../data/modelStatistics.json).

Na 15.947 trouglova sabio ga je [glb-decimate.py](../../../../scripts/glb-decimate.py) sa `--texels 1 --shading 3 --tolerance .01`; krupni snimci kabine i nosa pre i posle izgledaju isto, a sa manje trouglova lomi se staklo kabine. Slike su smanjene na 512 px ([shrink-glb-textures.py](../../../../scripts/shrink-glb-textures.py)) i pretvorene u WebP ([glb-textures-webp.py](../../../../scripts/glb-textures-webp.py)), pa Draco.

Tri lopatice i kapa elise su pod čvorom `Propeller_1`, pa se okreću zajedno. Fajl ima 288 KB. Nos mu je ka +z. U [bazenu aviona](../../../../data/ww2Aircraft.json) ima pravi raspon krila, 9,2 m.

Skrivene strane i naličja skinuti su [glb-without-backfaces.py](../../../../scripts/glb-without-backfaces.py) i [glb-without-hidden.py](../../../../scripts/glb-without-hidden.py), sa 15.947 na 14.411 trouglova; elise i pokretni delovi ostali su celi, a snimci iz osam uglova su isti.
