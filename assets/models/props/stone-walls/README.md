# Suvozidi

Kameni zidovi bez maltera iz kompleta za štampu „3D Breed JOD WW2 Terrain” (vlasnikova Telegram arhiva, 2026-12-14); u katalogu kao [StoneWalls](../../../../core3d/actor/buildings/StoneWalls.js), a nisu u nivoima.

Razmera 1:45 je merena po buretu iz istog kompleta (19,4 mm, bure od 200 l je visoko 0,88 m): zid je visok 0,81 m i debeo oko 0,7 m sa postoljem od šuta; ugao zauzima 1,12 × 1,14 m. Modeli su u metrima, na tlu, sa sredinom u ishodištu.

Sabijeni su na STL izvoru ([stl-decimate.py](../../../../scripts/stl-decimate.py)) na 1.000 trouglova, a dugi zidovi na 2.000 (vlasnik), pa je [stl-bake-lowpoly.py](../../../../scripts/stl-bake-lowpoly.py) na njih ispekao reljef i senke procepa punog modela u dve slike od 512 px (normal mapa i siva senka koju množi boja materijala): kamenje ostaje oblo, a bez slika bi bilo uglasto. Boja je krečnjačka siva (`STONE` u [paint-vehicles.py](../../../../scripts/paint-vehicles.py)), slike su WebP, pa Draco. Ranija granica bez slika, po snimcima kratkog zida, bila je 9.237 trouglova.

| Fajl | Mere (d × š × v) | Trouglova | Veličina |
|---|---|---|---|
| [short.glb](short.glb) | 2,27 × 0,69 × 0,81 m | 94.596 → 1.000 | 167 KB |
| [short-broken.glb](short-broken.glb) | 2,16 × 0,69 × 0,81 m | 67.174 → 1.000 | 144 KB |
| [long.glb](long.glb) | 3,60 × 0,71 × 0,82 m | 149.964 → 2.000 | 205 KB |
| [long-end-broken.glb](long-end-broken.glb) | 3,05 × 0,71 × 0,82 m | 106.920 → 2.000 | 186 KB |
| [corner.glb](corner.glb) | 1,12 × 0,81 × 1,15 m | 66.894 → 1.000 | 154 KB |
| [corner-broken.glb](corner-broken.glb) | 1,12 × 0,81 × 1,14 m | 53.008 → 1.000 | 137 KB |

Iz istog kompleta su izbačeni šest skoro istih varijanti zidova i sanduci (vlasnik), a nisu uvezeni bure, džakovi, betonske prepreke i ruševine kuća: te vrste već imamo, lakše i sa teksturom.
