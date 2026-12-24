# Panzer II

Bočne strane točkova imaju zajednički atlas podvozja Panzer II/III (512 × 512, 64 boje), nacrtan generatorom `image_gen`: udubljene felne, glavčine, zavrtnji, gumeni obruči i različiti pogonski i zatezni točkovi. [Priprema](../../../../scripts/glb-tank-wheel-details.py) čuva geometriju, pokrete i dvostrano prikazivanje izvornih ploha; prompt je u `asset.extras.wheelArt`. [Fotografske reference](../../../../docs/references/ww2-yu/podvozje-tenkova/README.md).

[model.glb](model.glb) je vlasnikov `panzer_ii.glb`, autor democraz20, [izvorna stranica](https://sketchfab.com/3d-models/panzer-ii-f084eef54af14a1089fceef7dd800291). Leži duž x, top ka +x; beli krst je samo na levoj strani kupole. Visina je merena po razmeri pravog Ausf. F. U katalogu je stavka iz [bazena](../../../../data/ww2Vehicles.json), a nije u nivoima.

Detaljna Dunkelgrau tekstura nacrtana je generatorom `image_gen` na vodiču stvarnih ploha: poklopci, šarke, šrafovi, viziri i rešetke motora. Prompt je u GLB metapodatku `asset.extras.textureArt`; [priprema atlasa](../../../../scripts/glb-tank-art-atlas.py) uzima u obzir nos duž +x i čuva geometriju, pokretnu kupolu, cev i zasebne gusenice.

U okviru optimizacije 3D igara smanjene su odabrane sekundarne teksture sa 512 na 256 px, uz proveru u katalogu. Završni GLB zauzima 110.660 B. Geometrija i pokretni delovi koriste isti izvorni prikaz.
