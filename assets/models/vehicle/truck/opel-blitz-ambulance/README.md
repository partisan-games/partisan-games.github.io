# Sanitetski Blitz

[model.glb](model.glb) je vlasnikov `opel_blitz_ambulance.glb`: Opel Blitz sa sanitetskim sandukom (Kfz. 305). U katalogu je zasebna stavka „Sanitetski Blitz” iz [bazena](../../../../../data/ww2Vehicles.json); nije u nivoima. Autor [42manako](https://sketchfab.com/42manako), [izvorna stranica](https://sketchfab.com/3d-models/opel-blitz-ambulance-4e94aa4386ee4069ab876b1afea2fa28).

Točkovi su zasebni čvorovi koje igra kotrlja, a prednji skreću ([glb-wheels.py](../../../../../scripts/glb-wheels.py)).

Nova nemačka sanitetska tekstura je crtež generatora `image_gen` u tamnosivom stilu, prema [vlasnikovom likovnom uzoru i njegovim ograničenjima](../../../../../docs/references/ww2-yu/sanitetska-vozila/README.md). Crveni krstovi u belim krugovima zamenjuju ranije bele krstove na crvenim poljima. Detalji obuhvataju šarke, zakivke, rešetke, poklopce, felne i gazeće slojeve. [Priprema](../../../../../scripts/glb-attach-painted-images.py) čuva geometriju, UV, pokrete i izvornu alfu prozora; zadnji znak kompenzuje izmerenu razmeru U/V od 1,79555. Prompt i parametri pripreme su u `asset.extras.textureArt`. Karoserija koristi mape 512 × 512, točkovi 512 × 256, sa po najviše 64 boje; staklo zadržava svoju mapu. Provereni su oba boka, prednja i zadnja strana i faze oštećenja.
