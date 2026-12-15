# Ju 88 · razdvojene bočne oznake

Vlasnikov zahtev: dve oznake na trupu [Ju 88](http://localhost:8080/pages/catalog.html#3d/avioni/junkers-ju-88) gotovo se spajaju pri pogledu odozgo. Obe su pomerene sa gornjeg zaobljenja ka bokovima, bez novih oznaka, promene jedinice ili promene geometrije.

## Priprema

`baseline.webp` čuva ugrađenu sliku 12 pre izmene, posle ranije prihvaćene promene palete. `export-uv.py` izdvaja samo brojčane UV i prostorne koordinate tela u `surface-polygons.json`, bez renderovanja. `prepare.py` lokalno uklanja stare geometrijske krstove popunom boje iz njihovog neposrednog okruženja i koristi postojeći native pixel art `assets/images/markings/cross.webp` na novim mestima, veličine 13 × 13 piksela. Ovo je tehnička obrada i premeštanje postojećih geometrijskih simbola; generator nije korišćen i nije crtana nova kamuflaža.

Centri na slici 512 × 512 pomereni su sa `(78,117)` i `(434,114)` na `(78,109)` i `(434,106)`. Na ovom konkretnom UV rasporedu pomeranje nagore na slici znači spuštanje oznake ka boku stvarnog trupa. Veličina ostaje u obuhvatu izvornih oznaka; oštri crno-svetli pikseli zamenjuju filtrirane rubove izvornika. `changed-mask.png` označava jedine dozvoljene promene, `cross-mask.png` nove oznake, a `texture.webp` završnu sliku.

Ponovljiva priprema: `python -B assets/images/sources/aircraft/ju-88-markings/prepare.py`.

## Obim i numeričke provere

Razmak centara popreko preko trupa porastao je sa oko 0,329 na 0,503 jedinice modela; između najbližih neprovidnih piksela dve oznake ostaje oko 0,355 jedinica u projekciji odozgo. Svi pikseli novih oznaka numerički su pronađeni na stvarnim UV trouglovima. Centri su niži u prostoru, uz isto približno mesto po dužini trupa.

`preparation.json` beleži hashove, položaje i razmake. Izvan maske slika je potpuno ista. U GLB-u je zamenjen samo sadržaj slike 12; preostalih 17 slika, svi binarni podaci geometrije, UV, čvorovi, materijali, elise i animacije ostaju isti. Broj trouglova, materijala, poziva za iscrtavanje i dimenzije tekstura nisu povećani.

Pregledane su samo 2D teksture i numerički podaci; pregledač i render modela nisu pokretani. Ovo nije vizuelna potvrda izgleda u katalogu. Testovi nisu pokretani.
