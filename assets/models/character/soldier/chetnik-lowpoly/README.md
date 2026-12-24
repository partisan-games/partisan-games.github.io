# Četnički strelac, jednostavan

[model.fbx](model.fbx) je zajedničko rigovano telo sa 650 trouglova, zatvorenim temenom i opasačem bez zadnje torbice. [headwear.glb](headwear.glb) sadrži šubaru i šajkaču, po 128 trouglova već modelovanih u koordinatama kosti glave. Telo i pokrivala dele [pixel art atlas od 512 × 512 px](1507eda0.webp) sa uniformom i [kokardom](../soviet-partisan/chetnik-cockade-m72.webp). [Definicija modela i dodataka](../../../../../core3d/actor/derived/ww2/ChetnikLowpoly.js).

U [katalogu](http://localhost:8080/pages/katalog.html#3d/vojnici/cetnici/cetnik-lowpoly) strelac počinje sa šubarom, a obe kape mogu da se skinu ili zamene među dodacima. U Oštrelju mitraljesci nose šubare, a strelci i bombaši šajkače.

Likovni uzor za čitljivu liniju zatvorenih usana i odnos nosa i brkova je Van Gogov [autoportret iz 1889.](https://www.nga.gov/artworks/106382-self-portrait), a za pad brade ispod vilice [portret Žozefa Rulena](https://www.moma.org/collection/works/79105).

Čišćenje postojećim `fbx-prune.py` i `fbx-lighten.py` smanjilo je FBX sa 105.574 na 103.250 B. Provera `fbx-compare.mjs` prolazi.
