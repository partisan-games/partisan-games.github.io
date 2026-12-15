# Sd.Kfz. 251 (Applepie)

[model.glb](model.glb) je „SDKFZ 251” autora Applepie68905 ([Sketchfab](https://sketchfab.com/3d-models/sdkfz-251-f1ef76c3419e49de9360fdcf4973aab3), CC-BY-4.0): nemački polugusenični transporter sa mitraljezom MG 34 iza štita, u trobojnoj kamuflaži. Slike su do 512 px i u WebP-u, materijala 4 (5 u izvoru).

Krstovi su bili naslikani u slici trupa, na tri mesta slike: na oba boka (isto mesto slike), na zadnjoj ploči, čije polovine dele pola slike, i na prednjoj ploči borbenog odeljka. Obrisani su iz slike, maskom samo piksela krsta i popunom okolinom: glatka osnova razlivena sa ivica, sa zrnom susedne slike preko nje, jer je sama glatka popuna ostavljala trag krsta posle Dunkelgrau prerade. Na istim mestima i u istoj veličini (1,0–1,15, oko 25 cm) su [dodaci](../../../../../data/markings.json), upisani za `german-dunkelgrau.glb`, koji bazen i katalog prikazuju; partizani nose crvene zvezde.

Gusenice su glatke trake sa 56 karika po strani, obavijene spolja (`convex`, [glb-belts.py](../../../../../scripts/glb-belts.py)). Prednji točkovi su bili u istom delu sa točkovima gusenice, pa su prvo odvojeni po mestu ispred gusenice (y > −97), a zatim se vrte i skreću ([glb-wheels.py](../../../../../scripts/glb-wheels.py), `nodes`).

Skrivene strane su uklonjene (13.322 → 11.947, posle traka). Stroga decimacija ne skida ništa; labava (`--texels 1 --shading 3`) na 10.581 i 8.699 čini prednje točkove uglastim i razvlači sliku dna, pa je model ostao ceo. Fajl je 3 MB → 232 KB.

[german-dunkelgrau.glb](german-dunkelgrau.glb) je Dunkelgrau varijacija ([skript](../../../../../scripts/glb-dunkelgrau-variant.py)), 269 KB; bazen i katalog prikazuju nju, a [model.glb](model.glb) je izvor za skripte.

Meren je po srednjoj razmeri dužine (5,80 m) i širine (2,10 m) pravog ([Wikipedia](https://en.wikipedia.org/wiki/Sd.Kfz._251)), pa je sa mitraljezom visok 2,11 m. Napred je −z. U [bazenu vozila](../../../../../data/ww2Vehicles.json) i katalogu.
