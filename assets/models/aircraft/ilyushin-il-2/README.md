# Iljušin Il-2

[model.glb](model.glb) je vlasnikov `il-2_shturmovik.glb` (4. 12. 2026), sa slikama smanjenim na najviše 512 px, metalnošću 0 i lopaticama elise odvojenim u `Propeller_1`. Sovjetski jurišnik; 17. vazdušna armija u Beogradskoj operaciji 1944, a 1945. i jurišni pukovi jugoslovenskog vazduhoplovstva.

Ima 5024 trouglova, materijala 1, slika 2; fajl 0,40 MB. U katalogu je zasebna stavka „Il-2” iz [bazena](../../../../data/ww2Aircraft.json), a nije u nivoima. Autor [bebrazoid](https://sketchfab.com/bebrazoid), [izvorna stranica](https://sketchfab.com/3d-models/il-2-shturmovik-033d642cca9e4d1ba345038d52d9ba56).

Elise su uz vlasnikovo odobrenje [decimirane](../../../../scripts/glb-decimate.py) same (`--only`, `--keep 0 --shading 3 --tolerance .01`, slika najviše .03), sa 528 na 150 trouglova; model sada ima 4.646.

Skrivene strane i naličja skinuti su [glb-without-backfaces.py](../../../../scripts/glb-without-backfaces.py) i [glb-without-hidden.py](../../../../scripts/glb-without-hidden.py), sa 4.646 na 4.246 trouglova; elise i pokretni delovi ostali su celi, a snimci iz osam uglova su isti.
