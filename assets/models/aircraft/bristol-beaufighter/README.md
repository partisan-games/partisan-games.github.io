# Bristol Beaufighter

[model.glb](model.glb) je britanski dvomotorni teški lovac sa raketama, koji je 1944–1945 iz Italije napadao ciljeve u Jugoslaviji, iz GLB-a `beaufighter.glb` od 26.789 trouglova. Igra mu daje podatke iz [statistike](../../../../data/modelStatistics.json).

Na 12.932 trouglova sabio ga je [glb-decimate.py](../../../../scripts/glb-decimate.py) sa `--texels 1 --shading 3 --tolerance .01`; krupni snimci kabine i nosa pre i posle izgledaju isto, a sa manje trouglova lomi se staklo kabine. Slike su smanjene na 512 px ([shrink-glb-textures.py](../../../../scripts/shrink-glb-textures.py)) i pretvorene u WebP ([glb-textures-webp.py](../../../../scripts/glb-textures-webp.py)), pa Draco.

Lopatice svakog motora su pod svojim čvorom, `Propeller_1` i `Propeller_2`; sitni delovi motora i nosa izvađeni su iz njih, da bi se elise okretale oko svoje ose. Izvor je u milimetrima. Fajl ima 289 KB. Nos mu je ka +z. U [bazenu aviona](../../../../data/ww2Aircraft.json) ima pravi raspon krila, 17,63 m.

Točkovi, njihove noge i repni točak skupljeni su pod čvor `Gear_1`, koji igra prikazuje samo kad avion stoji ili sleće; u letu su uvučeni, kao na pravom Beaufighter-u ([WarplaneModel](../../../../core3d/actor/aircraft/WarplaneModel.js)):

```
blender -b --factory-startup -P scripts/glb-gather-parts.py -- assets/models/aircraft/bristol-beaufighter/model.glb Gear_1 Object_25 Object_55 Object_31 Object_61 Object_22 Object_52 Object_19 Object_49 Object_28 Object_58 Object_10 Object_40 Object_7 Object_37 Object_4 Object_34 Object_13 Object_43 Object_16 Object_46 Object_180 Object_177 Object_168 Object_171 Object_174
node scripts/glb-draco.mjs assets/models/aircraft/bristol-beaufighter/model.glb
```

Skrivene strane i naličja skinuti su [glb-without-backfaces.py](../../../../scripts/glb-without-backfaces.py) i [glb-without-hidden.py](../../../../scripts/glb-without-hidden.py), sa 12.928 na 12.498 trouglova; elise i pokretni delovi ostali su celi, a snimci iz osam uglova su isti.

Prednji izduvni prstenovi obe gondole imaju prigušen tamni sivosmeđi metalni ton umesto upadljive crvene, prema [online referencama](../../../../docs/references/ww2-yu/beaufighter/README.md). [Lokalna dorada i maske](../../../images/sources/aircraft/beaufighter-collector/README.md) menjaju samo crvene piksele dve motorne slike; ostala kamuflaža, oznake, geometrija, elise i trap ostaju isti. Prikaz ove dorade nije proveravan u katalogu ili renderom modela.
