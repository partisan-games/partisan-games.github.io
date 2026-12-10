# Dornier Do 17

[model.glb](model.glb) je vlasnikov `do17.glb` (6. 12. 2026), Do 17 Z, laki bombarder Luftwaffe u Aprilskom ratu 1941. i posle u Hrvatskom ratnom zrakoplovstvu. [Decimiran](../../../../scripts/glb-decimate.py) sa 19.500 na 15.506 trouglova (snimci pre i posle isti), delovi spojeni po materijalu, slike najviše 512 px u WebP-u, Draco. Fajl ga drži okrenutog 120° od nosa i sredinom pomerenog od ishodišta, pa ga `angle` ispravlja; elise su delovi `Cylinder63` i `Cylinder51`.

U katalogu je stavka „Do 17” iz [bazena](../../../../data/ww2Aircraft.json), sa naoružanjem iz [AVIONI](../../../../docs/AVIONI.md); u nivou Rajlovac.

Elise su uz vlasnikovo odobrenje [decimirane](../../../../scripts/glb-decimate.py) same (`--only`, `--keep 0 --shading 3 --tolerance .01`, slika najviše .03), sa 1.384 na 660 trouglova; model sada ima 14.782.

U [ndh](ndh/) su slike krila, trupa i repa sa oznakama vazduhoplovstva NDH 1941–1944 umesto nemačkih ([skript](../../../../scripts/do17-ndh-markings.py), [OZNAKE](../../../../docs/OZNAKE.md#ndh-ustaše-i-domobrani)); igra ih menja pri učitavanju ([bomberLooks](../../../../core3d/actor/aircraft/bomberLooks.js)), pa je model isti. U katalogu su varijacija NDH, a u [Rajlovcu](../../../../scenes/rajlovac/Main.js) ih nosi svih 12 Do 17.
