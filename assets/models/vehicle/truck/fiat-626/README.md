# Fiat 626

[model.glb](model.glb) je italijanski srednji kamion Fiat 626 sa otvorenim sandukom, STL za štampu autora JARLANG ([Thingiverse](https://www.thingiverse.com/thing:2696184), preuzet preko [3d-assets-history](https://github.com/mudroljub/3d-assets-history/tree/main/ww2), `FX_-_Fiat_626_Open_Bed.stl`). Isti kamion pod ceradom je [fiat-626-cerada](../fiat-626-cerada/README.md), drugi izgled istog modela u bazenu.

Gume su pre sklapanja izdvojene po komadima mreže (svaki točak je svoj komad), pa su uzeti trouglovi dalji od 4,6 od osovine; felne ostaju u boji kamiona. Model je napravljen sa `Open_body.stl;Open_tyre.stl#tyre 999999 Z 0,0,180`, pa ga je [glb-decimate.py](../../../../../scripts/glb-decimate.py) smanjio binarnom pretragom sa `--keep 600 --texels 1 --shading 3 --tolerance .03`: 46.365, 23.183, 17.387, 15.938 i 15.214 izgledaju isto, a na 14.489 i 11.591 ivica zadnje gume postaje uglasta, pa ostaje 15.214. Boja je italijanska sivozelena, gume crne ([paint-vehicles.py](../../../../../scripts/paint-vehicles.py)); posle boja su senke u uglovima i Draco.

Ima 15.214 trouglova (od 92.730), materijala 2, bez slike; fajl 142 KB. Napred je −z. U [bazenu vozila](../../../../../data/ww2Vehicles.json) dobija pravu dužinu, 6,21 m ([Wikipedia](https://en.wikipedia.org/wiki/Fiat_626)), pa je visok 2,39 m. U katalogu je među kamionima.

Deo `tyre` je posle sabijen posebno (`--materials tyre --texels 1 --shading 3 --tolerance .02`) sa 6.375 na 3.186 trouglova (50 %). jer na 35 % gume postaju uglaste; model sada ima 12.024 trouglova. fajl 115 KB.

Skrivene strane i naličja [model.glb](model.glb) skinuti su [glb-without-backfaces.py](../../../../../scripts/glb-without-backfaces.py) i [glb-without-hidden.py](../../../../../scripts/glb-without-hidden.py), sa 12.024 na 11.177 trouglova; delovi koji se pomeraju ostali su celi, a snimci iz osam uglova su isti.
