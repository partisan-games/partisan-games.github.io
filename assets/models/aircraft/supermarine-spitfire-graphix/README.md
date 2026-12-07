# Supermarine Spitfire, treći model

[model.glb](model.glb) je vlasnikov `spitfire_1.0.glb` (3. 12. 2026), sa slikama smanjenim na najviše 512 px i metalnošću 0 umesto 0,87. Elisa je bila deo trupa, pa je odvojena u `Propeller_1`:

```
python -B scripts/glb-pieces-apart.py assets/models/aircraft/supermarine-spitfire-graphix/model.glb Propeller -0.7,-0.4,1.33:0.7,0.8,1.6
```

Ima 2670 trouglova, materijala 2, slika 3; fajl 0,46 MB. U katalogu je zasebna stavka „Spitfire 1.0” iz [bazena](../../../../core3d/aircraft/derived/ww2Aircraft.js), a nije u nivoima. Autor [graphix](https://sketchfab.com/graphix), [izvorna stranica](https://sketchfab.com/3d-models/spitfire-10-70c9b0d464ed49bb8a30a650fe71eb10).

Elise su uz vlasnikovo odobrenje [decimirane](../../../../scripts/glb-decimate.py) same (`--only`, `--keep 0 --shading 3 --tolerance .01`, slika najviše .03), sa 226 na 149 trouglova; model sada ima 2.593.
