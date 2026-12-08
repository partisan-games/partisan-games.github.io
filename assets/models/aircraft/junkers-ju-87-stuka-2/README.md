# Junkers Ju 87

[model.glb](model.glb) je vlasnikov `junkers_ju_87_stuka.glb` (7. 12. 2026): nemački obrušavajući bombarder Ju 87 sa žutim nosom i vrhovima krila, iz SketchUp-a, bez slika. Nos je +x, a sredina u ishodištu; lopatice, kapa i glavčina elise odvojene su u čvor `Propeller_1` ([skript](../../../../scripts/glb-pieces-apart.py)).

Ima 7.649 trouglova (izvor 21.639 bez linija; posle naličja 19.520, posle [skrivenih strana](../../../../scripts/glb-without-hidden.py) 12.345, sa kabinom ispod providnog krova), materijala 15 (izvor 16), crtanja 16; fajl 70 KB (bio 0,9 MB). Trup je [decimiran](../../../../docs/OBRADA-3D.md#smanjenje-trouglova) sa 12.075 na 7.379 (`--shading 3 --tolerance .004`); na 6.566 krstovi dobijaju bele ivice. Elisa ostaje cela (270), jer smanjena gubi žute vrhove lopatica. Boje su autorove, ali ih je izvoz upisao kao linearne, pa su vraćene kao sRGB (`GLB_COLOURS` u [paint-vehicles.py](../../../../scripts/paint-vehicles.py)); senke u uglovima daje [glb-bake-occlusion.py](../../../../scripts/glb-bake-occlusion.py). [Pregled](preview.png) je iz Blendera.

U katalogu je zasebna stavka „Ju 87” iz [bazena](../../../../core3d/aircraft/derived/ww2Aircraft.js), sa podacima Ju 87 D-3, a nije u nivoima. Autor [mudroljub](https://sketchfab.com/mudroljub), [izvorna stranica](https://sketchfab.com/3d-models/junkers-ju-87-stuka-3b3b1a0af8224a95b841c49998cdee2e).
