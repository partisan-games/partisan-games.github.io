# Messerschmitt Me 262 B

[model.glb](model.glb) je dvosed Me 262 B, iz GLB-a `me262b.glb` od 24.309 trouglova. Igra mu daje podatke Me 262 iz [statistike](../../../../data/modelStatistics.json).

[glb-decimate.py](../../../../scripts/glb-decimate.py) ga je sabio na 12.076 trouglova sa `12000 --texels 1 --shading 3 --tolerance .01`; krupni snimci kabine, nosa i krila izgledaju isto, a na 10.000 i manje se lomi staklo kabine. Slike su smanjene na 512 px ([shrink-glb-textures.py](../../../../scripts/shrink-glb-textures.py)) i prošle pripremu za WebP ([glb-textures-webp.py](../../../../scripts/glb-textures-webp.py)), pa Draco. Slika 38 namerno ostaje JPEG od 11.818 bajtova: isti postupak daje veći WebP od 12.758 bajtova, što alat prema svom pravilu preskače.

Izvor je noćni lovac B-1a/U1 sa antenama radara FuG 218 na nosu; vlasniku se nisu dopale, pa su uklonjene i model sada odgovara dvosedu za obuku B-1a (prednji točak je bio u istom čvoru i ostao je):

```
python -B scripts/glb-without-parts.py model.glb _3-FACES.001 _3_1-FACES.001 _4-FACES.001 _4_1-FACES.001 _4_2-FACES.001 _4_3-FACES.001 _5-FACES.001 _5_1-FACES.001 _5_2-FACES.001 _5_3-FACES.001 _5_4-FACES.001 _5_5-FACES.001 _5_6-FACES.001 _5_7-FACES.001
```

Ima 11.382 trougla; fajl 322 KB. Nos mu je ka +z. U [bazenu aviona](../../../../data/ww2Aircraft.json) ima raspon Me 262, 12,6 m.

Skrivene strane i naličja skinuti su [glb-without-backfaces.py](../../../../scripts/glb-without-backfaces.py) i [glb-without-hidden.py](../../../../scripts/glb-without-hidden.py), sa 11.382 na 9.750 trouglova; elise i pokretni delovi ostali su celi, a snimci iz osam uglova su isti.
