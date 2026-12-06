# Zidovi od džakova

Vlasnikovi `sandbag_wall_01`, `02` i `05` sa Sketchfab-a (ugrađeni metapodaci navode autora [Pypunk](https://sketchfab.com/PieterSnauwaert)), preuzeti 2026-12-06. Džak je dug 22 jedinice modela, pa je jedinica 2,5 cm, kao džak od 55 cm.

| Fajl | Oblik | Mere (d × š × v) | Trouglova |
|---|---|---|---|
| [straight.glb](straight.glb) | ravan, jedan džak debeo | 3,98 × 0,30 × 0,90 m | 1.176 → 850 |
| [arc.glb](arc.glb) | luk | 3,66 × 1,22 × 0,90 m | 1.176 → 850 |
| [arc-stepped.glb](arc-stepped.glb) | luk sa stepenastim krajem | 3,68 × 0,83 × 0,90 m | 756 → 570 |

Svaki je u metrima, dužinom po X, sredinom na tlu, sa jednim materijalom bez metalnosti i hrapavosti iz slike (izvor 02 i 05 je u *specular-glossiness* zapisu, koji three.js ne čita). Prošli su [obavezne optimizacije](../../../../docs/OBRADA-3D.md#obavezne-optimizacije): slika 512 px u WebP-u, spojena temena, [decimacija](../../../../scripts/glb-decimate.py) sa `--texels 1 --shading 3 --tolerance .01` (snimci pre i posle isti; na 300 trouglova se džakovi raspadaju u ploče) i Draco.

U katalogu su „Zid od džakova“, „Luk od džakova“ i „Stepenasti luk džakova“ u grupi Scenografija → Zakloni ([SandbagWalls](../../../../core3d/actor/buildings/SandbagWalls.js)).
