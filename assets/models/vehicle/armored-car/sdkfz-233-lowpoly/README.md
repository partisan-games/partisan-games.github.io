# Sd.Kfz. 233 lowpoly

[model.glb](model.glb) je vlasnikov `armoured_car_233.glb` (7. 12. 2026): nemačka osmotočkaška oklopna kola sa kratkim topom 7,5 cm. Upotreba na jugoslovenskom ratištu nije potvrđena, pa je uvezen uz upozorenje. Model iz SketchUp-a bio je jedan sivi komad bez slika: linije preko ivica su skinute, a model je presložen [skriptom](../../../../../scripts/stl-to-glb.py) sa gumama točkova i rezervnog točka pozadi, cele do trupa, isečenim u svoj materijal, pa obojen u Dunkelgrau sa crnim gumama (vlasnik) (`GLB_COLOURS` u [paint-vehicles.py](../../../../../scripts/paint-vehicles.py)), dobio krstove na kosim gornjim bočnim pločama iza sredine ([glb-decals.py](../../../../../scripts/glb-decals.py)) i senke u uglovima, pa Draco:

```
blender -b --factory-startup -P scripts/stl-to-glb.py -- sdkfz233.stl model.glb 4378 --part tyre=ring:-83.2,17.8,11,18.6,24 --part tyre=ring:-31.8,17.8,11,18.6,24 --part tyre=ring:22.75,17.8,11,18.6,24 --part tyre=ring:74.15,17.8,11,18.6,24 --part tyre=spare:0,42.8,10,19,103.5,119
```

STL je izvezen iz GLB-a sa dužinom duž z (x' = −z, y' = y, z' = x). Nos je −z. U igri je meren po srednjoj razmeri dužine i širine pravog, 5,85 × 2,2 m; plamen izlazi iz usta topa.

Rezervni točak na zadnjoj ploči je isti točak kao ostali ([glb-wheel-reuse.mjs](../../../../../scripts/glb-wheel-reuse.mjs), `spares`) i ostaje nepokretan; zbog njega je trouglova 51 manje.

Ima 2876 trouglova sa krstovima, 2732 bez njih (izvor 4.378, posle preslaganja 3.733), materijala 3, slika 1; fajl 32 KB. [Decimiran](../../../../../docs/OBRADA-3D.md#smanjenje-trouglova) binarnom pretragom (`--keep 0 --texels 1 --shading 10 --tolerance .01`), bez razlike na snimcima iz kataloga sa strane, odozgo, odozdo i pozadi; pre rezervnog točka, na 2.463, gume su postajale uglaste. U katalogu je stavka „Sd.Kfz. 233 lowpoly” iz [bazena](../../../../../data/ww2Vehicles.json), a nije u nivoima. Autor [mudroljub](https://sketchfab.com/mudroljub), [izvorna stranica](https://sketchfab.com/3d-models/armoured-car-233-e10f3563bf174aa0a80385e9840bca7b).
