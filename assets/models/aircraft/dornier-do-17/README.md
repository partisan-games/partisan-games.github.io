# Dornier Do 17

[model.glb](model.glb) je vlasnikov `do17.glb` (6. 12. 2026), Do 17 Z, laki bombarder Luftwaffe u Aprilskom ratu 1941. i posle u Hrvatskom ratnom zrakoplovstvu. [Decimiran](../../../../scripts/glb-decimate.py) sa 19.500 na 15.506 trouglova (snimci pre i posle isti), delovi spojeni po materijalu, slike najviše 512 px u WebP-u, Draco. Fajl ga drži okrenutog 120° od nosa i sredinom pomerenog od ishodišta, pa ga `angle` ispravlja; elise su delovi `Cylinder63` i `Cylinder51`.

U katalogu je stavka „Do 17” iz [bazena](../../../../data/ww2Aircraft.json), sa naoružanjem iz [avioni](../../../../pages/avioni.html#avioni); u nivou Rajlovac.

Elise su uz vlasnikovo odobrenje [decimirane](../../../../scripts/glb-decimate.py) same (`--only`, `--keep 0 --shading 3 --tolerance .01`, slika najviše .03), sa 1.384 na 660 trouglova; model sada ima 14.782.

Oznake nisu u slikama modela nego su dodaci ([markings.json](../../../../data/markings.json)): nemački krstovi i kukasti krst na repu, šahovnica vazduhoplovstva NDH 1941–1944 ili partizanska zvezda na mestu šahovnice (približno) ([OZNAKE](../../../../pages/oznake.html#ndh-ustase-i-domobrani)), na mestima upisanim u [markings.json](../../../../data/markings.json), koja su izmerena na starim slikama sa oznakama, pre nego što su one izbrisane. U katalogu su dodaci, a u [Rajlovcu](../../../../scenes/rajlovac/Main.js) svih 12 Do 17 nosi NDH.


Materijal ([paint-vehicles.py](../../../../scripts/paint-vehicles.py), vlasnik): slike su bez sive koju je izvoz stavljao preko njih, delovi su mat, a bez teksture je trup sa krilima, motorima i repom u zelenoj RLM 70/71 iz njegovih slika, a ostali delovi (gume, elise, kapice elisa, okviri stakla, sitni delovi) u srednjoj boji svoje slike. Senke u uglovima daje [glb-bake-occlusion.py](../../../../scripts/glb-bake-occlusion.py), elise (`Cylinder63`, `Cylinder51`) zasebno.


[art-source/model.glb](art-source/model.glb) je model sa očišćenim slikama, bez oznaka; [model.glb](model.glb) iz njega pravi [skript](../../../../scripts/pixel-models.py), sa pixel artom upisanim umesto slika, oštrih piksela. Drugog izgleda nema (vlasnik).
