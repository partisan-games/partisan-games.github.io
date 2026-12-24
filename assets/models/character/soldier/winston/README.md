# Pop Vlado

Uzor: Vlado Zečević, pravoslavni sveštenik koji je 1941. otišao u partizane ([fotografije](https://commons.wikimedia.org/wiki/Category:Vlado_Ze%C4%8Devi%C4%87)). [model.fbx](model.fbx) je lik sa RigModels-a (`35TAI5Y8ES7NVE5KOE1DAOX3N`, Winston), koji je vlasnik rigovao u Mixamo-u; odeća mu je prebojena i kosa skraćena, a ranac vezuje samo za trup [stiffen-back-gear.py](../../../../../scripts/stiffen-back-gear.py). Animacije su zajedničke ([animations](../animations/)); opis lika je u [PopVlado.js](../../../../../core3d/actor/derived/ww2/PopVlado.js). Na glavi nosi Kočinu partizansku kapu.

Izgled je samo pixel art, a prebojena odeća je uklonjena (vlasnik, 20. 12. 2026): [lice i šake](winston-face-art.webp), [kosa i brada](winston-hair-art.webp), [bluza i pantalone](maslinasta-bluza-3-art.webp), [ranac sa ćebetom](maslinasta-bluza-0-art.webp). Lice i brada su nacrtani prema fotografijama iz 1942; boje odeće su projektna rekonstrukcija.

Odeća i lice imaju mape od 256 px; kosa, oči, providni pramenovi i zubi od 128 px. Ranac ima zasebnu mapu od 256 px koja se učitava tek kada se dodatak uključi. Podrazumevani prikaz bez ranca koristi ukupno 50.368 B slika iz ovog foldera. Isti opis bez ranca koristi i zasebni FPS prikaz ruku u Drvaru.

[Kapa sa krstom](pop-vlado-cap-art.webp) nosi svetli krst iznad petokrake prema [fotografiji iz Bosne, 1942](https://commons.wikimedia.org/wiki/File:Vlado_Ze%C4%8Devi%C4%87_1942.jpg); [PartisanCap](../../../../../core3d/actor/derived/ww2/PartisanCap.js) pravi izgled `pop-vlado`, a [PopVlado](../../../../../core3d/actor/derived/ww2/PopVlado.js) ga zadaje svom dodatku. Ista mapa je u katalogu i kao [Partizanska kapa › Pop Vlado](../../../../../pages/katalog.html#3d/partizanska-kapa/pop-vlado).

U katalogu: Vojnici › Partizani › [Pop Vlado · Pixel art](../../../../../pages/katalog.html#3d/pop-vlado/pixel-art); koristi se u Drvaru.
