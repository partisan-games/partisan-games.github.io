# Sd.Kfz. 231

[model.glb](model.glb) je vlasnikov `sdkfz-232.glb` (3. 12. 2026), sa slikama smanjenim na najviše 512 px i spojenim istovetnim materijalima. Nemačko osmotočkaško oklopno vozilo sa topom 20 mm. Model je bio radio-vozilo Sd.Kfz. 232; okvirna antena iznad trupa i kupole, kosi štapovi na uglovima blatobrana i odstojni oklop sa nosačima i farovima ispred nosa skinuti su [skriptama](../../../../../scripts/glb-without-pieces.py), pa je to Sd.Kfz. 231:

```
python -B scripts/glb-without-parts.py assets/models/vehicle/armored-car/sdkfz-231/model.glb Object_4
python -B scripts/glb-without-pieces.py assets/models/vehicle/armored-car/sdkfz-231/model.glb 62.9,13.5,-11.4:68.5,27.8,11.4 52.7,12.5,-5.8:64.6,14.9,6.6 53,26.2,-7.8:64.2,26.9,7 -48.5,46.5,-10.2:33.5,55.4,10.2 -34.2,30.3,-12.2:-29.5,52.5,11.9 14.1,45.6,-12.1:15.1,52.9,12.3 -56.5,20.1,17.4:-48,31.4,21.9 -56.5,20.1,-22.2:-48,31.4,-17.3 46.7,20.7,17.4:55.2,32.1,21.9 46.7,20.7,-22.2:55.2,32.1,-17.3
```

U igri je meren po srednjoj razmeri dužine i širine pravog, 5,85 × 2,2 m.

Slika je Dunkelgelb; bez nje je u boji vozila iz bazena (Dunkelgrau). Gume su trouglovi iz leve polovine slike točkova (gazišta), premešteni u materijal `tyre` sa istom slikom, a bez slike gumene boje (`BARE_COLOURS` u [paint-vehicles.py](../../../../../scripts/paint-vehicles.py)); felne su u boji trupa:

```
node scripts/glb-uv-to-material.mjs model.glb wheell1all_wheels01.mtl.001 0,0,.56,1 tyre
```

[german-dunkelgrau.glb](german-dunkelgrau.glb) je nemačka Dunkelgrau varijacija po uzoru na [Panhard 178](../panhard-178/README.md): ista geometrija, UV i materijali, a slike su jedan čist ton (61, 64, 66), gume (34, 34, 32), samo sa crtežom ploča (zakivci, poklopci, ivice) iz Dunkelgelb slika, bez prljavštine i senki fotografije; crni otvori ostaju tamniji. Po 48 boja, bez ditheringa, lossless WebP ([skript](../../../../../scripts/glb-dunkelgrau-variant.py)). Bazen i katalog prikazuju samo nju; [model.glb](model.glb) je izvor za skripte.

Oznake su [dodaci](../../../../../data/markings.json): krst na rešetki motora pozadi, gde ga je slika imala, i na kosoj bočnoj ploči ispod kupole, sa obe strane, a uz nemačke i partizanske zvezde na istim mestima. Slika je imala bočni krst samo levo, preko ivice ploče, 7 jedinica; dodaci su 4,5, najveći kvadrat ravne ploče na tom mestu, izmeren zracima. Iz slike [model.glb](model.glb) su obrisani, a mesta su izračunata iz UV-a.

Ima 4958 trouglova, materijala 7, slika 6; fajl 0,13 MB. U katalogu je zasebna stavka „Sd.Kfz. 231” iz [bazena](../../../../../data/ww2Vehicles.json), a nije u nivoima. Autor [Herdyn](https://sketchfab.com/Tomrs), [izvorna stranica](https://sketchfab.com/3d-models/sdkfz-232-d8b7eba486c64ad390b85c57082aad52).

Točkovi [german-dunkelgrau.glb](german-dunkelgrau.glb) su zasebni delovi `wheel-<osovina>-<strana>` ([glb-wheels.py](../../../../../scripts/glb-wheels.py)), da se u igrama i katalogu okreću i da prednji skreću; izgled je isti kao pre reza, a cela vozila se biraju u [Vožnji za Split](../../../../../scenes/dalmatia/README.md).
