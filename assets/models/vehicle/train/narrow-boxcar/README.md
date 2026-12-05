# Drveni vagon

[model.glb](model.glb) je zatvoren drveni teretni vagon od dasaka sa zaobljenim krovom, dug 8,06 m, širok 2,07 m i visok 2,95 m, oslonjen na šine (y 0), duž ose z. [Pregled](preview.png) prikazuje uvezeni model.

Izvor: „Box wagon”, autor Jktrain1400, [Sketchfab](https://sketchfab.com/3d-models/box-wagon-19482e26a9d24e9584b21da87fcd20c6), CC BY 4.0. Vlasnik ga je preuzeo (2026-12-01). Materijali su samo boje, bez slika: izbledele smeđe daske i tamno gvožđe umesto autorove jarke narandžaste ([skript](../../../../../scripts/paint-vehicles.py)); pošto nisu imali `metallicFactor`, koji glTF tada uzima kao 1, upisano je 0, inače bi vagon u igri bio crn. Imao je 7.632 trougla; [bez skrivenih strana](../../../../../scripts/glb-without-hidden.py) i strogom [decimacijom](../../../../../docs/OBRADA-3D.md#smanjenje-trouglova) ima 4.316, sa pet delova i četiri materijala; fajl je 0,25 MB (bio 0,46 MB). Labavija decimacija do 2.500 kida okvir vrata i daske, pa nije primenjena.

U [Train](../../../../../core3d/actor/derived/Train.js) je umanjen na 0,9, da mu točkovi stoje kao lokomotivini na koloseku od 760 mm: 7,26 × 1,86 m. Predstavlja zatvorene vagone partizanske šumske pruge ([fotografije](../../../../../docs/references/ww2-yu/partizanska-zeljeznica/README.md#slike-za-prizore)); narandžasta boja nije istorijska.

U katalogu: Vozovi; u igri još nije.
