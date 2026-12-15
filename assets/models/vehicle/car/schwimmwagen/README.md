# Schwimmwagen

[model.glb](model.glb) je nemački plovni Volkswagen Typ 166, low-poly FBX sa slikom (`Schwimmwagen Volkswagen Typ 166 Low-poly 3D model`). Pri uvozu je izbačena ravan senke ispod vozila, svi delovi su dobili jedan materijal sa slikom bez metalnog sjaja, a vetrobran providno staklo; smanjen je [skriptom](../../../../../scripts/glb-decimate.py) sa `9800 --keep 150 --texels 1 --shading 3 --tolerance .02`, a snimak sa slikom pokazuje vesla i gume iste kao pre. Slika je smanjena na 512 px i u WebP-u, a geometrija sabijena Dracom. Boja je autorova; u istorijsku (Dunkelgrau, od 1943. Dunkelgelb) se prefarbava tek kad uđe u igru (vlasnik).

Ima 9.799 trouglova (od 19.100), materijala 2; fajl 102 KB. Napred je +z. U [bazenu vozila](../../../../../data/ww2Vehicles.json) dobija pravu dužinu, 3,83 m.

Skrivene strane i naličja [model.glb](model.glb) skinuti su [glb-without-backfaces.py](../../../../../scripts/glb-without-backfaces.py) i [glb-without-hidden.py](../../../../../scripts/glb-without-hidden.py), sa 9.799 na 9.486 trouglova; delovi koji se pomeraju ostali su celi, a snimci iz osam uglova su isti.
