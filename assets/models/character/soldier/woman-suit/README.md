# Partizanka Mira

[model.fbx](model.fbx): kratka kosa; dvoredni sako i pantalone od istog sukna. Ima 6.783 trougla; fajl je 1,26 MB. Iz Mixamo originala skripta [prepare-partisan-women.py](../../../../../scripts/prepare-partisan-women.py) seče identifikacionu karticu sa grudi, pravi od pantalona čakšire skupljene ispod kolena nad belim vunenim čarapama, a cipele menja Savinim crnim cokulama, po [uzoru](../../../../../docs/references/ww2-yu/partizanske-uniforme/uniforme5.jpg).

Ženski lik koji je vlasnik preuzeo i rigovao u Mixamo-u (2026-12-02), posle pripreme u Blenderu (jedan mesh, 1,7 m, licem napred). Animacije su zajedničke animacije vojnika ([animations](../animations/)), a opis lika je u [PartisanWomen.js](../../../../../core3d/actor/derived/ww2/PartisanWomen.js). [Pregled](preview.png) je prva varijacija u katalogu.

Varijacije: maslinasti sako sa teget ili braon pantalonama (`teget-pantalone-4.jpg`, `braon-pantalone-4.jpg`); braon odelo je prebojeno u maslinastu boju vojnog šinjela, bela lanena majica je na grudima i između revera, a cipele su crne.

U katalogu: Vojnici › Partizani › Mira; u igri još nije.

## Art prema ilustraciji

Oba izgleda, u katalogu i u igri, koriste nacrtane džepove i dugmad: [braon pantalone](braon-pantalone-4-art.webp), [teget pantalone](teget-pantalone-4-art.webp). Promenjene su samo maskirane oblasti džepova i dugmadi; pantalone, bele čarape, bela majica i izvorni JPG fajlovi su sačuvani.

[Lice i kosa](mira-head.webp) su zajednički za oba izgleda (WebP sa gubitkom, kvalitet 90, kao fotografija: 165 KB umesto 801, bez razlike na snimcima izbliza; isto i [čakšire](braon-pantalone-4-art.webp), 120 KB umesto 510), nacrtani prema desnoj partizanki sa [uzora](../../../../../docs/references/ww2-yu/partizanske-uniforme/uniforme5.jpg). Lice je materijal 5, a kosa materijali 8 i 10; materijali 2 i 3 ostaju na izvornim mapama za obuću i belu majicu. Autorska mapa glave polazi od ugrađene kože; bela majica iz pripremljene mape `braon-pantalone-2.jpg` preneta je na nju samo spreda na grudima, do 3 cm iznad majice između revera (1,381 m visine figure), da majica bude viša (vlasnik, 2. 12. 2026).

[Izvornici, promptovi, maske i priprema](../../../../../assets/images/sources/partizani/mira-pixel-art/generation.json) čuvaju poreklo i ponovljiv postupak. [Pregled četiri strane](../../../../../assets/images/sources/partizani/mira-pixel-art/body-preview.webp) i [oba izgleda](../../../../../assets/images/sources/partizani/mira-pixel-art/looks-preview.webp) su offline Blender prikazi tela bez dodatog oružja, kape i futrole; nisu provera kataloga ili animacija. Model, UV, kostur i broj materijala ostaju isti. Skripta piše samo JPG varijante, pa ponovna priprema ne dira WebP art; nacrtani sako polazi od `-4.jpg`, pa promena boje sakoa u skripti traži i novi crtež.
