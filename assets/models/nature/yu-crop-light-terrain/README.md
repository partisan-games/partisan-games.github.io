# Lak teren Spomenika

[model.glb](model.glb) je teren [Spomenika](../../../../scenes/spomeniks/README.md) iz mape visina [yu-crop.png](../../../images/heightmaps/yu-crop.png): tačka za svaki piksel, metar od susedne, visoka kao siva boja piksela podeljena sa 12. [Skript](../../../../scripts/heightmap-terrain.mjs) je mrežu sa 130.050 sažeo na 10.702 trougla, ređe gde je ravno; rub je ostao, a UV je isti kao kod pune mreže, pa ga [shader mape visina](../../../../core3d/shaders/heightmap-shader.js) boji po istoj slici. Od pune mreže odstupa prosečno 16 cm, a najviše 1,81 m, na strmim padinama. Fajl ima 24 KB sa Draco sažimanjem. Ređa mreža, 4.962 trougla (greška 1, prosečno 30 cm, najviše 3,22 m), izgleda loše (vlasnik).

Zamenio je teren od 50.302 trougla (vlasnik).

Pravi se ponovo:

```
node scripts/heightmap-terrain.mjs assets/images/heightmaps/yu-crop.png 3 .5 assets/models/nature/yu-crop-light-terrain/model.glb
node scripts/glb-draco.mjs assets/models/nature/yu-crop-light-terrain/model.glb
```
