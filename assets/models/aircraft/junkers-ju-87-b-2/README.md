# Junkers Ju 87 B-2

[model.glb](model.glb) je Ju 87 B-2 sa naslikanom kamuflažom i krstovima, iz GLB-a `junkers_ju_87_b-2.glb` od 3.090 trouglova; B je napadao Jugoslaviju u Aprilskom ratu. Igra mu daje podatke i naoružanje Ju 87 iz [statistike](../../../../data/modelStatistics.json).

Crni disk elise je izbačen, pa ostaje 3.046 trouglova. Kapa elise je `Propeller_1`, a lopatice crta igra (`drawnPropeller`, tri lopatice, 3,4 m). Posle toga Draco.

Fajl ima 47 KB. Nos mu je ka +z. U [bazenu aviona](../../../../data/ww2Aircraft.json) ima raspon Ju 87 B, 13,8 m.

Skrivene strane i naličja skinuti su [glb-without-backfaces.py](../../../../scripts/glb-without-backfaces.py) i [glb-without-hidden.py](../../../../scripts/glb-without-hidden.py), sa 3.046 na 2.932 trouglova; elise i pokretni delovi ostali su celi, a snimci iz osam uglova su isti.

Ispravljen je kanal boje: umesto slike u emisiji preko crne osnove, slika je u osnovnoj boji, pa avion prima svetlo scene. Slika 64 × 64 pretvorena je u bezgubitni WebP sa potpuno istim pikselima; hrapavost 0,6, metalnost 0, geometrija, UV i animacije su očuvani. [Ponovljiva priprema, izvornik i poređenje istog kadra](../../../images/sources/aircraft/material-review/README.md) čuvaju postupak; katalog je proveren pre i posle, bez grešaka učitavanja.
