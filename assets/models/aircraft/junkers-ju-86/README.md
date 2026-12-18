# Junkers Ju 86

[model.glb](model.glb) je nemački dvomotorni bombarder Junkers Ju 86, sa oznakom 0155. Izvor je [„Junkers Ju 86 — 0155”](https://sketchfab.com/3d-models/junkers-ju-86-0155-5f05bbe0cbd74c308be7bc9761cf991a) autora [mgg8](https://sketchfab.com/mgg8), CC0. Kamuflaža i oznake su naslikane u slikama modela; oznake su švedske (tri krune, slovo A), a ne mađarske, kakve su nosili Ju 86 K-2 Mađarske u Aprilskom ratu 1941; mađarskih oznaka u projektu nema, pa model nema oznake kao dodatke. Mitraljezi nisu modelovani. Raspon je 22,3 m u fajlu (pravi 22,5 m), dužina 17,9 m. U katalogu je među avionima, a u [bazenu aviona](../../../../data/ww2Aircraft.json) ima pravi raspon krila.

Model je napravljen kako stoji na zemlji, nosa podignutog 11,2°, pa je ispravljen u let ([glb-level-propeller.mjs](../../../../scripts/glb-level-propeller.mjs)). Dve elise su čvorovi `propeller-1` (levi motor) i `propeller-2` (desni), svaki sa ishodištem na osi svoje kape; u svakom su lopatice (`Blades-k`, iz zajedničkog dela) i plava kapa (`Spinner-k`, iz zajedničkog čvora kapa) odvojeno. Materijali bez `metallicFactor` dobili su 0.

- **Trouglovi:** 140.492 u izvoru, 124.477 posle skrivenih strana, 34.119 posle sabijanja (Meshoptimizer). Lopatice (po 216) i kape (po 400) ostaju cele. Telo prag .00015 u ponovljenim prolazima; granica je prag .0002 (32.185), na kom repni točak izbliza postaje uglast.
- **Fajl:** 7.038.492 → 314.596 bajtova; 9 materijala, 13 slika (najviše 512 px, WebP gde je manji), 12 delova za crtanje.
- **Odvojeni delovi:** `propeller-1`, `propeller-2` (u svakom `Blades-k` i `Spinner-k`).

Završna mreža ima 29.202 umesto 34.119 trouglova. GLB je smanjen sa 314.596 na 285.608 bajtova. Zaštićeni su kružne oznake, stakleni nos, kružna antena i točkovi. Obe elise ostale su na istim osama.

[Kataloška stavka](../../../../pages/catalog.html#3d/avioni/junkers-ju-86) sada koristi mrežu od **6.063 trougla i 99.852 bajta**. Svih 13 slika preuzeto je iz prethodnog GLB-a bez ponovnog kodiranja. Oplata je pojednostavljena po sklopovima, stakla po oknima, a gume, obodi motora, antena, oznake ispod krila i kape elisa obrađeni su zasebno. Lopaticama su sačuvani oblik i žuti vrhovi. Izbliza su zaobljenja nosa i sitni detalji podvozja uglastiji.
