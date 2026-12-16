# Ford Model A, limuzina

[model.glb](model.glb) je vlasnikov `low_poly_ford_model_aa_aka_gaz_model_aa.glb`: putnička limuzina, iako se fajl zove po kamionu Model AA. Autor [TapGrade](https://sketchfab.com/TapGrade), [izvorna stranica](https://sketchfab.com/3d-models/low-poly-ford-model-aa-aka-gaz-model-aa-92ca430c8dd5432b95e9e6d5bf784e33). U katalogu je zasebna stavka „Ford A limuzina” iz [bazena](../../../../../data/ww2Vehicles.json); nije u nivoima.

Točkovi su zasebni čvorovi koje igra kotrlja, a prednji skreću ([glb-wheels.py](../../../../../scripts/glb-wheels.py)). Rezervni točak ostaje na trupu, a senke u uglovima su ispečene.

Ministarski izgled je stilska rekonstrukcija crne civilne limuzine, bez tvrdnje da predstavlja određeni istorijski automobil. Novi crtež generatora `image_gen` obuhvata vrata i šarke, ručke, ventilacione proreze haube, hladnjak, pragove, krov i zajedničku felnu sa gumom za sva četiri točka i rezervni. [Priprema atlasa](../../../../../scripts/glb-ford-minister-atlas.py) čuva izvornu geometriju i pokrete; završna slika ima 512 × 512 piksela i 64 boje. Pun prompt je u `asset.extras.textureArt`; svetla su toplo bela, a staklo hladno sivo. Model ostaje na 1.200 trouglova i nije u nivoima, pa nova geometrijska optimizacija nije potrebna.
