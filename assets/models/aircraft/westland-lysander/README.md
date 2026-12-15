# Westland Lysander

[model.glb](model.glb) je britanski avion za vezu, koji je od 1944. sletao na partizanske livade, iz GLB-a `lysander.glb` od 29.039 trouglova. Igra mu daje podatke iz [statistike](../../../../data/modelStatistics.json).

Na 6.870 trouglova sabio ga je [glb-decimate.py](../../../../scripts/glb-decimate.py) sa `--texels 1 --shading 3 --tolerance .01`; snimci pre i posle izgledaju isto. Slike su smanjene na 512 px ([shrink-glb-textures.py](../../../../scripts/shrink-glb-textures.py)) i pretvorene u WebP ([glb-textures-webp.py](../../../../scripts/glb-textures-webp.py)), pa Draco.

Tri lopatice i kapa elise su pod čvorom `Propeller_1`. Fajl ima 254 KB. Nos mu je ka +z. U [bazenu aviona](../../../../data/ww2Aircraft.json) ima pravi raspon krila, 15,24 m.

Skrivene strane i naličja skinuti su [glb-without-backfaces.py](../../../../scripts/glb-without-backfaces.py) i [glb-without-hidden.py](../../../../scripts/glb-without-hidden.py), sa 6.870 na 6.290 trouglova; elise i pokretni delovi ostali su celi, a snimci iz osam uglova su isti.
