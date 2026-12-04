# Opel Blitz

[model.glb](model.glb) je vlasnikov `free_low_poly_opel_blitz.glb` (3. 12. 2026), sa slikama smanjenim na najviše 512 px i spojenim istovetnim materijalima. Opel Blitz sa lukovima cerade, bez platna. Fajl nije imao `metallicFactor` uz sliku metalnosti, pa je bio taman metal; postavljen je na 0. U igri je meren po dužini i širini pravog vozila, 6,02 × 2,27 m. Četiri točka su odvojena od vešanja u svoje delove `Wheel_1` do `Wheel_4`, da se okreću kad kamion vozi:

```
python -B scripts/glb-pieces-apart.py assets/models/vehicle/truck/opel-blitz/model.glb Wheel 1,1.7,.6:1.35,2.7,1.65 2.5,1.7,.6:2.85,2.7,1.65 .85,1.7,-3:1.45,2.7,-1.95 2.4,1.7,-3:3,2.7,-1.95
```

[wreck.webp](wreck.webp) je oslikana olupina, iz [prepare.py](../../../../images/sources/vehicles/3d-truck-wrecks/prepare.py).

Ima 5241 trouglova, materijala 3, slika 9; fajl 0,9 MB. U katalogu je stavka „Opel Blitz” iz [WarDebris.js](../../../../../core3d/actor/buildings/WarDebris.js), a u nivou Kraljevo leži kao olupina na putu. Autor [Ravrt](https://sketchfab.com/brzozaaa), [izvorna stranica](https://sketchfab.com/3d-models/free-low-poly-opel-blitz-74f021f18d9045fba476372bc9e18081).
