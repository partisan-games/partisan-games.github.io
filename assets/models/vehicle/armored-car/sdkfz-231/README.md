# Sd.Kfz. 231

[model.glb](model.glb) je vlasnikov `sdkfz-232.glb` (3. 12. 2026), sa slikama smanjenim na najviše 512 px i spojenim istovetnim materijalima. Nemačko osmotočkaško oklopno vozilo sa topom 20 mm. Model je bio radio-vozilo Sd.Kfz. 232; okvirna antena iznad trupa i kupole, kosi štapovi na uglovima blatobrana i odstojni oklop sa nosačima i farovima ispred nosa skinuti su [skriptama](../../../../../scripts/glb-without-pieces.py), pa je to Sd.Kfz. 231:

```
python -B scripts/glb-without-parts.py assets/models/vehicle/armored-car/sdkfz-231/model.glb Object_4
python -B scripts/glb-without-pieces.py assets/models/vehicle/armored-car/sdkfz-231/model.glb 62.9,13.5,-11.4:68.5,27.8,11.4 52.7,12.5,-5.8:64.6,14.9,6.6 53,26.2,-7.8:64.2,26.9,7 -48.5,46.5,-10.2:33.5,55.4,10.2 -34.2,30.3,-12.2:-29.5,52.5,11.9 14.1,45.6,-12.1:15.1,52.9,12.3 -56.5,20.1,17.4:-48,31.4,21.9 -56.5,20.1,-22.2:-48,31.4,-17.3 46.7,20.7,17.4:55.2,32.1,21.9 46.7,20.7,-22.2:55.2,32.1,-17.3
```

U igri je meren po srednjoj razmeri dužine i širine pravog, 5,85 × 2,2 m.

Ima 4958 trouglova, materijala 6, slika 6; fajl 1,3 MB. U katalogu je zasebna stavka „Sd.Kfz. 231” iz [bazena](../../../../../core3d/actor/derived/ww2Vehicles.js), a nije u nivoima. Autor [Herdyn](https://sketchfab.com/Tomrs), [izvorna stranica](https://sketchfab.com/3d-models/sdkfz-232-d8b7eba486c64ad390b85c57082aad52).
