# Sherman 76 lowpoly

[model.glb](model.glb) je vlasnikov `sherman_lowpoly.glb` (7. 12. 2026): američki srednji tenk sa kupolom T23 i topom 76 mm sa gasnom kočnicom, na vešanju VVSS. Novozelanđani u Trstu imali su Shermane sa topom 75 mm i Fireflyje ([verzije](../../../../docs/TENKOVI.md#verzije-šermana-u-trstu)), pa ovaj u Jugoslaviji nije potvrđen. Model iz SketchUp-a bio je jedan sivi komad bez slika: linije preko ivica, naličja i [skrivene strane](../../../../scripts/glb-without-hidden.py) su skinute (14.410 na 6.036), a model je presložen [skriptom](../../../../scripts/stl-to-glb.py) sa gusenicama, točkovima i vešanjem izabranim u svoj materijal:

```
blender -b --factory-startup -P scripts/stl-to-glb.py -- sherman.stl model.glb 6036 --part track=pick:-137,-1,38:137,36,61:1000 --part track=pick:-137,-1,-61:137,36,-38:1000
```

STL je izvezen iz GLB-a u njegovim osama (`forward -Z`, `up Y`), kao kod [M4A1](../m4a1-sherman/README.md). Model je u inčima, pa je u igri visok 2,82 m, širok 3 m i dug 6,92 m sa topom; nos je −x, a plamen izlazi iz usta topa.

Ima 3.850 trouglova, materijala 2, slika 0; fajl 33 KB (bio 0,65 MB). [Decimiran](../../../../docs/OBRADA-3D.md#smanjenje-trouglova) binarnom pretragom sa 4.356 (`--keep 0 --texels 1 --shading 10 --tolerance .01`) bez razlike na snimcima sa suncem; na 3.700 se menjaju nosači točkova. Obojen je u Olive Drab sa čeličnim gusenicama (`GLB_COLOURS` u [paint-vehicles.py](../../../../scripts/paint-vehicles.py)), a senke u uglovima daje [glb-bake-occlusion.py](../../../../scripts/glb-bake-occlusion.py).

U katalogu je zasebna stavka „Sherman 76 lowpoly” iz [bazena](../../../../data/ww2Vehicles.json), a nije u nivoima. Autor [mudroljub](https://sketchfab.com/mudroljub), [izvorna stranica](https://sketchfab.com/3d-models/sherman-lowpoly-3e4f7df554f6414abc6e4a9b65079e78).

Gusenice ostaju originalne, bez [trake](../../../../docs/OBRADA-3D.md#delovi-koje-igra-okreće), jer traka ne prati ovu gusenicu (vlasnik: ne mora).
