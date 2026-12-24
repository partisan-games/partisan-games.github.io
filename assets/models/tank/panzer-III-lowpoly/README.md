# Panzer III lowpoly

[model.glb](model.glb) je vlasnikov `panzer_iii_low-poly_tank.glb`, laka zamena za [Panzer III](../panzer-III-detailed/README.md) u dalekim scenama. [Izvorna stranica](https://sketchfab.com/3d-models/panzer-iii-low-poly-tank-2d233db134ec41b29b66180c91d62245). Prednja strana je +z, a `angle` je okreće ka −z. Krst je iz [markings.json](../../../../data/markings.json). U katalogu je zasebna stavka iz [bazena](../../../../data/ww2Vehicles.json), a nije u nivoima.

Gusenice i točkovi su u boji gusenica, kao Panzer I (vlasnik).

Bočne strane točkova imaju zajednički atlas podvozja Panzer II/III (512 × 512, 64 boje), nacrtan generatorom `image_gen`: glavčine, zavrtnji, otvori, gumeni obruči, potporni valjci i različiti krajnji točkovi. [Priprema](../../../../scripts/glb-tank-wheel-details.py) poravnava crtež prema stvarnim centrima bez promene geometrije ili gusenica; prompt je u `asset.extras.wheelArt`. [Fotografske reference](../../../../docs/references/ww2-yu/podvozje-tenkova/README.md).

Detaljna Dunkelgrau tekstura oklopa nacrtana je generatorom `image_gen` na vodiču stvarnih ploha: poklopci, šarke, šrafovi, viziri i rešetke motora. Prompt je u GLB metapodatku `asset.extras.textureArt`; [priprema atlasa](../../../../scripts/glb-tank-art-atlas.py) čuva geometriju, pokretnu kupolu, cev i zasebne gusenice.

U okviru optimizacije 3D igara smanjene su odabrane sekundarne teksture sa 512 na 256 px, uz proveru u katalogu. Završni GLB zauzima 87.108 B. Geometrija i pokretni delovi koriste isti izvorni prikaz.
