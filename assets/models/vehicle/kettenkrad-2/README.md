# Kettenkrad 2

[model.glb](model.glb) je nemački motocikl na gusenicama Sd.Kfz. 2 Kettenkrad, u peščanoj boji, sa ceradom na bočnom sanduku. Autor [hensyu_leader](https://sketchfab.com/hensyu_leader), [izvorna stranica](https://sketchfab.com/3d-models/sdkfz-2kettenkrad-c928593856b84e7f9c7a8beaab2edcde) (CC BY 4.0).

Osam od jedanaest slika od 16 px bilo je jedne boje, pa su postale boja materijala (`baseColorFactor`); ostale su dve dvobojne (oznaka i gusenice) i siva cerada. [Skrivene strane](../../../../scripts/glb-without-hidden.py) odnele su 26.076 na 12.084 trouglova, bez razlike na snimcima. [glb-decimate.py](../../../../scripts/glb-decimate.py) sa `--texels 1 --shading 3 --tolerance .004` i ciljem 6.042 (pola) staje sam na 11.536, a snimci sa četiri strane i odozdo su isti; dalje ne ide bez labavijih granica.

Ima 11.536 trouglova (od 26.076), materijala 11, slika 3 (16 px); fajl 104 KB (od 1,9 MB). Napred je −z. U igri dobija pravu dužinu, 3 m ([Wikipedia](https://en.wikipedia.org/wiki/Kettenkrad)), pa je visok 1,24 m. U katalogu je zasebna stavka „Kettenkrad” iz [bazena](../../../../core3d/actor/derived/ww2Vehicles.js), a nije u nivoima.
