# PLAN

Trajni spisak otvorenih poslova i ideja, bez istorije: urađena stavka se briše, a trajne odluke idu u matični dokument ([DOCS](DOCS.md), [ART](ART.md), [IGRE](IGRE.md) i README igre, [ARHITEKTURA](ARHITEKTURA.md), [TESTING](TESTING.md)); ID-jevi se ne koriste ponovo.

**Zajednički poslovi**

| # | ID | Posao | Ko | Status |
|---|---|---|---|---|
| 5 | [VEHICLE-AIRCRAFT-TEXTURES](#vehicle-aircraft-textures) | Teksture vozila i aviona | Codex | 📋 TODO |
| 6 | [PLAYER-MODELS-OPTIMIZE](#player-models-optimize) | Spisak modela kojima igrač upravlja i dodatno olakšavanje najtežih | Claude | 📋 TODO |
| 7 | [GAME-READY-FILTER](#game-ready-filter) | Filter kataloga: game-ready, nisu game-ready ili svi | Claude | 📋 TODO |
| 8 | [WEAPONS-PAGE-CATEGORIES](#weapons-page-categories) | Stranica naoružanja po kategorijama oružja | Claude | 📋 TODO |
| 9 | [AIRCRAFT-COLD-WRECK](#aircraft-cold-wreck) | Hladna olupina aviona, prvo lowpoly | Claude | 📋 TODO |
| 10 | [TANK-ROLLING-WHEELS](#tank-rolling-wheels) | Pokretni točkovi tenkova, prvo lowpoly | Codex / Claude | 📋 TODO |
| 11 | [ITALIAN-SURRENDER-POSE](#italian-surrender-pose) | Prirodniji pokret predaje Italijana | Claude | 📋 TODO |

Redosled: prvo ono od čega drugo zavisi ili što menja iste fajlove, da se svaki fajl obradi jednim prolazom; zatim, među nezavisnim, ono što donosi više za manje rada. Olakšani modeli idu pre sabijanja i učitavanja po potrebi, lica pre raspodele po nivoima, a bot na kraju, kad su igre gotove. Stavka koja čeka vlasnika ne zaustavlja ostale. Odloženo ide na dno spiska (vlasnik).

<a id="todo"></a>
## Zajednički poslovi

<a id="tank-rolling-wheels"></a>
### TANK-ROLLING-WHEELS · Pokretni točkovi tenkova

Točkovi unutar gusenica treba da se okreću zajedno sa odgovarajućom levom ili desnom trakom, uključujući vožnju unazad, skretanje i okretanje u mestu. Prvo obraditi lowpoly tenkove do 2.500 trouglova, zatim ostale (vlasnik). Za svaku grupu pre rada izmeriti aktuelne modele iz kataloga; početni pregled daje [spremnost modela](SPREMNOST-MODELA.md), ali naziv fajla sa `lowpoly` nije uslov pripadnosti grupi.

- [ ] **Claude — zajednički pokret:** proširiti [wheelMotion](../core3d/actor/derived/wheelMotion.js) i postojeći [vehicleTravel](../core3d/actor/derived/vehicleTravel.js) tako da točkovi tenka koriste isti pređeni put svoje strane kao [trackMotion](../core3d/actor/derived/trackMotion.js). Ugao pratiti prema poluprečniku svakog točka; sačuvati postojeće ponašanje automobila i kamiona. Napisati regresione provere za napred, nazad, krivinu, okretanje u mestu, stajanje i uništenje.
- [ ] **Codex — prvo lowpoly:** pripremiti zasebne noseće, potporne, pogonske i zatezne točkove sa tačnim osama, poluprečnicima i pripadnošću strani; koristiti postojeću [pripremu točkova](../scripts/glb-wheels.py) gde odgovara. Početi od [T-34-85](../pages/catalog.html#3d/tenkovi/t-34-85), projektnog uzora, pa ostale lowpoly modele: Renault FT, T-34 lowpoly, Panzer III lowpoly, Sherman M4 lowpoly, Panzer I lowpoly, Panzer II lowpoly i Panzer III prema aktuelnom merenju. Sačuvati prihvaćene teksture, varijacije, kupole, cevi i geometriju izvan podvozja; ponovljeni točkovi dele geometriju gde je ista.
- [ ] Kod naslikanih točkova prvo utvrditi šta je stvarna geometrija. Rotacija ne sme pomerati bok trupa, blatobrane ili celu naslikanu bočnu ploču. Pripremu potrebnih zasebnih delova držati unutar lowpoly budžeta i uporediti siluetu i UV sa polaznim modelom; zatečene prepreke zabeležiti uz odgovarajući korak.
- [ ] Vizuelno proveriti svaki završeni lowpoly model sa oba boka, spreda i otpozadi, u više faza vožnje i skretanja, uz proveru svih izgleda, oštećenja i Reset-a. Potvrditi da nema klizanja, pogrešnog smera, odvojenih delova ili novih UV šavova; izmeriti trouglove i dodatna crtanja.
- [ ] Posle lowpoly grupe nastaviti istim postupkom sa preostalim tenkovima, uz ažuriranje [spremnosti](SPREMNOST-MODELA.md) i beleški pripreme resursa.

<a id="aircraft-cold-wreck"></a>
### AIRCRAFT-COLD-WRECK · Hladna olupina aviona

Prvo obraditi i vizuelno proveriti lowpoly avione do 2.500 trouglova, zatim ostale, istim prioritetom kao kod pokretnih točkova tenkova (vlasnik). Grupu određivati aktuelnim merenjem iz [spremnosti modela](SPREMNOST-MODELA.md), a ne samo nazivom modela. Zajedničku logiku pripremiti tako da važi za sve avione.

Avioni prikazuju `dead` i pad, ali [Warplane](../core/gameplay/bodies/aircraft/Warplane.js) i [Interceptor](../core/gameplay/bodies/aircraft/Interceptor.js) ne definišu `wreck`, pa ga katalog ne nudi. Zajednički [mayEnter](../core/gameplay/bodies/aircraft/planeStates.js) već dozvoljava to ime, dok [WarplaneModel](../core3d/actor/aircraft/WarplaneModel.js) pri padu pali vatru bez posebnog hladnog stanja. To ne ispunjava postojeće [obavezne faze uništenja](KATALOG.md#obavezne-faze-unistenja).

- [ ] Uvesti stvarni `wreck` za sve 3D avione u katalogu, uključujući poseban [Ju 52 prikaz](../core3d/actor/aircraft/Ju52.js): direktno postaviti završnu oštećenu olupinu na tlo, bez ponavljanja pada, vatre, dima, eksplozije, zvuka motora i okretanja elise; sačuvati trajnu štetu.
- [ ] Proveriti direktne izbore `dead` i `wreck`, pogodak, Reset i povratak ispravnog aviona u [pričama aviona](../catalog/stories/objects3d.js), uz regresione testove stanja i prikaza. `dead` zadržava aktivan pad i uništenje; `wreck` je hladan završni art.

<a id="vehicle-aircraft-textures"></a>
### VEHICLE-AIRCRAFT-TEXTURES · Teksture vozila i aviona

Raditi samostalno sledećim redom; završene korake uklanjati. Za svaki novi crtež koristiti generator na vodiču stvarnih UV ploha, sačuvati poreklo i prompt, povezati u katalog i vizuelno proveriti oba boka, prednju, zadnju, gornju i po potrebi donju stranu, točkove, pokrete i faze oštećenja. Čuvati prihvaćene detalje i geometriju izvan izričito traženih popravki.

11. 📋 [Hotchkiss H35](../pages/catalog.html#3d/tenkovi/hotchkiss-h35): nacrtati detaljnu teksturu.

<a id="player-models-optimize"></a>
### PLAYER-MODELS-OPTIMIZE · Modeli kojima igrač upravlja

- [ ] Napraviti spisak svih modela kojima igrač upravlja u igrama, sa brojem trouglova i veličinom fajla.
- [ ] Najteže sa spiska pokušati dodatno olakšati svim mogućim tehnikama ([veština za optimizaciju](../.agents/skills/model-optimize/SKILL.md)).

<a id="game-ready-filter"></a>
### GAME-READY-FILTER · Izbor game-ready u katalogu

Filter „Game-ready” u [katalogu](../catalog/catalog.js) je sada kvadratić koji ostavlja samo spremne modele (`enemyReady`). Vlasnik hoće izbor od tri: modeli koji jesu game-ready, koji nisu, i svi zajedno.

- [ ] Kvadratić zameniti izborom od tri, sa „svi” kao početnim.

<a id="weapons-page-categories"></a>
### WEAPONS-PAGE-CATEGORIES · Naoružanje po kategorijama

- [ ] [Stranicu naoružanja](../pages/naoruzanje.html) podeliti po kategorijama oružja: puške, pištolji, mitraljezi, bombe i ostale koje tabela ima (vlasnik).

<a id="italian-surrender-pose"></a>
### ITALIAN-SURRENDER-POSE · Predaja Italijana

- [ ] Predaja [italijanskog vojnika](http://localhost:8080/pages/catalog.html#3d/vojnici/italijani/vojnik) deluje neprirodno: popraviti pokret ([surrenderPose](../core3d/actor/characters/surrenderPose.js)) (vlasnik).
