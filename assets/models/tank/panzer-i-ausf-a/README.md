# Panzer I Ausf. A

[model.glb](model.glb) je vlasnikov `panzer_i.glb` (7. 12. 2026), Panzer I iz SketchUp-a: linije preko ivica su [skinute](../../../../scripts/glb-without-lines.py), istovetni materijali spojeni, a nevidljiva naličja [obrisana](../../../../scripts/glb-without-backfaces.py) (2.586 na 2.538 trouglova). Leži duž x, mitraljezi ka −x. U igri je meren po srednjoj razmeri dužine i širine pravog Ausf. A, 4,02 × 2,06 m, pa je visok 1,64 m. Svetlosivi trup i beli materijal u sredini obojeni su u *Dunkelgrau*, kakav je NDH dobila 1942, a beli donji deo uz bokove, trap, u čelik ([paint-vehicles.py](../../../../scripts/paint-vehicles.py)), pre spajanja materijala.

Ima 2.538 trouglova (Panzer I 9.498), materijala 5, slike 3; fajl 65 KB. U katalogu je stavka „Panzer I Ausf. A” iz [bazena](../../../../data/ww2Vehicles.json), a nije u nivoima. [Izvorna stranica](https://sketchfab.com/3d-models/panzer-i-9653826a196d4448a00d25c33a7f43a2). [Decimacija](../../../../docs/OBRADA-3D.md#smanjenje-trouglova) ne prolazi (`--keep 0 --texels 1 --shading 10 --tolerance .01`): već na 2.387 slika na trupu dobija pruge, a na 2.302 se ispred kupole razvuče, vidljivo samo odozgo.

Gusenice ostaju originalne, bez [trake](../../../../docs/OBRADA-3D.md#delovi-koje-igra-okreće), jer traka ne prati ovu gusenicu (vlasnik: ne mora).
