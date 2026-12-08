# Opel Blitz (drugi)

[model.glb](model.glb) je vlasnikov `opel_blitz.glb` (8. 12. 2026). Nemački kamion sa otvorenim sandukom, bez slika. Stigao je siv (0,5) i sjajan (hrapavost 0,2), pa je u Blenderu obojen: trup *Dunkelgrau* izdaleka, mat, rešetka hladnjaka crna, a gume šest točkova guma (trouglovi dalji od 0,62 poluprečnika od osovine); rezervni točak je srastao sa ramom i ostao u boji trupa. Mere su u centimetrima.

Skrivene strane su odnele 7464 trougla. [glb-decimate.py](../../../../../scripts/glb-decimate.py) sa `--keep 200 --texels 1 --shading 3 --tolerance .004`, binarnom pretragom: 27.888 (dalo 27.872) izgleda isto, a na 18.592, 23.232 i 25.552 bočna stranica sanduka dobija tamnu prugu senčenja, pa ostaje 27.872. Strogim granicama na 18.592 ostalo je 32.842.

Ima 27.872 trougla (od 44.648 u izvoru), materijala 3, bez slika; fajl 161 KB. Napred je +z, pa je ugao `ahead`. Razmera je po dužini i širini (6,0 × 2,2 m, [DISG](https://www.disg-ev.de/fahrzeugsammlung/opel-blitz)), koje daju istu razmeru: `size` 2,08 m. U katalogu je zasebna stavka „Opel Blitz” iz [bazena](../../../../../core3d/actor/derived/ww2Vehicles.js), a nije u nivoima. Autor [tim.akhmerov](https://sketchfab.com/tim.akhmerov), [izvorna stranica](https://sketchfab.com/3d-models/opel-blitz-2db84191428b4ac2bae885ee80cd5fed).
