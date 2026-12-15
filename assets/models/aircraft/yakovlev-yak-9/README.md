# Jakovljev Jak-9

[model.glb](model.glb) je vlasnikov `yak-9.glb` (3. 12. 2026), sa teksturama smanjenim na najviše 512 px i bez metalnosti trupa, koju je izvoz ostavio na 1, pa bi avion izgledao kao tamni metal. Sovjetski lovac Jak-9, sa kojim su leteli piloti partizanskog vazduhoplovstva 1944–45; elisa, kormila, zakrilca i stajni trap su odvojeni delovi.

Ima 4407 trouglova, materijala 2, slika 4; fajl 0,41 MB. U katalogu je kao lovac iz [bazena](../../../../data/ww2Aircraft.json), a nije u nivoima. Autor [ThomasBeerens](https://sketchfab.com/ThomasBeerens), [izvorna stranica](https://sketchfab.com/3d-models/yak-9-ae95cc62c4154bd38dfac40983b1bfe3).

Elise su uz vlasnikovo odobrenje [decimirane](../../../../scripts/glb-decimate.py) same (`--only`, `--keep 0 --shading 3 --tolerance .01`, slika najviše .03), sa 366 na 221 trouglova; model sada ima 4.262.

Skrivene strane i naličja skinuti su [glb-without-backfaces.py](../../../../scripts/glb-without-backfaces.py) i [glb-without-hidden.py](../../../../scripts/glb-without-hidden.py), sa 4.262 na 2.895 trouglova; elise i pokretni delovi ostali su celi, a snimci iz osam uglova su isti.
