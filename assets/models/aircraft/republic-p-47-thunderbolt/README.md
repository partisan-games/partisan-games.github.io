# Republic P-47 Thunderbolt

[model.glb](model.glb) je vlasnikov `republic_p-47_thunderbolt.glb` (6. 12. 2026), američki lovac-bombarder P-47D u pustinjskoj šari sa oznakama 56. lovačke grupe. Izvor ga nad Jugoslavijom u ratu ne pominje, samo 12. vazduhoplovnu armiju nad Jadranom; JRV je posle rata, 1952, dobilo 150 P-47 ([Wikipedia](https://en.wikipedia.org/wiki/Republic_P-47_Thunderbolt)).

Iz SketchUp izvoza su skinute linije preko ivica, delovi su spojeni u jedan, a [skriptom](../../../../scripts/glb-without-backfaces.py) su skinuta naličja koja se nigde ne vide (978 na 599 trouglova), bez razlike na snimcima iz četiri ugla. Elisa je prozirni sivi disk, kao da se okreće, pa nema čvor koji igra vrti. Slika je WebP.

Ima 599 trouglova, materijala 3, slika 1; fajl 12 KB. U [bazenu aviona](../../../../data/ww2Aircraft.json) je visok 3,6 m, koliko daje pravi raspon krila, 12,43 m, sa osam mitraljeza M2 na napadnoj ivici krila, gde su bili na pravom avionu, i tri bombe. U katalogu je zasebna stavka „P-47 Thunderbolt”, a nije u nivoima. Autor [mudroljub](https://sketchfab.com/mudroljub), [izvorna stranica](https://sketchfab.com/3d-models/republic-p-47-thunderbolt-8abfbb19897e4c4caa53a2d1c9642b9f).

Skrivene strane i naličja skinuti su [glb-without-backfaces.py](../../../../scripts/glb-without-backfaces.py) i [glb-without-hidden.py](../../../../scripts/glb-without-hidden.py), sa 599 na 508 trouglova; elise i pokretni delovi ostali su celi, a snimci iz osam uglova su isti.

Preostali ravni `Translucent_Glass_Gray` SketchUp izvoza dobio je pravilan linearni zapis autorove sRGB sive `(128,128,128)`, uz istu alfu 0,501961. Taj materijal dele zastakljenje i disk elise: zadržana je siva nijansa, bez bojenja diska u plavo. [Izvornik, priprema i pregled](../../../images/sources/aircraft/material-review/README.md) čuvaju geometriju, UV i sve slike; isti kadar upoređen je pre i posle, bez grešaka učitavanja.
