# Sd.Kfz. 8 sa Flak 18

[model.glb](model.glb) je vlasnikov `sd.kfz._8_with_flak_18.glb` (8. 12. 2026): nemački teški poluguseničar sa protivavionskim topom 88 mm Flak 18, sa slikama sive boje. Trup i gusenice imali su `alphaMode: BLEND`, koji se ne crta u redu sa ostalim modelima: slika trupa je neprovidna (osim 0,1 % piksela), pa je trup neproziran, a gusenice, čije su karike izrezane providnošću slike, dobile su `MASK` sa granicom 0,5.

Trouglova 33.136 → 24.732: skrivene strane 26.743, pa decimacija (`--texels .1 --shading 1 --tolerance .005`). Polovina (14.865 sa labavim granicama) i 19.933 pretvaraju glavčine točkova u kvadrate, a 23.919 menja senčenje stakla farova, pa je 24.732 granica. Materijala 4, slika 5 (najviše 512 px, WebP); fajl 6,35 → 0,63 MB. Nos je −z u glTF osama.

Autor [dlake](https://sketchfab.com/dlake0126), [izvorna stranica](https://sketchfab.com/3d-models/sdkfz-8-with-flak-18-38ba9f0f8e454545910d5a9294e472f2). Model je izvan rata na našem tlu: Sd.Kfz. 8 sa Flak 18 nije bio na jugoslovenskom ratištu; u katalogu nije, a u [bazenu](../../../../core3d/actor/derived/ww2Vehicles.js) je za igru kojoj zatreba.
