# Sherman M4A3

[model.glb](model.glb) je vlasnikov `m4a3_sherman_tank.glb` (7. 12. 2026): američki srednji tenk M4A3 sa varenim trupom, motorom Ford GAA i topom 75 mm. Shermani 19. novozelandskog oklopnog puka ušli su u Trst 2. maja 1945, ali M4A3 kod njih nije potvrđen ([verzije](../../../../docs/TENKOVI.md#verzije-šermana-u-trstu)). Model iz SketchUp-a bio je jedan sivi komad bez slika: linije preko ivica, naličja i [skrivene strane](../../../../scripts/glb-without-hidden.py) su skinute (10.394 na 4.512), a model je presložen [skriptom](../../../../scripts/stl-to-glb.py) sa gusenicama, točkovima i vešanjem izabranim u svoj materijal:

```
blender -b --factory-startup -P scripts/stl-to-glb.py -- sherman.stl model.glb 4512 --part track=pick:-117,-1,40:117,38,61:1000 --part track=pick:-117,-1,-61:117,38,-40:1000
```

STL je izvezen iz GLB-a u njegovim osama (`forward -Z`, `up Y`), kao kod [M4A1](../m4a1-sherman/README.md). Nos je −x; u igri je meren po visini, 2,74 m, jer dužina daje istu razmeru, a širina modela je 3 m, šira od stvarnih 2,62 m; plamen izlazi iz usta topa.

Ima 3.530 trouglova, materijala 2, slika 0; fajl 31 KB (bio 0,46 MB). [Decimiran](../../../../docs/OBRADA-3D.md#smanjenje-trouglova) binarnom pretragom sa 3.621 (`--keep 0 --texels 1 --shading 10 --tolerance .01`) bez razlike na snimcima sa suncem; na 3.450 se menjaju nosači točkova. Obojen je u Olive Drab sa čeličnim gusenicama (`GLB_COLOURS` u [paint-vehicles.py](../../../../scripts/paint-vehicles.py)), a senke u uglovima daje [glb-bake-occlusion.py](../../../../scripts/glb-bake-occlusion.py).

U katalogu je zasebna stavka „Sherman M4A3” iz [bazena](../../../../data/ww2Vehicles.json), a nije u nivoima. Autor [mudroljub](https://sketchfab.com/mudroljub), [izvorna stranica](https://sketchfab.com/3d-models/m4a3-sherman-tank-40799cb260654f17ada9731c9f70b949).

Gusenice ostaju originalne, bez [trake](../../../../docs/OBRADA-3D.md#delovi-koje-igra-okreće), jer traka ne prati ovu gusenicu (vlasnik: ne mora).
