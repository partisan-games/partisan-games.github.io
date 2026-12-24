# Macchi C.200 Saetta

[model.glb](model.glb) je italijanski lovac Macchi C.200 Saetta, muzejski primerak iz Daytona sa oznakama 372-5. Izvor je [„Macchi C.200 Saetta — Dayton display aircraft”](https://sketchfab.com/3d-models/macchi-c200-saetta-dayton-display-aircraft-1efaf6881ec34403bf89abb853b7f7a2) autora [mgg8](https://sketchfab.com/mgg8), CC0. Kamuflaža i oznake su naslikane u slikama modela. Mere su prave (raspon 10,58 m, dužina 8,19 m). U katalogu je među avionima, a u [bazenu aviona](../../../../data/ww2Aircraft.json) ima pravi raspon krila.

Model je napravljen kako stoji na zemlji, nosa podignutog 13,8°, pa je ispravljen u let ([glb-level-propeller.mjs](../../../../scripts/glb-level-propeller.mjs)). Elisa je izdvojena iz zajedničkog dela u čvor `propeller-1` sa ishodištem na osi kape, a u njemu su lopatice (`Blades-1`) i kapa (`Spinner-1`) odvojeno, da se smanjuju svaka za sebe. Materijali bez `metallicFactor` dobili su 0.

- **Trouglovi:** 171.250 u izvoru, 150.148 posle skrivenih strana, 42.382 posle sabijanja (Meshoptimizer). Lopatice 14.682 → 1.030, prag .006 u četiri prolaza, bez vidljive promene; kapa (400) ostaje cela. Telo prag .00025, pa još dva prolaza samo za delove sa kamuflažom; granica je prag .0003 (oko 40.400), na kom repni točak izbliza dobija prelome.
- **Fajl:** 9.028.124 → 448.696 bajtova; 8 materijala, 9 slika (najviše 512 px, WebP gde je manji), 10 delova za crtanje.
- **Odvojeni delovi:** `propeller-1` (`Blades-1`, `Spinner-1`).

Završna mreža ima 31.431 trougao i GLB od 395.944 bajta. Dodatno sabijanje uz zaključana temena čuva repni točak, glavne točkove, obod motora i oplatu ispod oznaka. Plohe bočne oznake i naleganje na trup provereni su iz istih uglova, jer jače sabijanje bez zaštite probija ivicu oznake. Staklo kabine i elisa izuzeti su iz dodatnog smanjenja, a sve slike su zadržane.
