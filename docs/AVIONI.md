# Avioni

## Avioni na jugoslovenskom ratištu

Ovde su tipovi aviona koji su od aprila 1941. do maja 1945. leteli nad Jugoslavijom, kod bilo koje vojske. Samo oni mogu u nivoe, i po ovom spisku se proverava svaki novi model ([uvoz](../.agents/skills/game-asset-import/SKILL.md)). Za Aprilski rat izvor navodi raspored snaga, pa tip nije potvrđen za svaku borbu.

Avioni, njihove vojske, varijante, mesta, vreme i izvori su zapisi u [aircraft](../data/theatre/aircraft.json), a ljudima ih kao tabelu prikazuje [enciklopedija](../pages/avioni.html), gde svaki tip koji ima 3D model vodi na njega u katalogu; 2D modeli se tu ne navode. Polje `statistics` imenuje zapise tipa u [modelStatistics](../data/modelStatistics.json), iz kojih tabela aviona prikazuje brzinu, praznu masu, snagu motora, naoružanje, bombe, posadu i verziju modela. Avion kog nije bilo na ratištu ima zapis samo kad ima model u katalogu, sa `outOfWar` i napomenom u „Gde i kada”, a tabela ga ne prikazuje (vlasnik).

Vojske su Kraljevsko vazduhoplovstvo, Luftwaffe, Regia Aeronautica, mađarsko, bugarsko, vazduhoplovstvo NDH, partizansko sa 351. i 352. eskadrilom RAF-a, Balkansko vazduhoplovstvo RAF-a (BAF), 15. vazduhoplovna armija SAD i sovjetski odred. Avion bez mesta i vremena kod Kraljevine je iz Aprilskog rata, a kod NDH iz borbi protiv partizana u Hrvatskoj i Bosni, 1941–1945.

Spitfire Mk IV nije bio serijski lovac: tu oznaku je nosio jedini prototip sa motorom Griffon, DP845, koji je prvi put poleteo 27. 11. 1941. Oznaka je zatim promenjena u Mk XX, da se ne meša sa izviđačkim PR Mk IV, a u aprilu 1942. u Mk XII ([Vikipedija](https://en.wikipedia.org/wiki/Supermarine_Spitfire_(Griffon-powered_variants)), [Secret Projects](https://www.secretprojects.co.uk/threads/clarification-wanted-regarding-spitfire-marks-iv-12-xx-23.32790/)). Izvori se slažu oko DP845 i Mk XII, a razilaze oko toga da li je Mk XX bio DP845 ili drugi prototip DP851. Nenaoružani PR Mk IV leteo je na Mediteranu, ali nad Jugoslavijom nije potvrđen.

[zpa]: https://znaci.org/odrednica.php?slug=partizanska-avijacija
[vit]: https://ru.wikipedia.org/wiki/Авиагруппа_генерал-майора_Витрука

**Neutvrđeno:** 12 sovjetskih Jakova uz Balkansko vazduhoplovstvo od juna 1944, kao i nemački Fw 190, Hs 129, Fw 189 i Do 217 i američki P-47 nad Jugoslavijom; svi su na Balkanu služili, ali ih nijedan pročitan izvor ne vezuje za ovo ratište. Izvori se razlikuju o broju IK-3 i Hurricana u Aprilskom ratu.

**Oznake aviona NDH 1941–1944:** kvadratna crveno-bela šahovnica 5 × 5, belih uglova, na krilima i repu; 1944. ili januara 1945. zamenjuje je crni trolisni krst na belom ([OZNAKE](OZNAKE.md#ndh-ustaše-i-domobrani), [Air Force of the Independent State of Croatia](https://en.wikipedia.org/wiki/Air_Force_of_the_Independent_State_of_Croatia)). Do 17 ih nosi kao varijaciju NDH u katalogu i u Rajlovcu.

### Sovjetski 3. ukrajinski front

Front je imao 17. vazdušnu armiju (komandant Sudec). Za Beogradsku operaciju L'vov i Moščanski, *Белградская операция* ([ceo tekst](http://www.promacedonia.org/bo/index.htm)), navode jurišne divizije 136, 189. i 306, lovačke 194, 288. i 295, 244. bombardersku, 262. noćnu bombardersku i dva izviđačka puka. Pouzdanost: **A** je sekundarno delo iz arhiva ili zvanično referentno delo, **B** enciklopedija ili hobistički izvor bez fusnote, **C** zaključak.

- **Vitrukova grupa** (A, [ruska Vikipedija][vit] po Lazareviću 1972. i Kuzminu 1979): 10. gardijska jurišna divizija (165, 166. i 167. puk) na Il-2 i 236. lovačka (117, 168. gardijski i 267. puk). Dana 10. 11. 1944. imala je 122 Il-2, 103 Jak-1, 3 Jak-3, 1 Jak-7, 13 Po-2 i 3 UT-2. Od 15. 11. 1944. operativno je pod Titovom komandom. Letela je nad Sremom, Bačkom, Baranjom, Slavonijom i Bosnom do 15. 5. 1945, iz Novog Sada, Rume i Prigrevice.
- **306. jurišna divizija** (672, 951. i 995. puk), 10. jurišni vazduhoplovni korpus: Il-2, za jedan puk naveden i Il-10, odlikovana za oslobođenje Beograda (B, [306. divizija](https://ru.wikipedia.org/wiki/306-я_штурмовая_авиационная_дивизия)). L'vovljev „9. vazduhoplovni korpus” nad mostom na Savi verovatno je štamparska greška za 10. korpus.
- **288. lovačka divizija** na aerodromu Niš, incident sa američkim P-38, 7. 11. 1944: 866. puk na Jak-9 i par Jak-3 pod Koldunovim, 897. puk sa četiri Jak-9T (B, [Niški incident](https://en.wikipedia.org/wiki/Ni%C5%A1_incident)); ruska Vikipedija daje 866. puku Jak-3 ([288. divizija](https://ru.wikipedia.org/wiki/288-я_истребительная_авиационная_дивизия)).
- **295. lovačka divizija**: La-5FN, La-7 tek od marta 1945; 31. i 164. puk odlikovani za Beograd (B). **244. bombarderska**: A-20 Boston od formiranja do kraja rata (B). **262. noćna bombarderska**: Po-2 (C). **136. jurišna**: Il-2 (C). Tipovi 189. jurišne i 194. lovačke nisu nađeni.
- **Nije nađeno:** Pe-2 i P-39 17. vazdušne armije nad Jugoslavijom, kao ni sovjetska grupa u Balkanskom vazduhoplovstvu.

### Fotografije partizanske avijacije

Iz [odrednice „Partizanska avijacija”][zpa] na znaci.org (43 fotografije Muzeja revolucije naroda Jugoslavije). Fotografija je primarni izvor za ono što se na njoj vidi; tip prepoznat po obliku, a ne po opisu, označen je kao procena.

- **Do 17 u Glamoču** ([197](https://znaci.org/fotografija.php?br=197), [198](https://znaci.org/fotografija.php?br=198), [252](https://znaci.org/fotografija.php?br=252), opis: delegacija VŠ pred let za Kairo, 30. 11. 1943). Dvomotorac sa ostakljenim nosom, broj 2067 na nosu, sakriven granjem; na repu partizanska zastava sa zvezdom. Tip je procena po obliku; [ASN](https://aviation-safety.net/wikibase/177027) navodi Do 17E 0313, uništen 27. 11. 1943, kada je poginuo Ivo Lola Ribar, pa se datum opisa i broj ne slažu.
- **Po-2 (U-2)** ([5227](https://znaci.org/fotografija.php?br=5227), Vis, septembar 1944): dvokrilac sa zvezdastim motorom, broj 2, partizanski krug sa zvezdom na trupu i zastava sa zvezdom na repu. Tip je procena po obliku; dokument VŠ od 17. 8. 1944. traži da se avioni U-2 prebace na Vis.
- **Spitfire 352. eskadrile na Visu** ([16326](https://znaci.org/fotografija.php?br=16326) „Spitfajer 5”, jun 1944; [5316](https://znaci.org/fotografija.php?br=5316), [5317](https://znaci.org/fotografija.php?br=5317), [5319](https://znaci.org/fotografija.php?br=5319), avgust 1944): slova M, G, S, P na trupu, krug sa zvezdom umesto britanskog, zastava sa zvezdom na repu. [5229](https://znaci.org/fotografija.php?br=5229): na poklopcu motora natpis „OSVETNIK 5. OFANZIVE”, septembar 1944.
- **Hurricane 351. eskadrile** ([16327](https://znaci.org/fotografija.php?br=16327), Tugomir Prebeg, Vis 1944): krug sa zvezdom, zastava sa zvezdom na repu, rupe od pogodaka na repnoj površini; [8916](https://znaci.org/fotografija.php?br=8916): red Hurricana u Benini, 22. 4. 1944. Hronologija: 2. eskadrila je formirana 1. 7. 1944. u Benini sa 16 Hurricana Mk IV.
- **Saveznički avioni na Visu**: B-24 sa slikom bele životinje na nosu i američkom zvezdom ([12066](https://znaci.org/fotografija.php?br=12066)), nos B-24 sa kupolom ([12062](https://znaci.org/fotografija.php?br=12062)), red četvoromotoraca iza postrojenih boraca ([5318](https://znaci.org/fotografija.php?br=5318)), red britanskih Spitfajera ([5230](https://znaci.org/fotografija.php?br=5230)).
- **Kraj rata**: B-25 i C-47 na aerodromu u Srbiji, januar 1945 ([5446](https://znaci.org/fotografija.php?br=5446)); ranjenici se unose u transportni avion, Slovenija, 25. 2. 1945 ([3365](https://znaci.org/fotografija.php?br=3365)); Jak-1 111. puka ([16333](https://znaci.org/fotografija.php?br=16333)) i Jak 113. puka sa ruskim natpisom na trupu ([16335](https://znaci.org/fotografija.php?br=16335)), Vojvodina 1945.
- **NDH**: krilo sa šahovnicom među partizanima na Visu, tip neprepoznat ([5228](https://znaci.org/fotografija.php?br=5228)); školski dvokrilac 13 sa brojem 7513 u Borovu, april 1944 ([16297](https://znaci.org/fotografija.php?br=16297)), tip neprepoznat.

Iz hronologije iste odrednice: lovačka divizija (111, 112. i 113. puk na Jakovima) i jurišna (421, 422. i 423. puk na Il-2) formirane su u Novom Sadu 5. 1. 1945.

## Naoružanje 3D aviona

Oružje koje puca napred i bombe svakog tipa 3D aviona, po varijanti koju pokazuje model ili zapis u [statistikama](../data/modelStatistics.json). Kod: [ww2Aircraft](../data/ww2Aircraft.json), [Spitfire](../core3d/aircraft/derived/Spitfire.js), [Messerschmitt](../core3d/aircraft/derived/Messerschmitt.js). Brzina paljbe, brzina zrna i izvori po oružju su u [weaponStatistics](../data/weaponStatistics.json), a prikazani su u tabeli [avionskog naoružanja](../pages/avioni.html#avionsko-naoruzanje).

Tačke pucanja su izmerene na modelu: gde model ima cev, uzeta je njena usta. Gde je nema, tačka je na mestu oružja na pravom avionu (poklopac motora, glavčina elise, napadna ivica krila, nos), pa je procenjena. Sva oružja pucaju zajedno, svako svojom brzinom, dok ne potroši svoju municiju. Šteta pogotka zavisi od vrste: mitraljez 7,62–7,92 mm kao pešadijski, 12,7–13 mm procenjenu, top 20–23 mm kao 20 mm, a top 30 mm kao granata 37 mm ([durability](../core/gameplay/durability.js)).

Varijanta, oružje koje puca napred sa municijom po cevi i bombe svakog tipa su polja `variant`, `forwardGuns` i `bombLoad` njegovog zapisa, sa izvorom `armamentSource`, a nesigurnosti su u `note`; [enciklopedija](../pages/avioni.html) u tabeli aviona prikazuje varijantu i bombe, a oružje koje puca napred, izdržljivost i mere ostaju samo u podacima (vlasnik).
