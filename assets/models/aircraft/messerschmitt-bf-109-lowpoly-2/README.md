# Bf 109 lowpoly 2

[model.glb](model.glb) je vlasnikov `low_poly_messerschmitt_bf-109.glb` (7. 12. 2026), Bf 109 bez slika, u četiri boje materijala, kojima je `metallicFactor` postavljen na 0. Elisa je svoj čvor (`Propellor_1`) i okreće se. Nos je +z. U igri ima pravi raspon krila, 9,92 m. Lowpoly mora ispod 1.000 trouglova (vlasnik), pa je labavo [decimiran](../../../../docs/OBRADA-3D.md#smanjenje-trouglova) (`glb-decimate.py -- model.glb 950 --keep 0 --texels 10 --shading 10 --tolerance .06`).

Ima 948 trouglova (izvor 2.758, osnovni Bf 109 1.886; 8 oznake), materijala 5, slika 1; fajl 23 KB. Krst je na svakoj strani trupa i na gornjoj strani svakog krila, iz [glb-decals.py](../../../../scripts/glb-decals.py). U katalogu je stavka „Bf 109 lowpoly 2” iz [bazena aviona](../../../../data/ww2Aircraft.json), a nije u nivoima. [Izvorna stranica](https://sketchfab.com/3d-models/low-poly-messerschmitt-bf-109-d6827fdbdbc447969523d9d22f60a396).
