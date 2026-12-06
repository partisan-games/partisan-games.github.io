# Teren Spomenika

[model.glb](model.glb) je teren iz mape visina [yu-crop.png](../../../images/heightmaps/yu-crop.png): tačka za svaki piksel, metar od susedne, visoka kao siva boja piksela podeljena sa 36 (`heightFactor` 3). [Skript](../../../../scripts/heightmap-terrain.mjs) je mrežu sa 130.050 sažeo na 50.302 trougla, a nijedna tačka nije odstupila više od 13 cm. Rub je ostao. UV je isti kao kod pune mreže, pa ga [shader mape visina](../../../../core3d/shaders/heightmap-shader.js) boji isto. Snimci u igri pre i posle se ne razlikuju.

Fajl ima 71 KB, sa Draco sažimanjem. Pravi se ponovo komandom `node scripts/heightmap-terrain.mjs assets/images/heightmaps/yu-crop.png 3 .13 assets/models/nature/yu-crop-terrain/model.glb`, a zatim `node scripts/glb-draco.mjs`.
