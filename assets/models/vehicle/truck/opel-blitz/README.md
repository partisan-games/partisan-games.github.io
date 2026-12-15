# Opel Blitz

[model.glb](model.glb) je vlasnikov `free_low_poly_opel_blitz.glb` (3. 12. 2026), sa slikama smanjenim na najviše 512 px i spojenim istovetnim materijalima, sa upola manje trouglova (`glb-decimate.py -- model.glb 2620 --keep 64 --texels 1 --shading 3 --tolerance .02`, bez razlike na snimcima; ranija verzija od 1.087 trouglova lomila je kabinu i točkove). Opel Blitz sa lukovima cerade, bez platna. Fajl nije imao `metallicFactor` uz sliku metalnosti, pa je bio taman metal; postavljen je na 0. U igri je meren po dužini i širini pravog vozila, 6,02 × 2,27 m. Četiri točka su odvojena od vešanja u svoje delove `Wheel_1` do `Wheel_4`, da se okreću kad kamion vozi:

```
python -B scripts/glb-pieces-apart.py assets/models/vehicle/truck/opel-blitz/model.glb Wheel 1,1.7,.6:1.35,2.7,1.65 2.5,1.7,.6:2.85,2.7,1.65 .85,1.7,-3:1.45,2.7,-1.95 2.4,1.7,-3:3,2.7,-1.95
```

[wreck.webp](wreck.webp) je oslikana olupina, iz [prepare.py](../../../../images/sources/vehicles/3d-truck-wrecks/prepare.py).

Ima 2.562 trougla (od 5.241), materijala 3, slika 9; fajl je 144 KB (od 266 KB): sve slike sem boje, normale i emisije kabine su na 256 px (metalnost, prozori, boja i normala vešanja), a boja kabine i vozila ostaje na 512 px. U katalogu je stavka „Opel Blitz” iz [WarDebris.js](../../../../../core3d/actor/buildings/WarDebris.js), u nivou Kraljevo leži kao olupina na putu, a u Ratweeku vozi u kolonama. Autor [Ravrt](https://sketchfab.com/brzozaaa), [izvorna stranica](https://sketchfab.com/3d-models/free-low-poly-opel-blitz-74f021f18d9045fba476372bc9e18081). Znak za prikolicu na krovu kabine je skinut (vlasnik).

Pixel art je podrazumevani izgled (`scripts/pixel-models.py opel-blitz`); original bez krstova na vratima je u `art-source/`. Krstovi su dodaci u `data/markings.json`, uz partizanske zvezde na istim mestima.

Skrivene strane i naličja [model.glb](model.glb) skinuti su [glb-without-backfaces.py](../../../../../scripts/glb-without-backfaces.py) i [glb-without-hidden.py](../../../../../scripts/glb-without-hidden.py), sa 2.610 na 2.500 trouglova; delovi koji se pomeraju ostali su celi, a snimci iz osam uglova su isti.

## Priprema materijala vozila

Potvrđeno crna emisivna mapa trupa uklonjena je zajedno sa faktorom emisije, pa efektivna emisija ostaje nula. Zatim je uklonjena samo oslobođena slika i tekstura. GLB je manji za 276 bajtova, a registrovani izvorni izgled za 272. UV, normale i komprimovani geometrijski tokovi čuvaju iste bajtove. Prikaz je upoređen u katalogu. [Ulazi, ponovljivi postupak i merenja](../../../../images/sources/vehicles/material-review/README.md).
