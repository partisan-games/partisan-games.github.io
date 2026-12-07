# Henschel Hs 129

[model.glb](model.glb) je vlasnikov `german_ww2_bomber_henschel.glb` (3. 12. 2026), sa slikama smanjenim na najviše 512 px i spojenim istovetnim materijalima. Nemački jurišnik, sa dugim topom ispod nosa. Istorijski sporan: izvori ga navode u Tunisu i na Istočnom frontu, a ne na jugoslovenskom ratištu. Lopatice i kape elisa su bile u dva zajednička dela, pa su odvojene i spojene u `Propeller_1` i `Propeller_2`:

```
python -B scripts/glb-pieces-apart.py assets/models/aircraft/henschel-hs-129/model.glb Blades -300,0,-7000:1100,6000,-1600 -300,0,2000:1100,6000,7400
python -B scripts/glb-pieces-apart.py assets/models/aircraft/henschel-hs-129/model.glb Spinner -100,2250,-4400:1300,3450,-3250 -100,2250,4400:1300,3450,5550
python -B scripts/glb-group-nodes.py assets/models/aircraft/henschel-hs-129/model.glb Propeller_1 Blades_1 Spinner_1
python -B scripts/glb-group-nodes.py assets/models/aircraft/henschel-hs-129/model.glb Propeller_2 Blades_2 Spinner_2
```

Materijal `heengine`, oko pola modela (motori i delovi trupa), imao je za boju fotografiju neba za odsjaj, pa je avion bio bled: sada ima tamni ton svoje kamuflaže, izmeren na slici trupa (sRGB 89, 94, 90), a filter je izgubio slučajno svetljenje (`emissiveTexture`).

Dužina u igri je 10,9 m, a ne 9,75, jer top viri ispred nosa.

Ima 12564 trouglova, materijala 12, slika 6; fajl 0,85 MB. U katalogu je zasebna stavka „Hs 129” iz [bazena](../../../../core3d/aircraft/derived/ww2Aircraft.js), a nije u nivoima. Autor [mudroljub](https://sketchfab.com/mudroljub), [izvorna stranica](https://sketchfab.com/3d-models/german-ww2-bomber-henschel-2ab32e5ad85d4bcdb32ee6e3ad793d9f).

Elise su uz vlasnikovo odobrenje [decimirane](../../../../scripts/glb-decimate.py) same (`--only`, `--keep 0 --shading 3 --tolerance .01`, slika najviše .03), sa 2.372 na 432 trouglova; model sada ima 10.091.
