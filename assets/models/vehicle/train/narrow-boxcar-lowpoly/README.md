# Drveni vagon (lowpoly)

[model.glb](model.glb) je [Drveni vagon](../narrow-boxcar/README.md) sa zidovima od dasaka pečenim u sliku na šest ravnih strana i rebrastim krovom pečenim na gladak luk od deset traka: daske, pukotine, stubovi, kosnici, vrata i rebra krova su boja i reljef, a ventilacije, zabati, postolje i točkovi ostali su geometrija; ventilacije su spuštene na sleme, jer u izvoru lebde 6 cm iznad krova. Iste je mere, 8,06 × 2,07 × 2,95 m, oslonjen na šine (y 0), duž ose z. [Pregled](preview.png) je snimak iz kataloga.

Napravljen je [skriptom](../../../../../scripts/bake-narrow-boxcar.py) u Blenderu iz modela Drvenog vagona (`blender --background --factory-startup --python scripts/bake-narrow-boxcar.py`), pa su mu uklonjene [skrivene strane](../../../../../scripts/glb-without-hidden.py) i labavo je [decimiran](../../../../../docs/OBRADA-3D.md#smanjenje-trouglova) (`glb-decimate.py -- model.glb 800 --texels 1 --shading 3`), što je skratilo točkove, postolje i ventilacije, provereno snimcima sa svih strana. Senka u procepima, pukotinama i uz rebra pečena je iz geometrije, a reljef iz te senke. Ima 1.011 trouglova (Drveni vagon 4.316): zidovi i krov 32, ostatak krova 24, točkovi 596, postolje, ventilacije i zabati 357; slike boje i reljefa su po 1024 px, WebP; fajl je 0,17 MB.

Izvor i licenca su kao kod [Drvenog vagona](../narrow-boxcar/README.md): „Box wagon”, autor Jktrain1400, [Sketchfab](https://sketchfab.com/3d-models/box-wagon-19482e26a9d24e9584b21da87fcd20c6), CC BY 4.0.

U [Train](../../../../../core3d/actor/derived/Train.js) je umanjen na 0,9, kao Drveni vagon. U katalogu: Vozovi; u igri: Oštrelj (voz i vagoni štaba).
