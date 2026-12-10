# Fieseler Fi 156 Storch

[model.glb](model.glb) je vlasnikov `german_aircraft_fi56.glb` (3. 12. 2026), sa slikama smanjenim na najviše 512 px. Nemački laki izviđač. Elisa je bila deo trupa, pa je odvojena u `Propeller_1`:

```
python -B scripts/glb-pieces-apart.py assets/models/aircraft/fieseler-fi-156-storch/model.glb Propeller -40,90,-160:40,232,-135
```

Ima 8432 trouglova, materijala 2, slika 4; fajl 189 KB (od 314 KB): slike metalnosti/hrapavosti i normala su na 256 px, a slika boje i oznake ostaju na 512 px, jer se na 256 px gube krstovi i zakivci. U katalogu je zasebna stavka „Fieseler Storch” iz [bazena](../../../../data/ww2Aircraft.json), a nije u nivoima. Autor [rajibkc](https://sketchfab.com/rajibkc), [izvorna stranica](https://sketchfab.com/3d-models/german-aircraft-fi56-3ee46c7843f9487194f0be50e0a23e8f).

Senke u uglovima su upečene ([skript](../../../../scripts/glb-bake-occlusion.py), `--moving=Propeller_1`), da bez slike, u jednoj boji, ne bude ravna mrlja (vlasnik). Slika hrapavosti (oko 0,27) davala je trupu izgled plastike (vlasnik), pa je skinuta, a hrapavost je 0,9; ostale su 3 slike, a fajl je 161 KB.

Elise su uz vlasnikovo odobrenje [decimirane](../../../../scripts/glb-decimate.py) same (`--only`, `--keep 0 --shading 3 --tolerance .01`, slika najviše .03), sa 512 na 270 trouglova; model sada ima 8.190.
