# Statistike modela

Prikupljene osobine mašina koje igre koriste ili planiraju, kao izvor za njihove vrednosti u kodu. Svaki model dobija svoju brzinu, oklop, vatrenu moć i zdravlje, a domet je za sve ceo ekran ([pravilo](ARHITEKTURA.md#gradivni-blokovi)). Vrednosti se prenose kao odnosi među modelima i prilagođavaju igri; istorijska vernost nije cilj.

**Izvori (prikupljeno 2026-11-23):** infobox i tabela „Specifications” engleske [Wikipedije](https://en.wikipedia.org/) (stranica je `source` u zapisu modela) i javni podaci igre War Thunder iz [War-Thunder-Datamine](https://github.com/gszabi99/War-Thunder-Datamine), grana `master`. Podaci War Thundera su već prilagođeni balansu te igre. Za tenkove su brzina i masa iz njihove fizike vozila, ne iz polja `maxFwdSpeed`, koje je ograničenje igre. „Izdržljivost” aviona je zbir izdržljivosti njegovih delova u War Thunderu i služi samo za poređenje aviona međusobno. Crta (—) znači da izvor podatak nema; vrednost se tada bira po sličnom modelu.

## Mašine

Vrednosti, izvor i napomena svakog tenka, vozila, aviona, broda i topa su u njegovom zapisu u [modelStatistics](../core/gameplay/modelStatistics.js), a [stranica statistika](../pages/statistike.html) ih prikazuje kao tabele. Kad se izvori razlikuju, prva vrednost je sa Wikipedije, druga iz War Thundera (`warThunder` u zapisu). Ti zapisi su odvojeni od [parametara balansa](../core/gameplay/modelPerformance.js); tela iste mašine čitaju isti zapis u svim igrama, a katalog iz njega prikazuje masu, brzinu i naoružanje. Neprepoznatim modelima ne dodeljivati izmišljenu masu; zamenska masa za sudar mora biti označena u napomeni. Ne mešati američke/imperijalne tone sa metričkim.

[Zajedničko pravilo sudara](../core/gameplay/VehicleCollisions.js) iz konstrukcije i mase izvodi rang: neoklopljena vozila i vučena oruđa 1, ostala vozila ispod 10 t 2, od 10 do ispod 30 t 3, od 30 t 4. Rang i šteta su balans igre, ne istorijske činjenice. Šteta raste sa kvadratom relativne brzine i udelom mase protivnika; laka prepreka prenosi manje štete. Vozilo ranga 3/4 pri udaru od najmanje 1 m/s gazi protivnika ranga 1/2 ako je najmanje tri puta teže. Preživeli kontakti zaustavljaju vozila, uz jedan obračun štete do razdvajanja. Mrtve olupine nisu nove prepreke. Do Trsta koristi ovo pravilo na putu i zaustavlja kameru pred preživelim vozilom; ostale igre imaju zajedničke podatke, ali im pravilo kontakta nije automatski uključeno.

Bombarderi Ratweek-a imaju [vrednosti igre](../core/gameplay/modelPerformance.js) u odnosu na B-24. Vatrena moć prati broj i kalibar mitraljeza: B-17 ima 13 teških, a Lancaster osam pušaka kalibra 7,7 mm. Brzina bombardovanja prati nosivost bombi: Lancaster nosi 6.400 kg, a B-25 1.360 kg. Laki B-25 brže skreće, a B-17 najviše izdrži.

### Mere tela u Visu

Modeli dele iste stvarne mere (`size` sa izvorom `sizeSource` u [modelStatistics](../core/gameplay/modelStatistics.js), prikazane na [stranici statistika](../pages/statistike.html)) u nivou i katalogu: `length` je dužina trupa, `width` raspon krila. Prikaz odozgo i pogoci prate te ose, umesto ranijih mera preuzetih iz PNG-a. Vis koristi 14 px/m; upravljanje, brzine metaka, razmak pušaka, petlja i sletanje množe svoja rastojanja sa 10/14, a putanje i talasi ostaju u istim pikselima i sekundama. Stvarne razlike u veličinama modela menjaju njihov vidljivi obris i sudarnu površinu; nisu prikrivene zasebnim kutijama sudara.

Neidentifikovani obojeni lovci koriste mere Bf 109 kao projektnu zamenu; crtež nije potvrda konkretne istorijske varijante. Bočni avioni drugih nivoa zadržavaju svoje postojeće mere.

## Pešadijsko naoružanje

Stvarni podaci oružja pešaka su u [weaponStatistics](../core/gameplay/weaponStatistics.js); novo oružje se dodaje tamo. Lik nosi svoje oružje kao ključ `firearm` uz `uniform` (2D atlas, 3D opis i izgled, izbor oružja u katalogu); gde crtež ili model nije jasan, dobija približno oružje svoje vojske i perioda (italijanski MP 40 i MG 42 kao MAB 38 i Breda 30; SS mitraljezac i četnik sa šubarom 1941. nose MG-34), a partizani svako oružje dostupno u Jugoslaviji (vlasnik, 2026-11-29).

Igra puca po tabeli kroz [firearmOf](../core/gameplay/Firearm.js), u svim igrama: razmak hitaca je 60 / brzina paljbe (puška praktična, automat i mitraljez ciklična u rafalu, a pauze između rafala su ponašanje vojnika), okvir je broj metaka iz tabele, posle praznog okvira 3 s punjenja bez animacije, municija je neograničena, domet je pravi pomnožen razmerom igre, a hitac računara se rasipa sa daljinom (`aimError`: na 50 m uglavnom pogađa, na 200 m retko); igrač nišani tačno. Šteta pogotka ostaje broj igre (vlasnik, 2026-11-29). Izuzetak su vojnici spreda (Otpisani, padobranci u Drvaru): njihov rafal nanosi štetu u sekundi, a razmak hitaca prati nacrtanu animaciju pucanja, pa ostaje broj igre ([frontEnemyKinds](../core/gameplay/frontEnemyKinds.js)).

Naziv, tip, kalibar i broj metaka su kako piše u [Oružju NOB](references/ww2-yu/oruzje-nob/README.md), prioritetnom izvoru; brzina paljbe, brzina zrna i efikasan domet su iz infoboksa engleske Vikipedije (prikupljeno 2026-11-29). Vrednosti, izvor i napomena svakog oružja su u njegovom zapisu u kodu, a [stranica statistika](../pages/statistike.html) ih prikazuje kao tabelu; vreme punjenja nijedan izvor ne daje, pa je u igri isto za svako oružje (3 s).
