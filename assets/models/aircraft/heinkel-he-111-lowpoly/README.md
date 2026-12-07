# Heinkel He 111, drugi model

[model.glb](model.glb) je vlasnikov `he111_low_poly.glb` (3. 12. 2026), sa slikama smanjenim na najviše 512 px i spojenim istovetnim materijalima. Drugi He 111 pored [FBX modela](../heinkel-he-111/model.fbx). Materijali sa `KHR_materials_pbrSpecularGlossiness` pretvoreni su u metallic-roughness. Elise su bile deo trupa, pa su odvojene u `Propeller_1` i `Propeller_2`:

```
python -B scripts/glb-pieces-apart.py assets/models/aircraft/heinkel-he-111-lowpoly/model.glb Propeller -420,190,185:-100,475,265 100,190,185:420,475,265
```

Dve bombe ispod trupa, od 1,7 i 4 m, odvojene su od trupa u čvorove `Bomb_1` i `Bomb_2` (vlasnik), pa ih [model aviona](../../../../core3d/actor/aircraft/WarplaneModel.js) skida jednu po jednu dok ih baca:

```
python -B scripts/glb-pieces-apart.py assets/models/aircraft/heinkel-he-111-lowpoly/model.glb Bomb -53,0,-146:-10,46,25 15,0,-285:58,46,123
```

Ima 15543 trouglova, materijala 2, slika 3; fajl 1,64 MB. U katalogu je zasebna stavka „He 111 lowpoly” iz [bazena](../../../../core3d/aircraft/derived/ww2Aircraft.js), a nije u nivoima. Autor [pasquill](https://sketchfab.com/pasquill), [izvorna stranica](https://sketchfab.com/3d-models/he111-low-poly-7fde0575493d41df913eff0cfc6ae74a).

Elise su uz vlasnikovo odobrenje [decimirane](../../../../scripts/glb-decimate.py) same (`--only`, `--keep 0 --shading 3 --tolerance .01`, slika najviše .03), sa 656 na 300 trouglova; model sada ima 15.187.
