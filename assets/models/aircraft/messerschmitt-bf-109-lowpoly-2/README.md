# Bf 109 lowpoly 2

[model.glb](model.glb) je vlasnikov `low_poly_messerschmitt_bf-109.glb` (7. 12. 2026), Bf 109 bez slika, u četiri boje materijala, kojima je `metallicFactor` postavljen na 0. Elisa je svoj čvor (`Propellor_1`) i okreće se. Nos je +z. U igri ima pravi raspon krila, 9,92 m. Lowpoly mora ispod 1.000 trouglova (vlasnik), pa je labavo [decimiran](../../../../docs/OBRADA-3D.md#smanjenje-trouglova) (`glb-decimate.py -- model.glb 950 --keep 0 --texels 10 --shading 10 --tolerance .06`).

Geometrija aviona ima 966 trouglova (izvor 2.758), pet materijala i nema svojih slika; fajl oko 23 KB. Sa postojećim oznakama iz [markings.json](../../../../data/markings.json) katalog prikazuje 995 trouglova, ispod vlasnikove granice od 1.000. Krst je na svakoj strani trupa i na gornjoj strani svakog krila. U katalogu je stavka „Bf 109 lowpoly 2” iz [bazena aviona](../../../../data/ww2Aircraft.json), a nije u nivoima. [Izvorna stranica](https://sketchfab.com/3d-models/low-poly-messerschmitt-bf-109-d6827fdbdbc447969523d9d22f60a396).

## Kabina

Pre dorade četiri trougla sivog stakla ležala su vrlo nisko između ivica trupa i izgledala kao udubljenje. Kabina ima podignut, ravan krov, bočne prozore, simetrične kose prednje i zadnje plohe i osam uskih zelenih okvira, prema obliku kabina postojećih [Bf 109](../messerschmitt-bf-109/README.md) i [E-3](../messerschmitt-bf-109-e3/README.md). To je dorada postojećeg modela, ne preuzeta geometrija drugog aviona. Staklo ostaje zatvorena plavoseda površina, jer model nema enterijer.

Menja se samo mesh kabine `Object_5`: 14 trouglova stakla i 16 okvira umesto četiri. Trup, krila, stajni trap, čvorovi, njihove transformacije i osovina elise ostaju isti; svi njihovi izvorni binarni podaci su sačuvani. [Izvornik pre dorade](art-source/canopy-source.glb) i [ponovljiva priprema](art-source/repair-canopy.py) omogućavaju proveru i ponovno izvoženje. Profil, kosi pogled, zadnji pogled i pokret elise provereni su u odobrenom pregledu, bez pokretanja testova igre.
