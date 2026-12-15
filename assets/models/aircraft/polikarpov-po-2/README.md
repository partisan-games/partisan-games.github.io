# Polikarpov Po-2

[model.glb](model.glb) je sovjetski školski dvokrilac, kojim je partizanska eskadrila za vezu letela sa Visa od 1944, iz GLB-a `po2.glb` od 25.518 trouglova. Igra mu daje podatke iz [statistike](../../../../data/modelStatistics.json).

Na 8.382 trouglova sabio ga je [glb-decimate.py](../../../../scripts/glb-decimate.py) sa `--texels 1 --shading 3 --tolerance .01`; snimci pre i posle izgledaju isto. Slike su smanjene na 512 px ([shrink-glb-textures.py](../../../../scripts/shrink-glb-textures.py)) i pretvorene u WebP ([glb-textures-webp.py](../../../../scripts/glb-textures-webp.py)), pa Draco.

Dve lopatice i kapa elise (`Spinner_1`) su pod čvorom `Propeller_1`, čije je ishodište u sredini kape, jer je stajalo 4 cm pored nje i elisa se klatila; zalutala traka od četiri trougla pored lopatica je uklonjena. Pilot (glava, kosa, ruke i telo) je skinut iz Draco fajla preko gltf-transform-a ([postupak](../../../../docs/OBRADA-3D.md#suvišni-delovi-i-pogrešan-položaj)). Fajl ima 237 KB. Nos mu je ka +z. U [bazenu aviona](../../../../data/ww2Aircraft.json) ima pravi raspon krila, 11,4 m.

Skrivene strane i naličja skinuti su [glb-without-backfaces.py](../../../../scripts/glb-without-backfaces.py) i [glb-without-hidden.py](../../../../scripts/glb-without-hidden.py), sa 7.448 na 5.831 trouglova; elise i pokretni delovi ostali su celi, a snimci iz osam uglova su isti.
