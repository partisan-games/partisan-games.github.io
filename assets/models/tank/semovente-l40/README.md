# Semovente L40

[model.glb](model.glb) je italijanska samohotka Semovente L40 da 47/32, STL za štampu u razmeri 1:56 (`Wargame3D Semovente L40 da 47-32`), sa trupom, topom i gusenicama u zasebnim delovima sklopa. Delovi su prvo smanjeni svaki za sebe, jer zajedničko smanjenje mrvi trup: trup na 7.000 trouglova, svaka gusenica na 5.000 i top na 300; na 2.600 po gusenici one se mrve, a na 5.000 trup gubi ravne ploče. Zatim su spojeni [skriptom](../../../../scripts/stl-to-glb.py) sa `Z 0,0,90` (dužinom po z), gusenice u svom materijalu. Gotov model je decimiran [skriptom](../../../../scripts/glb-decimate.py), sa `9800 --keep 150 --texels 1 --shading 3 --tolerance .02`, bez razlike na snimcima.

Trup je sivozelen kao [L3](../l3/README.md) (procena), gusenice sa točkovima u čeliku ([paint-vehicles.py](../../../../scripts/paint-vehicles.py)); oznaka nema. Posle boja su upečene senke u uglovima, pa je model sabijen Dracom.

Ima 9.798 trouglova (od 573.000), materijala 2, bez slike; fajl 130 KB. U [bazenu vozila](../../../../data/ww2Vehicles.json) je visok 1,63 m, a top od 47 mm puca granatom 37 mm, najbližom u igri.

Gusenice ostaju originalne, bez [trake](../../../../docs/OBRADA-3D.md#delovi-koje-igra-okreće), jer traka ne prati ovu gusenicu (vlasnik: ne mora).

Skrivene strane i naličja [model.glb](model.glb) skinuti su [glb-without-backfaces.py](../../../../scripts/glb-without-backfaces.py) i [glb-without-hidden.py](../../../../scripts/glb-without-hidden.py), sa 9.798 na 9.430 trouglova; delovi koji se pomeraju ostali su celi, a snimci iz osam uglova su isti.
