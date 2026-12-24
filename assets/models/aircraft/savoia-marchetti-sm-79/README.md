# Savoia-Marchetti SM.79 Sparviero

[model.glb](model.glb) je italijanski trimotorni bombarder Savoia-Marchetti SM.79 Sparviero, sa oznakom 27-2. Izvor je [„Savoia-Marchetti SM.79 Sparviero — 27-2”](https://sketchfab.com/3d-models/savoia-marchetti-sm79-sparviero-27-2-b60a57a55e964bce8401ad999518e810) autora [mgg8](https://sketchfab.com/mgg8), CC0. Kamuflaža i oznake su naslikane u slikama modela. Raspon je pravi (21,2 m), dužina 15,7 m. U katalogu je među avionima, a u [bazenu aviona](../../../../data/ww2Aircraft.json) ima pravi raspon krila.

Model je napravljen kako stoji na zemlji, nosa podignutog 11,3°, pa je ispravljen u let ([glb-level-propeller.mjs](../../../../scripts/glb-level-propeller.mjs)). Tri elise su čvorovi `propeller-1` (nos), `propeller-2` i `propeller-3` (krila), svaki sa ishodištem na osi svoje kape; u svakom su lopatice (`Blades-k`, iz zajedničkog dela) i crvena kapa (`Spinner-k`, iz zajedničkog čvora kapa) odvojeno. Materijali bez `metallicFactor` dobili su 0.

- **Trouglovi:** 155.729 u izvoru, 117.336 posle skrivenih strana, 40.408 posle sabijanja (Meshoptimizer). Lopatice 15.731 → 2.561, prag .006 u tri prolaza, bez vidljive promene; kape (po 320) ostaju cele. Telo prag .00018, pa još prolazi samo za delove sa kamuflažom; granica je prag .00021 (38.206), na kom repni točak izbliza postaje uglast.
- **Fajl:** 8.834.824 → 510.536 bajtova; 14 materijala, 15 slika (najviše 512 px, WebP gde je manji), 19 delova za crtanje.
- **Odvojeni delovi:** `propeller-1`, `propeller-2`, `propeller-3` (u svakom `Blades-k` i `Spinner-k`).

Završna mreža ima 25.496 umesto 40.408 trouglova. GLB je smanjen sa 510.536 na 443.016 bajtova. Zaštićeni su vrhovi krila i obodi motora. Proverene su sve tri elise, podvozje, kabina i oznake. Na vrhu krila izbliza preklapaju se plohe kamuflaže i donje boje i na polaznom modelu.
