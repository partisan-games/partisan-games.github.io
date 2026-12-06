# Teren Physics-vehicle

[model.glb](model.glb) je nacrtani teren iz mape visina [wiki.png](../../../images/heightmaps/wiki.png): tačka za svaki piksel, metar od susedne, visoka kao siva boja piksela podeljena sa 60 (`heightFactor` 5), kao u [getHeightData](../../../../core3d/terrain/heightmap.js). [Skript](../../../../scripts/heightmap-terrain.mjs) je mrežu sa 131.072 sažeo na 69.640 trouglova, a nijedna tačka nije odstupila više od 8 cm. Rub je ostao. Mapa ima samo 256 nivoa sive, pa je teren stepenast i sažima se slabije nego [teren Spomenika](../yu-crop-terrain/README.md): na 5 cm ostaje 94.000 trouglova.

[Physics-vehicle](../../../../scenes/physics-vehicle/Main.js) njime zamenjuje samo nacrtanu mrežu i boji je po visini kao ranije, a fizika vozi po punoj mapi visina. Kadar je pao sa 138.000–144.000 na 81.000 trouglova, a snimci pre i posle se ne razlikuju.

Fajl ima 90 KB, sa Draco sažimanjem. Pravi se ponovo komandom `node scripts/heightmap-terrain.mjs assets/images/heightmaps/wiki.png 5 .08 assets/models/nature/wiki-terrain/model.glb`, a zatim `node scripts/glb-draco.mjs`.
