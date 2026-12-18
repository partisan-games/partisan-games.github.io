# Macchi C.202 Folgore

[model.glb](model.glb) je italijanski lovac Macchi C.202 Folgore. Izvor je [„Italian Macchi C.202 Folgore”](https://sketchfab.com/3d-models/italian-macchi-c202-folgore-940a914ac88b4bc38e77110735fbb285) autora [42manako](https://sketchfab.com/42manako), CC BY 4.0. Kamuflaža i oznake su naslikane u slikama modela. Model je iz SketchUp-a, u inčima (raspon 415,2, pravi 10,58 m). U katalogu je među avionima, a u [bazenu aviona](../../../../data/ww2Aircraft.json) ima pravi raspon krila.

Iz SketchUp izvoza skinute su linije preko ivica ([glb-without-lines.py](../../../../scripts/glb-without-lines.py)), naličja koja se ne vide ([glb-without-backfaces.py](../../../../scripts/glb-without-backfaces.py)) i čvor kamere; model je pomeren da mu sredina bude u ishodištu (`center`). Napravljen je kako stoji na zemlji, nosa podignutog 13,4°, pa je ispravljen u let ([glb-level-propeller.mjs](../../../../scripts/glb-level-propeller.mjs)). Elisa je čvor `propeller-1` sa ishodištem na osi kape; u njemu su lopatice (`Blades-1`) i kapa (`Spinner-1`) odvojeno, izdvojene iz zajedničkog dela.

- **Trouglovi:** 87.812 u izvoru, 64.146 bez naličja, 36.081 posle skrivenih strana, 29.371 posle sabijanja (Meshoptimizer). Lopatice 957 → 327, prag .006, bez vidljive promene; kapa (501) ostaje cela. Telo prag .0002; granica je prag .00025 (28.035), na kom oplata repnog točka izbliza dobija zarez.
- **Fajl:** 6.561.720 → 268.360 bajtova; 5 materijala, 3 slike (najviše 512 px, WebP), 8 delova za crtanje.
- **Odvojeni delovi:** `propeller-1` (u njemu `Blades-1` i `Spinner-1`).

Završna mreža ima 20.025 trouglova i GLB od 239.328 bajtova. U dodatnom prolazu sačuvana su temena oplate repnog točka, nosa, korena krila, točkova i okvira kabine. Poređenje izbliza potvrđuje da oplata repnog točka zadržava oblik, a ispod nosa i uz koren krila nema novih proreza. Slike, mreža elise i njena osa zadržane su.
