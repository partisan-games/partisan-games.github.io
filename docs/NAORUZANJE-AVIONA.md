# Naoružanje aviona

Oružje koje puca napred i bombe svakog 3D aviona, po varijanti koju pokazuje njegov model ili zapis u [statistikama](../core/gameplay/modelStatistics.js). Kod: [ww2Aircraft](../core3d/aircraft/derived/ww2Aircraft.js), [Spitfire](../core3d/aircraft/derived/Spitfire.js), [Messerschmitt](../core3d/aircraft/derived/Messerschmitt.js). Brzina paljbe, brzina zrna i izvori po oružju su u [weaponStatistics](../core/gameplay/weaponStatistics.js), a prikazani su na `/pages/statistike.html`.

Tačke pucanja su izmerene na modelu: gde model ima cev, uzeta je njena usta. Gde je nema, tačka je na mestu oružja na pravom avionu (poklopac motora, glavčina elise, napadna ivica krila, nos), pa je procenjena. Sva oružja pucaju zajedno, svako svojom brzinom, dok ne potroši svoju municiju. Šteta pogotka zavisi od vrste: mitraljez 7,62–7,92 mm kao pešadijski, 12,7–13 mm 100 (procena), top 20–23 mm kao 20 mm, a top 30 mm kao granata 37 mm ([durability](../core/gameplay/durability.js)).

Municija je po cevi. „p“ znači procenjeno; ostalo je iz izvora ispod.

| Avion | Varijanta | Napred | Bombe |
|---|---|---|---|
| Bf 109 E-3 | E-3 | 2 × MG 17 na poklopcu motora (1.000 p), 2 × MG FF u krilima (60 p) | nema |
| Bf 109 (osnovni) | K-4 | 2 × MG 131 na poklopcu (300), MK 108 kroz glavčinu (65), 2 × MG 151/20 u gondolama ispod krila (135) | nema; gondole i bomba su odvojeni kompleti |
| Bf 109 lowpoly | G-6 | 2 × MG 131 na poklopcu (300 p), MG 151/20 kroz glavčinu (200 p) | 1 × SC 250 |
| Fw 190 | A-5 | 2 × MG 17 na poklopcu (900 p), 2 × MG 151/20 u korenu krila (250), 2 × MG FF/M u krilima (90 p) | 1 ispod trupa |
| Bf 110 | G-2 | 4 × MG 17 u nosu (1.000), 2 × MG 151/20 ispod nosa (300 p) | 2 × SC 250 p |
| Ju 87 lowpoly | D-3 | 2 × MG 17 u krilima, van stajnog trapa (500 p) | 5: SC 250 i 4 × SC 50 |
| Ju 88 | A-4 | 2 × MG 81J posade, u vetrobranu i gondoli, pucaju napred (1.000) | 4 spolja |
| Do 17 | Z-2 | 2 × MG 15 posade, u vetrobranu i ostakljenom nosu, pucaju napred (375 p, pet doboša) | 4 × SC 250 |
| He 111 lowpoly | H-6 | MG FF posade u nosu (180 p) | 8 × SC 250 |
| He 70 | F-2 | nema | 6 × 50 kg |
| Hs 123 | A-1 | 2 × MG 17 u nosu (500) | 4 × SC 50 |
| Potez 25 | jugoslovenski, licenca Ikarus | 2 × Vickers 7,7 napred (500); Lewis pozadi igra ne gađa | 200 kg, kao 4 × 50 kg |
| Hs 129 | B-2 | 2 × MG 17 (500 p) i 2 × MG 151/20 (125 p) sa strana trupa | 4 × SC 50 |
| Fieseler Storch | C-2 | nema | nema |
| Fiat G.50 | bis | 2 × Breda-SAFAT 12,7 na poklopcu (150) | 2 p |
| Spitfire, sva tri modela | Mk Vc, 352. (jugoslovenska) eskadrila | 2 × Hispano u krilima, gde model ima cevi (120), 4 × Browning .303 spolja od njih (350) | 2 × 250 lb |
| P-51 Mustang | D | 6 × AN/M2 .50 u krilima (380 unutrašnji, 270 ostali) | 2 |
| P-47 Thunderbolt | D | 8 × M2 .50 u krilima (425), mesto procenjeno | 3: 2 × 1.000 lb pod krilima i 500 lb pod trupom |
| P-38 Lightning | L | 4 × AN/M2 .50 (500) i Hispano M2 (150) u nosu | 2 |
| B-25 lowpoly | J sa staklenim nosom | 2 × .50 u nosu (300 p), 4 × .50 u paketima uz kabinu (400 p) | 6 × 500 lb |
| Jak-9 | osnovni | ShVAK kroz glavčinu (120), UBS na poklopcu (200) | nema |
| Il-2, oba modela | 1943 | 2 × VJa-23 (150) i 2 × ŠKAS (750) u krilima | 4 × FAB-100; rakete se ne ispaljuju |

Izvori: stranice Vikipedije za svaki avion ([Bf 109 varijante](https://en.wikipedia.org/wiki/Messerschmitt_Bf_109_variants), [Fw 190](https://en.wikipedia.org/wiki/Focke-Wulf_Fw_190), [Bf 110](https://en.wikipedia.org/wiki/Messerschmitt_Bf_110), [Ju 87](https://en.wikipedia.org/wiki/Junkers_Ju_87), [Ju 88](https://en.wikipedia.org/wiki/Junkers_Ju_88), [He 111](https://en.wikipedia.org/wiki/Heinkel_He_111), [Do 17](https://en.wikipedia.org/wiki/Dornier_Do_17), [He 70](https://en.wikipedia.org/wiki/Heinkel_He_70), [Hs 123](https://en.wikipedia.org/wiki/Henschel_Hs_123), [Potez 25](https://en.wikipedia.org/wiki/Potez_25), [Hs 129](https://en.wikipedia.org/wiki/Henschel_Hs_129), [Storch](https://en.wikipedia.org/wiki/Fieseler_Fi_156_Storch), [G.50](https://en.wikipedia.org/wiki/Fiat_G.50_Freccia), [Spitfire](https://en.wikipedia.org/wiki/Supermarine_Spitfire_(early_Merlin-powered_variants)), [352. eskadrila](https://en.wikipedia.org/wiki/No._352_Squadron_RAF), [P-51](https://en.wikipedia.org/wiki/North_American_P-51_Mustang), [P-47](https://en.wikipedia.org/wiki/Republic_P-47_Thunderbolt), [P-38](https://en.wikipedia.org/wiki/Lockheed_P-38_Lightning), [B-25](https://en.wikipedia.org/wiki/North_American_B-25_Mitchell), [Jak-9](https://en.wikipedia.org/wiki/Yakovlev_Yak-9), [Il-2](https://en.wikipedia.org/wiki/Ilyushin_Il-2)).

Nesigurno: Potez 25 ima u infoboksu dva Vickersa, a broj metaka nije nađen, pa je uzeto 500 kao kod Hs 123; 352. eskadrila je bacala bombe po fotografiji, bez zapisa o teretu; teret G.50 bis nije nađen; za K-4 izvori daju bombu od 250 ili 500 kg.
