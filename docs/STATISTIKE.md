# Statistike modela

Prikupljene osobine mašina koje igre koriste ili planiraju, kao izvor za njihove vrednosti u kodu. Svaki model dobija svoju brzinu, oklop, vatrenu moć i zdravlje, a domet je za sve ceo ekran ([pravilo](ARHITEKTURA.md#gradivni-blokovi)). Vrednosti se prenose kao odnosi među modelima i prilagođavaju igri; istorijska vernost nije cilj.

**Izvori:** infobox i tabela „Specifications” engleske [Wikipedije](https://en.wikipedia.org/) (stranica je `source` u zapisu modela) i javni podaci igre War Thunder iz [War-Thunder-Datamine](https://github.com/gszabi99/War-Thunder-Datamine), grana `master`. Podaci War Thundera su već prilagođeni balansu te igre. Za tenkove su brzina i masa iz njihove fizike vozila, ne iz polja `maxFwdSpeed`, koje je ograničenje igre. „Izdržljivost” aviona je zbir izdržljivosti njegovih delova u War Thunderu i služi samo za poređenje aviona međusobno. Crta (—) znači da izvor podatak nema; vrednost se tada bira po sličnom modelu.

## Mašine

Vrednosti, izvor i napomena svakog tenka, vozila, aviona, broda i topa su u njegovom zapisu u [modelStatistics](../core/gameplay/modelStatistics.js), a [stranica statistika](../pages/statistike.html) ih prikazuje kao tabele. Kad se izvori razlikuju, prva vrednost je sa Wikipedije, druga iz War Thundera (`warThunder` u zapisu). Ti zapisi su odvojeni od [parametara balansa](../core/gameplay/modelPerformance.js); tela iste mašine čitaju isti zapis u svim igrama, a katalog iz njega prikazuje masu, brzinu i naoružanje. Neprepoznatim modelima ne dodeljivati izmišljenu masu; zamenska masa za sudar mora biti označena u napomeni. Ne mešati američke/imperijalne tone sa metričkim.

[Zajedničko pravilo sudara](../core/gameplay/VehicleCollisions.js) iz konstrukcije i mase izvodi rang vozila; rang i šteta su balans igre, ne istorijske činjenice. Šteta raste sa kvadratom relativne brzine i udelom mase protivnika, a laka prepreka prenosi manje štete. Teško vozilo pri udaru gazi znatno lakše neoklopljeno ili lako vozilo. Preživeli kontakti zaustavljaju vozila, uz jedan obračun štete do razdvajanja. Mrtve olupine nisu nove prepreke. Do Trsta koristi ovo pravilo na putu i zaustavlja kameru pred preživelim vozilom; ostale igre imaju zajedničke podatke, ali im pravilo kontakta nije automatski uključeno.

Bombarderi Ratweek-a imaju [vrednosti igre](../core/gameplay/modelPerformance.js) u odnosu na B-24. Vatrena moć prati broj i kalibar mitraljeza: B-17 ima 13 teških, a Lancaster osam pušaka kalibra 7,7 mm. Brzina bombardovanja prati nosivost bombi: Lancaster nosi 6.400 kg, a B-25 1.360 kg. Laki B-25 brže skreće, a B-17 najviše izdrži.

### Mere tela u Visu

Modeli dele iste stvarne mere (`size` sa izvorom `sizeSource` u [modelStatistics](../core/gameplay/modelStatistics.js), prikazane na [stranici statistika](../pages/statistike.html)) u nivou i katalogu: `length` je dužina trupa, `width` raspon krila. Prikaz odozgo i pogoci prate te ose. Stvarne razlike u veličinama modela menjaju njihov vidljivi obris i sudarnu površinu; nisu prikrivene zasebnim kutijama sudara.

Neidentifikovani obojeni lovci koriste mere Bf 109 kao projektnu zamenu; crtež nije potvrda konkretne istorijske varijante. Bočni avioni drugih nivoa zadržavaju svoje postojeće mere.

## Pešadijsko naoružanje

Stvarni podaci oružja pešaka su u [weaponStatistics](../core/gameplay/weaponStatistics.js); novo oružje se dodaje tamo. Lik nosi svoje oružje kao ključ `firearm` uz `uniform` (2D atlas, 3D opis i izgled, izbor oružja u katalogu); gde crtež ili model nije jasan, dobija približno oružje svoje vojske i perioda (italijanski MP 40 i MG 42 kao MAB 38 i Breda 30; SS vojnik u Siege of Kraljevo i četnik sa šubarom 1941. nose MG-34), a partizani svako oružje dostupno u Jugoslaviji.

Igra puca po tabeli kroz [firearmOf](../core/gameplay/Firearm.js), u svim igrama: razmak hitaca je 60 / brzina paljbe (puška praktična, automat i mitraljez ciklična u rafalu, a pauze između rafala su ponašanje vojnika), okvir je broj metaka iz tabele, posle praznog okvira sledi punjenje bez animacije, municija je neograničena, domet je pravi pomnožen razmerom igre i lik sa oružjem ga dobija umesto svog (za MG 34 i MG 42 izvor ne daje efikasan domet, pa igre uzimaju 1000 m kao ZB vz.26 istog metka), a hitac računara promaši za slučajan ugao do 1° (`aimError`, po borbenim podacima o pogađanju na 30, 100 i 200 m); igrač nišani tačno. Šteta pogotka je broj igre. Izuzetak su vojnici spreda (Otpisani, padobranci u Drvaru): njihov rafal nanosi štetu u sekundi, a razmak hitaca prati nacrtanu animaciju pucanja, pa ostaje broj igre ([frontEnemyKinds](../core/gameplay/frontEnemyKinds.js)).

Naziv, tip, kalibar i broj metaka su kako piše u [Oružju NOB](references/ww2-yu/oruzje-nob/README.md), prioritetnom izvoru; brzina paljbe, brzina zrna i efikasan domet su iz infoboksa engleske Vikipedije. Vrednosti, izvor i napomena svakog oružja su u njegovom zapisu u kodu, a [stranica statistika](../pages/statistike.html) ih prikazuje kao tabelu; vreme punjenja nijedan izvor ne daje, pa je u igri isto za svako oružje.

## Zdravlje i šteta

Zdravlje je ukupna izdržljivost cilja na jednoj skali za sve igre i katalog; šteta pripada oružju i pogodak je metak ili eksplozija. Metak prolazi kroz oklop samo u udelu koji cilj navodi: tenk, bunker i oklopni voz ne primaju ništa, a laki oklop mali deo. Vrednosti su na jednom mestu, u [durability](../core/gameplay/durability.js) (zdravlje po vrsti cilja i šteta po vrsti oružja); puška dobija štetu po svom tipu kroz [firearmOf](../core/gameplay/Firearm.js), a metak je umanjuje kroz `bulletDamage`. To su brojevi igre, ne istorijske vrednosti. Eksplozivno zrno (raketa, granata od 20 mm) nanosi punu štetu i kroz oklop. Svuda važe čiste vrednosti, i za igrača, bez olakšica. Vojnik spreda i vozila koja gađaju posmatrača pogađaju samo deo zrna (`hitShare` u [FrontSoldier](../core/gameplay/bodies/soldiers/FrontSoldier.js)), jer je to preciznost, ne zdravlje. Bomba bačena na vozilo u Otpisanima je svežanj bombi (`grenadeBundle`).
