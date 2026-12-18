# Macchi C.205 Veltro

[model.glb](model.glb) je italijanski lovac Macchi C.205 Veltro, muzejski primerak iz Volandije. Izvor je [„Macchi C.205 Veltro — Volandia display aircraft”](https://sketchfab.com/3d-models/macchi-c205-veltro-volandia-display-aircraft-73546ef4aa35430a864152e61d6174d7) autora [mgg8](https://sketchfab.com/mgg8), CC0. Kamuflaža i trobojne kokarde su naslikane u slikama modela. Mere su prave (raspon 10,58 m, dužina 8,85 m). U katalogu je među avionima, a u [bazenu aviona](../../../../data/ww2Aircraft.json) ima pravi raspon krila.

Model je napravljen kako stoji na zemlji, nosa podignutog 14,5°, pa je ispravljen u let ([glb-level-propeller.mjs](../../../../scripts/glb-level-propeller.mjs)). Elisa je čvor `propeller-1` sa ishodištem na osi kape, a u njemu su lopatice (`Blades-1`) i kapa (`Spinner-1`) odvojeno, da se smanjuju svaka za sebe. Materijali bez `metallicFactor` dobili su 0.

- **Trouglovi:** 146.294 u izvoru, 133.366 posle skrivenih strana, 36.948 posle sabijanja (Meshoptimizer). Lopatice 14.986 → 906, prag .006 u četiri prolaza, bez vidljive promene. Kapa 3.248 → 1.636, prag .001; na .002 vrh kape postaje šiljat. Telo prag .00025, pa još prolazi samo za delove sa kamuflažom; granica je prag .0003 (34.678), na kom repni točak izbliza dobija prelome.
- **Fajl:** 7.125.700 → 341.456 bajtova; 8 materijala, 9 slika (najviše 512 px, WebP), 10 delova za crtanje.
- **Odvojeni delovi:** `propeller-1` (`Blades-1`, `Spinner-1`).

Završna mreža ima 28.949 umesto 36.948 trouglova. GLB je smanjen sa 341.456 na 302.448 bajtova. Sačuvani su obodi kružnih oznaka, repni točak i kapa elise. Teksture i položaj elise su provereni.
