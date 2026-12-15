# Heinkel He 111, drugi model

[model.glb](model.glb) je vlasnikov `he111_low_poly.glb` (3. 12. 2026), sa slikama smanjenim na najviše 512 px i spojenim istovetnim materijalima. Drugi He 111 pored [FBX modela](../heinkel-he-111/model.fbx). Materijali sa `KHR_materials_pbrSpecularGlossiness` pretvoreni su u metallic-roughness. Elise su bile deo trupa, pa su odvojene u `Propeller_1` i `Propeller_2`:

```
python -B scripts/glb-pieces-apart.py assets/models/aircraft/heinkel-he-111-h6/model.glb Propeller -420,190,185:-100,475,265 100,190,185:420,475,265
```

Dve bombe ispod trupa, od 1,7 i 4 m, odvojene su od trupa u čvorove `Bomb_1` i `Bomb_2` (vlasnik), pa ih [model aviona](../../../../core3d/actor/aircraft/WarplaneModel.js) skida jednu po jednu dok ih baca:

```
python -B scripts/glb-pieces-apart.py assets/models/aircraft/heinkel-he-111-h6/model.glb Bomb -53,0,-146:-10,46,25 15,0,-285:58,46,123
```

Ima 15543 trouglova, materijala 2, slika 3; fajl 1,64 MB. U katalogu je zasebna stavka „He 111” iz [bazena](../../../../data/ww2Aircraft.json), a nije u nivoima. Autor [pasquill](https://sketchfab.com/pasquill), [izvorna stranica](https://sketchfab.com/3d-models/he111-low-poly-7fde0575493d41df913eff0cfc6ae74a).

Elise su uz vlasnikovo odobrenje [decimirane](../../../../scripts/glb-decimate.py) same (`--only`, `--keep 0 --shading 3 --tolerance .01`, slika najviše .03), sa 656 na 300 trouglova; model sada ima 15.187.

Trup je stajao pod zarotiranim čvorom, pa je brza kutija učitavača bila 1,8 puta viša od modela i avion je u igri imao raspon 12,4 m umesto 22,6 m. Transformacije čvorova upisane su u temena, a delovi (i elise) dobili su ishodište u sredini svoje kutije, elise u sredini lopatica ([pravilo](../../../../docs/OBRADA-3D.md#suvišni-delovi-i-pogrešan-položaj)); izgled je isti.

Bomba SC 250 i torpedo LT F5b koje je nosio pod trupom odvojeni su u svoje modele, [SC 250](../../weapon/bomb/sc-250/README.md) i [LT F5b](../../weapon/torpedo/lt-f5b/README.md), zasebne stavke kataloga (vlasnik); avion ih više ne nosi, a bombe koje baca crta igra.

Model je stajao kao na pisti, osovinom elisa 9,5° naviše, pa je u letu spuštao rep; ispravljen je tako da osovina bude vodoravna ([postupak](../../../../docs/OBRADA-3D.md#suvišni-delovi-i-pogrešan-položaj)), a visina u bazenu (`size`) i mesto topa preračunati su da raspon i top ostanu isti:

```
node scripts/glb-level-propeller.mjs assets/models/aircraft/heinkel-he-111-h6/model.glb
node scripts/glb-draco.mjs assets/models/aircraft/heinkel-he-111-h6/model.glb
```

Skrivene strane i naličja skinuti su [glb-without-backfaces.py](../../../../scripts/glb-without-backfaces.py) i [glb-without-hidden.py](../../../../scripts/glb-without-hidden.py), sa 14.587 na 14.245 trouglova; elise i pokretni delovi ostali su celi, a snimci iz osam uglova su isti.
