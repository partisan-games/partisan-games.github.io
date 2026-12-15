# SU-85

[model.glb](model.glb) je vlasnikov `low-poly_su-85_soviet_tank.glb` (3. 12. 2026). Sovjetski lovac tenkova iz 1943; bez slika. Trup i sanduk obojeni su zaštitnom zelenom 4BO, gume gumom, gusenice i trake čelikom, a greda drvetom, [skriptom](../../../../scripts/paint-vehicles.py). Niži je od pravog, pa je u igri meren po dužini sa topom, 8,15 m.

Ima 7223 trouglova, materijala 6, slika 0; fajl 0,79 MB. U katalogu je zasebna stavka „SU-85” iz [bazena](../../../../data/ww2Vehicles.json), a nije u nivoima. Autor [vladrompus](https://sketchfab.com/vladrompus), [izvorna stranica](https://sketchfab.com/3d-models/low-poly-su-85-soviet-tank-ef62620924434eec9b6be2f7d53de9bf).

Gusenice ostaju originalne, bez [trake](../../../../docs/OBRADA-3D.md#delovi-koje-igra-okreće), jer traka ne prati ovu gusenicu (vlasnik: ne mora).

Skrivene strane i naličja [model.glb](model.glb) skinuti su [glb-without-backfaces.py](../../../../scripts/glb-without-backfaces.py) i [glb-without-hidden.py](../../../../scripts/glb-without-hidden.py), sa 7.223 na 5.959 trouglova; delovi koji se pomeraju ostali su celi, a snimci iz osam uglova su isti.

## Priprema materijala vozila

Strogo jednake definicije materijala objedinjene su sa šest na četiri, uz identične komprimovane geometrijske tokove i čvorove. Katalog meri osam umesto deset crtanja istog kadra. Fajl je 316.232 umesto 316.580 bajtova. Provereni su izgled, vožnja i uništenje. [Ulazi, ponovljivi postupak i merenja](../../../images/sources/vehicles/material-review/README.md).
