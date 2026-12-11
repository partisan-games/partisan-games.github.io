# Lak teren Physics-vehicle

[model.glb](model.glb) je nacrtani teren iz [wiki-smooth.png](../../../images/heightmaps/wiki-smooth.png), mape visina [wiki.png](../../../images/heightmaps/wiki.png) zaglađene Gausovim zamućenjem (sigma 1,5 piksela), da nestanu stepenice od 256 nivoa sive. Po istoj mapi vozi i fizika, pa se nacrtano i fizičko tlo razlikuju prosečno 9 cm, a najviše 75 cm. [Skript](../../../../scripts/heightmap-terrain.mjs) je mrežu sa 131.072 sažeo na 5.732 trougla, ređe gde je ravno; fajl ima 14 KB sa Draco sažimanjem.

Pravi se ponovo:

```
node -e "require('sharp')('assets/images/heightmaps/wiki.png').blur(1.5).greyscale().png({compressionLevel:9}).toFile('assets/images/heightmaps/wiki-smooth.png')"
node scripts/heightmap-terrain.mjs assets/images/heightmaps/wiki-smooth.png 5 .3 assets/models/nature/wiki-smooth-terrain/model.glb
node scripts/glb-draco.mjs assets/models/nature/wiki-smooth-terrain/model.glb
```
