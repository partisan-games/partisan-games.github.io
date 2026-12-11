# Tenkovi

## Tenkovi na jugoslovenskom ratištu

Tenkovi, tankete i samohodni topovi koji su od aprila 1941. do maja 1945. bili na tlu Jugoslavije, kod bilo koje vojske; samo oni mogu u nivoe, i po ovom spisku se proverava svaki novi model ([uvoz](../.agents/skills/game-asset-import/SKILL.md)). Tipovi na fotografijama sa [znaci.org](https://znaci.org/odrednica.php?slug=tenkovi-u-jugoslaviji-u-drugom-svetskom-ratu) prepoznati su po izgledu, jer potpisi tip ne navode.

Tenkovi, njihove vojske, mesta, vreme i izvori su zapisi u [tanks](../data/theatre/tanks.json), a ljudima ih kao tabelu prikazuje [enciklopedija](../pages/enciklopedija.html), gde svaki tip koji ima 3D model vodi na njega u katalogu; 2D modeli se tu ne navode. Polje `statistics` imenuje zapise tipa u [modelStatistics](../data/modelStatistics.json), iz kojih tabela tenkova i oklopnih vozila prikazuje brzinu, masu, snagu motora, glavno oružje i posadu; oklop (`armorMm`) ostaje samo u podacima (vlasnik). Vozilo kog nije bilo na ratištu ima zapis samo kad ima model u katalogu, sa `outOfWar` i napomenom u „Gde i kada”, a tabela ga ne prikazuje (vlasnik).

**Nemački Hotchkiss u Bosni** je bio bez originalne komandirske kupolice, koju su Nemci obično skidali (zapažanje vlasnika). Na [fotografiji](https://znaci.org/fotografija.php?br=14461) 7. SS divizije, na čelnom tenku „Rose Marie”, na vrhu kupole se vidi otvoren poklopac umesto francuske kupolice; projektni H35 još nosi francusku kupolicu.

**Nije bilo:** T-50, BT-7, T-26 (vlasnik ga ipak zadržava u projektu), M11/39, M14/41, Šermana Jumbo ni američkih Šermana van Trsta.

**Neutvrđeno, ali teoretski moguće:** Tiger i Panther. Imao ih je 2. SS oklopni korpus u severnoj Italiji, avgust–oktobar 1943, dok je delom snaga čistio Istru, ali izvor ne kaže da su prešli u Istru ([101. SS bataljon](https://en.wikipedia.org/wiki/101st_SS_Heavy_Panzer_Battalion)). Partizani su „Tigrom” i „Panterom” zvali svaki veći nemački tenk, a priče o hrvatskim „Tigrovima” izvori smatraju preteranim ([Pokret otpora](https://tanks-encyclopedia.com/ww2/yugoslav-resistance/), [NDH](https://tanks-encyclopedia.com/ww2/croatia/)). Projekat ga zato vodi kao tenk koji nije bio u Jugoslaviji, u rezervi; katalog ga pokazuje (vlasnik).

**Neutvrđeno:** T-34 ustaških tenkista, zima 1944/45, bez potvrde verzije ([BK 0294](https://bandenkampf.blogspot.com/2017/12/bk0294.html)); sovjetski SU-122 (nije pomenut nijednim izvorom za Jugoslaviju, a početkom 1944. ga je zamenjivao SU-85 ([SU-122](https://en.wikipedia.org/wiki/SU-122))), Panzer III i IV kod NDH krajem 1944. i tip mađarskih tenkova u Bačkoj 1941.

### Verzije Šermana u Trstu

Glavni tenk 19. oklopnog puka bio je Sherman III (M4A2) ([Kiwis in Armour](http://kiwisinarmour.hobbyvista.com/m4a2.htm)); 4. oklopna brigada dobila je do marta 1945. i 36 Fireflyja, po jedan u svakom vodu 18. i 19. puka, i 18 Shermana IB sa haubicom 105 mm ([Flames of War](https://www.flamesofwar.com/hobby.aspx?art_id=246)). Vodič za maketare navodi u Trstu, u maju 1945, Sherman VC (trup M4A4) 19. puka i Sherman IB (trup M4) 20. puka ([172shermans](https://www.172shermans.com/markings_New%20Zealand.htm)), ali nije primaran izvor. Za M4A1 (Sherman II) i M4A3 (Sherman IV) kod Novozelanđana izvor nije nađen. Modeli projekta: Sherman M4A4 i oba Sherman M4 imaju trup potvrđen samo vodičem, M4A1 i M4A3 nisu potvrđeni, a M4A2 nemamo.

## Oklopna vozila na jugoslovenskom ratištu

Oklopna kola, polugusenični transporteri i oklopni vozovi koji su od aprila 1941. do maja 1945. bili na tlu Jugoslavije, kod bilo koje vojske; i za njih važi da samo takva mogu u nivoe. Njihove vojske, mesta, vreme i izvori su zapisi u [armoredVehicles](../data/theatre/armoredVehicles.json), a ljudima ih kao tabelu prikazuje [enciklopedija](../pages/enciklopedija.html).

**Neutvrđeno:** Sd.Kfz. 234/2 Puma ([Weaponsystems](https://weaponsystems.net/system/361-Sd.Kfz.%20234/2%20Puma)), šestotočkaši Sd.Kfz. 232 i 263 (osmotočkaš 232 je potvrđen) i Panzerwerfer 42 ([Wikipedia](https://en.wikipedia.org/wiki/Panzerwerfer)), kao i sovjetski polugusenični M2, snimljen sa svojom brigadom samo u Sofiji. Nijedan pronađen izvor ih ne smešta u Jugoslaviju.
