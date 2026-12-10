# IS-2 lowpoly

[model.glb](model.glb) je vlasnikov `tank_lowpoly.glb` (7. 12. 2026): sovjetski teški tenk IS-2. Borba u Jugoslaviji mu nije potvrđena, pa je uvezen uz upozorenje. Model iz 3ds Max-a bio je siv, bez slika, iz dva dela: presložen je [skriptom](../../../../scripts/stl-to-glb.py) sa gusenicama i točkovima isečenim u svoj materijal, obojen u 4BO zelenu sa čeličnim gusenicama (`GLB_COLOURS` u [paint-vehicles.py](../../../../scripts/paint-vehicles.py)) i dobio senke u uglovima:

```
blender -b --factory-startup -P scripts/stl-to-glb.py -- is2.stl model.glb 4514 --part track=box:186,-1,-380:327,232,1060 --part track=box:-327,-1,-380:-186,232,1060
```

STL je izvezen iz GLB-a sa dužinom duž z (x' = −z, y' = y, z' = x). Nos je −z. U igri je meren po srednjoj razmeri dužine i širine pravog trupa, 6,77 × 3,07 m; plamen izlazi iz usta topa.

Ima 4888 trouglova (izvor 4.514; isecanje gusenica dodaje trouglove), materijala 2, slika 0; fajl 49 KB. [Decimacija](../../../../docs/OBRADA-3D.md#smanjenje-trouglova) ne prolazi: već na 4.072 (`--keep 0 --texels 1 --shading 10 --tolerance .01`) i na 3.773 (`--texels 1 --shading 3 --tolerance .004`) točkovi postaju uglasti. U katalogu je stavka „IS-2 lowpoly” iz [bazena](../../../../data/ww2Vehicles.json), a nije u nivoima. Autor [mudroljub](https://sketchfab.com/mudroljub), [izvorna stranica](https://sketchfab.com/3d-models/tank-lowpoly-af4fa33a8b91457fabae4abe504c93a0).

Gusenice ostaju originalne, bez [trake](../../../../docs/OBRADA-3D.md#delovi-koje-igra-okreće), jer traka ne prati ovu gusenicu (vlasnik: ne mora).
