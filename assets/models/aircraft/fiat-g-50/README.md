# Fiat G.50

[model.glb](model.glb) je vlasnikov `fiat_g.glb` (4. 12. 2026), bez linija preko ivica iz SketchUp izvoza, sa slikama smanjenim na najviše 512 px. Italijanski lovac; devet G.50 bis imalo je vazduhoplovstvo NDH od 1942. Lopatice i kapa elise, rasute po više delova modela, skupljene su u čvor `Propeller`, koji se okreće. SketchUp je svaku površinu izvezao dvaput, licem i naličjem; [skriptom](../../../../scripts/glb-without-backfaces.py) su skinuta naličja koja se nigde ne vide, a snimci iz šest uglova pre i posle su isti.

Ima 5808 trouglova, materijala 11, slika 4; fajl 0,32 MB. U katalogu je zasebna stavka „Fiat G.50” iz [bazena](../../../../data/ww2Aircraft.json), a nije u nivoima. Autor [mudroljub](https://sketchfab.com/mudroljub), [izvorna stranica](https://sketchfab.com/3d-models/fiat-g-abfc9d4e57384c8a86aa96450d3b32ad).

Elise su uz vlasnikovo odobrenje [decimirane](../../../../scripts/glb-decimate.py) same (`--only`, `--keep 0 --shading 3 --tolerance .01`, slika najviše .03), sa 328 na 140 trouglova; model sada ima 5.612.

Skrivene strane i naličja skinuti su [glb-without-backfaces.py](../../../../scripts/glb-without-backfaces.py) i [glb-without-hidden.py](../../../../scripts/glb-without-hidden.py), sa 5.612 na 4.753 trouglova; elise i pokretni delovi ostali su celi, a snimci iz osam uglova su isti.
