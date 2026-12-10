# Sherman M4A1

[model.glb](model.glb) je vlasnikov `m4a1_sherman.glb` (7. 12. 2026): američki srednji tenk M4A1 sa livenim trupom i topom 75 mm; Shermani 19. novozelandskog oklopnog puka ušli su u Trst 2. maja 1945, ali M4A1 kod njih nije potvrđen ([verzije](../../../../docs/TENKOVI.md#verzije-šermana-u-trstu)). Model iz SketchUp-a bio je jedan sivi komad bez slika: linije preko ivica, naličja i [skrivene strane](../../../../scripts/glb-without-hidden.py) su skinute (12.624 na 4.951), a model je presložen [skriptom](../../../../scripts/stl-to-glb.py) sa gusenicama, točkovima i vešanjem izabranim u svoj materijal:

```
blender -b --factory-startup -P scripts/stl-to-glb.py -- sherman.stl model.glb 4951 --part track=pick:-112,-1,35:112,38,53:1000 --part track=pick:-112,-1,-53:112,38,-35:1000
```

STL je izvezen iz GLB-a u njegovim osama (`forward -Z`, `up Y`). Rez kutijom (`box`) na ovom otvorenom modelu ostavlja ploču rezača preko gusenica, pa se trouglovi biraju (`pick`). Nos je −x; u igri je meren po visini, 2,74 m, jer širina daje istu razmeru; plamen izlazi iz usta topa.

Ima 3.718 trouglova, materijala 2, slika 0; fajl 33 KB (bio 0,74 MB). [Decimiran](../../../../docs/OBRADA-3D.md#smanjenje-trouglova) binarnom pretragom (`--keep 0 --texels 1 --shading 10 --tolerance .01`) bez razlike na snimcima sa suncem; na 3.259 se lome nosači točkova. Obojen je u Olive Drab sa čeličnim gusenicama (`GLB_COLOURS` u [paint-vehicles.py](../../../../scripts/paint-vehicles.py)), a senke u uglovima daje [glb-bake-occlusion.py](../../../../scripts/glb-bake-occlusion.py).

U katalogu je zasebna stavka „Sherman M4A1” iz [bazena](../../../../data/ww2Vehicles.json), a nije u nivoima. Autor [mudroljub](https://sketchfab.com/mudroljub), [izvorna stranica](https://sketchfab.com/3d-models/m4a1-sherman-8f9ddb0a5dd449b1a46fabcbccf49aad).

Gusenice ostaju originalne, bez [trake](../../../../docs/OBRADA-3D.md#delovi-koje-igra-okreće), jer traka ne prati ovu gusenicu (vlasnik: ne mora).
