# Junkers Ju 87 lowpoly 2

[model.glb](model.glb) je Ju 87 sa naslikanom kamuflažom i krstovima, iz GLB-a `ju_87_stuka.glb` od 588 trouglova. Igra mu daje podatke i naoružanje Ju 87 iz [statistike](../../../../data/modelStatistics.json).

Kostur je skinuo [glb-without-skin.py](../../../../scripts/glb-without-skin.py), a prozirni disk elise je izbačen, pa ostaje 521 trougao. Kapa elise je `Propeller_1`, a lopatice crta igra (`drawnPropeller`, tri lopatice, 3,4 m). Slike su smanjene na 512 px ([shrink-glb-textures.py](../../../../scripts/shrink-glb-textures.py)) i pretvorene u WebP ([glb-textures-webp.py](../../../../scripts/glb-textures-webp.py)), pa Draco.

Podrazumevani model sada ima [novi pixel art](../../../images/sources/aircraft/ju-87-lowpoly-2/README.md), nacrtan na čistom UV šablonu: zelenocrnu kamuflažu, svetloplavu donju stranu i nove mape sitnih delova. Postojeće oznake prenete su maskama. [Osnovna](art-source/model.glb) čuva prethodni izgled; geometrija, UV, elisa i 521 trougao su isti. Slike i poreklo beleže [priprema](../../../images/sources/aircraft/ju-87-lowpoly-2/preparation.json) i [generisanje](../../../images/sources/aircraft/ju-87-lowpoly-2/generation.json). Pregledane su same teksture i provereni binarni podaci; katalog i render modela nisu pokretani po izboru vlasnika.

Staklo kabine ima posebne plave nijanse, a zadnja žuta traka punu boju i jasne ivice. Oštra repna oznaka je sačuvana.

Fajl ima oko 61 KiB. Nos mu je ka +z. U [bazenu aviona](../../../../data/ww2Aircraft.json) ima raspon Ju 87 B, 13,8 m.

Skrivene strane i naličja skinuti su [glb-without-backfaces.py](../../../../scripts/glb-without-backfaces.py) i [glb-without-hidden.py](../../../../scripts/glb-without-hidden.py), sa 521 na 485 trouglova; elise i pokretni delovi ostali su celi, a snimci iz osam uglova su isti.
