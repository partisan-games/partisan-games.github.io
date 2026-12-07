# Messerschmitt Bf 109, drugi model

[model.glb](model.glb) je vlasnikov `messerschmitt_bf.109.glb` (3. 12. 2026), sa spojenim istovetnim materijalima. Drugi Bf 109 pored [osnovnog](../messerschmitt-bf-109/model.glb), bez slika, samo u bojama sive kamuflaže sa žutim nosem. Tri lopatice i kapa elise bile su zasebni delovi, pa su spojene pod `Propeller`, da se okreću zajedno:

```
python -B scripts/glb-group-nodes.py assets/models/aircraft/messerschmitt-bf-109-lowpoly/model.glb Propeller Propeller_10 Propeller.001_11 Propeller.002_12 Cone_3
```

Ima 3280 trouglova, materijala 7, slika 0; fajl 0,29 MB. U katalogu je zasebna stavka „Bf 109 lowpoly” iz [bazena](../../../../core3d/aircraft/derived/ww2Aircraft.js), a nije u nivoima. Autor [HummeL](https://sketchfab.com/HummeL_AL), [izvorna stranica](https://sketchfab.com/3d-models/messerschmitt-bf109-ef00da0c2d934da88ab4a62e597ad1b8).

Elise su uz vlasnikovo odobrenje [decimirane](../../../../scripts/glb-decimate.py) same (`--only`, `--keep 0 --shading 3 --tolerance .01`, slika najviše .03), sa 552 na 312 trouglova; model sada ima 3.040.
